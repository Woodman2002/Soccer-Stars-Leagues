"""Controleer de onderlinge aansluiting van de bewaarde tabellen van proef 121."""

from collections import Counter
import csv
from pathlib import Path


FOLDER = Path(__file__).resolve().parent


def read(key):
    with (FOLDER / (key + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def by_club(data):
    keyed = {x['id']: x for x in data}
    assert len(keyed) == len(data), 'Onverwachte tweede regel voor één club'
    return keyed


def total(data, key):
    return sum(int(x[key]) for x in data)


def verify():
    years = read('seizoenen')
    assert [int(r['S']) for r in years] == list(range(1, 11))
    assert {int(x['clubs']) for x in years} == {272}
    missing = read('zonder-duel')
    cleared = read('hersteld')
    enough = read('voldoende')
    lost = by_club(read('na-uitspraak'))
    old = by_club(read('boedels'))
    steps = by_club(read('tijdlijnen'))
    assert lost.keys() == old.keys() == steps.keys()
    tight = {r['jaar']: r for r in read('kleinste-marge')}
    for r in years:
        y = r['S']
        absent = [x for x in missing if x['jaar'] == y]
        cases = [x for x in old.values() if x['S'] == y]
        positive = [x for x in enough if x['jaar'] == y]
        assert int(r['failliet']) == len(cases)
        assert int(r['zonder_duels']) == len(absent)
        assert int(r['zonder_duels_failliet']) == sum(x['uitspraak'] == 'failliet' for x in absent)
        assert int(r['hersteld']) == sum(x['jaar'] == y for x in cleared)
        assert int(r['tekort_met_dekking']) == len(positive)
        assert int(r['vorderingen']) == total(cases, 'vorderingen')
        assert int(r['betaald_tot_meetgrens']) == total(cases, 'betaald')
        for x in positive:
            assert int(x['dekking']) - int(x['tekort']) == int(x['ruimte']) >= 0
            assert int(x['tekort']) > 0 and not int(x['boedel'])
        small = min(positive, key=lambda x: int(x['ruimte']))
        assert small['club'] == r['krapste'] == tight[y]['club']
        assert small['ruimte'] == r['ruimte'] == tight[y]['marge']

    assert (len(old), len(missing), len(cleared), len(enough)) == (19, 18, 61, 237)
    assert total(years, 'zonder_duels_failliet') == 16
    assert {x['id'] for x in missing if x['uitspraak'] != 'failliet'} == {'c28'}
    assert len({x['id'] for x in missing}) == 16
    assert len({x['id'] for x in cleared}) == 48
    assert all(int(x['kas_volgend']) >= 0 and not int(x['loonschuld_volgend']) for x in cleared)
    assert Counter(x['uitspraak_volgend'] for x in cleared) == {
        '': 7, 'geen': 22, 'volgen': 17, 'toezicht': 10, 'uitgavenbeperking': 2, 'herstelplan': 2, 'verbod': 1}
    assert total(years, 'vorderingen') == 6654194
    assert total(years, 'betaald_tot_meetgrens') == 13000
    assert total(old.values(), 'resterend') == 6641194
    assert total(steps.values(), 'volgende_kas') == 499000
    assert sum(bool(x['AE_eerste']) for x in steps.values()) == 10
    assert sum(x['AE_eerste'] == x['S'] for x in steps.values()) == 2
    for i, x in steps.items():
        b, f = old[i], lost[i]
        assert x['S'] == b['S'] == f['jaar']
        assert x['dag'] == b['dag'] and x['duels'] == f['duels']
        assert int(x['fit17']) <= 5 and (int(x['fit17']) < 5) == (int(x['duels']) == 0)
        assert x['tekort'] == b['vorderingen'] == f['boedel'] == f['tekort']
        assert x['dekking'] == f['dekking']
        assert int(x['tekort']) - int(x['dekking']) == int(x['onvoldoende']) > 0
        assert int(x['tekort']) - int(x['betaald_boedel']) == int(b['resterend'])
        assert x['betaald_boedel'] == b['betaald'] and x['volgende_kas'] == f['kas_volgend']
        assert f['spelers_volgend'] == '7'
        assert (f['duels_volgend'] == '') == (x['S'] == '10')
        assert f['duels_volgend'] != '0'
    no_games = [x for x in steps.values() if x['duels'] == '0']
    assert all(int(x['spelers_begin']) < 5 for x in no_games)
    assert sum(int(x['loon_open_begin']) > 0 for x in no_games) == 15
    assert sum(int(x['kas_begin']) < 0 for x in no_games) == 14
    clubs = by_club(read('clubs'))
    assert len(clubs) == 272
    assert Counter(x['jaarbesluit'] for x in clubs.values()) == {
        'ok': 173, 'watch': 48, 'oversight': 15, 'ban': 13, 'clear': 7, 'plan': 5,
        'limit': 4, 'points': 2, 'refuse': 2, 'bankrupt': 3}
    assert {x['id'] for x in clubs.values() if x['gemist'] == 'True'} == {'c28', 'c67'}
    assert {x['id'] for x in clubs.values() if int(x['puntenaftrek'])} == {'c27', 'c185'}
    assert total(clubs.values(), 'puntenaftrek') == 12
    for row in read('kas'):
        cols = list(row)[2:-1]
        assert sum(int(row[k]) for k in cols) == int(row['slot']) == int(clubs[row['id']]['kas_volgend'])
    judges = by_club(read('zitting'))
    assert len(judges) == 44
    for i, a in judges.items():
        assert int(a['marge']) == int(a['dekking_slot']) - int(a['tekort_slot'])
        assert a['besluit'] == clubs[i]['jaarbesluit']
        assert (int(a['marge']) < 0) == (a['besluit'] == 'bankrupt')
    for x in read('dossiers'):
        i = x['id']
        claims = [r for r in read('vorderingen') if r['id'] == i]
        assert total(claims, 'bedrag') == int(x['boedel']) == int(judges[i]['tekort_slot'])
        assert -int(x['slot']) == int(x['rood'])
        assert sum(int(x[k]) for k in ('rood', 'trainer_open', 'spelers_open')) == int(x['boedel'])
    assert total(read('vorderingen'), 'bedrag') == 1117517
    roster = read('cadiz-selectie')
    assert len(roster) == 5 and total(roster, 'verschuldigd') == 688688
    assert total(roster, 'verlengingsrondes') == 167
    for p in roster:
        assert int(p['week']) * 52 == int(p['verschuldigd'])
        assert p['minuten'] == '540' and p['jaren'] == '1'
        assert sum(int(p[k]) for k in ('vertrek', 'afwijzing', 'tekengeld', 'financiering', 'voorwaarden')) == int(p['varianten'])
    assert total(read('cadiz-duels'), 'prijs_cadiz') == 150000
    assert [(int(x['dag']), int(x['bod']), int(x['vraag_121']), int(x['vraag_later'])) for x in read('cadiz-biedingen')] == [
        (3, 400000, 35200000, 8443000), (25, 44000, 37874000, 8116000)]
    print('2.720 clubjaren, 19 boedels, 237 gedekte tekorten, 61 herstelbesluiten en 18 clubjaren zonder duel.')


if __name__ == '__main__':
    verify()
