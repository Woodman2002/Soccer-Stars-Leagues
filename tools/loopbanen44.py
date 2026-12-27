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

# Distinguish the rosters at the beginning of a year from the players who
# actually played. The deadline is just after day 26, with no league date.
deadline={}
for y in moments:
 stage=load(y,'deadline')
 assert stage['day']==27
 deadline[y]=stage['clubs']
periods=[(str(y),[y]) for y in moments]
if n>=5:periods.append(('1–5',range(1,6)))
if n==10:periods.extend([('6–10',range(6,11)),('1–10',moments)])
hits=defaultdict(list)
for g in appear:hits[g['S'],g['id']].append(g)
windows=[]
for y in moments:
 for c in population:
  a=own[y][c]
  b=vec(deadline[y][c]['roster'])
  A={r['id'] for r in a};B={r['id'] for r in b}
  inc=[x for x in b if x['id'] not in A]
  def at(xs,k):return xs[k-1]['rating'] if len(xs)>=k else None
  windows.append(dict(S=y,id=c,club=names[c],niveau=label(clubs[y][c]['division']),
    bezit=quality[y][c],eigen_aantal=len(a),aflopend=sum(p['contract']==1 for p in a),
    aflopend_vijf=sum(p['contract']==1 for p in a[:5]),vijf=at(a,5),zes=at(a,6),
    kas=fin[y,c]['kas'],loon=fin[y,c]['loon'],capaciteit=fin[y,c]['loonplan'],
    venster=strength(b),venster_vijf=at(b,5),venster_zes=at(b,6),binnen=len(inc),weg=len(A-B),
    nieuwe_basis=sum(x in inc for x in b[:5]),nieuw=', '.join(name(x) for x in inc),
    venster_actueel=deadline[y][c]['quality'],aanwezig=len(b),
    venster_verschil=diff(quality[y][c],strength(b)),jaar=delta(y,c),basis=dep[y,c]['basis'],
    doorschuiver=next((x['nieuw'] for x in events if x['S']==y and x['id']==c and x['oude_rang']==6),'')))
save('marktvenster44',windows)
win={(r['S'],r['id']):r for r in windows}
countries=list(dict.fromkeys(t['land'] for t in register))
panels=[]
for period,years in periods:
 for kind,ref in [('vaste startgroep',1),('actuele opening',None)]:
  for land in ['Alle',*countries]:
   for div in [0,1,2,3,4,5]:
    rows=[(y,c) for y in years for c,t in clubs[ref or y].items() if
     (land=='Alle' or t['country']==land) and (not div or t['division']==div)]
    schedules=[g for k in rows for g in hits[k]]
    differences=[delta(*k) for k in rows if delta(*k)!=None]
    def roll(k):return avg(num(fin[p][k]) for p in rows)
    def game(k):return avg(g[k] for g in schedules)
    panels.append(dict(periode=period,groep=kind,land=land,niveau=label(div) if div else 'Alle',
     clubjaren=len(rows),uniek=len({c for y,c in rows}),paren=len(differences),
     ontbrekend=len(rows)-len(differences),start=avg(quality[y][c] for y,c in rows),
     venster=avg(win[k]['venster'] for k in rows),vijf=avg(win[k]['vijf'] for k in rows),
     zes=avg(win[k]['zes'] for k in rows),inzetbaar=game('speelgerechtigd'),basis=game('basis'),
     effectief=game('effectief'),bank2=game('bank2'),overige_bank=game('rest'),
     opgesteld=len(schedules),zonder_opstelling=sum(not hits[k] for k in rows),
     eigen_volgende=avg(quality[y+1][c] for y,c in rows),gemiddelde_mutatie=avg(differences),
     stijgers=sum(v>0 for v in differences),dalers=sum(v<0 for v in differences),
     slot_euro=roll('slot'),totale_loonbetaling_per_club=roll('betaald'),omzet_rechten=roll('rechten'),
     transfers_in=roll('verkocht'),transfers_uit=roll('gekocht'),rente=roll('rente'),
     met_achterstand=sum(bool(fin[k]['loon_te_laat']) for k in rows),uitspraken=sum(bool(fin[k]['dag']) for k in rows)))
save('landniveau44',panels)
# Each actual local transition can have a sporting result, a change through a
# vacancy, a refusal, or no eligibility. Do not equate its date to the next year.
paths=[]
for y in moments:
 for c in population:
  a=adm[y,c];b=fin[y,c]
  earlier=adm.get((y-1,c),{})
  state='doorstart' if b['dag'] else 'vacature' if a['opvolger_van'] else 'uitsluiting' if a['uitspraak'] in ('drop','refuse') else 'terug in de indeling' if earlier and not earlier['plaats'] and a['plaats'] else a['wisseling']
  paths.append(dict(S=y,id=c,club=names[c],voor=label(clubs[y][c]['division']),gespeeld=a['gespeeld'],na=a['volgende_opening'],
   fase=state,besluit=a['uitspraak'],gelijk_aan_sportief=a['sportief']==a['volgende_opening'],overgang=a['wisseling'],
   eerder=delta(y,c),erna=delta(y+1,c) if y<n else None,eerste_venster=win[y+1,c]['venster_verschil'] if y<n else None,
   eigen5=quality[y][c],loon=b['betaald'],volgend_loon=fin[y+1,c]['betaald'] if y<n else None,
   uitgaven_volgend=fin[y+1,c]['gekocht'] if y<n else None,met_uitspraak=c in estates))
save('niveauwissels44',paths)
# Comparison subjects are fixed at the actual opening. Matching later small
# clubs on ability, division and spending power uses no closing information.
matched=[]
for c in small:
 v=quality[1][c];before=win[1,c];base=clubs[1][c]
 def distance(q):
  y=q['S'];t=clubs[y][q['id']]
  return (t['division']!=base['division'],abs(q['bezit']-v),abs(t['annualCapacity']-base['annualCapacity']),abs(t['cash']-base['cash']),y,q['id'])
 later=[q for q in windows if q['S']>=2 and q['id'] not in small and q['bezit']!=None and q['bezit']<55]
 if not later:continue
 b=min(later,key=distance)
 matched.append({k+'_'+key:t[key] for k,t in [('start',before),('later',b)] for key in ['S','id','club','niveau','bezit','vijf','zes','kas','capaciteit','venster','jaar']})
save('latereinstroom44',matched)
groups={'Alle clubs':population,'Onder 55':small,'Onder 55 zonder uitspraak':[c for c in small if c not in estates],'Eerste top tien':top(1)}
anchors=[1,6,11] if n==10 else [1,n+1]
pairs=[(1,6),(6,11),(1,11)] if n==10 else [(1,n+1)]
summary=[]
for group,ids in groups.items():
 for complete in [False,True]:
  chosen=[c for c in ids if not complete or all(quality[y][c]!=None for y in anchors)]
  for i,j in pairs:
   dx=[v for c in chosen if (v:=diff(quality[i][c],quality[j][c]))!=None]
   summary.append(dict(groep=group,vergelijking='steeds dezelfde' if complete else 'per paar',start=i,einde=j,
    meetbaar=len(dx),ontbrekend=len(ids)-len(dx),omhoog=sum(x>0 for x in dx),gelijk=dx.count(0),
    omlaag=sum(x<0 for x in dx),gemiddeld=avg(dx),mediaan=median(dx) if dx else None,
    minimum=min(dx,default=None),maximum=max(dx,default=None),uitval=', '.join(names[c] for c in ids if c not in chosen or diff(quality[i][c],quality[j][c])==None)))
save('cohorten44',summary)
assert len(register)==272*n and len(weights)==len(register)
# Provide a reproducible bridge from movements to a change in rank. A pairing
# of two displaced players is accounting attribution, not a manager's motive.
periodEffects=[]
for title,ids in groups.items():
 for period,years in periods:
  sx={c for c in ids}
  wx=[r for r in weights if r['S'] in years and r['id'] in sx and r['verschil']!=None]
  ex=[r for r in events if r['S'] in years and r['id'] in sx]
  for category in routes+['alle voorcontracten','alle externe herkomsten']:
   if category=='alle voorcontracten':x=[a for a in ex if a['voorcontract']]
   elif category=='alle externe herkomsten':x=[a for a in ex if a['extern']]
   else:x=[a for a in ex if a['route']==category]
   hits0=[r['in_vijf_verschil'] for r in x if r['in_vijf_verschil']!=None]
   net=round(sum(hits0),5)
   periodEffects.append(dict(groep=title,periode=period,oorzaak=category,paren=len(wx),personen=len(x),
      in_paren=len(hits0),omhoog=sum(a>0 for a in hits0),omlaag=sum(a<0 for a in hits0),
      positief=round(sum(a for a in hits0 if a>0),4),negatief=round(sum(a for a in hits0 if a<0),4),
      per_paar=round(net/len(wx),5) if wx else None))
  if wx:assert abs(sum(sum(q[k] for k in routes) for q in wx)-sum(q['verschil'] for q in wx))<1e-5
save('bijdragen44',periodEffects)
out=['# Clubs en verschuivingen in de basis',
 'Eigen vijf gaat uit van de vijf hoogste ratings in bezit, ook bij verhuur buiten de acht landen. Bij minder dan vijf ontbreekt de waarde. De aanwezige selectie bevat huur. De opstellingsgegevens tonen welke spelers daadwerkelijk begonnen en welke invallers minuten kregen. Een fitte reserve hoeft geen minuten te maken. Bedragen in euro.',
 '## Het tijdstip van groei',
 'In 2.43 stegen 187 van de 267 clubs over tien jaar, vijf bleven gelijk en 75 daalden. Bij de 39 kleinste starters stegen eerst 35 van 38 meetbare clubs en daarna 19 van 37. De groei was gemiddeld +4,37 en −0,11. Dezelfde 37 op alle drie momenten gaven +4,48 en −0,11, de dertig zonder uitspraak +4,84 en +0,79. Hier komt iedere meting uit de actuele bezetting, zonder hergebruik van de vorige loopbaan.',
 table('Groep|Selectie|Openingen|Meetbaar|Ontbreekt|Stijgt|Gelijk|Daalt|Gem.|Midden|Laag|Hoog',[[r['groep'],r['vergelijking'],str(r['start'])+'–'+str(r['einde']),*list(r.values())[4:13]] for r in summary])]
firstmarket=[]
for y in moments:
 for kind,subset in [('Vaste start onder 55',small),('Later onder 55',[c for c in population if c not in small and quality[y][c]!=None and quality[y][c]<55]),('Actuele top',top(y))]:
  if not subset:continue
  rows=[win[y,c] for c in subset]
  firstmarket.append([y,kind,len(rows),*[avg(x[k] for x in rows) for k in ['bezit','vijf','zes','aflopend_vijf','nieuwe_basis','venster','venster_verschil','jaar']]])
out.extend(['De clubgroep verschuift. De vaste groep staat vanaf S1 vast. De latere groep sluit deze clubs uit en telt per jaar de nieuwe en terugkerende lage ratings. Het eerste venster is gemeten op dag 27, dus inclusief huur, blessures in de selectie en ontwikkeling tot die datum. De jaarmutatie vergelijkt uitsluitend eigendom. De cijfers vóór en na het venster kunnen verschillende aantallen complete vijftallen bevatten. De twee verschilkolommen tellen steeds alleen complete paren.',
 table('S|Groep|Clubs|Eigendom|Vijfde|Zesde|Aflopend uit vijf|Nieuw in vijf|Dag 27|Vensterverschil|Jaarverschil',firstmarket)])
if matched:
 out.append(f"Voor {len(matched)} kleine starters bevat latereinstroom44 de dichtstbijzijnde latere waarneming. De vergelijking geeft eerst voorrang aan hetzelfde niveau ({sum(x['start_niveau']==x['later_niveau'] for x in matched)} overeenkomsten), dan aan afstand in sterkte, loonruimte en kas. Dezelfde latere club kan vaker de best passende zijn. Gemiddelde jaarverandering bij de starters {fmt(avg(t['start_jaar'] for t in matched))}, bij hun vergelijkingsgroep {fmt(avg(t['later_jaar'] for t in matched))}. De overeenkomst in middelen bewijst geen gelijke contracten of beslissingen.")
out+=['## Welke spelers verschoven?',
 'In elk paar blijven ongewijzigde personen aan zichzelf gekoppeld. De hoogste nieuwkomer wordt gekoppeld aan de hoogst vertrokken speler en zo verder. Ieder ratingverschil telt voor een vijfde. De bijdragen sluiten per compleet paar exact aan. Het blijft een boekhoudkundige toerekening. Andere koppelingen kunnen de bijdrage per route veranderen. Ook een blijver kan zich ontwikkelen.',
 'Een voorcontract dat ingaat op dag 0 van het volgende seizoen telt mee bij de voorafgaande overgang. Het krijgt voorrang op buitenlandse herkomst. Die herkomst is ook als apart kenmerk vastgelegd. De laatste twee dwarsdoorsneden overlappen de gewone categorieën. Een huur zonder koop verandert de eigen vijf niet. In rang44 en basis44 staan de eigendomsplaats, huurlingen, minuten en de doorgeschoven zesde afzonderlijk.',
 table('Onder 55 zonder uitspraak|S|Paren|In paren|Positief samen|Negatief samen|Per paar',[[a['oorzaak'],a['periode'],a['paren'],a['in_paren'],a['positief'],a['negatief'],f"{a['per_paar']:.4f}".replace('.',',') if a['per_paar']!=None else '–'] for a in periodEffects if a['groep']=='Onder 55 zonder uitspraak' and a['periode'] in ('1–5','6–10','1–10') and (a['personen'] or a['oorzaak']=='voorcontract')])]
out.append(f"Van {len(pre)} vooraf vastgelegde binnenkomsten bij eigen clubs staan er {sum(1 for a in pre if a['rang'] and a['rang']<=5)} bij de eerste vijf op de eerstvolgende opening. Rang zes schoof {sum(x['oude_rang']==6 for x in events)} keer door. Het aantal onbevestigde herkomsten bedraagt {len(warnings)}. De individuele rijen staan in voorcontract44, rang44 en bijdrage-vijf. De voorgaande 2.43-waarde ‘overig’ van +0,14 en de afgeronde nul voor voorcontracten kunnen zonder het oorspronkelijke register niet per persoon worden terugberekend.")
out+=['## Vaste top en actuele top',
 table('Opening|Zelfde tien|Complete vijven|Actuele tien|Behouden uit S1|Hoogste|Laagste actuele',[[y,avg(quality[y][c] for c in top(1)),sum(quality[y][c]!=None for c in top(1)),avg(quality[y][c] for c in top(y)),len(set(top(1))&set(top(y))),names[top(y)[0]],quality[y][top(y)[-1]]] for y in range(1,n+2)])]
final=own[n+1]
employer={p['id']:c for c,r in final.items() for p in r}
toptable=[]
for c in top(1):
 old=own[1][c][:5]
 keep=[x for x in old if employer.get(x['id'])==c]
 toptable.append([names[c],quality[1][c],quality[n+1][c],avg(x['age'] for x in old),len(keep),sum(x['id'] in employer for x in old)-len(keep),
  name(final[c][3]) if len(final[c])>=4 else None,name(final[c][4]) if len(final[c])>=5 else None,
  sum(adm[y,c]['gespeeld']=='D1' and adm[y,c]['plaats']=='1' for y in moments)])
out+=['De historische top tien ging van 90,94 naar 88,28. De telkens opnieuw gekozen top eindigde op 90,78. Een club die daalt kan door de rangschikking uit de actuele groep verdwijnen. Elders telt hier uitsluitend personen uit de oude vijf met een andere eigenaar in de acht landen. Zie de generatiegegevens voor buitenlandse of beëindigde contracten.',
 table('Oorspronkelijke club|Begin|Einde|Startleeftijd|Nog in bezit|Elders|Vierde nu|Vijfde nu|Landstitels',toptable)]
out+=['## Het seizoen na de verschuiving',
 'Elke regel groepeert de definitieve overgang. Eerder betreft de openingsverandering tijdens het overgangsjaar. Erna vergelijkt de twee daaropvolgende openingen. De uitsluiting van clubs met een uitspraak kijkt naar de hele reeks. De timing ligt vast in niveauwissels44 en marktvenster44. In 2.43 bedroeg de verandering na promotie zonder uitspraak +1,10 en na degradatie −0,90.']
summary2=[]
for kind in ['promotie','degradatie','gelijk','geen rang','vacature','uitsluiting','doorstart','terug in de indeling']:
 for allclubs in (True,False):
  a=[x for x in paths if x['overgang' if kind in ('promotie','degradatie','gelijk','geen rang') else 'fase']==kind and (allclubs or not x['met_uitspraak'])]
  vals=[r['erna'] for r in a if r['erna']!=None]
  if a:summary2.append([kind,'Alle' if allclubs else 'Zonder uitspraak',len(a),avg(x['eerder'] for x in a),len(vals),avg(x['eerste_venster'] for x in a),avg(vals),min(vals,default=None),max(vals,default=None),sum(z<0 for z in vals),sum(z>0 for z in vals)])
out.append(table('Beweging|Selectie|Aantal|Eerder|Meetbaar erna|Venster|Erna|Min.|Max.|Daalt|Stijgt',summary2))
out+=['## Negen loopbanen en hun beslismomenten','De opvallendste meetbare wisseling is per club uitgewerkt. Bij twee gelijke veranderingen staat de vroegste. De cijfers voor beoordeling en positief gaan over verkenningen en onderhandelingen. Een positieve verkenning is geen handtekening. Alle jaren en de effectieve inzet staan in het clubregister.']
caseData=[]
for search in 'Bayern Feirense Bochum Seraing Vitesse Lens Roda Antwerp PSV'.split():
 c=getid(search)
 timeline=[label(clubs[y][c]['division']) for y in range(1,n+2)]
 eligible=[y for y in moments if delta(y,c)!=None]
 if not eligible:
  out.append('### '+names[c]+'\n\nGeen volledig vergelijkbaar paar in de gemeten jaren.')
  continue
 y=max(eligible,key=lambda j:abs(delta(j,c)))
 f=fin[y,c];best=next(r for r in weights if r['S']==y and r['id']==c)
 relevant=[z for z in events if z['S']==y and z['id']==c]
 caseData+=relevant
 out+=['### '+names[c], ' → '.join(timeline),
  f"Eigen vijf {fmt(quality[1][c])} naar {fmt(quality[n+1][c])}. Grootste meetbare verandering in S{y} van {fmt(best['voor'])} naar {fmt(best['na'])}. Kas € {fmt(int(f['kas']))} bij opening en € {fmt(int(f['slot']))} bij de afsluiting. De club betaalde € {fmt(int(f['betaald']))} aan lonen en € {fmt(int(f['gekocht']))} voor aankopen en huur. De ontvangsten uit verkoop en verhuur waren € {fmt(int(f['verkocht']))}. Het jaarbesluit luidde {f['oordeel'] or 'zonder geregistreerde sanctie'}.",
  table('In de vijf|Vorige speler|Herkomst|Bijdrage|Minuten|Starts|Dag|Som',[[z['nieuw'],z['oud'],z['route'],z['in_vijf_verschil'],z['bij_club_minuten'],z['basisplaatsen'],z['dag'],z['som']] for z in relevant]),
  table('S|Niveau|Plaats|Eigen vijf|Inzetbaar|Opgesteld|Kandidaten|Positief|Afloop|Verlengplan|Geaccepteerd|Slotkas',[[k,adm[k,c]['gespeeld'],adm[k,c]['plaats'],quality[k][c],dep[k,c]['inzetbaar'],dep[k,c]['basis'],fin[k,c]['kandidaten'],fin[k,c]['positief'],fin[k,c]['aflopend'],fin[k,c]['verlengplan'],fin[k,c]['plan_positief'],int(fin[k,c]['slot'])] for k in moments])]
save('negen44',caseData)
(o/'loopbanen44.md').write_text('\n\n'.join(x.strip() for x in out)+'\n')
