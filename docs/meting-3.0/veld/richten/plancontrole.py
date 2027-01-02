"""Vergelijk de eerste twee kolommen van de ingrepen met de nieuwe planindeling."""
from pathlib import Path
import csv,gzip,json,hashlib
base=Path(__file__).resolve().parent
def read(path):
 with path.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
p=read(base/'veldplan.csv'); q=read(base/'lezen.csv')
a=[r for r in p if r['situatie']=='alle']
assert len(a)==12 and sum(int(r['beurten']) for r in a)==1532
for r in a:
 k=r['duel'],r['ploeg']
 subs=[s for s in p if (s['duel'],s['ploeg'])==k and s['situatie'] in ('gelijk','voor','achter')]
 for name in list(r)[3:]:
  if name not in ('krachtverschil','druk','druk_andere_kwaliteiten'):
   assert sum(int(s[name]) for s in subs)==int(r[name]),(name,k)
 group=[x for x in q if (x['duel'],x['aan_zet'])==k and x['kwaliteiten']=='eigen']
 assert len(group)==2
 for j,row in enumerate(group):
  assert int(row['beurten'])==int(r['beurten'])
  assert row['anders_bij_andere_inschatting']==r['andere_keuze_andere_lezing']
  for key,other in [('pogingen','pogingen'),('op_doel','op_doel'),('voor','goals'),('tegen','tegen_bij_eigen_beurt')]:
   assert row[other]==r[('andere_lezing_' if j else '')+key]
print('Twaalf clubgroepen en 24 uitkomsten gelijk.')
with gzip.open(base/'lezen.jsonl.gz','rb') as f:
 print('Nagelezen',hashlib.sha256(f.read()).hexdigest())
from collections import defaultdict
goals=defaultdict(set)
with gzip.open(base/'lezen.jsonl.gz','rt') as f:
 next(f)
 for g in map(json.loads,f):
  for t in g['turns']:
   team=g['name'].split('–')[g['side']^t['side']]
   for i,z in enumerate(t['table']):
    for j,x in enumerate(z):
     if x.get('goal',0):goals[g['name'],team,i,j].add((g['motion'],t['count']))
for row in q:
 i=int(row['kwaliteiten']!='eigen')
 j=int(row['inschatting']!='eigen')
 sets=[goals[row['duel'],row['aan_zet'],i,h] for h in (j,1-j)]
 assert int(row['goals'])==len(sets[0])
 assert int(row['goal_alleen_met_deze_inschatting'])==len(sets[0]-sets[1])
 assert int(row['goal_bij_beide_inschattingen'])==len(sets[0]&sets[1])
print('Alle 48 uitsplitsingen per doelpunt en veldpositie kloppen.')
