"""Vergelijk de dag-0-groepen uit 2.42AE en 121 met hun eigen latere standen."""
import argparse
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
import re
from zipfile import ZipFile, is_zipfile

import krimp49 as meter

root = Path(__file__).resolve().parents[1]
src = root / 'docs/meting-3.0/overgang'
original = 'SSL-2.42AE-Overdracht.md'


def cells(lines, header):
    i = lines.index(next(s for s in lines if s.startswith(header))) + 2
    for line in lines[i:]:
        if not line.startswith('|'):
            break
        yield [s.strip() for s in line.strip('|').split('|')]


def historical(path, pages):
    if is_zipfile(path):
        with ZipFile(path) as archive:
            data = archive.read(original)
    else:
        data = path.read_bytes()
    assert sha256(data).hexdigest() == '6db6677258ae03bc32497ed3e7dcb4336d320060129665b6fd964206b12606cf'
    text = data.decode('utf-8')
    lines = text.splitlines()
    worker = re.search(r'De spelwereld heeft SHA-256 `([a-f0-9]{64})`', text)[1]
    assert 'wereld 23901 met spelcode `' + worker[:12] + '`' in text
    if pages:
        assert sha256(pages.read_bytes()).hexdigest() in lines[30]
        with ZipFile(pages) as archive:
            assert sha256(archive.read('world/game-worker.js')).hexdigest() == worker
    assert 'selectie op dag 0 en dag 172, de volgende jaaropening' in text
    assert 'Er kwam bij diezelfde overgang geen speler bij.' in text
    assert 'Bij Tubize en Deinze liepen alle zeven contracten af.' in text
    assert 'De veertien semiprofs kwamen vrij.' in text
    assert '61 spelerscontracten los.' in text
    assert 'Alle 74 hadden op dag 172 een aflopend contract.' in text
    assert '75 spelers nog één contractjaar. Zeven van hen werden verkocht, drie bleven na verlenging en de overige 65 vertrokken bij de jaarwisseling.' in text
    assert 'Negen van de tien nieuwkomers uit de tabel hadden ook een aflopend contract en vertrokken bij diezelfde jaarwisseling.' in text
    # De uitspraak valt steeds een seizoen ná het gevolgde seizoen. Twee
    # latere herhalingen vallen buiten de tabel over de eerste uitspraak.
    first, again = {}, []
    for season, idle, n, repeat, _, names in cells(lines, '| Seizoen | Zonder duel |'):
        before = len(first), len(again)
        for club in names.split(', ') if names != '—' else []:
            if club in first:
                again.append((club, int(season)))
            else:
                first[club] = int(season)
        assert (len(first)-before[0], len(again)-before[1]) == (int(n), int(repeat))
        assert int(n) <= int(idle)
    assert again == [('Tubize', 10), ('Deinze', 10)]
    header = '| Club | Gevolgd seizoen | Start | Eerder weg | Erbij | Dag 172 | Vrij | Voorcontract | Pensioen | Nieuwe opening | Bij faillissement |'
    raw = list(cells(lines, header))
    label, _, *totals = raw.pop()
    assert label == '**Samen**'
    assert list(map(int, totals)) == [sum(map(int, col)) for col in list(zip(*raw))[2:]]
    keys = 'start eerder_weg erbij slot vrij voorcontract pensioen opening boedel'.split()
    answer = []
    for club, season, *values in raw:
        y = int(season.removeprefix('S'))
        assert first.pop(club) == y+1
        row = dict(zip(keys, map(int, values), strict=True))
        moved = row['vrij'] + row['voorcontract'] + row['pensioen']
        row['uit'] = moved
        row['in'] = row['opening'] + moved - row['slot']
        answer.append(dict(club=club, S=y, **row))
    assert not first
    check_history(answer)
    return answer


def check_history(rows):
    assert len(rows) == len({r['club'] for r in rows}) == 17
    for r in rows:
        name = r['club']
        assert all(v >= 0 for k, v in r.items() if k != 'club'), name
        assert r['start'] - r['eerder_weg'] + r['erbij'] == r['slot'], name
        assert r['uit'] == r['vrij'] + r['voorcontract'] + r['pensioen'], name
        assert r['slot'] - r['uit'] + r['in'] == r['opening'], name
        assert r['in'] == 0 and 1 <= r['opening'] < 5, name
        assert (r['slot'] < 5) == (name == 'Bordeaux'), name
        assert r['boedel'] == r['opening'] - (2 if name == 'Boavista' else 0), name


def by_start(base):
    # Dezelfde persoonsnummers als bij de telling vanaf de inschrijving.
    # Vergelijk zowel de eerste dag als de formele dag 17 met het slot.
    with (src/'werkgevers.csv').open(encoding='utf-8-sig', newline='') as f:
        existing = {(int(r['S']), r['id']): r for r in csv.DictReader(f, delimiter=';')}
    with (src.parent/'duur121/Inschrijving.csv').open(encoding='utf-8-sig', newline='') as f:
        control = {(int(r['jaar']), r['club']): r for r in csv.DictReader(f, delimiter=';')}
    groups, changes = {}, []
    first = {k: v['roster'] for k, v in meter.content(base, 1, 'opening')['clubs'].items()}
    for y, day, last, then, _, report, *_ in meter.read_ledger(base, src/'register121.jsonl', 10):
        closed, new = meter.squad(last), meter.squad(then)
        names = {p['id']: p['name'] for p in report['rows'] + report['external42']}
        for t, roster in first.items():
            ref = existing.pop((y,t))
            a, b, c, d = {p['id'] for p in roster}, set(day[t]), closed[t], new[t]
            assert len(roster) == len(a)
            source = control.pop((y,t))
            assert [len(g) for g in (a, a-b, b-a, b)] == [
                int(source[k]) for k in ('selectie_open', 'vertrokken', 'instroom', 'selectie17')]
            assert [len(g) for g in (b, c, d, b-c, c-b, c-d, d-c)] == [
                int(ref[k]) for k in ('ingeschreven', 'slot', 'opening', 'na17_uit', 'na17_in', 'uit', 'binnen')]
            expiry = {p['id'] for p in roster if p['contract']==1 and not p.get('owner')}
            previous = {k for k,p in day[t].items() if p[2]==1 and not p[4]}
            assert len(previous) == int(ref['aflopend'])
            assert len((previous & c) - d) == int(ref['afl_weg_bij_wissel'])
            assert len((c-b)-d) == int(ref['nieuw_weg'])
            # De starter die bij de inschrijving even ontbreekt kan op
            # dag 172 terug zijn. Die is dan geen nieuwkomer sinds dag 0.
            arrivals = c-a
            prior = (b-a) & c
            late = c-(a|b)
            assert prior.isdisjoint(late) and (prior | late) == arrivals
            assert c-b == late | ((a-b) & c)
            if ref['vervolg'] == 'uitspraak zonder duel':
                # Alle verschillen tussen beide indelingen in de geselecteerde clubs.
                start = {p['id']: p['contract'] for p in roster}
                for pid in sorted((a ^ b) | (expiry ^ previous) | arrivals):
                    moves = sorted((m[1], m[4], m[5]) for m in report['market']
                                   if m[2] == pid and t in m[4:6])
                    changes.append(dict(S=y, id=t, club=ref['naam'], speler=pid, naam=names[pid],
                                        duur0=start.get(pid,''), duur17=day[t][pid][2] if pid in b else '',
                                        duur172=last[pid][4] if pid in c else '',
                                        nieuw_jaar=then[pid][4] if pid in d else '',
                                        markt=' / '.join(f'{n} {s} → {u}' for n,s,u in moves)))
            values = dict(clubs=1, start=len(a), tot17_uit=len(a-b), tot17_in=len(b-a),
                          inschrijving=len(b), eerder_weg=len(a-c), erbij=len(arrivals), slot=len(c),
                          aflopend=len(expiry), afl_weg17=len(expiry-b), afl_weg172=len(expiry-c),
                          afl_uit=len((expiry & c)-d), afl_blijft=len(expiry & c & d),
                          erbij_op17=len(prior), erbij_na17=len(late), terug_na17=len((a-b) & c),
                          erbij_uit=len(arrivals-d), erbij_blijft=len(arrivals & d),
                          overig_uit=len((c & a) - expiry - d), uit=len(c-d), binnen=len(d-c), opening=len(d))
            for key in [(y, 'alle'), (0, ref['vervolg'] or 'overige')]:
                groups.setdefault(key, Counter()).update(values)
        first = {t: [dict(id=k, owner=then[k][3], contract=then[k][4]) for k in new[t]] for t in day}
    assert not existing and not control
    rows = [dict(S=y or 'alles', groep=group, **values)
            for (y, group), values in sorted(groups.items(), key=lambda p:(not p[0][0], *p[0]))]
    return rows, changes


def compare_reader(register, window):
    baseline = list(map(json.loads, (src/'register121.jsonl').read_text().splitlines()))
    current = list(map(json.loads, register.read_text().splitlines()))
    before = json.loads((src/'venster257.json').read_text())
    after = json.loads(window.read_text())
    stamps = set()
    for old, fresh in zip(baseline+before['standen'], current+after['standen'], strict=True):
        stamps.add((fresh['build'], fresh['storage']))
        assert old['valid'] is fresh['valid'] is True
        assert old == dict(fresh, build=old['build'], storage=old['storage']), old['name']
    assert after == dict(before, standen=after['standen'])
    assert len(stamps) == 1 and (len(current), len(after['standen'])) == (21,3)
    print('Alle 24 registers en de inschrijving van 257 komen overeen.', *stamps.pop())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('uit', type=Path)
    parser.add_argument('--ae', type=Path)
    parser.add_argument('--pages', type=Path)
    parser.add_argument('--reeks121', type=Path)
    parser.add_argument('--herlezen', nargs=2, type=Path)
    args = parser.parse_args()
    if not __debug__ or not (args.ae or args.reeks121 or args.herlezen) or (args.pages and not args.ae):
        parser.error('Gebruik Python zonder -O en geef minimaal één bron op. --pages hoort bij --ae.')
    if args.uit.resolve() == src.resolve():
        parser.error('Gebruik een aparte uitvoermap voor de hercontrole.')
    args.uit.mkdir(exist_ok=True, parents=True)
    if args.ae:
        meter.save(args.uit, 'jaargrensAE', historical(args.ae, args.pages))
    if args.reeks121:
        rows, changes = by_start(args.reeks121)
        meter.save(args.uit, 'vanaf-opening121', rows)
        meter.save(args.uit, 'aanloop121', changes)
    if args.herlezen:
        compare_reader(*args.herlezen)
