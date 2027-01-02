"""Herlees eerste signalen en beslisdata van proef 257, zonder simulatie."""
import argparse
from collections import defaultdict
import gzip
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, is_zipfile

import betalingsvolgorde49 as sig

WORKER = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
DOCS = Path(__file__).resolve().parents[1] / 'docs/meting-3.0'
euro = sig.euros


def jaarcijfers(folder, reg, events):
    """Ontwar een in het jaar lopende maatregel en een nieuw besluit."""
    periods = sig.csv_rows(folder, 'perioden')
    result = []
    for row in sig.csv_rows(folder, 'jaren'):
        y = int(row['jaar'])
        records = [t for (year, _), t in reg.items() if year == y]
        group = [t for t in events if t['jaar'] == y]
        assert len(records) == len(group) == 272
        seen = {t['id'] for t in records if t['waarschuwing_of_zwaarder'] == '1'}
        old = {t['id'] for t in periods if int(t['jaar']) < y and
               (not t['tot'] or int(t['tot'][1:].split()[0]) >= y)}
        new = {t['id'] for t in group if t['maatregel'] != ''}
        end = {t['id'] for t in records if t['jaarbesluit'] in sig.ACTIONS}
        light = sum(t['jaarbesluit'] == 'waarschuwing' for t in group)
        literal = sum(t['waarschuwing'] != '' for t in group)
        assert seen == old | new | end and not end - old - new
        assert (len(seen), light, len(end)) == tuple(int(row[k]) for k in ('waarschuwing', 'licht', 'zwaar'))
        result.append(dict(jaar=y, loon=sum(t['loon'] != '' for t in group),
                           krediet=sum(t['krediet'] != '' for t in group), lopend_bij_opening=len(old),
                           nieuw_besluit=len(new), ook_al_lopend=len(new & old), alleen_lopend=len(old - new),
                           in_jaar=len(seen), letterlijk_gewaarschuwd=literal, jaarstatus=len(end),
                           daarvan_licht=light, failliet=int(row['failliet'])))
    return result


def tekengeld(src, slots, reg):
    """Controleer S1–6 tot aan de nieuwe opening, ook bij een deels betaalde aanstelling."""
    fees, unpaid = [], {}
    for y, line in enumerate(slots.read_text().splitlines(), 1):
        with gzip.open(src / f'season-{y}-cash.json.gz') as f:
            data = json.load(f)
        end = json.loads(line)
        assert end['year'] == data['year'] == y and end['build'] == data['build'] == WORKER
        for t in end['posts']:
            for year, day, reason, amount in t['coaches']:
                if year > y:
                    assert (year, day, reason) == (y + 1, 0, 'Tekengeld')
                    unpaid[year, t['id']] = unpaid.get((year, t['id']), 0) + amount
        for i, t in data['clubs'].items():
            ledger, flow = t['ledger'], t['flows']
            assert {k for k, v in flow.items() if v} <= {'coach'}
            paid = euro(flow.get('coach'))
            if paid:
                fees.append(paid)
            balance = ledger['balance9']
            due = euro(balance['playerDue']) + euro(balance['salaryDue'])
            assert due + unpaid.get((y+1, i), 0) == euro(t['arrears'])
            assert euro(ledger['closing']) == euro(t['cash']) + paid
            if y < 6:
                nxt = reg[y+1, i]
                assert (euro(t['cash']), euro(t['arrears'])) == (int(nxt['kas_dag0']), int(nxt['loon_opening']))
    assert (len(fees), sum(fees)) == (120, 1053037)
    assert unpaid == {(3, 'c91'): 2000, (3, 'c164'): 1000, (4, 'c62'): 1963}


def moment(src, year, day):
    path = Path(__file__).with_name('loonreis257.mjs')
    r = json.loads(subprocess.check_output(['node', path, src, str(year), str(day)]))
    assert r['build'] == WORKER
    return r


def herfinanciering(src):
    # De gewone bereidheid en de extra toets op de eigen jeugd staan in
    # distress22 en registrationLoan49. Deze wereld kent alleen jaarintake.
    start = moment(src, 5, 0)
    assert start == moment(src, 5, 17)
    assert start['academy'] == ['pa0edi0-4', 'pivhlib-3']
    for y, day, i in [(5, 14, 'c19'), (6, 7, 'c264')]:
        matched = []
        with gzip.open(src / f'herstel-{y}.jsonl.gz') as stream:
            for line in stream:
                if ('"' + i + '"').encode() not in line:
                    continue
                q = json.loads(line)
                if q['id'] == i and q['day'] == day and q['event'] in ('review', 'hearing'):
                    matched.append(q)
        r, h = matched
        assert r['event'] == 'review' and h['event'] == 'hearing'
        offer = r['credit']
        assert offer['ok'] and offer['entry49']['day'] == 17
        risk, _, finance, debt, _ = r['board']
        salary = euro(r['players']) + euro(r['coach'])
        assert euro(r['cash']) == 0 and salary == euro(offer['salary'])
        left = euro(h['players']) + euro(h['coach'])
        if y == 5:
            assert r['board'] == start['board'] and debt + finance < risk
            assert len(start['academy']) < offer['entry49']['gap'] == 3
            assert [euro(offer['entry49'][k]) for k in ('entered', 'absent')] == [244420, -255106]
            assert euro(offer['amount']) == 92000 and salary == left == 91477 and not h['cash']
        else:
            assert debt + finance > risk
            assert euro(offer['amount']) == 3000 and salary == 2370 and not left and euro(h['cash']) == 630


def oostende(src, estate):
    """Eerst de toenmalige toets, pas daarna de eindafrekening."""
    observed = []
    with gzip.open(src / 'herstel-6.jsonl.gz') as stream:
        for line in stream:
            if b'"c236"' not in line:
                continue
            x = json.loads(line)
            if x['id'] != 'c236' or x['day'] not in (119, 126, 133, 140):
                continue
            if x['event'] == 'review':
                report = x['report']
                debt = euro(x['players']) + euro(x['coach']) - euro(x['cash'])
                assert not x['credit']['ok'] and debt == euro(report['shortfall'])
                observed.append((x['day'], debt, euro(report['current44']['total']), x.get('deadline')))
            if x['event'] == 'hearing' and x['insolvent']:
                assert x['day'] == 140
                before = x['before']
    assert observed == [(119, 99805, 100000, None), (126, 101166, 100000, None),
                        (133, 102526, 101000, 140), (140, 103887, 101000, 140)]
    assert [euro(before[k]) for k in ('players', 'coach', 'cash')] == [57834, 13461, -32592]
    with gzip.open(src / 'season-6-cash.json.gz') as stream:
        ledger = json.load(stream)['clubs']['c236']['ledger']
    costs = [euro(ledger[k]) for k in ('operating', 'maintenance', 'interest')]
    assert costs == [2279, 13113, 1061]
    assert int(estate['roodstand']) == sum(costs) - euro(before['cash']) == euro(ledger['writeoff22'])
    extra = [int(estate[k]) - euro(before[p]) for k, p in [('spelers', 'players'), ('trainer', 'coach')]]
    assert extra == [188, 39]
    assert sum(costs + extra) == int(estate['vorderingen']) - int(estate['tekort']) == 16680


def uitspraken(folder, reg, basis):
    """Koppel gemiste deelname aan de toelating en de feitelijke, gedateerde beslissing."""
    estates = sig.records(folder, 'boedels')
    cases = sig.records(basis, 'jaartoets')
    result = []
    for key, t in reg.items():
        if int(t['duels']):
            assert key not in estates
            continue
        r = cases[key]
        debt, claims, limit = (int(t[k]) for k in ('uitspraakbedrag', 'na_verkoop', 'erkende_dekking'))
        assert int(r['fit17']) < 5
        assert (key in estates) == (t['jaarbesluit'] == 'failliet') == (debt > limit)
        if key in estates:
            assert [int(estates[key][k]) for k in ('tekort', 'dekking', 'vorderingen')] == [debt, limit, claims]
        day = int(estates[key]['dag']) if key in estates else 172
        assert (claims != debt) == (day == 140)
        result.append(dict(jaar=key[0], id=key[1], club=t['club'], fit17=r['fit17'], verbod17=r['verbod17'],
                           loon_opening=t['loon_opening'], kas_opening=t['kas_dag0'], besluitdag=day,
                           op_dat_moment=debt, erkende_dekking=limit, ruimte_bij_besluit=limit-debt,
                           tekort_na_afrekening=claims, besluit=t['jaarbesluit']))
    assert len(result) == 7 and len(estates) == 5
    return result


def ouder(path, by_id):
    """De overdracht beschrijft groepsaantallen en enkele individuele feiten."""
    if is_zipfile(path):
        with ZipFile(path) as archive:
            data = archive.read('SSL-2.42AE-Overdracht.md')
    else:
        data = path.read_bytes()
    assert sha256(data).hexdigest() == '6db6677258ae03bc32497ed3e7dcb4336d320060129665b6fd964206b12606cf'
    text = data.decode('utf-8')
    assert 'Vijftien stonden al rood.' in text
    assert 'Dertien clubs hadden bij de opening al een loonachterstand.' in text
    assert 'Knokke had nul euro in kas en € 52.790 aan achterstallige lonen.' in text
    assert 'Eupen had toen € 201.824 in kas en geen loonachterstand.' in text
    assert '€ 42.704 in het rood en was € 57.471 aan loon achterstallig.' in text
    assert 'Op dag 21 volgde een transferverbod.' in text
    assert 'In seizoen 8 vroeg Tazi al op dag 28 om vertrek wegens achterstallig loon.' in text
    assert 'Brito had kort voor de verkoop om vertrek gevraagd wegens achterstallig loon.' in text
    assert 'Tubize en Deinze speelden elk negen duels in seizoen 10 en betaalden al het loon.' in text
    assert 'Een resterende lening van € 3.000 hield nieuw krediet tegen.' in text
    first = {x['id']: x for x in sig.csv_rows(DOCS/'signalen121', 'eerste')}
    transitions = {x['club']: int(x['S']) + 1 for x in sig.csv_rows(DOCS/'overgang', 'jaargrensAE')}
    result = []
    for f in sig.csv_rows(DOCS/'signalen121', 'AE-week'):
        i, club = f['id'], f['club']
        assert first[i]['club'] == club == by_id[i]['club']
        assert int(f['uitspraak_AE']) == transitions[club]
        cash, wages = {'Knokke': (0, 52790), 'Eupen': (201824, 0),
                       'Juve Stabia': (-42704, 57471)}.get(club, ('negatief', 'onbekend'))
        r = dict(club=club, id=i, S_AE=transitions[club], AE_kas_faillissementsjaar=cash,
                 AE_loon_faillissementsjaar=wages, AE_herhaling=f['herhaling_AE'],
                 AE_S1_loon_dag=f['loon_dag'], AE_S1_krediet_dag=f['toets_dag'],
                 AE_S1_maatregel_dag=f['maatregel_dag'])
        for name, run in [('121', first), ('257', by_id)]:
            for k in ('loon', 'krediet', 'maatregel', 'type', 'failliet'):
                r[k + '_' + name] = run[i][k]
        result.append(r)
    assert len(result) == 17 and sum(x['AE_loon_faillissementsjaar'] == 'onbekend' for x in result) == 14
    return result


def run(src, register, basis, slots, ae, out):
    rows, changes = sig.history(src, register, basis, 6, WORKER)
    reg = sig.records(register, 'clubjaren')
    first = {r['id']: r for r in sig.csv_rows(basis, 'eerste')}
    annual = jaarcijfers(register, reg, rows)
    tekengeld(src, slots, reg)
    oostende(src, sig.records(register, 'boedels')[6, 'c236'])
    group = defaultdict(list)
    for row in rows:
        group[row['id']].append(row)
    clubs, successors = {}, []
    for i, sequence in group.items():
        assert [x['jaar'] for x in sequence] == list(range(1, 7))
        end = next((x['jaar'] for x in sequence if x['jaarbesluit'] == 'failliet'), 6)
        c = sig.control(sequence[:end], first[i])
        assert c['loon'] == first[i]['loon_vanaf'] and c['maatregel'] == first[i]['maatregel']
        clubs[i] = c
        if end < 6:
            successors.append(sig.control(sequence[end:], {}))
    herfinanciering(src)
    mission = moment(src, 2, 17)
    trips = {(mission['id'], mission['year'], mission['day']): mission['euros']}
    pay = sig.payday(src, basis, 6, WORKER, trips)
    assert len(pay) == 120 and sum(r['scouting'] for r in pay) == 430
    assert sum(not int(r['open_einde_dag']) for r in pay) == 5
    out.mkdir(exist_ok=True, parents=True)
    for name, data in [('eerste', sorted(clubs.values(), key=lambda r: r['club'])), ('opvolgers', successors),
                       ('openingsdag', changes), ('betaling', pay), ('jaren', annual),
                       ('AE', ouder(ae, clubs)), ('zonder-duel', uitspraken(register, reg, basis)),
                       ('clubjaren', [r for r in rows if any(r[k] != '' for k in ('loon', 'krediet', 'maatregel'))])]:
        sig.export(out, name, data)
        print(name, len(data))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for k in ('src', 'register', 'basis', 'slots', 'ae', 'out'):
        parser.add_argument(k, type=Path)
    run(**vars(parser.parse_args()))
