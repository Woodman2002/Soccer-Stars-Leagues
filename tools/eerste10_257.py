"""Tien seizoenen van de gearchiveerde proef 257. Houd opvolgers en openingsdagen apart."""
import argparse
from collections import Counter, defaultdict
import gzip
import json
from pathlib import Path

import betalingsvolgorde49 as sig
from signalen257 import WORKER, moment


def doorstarts(rows, first):
    groups = defaultdict(list)
    for row in rows:
        groups[row['id']].append(row)
    assert len(groups) == len(first) == 272
    spells = []
    for i, sequence in groups.items():
        assert [x['jaar'] for x in sequence] == list(range(1, 11))
        start = 0
        for end, row in enumerate(sequence, 1):
            if row['jaarbesluit'] != 'failliet' and end != len(sequence):
                continue
            c = sig.control(sequence[start:end], first[i] if not start else {})
            if not start:
                assert c['loon'] == first[i]['loon_vanaf'] and c['maatregel'] == first[i]['maatregel']
            spells.append(c)
            start = end
    assert sum(r['tot']-r['vanaf']+1 for r in spells) == 2720
    return sorted(spells, key=lambda x: (x['vanaf'], x['club']))


def bron(root, year, name):
    with gzip.open(root / f'season-{year}-{name}.json.gz') as f:
        data = json.load(f)
    assert data['year'] == year and data['build'] == WORKER and data['seed'] == 23901
    return data['clubs']


def risico(root, folder, basis):
    annual = sig.records(folder, 'clubjaren')
    judgments = sig.records(basis, 'jaartoets')
    estates = sig.records(folder, 'boedels')
    result = []
    for year in range(1, 11):
        focus = {i for (y, i), row in annual.items() if y == year and
                 (int(row['duels']) == 0 or row['jaarbesluit'] == 'failliet')}
        if not focus:
            continue
        last = bron(root, year-1, 'last-match')
        new = bron(root, year, 'opening')
        events = defaultdict(dict)
        offers = Counter()
        with gzip.open(root / f'herstel-{year}.jsonl.gz') as f:
            for line in f:
                e = json.loads(line)
                if e['day'] > 17:
                    break
                i, kind = e['id'], e['event']
                if i not in focus:
                    continue
                assert e['year'] == year
                if kind in ('entry', 'opening'):
                    assert e['day'] == (17 if kind == 'entry' else 0)
                    assert kind not in events[i]
                    events[i][kind] = e
                if kind == 'review' and e['credit']['ok']:
                    offers[i] += 1
        for i in sorted(focus, key=lambda c: new[c]['name']):
            key = year, i
            current, prev, case = annual[key], annual[year-1,i], judgments[key]
            start, check = events[i]['opening'], events[i]['entry']
            prev_group = {p['id']: p for p in last[i]['roster']}
            active = {p['id'] for p in new[i]['roster']}
            assert len(active) == int(current['contracten_begin'])
            group = [p for p in check['roster'] if p[1]>0 and p[4]!=i and p[5] is None]
            ready = sum(max(p[2] or 0,p[3] or 0)<=17 for p in group)
            assert ready == int(case['fit17'])
            assert (ready < 5) == (not int(current['duels']))
            assert not set(check.get('venues') or []) & {'medical','training','stand'}
            assert sig.euros(start['cash']) == int(current['kas_dag0'])
            assert sig.euros(start['players']+start['coach']) == int(current['loon_opening'])
            entry = check['entry']
            entered, absent = [sig.euros(entry[k]['closing']) for k in ('entered','absent')]
            assert entered-absent == sig.euros(entry['difference'])
            debt = int(current['uitspraakbedrag'])
            limit = int(current['erkende_dekking'])
            after = int(current['na_verkoop'])
            assert (key in estates) == (current['jaarbesluit'] == 'failliet') == (debt>limit)
            assert after == int(case['tekort_kas']) and limit == int(case['dekking'])
            estate = estates.get(key)
            if estate:
                assert (debt,limit) == (int(estate['tekort']),int(estate['dekking']))
                # De boedel neemt ook de niet opeisbare hoofdsom en transfertermijnen mee.
                assert int(estate['vorderingen']) == after+int(estate['hoofdsom'])+int(estate['transfers'])
                assert int(estate['herstart']) == year+1
            result.append(dict(jaar=year,id=i,club=current['club'],duels_vorig=prev['duels'],
                laatste_selectie=len(prev_group),verdwenen=len(prev_group.keys()-active),
                daarvan_laatste_contractjaar=sum(prev_group[p]['contract']==1 for p in prev_group.keys()-active),
                nieuw=len(active-prev_group.keys()),aantal_start=len(active),kas=sig.euros(start['cash']),
                loon_open=current['loon_opening'],toezicht_begin=start['watch'],
                verkoopwaarde_begin=sum(sig.euros(a) for a in start['property'].values()),
                krediet_mogelijk_begin=int(start['bank']['ok']),positieve_beoordelingen_tot_17=offers[i],
                aantal_17=len(group),fit17=ready,verbod17=case['verbod17'],raming_met=entered,raming_zonder=absent,
                duels=current['duels'],verkoop_gebouw=current['afstoting'],besluit=current['jaarbesluit'],
                dag_failliet=estate['dag'] if estate else '',tekort_besluit=debt,dekking=limit,
                tekort_slot=after,boedel=estate['vorderingen'] if estate else ''))
    assert len(estates) == sum(bool(r['dag_failliet']) for r in result)
    return result


def run(root, folder, out):
    register, basis = folder/'bronnen/toezicht', folder/'basis'
    events, changes = sig.history(root, register, basis, 10, WORKER)
    spells = doorstarts(events, {r['id']: r for r in sig.csv_rows(basis,'eerste')})
    risk = risico(root, register, basis)
    mission = moment(root, 2, 17)
    trips = {(mission['id'],mission['year'],mission['day']):mission['euros']}
    pay = sig.payday(root, basis, 10, WORKER, trips)
    assert {r['id'] for r in pay} == {r['id'] for r in spells if r['vanaf']==1 and r['loon']}
    assert len(pay) == len({r['id'] for r in pay})
    out.mkdir(exist_ok=True, parents=True)
    for stem, data in [('eerste',spells),('risico',risk),('betaling',pay),('openingsdag',changes)]:
        sig.export(out,stem,data)
        print(stem,len(data))
    for k in ('loon','krediet','maatregel','waarschuwing'):
        print(k, sum(r[k]!='' for r in spells if r['vanaf']==1), 'clubs tot eerste faillissement,',
              sum(r[k]!='' for r in events), 'clubjaren')
    print(Counter(r['soort'] for r in pay))


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    for key in ('root','folder','out'):
        args.add_argument(key, type=Path)
    run(**vars(args.parse_args()))
