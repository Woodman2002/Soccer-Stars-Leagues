"""Gebruik de herleidbare csv van jaarboeken49.sh voor de tien historische seizoenen."""
import collections
import csv
import sys
from pathlib import Path

src = Path(sys.argv[1])


def data(name):
    with (src / (name + '.csv')).open(encoding='utf-8-sig', newline='') as source:
        yield from csv.DictReader(source, delimiter=';')


books = list(data('clubjaren44'))
assert len(books) == 2720
failed = {
    (row['S'], row['id']): row for row in books
    if row['failliet'] == '1' or row['deelname'] == '0'
}
deals = collections.defaultdict(list)
for d in data('overgangen49'):
    key = (d['seizoen'], d['verkoper'])
    if key in failed and 0 <= int(d['dag']) <= 17:
        deals[key].append([d[k] for k in ('dag', 'soort', 'speler', 'koper', 'bedrag')])

bad = [r for r in failed.values() if r['failliet'] == '1']
not_in = [r for r in failed.values() if r['deelname'] == '0']
assert all(int(r['fit_open']) < 5 for r in not_in)
assert (len(failed), len(bad), len(not_in)) == (30, 22, 28)
print('Failliet', len(bad), 'geen deelname', len(not_in), 'beide', sum(r['failliet'] == '1' for r in not_in))
print('Kleiner dan vijf bij opening', sum(int(r['fit_open']) < 5 for r in not_in),
      'verbod bij opening', sum(int(r['verbod_open']) for r in not_in),
      'verbod d17', sum(int(r['verbod17']) for r in not_in))
print('Failliet met deelname', [(r['S'], r['club'], r['duels']) for r in bad if r['deelname'] == '1'])
for k, actions in deals.items():
    row = failed[k]
    assert row['deelname'] == '0'
    print(k, row['club'], 'fit', row['fit_open'], '→', row['fit17'], 'bank', row['schuld'],
          'uitspraak', row['jaarbesluit'], *sorted(actions, key=lambda a: int(a[0])))

assert len(deals) == 5
assert collections.Counter(x[1] for actions in deals.values() for x in actions) == {'Huur': 6, 'Transfer': 1}
print('Aantal', sum(len(actions) for actions in deals.values()))
print('Schuld bij opening is apart van loonachterstand',
      [(r['S'], r['club'], r['schuld']) for r in not_in if int(r['schuld']) > 0])
