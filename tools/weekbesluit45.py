"""Controleer echte besluiten van de weekvergadering en de eerstvolgende loonbetaling."""
import csv, gzip, json, sys
from pathlib import Path
from collections import defaultdict, Counter

src, dest=map(Path,sys.argv[1:3])
def scan(path):
 with gzip.open(src/path,'rt') as f:
  for line in f: yield json.loads(line)
def eur(v):
 return None if v is None else round(v*1000)
def amount(v):
 return f'{v:,}'.replace(',','.')
def names(q):
 k={'training':'training','stand':'stadion','commerce':'commercie','medical':'medisch','academy':'jeugd','scouting':'scouting'}
 return ', '.join(k.get(x,x) for x in q)
fields='S club id land dag eerstvolgend_loon achterstand tekort_op_betaaldag vaste_ontvangsten te_innen facturen verplichte_koop mogelijke_verkoop verkoop opbrengst verloren_huur besluit kas_na open_na kas_op_betaaldag open_op_betaaldag nieuwe_achterstand reden'.split()
rows=[]
annual=[]
years=sorted(int(p.stem.split('-')[1]) for p in src.glob('after-*.v8'))
for y in years:
 with gzip.open(src/f'season-{y}-opening.json.gz','rt') as f: clubs=json.load(f)['clubs']
 assert len(clubs)==272
 recent=defaultdict(list)
 visits=[]
 for x in scan(f'herstel-{y}.jsonl.gz'):
  if x['year']!=y:continue
  if x['event']=='sale' and x['ok']:recent[x['id'],x['day']].append(x)
  if x['event']=='weeklyRecovery':visits.append(x)
 history=defaultdict(list)
 if visits:
  for v in scan(f'continuity-{y}.jsonl.gz'):
   if v[0]==y:history[v[3]].append(v)
 events=Counter()
 for x in visits:
  p=x['plan'];c=x['id'];d=x['day'];info=clubs[c]
  assert d%7==0 and 20<d and d!=91 and p['day']>=d and eur(p['arrears'])>0
  sales=recent[c,d][-p['sold']:] if p['sold'] else []
  assert [b['before']['kind'] for b in sales]==p['choice'],(y,c,d,p)
  assert sum(eur(b['receipt']['price']) for b in sales)==eur(p['proceeds'])
  if sales:
   assert eur(sales[0]['before']['cash'])+eur(p['proceeds'])-eur(p['arrears'])==eur(x['cash']),(y,c,d,p)
   assert eur(x['players']+x['coach'])==0 and eur(x['cash'])>=0
   events['sold']+=1
  else:
   assert eur(x['players']+x['coach'])==eur(p['arrears'])
   events['wait']+=1
  # The journal skips only days without a change. Retain the last
  # actual observation through the next due day, including closing.
  state=[v for v in history[c] if d<=v[1]<=p['day']]
  assert state,(c,d)
  v=state[-1]
  due=eur(v[5]+v[6])
  relapse=int(bool(sales) and due>0)
  if sales:events['late']+=relapse
  elif due==0 and not v[14]:events['cleared']+=1
  rows.append([y,info['name'],c,info['country'],d,p['day'],eur(p['arrears']),eur(p['gap']),eur(p['regular']),
   eur(p['claims']),eur(p['due']),eur(p['purchase']),eur(p.get('pending')),names(p['choice']),eur(p['proceeds']),
   eur(p.get('lost')),'verkoop' if sales else 'wachten',eur(x['cash']),eur(x['players']+x['coach']),eur(v[4]),due,relapse,p['reason']])
 annual.append((y,len(visits),len({x['id'] for x in visits}),events['sold'],events['wait'],events['late'],events['cleared']))
with (dest/'weekbesluit45.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';');w.writerow(fields)
 for row in rows:
  assert len(row)==len(fields);w.writerow(row)
s=['## Wat deed het bestuur toen er loon openstond?',
 'Deze tabel volgt de extra wekelijkse beoordeling van een verkoop na eerder overleg over krediet en bouw. Gewone bouwvergaderingen, losse verkoop door een eigenaar en de jaarafsluiting staan in het financiële dossier. Eén club kan op verschillende dagen terugkomen. Hetzelfde besluit telt eenmaal, ook bij verkoop van meer dan één gebouw.',
 '| Seizoen | Besluiten | Clubs | Verkocht | Gewacht | Weer achterstand na verkoop | Na wachten geen achterstand meer |',
 '|---|---:|---:|---:|---:|---:|---:|']
s.extend('| '+' | '.join(map(str,row))+' |' for row in annual)
s+=['','De twee laatste kolommen gebruiken het einde van de eerstvolgende betaaldag. Ook tussentijdse ontvangsten en andere beslissingen kunnen het saldo veranderen. Een latere achterstand is aanleiding om de oorzaken na te gaan. Een besluit kan het oude loon volledig dekken zonder alle toekomstige tekorten weg te nemen.']
if rows:
 n=sum(1 for r in rows if r[16]=='verkoop')
 s+=['',f'Bij {n} van de {len(rows)} afwegingen werd verkocht. De ontvangsten uit deze besluiten bedroegen samen € {amount(sum(r[14] for r in rows))}. De controle vergelijkt elke verkoopregel en de ontvangen som met de werkelijke boeking, het betaalde loon en het saldo direct erna. In het register staan ook de beoordelingen zonder verkoop. Een mogelijk transferbod in die tabel is nog geen ontvangst.']
else:
 s+=['','Er was in deze jaren geen aanvullende weekbeslissing. De uitwerking van deze route is apart beproefd op twintig historische ochtenden en bij keuze door de eigenaar.']
(dest/'weekbesluit45.md').write_text('\n'.join(s)+'\n')
print('Weekbesluiten',annual)
