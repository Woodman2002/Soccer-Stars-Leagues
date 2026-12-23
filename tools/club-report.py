"""Read-only reports. Usage: python3 tools/club-report.py DEST version=path/to/sim-* ..."""
import csv
import gzip
import json
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path


def load(path):
    with gzip.open(path, 'rt') as stream:
        return json.load(stream)


def mean(xs):
    a = [x for x in xs if x is not None]
    return round(statistics.mean(a), 4) if a else None


def group(x):
    if x is None:
        return 'tekort'
    return ('<55' if x < 55 else '55–64' if x < 65 else '65–74' if x < 75 else '75–84' if x < 85 else '85+')


def best(players):
    values = sorted((p['rating'] for p in players), reverse=True)
    return mean(values[:5]) if len(values) >= 5 else None


def recovery(history):
    peak, start, depth, durations, gaps, was_missing = None, None, 0, [], 0, False
    for i, value in enumerate(history):
        if value is None:
            gaps += int(not was_missing)
            was_missing = True
            continue
        was_missing = False
        if peak is None or value >= peak:
            if start is not None:
                durations.append(i-start)
                start = None
            peak = value
        else:
            if start is None:
                start = i
            depth = max(depth, peak-value)
    return round(depth, 2), max(durations, default=None), start is not None, gaps


def report(version, directory, emit):
    def path(year, moment):
        return directory / f'season-{year}-{moment}.json.gz'
    first = load(path(1, 'opening'))
    seed = first['seed']
    assert len(first['clubs']) == 272
    origins = first['clubs']
    original = sorted(origins, key=lambda x: -best(origins[x]['roster']))[:10]
    previous, history = None, {}
    points = ('opening', 'deadline', 'after-window', 'last-match')
    for year in range(1, 12):
        if not path(year, 'opening').exists():
            break
        lineups = defaultdict(list)
        if path(year, 'lineups').exists():
            for game in load(path(year, 'lineups'))['games']:
                for team in game['teams']:
                    lineups[team['club']].append(team)
        for point in points:
            if not path(year, point).exists():
                continue
            data = load(path(year, point))
            assert data['seed'] == seed and data['build'] == first['build']
            clubs = data['clubs']
            assert set(origins) <= clubs.keys()
            key = [version, seed, year, point]
            own, holders, divisions = defaultdict(list), {}, defaultdict(list)
            for club, t in clubs.items():
                for p in t['roster']:
                    assert p['id'] not in holders
                    holders[p['id']] = club
                    own[p.get('owner', club)].append(p)
            if previous is not None:
                flows = Counter()
                for player, club in holders.items():
                    old = previous.get(player)
                    if old is not None and old != club:
                        flows[clubs[old]['country'], clubs[club]['country']] += 1
                for countries, total in flows.items():
                    emit('stromen', key + list(countries) + [total])
            previous = holders
            ranking = {}
            for club, t in clubs.items():
                roster = sorted(t['roster'], key=lambda p: -p['rating'])
                five = best(roster)
                ranking[club] = five
                divisions[t['country'], t['division']].append(five)
                gs = lineups[club] if point == 'last-match' else []
                extra = [mean([g[k] for g in gs]) for k in ('available', 'starting', 'effective', 'bench')]
                emit('clubs', key + [club, t['name'], t['country'], origins.get(club, {}).get('division'),
                    t['division'], len(roster), max(0, 5-len(roster)), five, best(own[club]),
                    best(p for p in roster if not p.get('owner')), mean(p['rating'] for p in roster[5:])] +
                    [roster[i]['rating'] if len(roster) > i else None for i in range(5)] +
                    [t[k] for k in ('cash', 'annualCapacity', 'annualWages', 'arrears', 'debt')] + extra)
            for (country, div), ratings in sorted(divisions.items()):
                xs = [x for x in ratings if x is not None]
                below = mean(divisions.get((country, div+1), []))
                gap = round(mean(xs)-below, 4) if xs and below is not None else None
                emit('competities', key + [country, div, len(ratings), len(ratings)-len(xs), mean(xs),
                    round(statistics.pstdev(xs), 4) if xs else None, gap])
            current = sorted((k for k, v in ranking.items() if v is not None), key=lambda k: -ranking[k])[:10]
            for label, top in [('oorspronkelijke tien', original), ('actuele tien', current)]:
                rows = [sorted([p['rating'] for p in clubs[c]['roster']], reverse=True)
                        for c in top if ranking[c] is not None]
                emit('top', key + [label, len(rows), mean(ranking[c] for c in top)] +
                     [mean(x[i] for x in rows) for i in range(5)])
            if point != 'opening':
                continue
            history[year] = ranking
            for window in (1, 3, 5, 10):
                start = year-window
                if start not in history:
                    continue
                groups = defaultdict(list)
                for cid in origins:
                    values = [history[j][cid] for j in range(start, year+1)]
                    a, b = values[0], values[-1]
                    delta = round(b-a, 2) if a is not None and b is not None else None
                    emit('trajecten', [version, seed, start, year, cid, origins[cid]['name'], a, b, delta,
                         *recovery(values)])
                    for mode, band in [('oorspronkelijk', group(history[1][cid])), ('periodebegin', group(a)),
                                      ('actueel', group(b)), ('startdivisie', origins[cid]['division']),
                                      ('huidige divisie', clubs[cid]['division']), ('alle', 'alle')]:
                        groups[mode, band].append(delta)
                for (mode, band), values in groups.items():
                    valid = [x for x in values if x is not None]
                    emit('groepen', [version, seed, start, year, mode, band, len(values), len(valid),
                        sum(x > 0 for x in valid), sum(x < 0 for x in valid), valid.count(0), mean(valid),
                        mean(abs(x) for x in valid)])


def main():
    directory = Path(sys.argv[1])
    directory.mkdir(exist_ok=True, parents=True)
    common = 'versie seed seizoen moment '
    headings = {
        'clubs': common+'id club land startdivisie divisie spelers tekort vijf eigendom eigen_aanwezig bank p1 p2 p3 p4 p5 kas capaciteit jaarloon achterstand schuld beschikbaar opgesteld effectief bank_duels',
        'competities': common+'land niveau clubs onvolledig vijf spreiding verschil_volgend_niveau',
        'stromen': common+'van naar wissels_sinds_vorig_meetpunt',
        'top': common+'groep compleet vijf p1 p2 p3 p4 p5',
        'groepen': 'versie seed van_opening tot_opening indeling groep clubs vergelijkbaar stijgers dalers gelijk verschil absolute_beweging',
        'trajecten': 'versie seed van_opening tot_opening id club begin eind verschil diepste_terugval langste_herstel nog_niet_hersteld tekortperiodes'
    }
    files = {k: (directory/(k+'.csv')).open('w', encoding='utf-8-sig', newline='') for k in headings}
    try:
        writers = {k: csv.writer(v, delimiter=';') for k, v in files.items()}

        def emit(k, row):
            assert len(row) == len(headings[k].split())
            writers[k].writerow([str(x).replace('.', ',') if isinstance(x, float) else x for x in row])
        for k, v in headings.items():
            emit(k, v.split())
        for arg in sys.argv[2:]:
            label, folder = arg.split('=', 1)
            report(label, Path(folder), emit)
    finally:
        for f in files.values():
            f.close()


if __name__ == '__main__':
    main()
