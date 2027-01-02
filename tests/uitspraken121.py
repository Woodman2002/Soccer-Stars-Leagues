"""Vergelijk de bronnen van de negende jaarzitting, inclusief geslaagde saneringen."""
import csv
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/negen121'


def table(name):
    with (root / (name + '.csv')).open(encoding='utf-8-sig') as source:
        return list(csv.DictReader(source, delimiter=';'))


def unique(name):
    rows = table(name)
    out = {r['id']: r for r in rows}
    assert len(out) == len(rows), name
    return out


def check():
    clubs = unique('clubs')
    assert len(clubs) == 272
    judgements = Counter(r['jaarbesluit'] for r in clubs.values())
    assert judgements['clear'] == 8
    failed = {i for i, r in clubs.items() if r['jaarbesluit'] == 'bankrupt'}
    skipped = {i for i, r in clubs.items() if int(r['duels']) == 0}
    assert skipped == {i for i, r in clubs.items() if r['gemist'] == 'True'}
    assert len(failed) == len(skipped) == 4 and len(failed & skipped) == 3
    assert {clubs[i]['club'] for i in failed-skipped} == {'Lokeren'}
    assert {clubs[i]['club'] for i in skipped-failed} == {'VVV-Venlo'}
    assert len([r for r in clubs.values() if r['tekort'] and int(r['ruimte']) >= 0]) == 25
    for i, r in unique('kas').items():
        flows = sum(int(v) for k, v in r.items() if k not in ('id', 'club', 'slot'))
        assert flows == int(r['slot']) == int(clubs[i]['kas_volgend']), i
    owed = Counter()
    for r in table('lonen'):
        owed[r['id']] += int(r['verschuldigd'])
    files, hearings = unique('dossiers'), unique('zitting')
    assert set(files) == set(hearings) == failed | skipped
    for i, r in hearings.items():
        d = files[i]
        assert int(d['spelersloon']) == owed[i], i
        assert int(d['speler_begin']) + owed[i] - int(d['betaald']) == int(r['speler']), i
        assert int(d['trainer_open']) == int(r['trainer']), i
        due = int(r['speler']) + int(r['trainer']) - int(r['kas'])
        assert due == int(r['tekort']) == int(clubs[i]['tekort']), i
        assert int(r['dekking']) - due == int(r['marge']) == int(clubs[i]['ruimte']), i
        assert r['besluit'] == clubs[i]['jaarbesluit'], i
    accounts = table('boedels')
    assert len({r['boedel'] for r in accounts}) == len(accounts) == 16
    assert all(int(r['vorderingen']) == int(r['betaald']) + int(r['resterend']) for r in accounts)
    assert sum(int(r['vorderingen']) for r in accounts) == 5536677
    assert sum(int(r['betaald']) for r in accounts) == 13000
    claims = Counter()
    for r in table('vorderingen'):
        claims[r['id']] += int(r['bedrag'])
    assert set(claims) == failed and sum(claims.values()) == 1476594
    for r in accounts:
        if r['S'] == '9':
            assert claims[r['id']] == int(r['vorderingen']) == int(hearings[r['id']]['tekort'])
    print('272 clubs, 25 gedekte tekorten, 8 opgeheven maatregelen, 4 gemiste inschrijvingen, 4 nieuwe boedels.')


if __name__ == '__main__':
    check()
