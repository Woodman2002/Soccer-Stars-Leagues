"""Vergelijk twee onafhankelijke uitvoermappen van jaaruitspraken27.mjs.

Alleen afgesloten jaren uit dezelfde uitvoer per reeks. Voer de meetmappen
als afzonderlijke argumenten aan, met eventueel een grens voor de laatste.
"""
import argparse
import csv
from pathlib import Path
from statistics import median


def load(folder, last=None):
    with (folder / 'clubjaren.csv').open(encoding='utf-8', newline='') as source:
        data = list(csv.DictReader(source, delimiter=';'))
    with (folder / 'boedels.csv').open(encoding='utf-8', newline='') as source:
        cases = {(row['jaar'], row['id']) for row in csv.DictReader(source, delimiter=';')}
    ids = {(row['jaar'], row['id']) for row in data}
    if len(ids) != len(data):
        raise ValueError(f'{folder} bevat dubbele clubjaren')
    if cases != {(row['jaar'], row['id']) for row in data if row['boedel']}:
        raise ValueError(f'{folder} bevat afwijkende uitspraken')
    limit = last or max(int(year) for year, _ in ids)
    for year in range(1, limit + 1):
        rows = [r for r in data if int(r['jaar']) == year]
        if len(rows) != 272:
            raise ValueError(f'{folder} S{year} bevat {len(rows)} clubjaren')
        for division in ('4', '5'):
            group = [r for r in rows if r['klasse'] == division]
            # Count registered teams at the opening. The final division can
            # differ after demotion, a missed registration or re-entry.
            if not group:
                raise ValueError(f'{folder} S{year} heeft geen standen voor {division}')
            yield group


def summary(tag, rows):
    return [tag, rows[0]['jaar'], rows[0]['klasse'], len(rows),
            median(int(t['duels']) for t in rows), sum(int(t['duels']) == 0 for t in rows),
            sum(int(t['kas_begin']) < 0 for t in rows), sum(int(t['sluiting']) < 0 for t in rows),
            sum(int(t['kas_begin']) < 0 <= int(t['sluiting']) for t in rows),
            sum(int(t['kas_begin']) >= 0 > int(t['sluiting']) for t in rows),
            sum(int(t['afstoting']) > 0 for t in rows),
            sum(int(t['waarschuwing_of_zwaarder']) for t in rows),
            sum(t['jaarbesluit'] == 'hersteld' for t in rows),
            sum(bool(t['boedel']) for t in rows)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('uitvoer', type=Path)
    parser.add_argument('mappen', type=Path, nargs='+')
    parser.add_argument('--laatste', type=int, help='Aantal jaren van de laatste reeks')
    args = parser.parse_args()
    result = []
    for i, folder in enumerate(args.mappen, start=1):
        for group in load(folder, args.laatste if i == len(args.mappen) else None):
            line = summary(i, group)
            if line[6] - line[8] + line[9] != line[7]:
                raise ValueError('Het aantal negatieve kassen sluit niet aan')
            result.append(line)
    with args.uitvoer.open('w', encoding='utf-8', newline='') as out:
        writer = csv.writer(out, delimiter=';', lineterminator='\n')
        writer.writerow(['reeks', 'jaar', 'beginklasse', 'clubs', 'mediane_duels', 'zonder_duel',
                         'rood_begin', 'rood_slot', 'uit_rood', 'in_rood', 'afgestoten',
                         'waarschuwing_of_zwaarder', 'jaarbesluit_hersteld', 'faillissement'])
        writer.writerows(result)


if __name__ == '__main__':
    main()
