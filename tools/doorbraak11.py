"""Vergelijk de werkelijke doorbraak na een eerste profcontract.

Werk na tests/selectiemeting11.py en de onafhankelijke jeugdmeting.
Geef de map met selecties, de map met opleiding.csv.gz en optioneel
een nieuw uitvoerbestand (.csv.gz) voor de gegevens per speler.
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median
import csv
import gzip
import json
import sys
from opleidingskansen11 import rows, contracts


def analyse(folder, school):
    def poll(point):
        with gzip.open(folder / ('selectie-' + point + '.json.gz')) as stream:
            return json.load(stream)

    start = poll('before-1-0')
    source = json.loads((school / 'bron.json').read_text())
    assert start['build'] == source['build']
    years = max(int(r['jaar']) for r in rows(folder, 'leeftijden'))
    assert years == source['duration'], 'Gebruik hetzelfde aantal volledige seizoenen.'
    end = poll(f'after-{years}')['people']
    players = {r['id']: r for r in rows(folder, 'loopbanen') if r['contractjaar']}
    students = list(rows(school, 'opleiding'))
    alumni = {r['speler']: r for r in students if r['contractjaar']}
    assert len({r['speler'] for r in students}) == len(students)
    assert players.keys() == alumni.keys()
    home = {k for k, p in players.items() if p['club'] in start['clubs']}
    terms = contracts(folder, players, home)
    games = defaultdict(list)
    for r in rows(folder, 'opstellingen'):
        if r['id'] not in players:
            continue
        if r['beschikbaar'] == 'True':
            games[r['id']].append(r)
        else:
            assert r['basis'] == 'False' and float(r['minuten']) == 0
    data = []
    for k, p in sorted(players.items()):
        s = alumni[k]
        for field, column in [('club', 'eerste club'), ('contractjaar', 'contractjaar'),
                              ('contractdag', 'dag contract'), ('lichting', 'lichting')]:
            assert p[field] == s[column], (k, field, p[field], s[column])
        # Fixtures are stored by competition. Sort by actual match date
        # before assigning a debut, even if a cup round comes first.
        line = sorted(games[k], key=lambda r: (int(r['jaar']), int(r['dag'])))
        dates = [(int(r['jaar']), int(r['dag'])) for r in line]
        assert len(set(dates)) == len(dates), (k, dates)
        assert len({(r['jaar'], r['duel']) for r in line}) == len(line)
        assert not line or dates[0] >= (int(p['contractjaar']), int(p['contractdag']))
        debut = next((r for r in line if float(r['minuten']) > 0), None)
        assert bool(debut) == bool(s['minuten jaar']), k
        if debut:
            for field, column in [('jaar', 'minuten jaar'), ('dag', 'dag debuut'),
                                  ('club', 'club debuut'), ('leeftijd', 'leeftijd debuut')]:
                assert debut[field] == s[column], (k, field, debut[field], s[column])
        starts = [i for i, r in enumerate(line, 1) if r['basis'] == 'True']
        assert len(starts) == int(p['basis'])
        assert len(line) - len(starts) == int(p['bank'])
        assert abs(sum(float(r['minuten']) for r in line) - float(p['minuten'])) < .001
        first = line[0] if line else {}
        debut_n = line.index(debut)+1 if debut else None
        first_start = starts[0] if starts else None
        sample = line[:15]
        initial = 'basis' if first_start == 1 else 'inval' if debut_n == 1 else 'bank' if line else 'geen kans'
        ending = end[k]
        assert (ending['kind'] == 'gestopt') == bool(p['einde'])
        why = ('ander werk' if ending['external'] else 'pensioen') if p['einde'] else None
        data.append(dict(id=k, naam=p['speler'], lichting=int(p['lichting']), opleiding=p['opleiding'],
            jaar=int(p['contractjaar']), dag=int(p['contractdag']), contractleeftijd=int(p['contractleeftijd']),
            club=p['club'], speelbaar=k in home, duur=terms.get(k,{}).get('years'),
            rang=int(first['rang']) if first else None, gedeeld=first.get('gedeeld'), eerste=initial,
            debuutkans=debut_n, debuutjaar=s['minuten jaar'], debuutdag=s['dag debuut'], debuutclub=s['club debuut'],
            debuutleeftijd=s['leeftijd debuut'], basis_vanaf=first_start,
            eerste_basisleeftijd=line[first_start-1]['leeftijd'] if first_start else None,
            kansen=len(line), basis=len(starts), minuten=p['minuten'], meetduels=len(sample),
            basis15=sum(i <= len(sample) for i in starts),
            inval15=sum(r['basis'] != 'True' and float(r['minuten']) > 0 for r in sample),
            minuten15=round(sum(float(r['minuten']) for r in sample), 4),
            slot=ending['kind'], einde=p['einde'], reden=why))
    return data


def comparison(data):
    for group in ['jaar', 'lichting']:
        for season in sorted({p[group] for p in data}):
            cohort = [p for p in data if p[group] == season]
            local = [p for p in cohort if p['speelbaar']]
            used = [p for p in local if p['debuutkans']]
            complete = [p for p in local if p['meetduels'] == 15]
            bench = [p for p in complete if p['eerste'] in ('inval', 'bank')]
            print(group, season, 'eerste contracten', len(cohort),
                  'waarvan bij speelbare club', len(local),
                  'daarvan met debuut', len(used), sorted(Counter(p['debuutleeftijd'] for p in used).items()),
                  'gestopt', Counter(p['reden'] for p in local if p['einde']),
                  'geen inzetbaar duel', sum(not p['kansen'] for p in local))
            print('15 kansen', len(complete), 'te kort', len(local)-len(complete),
                  'eerste gelegenheid', sorted(Counter(p['eerste'] for p in complete).items()),
                  'gestart na bank', sum(p['basis15']>0 for p in bench), 'van', len(bench),
                  'ongebruikt', sum(not p['minuten15'] for p in complete),
                  'basis ≥1/≥7/≥8', [sum(p['basis15']>=n for p in complete) for n in (1,7,8)],
                  'mediaan minuten', round(median(p['minuten15'] for p in complete), 1) if complete else None)
            print('Bij eerste kans vanaf de bank', len(bench),
                  'rang 1–5, 6–7, lager', sum(p['rang']<=5 for p in bench),
                  sum(6<=p['rang']<=7 for p in bench), sum(p['rang']>=8 for p in bench),
                  'gedeeld', sum(p['gedeeld']=='True' for p in bench),
                  'basis ≥7/≥8', [sum(p['basis15']>=n for p in bench) for n in (7,8)])
    print('Alle eerste contracten', len(data), 'met debuut', sum(bool(p['debuutkans']) for p in data),
          'gestopt naar oorzaak', Counter(p['reden'] for p in data if p['einde']),
          'onafgerond', sum(not p['einde'] for p in data))


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Deze controle vereist actieve assertions.')
    result = analyse(Path(sys.argv[1]), Path(sys.argv[2]))
    comparison(result)
    if len(sys.argv)>3:
        with gzip.open(sys.argv[3], 'xt', encoding='utf-8-sig', newline='') as stream:
            writer = csv.DictWriter(stream, fieldnames=list(result[0]), delimiter=';')
            writer.writeheader()
            writer.writerows(result)
