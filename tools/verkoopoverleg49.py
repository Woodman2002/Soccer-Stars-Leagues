"""Koppel de verkooplijst, heroverweging en handtekening in het beslislog."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from pathlib import Path
import csv
import gzip
import json

TYPES = ('retention', 'renewal', 'signed', 'transfer-proposal', 'pre-offer', 'international-offer')
MATCH = tuple(b'"event":"' + event.encode() + b'"' for event in TYPES)


def records(folder, year):
    # De ochtend van het nieuwe seizoen kan de laatste besluiten van het
    # oude seizoen bevatten. Volg het opgeslagen seizoen van het besluit.
    for n in (year, year + 1):
        with gzip.open(folder / f'season-{n}-events.jsonl.gz', 'rb') as source:
            for raw in source:
                if n > year and raw.startswith(b'{"year":' + str(n).encode() + b',') and b'"day":0,' not in raw[:40]:
                    break
                if not any(pattern in raw[:96] for pattern in MATCH):
                    continue
                row = json.loads(raw)
                if row['year'] == year:
                    yield row


def decision(row):
    if row['event'] == 'retention':
        return 'behoud' if row['retain'] or row['bridge'] else 'vertrek'
    if row['accepted']:
        return 'mogelijk'
    review = row.get('review', {})
    kinds = [key for key in ('refused', 'signing', 'policy', 'funding', 'negotiation', 'exit') if review.get(key)]
    return '+'.join(kinds) or 'geen voorstel'


def analyse(events):
    # Eén regel per combinatie van seizoen, werkgever en speler. De
    # eerste waarneming is geen bewijs van de precieze publicatiedag.
    cases = defaultdict(list)
    for index, row in enumerate(events):
        name = row['event']
        if name == 'signed':
            if row.get('prior') != row.get('club'):
                continue
        employer = row.get('prior') if name in ('transfer-proposal', 'pre-offer') else (
            row.get('from') if name == 'international-offer' else row.get('club'))
        if not employer or not row.get('player'):
            continue
        cases[row['year'], employer, row['player']].append((index, row))

    for (year, club, player), rows in sorted(cases.items()):
        first = next((i for i, a in rows if a.get('listed') and a['event'] in ('retention', 'renewal')), None)
        if first is None:
            continue
        start = next(a['day'] for i, a in rows if i == first)
        prior = [a for i, a in rows if i < first and a['event'] == 'renewal' and a['day'] < start]
        signed = next(((i, a) for i, a in rows if i > first and a['event'] == 'signed'), None)
        end = signed[0] if signed else rows[-1][0] + 1
        # Een eerste toets mét advertentie kan weken na de publicatie
        # vallen. Een eerder bod in datzelfde seizoen telt dus ook.
        period = [a for i, a in rows if i < end]
        bids = [a for a in period if a['event'] in ('transfer-proposal', 'pre-offer', 'international-offer')]
        talks = [a for a in period if a['event'] == 'renewal' and a.get('listed')]
        later = [a for a in talks if a['day'] > start]
        rivals = sum(bool(a.get('rivals')) for a in period if a['event'] == 'renewal')
        last = talks[-1] if talks else None
        sign = signed[1] if signed else None
        exact = bool(last and last['accepted'] and sign and
                     all(k in last and last[k] == sign.get(k) for k in ('day', 'years', 'weekly', 'signing', 'role')))
        days = {a['day'] for a in period if a['event']=='renewal'}
        yield dict(seizoen=year, club=club, speler=player, gezien=start,
                   eerdere_toets=decision(prior[-1]) if prior else '',
                   eerder_op=prior[-1]['day'] if prior else '',
                   biedingen=len(bids), rivalen=rivals, gesprekken=len(talks), toetsdagen=len(days),
                   later=len(later), heropend=later[0]['day'] if later else '',
                   laatste_toets=decision(last) if last else '',
                   laatste_dag=last['day'] if last else '',
                   ondertekend=sign['day'] if sign else '', gelijk=int(exact),
                   wekenloon=round(1000 * sign['weekly']) if sign else '',
                   tekengeld=round(1000 * sign['signing']) if sign else '',
                   duur=sign['years'] if sign else '')


def write(path, rows):
    with path.open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=rows[0], delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def run(folder, output, years):
    output.mkdir(parents=True, exist_ok=True)
    total = []
    for year in years:
        rows = list(analyse(records(folder, year)))
        if not rows:
            raise ValueError(f'Geen controleerbare advertenties in seizoen {year}')
        late = [row for row in rows if row['later']]
        quiet = [row for row in late if not row['biedingen'] and not row['rivalen']]
        signed = [row for row in quiet if row['gelijk']]
        prior = Counter(row['eerdere_toets'] for row in signed)
        item = dict(seizoen=year, waargenomen=len(rows), later_overleg=len(late),
                    zonder_waargenomen_bod=len(quiet), zelfde_voorwaarden=len(signed),
                    meerdere_toetsdagen=sum(row['toetsdagen']>1 for row in signed),
                    eerder_mislukt=len(signed)-prior['']-prior['mogelijk'])
        print(item, prior, flush=True)
        total.append(item)
        write(output / f'overleg-{year}.csv', rows)
    write(output / 'overleg.csv', total)


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('bron', type=Path)
    args.add_argument('uit', type=Path)
    args.add_argument('seizoenen', nargs='+', type=int)
    cli = args.parse_args()
    run(cli.bron, cli.uit, cli.seizoenen)
