"""Controleer de onderlinge aansluiting van drie afzonderlijke reeksen."""
import csv
from pathlib import Path

here = Path(__file__).resolve().parent


def read(name, folder=here, sep=';'):
    with (folder / (name+'.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=sep))


def counts(rows):
    return [len({r['id'] for r in rows if r[k]}) for k in ('loon', 'krediet', 'maatregel', 'waarschuwing')]


base = read('eerste')
successors = read('opvolgers')
events = read('clubjaren')
reports = read('jaren')
assert len(base) == len({x['id'] for x in base}) == 272 and len(successors) == 3
assert len(events) == len({(x['id'], x['jaar']) for x in events}) == 311
assert len({x['id'] for x in events}) == 125
assert counts(base) == [120, 116, 105, 0] and counts(successors) == [2, 2, 2, 0]
assert {x['id'] for x in successors} == {x['id'] for x in base if x['failliet'] == '5'}
for x in base + successors:
    rows = [r for r in events if r['id'] == x['id'] and x['vanaf'] <= r['jaar'] <= x['tot']]
    for key in ('loon', 'krediet', 'maatregel', 'waarschuwing'):
        t = next((r for r in rows if r[key]), None)
        assert x[key] == (f"S{t['jaar']} d{t[key]}" if t else '')
        if t and key == 'loon':
            assert int(t['spelers']) + int(t['trainer']) > 0 and x['grond_loon'] == t['grond_loon']
        if t and key == 'krediet':
            assert int(t['loon_toets']) - int(t['kas_toets']) == int(x['tekort']) > 0 and x['reden'] == t['reden']
        if t and key == 'maatregel':
            assert x['type'] == t['type'] and x['grond'] == t['grond']
    if x['failliet']:
        assert x['tot'] == x['failliet'] and x['loon'] and x['krediet'] and x['maatregel']

assert [int(x['in_jaar']) for x in reports] == [36, 29, 41, 51, 62, 55]
assert [int(x['alleen_lopend']) for x in reports] == [0, 2, 5, 6, 4, 11]
for t in reports:
    rows = [r for r in events if t['jaar'] == r['jaar']]
    c = {k:int(v) for k,v in t.items()}
    assert counts(rows) == [c['loon'], c['krediet'], c['nieuw_besluit'], c['letterlijk_gewaarschuwd']]
    assert c['in_jaar'] == c['nieuw_besluit'] + c['alleen_lopend']
    assert c['lopend_bij_opening'] == c['alleen_lopend'] + c['ook_al_lopend']
assert [sum(int(t[k]) for t in reports) for k in ('loon', 'krediet', 'nieuw_besluit')] == [252, 225, 246]

paid = read('betaling')
assert len(paid) == 120 and sum(not int(x['open_einde_dag']) for x in paid) == 5
assert sum(int(x['scouting']) for x in paid) == 430
for x in paid:
    club = next(t for t in base if t['id'] == x['id'])
    assert club['loon'] == f"S{x['jaar']} d{x['dag']}"
    if x['soort'] != 'premie bij de jaarafrekening':
        assert int(x['vooraf']) + int(x['inkomsten_vast_dag']) + int(x['markt_bij_achterstand']) == (
            int(x['kas_bij_achterstand']) + int(x['speler_eerst_betaald']) + int(x['trainer_eerst_betaald']) + int(x['scouting']))

idle = read('zonder-duel')
assert len(idle) == 7
for x in read('jaartelling', here.parent/'duur257', ',')[:6]:
    year = [r for r in idle if r['jaar'] == x['jaar']]
    assert len(year) == int(x['geen_duel']) and sum(r['besluit'] == 'failliet' for r in year) == int(x['failliet'])
for t in idle:
    margin = int(t['erkende_dekking']) - int(t['op_dat_moment'])
    assert int(t['fit17']) < 5 and margin == int(t['ruimte_bij_besluit'])
    assert (margin < 0) == (t['besluit'] == 'failliet')
    assert int(t['tekort_na_afrekening']) - int(t['op_dat_moment']) == (16680 if t['besluitdag'] == '140' else 0)

prior = here.parent/'signalen121'
short = [x for x in read('clubjaren', prior) if int(x['jaar']) <= 6]
assert len({r['id'] for r in short}) == 117 and counts(short) == [107, 106, 106, 1]
ae, week = read('AE'), read('AE-week', prior)
assert len(ae) == len(week) == 17 and sum(x['AE_loon_faillissementsjaar'] == 'onbekend' for x in ae) == 14
assert sum(x['AE_kas_faillissementsjaar'] in ('negatief', '-42704') for x in ae) == 15
assert {x['club'] for x in ae if x['AE_herhaling']} == {'Tubize', 'Deinze'}
for x in ae:
    w = next(t for t in week if t['id'] == x['id'])
    assert x['club'] == w['club'] and x['S_AE'] == w['uitspraak_AE']
    assert [x['AE_S1_' + k + '_dag'] for k in ('loon','krediet','maatregel')] == [w[k] for k in ('loon_dag','toets_dag','maatregel_dag')]
    for name, run in [('121', read('eerste', prior)), ('257', base)]:
        club = next(t for t in run if t['id'] == x['id'])
        assert club['club'] == x['club']
        assert all(x[k + '_' + name] == club[k] for k in ('loon', 'krediet', 'maatregel', 'type', 'failliet'))
print('257 S1–6. 272 clubs, 311 clubjaren met een nieuw signaal, drie opvolgers apart. Alle zeven jaren zonder duel sluiten aan.')
print('121 afzonderlijk tot S6 vergeleken. Zeventien eerste AE-uitspraken gekoppeld, twee herhalingen apart.')
