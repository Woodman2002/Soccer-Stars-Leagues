"""Aggregate recorded decisions without evaluating the football engine a second time."""
import csv
import gzip
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path


def difference(a, b):
    return round(b-a, 2) if a is not None and b is not None else None


def read(folder):
    for path in sorted(folder.glob('season-*-events.jsonl.gz'), key=lambda p: int(p.name.split('-')[1])):
        with gzip.open(path, 'rt') as stream:
            for line in stream:
                yield json.loads(line)


def aggregate(label, folder, write):
    with gzip.open(folder/'season-1-opening.json.gz', 'rt') as stream:
        opening = json.load(stream)
    seed = opening['seed']
    status, deals, totals = {}, defaultdict(Counter), defaultdict(Counter)
    for row in read(folder):
        event, year, cid = row['event'], row['year'], row.get('club')
        if not cid:
            continue
        moment = (year, row['day'])
        group = (year, cid)
        key = [label, seed, *group]
        if 'after' not in row:
            stats = deals[group]
            stats[event] += 1
            if event in ('renewal', 'negotiation'):
                if row.get('accepted'):
                    stats[event+'Yes'] += 1
                if row.get('report') and row.get('rating') is not None:
                    stats['estimates'] += 1
                    stats['absolute'] += abs(row['rating']-row['report'][0])
                if len(row.get('alternatives', [])) > 1:
                    stats['other'] += 1
            if event == 'academy-offers':
                stats['maxBids'] = max(stats['maxBids'], len(row.get('offers', [])))
            continue
        # A development call can produce both an individual and a team record.
        # Only the latter contains before/after. Never count them twice.
        a, b = row['before'], row['after']
        initial, final = a['rating'], b['rating']
        delta = difference(initial, final)
        if cid in status:
            assert status[cid]['last'] == initial, (cid, moment, status[cid], initial)
        state = status.setdefault(cid, dict(last=initial))
        state['last'] = final
        if initial is None or final is None:
            state.setdefault('gap', (moment, initial))
        if final is None:
            continue
        if 'gap' in state:
            (start, day), base = state.pop('gap')
            write('tekorten', [label, seed, cid, start, day, year, moment[1], base, final, difference(base, final)])
            continue
        if delta == 0:
            continue
        before = {p[0] for p in a['five']}
        after = {p[0] for p in b['five']}
        joined = {p[0] for p in row['arrive']}
        lost = {p[0] for p in row['out']}
        changes = {p[0] for p in row['change']}
        indicators = []
        if joined & after:
            indicators.append('huur' if any(r[0] in after and r[2] != cid for r in row['arrive']) else
                              'opleiding' if event == 'academy' else 'binnenkomst')
        if lost & before:
            indicators.append('huureinde' if any(r[0] in before and r[2] != cid for r in row['out']) else 'vertrek')
        if changes & (before | after):
            indicators.append('ontwikkeling' if event == 'develop12' else 'training' if event == 'practice12' else 'eigenschappen')
        if after-before-joined:
            indicators.append('doorschuiven')
        cause = '+'.join(indicators) or 'herschikking'
        totals[group][cause] += delta
        ids = lambda x: ','.join(sorted(x))
        write('vijf', key + [moment[1], event, cause, initial, final, delta, ids(before-after),
            ids(after-before), ids(lost), ids(joined), ids(changes)])
    for cid, state in status.items():
        if 'gap' in state:
            (year, day), base = state['gap']
            write('tekorten', [label, seed, cid, year, day, None, None, base, None, None])
    for (year, cid), counts in totals.items():
        for cause, change in counts.items():
            write('effecten', [label, seed, year, cid, cause, round(change, 2)])
    for (year, cid), counts in deals.items():
        error = round(counts['absolute']/counts['estimates'], 3) if counts['estimates'] else None
        write('besluiten', [label, seed, year, cid, *[counts[k] for k in ('follow', 'negotiation',
            'negotiationYes', 'other', 'renewal', 'renewalYes', 'maxBids', 'estimates')], error])


if __name__ == '__main__':
    dest = Path(sys.argv[1])
    dest.mkdir(exist_ok=True, parents=True)
    table = {
        'vijf': 'versie seed seizoen club dag moment gebeurtenis voor na verschil uit_vijf in_vijf uit_selectie in_selectie veranderd',
        'effecten': 'versie seed seizoen club gebeurtenis netto_verschil',
        'tekorten': 'versie seed club van_jaar van_dag tot_jaar tot_dag laatste_volledig eerste_volledig verschil',
        'besluiten': 'versie seed seizoen club gevolgd overleg akkoord_speler alternatieven verlenging aanvaard grootste_jeugdrace ramingen gemiddelde_absolute_fout'
    }
    files = {k: (dest/(k+'.csv')).open('w', encoding='utf-8-sig', newline='') for k in table}
    try:
        writers = {k: csv.writer(f, delimiter=';') for k, f in files.items()}

        def write(key, row):
            assert len(row) == len(table[key].split())
            writers[key].writerow([str(x).replace('.', ',') if isinstance(x, float) else x for x in row])
        for name, headings in table.items():
            write(name, headings.split())
        for arg in sys.argv[2:]:
            label, folder = arg.split('=', 1)
            aggregate(label, Path(folder), write)
    finally:
        for f in files.values():
            f.close()
