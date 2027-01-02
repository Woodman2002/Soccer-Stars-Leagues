"""Controleer de deelbare overzichten ook zonder de volledige proefopslag."""
from collections import defaultdict
from pathlib import Path
import csv
import gzip
import json
import sys


def rows(folder, name):
    with gzip.open(folder / f'{name}.csv.gz', 'rt', encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream, delimiter=';'))


def unique(data, key):
    grouped = {r[key]: r for r in data}
    assert len(grouped) == len(data), 'Dubbel persoonnummer'
    return grouped


def audit(folder, school):
    years = json.loads((school / 'bron.json').read_text())['duration']
    source = unique([r for r in rows(school, 'opleiding') if r['contractjaar']], 'speler')
    alumni = unique(rows(folder, 'doorbraak11'), 'id')
    assert alumni.keys() == source.keys()
    for key, p in alumni.items():
        s = source[key]
        for field, column in [('club', 'eerste club'), ('jaar', 'contractjaar'), ('dag', 'dag contract'),
                              ('debuutjaar', 'minuten jaar'), ('debuutdag', 'dag debuut'),
                              ('debuutclub', 'club debuut'), ('debuutleeftijd', 'leeftijd debuut')]:
            assert p[field] == s[column], (key, field)
        n = int(p['kansen'])
        assert min(15, n) == int(p['meetduels'])
        assert 0 <= int(p['basis15']) <= int(p['basis']) <= n
        assert int(p['inval15']) + int(p['basis15']) <= int(p['meetduels'])
        assert 0 <= float(p['minuten15']) <= float(p['minuten']) + .001
        assert bool(p['debuutkans']) == bool(p['debuutjaar']) == (float(p['minuten']) > 0)
        if p['debuutkans']:
            assert 0 < int(p['debuutkans']) <= n
            assert int(p['contractleeftijd']) <= int(p['debuutleeftijd'])
        if p['basis_vanaf']:
            assert int(p['debuutkans']) <= int(p['basis_vanaf']) <= n
        assert (n == 0) == (p['eerste'] == 'geen kans')
        assert (p['eerste'] == 'basis') == (p['basis_vanaf'] == '1')
        assert bool(p['reden']) == bool(p['einde']) == (p['slot'] == 'gestopt')
    group = defaultdict(list)
    for r in rows(folder, 'zeventien11'):
        group[r['id']].append(r)
    direct = {k for k, p in alumni.items() if p['contractleeftijd']=='17' and p['speelbaar']=='True'}
    assert group.keys() & alumni.keys() == direct
    for key, lines in group.items():
        first = lines[0]
        starts = int(first['vanaf'])
        assert [int(r['jaar']) for r in lines] == list(range(starts, years+1))
        if key in direct:
            p = alumni[key]
            assert all(r['groep']=='eerste contract' and r['getekend_voor']==p['duur'] and
                       r['eerste_club']==p['club'] and not r['restjaren_opening'] for r in lines)
            assert sum(int(r['inzetbaar']) for r in lines) == int(p['kansen'])
            assert sum(int(r['basis']) for r in lines) == int(p['basis'])
            assert abs(sum(float(r['minuten']) for r in lines)-float(p['minuten'])) < .001
        else:
            assert starts == 1
            assert all(r['groep']=='opening' and r['restjaren_opening'] and
                       not r['getekend_voor'] and r['geschat_verleden'] for r in lines)
        for previous, current in zip(lines, lines[1:]):
            assert previous['volgende'] == current['begin']
        for r in lines:
            assert 0 <= int(r['basis']) <= int(r['gebruikt']) <= int(r['inzetbaar']) <= int(r['wedstrijden'])
            for k in ['minuten_eerste_club','minuten_gehuurd']:
                assert 0 <= float(r[k]) <= float(r['minuten'])
    print(folder.name, len(alumni), 'contracten,', len(group)-len(direct),
          'zeventien bij opening,', len(direct), 'zeventien bij ondertekening')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Deze controle vereist actieve assertions.')
    root = Path('docs/meting-3.0/jeugd')
    for test in ['68', '121']:
        audit(root / test, (Path(sys.argv[1]) if len(sys.argv)>1 else root) / test)
