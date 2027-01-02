"""Controleer de facturen van seizoen 3 naast de oorspronkelijke termijnen."""
from argparse import ArgumentParser
import json
from pathlib import Path

args = ArgumentParser(description=__doc__)
args.add_argument('--volledig', type=Path, help='uitvoer van tools/vrijewinst49.py t/m ochtend S3')
opt = args.parse_args()
root = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/markt'


def read(name):
    return json.loads((root / name).read_text())


replay = read('kosterafronding49.json')
first = read('vrijewinst243.json')
before = read('koster-rekeningen.json')
assert replay['build'] == before['build'] and replay['node'] == before['node']
continuation = replay['continuation']
assert continuation['through'] == [3, 0]
assert (continuation['count'], continuation['fast']) == (14, 3)
extra = continuation['extra']
assert list(extra) == [f'periode-2-{day}.jsonl.gz' for day in (126, 140, 154, 168)]
assert len(set(first['blokken'].values()) | set(extra.values())) == 26
if opt.volledig:
    full = json.loads(opt.volledig.read_text())
    assert full['blokken'] == first['blokken'] | extra
    assert full['ketens'] == first['ketens']
    assert full['volgende_dag'] == continuation['through']
    assert (full['alle'], full['snel']) == (continuation['count'], continuation['fast'])

control, actual = replay['without'], replay['withBills']
assert not control['bills'] and actual['bills'] == before['bills']
assert control['start'] == actual['start'] == actual['source'] == control['source']
assert control['end'] == control['repeated'] and actual['end'] == actual['repeated']
assert {k: v['tier'] for k, v in actual['start'].items()} == {'c49': 3, 'c47': 3, 'c44': 2}
assert [q['amount'] for q in actual['bills']] == [97, 116]
for cid, result in replay['effects'].items():
    assert result['name'] == actual['end'][cid]['name']
    assert result['tier'] == actual['end'][cid]['tier']
    earned = 0
    for bill in actual['bills']:
        assert bill['conditional'] and (bill['year'], bill['day']) == (3, 1)
        if actual['start'][bill['to']]['tier'] < bill['base'] + 1:
            earned += ((bill['from'] == cid) - (bill['to'] == cid)) * bill['amount'] * 1000
    assert earned == result['amount'] == 0
    for key in ('cash', 'term'):
        assert actual['end'][cid][key] - control['end'][cid][key] == earned
        assert actual['end'][cid][key] != actual['start'][cid][key]
assert set(replay['effects']) == {'c49', 'c47', 'c44'}
print('Drie snelle doorverkopen in twee seizoenen. Beide promotietermijnen vervallen.')
