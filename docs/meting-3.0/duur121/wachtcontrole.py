"""Herlees alle meetdagen en de werkelijke uitslagen. Geen voorgeselecteerde clubs."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from csv import DictReader, DictWriter
import gzip
import json
from pathlib import Path

here = Path(__file__).parent
motor = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as f:
        return list(DictReader(f, delimiter=';'))


def raw(path):
    with gzip.open(path) as f:
        q = json.load(f)
    assert q['build'] == motor and q['seed'] == 23901, path
    return q


def inspect(src):
    indexed = read(here / 'wachtclubs.csv')
    waits = {(int(r['seizoen']), r['id']): r for r in indexed}
    assert len(waits) == len(indexed)
    openings = {(int(r['jaar']), r['club']): r for r in read(here / 'Inschrijving.csv')}
    books = {(int(r['seizoen']), r['id']): r for r in read(here / 'jaren/clubjaren.csv')}
    assert len(openings) == len(books) == 2720
    history = defaultdict(list)
    for year in range(1, 11):
        days = [raw(p) for p in src.glob(f'wacht-{year}-*.json.gz')]
        assert {0, 17, 18, 27, 172} <= {d['day'] for d in days}
        seen = {t['id'] for d in days for t in d['clubs'] if t['d'] == 4}
        assert seen == {k for y, k in waits if y == year}
        participants = defaultdict(list)
        # Het uitslagenbestand bevat geen startwaarde. Koppel elk duel
        # aan het afzonderlijk opgeslagen opstellingsbestand dat die wel heeft.
        with gzip.open(src / f'duels-{year}.json.gz') as f:
            results = json.load(f)
        assert results['year'] == year and results['build'] == motor
        games = results['results']
        log = raw(src / f'season-{year}-lineups.json.gz')
        assert log['year'] == year and not log['missing']
        lineups = {f['id']:f for f in log['games']}
        assert len(lineups) == len(log['games'])
        assert len(games) == len({f['id'] for f in games})
        for f in games:
            if f['type'] == 'wait':
                assert {f['h'], f['a']} <= seen
            if f.get('forfeit'):
                assert f['id'] not in lineups
                continue
            if f['type'] != 'intl':
                recorded = lineups.pop(f['id'])
                assert [t['club'] for t in recorded['teams']] == [f['h'], f['a']]
                assert [recorded['day'], recorded['score']] == [f['day'], f['sc']]
            for k in (f['h'], f['a']):
                participants[k].append(f)
        assert not lineups
        nxt = {r['id']: r for r in raw(src / f'wacht-{year+1}-0.json.gz')['clubs']}
        for k in sorted(seen):
            a, b, r = openings[year,k], books[year,k], waits[year,k]
            assert a['naam'] == b['club'] == r['club']
            assert a['klasse_start'] == r['begin_divisie']
            assert a['niet_ingeschreven'] == r['gemist']
            assert b['failliet'] == str(bool(int(r['failliet'])))
            assert int(r['doorstart']) == int(nxt.get(k, {}).get('restarted', False))
            took = a['niet_ingeschreven'] == '0'
            if not took:
                assert r['inschrijving'] == 'gemist' and not participants[k]
            elif b['niveau'] == '4':
                assert a['klasse_start'] == '5' and r['inschrijving'] == 'doorgeschoven naar divisie 4'
            else:
                assert b['niveau'] == '5' and r['inschrijving'] == 'toegelaten'
            old = openings.get((year-1,k))
            assert int(r['herstel']) == int(bool(took and old and int(old['niet_ingeschreven'])))
            assert int(r['promotie']) == int(took and b['niveau']=='5' and int(b['na_jaarwisseling'])<5)
            played = participants[k]
            matches = [f for f in played if f['type'] == 'wait']
            assert len(played) == int(r['alle_gespeeld']) == int(a['uitgespeeld'])
            assert len(matches) == int(r['competitieduels'])
            if matches:
                assert len(matches) == 2
                assert (matches[0]['h'], matches[0]['a']) == (matches[1]['a'], matches[1]['h'])
            cup = sum(f['type']=='cup' for f in played)
            if took and b['niveau']=='5' and not matches:
                assert len(played) == cup > 0
                assert sum(other['land']==r['land'] and other['inschrijving']=='toegelaten'
                           for (y,_),other in waits.items() if y==year) == 1
            history[k].append((year,r,cup))
    return history


def summarize(history):
    for k, entries in sorted(history.items(),key=lambda x:(x[1][0][1]['land'],x[1][0][1]['club'])):
        turns = []
        prior = None
        for year,r,cup in entries:
            if prior is None or year != prior[0]+1 or prior[1]['failliet']=='1' or prior[1]['promotie']=='1':
                turns.append([])
            turns[-1].append(year)
            prior = year,r
        groups = [str(g[0]) if len(g)==1 else f'{g[0]}–{g[-1]}' for g in turns]
        opening = entries[0][1]
        yield dict(land=opening['land'],id=k,club=opening['club'],clubjaren=len(entries),
                   perioden=len(turns),seizoenen=', '.join(groups),langste=max(map(len,turns)),
                   direct_naar_vier=sum(r['inschrijving']=='doorgeschoven naar divisie 4' for _,r,_ in entries),
                   alleen_beker=sum(r['zonder_competitieduel']=='1' and cup>0 for _,r,cup in entries),
                   **{key:sum(int(r[key]) for _,r,_ in entries) for key in
                      ('competitieduels','gemist','herstel','promotie','failliet','doorstart')})


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('uit',type=Path)
    opt = args.parse_args()
    reports = list(summarize(inspect(opt.bron)))
    with opt.uit.open('w',newline='',encoding='utf-8') as f:
        out = DictWriter(f, fieldnames=reports[0].keys(), delimiter=';', lineterminator='\n')
        out.writeheader()
        out.writerows(reports)
    for name in ('perioden','clubjaren','langste','alleen_beker','gemist'):
        print(name, sorted(Counter(r[name] for r in reports).items()))
