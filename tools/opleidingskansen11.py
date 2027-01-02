"""Vergelijk een eerste baan met de opening op gelijke leeftijden en kansen.

Gebruik na selecties11.py en tests/selectiemeting11.py. De speler blijft
dezelfde bij een transfer. Tel alleen geregistreerde mogelijkheden in de
speelbare competities. Een interland, blessure of huur buiten dat gebied
voegt hier geen kans toe. Niemand krijgt minuten uit een fictief seizoen.
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean, median
import csv
import gzip
import json
import sys


def rows(folder, name):
    with gzip.open(folder / f'{name}.csv.gz', 'rt', encoding='utf-8-sig', newline='') as stream:
        yield from csv.DictReader(stream, delimiter=';')


def contracts(folder, people, keys):
    """Read the actual terms at graduation, before a loan or a summer rollover."""
    events = {}
    for year in sorted({int(people[k]['contractjaar']) for k in keys}):
        with gzip.open(folder / f'keuzes-{year}.json.gz') as stream:
            signed = json.load(stream)['rows']
        for row in signed:
            k = row.get('player')
            if row['event'] != 'signed' or k not in keys:
                continue
            p = people[k]
            which = row['year'], row['day'], row['club']
            if which != (int(p['contractjaar']), int(p['contractdag']), p['club']):
                continue
            assert year == row['year'] and row['age'] == int(p['contractleeftijd'])
            assert row['years'] > 0
            assert k not in events, (k, which)
            events[k] = row
    assert events.keys() == keys, sorted(keys - events.keys())
    return events


def result(folder):
    with gzip.open(folder / 'selectie-before-1-0.json.gz') as stream:
        origin = json.load(stream)
    people = {r['id']: r for r in rows(folder, 'loopbanen')}
    opening = {key for key, p in origin['people'].items() if p['kind'] == 'club'}
    assert all(people[key]['eerste'] == 'S1 d0' and people[key]['status'] == 'club' for key in opening)
    domestic = {key for key, r in people.items() if r['contractjaar'] and r['club'] in origin['clubs']}
    assert domestic and opening.isdisjoint(domestic)
    abroad = {k for k, r in people.items() if r['contractjaar']} - domestic
    def age(key):
        p = people[key]
        return int(p['leeftijd'] if key in opening else p['contractleeftijd'])
    ages = set(map(age, domestic))
    young = {k for k in opening if age(k) in ages}
    new = {k for k in young if people[k]['speelverleden'] == '0'}
    other = young - new
    print('Leeftijd bij de start van het spel en bij ondertekening', sorted(ages))
    print('Zelfde leeftijden bij aanvang', len(young), 'waarvan nul geschatte eerdere minuten', len(new))
    print('Eerste profcontract bij speelbare club', len(domestic), 'elders', len(abroad))
    signed_terms = contracts(folder, people, domestic)
    print('Resterende jaren bij opening op dezelfde leeftijden',
          sorted(Counter(int(people[k]['eerste_duur']) for k in young).items()))
    print('Jaren bij ondertekening', sorted(Counter(r['years'] for r in signed_terms.values()).items()),
          'afwijkend op eerste meetpunt bij een speelbare club',
          sum(str(r['years']) != people[k]['eerste_duur'] for k, r in signed_terms.items()))
    matches = defaultdict(list)
    available = Counter()
    minutes_year = Counter()
    for r in rows(folder, 'opstellingen'):
        if r['beschikbaar'] != 'True':
            assert float(r['minuten']) == 0
            continue
        key = r['id']
        p = people[key]
        date = int(r['jaar']), int(r['dag'])
        available[date[0], key, r['club']] += 1
        minutes_year[date[0], key] += float(r['minuten'])
        if p['contractjaar']:
            assert date >= (int(p['contractjaar']), int(p['contractdag']))
        matches[key].append((date, r['duel'], int(r['rang']), r['basis'] == 'True', float(r['minuten'])))
    for k in opening | domestic | abroad:
        schedule = matches[k]
        schedule.sort()
        assert len({(d, match) for d, match, *_ in schedule}) == len(schedule)
        assert abs(sum(m for *_, m in schedule) - float(people[k]['minuten'])) < .001
        assert sum(start for _, _, _, start, _ in schedule) == int(people[k]['basis'])
    def outcome(keys, n):
        complete = {k for k in keys if len(matches[k]) >= n}
        if not complete:
            return dict(aantal=len(keys), kort=len(keys))
        starts = sum(any(r[3] for r in matches[k][:n]) for k in complete)
        no_minutes = sum(not any(r[4] > 0 for r in matches[k][:n]) for k in complete)
        times = [sum(r[4] for r in matches[k][:n]) for k in complete]
        ranks = [matches[k][0][2] for k in complete]
        return dict(aantal=len(keys), kort=len(keys)-len(complete), volledig=len(complete),
                    eerste_vijf=sum(r <= 5 for r in ranks), eerste_wissels=sum(r in (6, 7) for r in ranks),
                    daarachter=sum(r >= 8 for r in ranks), ooit_basis=starts, alleen_inval=len(complete)-starts-no_minutes,
                    geen_inzet=no_minutes, mediaan_minuten=round(median(times), 1))
    groups = {'start zelfde leeftijd': young, 'start nul': new, 'start ervaring': other, 'eerste contract': domestic}
    for n in (5, 15):
        for label, keys in groups.items():
            print('Kansen', n, label, outcome(keys, n))
        for a in sorted(ages):
            for label, keys in [('start nul', new), ('eerste contract', domestic)]:
                print('Kansen per leeftijd', n, a, label, outcome({k for k in keys if age(k) == a}, n))
    seasons = defaultdict(list)
    for r in rows(folder, 'leeftijden'):
        seasons[int(r['jaar'])].append(r)
    signed = domestic | abroad
    with gzip.open(folder / f'selectie-after-{max(seasons)}.json.gz') as stream:
        end = json.load(stream)['people']
    assert end.keys() == people.keys()
    def origin_of(key, year):
        p = people[key]
        if key in signed:
            return 'eerste contract in dit jaar' if int(p['contractjaar']) == year else 'eerder eerste contract'
        if key in origin['people']:
            return 'begonnen als ' + origin['people'][key]['kind']
        return 'andere instroom'
    for year, roster in sorted(seasons.items()):
        assert len(roster) == len({r['id'] for r in roster})
        prof = [r for r in roster if r['id'] in signed]
        early = [r for r in roster if int(r['leeftijd']) in ages]
        distribution = Counter(int(r['leeftijd']) for r in roster)
        print('Dag 27', year, len(roster), 'gewogen gemiddelde', round(mean(distribution.elements()), 2),
              'jong', len(early), 'vanaf 35', sum(n for a, n in distribution.items() if a >= 35),
              'met gevolgd eerste contract', len(prof), 'leeftijden', sorted(distribution.items()))
        youngest = min(ages)
        print('Herkomst op leeftijd', youngest, year, Counter(origin_of(r['id'], year)
              for r in roster if int(r['leeftijd']) == youngest))
        with gzip.open(folder / f'selectie-before-{year}-27.json.gz') as stream:
            day = json.load(stream)['people']
        with gzip.open(folder / f'selectie-before-{year}-164.json.gz') as stream:
            late = json.load(stream)['people']
        high = [r for r in roster if day[r['id']].get('role') == 7 and available[year, r['id'], r['club']]]
        idle = [r for r in high if not minutes_year[year, r['id']]]
        print('Sterrol bij beschikbare speler', year, len(high), 'zonder binnenlandse minuten', len(idle))
        for r in idle:
            key = r['id']
            exit_request = late[key].get('reason')
            print('Ster zonder minuten', year, key, r['naam'], r['club'], r['rang'], available[year, key, r['club']],
                  'op dag 164', late[key].get('club'), late[key].get('role'), exit_request)
        for band in ['vijf', 'wissels', 'groep']:
            players = [r for r in roster if r['groep'] == band]
            if players:
                print('Dag 27 band', year, band, len(players), round(mean(int(r['leeftijd']) for r in players), 2),
                      'jong', sum(int(r['leeftijd']) in ages for r in players),
                      'opgeleid', sum(r['id'] in domestic or r['id'] in abroad for r in players))
    for label, keys in [('bij aanvang', opening), ('eerste club speelbaar', domestic), ('eerste club elders', abroad)]:
        retired = [people[k] for k in sorted(keys) if people[k]['laatste'] == 'gestopt']
        assert all(r['einde'] for r in retired)
        assert all(end[r['id']]['kind'] == 'gestopt' for r in retired)
        print('Einde', label, len(keys), 'gestopt', len(retired), 'tot laatste meetpunt', len(keys)-len(retired))
        for reason, external in [('pensioen', False), ('ander werk', True)]:
            subgroup = [r for r in retired if end[r['id']]['external'] == external]
            print('Reden', label, reason, len(subgroup),
                  'leeftijden einde', sorted(Counter(int(r['laatste_leeftijd']) for r in subgroup).items()))
        if label != 'bij aanvang':
            for p in retired:
                print('Afgesloten lichting', p['speler'], p['id'], p['contractjaar'], p['contractdag'],
                      p['contractleeftijd'], p['duels'], p['minuten'], p['einde'], p['laatste_leeftijd'],
                      'ander werk' if end[p['id']]['external'] else 'pensioen')
    for season in sorted(seasons):
        cohort = {k for k in domestic if int(people[k]['contractjaar']) == season}
        print('Per lichting', season, len(cohort), 'korter dan vijf', sum(len(matches[k]) < 5 for k in cohort),
              'onvoldoende duels voor vijftien', sum(len(matches[k]) < 15 for k in cohort),
              'gestopt', sum(people[k]['laatste'] == 'gestopt' for k in cohort),
              'eerste contract', sorted(Counter(map(age, cohort)).items()))


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Deze controle vereist actieve assertions.')
    result(Path(sys.argv[1]))
