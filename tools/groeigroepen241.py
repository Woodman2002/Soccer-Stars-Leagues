"""Controle 40-38. Gebruik python3 tools/groeigroepen241.py --help."""
import argparse
import csv
import gzip
from collections import Counter, defaultdict
from hashlib import sha256
import json
from pathlib import Path
from statistics import median
from zipfile import ZipFile

BUILDS = {
    241: '787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d',
    257: 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f',
}
HTML = 'aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'
OUT = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/duur241/groei'


def read_html(path):
    with ZipFile(path) as z:
        raw = z.read('Onderzoek-2.41.html')
    assert sha256(raw).hexdigest() == HTML
    text = raw.decode('utf-8')
    assert '127 stijgers' in text and '135 meetbare' in text
    return json.JSONDecoder().raw_decode(text.split('const data=', 1)[1])[0]


def save(folder, file, rows):
    with (folder / (file + '.csv')).open('w', encoding='utf8', newline='') as f:
        out = csv.DictWriter(f, fieldnames=rows[0], lineterminator='\n')
        out.writeheader()
        out.writerows(rows)


def five(players):
    # De HTML breekt gelijke ratings op speler-ID, ook voor de huurmarkering.
    return sorted(players, key=lambda p: (-p['rating'], p['id']))[:5]


def score(players):
    if len(players) >= 5:
        return sum(p['rating'] for p in five(players)) / 5


def snapshot(v, y, day, clubs, evidence):
    owned, ids = defaultdict(list), set()
    for c, team in clubs.items():
        for p in team['roster']:
            assert p['id'] not in ids and type(p['rating']) is int
            ids.add(p['id'])
            if 'owner' in p:
                assert day and p['owner'] != c
                assert p['owner'] in clubs or v == 257 and p['owner'].startswith('ext')
            owned[p.get('owner', c)].append(p)
    result = {}
    for c, team in clubs.items():
        players = team['roster']
        own = [p for p in players if 'owner' not in p]
        best = five(players)
        # Extern uitgeleende spelers staan in 257 niet in de 272 zomerroosters.
        full = owned[c] if v == 241 or not day else None
        row = dict(proef=v, jaar=y, dag=day, id=c, divisie=team['division'],
                   aantal=len(players), vijf=score(players), huur=len(players)-len(own),
                   huur5=sum('owner' in p for p in best), aanwezig=score(own),
                   bezit_n=len(full) if full is not None else None,
                   bezit=score(full) if full is not None else None)
        assert row['vijf'] == team['quality'] and row['divisie'] in range(1, 6)
        assert row['aanwezig'] is None or row['vijf'] >= row['aanwezig']
        if not day:
            assert row['vijf'] == row['aanwezig'] == row['bezit']
        if evidence:
            old = evidence['clubs'][c]['window' if day else 'open'][y-1]
            for key, field in [('d','divisie'), ('q','vijf'), ('size','aantal'),
                               ('loans','huur5'), ('owned','bezit_n'), ('own','bezit')]:
                assert row[field] == old[key], (y, day, c, key, row[field], old[key])
            names = [f"{p['name']} ({p['rating']}{'*' if 'owner' in p else ''})" for p in best]
            assert names == old['five'], (y, day, c)
        result[c] = row
    return result


def read(v, folder, evidence):
    digest = sha256()
    stages = {}
    for y in range(1, 12):
        for day in ([0] if y == 11 else [0, 28]):
            stage = 'opening' if not day else 'after-window'
            name = f'season-{y}-{stage}.json.gz'
            raw = (folder / name).read_bytes()
            digest.update(name.encode())
            digest.update(sha256(raw).digest())
            x = json.loads(gzip.decompress(raw))
            assert [x[k] for k in ('build', 'seed', 'year', 'day')] == [BUILDS[v], 23901, y, day]
            identities = {k: (t['country'], t['name']) for k,t in x['clubs'].items()}
            assert len(identities) == len(set(identities.values())) == 272
            if not stages:
                clubs = identities
                if evidence:
                    assert clubs == {k:(t['country'], t['name']) for k,t in evidence['clubs'].items()}
            assert clubs == identities
            rows = snapshot(v, y, day, x['clubs'], evidence)
            stages[y, day] = rows
            if not day:
                # De omvang van D4 en de wachtkamer wisselt in proef 257.
                levels = Counter(r['divisie'] for r in rows.values())
                assert [levels[i] for i in (1, 2, 3)] == [64]*3 and levels[4]+levels[5] == 80
                if y in (1,11):
                    assert levels[4] == 64
                if evidence:
                    q = compare(stages[1, 0], rows, 'vijf', clubs)
                    assert [q[k] for k in ('meetbaar','lager','gelijk','hoger','gem_delta',
                                           'mediaan_delta','min3','plus3')] == evidence['years'][y-1]['deltaq']
    return clubs, stages, dict(proef=v, worker=BUILDS[v], reeks=digest.hexdigest(),
                               html=HTML if evidence else '', metingen=21*len(clubs))


def avg(items):
    return round(sum(items) / len(items), 4) if items else None


def compare(first, last, key, ids):
    # Verschillen in gehele vijfde punten. Geen afronding bij indeling of drempels.
    paired = [(first[c][key], last[c][key]) for c in ids
              if first[c][key] is not None and last[c][key] is not None]
    d = [round(5*b)-round(5*a) for a,b in paired]
    stats = dict(totaal=len(ids), meetbaar=len(d), ontbreekt=len(ids)-len(d),
                 hoger=sum(i>0 for i in d), gelijk=d.count(0), lager=sum(i<0 for i in d),
                 plus3=sum(i>=15 for i in d), min3=sum(i<=-15 for i in d),
                 boven1=sum(i>5 for i in d), tussen_min1_en_1=sum(abs(i)<=5 for i in d),
                 onder_min1=sum(i<-5 for i in d),
                 begin=avg([a for a,b in paired]), eind=avg([b for a,b in paired]),
                 gem_delta=round(sum(d)/(5*len(d)),4) if d else None,
                 mediaan_delta=median(d)/5 if d else None)
    assert sum(stats[k] for k in ('hoger','gelijk','lager')) == len(d)
    return stats


def analyse(v, clubs, stages, shared, common, out):
    ids = sorted(clubs)
    first, last = stages[1, 0], stages[11, 0]
    start = {c:first[c]['divisie'] for c in ids}
    lower = [c for c in ids if start[c] >= 3]
    assert len(lower)==144 and all(first[c]['vijf'] is not None for c in ids)
    summers = [stages[y, 28] for y in range(1,11)]
    paired = [c for c in lower if all(s[c]['aanwezig'] is not None for s in (summers[0], summers[-1]))]
    continuous = [c for c in lower if all(s[c]['vijf'] is not None for s in stages.values())]
    same_ends = [c for c in lower if c in common]
    both_opens = [c for c in lower if all(stages[y,0][c]['vijf'] is not None for y in (1,6,11))]
    for c in ids:
        measurable = [y for y in range(1,12) if stages[y,0][c]['vijf'] is not None]
        after = [y for y in range(1,11) if stages[y,28][c]['vijf'] is not None]
        row = dict(proef=v, id=c, land=clubs[c][0], club=clubs[c][1], start=start[c],
                   slot=last[c]['divisie'], begin=first[c]['vijf'], eind=last[c]['vijf'],
                   aantal=last[c]['aantal'], zelfde_start=int(c in shared), samen_meetbaar=int(c in common),
                   openingen=len(measurable), zomers=len(after), laatste_opening=max(measurable),
                   laatste_vijf=stages[max(measurable),0][c]['vijf'], zomer10_n=summers[-1][c]['aantal'],
                   zomer10_huur=summers[-1][c]['huur'], zomer10=summers[-1][c]['vijf'],
                   zomer10_eigen=summers[-1][c]['aanwezig'])
        out['clubs'].append(row)
        if last[c]['vijf'] is None:
            out['ontbrekend'].append(row)
    for (y, day), current in stages.items():
        out['peilingen'].extend(current[c] for c in ids)
        for group in ('alle', 'start345', 'nu345', 1, 2, 3, 4, 5):
            members = ids if group=='alle' else lower if group=='start345' else [
                c for c in ids if (current[c]['divisie']>=3 if group=='nu345' else current[c]['divisie']==group)]
            rows = [current[c] for c in members]
            full = [r for r in rows if r['vijf'] is not None]
            own = [r for r in rows if r['aanwezig'] is not None]
            out['niveaus'].append(dict(proef=v, jaar=y, dag=day, groep=group, totaal=len(rows),
                compleet=len(full), gem_vijf=avg([r['vijf'] for r in full]), zonder_huur=len(own),
                gem_aanwezig=avg([r['aanwezig'] for r in own]), huur_nodig=len(full)-len(own),
                verhoging=avg([r['vijf']-r['aanwezig'] for r in own]),
                huur=sum(r['huur'] for r in rows), huur5=sum(r['huur5'] for r in rows)))
    for y, z, day in [(1,11,0), (1,6,0), (6,11,0), (1,10,28)]:
        a, b = stages[y,day], stages[z,day]
        groups = {'alle':ids, 'start345':lower, 'nu345':[c for c in ids if b[c]['divisie']>=3],
                  'zelfde_start345':[c for c in lower if c in shared], 'steeds_vijf345':continuous,
                  'samen_meetbaar345':same_ends, 'drie_openingen345':both_opens,
                  'nooit_hoger345':[c for c in lower if all(s[c]['divisie']>=start[c] for s in stages.values())]}
        if day:
            groups['zomerpaar345'] = paired
        for i in range(1,6):
            groups[f'start{i}'] = [c for c in ids if start[c]==i]
            groups[f'nu{i}'] = [c for c in ids if b[c]['divisie']==i]
            groups[f'start345_nu{i}'] = [c for c in lower if b[c]['divisie']==i]
            for j in range(1,6):
                groups[f'start{i}_nu{j}'] = [c for c in ids if start[c]==i and b[c]['divisie']==j]
        keys = ['vijf']
        if day:
            keys += ['aanwezig'] + (['bezit'] if v==241 else [])
        for key in keys:
            for group, members in groups.items():
                stats = compare(a, b, key, members)
                out['groepen'].append(dict(proef=v, van=y, tot=z, dag=day, maat=key, groep=group, **stats))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bronnen', type=Path, help='SSL-originele-bronnen.zip')
    parser.add_argument('reeks241', type=Path, help='map sim-23901-20 voor 2.41')
    parser.add_argument('reeks257', type=Path, help='map sim-23901-20 voor proef 257')
    parser.add_argument('--uit', type=Path, default=OUT)
    options = parser.parse_args()
    if not __debug__:
        parser.error('Gebruik Python zonder -O voor de controles.')
    a = read(241, options.reeks241, read_html(options.bronnen))
    b = read(257, options.reeks257, None)
    shared = {c for c in a[0].keys() & b[0].keys() if a[0][c] == b[0][c]
              and a[1][1,0][c]['divisie']==b[1][1,0][c]['divisie']}
    common = {c for c in shared if all(s[1][11,0][c]['vijf'] is not None for s in (a,b))}
    out = defaultdict(list)
    for v, (clubs, stages, proof) in [(241,a), (257,b)]:
        out['bronnen'].append(proof)
        analyse(v, clubs, stages, shared, common, out)
    assert len(out['peilingen'])==11424
    for row in out['groepen']:
        if row['groep'] == 'start345' and row['van']==1 and row['tot']==11:
            counts = [row[k] for k in ('hoger','gelijk','lager','ontbreekt')]
            print(row['proef'], 'hoger, gelijk, lager, ontbreekt', counts)
            if row['proef']==241:
                assert counts == [127,1,7,9]
        if row['proef']==241 and row['groep']=='alle' and row['dag']==28 and row['maat']!='aanwezig':
            assert [row[k] for k in ('meetbaar','hoger','gelijk','lager')] == (
                [265,212,1,52] if row['maat']=='vijf' else [265,215,1,49])
    options.uit.mkdir(parents=True,exist_ok=True)
    for name, rows in out.items():
        save(options.uit, name, rows)


if __name__ == '__main__':
    main()
