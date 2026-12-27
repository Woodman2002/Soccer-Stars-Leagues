"""Audit the transition into each next opening. No career logic is executed."""
from collections import Counter, defaultdict
from statistics import mean,median
from pathlib import Path
import csv,gzip,json,sys
d=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20')
o=Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.44/data')
def read(name):
 with open(o/(name+'.csv'),encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def load(y,k):
 with gzip.open(d/f'season-{y}-{k}.json.gz','rt') as f:return json.load(f)
def save(name,rows):
 if not rows:return
 with open(o/(name+'.csv'),'w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,delimiter=';');w.writerow(rows[0])
  for r in rows:w.writerow([str(x).replace('.',',') if isinstance(x,float) else x for x in r.values()])
def num(s):return float(s.replace(',','.')) if s else None
def avg(xs):
 a=[v for v in xs if v!=None]
 return round(mean(a),4) if a else None
def strength(s):return avg(p['rating'] for p in s[:5]) if len(s)>=5 else None
def money(x):return round(x*1000)
def diff(a,b):
 if a!=None and b!=None:return round(b-a,3)
def name(p):return p['name']+' ('+str(p['rating'])+')' if p else ''
def vec(xs):return sorted(xs,key=lambda p:(-p['rating'],p['id']))
def owners(s):
 rows=defaultdict(list)
 for c,t in s['clubs'].items():
  for p in t['roster']:rows[p.get('owner') or c].append({**p,'at':c})
 for p in s['external42']:
  if p.get('owner') in s['clubs']:rows[p['owner']].append({**p,'at':p['club']})
 return {c:vec(rows[c]) for c in s['clubs']}
def fmt(v,n=2):
 if v==None or v=='':return '–'
 if isinstance(v,str):return v
 return (f'{v:,}' if isinstance(v,int) else f'{v:,.{n}f}').translate(str.maketrans(',.','.,'))
def table(title,rows):
 return '| '+' | '.join(title.split('|'))+' |\n|'+'---|'*len(title.split('|'))+'\n'+''.join('| '+' | '.join(map(fmt,row))+' |\n' for row in rows)+'\n'
fin={(int(t['S']),t['id']):t for t in read('financien')}
adm={(int(t['seizoen']),t['club_id']):t for t in read('competities43-overgangen')}
dep={(int(t['S']),t['id']):t for t in read('bezetting') if t['moment']=='slot'}
n=max(y for y,c in fin)
moments=range(1,n+1)
snap={y:load(y,'opening') for y in range(1,n+2)}
clubs={y:s['clubs'] for y,s in snap.items()}
own={y:owners(s) for y,s in snap.items()}
quality={y:{c:strength(r) for c,r in teams.items()} for y,teams in own.items()}
names={c:t['name'] for c,t in clubs[1].items()}
population=list(names)
assert len(population)==272
small=[c for c in population if quality[1][c]<55]
def top(y):return sorted([c for c in population if quality[y][c]!=None],key=lambda c:(-quality[y][c],int(c[1:])))[:10]
def getid(c):return next(i for i,t in names.items() if c in t)
def label(div):return 'W' if div==5 else 'D'+str(div)
def delta(y,c):return diff(quality[y][c],quality[y+1][c])
estates={c for y,c in fin if fin[y,c]['dag']}
moves=read('markt43-transacties')
market=defaultdict(list)
for t in moves:
 y=int(t['seizoen'])-int(t['route']=='voorcontract' and int(t['dag'])==0)
 market[y,t['naar'],t['speler']].append(t)
# Use the signing at day zero for the preceding transition. Preserve the
# orthogonal origin and contract dimensions for all signings.
def via(y,c,p,old):
 items=market[y,c,p['id']]
 a=next((x for x in items if x['route']=='voorcontract'),None)
 t=a or next((x for x in items if x['route']!='huur'),None)
 source=t['van'] if t else ''
 lang=t and source.startswith('ext')
 if fin[y,c]['dag'] and p['id'] not in old and not t:k='doorstart'
 elif p['id'] in old:k='terugkeer' if old[p['id']]['at']!=c else 'bank'
 elif a:k='voorcontract'
 elif t:k='extern' if lang else t['route']
 elif p.get('academy'):k='eigen jeugd' if p['academy']==c else 'andere school'
 elif p['id'] in nextfree:k='vrij zonder transactie'
 else:k='onverklaard'
 return k,t,source,('extern' if lang else ''),bool(a)
routes=['blijvers','bank','terugkeer','vrij','voorcontract','koop','extern','eigen jeugd','andere school','doorstart','vrij zonder transactie','onverklaard']
events=[];weights=[];register=[];appear=[];pre=[];warnings=[];mins=Counter();starts=Counter()
for y in moments:
 for g in load(y,'lineups')['games']:
  if g['type']=='friendly':continue
  assert not g['quick']
  for team in g['teams']:
   c=team['club']; entries=team['entries'];f=[p for p in entries if p['start']]
   b=vec([p for p in entries if not p['start']]); assert len(f)==5
   for p in entries:
    mins[y,c,p['id']]+=p['minutes']
    starts[y,c,p['id']]+=p['start']
   describe=lambda xs:', '.join(p['name']+' '+str(p['rating'])+' · '+str(round(p['minutes'],1)) for p in xs)
   appear.append(dict(S=y,dag=g['day'],duel=g['id'],soort=g['type'],id=c,club=names[c],coach=team.get('coachName'),
    speelgerechtigd=team['available'],basis=round(team['starting'],2),effectief=round(team['effective'],2),fit=team['fit'],
    bank2=avg(p['rating'] for p in b[:2]) if len(b)>=2 else None,rest=avg(p['rating'] for p in b[2:]),
    geleend=sum(p['owner']!=c for p in f),opstelling=describe(f),bank=describe(b),afwezig=', '.join(p['name'] for p in team['unavailable'])))
 nextfree={p[0] for p in snap[y]['free']}
 allold={p['id']:club for club,roster in own[y].items() for p in roster}
 newdest={p['id']:club for club,roster in own[y+1].items() for p in roster}
 for c in population:
  a,b=own[y][c],own[y+1][c]
  old={p['id']:p for p in a};before={p['id']:p for p in a[:5]};after={p['id']:p for p in b[:5]}
  incoming=[p for p in b[:5] if p['id'] not in before]
  outgoing=[p for p in a[:5] if p['id'] not in after]
  total=delta(y,c);fx=Counter();valid=total!=None
  if valid:assert len(incoming)==len(outgoing)
  prior={p['id']:i+1 for i,p in enumerate(a)}
  cases=[]
  for i,q in enumerate(incoming):
   cases.append((q,outgoing[i] if i<len(outgoing) else None))
  cases.extend((None,p) for p in outgoing[len(incoming):])
  cases.extend((q,before[q['id']]) for q in b[:5] if q['id'] in before)
  for q,p in cases:
   same=q and p and q['id']==p['id']
   key,t,source,abroad,pc=via(y,c,q,old) if q else ('uitval',None,'','',False)
   if same:key='blijvers'
   amt=(q['rating']-p['rating'])/5 if valid else None
   if valid:
    assert key in routes,key
    fx[key]+=amt
   if key=='onverklaard':warnings.append([y,c,q])
   prev=allold.get(q['id']) if q else ''
   nextclub=newdest.get(p['id']) if p else ''
   e=dict(S=y,id=c,club=names[c],route=key,extern=abroad,voorcontract=pc,speler=q['id'] if q else '',
    nieuw=name(q),leeftijd=q['age'] if q else None,oude_rang=prior.get(q['id']) if q else None,
    oud=name(p),vorige_eigenaar=names.get(prev,source),volgende_eigenaar=names.get(nextclub,''),
    in_vijf_verschil=amt,loon_euro=money(q['weekly']) if q else None,dag=t['dag'] if t else None,
    som=t['som'] if t else None,bij_club_minuten=round(mins[y,c,q['id']],2) if q else None,
    basisplaatsen=starts[y,c,q['id']] if q else None,volgende_speler=p['id'] if p else '',
    oude_leeftijd=p['age'] if p else None,oud_loon=money(p['weekly']) if p else None)
   events.append(e)
  if valid:assert abs(sum(fx.values())-total)<.00001
  weights.append(dict(S=y,id=c,club=names[c],voor=quality[y][c],na=quality[y+1][c],verschil=total,
    **{k:round(fx[k],3) if valid else None for k in routes},nieuw=', '.join(name(p) for p in incoming),uit=', '.join(name(p) for p in outgoing)))
  f=fin[y,c];h=adm[y,c];a0=clubs[y][c];d0=dep[y,c]
  register.append(dict(S=y,id=c,club=names[c],land=f['land'],start=label(clubs[1][c]['division']),niveau=label(a0['division']),
   gespeeld=h['gespeeld'],plaats=h['plaats'],punten=h['netto'],volgend=h['volgende_opening'],wisseling=h['wisseling'],
   vacature=h['opvolger_van'],deelname=f['deelname'],duels=f['duels'],oordeel=f['oordeel'],uitspraak=f['dag'],
   kas=f['kas'],loon=f['betaald'],inkoop=f['gekocht'],verkoop=f['verkocht'],beheer=f['exploitatie'],onderhoud=f['onderhoud'],
   Europa=h['Europa_eur'],eindkas=f['slot'],na=f['saldo_na'],verschil=total,eigen5=quality[y][c],volgende5=quality[y+1][c],
   aanwezig=strength(vec(a0['roster'])),vijfde=a[4]['rating'] if len(a)>4 else None,zesde=a[5]['rating'] if len(a)>5 else None,
   eigenbank2=avg(p['rating'] for p in a[5:7]) if len(a)>=7 else None,rest=avg(p['rating'] for p in a[7:]),
   speelgerechtigd=d0['inzetbaar'],basis=d0['basis'],effectief=d0['effectief'],fit17=f['inschrijving'],kandidaten=f['kandidaten'],
   positief=f['positief'],alarm=f['waarschuwing'],achterstand=f['loon_te_laat'],verbod=f['verbod'],coach=a0.get('coach')))
 for t in moves:
  if t['route']!='voorcontract' or int(t['seizoen'])!=y+1 or t['naar'] not in population:continue
  c=t['naar'];code=t['speler'];rank=next((i+1 for i,p in enumerate(own[y+1][c]) if p['id']==code),None)
  impact=next((a for a in reversed(events) if a['S']==y and a['id']==c and a['speler']==code),{})
  pre.append(dict(S=y,id=c,club=names[c],speler=t['naam'],van=t['werkgever'],rang=rank,bijdrage=impact.get('in_vijf_verschil'),
   oorzaak='buiten bezit' if not rank else 'bank' if rank>5 else 'onvolledig' if delta(y,c)==None else impact.get('route')))
save('basis44',appear);save('register44',register);save('bijdrage-vijf',weights);save('rang44',events);save('voorcontract44',pre)
print('Uitgewerkt',len(register),'clubjaren,',len(appear),'basisvijftallen,',len(warnings),'resterend',warnings[:2])
