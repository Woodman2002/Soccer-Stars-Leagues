"""Herbereken aangetroffen jaarpremies en de eerdere wedstrijdpremies van Vitesse."""
from csv import DictReader
from json import loads
from pathlib import Path
from sys import argv

root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
data=loads((Path(argv[1]) if len(argv)>1 else root/'slotpremie49.json').read_text())
assert data['build']=='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
assert data['year']==1 and data['checked']==272
assert data['clubs']==len({t['id'] for t in data['details']})==len(data['details'])==26
players=[p for t in data['details'] for p in t['players']]
assert len(players)==len({p[0] for p in players})==110
for i,key in enumerate(('title','europe','promotion'),2):
    assert all(t[key]==sum(p[i] for p in t['players']) for t in data['details'])
    assert data['contracts'][key]==sum(p[i]>0 for p in players)
    assert data['amount'][key]==sum(p[i] for p in players)
assert data['contracts']==dict(title=27,europe=62,promotion=44)
assert data['amount']==dict(title=1469000,europe=4562000,promotion=1166000)
assert sum(data['amount'].values())==7197000
print('272 clubrekeningen, 26 clubs met een jaarpremie, 110 spelers, 133 verschuldigde bedragen.')
with (root/'spelerspremies/per-wedstrijd.csv').open(encoding='utf-8-sig') as source:
    rows=list(DictReader(source,delimiter=';'))
assert len(rows)==len({(r['player'],r['id']) for r in rows})==88
assert len({r['id'] for r in rows})==15
for r in rows:
    assert r['type'] in ('league','cup')
    if float(r['minutes'])<20:
        assert int(r['appearance'])==0
    if not int(r['goals']):
        assert int(r['goal'])==0
    assert int(r['appearance'])+int(r['goal'])==int(r['bonus'])
assert [sum(int(r[k]) for r in rows) for k in ('appearance','goal','bonus')]==[80000,28000,108000]
print('Vitesse, seizoen 4. 88 spelerregels in 15 duels, € 108.000 aan wedstrijdpremies.')
