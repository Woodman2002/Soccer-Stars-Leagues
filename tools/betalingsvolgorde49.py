"""Combineer de openingskas, het eerste onbetaalde loon en de eerste officiële maatregel.

De oorspronkelijke bestanden van jaaruitspraken27, slotposten27, eerstesignalen27
en loonverklaring27 blijven staan. Controleer de oorspronkelijke 121-reeks
zonder een spelwereld opnieuw te simuleren.
"""
import argparse
import csv
from collections import Counter, defaultdict
import gzip
import json
from pathlib import Path


WORKER = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
AE = '9106a47e31e04e74aa656d60ebb519cab3ae0edcf1017bba284009375f4e3545'
ACTIONS = {'waarschuwing', 'herstelplan', 'toezicht', 'uitgavenbeperking', 'verbod',
           'puntenaftrek', 'degradatie', 'hogere licentie geweigerd', 'failliet'}


def csv_rows(folder, stem):
    with (folder / (stem + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def export(folder, stem, rows):
    with (folder / (stem + '.csv')).open('w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter=';', lineterminator='\n')
        w.writeheader()
        w.writerows(rows)


def euros(amount):
    return round((amount or 0) * 1000)


def records(folder, stem):
    rows = csv_rows(folder, stem)
    data = {(int(x['jaar']), x['id']): x for x in rows}
    assert len(data) == len(rows), stem
    return data


def opening_tests(src, y, clubs):
    """Een kredietindicatie zonder opeisbaar tekort is geen negatieve herfinanciering."""
    data = {}
    with gzip.open(src / f'herstel-{y}.jsonl.gz') as f:
        for line in f:
            if b'"event":"opening"' not in line:
                continue
            e = json.loads(line)
            i = e['id']
            assert i not in data and (e['year'], e['day'], e['event']) == (y, 0, 'opening')
            cash, player, coach = [euros(e[k]) for k in ('cash', 'players', 'coach')]
            old = clubs[y, i]
            assert cash == int(old.get('kas_dag0',old['kas_begin'])) and player + coach == int(old['loon_opening'])
            gap, bank = player + coach - cash, e['bank']
            if bank['ok']:
                assert 0 < gap <= euros(bank['amount'])
            elif gap > 0:
                assert bank['reason']
            data[i] = dict(cash=cash, player=player, coach=coach, gap=gap, bank=bank)
    assert len(data) == 272
    return data


def market_day(src, y, changes, worker=WORKER):
    """Koppel het verschil aan de concrete transacties en lonen van diezelfde dag."""
    if not changes:
        return []
    with gzip.open(src / f'season-{y}-players.json.gz') as stream:
        m = json.load(stream)
    assert m['build'] == worker and m['year'] == y
    outcome, opening = [], {}
    with gzip.open(src / f'continuity-{y}.jsonl.gz') as stream:
        for line in stream:
            day = json.loads(line)
            if day[1] > 0:
                break
            i = day[3]
            if day[2] == 'opening' and i in changes:
                opening[i] = day
            if day[2] != 'day' or i not in changes:
                continue
            a = changes[i]
            rows = [r for r in m['market'] if r[:2] == [y, 0] and r[4] == i]
            received = sum(euros(r[6]) for r in rows)
            wages = a['spelers_open'] + a['trainer_open'] - euros(day[5]) - euros(day[6])
            assert wages >= 0
            if not received:
                # Zelfde schuld en kas. Een lager weekloon kan ook de tekst
                # van een herhaalde prognose op de openingsdag veranderen.
                assert worker != WORKER and not rows and not wages
                assert a['latere_toets_dag'] == '0' and int(a['tekort_bij_latere_toets']) == a['tekort_open']
                before = {p[0]: p for p in opening[i][21]}
                after = {p[0]: p for p in day[21]}
                assert set(before) == set(after)
                lower = [p for p in before if before[p][3] != after[p][3]]
                assert len(lower) == 1
                old, new = before[lower[0]], after[lower[0]]
                diff = euros(old[3]) - euros(new[3])
                assert new[2] > old[2] and 52 * diff == euros(opening[i][16]) - euros(day[16]) > 0
                revision = f'{old[0]} van {euros(old[3])} naar {euros(new[3])} euro per week'
            assert a['kas_open'] + received - wages == euros(day[4]), (y, i)
            details = ', '.join(f'{r[3]} ({r[7].lower()} {euros(r[6])})' for r in rows)
            if worker != WORKER:
                a['herziening'] = '' if received else revision
            outcome.append(dict(**a, uitgaand=details, ontvangen=received, loon_voldaan=wages,
                                kas_dag0=euros(day[4]), loon_dag0=euros(day[5]) + euros(day[6])))
    assert len(outcome) == len(changes)
    return outcome


def history(src, register, basis, years=10, worker=WORKER):
    clubs = records(register, 'clubjaren')
    tests = records(register, 'kredieten')
    cases = records(basis, 'dossiers')
    assert len(clubs) == 272 * years
    assert worker in (register / 'toezicht.md').read_text(encoding='utf-8')
    events, changed = [], []
    for y in range(1, years+1):
        first = opening_tests(src, y, clubs)
        day0 = {}
        for i, t in first.items():
            club, d, b = clubs[y, i], cases.get((y, i), {}), tests.get((y, i), {})
            base = dict(jaar=y, id=i, club=club['club'])
            # Alleen een nieuw, positief tekort met een ontoereikende banktoets.
            tested = b.get('eerste_negatieve_offerte', '')
            if t['gap'] > 0 and not t['bank']['ok']:
                credit = 0
                kind = 'opening'
                debt, cash, pay = t['gap'], t['cash'], t['player'] + t['coach']
                reason = t['bank']['reason']
                if tested != '0' or reason != b['reden'] or debt != int(b['opeisbaar']):
                    day0[i] = dict(**base, kas_open=cash, spelers_open=t['player'], trainer_open=t['coach'],
                                   tekort_open=debt, reden=reason, latere_toets_dag=tested,
                                   tekort_bij_latere_toets=b.get('opeisbaar', ''))
            elif tested:
                credit, kind = int(tested), 'toezicht'
                debt, cash = int(b['opeisbaar']), int(b['kas'])
                pay, reason = int(b['spelersloon']) + int(b['trainersloon']), b['reden']
            else:
                credit = kind = debt = cash = pay = reason = ''
            if debt:
                assert debt == pay - cash > 0 and reason
            entries = [e.partition(' ') for e in club['verloop'].split(', ') if e]
            formal = [(day, act) for day, _, act in entries if act in ACTIONS]
            warning, action = formal[0] if formal else ('', '')
            literal = next((day for day, act in formal if act == 'waarschuwing'), '')
            assert club['uitspraak_eerst'] == warning
            salary = d.get('loon_vanaf', '')
            if salary:
                assert salary.startswith('S' + str(y) + ' d')
                assert int(d['loon_spelers']) + int(d['loon_trainer']) > 0
            elif club['loon_eerst_dag'] or int(club['loon_opening']):
                raise ValueError(f'Ontbrekende loonwaarneming voor {y} {i}')
            events.append(dict(**base, loon=salary.partition(' d')[2], spelers=d.get('loon_spelers', ''),
                               trainer=d.get('loon_trainer', ''), kas_loon=d.get('kas_bij_loon', ''),
                               grond_loon=d.get('oorzaak', ''), bron=d.get('bron', ''),
                               krediet=credit, toets=kind, tekort=debt, kas_toets=cash, loon_toets=pay, reden=reason,
                               maatregel=warning, type=action, grond=club['reden_eerst'],
                               waarschuwing=literal, jaarbesluit=club['jaarbesluit'], duels=club['duels']))
        changed.extend(market_day(src, y, day0, worker))
    return events, changed


def control(rows, earlier):
    def first(key):
        return next((r for r in rows if r[key] != ''), {})

    def at(e, key):
        return 'S' + str(e['jaar']) + ' d' + str(e[key]) if e else ''

    a, b, c, lit = [first(k) for k in ('loon', 'krediet', 'maatregel', 'waarschuwing')]
    x = rows[0]
    return dict(id=x['id'], club=x['club'], vanaf=x['jaar'], tot=rows[-1]['jaar'],
                AE_uitspraak=earlier.get('AE_eerste', ''), AE_opnieuw=earlier.get('AE_tweede', ''),
                loon=at(a, 'loon'), spelers=a.get('spelers', ''), trainer=a.get('trainer', ''),
                kas_loon=a.get('kas_loon', ''), grond_loon=a.get('grond_loon', ''), bron=a.get('bron', ''),
                krediet=at(b, 'krediet'), toets=b.get('toets', ''), tekort=b.get('tekort', ''),
                kas_toets=b.get('kas_toets', ''), loon_toets=b.get('loon_toets', ''), reden=b.get('reden', ''),
                maatregel=at(c, 'maatregel'), type=c.get('type', ''), grond=c.get('grond', ''),
                waarschuwing=at(lit, 'waarschuwing'),
                failliet=next((x['jaar'] for x in rows if x['jaarbesluit'] == 'failliet'), ''))


def ae_week(file, earlier):
    replay = json.loads(file.read_text())
    assert replay['build'] == AE and replay['opening'] == '2b1f66b630d82bebc57a6fd085eba4eb4c8c5298498025eb4b18a36f7f79fb81'
    assert (replay['seed'], replay['perHalf'], replay['year'], replay['through']) == (23901, 20, 1, 7)
    rows = []
    for i, original in earlier.items():
        if not original['AE_eerste']:
            continue
        r = [x for x in replay['rows'] if x['id'] == i]
        assert len(r) == 17 and r[0]['step'] == 'opening'
        assert [x['day'] for x in r if x['step'] == 'voor'] == list(range(8))
        first = next((x for x in r if x['players'] + x['coach'] > 0), {})
        neg = next((x for x in r if x.get('ok') is False), {})
        measure = next((x for x in replay['decisions'] if x['id'] == i and x['level'] >= 2), {})
        if first:
            assert r[0]['cash'] + first['licence'] + first['earned'] == first['cash']
            assert r[0]['cash'] + r[-1]['licence'] + r[-1]['earned'] + r[-1]['sales'] == r[-1]['cash']
            assert first['wages'] == first['players'] and r[-1]['paid'] == 0
        rows.append(dict(id=i, club=original['club'], uitspraak_AE=original['AE_eerste'],
                         herhaling_AE=original['AE_tweede'], kas_begin=r[0]['cash'],
                         toets_dag=neg.get('day', ''), toets_moment=neg.get('step', ''),
                         tekort=neg.get('gap', ''), reden=neg.get('reason', ''),
                         loon_dag=first.get('day', ''), spelers=first.get('players', ''),
                         trainer=first.get('coach', ''), kas_loon=first.get('cash', ''),
                         licentie_bij_loon=first.get('licence', ''), vast_bij_loon=first.get('earned', ''),
                         vast_tot_toezicht=r[-1]['earned'], verkoop_bezit=r[-1]['sales'],
                         maatregel_dag=measure.get('day', ''), maatregel=measure.get('title', ''),
                         grond=measure.get('reason', ''), kas_dag7=r[-1]['cash'],
                         loon_dag7=r[-1]['players'] + r[-1]['coach']))
    assert len(rows) == 17
    return sorted(rows, key=lambda x: (int(x['uitspraak_AE']), x['club']))


def payday(src, basis, years=10, worker=WORKER, trips=None):
    """Eerste waarneming per club. Houd trainerpremies na de zitting apart."""
    first = csv_rows(basis, 'eerste_loondag')
    out = []
    for y in range(1, years+1):
        cases = {x['id']: x for x in first if int(x['jaar']) == y}
        date = {i: int(x['dag']) for i, x in cases.items()}
        with gzip.open(src / f'season-{y}-players.json.gz') as stream:
            world = json.load(stream)
        assert world['build'] == worker and world['year'] == y
        by_day = defaultdict(list)
        for t in world['market']:
            if t[0] == y and t[1] == date.get(t[4]) and t[6]:
                by_day[t[4]].append(t)
        states = defaultdict(list)
        ids = {('"' + i + '"').encode() for i in cases}
        with gzip.open(src / f'continuity-{y}.jsonl.gz') as stream:
            for line in stream:
                # The club is always in the first four fields, before the roster.
                if line.split(b',', 4)[3] not in ids:
                    continue
                q = json.loads(line)
                i = q[3]
                if i in cases and q[1] <= date[i] and q[2] == 'day':
                    states[i].append(q)
        for i, r in cases.items():
            previous = sum(int(r[k]) for k in ('opening', 'vaste_ontvangsten', 'sponsor', 'afgestoten', 'overige_netto'))
            previous -= sum(int(r[k]) for k in ('spelers_betaald', 'trainer_betaald', 'duelpremies'))
            assert previous == int(r['vooraf'])
            add = dict(verhuurd_of_verkocht='', markt_bij_achterstand='', speler_eerst_betaald='', trainer_eerst_betaald='',
                       trainer_verschuldigd='', marktsom_dag='')
            if r['soort'] != 'premie bij de jaarafrekening':
                end = states[i][-1]
                assert end[1] == date[i]
                assert euros(end[5]) + euros(end[6]) == int(r['open_einde_dag'])
                player_paid = int(r['spelers_verschuldigd']) - int(r['spelers_open'])
                coach_total = euros(end[28]['coach']) - int(r['trainer_betaald']) + euros(end[6])
                if r['soort'] == 'tekengeld op de openingsdag':
                    # Het startsaldo voor het tekengeld behoort bij de boekopening.
                    # De dagstanden beginnen pas erna, met de resterende vordering.
                    assert date[i] == 0 and not int(r['spelers_open'])
                    assert not euros(end[28]['coach']) and euros(end[6]) == int(r['trainer_open'])
                    coach_total += previous - int(r['kas_bij_achterstand'])
                coach_paid = coach_total - int(r['trainer_open'])
                received = sum(euros(t[6]) for t in by_day[i])
                assert player_paid >= 0 and coach_paid >= 0
                on_time = int(r['kas_bij_achterstand']) - previous - int(r['inkomsten_vast_dag']) + player_paid + coach_paid
                # Betaling met dag en prijs uit de bewaarde scoutingopdracht.
                trip = (trips or {}).get((i, y, date[i]), 0)
                on_time += trip
                assert on_time in (0, received), (r, received, coach_paid, end, on_time)
                if received:
                    discharged = int(r['spelers_open']) + int(r['trainer_open']) - int(r['open_einde_dag'])
                    assert int(r['kas_bij_achterstand']) + received - on_time - discharged == euros(end[4])
                add.update(verhuurd_of_verkocht=', '.join(t[3] for t in by_day[i]), markt_bij_achterstand=on_time,
                           speler_eerst_betaald=player_paid, trainer_eerst_betaald=coach_paid, trainer_verschuldigd=coach_total,
                           marktsom_dag=received)
            if trips is not None:
                add['scouting'] = trips.get((i, y, date[i]), 0)
            out.append({**r, **add})
    assert len(out) == len(first)
    return out


def main(args):
    rows, changes = history(args.bron, args.register, args.posten)
    early = {x['id']: x for x in csv_rows(args.posten, 'eerste')}
    group = defaultdict(list)
    for r in rows:
        group[r['id']].append(r)
    assert len(early) == len(group) == 272
    clubs, successors = [], []
    for i, sequence in group.items():
        assert [x['jaar'] for x in sequence] == list(range(1, 11))
        basic = control(sequence, early[i])
        assert basic['loon'] == early[i]['loon_vanaf'] and basic['maatregel'] == early[i]['maatregel']
        clubs.append(basic)
        end = basic['failliet']
        if end and end < 10:
            successors.append(control(sequence[end:], {}))

    out = args.uitvoer
    out.mkdir(exist_ok=True, parents=True)
    export(out, 'eerste', sorted(clubs, key=lambda x: x['club']))
    export(out, 'opvolgers', sorted(successors, key=lambda x: (x['vanaf'], x['club'])))
    export(out, 'openingsdag', changes)
    export(out, 'clubjaren', [r for r in rows if any(r[k] != '' for k in ('loon', 'krediet', 'maatregel'))])
    export(out, 'betaling', payday(args.bron, args.posten))
    export(out, 'AE-week', ae_week(args.week, early))
    for k in ('loon', 'krediet', 'maatregel', 'waarschuwing'):
        print(k, sum(x[k] != '' for x in clubs), 'clubs,', sum(x[k] != '' for x in rows), 'clubjaren')
    print(Counter(x['type'] for x in clubs))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ('bron', 'register', 'posten', 'week', 'uitvoer'):
        parser.add_argument(key, type=Path)
    main(parser.parse_args())
