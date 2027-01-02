"""Verbind de zoekfase, ondertekeningen en aangrenzende openingsregisters.
Gebruik na spelers44.mjs en extern49.mjs, ook voor één later meetjaar.
"""
import json,csv,sys,gzip
from collections import Counter,defaultdict
from decimal import Decimal
from pathlib import Path
sim,tab,trace,out=map(Path,sys.argv[1:5])
def lees(naam):
    with (tab/f'spelers44-{naam}.csv').open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))
def opening(y):
    with gzip.open(sim/f'season-{y}-opening.json.gz') as f:return json.load(f)
def geld(k):return int(Decimal(str(k).replace(',','.'))*1000)
stappen=[json.loads(line) for line in trace.read_text().splitlines()]
jaar=stappen[0]['jaar']
begin=opening(jaar)
eind=opening(jaar+1)
def jaarregels(naam):
    return [r for r in lees(naam) if int(r['jaar'])==jaar]
def profs(d):
    personen=[p for p in d['external42'] if not p.get('young42')]
    assert len(set(p['id'] for p in personen))==len(personen)
    return {p['id']:p['club'] for p in personen}
b,a=profs(begin),profs(eind)
desks={r['werkgever']:r for r in jaarregels('extern')}
records=defaultdict(list)
for s in stappen:
    assert s['worker']==begin['build']==eind['build'] and s['jaar']==jaar and s['seed']==begin['seed']
    assert set(desks)=={r['id'] for r in s['clubs']} and len(desks)==len(s['clubs'])
    for club in s['clubs']:records[club['id']].append(club)
assert len(stappen)==len(set(s['dag'] for s in stappen))
new=jaarregels('vrij-extern')
stops=jaarregels('uitstroom')
schools=jaarregels('schoolbudget')
rows=[]
for t in eind['externalEconomy42']:
    key=t['id']
    d=desks[key]
    reg=records[key]
    kas=t['last']
    school=next(r for r in schools if r['werkgever']==key)
    assert geld(school['eind k€'])==geld(kas['closing'])
    assert int(d['begin'])==sum(k==key for k in b.values())
    assert int(d['eind'])==sum(k==key for k in a.values())
    assert int(d['begin'])+int(d['toegevoegd'])-int(d['uitgestroomd'])==int(d['eind'])
    contacten=[z for r in reg for z in r['contacten']]
    keuzes=[z for r in reg for z in r['opties'] if z['score']>0]
    pogingen=[z for r in reg for z in r['pogingen']]
    vrij=[r for r in new if r['werkgever']==key]
    geldstromen=kas['contracts']
    counts=Counter(c.get('stop') for c in contacten)
    row={'jaar':jaar,'werkgever':key,'land':reg[0]['naam'].split(' · ')[-1],
         'kas begin euro':geld(kas['opening']),'kas eind euro':geld(kas['closing']),
         'saldo euro':geld(kas['closing'])-geld(kas['opening']),
         **{k:int(d[k]) for k in ('begin','toegevoegd','uitgestroomd','eind','gelijktijdige afloop','verlengd',
          'naar vrij','gestopt','uit vrij','eerste contract','huur in','huur uit','instroom','direct contract')},
         'vrij getekend':len(vrij),'daarvan nog hier':sum(a.get(x['speler'])==key for x in vrij),
         'pensioen na vrij':sum(any(y['speler']==x['speler'] and y['soort']=='pensioen' for y in stops) for x in vrij),
         'eigen jeugd cumulatief':int(school['eigen promoties cumulatief']),
         **{label:geldstromen[k] for label,k in [('slot verlengd','renewed'),('slot geldgebrek','funds'),
          ('slot geen behoefte','notNeeded'),('slot ander uitzicht','perspective'),('slot geen akkoord','noDeal')]},
         'meetdagen':len(reg),**{s:sum(r['status']==s for r in reg) for s in ('bod loopt','geen ruimte','geen zoekactie','gezocht')},
         'zoekdagen maximaal vijf profs':sum(r['status']=='gezocht' and r['actief']<=5 for r in reg),
         'beoordeeld':len(contacten),'vooraf onbekend':sum(not c['gekend'] for c in contacten),
         'past niet':sum(not c['past'] for c in contacten),
         **{k:counts[k] for k in ('geen gesprek','geen prijsruimte','te duur','geen passende voorwaarden','voorstel')},
         **{'positief '+s:sum(z['soort']==s for z in keuzes) for s in ('koop','huur','afloop','voorcontract','vrij')},
         'zoekdagen met optie':sum(any(x['score']>0 for x in r['opties']) for r in reg),
         'dagen met poging':sum(bool(r['pogingen']) for r in reg),
         'bod via werkgever':sum(p['via']=='werkgever' for p in pogingen),
         'eerste antwoord afwijzend':sum(bool(p.get('afwijzing')) for p in pogingen),
         'vrij geboden':sum(r.get('ingediend',False) for r in reg),
         'vrij niet ingediend':sum(r.get('ingediend') is False for r in reg)}
    assert row['meetdagen']==sum(row[k] for k in ('bod loopt','geen ruimte','geen zoekactie','gezocht'))
    assert row['zoekdagen met optie']==row['dagen met poging']
    rows.append(row)
assert len(rows)==len(desks)
out.parent.mkdir(exist_ok=True,parents=True)
with out.open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter=';',lineterminator='\n');w.writeheader();w.writerows(rows)
print('Wereld',begin['seed'],begin['build'],'jaar',jaar,'dagen',','.join(str(s['dag']) for s in stappen))
for label,sub in [('alle',rows),('krimp en positief saldo',[r for r in rows if r['saldo euro']>0 and r['begin']>r['eind']])]:
    print(label,len(sub),{k:sum(r[k] for r in sub) for k in rows[0] if isinstance(rows[0][k],int) and k!='jaar'})
