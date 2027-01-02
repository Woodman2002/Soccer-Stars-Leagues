"""Herleid de jongste profgroep tot de echte registratie en gespeelde minuten.

Na de selectiemeting. Voer de meetmap in en optioneel een nieuwe CSV.gz voor
de individuele seizoenen. Gegevens van een lener blijven bij de speler.
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median
import csv
import gzip
import json
import sys
from opleidingskansen11 import contracts, rows


def review(folder):
    def poll(name):
        with gzip.open(folder / f'selectie-{name}.json.gz') as stream:
            return json.load(stream)
    first = poll('before-1-0')
    all_people = {r['id']: r for r in rows(folder, 'loopbanen')}
    opening = {k for k, p in first['people'].items() if p['kind'] == 'club' and p['age'] == 17}
    signed = {k for k, p in all_people.items() if p['club'] in first['clubs'] and p['contractleeftijd'] == '17'}
    assert opening.isdisjoint(signed)
    keys = opening | signed
    terms = contracts(folder, all_people, signed)
    prior = [first['people'][k]['exposure'] for k in opening]
    print('Ervaring bij opening', len(prior), 'nul', prior.count(0), 'mediaan', median(prior),
          'hoogste', max(prior), 'restjaren', sorted(Counter(first['people'][k]['contract'] for k in opening).items()))
    print('Bij eerste contract een looptijd in jaren van', sorted(Counter(x['years'] for x in terms.values()).items()))
    registered = {}
    years = set()
    for r in rows(folder, 'aansluiting'):
        year, k = int(r['jaar']), r['id']
        years.add(year)
        if k not in keys or r['ingeschreven'] != 'True':
            continue
        assert (year, k) not in registered
        registered[year, k] = r['club']
    games = defaultdict(list)
    for r in rows(folder, 'opstellingen'):
        if r['id'] in keys:
            games[int(r['jaar']), r['id']].append(r)
    results = []
    observed = Counter()
    for year in sorted(years):
        start = first if year == 1 else poll(f'after-{year-1}')
        day = poll(f'before-{year}-27')
        final = poll(f'before-{year}-172-close')
        next_year = poll(f'after-{year}')
        # A retired player retains his age at exit in the archive.
        youngest = {k for k, p in start['people'].items() if p['age'] == 17 and p['kind'] != 'gestopt'}
        print('Bij de start van seizoen', year, 'actief en zeventien jaar naar status',
              sorted(Counter(start['people'][k]['kind'] for k in youngest).items()))
        print('Bij ondertekening zeventien jaar in seizoen', year, 'naar instroomjaar',
              sorted(Counter(int(all_people[k]['lichting']) for k in signed
                             if terms[k]['year'] == year).items()))
        def job(snapshot, key):
            p = snapshot['people'].get(key)
            if not p:
                return None
            if p['kind'] != 'club':
                return p['kind']
            return p['club']
        def rank(snapshot, key):
            p = snapshot['people'].get(key)
            if p and p['kind'] == 'club':
                ids = snapshot['clubs'][p['club']]['ids']
                return sorted(ids, key=lambda x: -snapshot['people'][x]['rating']).index(key)+1
        for key in sorted(keys):
            r = all_people[key]
            joined = 1 if key in opening else int(r['contractjaar'])
            if year < joined:
                continue
            employer = r['eerste_club'] if key in opening else r['club']
            line = games[year, key]
            if year == joined and key in signed:
                assert all(int(x['dag']) >= int(r['contractdag']) for x in line)
            available = [x for x in line if x['beschikbaar'] == 'True']
            active = [x for x in available if float(x['minuten']) > 0]
            starts = sum(x['basis'] == 'True' for x in line)
            minutes = sum(float(x['minuten']) for x in line)
            observed[key] += minutes
            now = day['people'].get(key, {})
            initial = first['people'][key] if key in opening else terms[key]
            results.append(dict(id=key, speler=r['speler'], groep='opening' if key in opening else 'eerste contract',
                vanaf=joined, getekend=r['contractdag'], eerste_club=employer, eerste_duur_gemeten=r['eerste_duur'],
                restjaren_opening=initial['contract'] if key in opening else None,
                getekend_voor=initial['years'] if key in signed else None, beginrol=initial.get('role'),
                geschat_verleden=r['speelverleden'] if key in opening else None, jaar=year,
                begin=job(start,key), rang_begin=rank(start,key), inschrijving=registered.get((year,key)),
                dag27=job(day,key), rang27=rank(day,key), leeftijd27=now.get('age'), uitgeleend_door=now.get('owner'),
                slot=job(final,key), volgende=job(next_year,key),
                volgend_contract=next_year['people'][key].get('contract'), wedstrijden=len(line),
                inzetbaar=len(available), basis=starts, gebruikt=len(active), minuten=round(minutes,4),
                minuten_eerste_club=round(sum(float(x['minuten']) for x in line if x['club']==employer),4),
                minuten_gehuurd=round(sum(float(x['minuten']) for x in line if x['club']!=x['eigenaar']),4)))
    for key in keys:
        assert abs(observed[key] - float(all_people[key]['minuten'])) < .001
    def report(group, label):
        if not group:
            return
        print(label, len(group), 'ingeschreven', sum(bool(r['inschrijving']) for r in group),
              'waarvan bij oorspronkelijke club', sum(r['inschrijving'] == r['eerste_club'] for r in group),
              'vóór dag 27', sum(r['rang27'] is not None for r in group),
              'inzetbaar', sum(r['inzetbaar']>0 for r in group),
              'ooit basis', sum(r['basis']>0 for r in group), 'inzet', sum(r['gebruikt']>0 for r in group),
              'minuten', round(sum(r['minuten'] for r in group),1), 'mediaan', round(median(r['minuten'] for r in group),1),
              'bij eerste club', round(sum(r['minuten_eerste_club'] for r in group),1),
              'in huur', round(sum(r['minuten_gehuurd'] for r in group),1),
              'volgende opening', sum(r['volgende'] in first['clubs'] for r in group))
    for label in ['opening', 'eerste contract']:
        for year in sorted(years):
            group = [r for r in results if r['groep']==label and r['jaar']==year]
            report(group, f'{label} in seizoen {year}')
            if label == 'eerste contract':
                report([r for r in group if r['vanaf']==year], f'Eerste seizoen van lichting {year}')
            elif year == 1:
                print('Ondanks startleeftijd niet meer als 17 op dag 27', year,
                      sum(r['rang27'] is not None and r['leeftijd27'] != 17 for r in group),
                      'uitgeleend buiten het speelgebied',
                      sum(r['dag27']=='buitenland' and r['uitgeleend_door'] in first['clubs'] for r in group))
        ids = opening if label == 'opening' else signed
        starts = sum(int(all_people[k]['basis']) > 0 for k in ids)
        played = sum(observed[k] > 0 for k in ids)
        print('Over alle jaren', label, len(ids), 'basis', starts, 'alleen ingevallen', played-starts,
              'geen binnenlandse minuten', len(ids)-played,
              'gestopt', sum(all_people[k]['laatste']=='gestopt' for k in ids))
    return results


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Deze controle vereist actieve assertions.')
    result = review(Path(sys.argv[1]))
    if len(sys.argv)>2:
        with gzip.open(sys.argv[2], 'xt', encoding='utf-8-sig', newline='') as stream:
            writer = csv.DictWriter(stream, fieldnames=list(result[0]), delimiter=';')
            writer.writeheader()
            writer.writerows(result)
