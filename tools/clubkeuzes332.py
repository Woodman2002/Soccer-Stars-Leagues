"""H-C10. Volg de negen historische clubcodes via de archieven. Schrijf alleen naar stdout."""
import csv
import gzip
import json
import sys
from collections import defaultdict
from pathlib import Path
from clubroutes327 import difference, readings

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/meting-3.0/duur327'
CLUBS = dict(zip('c68 c266 c92 c231 c26 c175 c23 c211 c0'.split(),
                 ['Bayern München', 'Feirense', 'Bochum', 'Seraing', 'Vitesse',
                  'Lens', 'Roda JC Kerkrade', 'Antwerp', 'PSV']))
HASH = {241:'787f3e28', 121:'99e825dc', 257:'b361f12f', 332:'f3a7e5e3'}


def rows(run, file):
    with gzip.open(DOC / f'routes{run}' / f'{file}.csv.gz', 'rt', encoding='utf8') as s:
        yield from csv.DictReader(s, delimiter=';')


def table(run, file):
    records = [r for r in rows(run, file) if r['id'] in CLUBS]
    result = {(int(r['jaar']), r['id']):r for r in records}
    assert len(result) == len(records) == 90
    return result


def source(folder, version):
    with gzip.open(folder / 'season-1-opening.json.gz') as s:
        build = json.load(s)['build']
    assert build.startswith(HASH[version])
    def read(year, part):
        return readings(folder, year, part, build)
    return read


def opening(read, year):
    clubs = read(year, 'opening')['clubs']
    selected = {k:clubs[k] for k in CLUBS}
    for k, t in selected.items():
        assert t['name'] == CLUBS[k]
        ratings = sorted([p['rating'] for p in t['roster']], reverse=True)
        assert all(not p.get('owner') for p in t['roster'])
        assert t['quality'] == (sum(ratings[:5])/5 if len(ratings) >= 5 else None)
    return selected


def matches(read, years):
    starts = defaultdict(int)
    minutes = defaultdict(float)
    counts = defaultdict(int)
    for y in sorted(years):
        fixtures = read(y, 'lineups')
        assert not fixtures['missing']
        for game in fixtures['games']:
            for t in game['teams']:
                k = t['club']
                counts[y,k] += 1
                for p in t['entries']:
                    tag = y,k,p['id']
                    starts[tag] += int(p['start'])
                    minutes[tag] += p['minutes']
        del fixtures
    def usage(y,k,p):
        if y not in years:
            return '–'
        return f'{starts[y,k,p]}/{round(minutes[y,k,p])}'
    return usage, counts


def former(folder):
    read = source(folder,241)
    a, b = opening(read,1), opening(read,11)
    assert a['c0']['coach']=='me'
    for k in CLUBS:
        print(241,k,CLUBS[k],a[k]['quality'],b[k]['quality'],b[k]['division'])


def cases(scratch, run):
    read = source(scratch / f'controle{run}/dist/sim-23901-20',run)
    year, field, money = (table(run, key) for key in ('clubjaren','veld','geld'))
    with gzip.open(scratch / f'controle327/vrijgave2/events-{run}.json.gz') as f:
        hist = json.load(f)
    assert hist['seed']==23901 and hist['year']==11 and hist['build']==read(1,'opening')['build']
    first = {y:opening(read,y) for y in range(1,12)}
    assert first[1]['c0']['coach']!='me'
    swaps = defaultdict(list)
    for r in rows(run,'rangwissels'):
        if r['club'] in CLUBS:
            swaps[int(r['jaar']),r['club']].append(r)
    peak = {}
    for k in CLUBS:
        gaps = {}
        route = []
        for y in range(1,11):
            a,b = first[y][k],first[y+1][k]
            r = year[y,k]
            assert [float(r[col]) if r[col] else None for col in ('opening','volgende')] == [a['quality'],b['quality']]
            same,gain,turnover = difference(a,b)
            if same is not None:
                assert (same,gain,turnover)==(int(r['zelfde_vijf']),float(r['ontwikkeling']),float(r['wisseling']))
                gaps[y] = round(5*abs(b['quality']-a['quality']))
                # rang328 bewaart de invoervolgorde bij een gelijke rating. De totaalsom moet gelijk zijn.
                def group(team):
                    return {p['id']:p for p in sorted(team['roster'], key=lambda p:-p['rating'])[:5]}
                x,z = group(a),group(b)
                assert {p['id'] for p in swaps[y,k]} == z.keys()-x.keys()
                assert {p['vertrek'] for p in swaps[y,k]} == x.keys()-z.keys()
                assert sum(int(p['verschil']) for p in swaps[y,k])+sum(z[i]['rating']-x[i]['rating'] for i in x.keys()&z.keys()) == round(5*(gain+turnover))
            route.append(r['gespeeld']+'.'+r['plaats']+('*' if r['failliet']=='1' else ''))
        peak[k] = max(gaps,key=gaps.get)
        print(run,k,CLUBS[k],first[1][k]['quality'],first[11][k]['quality'],len(gaps),*route)
    periods = set(peak.values()) | {s+1 for s in peak.values() if s<10}
    usage, counts = matches(read,periods)
    deals,stops = {},{}
    for y in sorted(periods):
        yearlog = read(y,'players')
        deals[y] = yearlog['market']
        stops.update({x[0]:x[2:5] for x in yearlog['retirements']})
        del yearlog
    for k,y in peak.items():
        key = y,k
        r,m,v = year[key],money[key],field[key]
        assert int(v['alle'])==counts[key]
        print(run,k,y,'vijf',*(r[f] for f in ('opening','volgende','ontwikkeling','wisseling')),
              'kas',*(m[f] for f in ('kas_open','kas_slot','betaald','aankoopkas','verkoopkas')),
              'veld',*(v[f] for f in ('alle','basis','tegen_basis','saldo')))
        old = {p['id']:p for p in first[y][k]['roster']}
        for row in swaps[key]:
            p,q = row['id'],row['vertrek']
            assert old[q]['rating']==int(row['oud'])
            print(' ',row['speler'],p,row['rating'],row['registratie'],row['van'],usage(y,k,p),usage(y+1,k,p),
                  '|',old[q]['name'],q,row['oud'],row['gebleven'],usage(y,k,q))
            if q in stops and stops[q][0]==y:
                print('   gestopt',q,stops[q])
            for i in (p,q):
                changes = [e for e in hist['people'][i] if (y,0)<=tuple(e[:2])<=(y+1,0) and e[3]==k]
                if changes:
                    print('   ',i,changes)
        for e in reversed(deals[y]):
            if k in e[4:6]:
                print(' ',e,usage(y,k,e[2]))
    return first[1]


def recent(folder):
    read = source(folder,332)
    history = json.loads((folder/'jaren.json').read_text())
    assert history['build']==read(1,'opening')['build'] and history['seed']==23901
    a,b = opening(read,1),opening(read,2)
    usage,counts = matches(read,{1})
    players = read(1,'players')
    events = players['market']
    schools = {pid:src for pid,src,dst in players['graduates'] if dst in CLUBS}
    for k in CLUBS:
        r = history['years'][0]['clubs'][k]
        print(332,k,CLUBS[k],r['d'],r['p'],a[k]['quality'],b[k]['quality'],b[k]['division'],counts[1,k])
        old = {p['id'] for p in a[k]['roster']}
        print('  nieuw bij opening',[(p['id'],p['name'],p['rating'],usage(1,k,p['id']),schools.get(p['id'])) for p in b[k]['roster'] if p['id'] not in old])
        for e in reversed(events):
            if k in e[4:6]:
                print(' ',e,usage(1,e[5],e[2]) if e[5].startswith('c') else '–')
    return a


def overview(run):
    # De meegeleverde tabellen zijn ook los van de grote archieven leesbaar.
    t = table(run,'clubjaren')
    money = table(run,'geld')
    field = table(run,'veld')
    moves = list(rows(run,'rangwissels'))
    for k in CLUBS:
        timeline = [r for (y,c),r in sorted(t.items()) if c==k]
        eligible = [r for r in timeline if r['opening'] and r['volgende']]
        row = max(eligible,key=lambda r:abs(round((float(r['volgende'])-float(r['opening']))*5)))
        key = int(row['jaar']),k
        assert row['naam']==CLUBS[k]
        print(run,k,CLUBS[k],timeline[0]['opening'],timeline[-1]['volgende'],len(eligible),
              *(v['gespeeld']+'.'+v['plaats']+('*' if v['failliet']=='1' else '') for v in timeline))
        print('  S'+row['jaar'],row['opening'],row['volgende'],row['ontwikkeling'],row['wisseling'],
              money[key]['kas_open'],money[key]['kas_slot'],field[key]['basis'],field[key]['tegen_basis'])
        for m in moves:
            if (int(m['jaar']),m['club'])==key:
                print(' ',m['speler'],m['rating'],m['registratie'],m['van'],m['vertrek'],m['oud'],m['gebleven'])


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python.')
    if sys.argv[1:]==['--overzicht']:
        overview(121)
        overview(257)
        sys.exit()
    root = Path(sys.argv[1]) if len(sys.argv)>1 else ROOT.parent/'scratch'
    former(root/'trainer241/dist/sim-23901-20')
    samples = [cases(root,121),cases(root,257),recent(root/'controle327/selectie')]
    for k in CLUBS:
        assert len({tuple(sorted((p['id'],p['rating']) for p in s[k]['roster'])) for s in samples})==1
