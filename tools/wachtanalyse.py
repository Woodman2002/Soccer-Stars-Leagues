"""Vergelijk inschrijving, wedstrijdbewijs en doorstroming. Alle bedragen in euro's."""
import argparse
import csv
import gzip
import json
from collections import defaultdict
from math import hypot
from pathlib import Path


def snapshot(folder, year, day):
    with gzip.open(folder / f'wacht-{year}-{day}.json.gz') as stream:
        raw = json.load(stream)
    assert raw['year'] == year and str(raw['day']) == str(day).split('-')[0]
    clubs = {t['id']: t for t in raw['clubs']}
    assert len(clubs) == len(raw['clubs'])
    return raw, clubs


def opening_clubs(folder, year, meta, clubs):
    # The waiting-room sample initially covers levels four and five.
    # An unregistered team can arrive directly from a higher division.
    source = folder / f'season-{year}-opening.json.gz'
    if not source.is_file():
        return clubs
    with gzip.open(source) as stream:
        full = json.load(stream)
    assert all(full[k] == meta[k] for k in ('build','year','day','seed'))
    assert meta['day'] == 0 and clubs.keys() <= full['clubs'].keys()
    result = dict(clubs)
    for k,t in full['clubs'].items():
        fields = dict(id=k,name=t['name'],country=t['country'],d=t['division']-1,
                      cash=t['cash'],payroll=t['annualWages'])
        if k in clubs:
            assert all(clubs[k][field] == value for field,value in fields.items()), (year,k)
        else:
            assert fields['d'] < 3, (year,k)
            result[k] = fields
    return result


def euro(value):
    return None if value is None else round(value * 1000)


def distance(a, b):
    # Symmetric relative difference per axis, including opposite signs.
    def delta(k):
        x, y = a[k], b[k]
        return (x-y) / (abs(x)+abs(y)) if x or y else 0
    return hypot(delta('cash'), delta('payroll'))


FILL = 'doorgeschoven naar divisie 4'


def admission(before, entry):
    """De beslissing tijdens de inschrijving staat los van promotie na afloop."""
    waiting = before is not None and before['d'] == 4
    if waiting and entry is None:
        raise ValueError('Wachtclub ontbreekt bij de inschrijving')
    if entry and (waiting or entry['d'] == 4):
        if entry['pending'] or entry['closed'] or entry.get('withdrawn'):
            return 'gemist'
        if entry['d'] == 4:
            return 'toegelaten'
        if entry['d'] == 3:
            return FILL
        raise ValueError('Onbekende bestemming bij inschrijving')
    return 'later ingestroomd'


def recovered(earlier, year, state):
    return bool(earlier and earlier[-1]['seizoen'] == year-1 and earlier[-1]['gemist']
                and state in ('toegelaten', FILL))


def assess(folder, year, report, history, extra=None):
    samples = [snapshot(folder, year, d) for d in (0, 17, 18, 27, str(report['day'])+'-slot')]
    if (folder / f'wacht-{year+1}-0.json.gz').is_file():
        samples.append(snapshot(folder, year+1, 0))
    assert len({(s['build'],s['seed']) for s,_ in samples}) == 1, 'Gemengde proef'
    assert report['seed'] == samples[0][0]['seed'] and report['nextYear'] == year+1
    assert not samples[1][0]['registered'] and samples[2][0]['registered']
    assert report['valid'] and report['afterValid'] and not report['issues'] and not report['cash']['issues']
    opening, before, admitted, deadline, end = [part for _,part in samples[:5]]
    opening = opening_clubs(folder,year,*samples[0])
    next_start = opening_clubs(folder,year+1,*samples[5]) if len(samples) > 5 else {}
    additional = {}
    if extra is not None and year in extra:
        row=extra[year]
        assert all(row[field]==samples[1][0][field] for field in ('seed','year','day','build'))
        additional={x['id']:x for x in row['clubs']}
        assert not before.keys() & additional.keys()
    estates = {e['id'] for e in report['estates']}
    withdrawn = {e['club'] for e in report['withdrawals']}
    table = report['standings']
    defaults = samples[4][0]['defaults']
    assert len({f['id'] for f in defaults}) == len(defaults)
    # Distinguish a missing opponent from a default caused by the observed club.
    own = defaultdict(list)
    for f in defaults:
        for i,k in enumerate(('h','a')):
            if f['absent'][i]:
                own[f[k]].append(f['day'])
    rows = []
    members = {k for phase in (opening,before,admitted,deadline,end) for k,t in phase.items() if t['d']==4}
    if extra is not None:
        assert additional.keys()==members-before.keys()
    for key in sorted(members):
        t = next(phase[key] for phase in (opening,before,admitted,deadline,end) if key in phase)
        start,check,entry,close,final = (phase.get(key) for phase in (opening,before,admitted,deadline,end))
        supplement = additional.get(key,{})
        now = next_start.get(key)
        info = table.get(key,{})
        state = admission(check or start, entry)
        allowed = state == 'toegelaten'
        missed = state == 'gemist'
        games = (final or {}).get('wait',0)
        played = (final or {}).get('played',0)
        earlier = history[key]
        promoted = allowed and info.get('next',4)<4
        if now and allowed:
            promoted = now['d']<4
        peers = [x for x in opening.values() if start and x['country']==t['country'] and x['d']==3 and
                 x['id']!=key and x['payroll'] is not None and start['payroll'] is not None]
        peer = min(peers, key=lambda x:(distance(start,x),x['id']), default=None)
        r = dict(land=t['country'],seizoen=year,club=t['name'],id=key,
                 begin_divisie=start['d']+1 if start else None,
                 inschrijving=state,
                 contracten_d17=len(check['contracts']) if check else supplement.get('count'),
                 tekort_d17=check['gap'] if check else supplement.get('gap'),tekort_d27=close['gap'] if close else None,
                 competitieduels=games,alle_gespeeld=played,eigen_verstek=len(own[key]),
                 eerste_verstek=min(own[key],default=None),zonder_duel=int(allowed and not played),
                 zonder_competitieduel=int(allowed and not games),
                 promotie=int(promoted),gemist=int(missed),herstel=int(recovered(earlier, year, state)),
                 teruggetrokken=int(key in withdrawn),failliet=int(key in estates),
                 doorstart=int(now['restarted']) if now and 'restarted' in now else None,
                 opening=euro(start['cash']) if start else None,jaarloon=euro(start['payroll']) if start else None,
                 achterstand_d17=euro(check['arrears'] if check else supplement.get('arrears')),
                 onderhoud_gedekt_d18=euro(entry.get('care')) if entry else None,
                 slot_voor_afrekening=euro(final['cash']) if final else None,
                 volgende_opening=euro(now['cash']) if now else None,tekort_volgende=now.get('gap') if now else None,
                 vergelijkingsclub=peer['name'] if peer else None,
                 vergelijkingskas=euro(peer['cash']) if peer else None,
                 vergelijkingsloon=euro(peer['payroll']) if peer else None,
                 afstand=round(distance(start,peer),4) if peer else None)
        assert not missed or (not games and not promoted), (key,year,'ongeldige deelname')
        earlier.append(r)
        rows.append(r)
    return rows, samples[0][0]['build']


def export(folder, destination, required=None, extra=None):
    rows, history, builds = [], defaultdict(list), set()
    for year in range(1,10001):
        report = None
        for file in sorted(folder.glob(f'step-{year}-*.json'),key=lambda p:int(p.stem.split('-')[-1]),reverse=True):
            actual = json.loads(file.read_text())
            if actual['finished']:
                report = actual
                break
        if not report:
            break
        batch, build = assess(folder,year,report,history,extra)
        rows.extend(batch)
        builds.add(build)
    assert rows and len(builds)==1, 'Geen volledige jaargang of meer dan één motor'
    years = year-1
    if required:
        assert years == required, f'{years} van {required} seizoenen'
        assert (folder / f'wacht-{years+1}-0.json.gz').is_file(), 'Volgende opening ontbreekt'
    destination.mkdir(parents=True,exist_ok=True)
    with (destination/'wachtclubs.csv').open('w',newline='') as f:
        out=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter=';',lineterminator='\n')
        out.writeheader()
        out.writerows(rows)
    lines = ['# Wachtkamer vanaf seizoen 1', '',f'{years} voltooide seizoenen. Spelmotor `{next(iter(builds))}`. [Per club en jaar](wachtclubs.csv).','',
             '| Land | Clubs | Clubjaren | Toegelaten zonder promotie | Gemist | Direct naar 4 | Later erbij | Geen duel¹ | Hersteld | Promotie | Failliet | Doorstart² |',
             '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
    for country in sorted({r['land'] for r in rows})+['Totaal']:
        data=[r for r in rows if r['land']==country or country=='Totaal']
        totals=[country,len({r['id'] for r in data}),len(data),sum(r['inschrijving']=='toegelaten' and not r['promotie'] for r in data)]
        totals.extend([sum(r['gemist'] for r in data),sum(r['inschrijving']==FILL for r in data),
                       sum(r['inschrijving']=='later ingestroomd' for r in data)])
        assert sum(totals[3:])+sum(r['promotie'] for r in data) == len(data)
        for field in ('zonder_duel','herstel','promotie','failliet','doorstart'):
            totals.append('—' if any(r[field] is None for r in data) else sum(r[field] for r in data))
        lines.append('| '+' | '.join(map(str,totals))+' |')
    lines+=['','¹ Toegelaten, maar geen echt gespeeld officieel duel, ook geen beker. In het CSV-bestand staat daarnaast het aantal wachtkamerduels. Reglementaire uitslagen tellen apart mee bij de club die spelers mist.','',
            '² Een streep betekent dat ten minste één herstartstatus ontbreekt. Herstel is toelating na de vorige gemiste inschrijving. Doorstart betekent de vastgelegde herstart na faillissement in de volgende opening. De gebeurtenissen kunnen elkaar overlappen.','',
            'De vierdeklasser is de club in hetzelfde land met de kleinste gezamenlijke relatieve afwijking in openingskas en brutojaarloon. Per maat delen we het verschil door de som van beide absolute bedragen. De afstand is de lengte van die twee verschillen samen. Een grote afstand maakt een vergelijking zwak. De keuze toont samenhang en bewijst geen oorzaak. Bedragen zijn in euro’s. Een lege cel staat voor een niet beschikbare meting.','',
            '## Verloop per club','','T betekent toegelaten tot de wachtcompetitie, P promotie na het seizoen en M een gemiste inschrijving. D betekent dat de club al bij inschrijving is doorgeschoven naar divisie 4. L staat voor latere instroom in de wachtkamer. Een streep geeft een seizoen buiten deze meetgroep aan.','']
    for club, records in sorted(history.items(),key=lambda x:(x[1][0]['land'],x[1][0]['club'])):
        sequence=['–']*years
        for r in records:
            code = {'toegelaten':'T', 'gemist':'M', FILL:'D', 'later ingestroomd':'L'}[r['inschrijving']]
            sequence[r['seizoen']-1]='P' if r['promotie'] else code
        count = '1 clubjaar' if len(records)==1 else f'{len(records)} clubjaren'
        lines.append(f"- {records[0]['land']} · {records[0]['club']} ({club}) · {count} · "+' '.join(sequence))
    (destination/'wachtkamer.md').write_text('\n'.join(lines)+'\n')
    print(years,'seizoenen,',len(rows),'clubjaren,',len(history),'clubs,',sum(x['competitieduels'] for x in rows),'deelnames')


if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('bron',type=Path)
    args.add_argument('uit',type=Path)
    args.add_argument('--volledig',type=int)
    args.add_argument('--toegang',type=Path)
    cli=args.parse_args()
    extra={r['year']:r for r in json.loads(cli.toegang.read_text())} if cli.toegang else None
    export(cli.bron,cli.uit,cli.volledig,extra)
