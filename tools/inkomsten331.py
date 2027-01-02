"""Koppel de zomerbesluiten aan al verdiend geld, de raming en het volgende boekjaar."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import json
from pathlib import Path
from statistics import median
from clubroutes327 import readings, five
from degradatie257 import BUILDS, eur, save

DOC = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/duur327'
FIELDS = 'rechten sponsor inkomsten loonruimte loon27 koop verkoop investering staf'.split()


def read_table(path):
    with gzip.open(path, 'rt', encoding='utf-8-sig') as f:
        return {(int(a['jaar']), a['id']): a for a in csv.DictReader(f, delimiter=';')}


def summer(path, year, build):
    start, end = [readings(path, year, tag, build) for tag in ('opening', 'deadline')]
    if end['day'] != 27:
        end = readings(path, year, 'after-window', build)
    assert (start['day'], end['day']) == (0, 27)
    assert len(start['clubs']) == 272 and start['clubs'].keys() == end['clubs'].keys()
    table = {}
    for club, t in start['clubs'].items():
        u = end['clubs'][club]
        q = dict(jaar=year, id=club, club=t['name'], land=t['country'], start=t['division'],
                 kas0=eur(t['cash']), kas27=eur(u['cash']), loonruimte=eur(t['annualCapacity']),
                 loon0=eur(t['annualWages']), loon27=eur(u['annualWages']),
                 aantal0=len(t['roster']), aantal27=len(u['roster']),
                 vijf0=t['quality'], vijf27=u['quality'], trainer0=t['coachLevel'], trainer27=u['coachLevel'],
                 interim0=int(t['interim']), interim27=int(u['interim']))
        table[club] = q
    return table, end['clubs']


def invoices(path, year):
    bills = defaultdict(Counter)
    with gzip.open(path / f'journaal-{year}.jsonl.gz') as f:
        for line in f:
            a = json.loads(line)
            if a['phase'] != 'day20':
                continue
            if a['event'] == 'invoice':
                b = a['bill']
                assert (a['year'], a['day'], b['year'], b['day']) == (year, 1, year, 1)
                due = not b.get('conditional') or a['division'] < b['base']
                assert due == a['isDue']
                bills[b['to']]['vast' if not b.get('conditional') else 'voorwaarde' if due else 'vervallen'] += eur(b['amount'])
            if a['event'] == 'flow' and a['key'] == 'term20' and a['amount'] < 0:
                assert a['day'] == 1
                bills[a['id']]['betaald'] -= eur(a['amount'])
    for b in bills.values():
        assert b['vast'] + b['voorwaarde'] == b['betaald']
    return bills


def matches(path, year, build, accounts):
    first, opponent, amounts = {}, {}, defaultdict(Counter)
    games, minutes = defaultdict(list), defaultdict(list)
    # Afzonderlijke tarieven in duizenden euro's. Alleen de eindstand van
    # het duel telt voor de resultaatpremie, ook in de halve finale.
    rates = {4300:(5200,6800,550,180,5000), 1634:(1976,2584,209,68,1900), 817:(988,1292,105,34,950)}
    lineups = readings(path, year, 'lineups', build)
    assert not lineups['missing'] and lineups['perHalf']==20
    for g in lineups['games']:
        for t in g['teams']:
            games[t['club']].append((g['day'],g['type']))
            for p in t['entries']:
                minutes[t['club'],p['id']].append((g['day'],g['type'],p['minutes']))
        if g['type'] != 'euro':
            continue
        a, b = [t['club'] for t in g['teams']]
        assert g['day'] in (37,65,93,121,128,143)
        for side,club in enumerate((a,b)):
            first[club] = min(first.get(club, g['day']), g['day'])
            entry = accounts[club]['ledger']['outlook42']['euro']
            semi, final, win, draw, title = rates[entry]
            awards = amounts[club]
            awards['entry'] += {37:entry,121:semi,143:final}.get(g['day'],0)
            margin = g['score'][side] - g['score'][1-side]
            if g['day'] != 143:
                awards['result'] += win if margin>0 else draw if margin==0 else 0
            elif margin:
                awards['title'] = title if margin>0 else 0
        if g['day'] == 143:
            assert not ({a, b} & opponent.keys())
            opponent[a], opponent[b] = b, a
    assert (not first and year == 1) or (len(first)==32 and set(first.values())=={37} and len(opponent)==6)
    for k,c in accounts.items():
        l=c['ledger']
        assert bool(l['outlook42']['euro']) == (k in first)
        for item in ('entry','result','title'):
            if item=='title' and k in opponent and item not in amounts[k]:
                # De eindstand vermeldt geen strafschoppen.
                other=accounts[opponent[k]]['ledger']
                assert l.get(item,0)+other.get(item,0)==rates[l['outlook42']['euro']][-1]
                continue
            assert amounts[k][item] == l.get(item,0), (year,k,item,amounts[k][item],l.get(item))
    return first, opponent, games, minutes


def values(path, year, targets):
    """Zoek alleen het oude prijsanker van een werkelijk gerealiseerde koop."""
    found = {}
    with gzip.open(path / f'season-{year}-events.jsonl.gz') as f:
        for line in f:
            if b'"event":"signed","club":"c' not in line:
                continue
            a = json.loads(line)
            if a['year'] != year:
                continue
            if a['day'] > 26:
                break
            key = a['day'], a['player'], a.get('prior'), a['club']
            if key in targets:
                assert key not in found
                found[key] = eur(a['marketValue'])
    return found


def book(path, version, with_values):
    build = BUILDS[version]
    routes, accounts = [read_table(DOC / f'routes{version}/{s}.csv.gz') for s in ('clubjaren', 'geld')]
    assert len(routes) == 2720 and routes.keys() == accounts.keys()
    with gzip.open(DOC.parent/'duur257/negen/aanwinsten.csv.gz','rt',encoding='utf-8-sig') as f:
        usage = {(int(a['jaar']), int(a['dag']), a['speler'], a['club']):a for a in csv.DictReader(f, delimiter=';')
                 if int(a['proef'])==version and a['route']=='Transfer' and int(a['dag'])<=26}
    years, deals = {}, []
    for y in range(1, 11):
        year, squads = summer(path, y, build)
        years[y] = year
        paid = invoices(path, y)
        ledger = readings(path, y, 'cash', build)
        assert ledger['checked'] == 272 and not ledger['issues']
        first, opponent, games, minutes = matches(path, y, build, ledger['clubs'])
        opening = {}
        with gzip.open(path / f'herstel-{y}.jsonl.gz') as f:
            for line in f:
                if b'"event":"opening"' not in line[:100]:
                    continue
                v = json.loads(line)
                assert v['year']==y and v['day']==0 and v['id'] not in opening
                opening[v['id']] = next((e for e in v['years'] if e['year']==y),{})
        assert opening.keys() == year.keys()
        all_moves = readings(path, y, 'players', build)['market']
        moves = [a for a in all_moves if 0 <= a[1] <= 26]
        targets = {(d, p, a, b) for _, d, p, _, a, b, _, kind, *_ in moves if kind == 'Transfer' and b in year}
        anchors = values(path, y, targets) if with_values else {}
        if with_values:
            assert targets == anchors.keys(), (version,y,len(targets),len(anchors))
        for k, row in year.items():
            r, z = routes[y, k], accounts[y, k]
            l = ledger['clubs'][k]['ledger']
            assert r['naam'] == row['club'] == z['club'] and int(z['loonruimte']) == row['loonruimte']
            assert int(z['rechten']) == eur(l['grossRights44']) - eur(l.get('ceded44'))
            assert int(z['premie_eu']) == sum(eur(l.get(h)) for h in ('entry', 'result', 'title'))
            assert (k in first) == bool(l['europe'])
            assert (not l.get('title')) or k in opponent
            assert not int(r['gespeeld']) or int(r['gespeeld']) == 1 + l['division']
            old = paid[k]
            budget = opening[k]
            row.update(proef=version, kasverwachting=eur(budget['cash']) if 'cash' in budget else None,
                       tegenvaller=eur(budget['downside']) if 'downside' in budget else None,
                       laagste=eur(budget['deepest']['cash']) if budget.get('deepest') else None,
                       **{h: int(r[h] or 0) for h in ('gespeeld','plaats','sportief','inschrijving','failliet')},
                       **{h: int(z[h]) for h in ('kas_slot verplichtingen krediet rechten sponsor premie_eu trainer staf '
                           'investering verkoopkas aankoopkas resultaat raming inkomsten zonder_verkoop_rood').split()},
                       vervallen=old['vervallen'], vast=old['vast'], voorwaarde=old['voorwaarde'], betaald1=old['betaald'],
                       recette=eur(l.get('gate')), eu_raming=eur(l['outlook42']['euro']), eerste_eu=first.get(k),
                       deelname=eur(l.get('entry')), uitslagen=eur(l.get('result')), titel=eur(l.get('title')),
                       finalist=opponent.get(k), koop0=0, verkoop0=0, koop=0, huur=0, verkoop=0, aankopen=0, gekocht_vijf=0,
                       huurders=0, vrij=0, boven=0 if with_values else None, onbekend=0 if with_values else None)
        for yr, day, p, name, a, b, amount, kind, rating, *_ in moves:
            assert yr == y
            if a in year and kind == 'Transfer':
                year[a]['verkoop' if day else 'verkoop0'] += eur(amount)
            if b not in year:
                continue
            row = year[b]
            if not day and kind != 'Transfer':
                continue
            if kind == 'Huur':
                row['huurders'] += 1
                row['huur'] += eur(amount)
            if kind == 'Transfervrij':
                row['vrij'] += 1
            if kind != 'Transfer':
                continue
            value = anchors.get((day, p, a, b))
            core = int(p in five(squads[b]) and row['aantal27'] >= 5)
            row['koop' if day else 'koop0'] += eur(amount)
            row['aankopen'] += int(day>0)
            row['gekocht_vijf'] += core if day else 0
            if with_values and day:
                row['boven'] += int(bool(value) and eur(amount) > value)
                row['onbekend'] += int(not value)
            played = usage.pop((y,day,p,b))
            assert int(played['som']) == eur(amount) and played['van']==a
            # Bij een volgende komst nooit de minuten van die tweede afspraak meetellen.
            stop = min((m[1] for m in all_moves if m[2]==p and m[5]==b and m[1]>day), default=173)
            active = [(kind,m) for d,kind,m in minutes[b,p] if day<=d<stop]
            assert abs(sum(m for kind,m in active if kind=='league')-float(played['minuten']))<0.1, (version,y,p,b,day,stop)
            deals.append(dict(proef=version, jaar=y, dag=day, id=b, club=row['club'], van=a, speler=p,
                              naam=name, rating=rating, som=eur(amount), waarde=value, vijf27=core,
                              basis=int(played['basis']), minuten=float(played['minuten']),
                              tot_exclusief=stop, clubduels=sum(day<=d<stop for d,kind in games[b]),
                              inzet=sum(m>0 for _,m in active),minuten_alle=round(sum(m for _,m in active),1)))
    assert not usage
    return years, deals


def changes(years):
    for y in range(1, len(years)):
        pairs = [(r, years[y+1][k]) for k, r in years[y].items()]
        eligible = [(a,b) for a,b in pairs if a['gespeeld'] and b['gespeeld'] and not a['failliet']
                    and a['sportief'] == a['inschrijving'] == b['gespeeld']]
        for a,b in eligible:
            old, new = a['gespeeld'], b['gespeeld']
            def delta(k):
                return b[k] - a[k]
            base = dict(proef=a['proef'], jaar=y+1, id=a['id'], club=a['club'], land=a['land'],
                        van=old, naar=new, plaats_oud=a['plaats'], plaats=b['plaats'], sportief=b['sportief'],
                        terugval=int(b['sportief'] > new), verder=int(0 < b['sportief'] < new),
                        oud_eu=a['premie_eu'], nieuw_eu=b['premie_eu'], oude_kas=a['kas_slot'],
                        **{'d_'+k:delta(k) for k in FIELDS},
                        d_vijf=round(delta('vijf27'), 2) if None not in (a['vijf27'], b['vijf27']) else None,
                        **{k:b[k] for k in ('kas0','kasverwachting','tegenvaller','laagste','betaald1','voorwaarde',
                            'aankopen','gekocht_vijf','koop0','koop','verkoop0','verkoop','boven',
                            'investering','resultaat','kas_slot','zonder_verkoop_rood','failliet')})
            groups = []
            if abs(old-new) == 1:
                groups.append('promotie' if old>new else 'degradatie')
            if y >= 2 and old == new and bool(a['premie_eu']) != bool(b['premie_eu']):
                groups.append('instroom' if b['premie_eu'] else 'uitstroom')
            if a['titel']:
                groups.append('titel')
            for g in groups:
                if g == 'titel':
                    pool = [(x,z) for x,z in eligible if x['id'] == a['finalist']]
                else:
                    pool = [(x,z) for x,z in eligible if x['id'] != a['id'] and x['land'] == a['land']
                            and x['gespeeld'] == z['gespeeld'] == old and bool(x['premie_eu']) == bool(a['premie_eu'])
                            and bool(z['premie_eu']) == bool(b['premie_eu'] if old != new else a['premie_eu'])]
                pair = min(pool, key=lambda x:(abs(x[0]['plaats']-a['plaats']),x[0]['id']), default=None)
                extra = dict(rivaal=pair[0]['id'] if pair else None, buur=pair[0]['club'] if pair else None,
                             afstand=abs(pair[0]['plaats']-a['plaats']) if pair and g!='titel' else None)
                for k in FIELDS:
                    extra['netto_'+k] = delta(k)-(pair[1][k]-pair[0][k]) if pair else None
                yield dict(groep=g, **base, **extra)


def summary(rows):
    for label in ('alle', *sorted({r['land'] for r in rows})):
        for group in ('promotie','degradatie','instroom','uitstroom','titel'):
            q = [r for r in rows if r['groep']==group and label in ('alle',r['land'])]
            if not q:
                continue
            med = {}
            for key in [f'{prefix}_{k}' for prefix in ('d','netto') for k in FIELDS]+['d_vijf']:
                xs = [r[key] for r in q if r[key] is not None]
                med[key] = median(xs) if xs else None
            yield dict(proef=q[0]['proef'], land=label, groep=group, n=len(q), paren=sum(bool(r['rivaal']) for r in q),
                       sterker=sum((r['d_vijf'] or 0)>0 for r in q), bekend=sum(r['d_vijf'] is not None for r in q),
                       meer_ruimte=sum(r['d_loonruimte']>0 for r in q), meer_loon=sum(r['d_loon27']>0 for r in q),
                       koopt=sum(r['koop']>0 for r in q), verkoopt=sum(r['verkoop']>0 for r in q),
                       koopt_vanaf_nul=sum(r['koop']+r['koop0']>0 for r in q),
                       bij_koop_lager=sum(r['koop']+r['koop0']>0 and r['terugval'] for r in q),
                       bij_koop_hoger=sum(r['koop']+r['koop0']>0 and r['verder'] for r in q),
                       verkoop_bij_tekort=sum(r['kasverwachting'] is not None and r['kasverwachting']<0
                                             and r['verkoop']>0 for r in q),
                       tekort=sum(r['kasverwachting'] is not None and r['kasverwachting']<0 for r in q),
                       geraamd=sum(r['kasverwachting'] is not None for r in q),
                       meer_projecten=sum(r['d_investering']>0 for r in q),
                       **{k:sum(r[k] for r in q) for k in ('aankopen','gekocht_vijf','zonder_verkoop_rood','terugval','verder','failliet')},
                       **med)


def countries(books):
    groups = defaultdict(list)
    for r in books:
        groups[r['proef'],r['jaar'],r['land'],r['gespeeld']].append(r)
    for (v,y,l,k),q in sorted(groups.items()):
        yield dict(proef=v,jaar=y,land=l,klasse=k,clubs=len(q),deelnemers=sum(r['premie_eu']>0 for r in q),
                   titels=sum(r['titel']>0 for r in q),
                   **{key:sum(r[key] for r in q) for key in ('rechten','sponsor','eu_raming','deelname','uitslagen',
                        'titel','premie_eu','koop0','koop','verkoop0','verkoop','loonruimte','loon27')})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bron', type=Path, help='Map met controle121 en controle257')
    parser.add_argument('doel', type=Path)
    parser.add_argument('--prijzen', action='store_true', help='Ook de ruwe ondertekeningen doorzoeken')
    parser.add_argument('--zomers', action='store_true', help='Alleen dag 0 en 27 van een nieuwe reeks in bron')
    args = parser.parse_args()
    args.doel.mkdir(exist_ok=True, parents=True)
    if args.zomers:
        with gzip.open(args.bron/'season-1-opening.json.gz') as f:
            build = json.load(f)['build']
        rows = []
        for y in range(1, 11):
            if not (args.bron/f'season-{y}-after-window.json.gz').exists():
                break
            s, _ = summer(args.bron, y, build)
            rows.extend(dict(build=build, **r) for r in s.values())
        save(args.doel,'zomers.csv.gz',rows)
        print(build, len(rows))
        return
    books, trades, cases, sums = [], [], [], []
    for version in (121,257):
        yrs, deals = book(args.bron / f'controle{version}/dist/sim-23901-20', version, args.prijzen)
        rows = list(changes(yrs))
        books.extend(d for year in yrs.values() for d in year.values())
        trades.extend(deals)
        cases.extend(rows)
        sums.extend(summary(rows))
        print(version, len(deals), Counter(r['groep'] for r in rows), flush=True)
    for name, data in [('boeken.csv.gz', books), ('koop.csv.gz', trades), ('wissels.csv.gz',cases),
                       ('groepen.csv',sums), ('landen.csv.gz',list(countries(books)))]:
        save(args.doel,name,data)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python.')
    main()
