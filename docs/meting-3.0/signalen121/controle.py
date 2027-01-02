"""Hercontrole van de gepubliceerde signaaldata, zonder opgeslagen loopbanen."""
from collections import Counter
import csv
from pathlib import Path


def source(folder, name):
    with (folder / (name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def checks(folder):
    read = lambda name: source(folder, name)
    records = read('clubjaren')
    bases = read('eerste')
    later = read('opvolgers')
    payments = read('betaling')
    opening = read('openingsdag')
    assert len(bases) == len({x['id'] for x in bases}) == 272
    assert len(records) == len({(x['id'], x['jaar']) for x in records}) == 558
    assert len({x['id'] for x in records}) == 150
    assert len({x['id'] for x in payments}) == len(payments) == 142
    assert len({x['id'] for x in later}) == len(later) == 16
    assert len(opening) == 11
    for r in opening:
        assert int(r['tekort_open']) == int(r['spelers_open']) + int(r['trainer_open']) - int(r['kas_open'])
        assert int(r['kas_open']) + int(r['ontvangen']) - int(r['loon_voldaan']) == int(r['kas_dag0'])
        assert int(r['loon_dag0']) + int(r['loon_voldaan']) == int(r['spelers_open']) + int(r['trainer_open'])
    assert Counter('zelfde dag' if x['latere_toets_dag'] == '0' else 'later' if x['latere_toets_dag'] else 'geen'
                   for x in opening) == {'zelfde dag': 1, 'later': 3, 'geen': 7}

    measures = ('loon', 'krediet', 'maatregel', 'waarschuwing')
    assert [sum(bool(x[k]) for x in records) for k in measures] == [448, 408, 445, 1]
    assert [sum(bool(x[k]) for x in bases) for k in measures] == [142, 143, 137, 1]
    assert [sum(bool(x[k]) for x in later) for k in measures] == [11, 11, 14, 0]
    assert Counter(x['toets'] for x in bases if x['krediet']) == {'opening': 73, 'toezicht': 70}
    assert Counter(x['type'] for x in bases if x['maatregel']) == {
        'uitgavenbeperking': 90, 'toezicht': 40, 'herstelplan': 6, 'waarschuwing': 1}
    for x in records:
        if x['krediet']:
            assert int(x['tekort']) == int(x['loon_toets']) - int(x['kas_toets']) > 0
            assert x['reden']
        if x['loon']:
            assert int(x['spelers']) + int(x['trainer']) > 0 and x['grond_loon']
        if x['maatregel']:
            assert x['type'] and x['grond']

    for club in bases + later:
        a = [r for r in records if r['id'] == club['id'] and int(club['vanaf']) <= int(r['jaar']) <= int(club['tot'])]
        for k in measures:
            hit = min(((int(t['jaar']), int(t[k])) for t in a if t[k]), default=None)
            assert club[k] == (f'S{hit[0]} d{hit[1]}' if hit else '')
    for row in payments:
        total = sum(int(row[k]) for k in ('opening', 'vaste_ontvangsten', 'sponsor', 'afgestoten', 'overige_netto'))
        paid = sum(int(row[k]) for k in ('spelers_betaald', 'trainer_betaald', 'duelpremies'))
        assert total - paid == int(row['vooraf'])
        p, t = int(row['spelers_open']), int(row['trainer_open'])
        assert int(row['tekort']) == p + t - int(row['kas_bij_achterstand'])
        b = next(x for x in bases if x['id'] == row['id'])
        assert b['loon'] == f"S{row['jaar']} d{row['dag']}"
        assert (p, t) == (int(b['spelers']), int(b['trainer']))
        if b['bron'] == 'jaarafrekening':
            assert not p and t and row['trainer_verschuldigd'] == ''
            continue
        liquid = int(row['vooraf']) + int(row['inkomsten_vast_dag']) + int(row['markt_bij_achterstand'])
        first = int(row['speler_eerst_betaald']) + int(row['trainer_eerst_betaald'])
        assert liquid - first == int(row['kas_bij_achterstand'])
        assert int(row['spelers_verschuldigd']) == int(row['speler_eerst_betaald']) + p
        assert int(row['trainer_verschuldigd']) == int(row['trainer_eerst_betaald']) + t
    assert sum(x['open_einde_dag'] == '0' for x in payments) == 8

    cutoff = [x for x in records if int(x['jaar']) <= 5]
    assert [sum(bool(x[k]) for x in cutoff) for k in measures] == [163, 149, 168, 1]
    assert [len({x['id'] for x in cutoff if x[k]}) for k in measures] == [99, 94, 92, 1]
    originals = source(folder.parent / 'uitspraken-121', 'eerste')
    differences = []
    for c in originals:
        current = next(x for x in bases if x['id'] == c['id'])
        for original, key in [('loon_vanaf', 'loon'), ('negatieve_offerte', 'krediet'), ('maatregel', 'maatregel')]:
            new = current[key]
            if new and int(new[1:].split()[0]) > 5:
                new = ''
            if c[original] != new:
                differences.append((c['club'], key, c[original], new))
    assert differences == [('Stoke City', 'krediet', '', 'S4 d0')]
    timeline = source(folder.parent / 'tien121', 'tijdlijnen')
    assert len(timeline) == 19
    for case in timeline:
        b = next(x for x in bases if x['id'] == case['id'])
        assert b['failliet'] == case['S']
        for k in measures[:3]:
            when, day = b[k].split(' d')
            assert (int(when[1:]), int(day)) <= (int(case['S']), int(case['dag']))
    ae = read('AE-week')
    assert len(ae) == len({x['id'] for x in ae}) == 17
    assert sum(bool(x['herhaling_AE']) for x in ae) == 2
    active = [x for x in ae if x['loon_dag']]
    assert {x['id'] for x in active} == {'c271', 'c232', 'c167', 'c235', 'c236'}
    assert [sum(bool(x[k]) for x in ae) for k in ('toets_dag', 'loon_dag', 'maatregel_dag')] == [5, 5, 5]
    for x in active:
        assert (x['toets_dag'], x['loon_dag'], x['maatregel_dag'], x['maatregel']) == ('0', '3', '7', 'Uitgavenbeperking')
        assert int(x['kas_begin']) == -int(x['tekort'])
        assert int(x['licentie_bij_loon']) == -2000
        base = int(x['kas_begin']) + int(x['licentie_bij_loon'])
        assert base + int(x['vast_bij_loon']) == int(x['kas_loon'])
        assert base + int(x['vast_tot_toezicht']) + int(x['verkoop_bezit']) == int(x['kas_dag7'])
    for row in source(folder.parent / 'voorgeschiedenis-27', 'AE-eerste'):
        week = next(x for x in ae if x['id'] == row['id'])
        assert (week['uitspraak_AE'], week['kas_begin']) == (row['uitspraak'], row['kas_S1'])
        for key in ('toets_dag', 'loon_dag', 'maatregel_dag'):
            if week[key]:
                assert 0 <= int(week[key]) <= 7
    print('272 clubs, 558 relevante clubjaren, 142 eerste achterstanden, 143 negatieve krediettoetsen en 137 eerste maatregelen.')
    print('19 uitspraken en 16 opvolgers aangesloten. Eerste week van 17 eerdere AE-clubs apart gecontroleerd.')


if __name__ == '__main__':
    checks(Path(__file__).resolve().parent)
