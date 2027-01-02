"""Vergelijk de eerste periode bij de nieuwe werkgever met een eventuele terugkeer.

Gebruik na selectiepunten11.mjs, selecties11.py en tests/selectiemeting11.py met
de uitvoermap als enig argument. Dit programma wijzigt de meting niet.
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median, mean
import csv
import gzip
import json
import sys


def table(folder, name):
    with gzip.open(folder / f'{name}.csv.gz', 'rt', encoding='utf-8-sig', newline='') as stream:
        yield from csv.DictReader(stream, delimiter=';')


def snapshot(folder, name):
    with gzip.open(folder / f'selectie-{name}.json.gz') as stream:
        return json.load(stream)


def spells(folder):
    appointments = defaultdict(list)
    purchases = defaultdict(list)
    vacancies = defaultdict(dict)
    for row in table(folder, 'mutaties'):
        appointments[row['id']].append(row)
        vacancies[row['groep']][row['id']] = row
        if row['instroom'] == 'Transfer':
            purchases[row['nu']].append(row)
    def higher(row):
        return sum(float(p['rating']) > float(row['rating']) for p in vacancies[row['groep']].values() if p['nieuw'])

    for band in ['vijf', 'wissels', 'groep']:
        rows = purchases[band]
        outcomes = Counter()
        for row in rows:
            club = row['club']
            other = [r for r in appointments[row['id']] if int(r['groep']) > int(row['groep'])]
            later = [r for r in other if r['instroom'] and r['club'] == club]
            returned = any(float(r['minuten']) > 0 for r in later)
            left = bool(row['vertrek'])
            move = next((r for r in other if r['instroom'] and r['club'] != club), {})
            if float(row['minuten']) > 0:
                kind = 'speelt, daarna weg' if left else 'speelt'
            elif int(row['gevolgd']):
                if not int(row['beschikbaar']):
                    kind = 'nooit inzetbaar'
                elif returned:
                    kind = 'speelt pas bij terugkeer'
                else:
                    kind = 'inzetbaar zonder minuten, weg' if left else 'inzetbaar zonder minuten'
            elif not left:
                kind = 'eindmeting zonder duel'
            elif move.get('instroom') == 'Huur':
                kind = 'direct uitgeleend, later gespeeld' if returned else 'direct uitgeleend'
            else:
                kind = 'vertrek voor eerste duel'
            outcomes[kind] += 1
        print('Aankopen', band, len(rows), 'som euro', sum(int(r['prijs']) for r in rows),
              'bruto per week', sum(int(r['weekloon']) for r in rows),
              'inzetbaar in minstens één duel', sum(int(r['beschikbaar']) > 0 for r in rows), outcomes)
        exposed = [r for r in rows if int(r['beschikbaar']) > 0 and not float(r['minuten'])]
        print('Zonder minuten in eerste periode', len(exposed), 'som', sum(int(r['prijs']) for r in exposed),
              'latere verkoop door werkgever', sum(bool(r['verkoop']) for r in exposed))
        if band == 'groep':
            anchored = [r for r in rows if higher(r) >= 7 and int(r['beschikbaar']) > 0]
            print('Minstens zeven sterker en later inzetbaar', len(anchored),
                  'zonder minuten', sum(not float(r['minuten']) for r in anchored))
        for r in sorted(exposed, key=lambda x: -int(x['prijs']))[:2]:
            print(' ', r['naam'], r['id'], r['speler'], r['jaar'], r['transactie'], r['nieuw'],
                  r['weekloon'], r['prijs'], r['beschikbaar'], r['verkoop'], r['opbrengst'])
    changed, shifts = [], []
    for entry in table(folder, 'wissels'):
        team = vacancies[entry['groep']]
        displaced = team[entry['uit_vijf']]
        assert displaced['plaats'] == '5' and displaced['nieuw'] == '6'
        if not int(entry['duels']):
            continue
        shifts.append(displaced)
        if displaced['oude_tevredenheid'] and displaced['later_tevreden']:
            changed.append(int(displaced['later_tevreden']) - int(displaced['oude_tevredenheid']))
    print('Vijf naar zes met volgende wedstrijd', len(shifts),
          'vervolgloon bekend', sum(bool(r['later_loon']) for r in shifts),
          'tevredenheid voor en na', len(changed), 'lager', sum(n < 0 for n in changed),
          'verschil mediaan', median(changed) if changed else None)


def generations(folder):
    groups = defaultdict(list)
    for row in table(folder, 'loopbanen'):
        if row['eerste'] == 'S1 d0' and row['status'] == 'club':
            groups[0].append(row)
        elif row['contractjaar'] and not row['club'].startswith('ext'):
            groups[int(row['contractjaar'])].append(row)
    for cohort, rows in sorted(groups.items()):
        ages = Counter(int(r['contractleeftijd'] if cohort else r['leeftijd']) for r in rows)
        debuted = [int(r['debuutleeftijd']) for r in rows if r['debuutleeftijd']]
        ended = [int(r['laatste_leeftijd']) for r in rows if r['einde']]
        print('Generatie', cohort, len(rows), 'leeftijd', min(ages), max(ages),
              'gemiddeld', round(mean(ages.elements()), 2), 'profdebuut', len(debuted),
              'leeftijd debutanten', Counter(debuted) if cohort else 'oudere speelervaring afzonderlijk vastgelegd',
              'basis', sum(int(r['basis']) > 0 for r in rows),
              'alleen ingevallen', sum(not int(r['basis']) and int(r['duels']) > 0 for r in rows),
              'nog zonder minuten', sum(not int(r['duels']) for r in rows),
              'gestopt', len(ended), Counter(ended))


def foundation(folder):
    first = snapshot(folder, 'before-1-0')
    records = defaultdict(list)
    for club in first['clubs'].values():
        players = sorted([first['people'][k] for k in club['ids']], key=lambda p: -p['rating'])
        for rank, player in enumerate(players, 1):
            records['vijf' if rank <= 5 else 'wissels' if rank <= 7 else 'groep'].append(player)
    for name, group in records.items():
        experience = [p['exposure'] for p in group if 'exposure' in p]
        print('Start', name, len(group), 'leeftijd', round(mean(p['age'] for p in group), 2),
              'contract', round(mean(p['contract'] for p in group), 2),
              'eerdere ervaring bekend', len(experience), 'mediaan', median(experience) if experience else None,
              'nul', sum(n == 0 for n in experience))


def temporary(folder):
    roles = defaultdict(list)
    follow = defaultdict(list)
    for row in table(folder, 'opstellingen'):
        if row['eigenaar'] and row['eigenaar'] != row['club']:
            roles[int(row['rang'])].append(row)
        follow[int(row['jaar']), row['id']].append(row)
    for i in [5, 6, 7]:
        games = roles[i]
        print('Huur op rang', i, 'wedstrijden', len(games),
              'basis', sum(r['basis'] == 'True' for r in games),
              'minuten', round(sum(float(r['minuten']) for r in games), 2))
    changes = Counter()
    for year in sorted({k[0] for k in follow}):
        day27 = snapshot(folder, f'before-{year}-27')
        final = snapshot(folder, f'after-{year}')
        for identity, player in day27['people'].items():
            if player['kind'] != 'club' or not player.get('owner'):
                continue
            employer = player['club']
            owner = player['owner']
            end = player.get('until')
            after = final['people'][identity]
            if end:
                games = [r for r in follow[year, identity] if int(r['dag']) >= end]
                # A new agreement may later allow the same player to return.
                subsequent = {r['club'] for r in games}
                changes['half jaar'] += 1
                changes['opnieuw bij eigenaar'] += owner in subsequent
                changes['verder bij huurder'] += employer in subsequent
                changes['geen volgende registratie in een clubduel'] += not games
            else:
                outcome = ('eigenaar' if after['club'] == owner else 'huurder'
                           if after['club'] == employer else after['kind'])
                changes['opening ' + outcome] += 1
    print('Huur op dag 27', changes)


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Deze controle vereist actieve assertions.')
    source = Path(sys.argv[1])
    spells(source)
    foundation(source)
    generations(source)
    temporary(source)
