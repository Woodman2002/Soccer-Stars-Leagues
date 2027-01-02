"""Controle 40-33. Bedragen worden buiten het spel in euro's aangesloten."""
import csv
import gzip
import json
import sys
import zipfile
from collections import Counter
from hashlib import sha256
from pathlib import Path
from statistics import mean, median

BUILD = '787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d'
SOURCE = 'aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'


def eur(k):
    return round(k * 1000)


def five(group):
    return sorted(group, key=lambda a: (-a['rating'], a['id']))[:5]


def grade(group):
    if len(group) >= 5:
        return sum(a['rating'] for a in five(group)) / 5


def week(day):
    # Gelijke stappen als de historische salarisadministratie, inclusief
    # de fractie van de lopende week. Alle betaaldagen liggen op hele dagen.
    pay = [(172 * i + 26) // 52 for i in range(53)]
    n = max(i for i, d in enumerate(pay) if d <= day)
    return 52 if day == 172 else n + (day - pay[n]) / (pay[n+1] - pay[n])


def export(path, rows):
    with path.open('w', newline='', encoding='utf8') as f:
        out = csv.DictWriter(f, fieldnames=rows[0].keys(), lineterminator='\n')
        out.writeheader()
        out.writerows(rows)


def run(root, dossier, archive, out, years=range(1,11)):
    if not __debug__:
        raise RuntimeError('Gebruik Python zonder -O om alle controles uit te voeren.')
    raw = zipfile.ZipFile(archive).read('Onderzoek-2.41.html') if archive.suffix == '.zip' else archive.read_bytes()
    assert sha256(raw).hexdigest() == SOURCE
    source = json.JSONDecoder().raw_decode(raw.decode().split('const data=', 1)[1])[0]['clubs']

    def read(year, kind):
        name = f'season-{year}-{kind}.json.gz'
        with gzip.open(root / name, 'rt', encoding='utf8') as stream:
            value = json.load(stream)
        assert value['year'] == year and value['seed'] == 23901 and value.get('build', BUILD) == BUILD
        return value

    def snapshot(y, name):
        s = read(y, name)
        assert s['day'] == (28 if name == 'after-window' else 0)
        assert set(s['clubs']) == set(source)
        return {k: v['roster'] for k, v in s['clubs'].items()}

    lines, teams, missing = [], [], []
    for y in years:
        opening, window, following = snapshot(y,'opening'), snapshot(y,'after-window'), snapshot(y+1,'opening')
        end = {p['id']: c for c, team in following.items() for p in team}
        # In de bron heeft een club met minder dan vijf spelers geen
        # geldige sterkte. De zomerranglijst toont wél de losse namen.
        def listed(teams):
            return {p['id'] for team in teams.values() if len(team)>=5 for p in five(team)}
        initial, afterwards = listed(opening), listed(following)
        partial = {p['id'] for team in opening.values() if len(team)<5 for p in team}
        assert initial.isdisjoint(partial)
        for k, roster in opening.items():
            assert grade(roster) == source[k]['open'][y-1]['q']
            assert grade(following[k]) == source[k]['open'][y]['q']
        players = read(y,'players')
        last = {p['id']: p for p in players['rows']}
        money = read(y,'cash')['clubs']
        deals = [a for a in players['market'] if a[0] == y]
        loans = {a[2]: a for a in deals if a[7] == 'Huur'}
        assert len(loans) == sum(a[7] == 'Huur' for a in deals)
        bought = {a[2]: a for a in deals if a[7] == 'Koopoptie'}
        stubs = json.loads((dossier / f'{y}.json').read_text())
        assert (stubs['version'], stubs['y']) == (BUILD,y)
        terms = {a['id']: a for a in stubs['rows']}
        assert set(loans) == set(terms) and set(bought) <= set(loans)
        history = json.loads((dossier / f'slot-{y}.json').read_text())['rows'] if y >= 3 else {}
        paid, games, starts, anyone, league = Counter(), Counter(), Counter(), Counter(), Counter()
        for a in deals:
            paid[a[5]] += eur(a[6])
        fixtures = read(y,'lineups')
        assert fixtures['missing'] == fixtures['forfeits'] == 0
        for match in fixtures['games']:
            for side in match['teams']:
                team = side['club']
                games[team] += 1
                lineup = [a for a in side['entries'] if a['start']]
                assert len(lineup) == 5
                for a in lineup:
                    starts[team,a['id']] += 1
                    if match['type']=='league':
                        league[team,a['id']] += 1
                    anyone[a['id']] += 1
        assert all(anyone[i] == last[i]['starts'] for i in loans)
        observed = set()
        for club, group in window.items():
            published = source[club]['window'][y-1]
            first = five(group)
            assert grade(group) == published['q']
            display = [f"{a['name']} ({a['rating']}{'*' if a.get('owner') else ''})" for a in first]
            assert display == published['five'], (y, club, display, published['five'])
            own = [a for a in group if not a.get('owner')]
            n = len(group)-len(own)
            chosen = sum(bool(a.get('owner')) for a in first)
            if chosen != published['loans']:
                missing.append((y, club, chosen, published['loans']))
            assert published['loans'] == sum('*' in a for a in published['five'])
            boundary = first[-1]['rating'] if first else 0
            above = [a for a in first if a['rating'] > boundary]
            tied = [a for a in group if a['rating'] == boundary]
            sure = sum(bool(a.get('owner')) for a in above)
            free = len(first)-len(above)
            tie_loan = sum(bool(a.get('owner')) for a in tied)
            low = sure + max(0, free - (len(tied)-tie_loan))
            high = sure + min(free, tie_loan)
            assert low <= chosen <= high and low <= published['loans'] <= high
            assert len(following[club]) == sum('owner' not in a for a in following[club])
            teams.append(dict(jaar=y, club=club, naam=source[club]['name'], huur=n, in_vijf=chosen, minimum=low,
                              maximum=high, begin=grade(opening[club]), selectie=len(group), eigen=len(own),
                              na_markt=grade(group), zonder_huur=grade(own), eigen_volgend=len(following[club]),
                              volgende_opening=grade(following[club]), wedstrijden=games[club]))
            for p in group:
                if not p.get('owner'):
                    continue
                i = p['id']
                assert i not in observed
                observed.add(i)
                a, b = terms[i], last[i]
                assert loans[i][1:8] == [a['start'],i,p['name'],a['from'],club,a['fee'],'Huur']
                assert a['from'] == p['owner'] and a['to'] == club and a['weekly'] == p['weekly']
                event, day = a.get('assessment'), a.get('end')
                older = history.get(i)
                if older:
                    if event:
                        assert [day,event] == [older[1],older[6]]
                    else:
                        day, event = older[1], older[6]
                if not event:
                    # A retired player may no longer be present in the new
                    # year. Count only a contract still on loan at closure.
                    assert b['owner'] == p['owner'] and b['team'] == club and b['wage'] == a['weekly']
                    assert anyone[i] == starts[club,i]
                    day, minutes, route, refund = 172, b['minutes'], 'laatste dag', 0
                else:
                    minutes, route = event[1], event[4]
                    refund = eur(event[7]) if len(event) > 7 else 0
                    if a.get('usage'):
                        assert abs(a['usage'][4] - minutes) < 1e-5
                assert (i in bought) == (route in ('option','mandatory'))
                option = 0
                if i in bought:
                    assert bought[i][1] == day and bought[i][6] == a['option']
                    option = eur(bought[i][6])
                assert 0 <= refund <= eur(a['fee'])
                left, total = round(12*(52-week(day))), round(12*(52-week(a['start'])))
                expected = (2*left*eur(a['fee'])+total)//(2*total) if route == 'recall' else 0
                assert refund == expected
                paid[club] -= refund
                assert abs(week(a['start'])-a['since']*52) < 1e-8
                if a['through'] is not None:
                    assert abs(week(day)-a['through']*52) < 1e-8
                wage = eur(a['weekly'])*a['share']*(week(day)-week(a['start']))
                ledger = money[club]['ledger']
                due = max(0, eur(ledger.get('playerCost11',0))-eur(ledger.get('playerPaid11',0)))
                lines.append(dict(jaar=y, speler=i, naam=p['name'], club=club, van=p['owner'], in_openingsvijf=int(i in initial),
                                  onvolledig_begin=int(i in partial), in_vijf=int(p in first),
                                  in_volgende_vijf=int(i in afterwards), basis=starts[club,i],
                                  competitie_basis=league[club,i], andere_basis=anyone[i]-starts[club,i],
                                  duels=games[club], minuten=minutes, begin=a['start'], einde=day, reden=route,
                                  huursom=eur(a['fee']), restitutie=refund, koop=option, weekloon=eur(a['weekly']),
                                  loonaandeel=a['share'], loonlast=round(wage,6), club_loontekort=due, volgend=end.get(i,'')))
        assert set(loans) == observed
        for club, row in money.items():
            assert paid[club] == eur(row['ledger'].get('signings',0)), (y,club,paid[club],row['ledger'].get('signings',0))

    assert not missing, missing[:12]
    if len(years) == 10:
        assert len(lines) == 3473 and sum(a['in_vijf'] for a in lines) == 2643
        assert len(teams) == 2720 and sum(a['basis'] for a in lines) == 40399
        reserves = [r for r in lines if not r['in_openingsvijf']]
        assert len(reserves) == 2696 and sum(r['in_vijf'] for r in reserves) == 2072
        assert sum(r['in_volgende_vijf'] for r in reserves) == 341
        assert sum(r['in_volgende_vijf'] and r['volgend'] != r['club'] for r in reserves) == 314
    out.mkdir(exist_ok=True, parents=True)
    export(out/'clubs.csv',teams)
    export(out/'spelers.csv',lines)
    print('Huurcontracten',len(lines),'groepen',len(teams),'niet bij aanvang',sum(not r['in_openingsvijf'] for r in lines))
    print('Einde',Counter(a['reden'] for a in lines))
    print('Huursom',sum(a['huursom'] for a in lines),'mediaan',median(a['huursom'] for a in lines),
          'terug',sum(a['restitutie'] for a in lines),'loon',round(sum(a['loonlast'] for a in lines),2),
          'koop',sum(a['koop'] for a in lines),'loonproblemen',sum(a['club_loontekort']>0 for a in lines))
    comparable = [a for a in teams if a['zonder_huur'] is not None]
    print('Vergelijkbaar',len(comparable),'winst',mean(a['na_markt'] - a['zonder_huur'] for a in comparable),
          'minstens drie',sum(round(a['na_markt']-a['zonder_huur'],1)>=3 for a in comparable))


if __name__ == '__main__':
    run(*map(Path,sys.argv[1:]))
