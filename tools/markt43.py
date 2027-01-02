"""Read-only market analysis. Run from the project after one or more complete seasons.
Use only your own trusted after-N.v8 checkpoints from tools/simulate.mjs.
Optional arguments: simulation directory, report directory and expected seed (default 23901).
"""
import csv
import gzip
from hashlib import sha256
import json
import math
import os
import statistics
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

src=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20')
out=Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.43/data')
out.mkdir(exist_ok=True,parents=True)
expected_seed=int(sys.argv[3]) if len(sys.argv)>3 else 23901
end=0
while end<10 and (src/f'after-{end+1}.v8').exists() and (src/f'season-{end+2}-opening.json.gz').exists():
    end+=1
if not end:
    sys.exit('Nog geen afgerond seizoen beschikbaar.')
years=range(1,end+1)
build=None

def load(y,stage):
    global build
    with gzip.open(src/f'season-{y}-{stage}.json.gz') as f:
        obj=json.load(f)
    if not build:
        build=obj['build']
    assert obj['build']==build and obj['year']==y and obj['seed']==expected_seed
    return obj

def write(key,fields,rows):
    with (out/('markt43-'+key+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f,delimiter=';')
        names=fields.split()
        writer.writerow(names)
        for row in rows:
            assert len(row)==len(names),(key,row)
            writer.writerow([str(round(x,4)).replace('.',',') if isinstance(x,float) else x for x in row])

def amount(x):
    return round(x*1000,2) if x is not None else None

def money(x):
    return ('−€ ' if x<0 else '€ ')+n(amount(abs(x))) if x is not None else '–'

def n(x,d=0):
    return '–' if x is None else f'{x:,.{d}f}'.translate(str.maketrans(',.','.,'))

def med(xs):
    a=[x for x in xs if x is not None]
    return statistics.median(a) if a else None

def pct(x,y):
    return n(x*100/y,1)+'%' if y else '–'

def table(header,rows):
    keys=header.split('|')
    body=['| '+' | '.join(keys)+' |','|'+'---|'*len(keys)]
    for row in rows:
        assert len(row)==len(keys),row
        body.append('| '+' | '.join('–' if v is None else str(v) for v in row)+' |')
    return '\n'.join(body)

def weeks(day):
    # Same interpolation as portion11 for the 172-day career calendar.
    stops=[math.floor(i*172/52+.5) for i in range(53)]
    a=max(i for i,d in enumerate(stops) if d<=day)
    return 52 if a==52 else a+(day-stops[a])/(stops[a+1]-stops[a])

def ext(t):
    return bool(t and t.startswith('ext'))

def league(d):
    return 'Wachtkamer' if d==5 else 'D'+str(d) if d else 'Extern'

def label(c):
    return names.get(c,c)

# Season snapshots precede the annual review. The immutable following day-zero
# checkpoint supplies contract expirations, arrivals and archived player IDs.
opening=load(1,'opening')
site=Path(os.environ.get('SSL_SITE','dist/site'))
assert sha256((site/'world/game-worker.js').read_bytes()).hexdigest()==build
extract="""
const {w,build}=require('node:v8').deserialize(require('fs').readFileSync(process.argv[1]));
const g=w.globe20,records={},abroad={};
const keep=new Set(['Contract afgelopen','Einde contract','Contract ontbonden','Faillissement','Terug na huur','Koopoptie',
 'Jeugdopleiding verlaten','Jeugdopleiding onderbroken','Optie gelicht','Verlenging','Voorcontract',
 'Contract','Transfervrij','Jeugdcontract','Einde huur']);
function person(id,name,nat,life,caps){
 if(records[id])throw Error('dubbele persoon '+id);
 records[id]=[name,nat,caps||0,life?.firstCap26,life?.end26,
  (life?.events||[]).filter(r=>keep.has(r[2])),(life?.years||[]).map(r=>r.slice(0,5))];
}
function collect(p){person(p.id,p.name,p.nat,p.life20,p.life20?.caps)}
for(const t of Object.values(w.teams)){
 t.roster.forEach(collect);t.intake14?.players?.forEach(collect);
}
w.free.forEach(collect);
for(const t of Object.values(g.nations)){
 (t.depth21||[]).forEach(collect);
 if(t.employer42)abroad[t.employer42.id]=t.employer42.country;
}
for(const [id,name,nat,,,,,caps,,archive] of g.retired)person(id,name,nat,JSON.parse(archive),caps);
const releases=(w.estates22||[]).flatMap(e=>(e.released11||[]).map(id=>[id,e.year,e.day,e.id]));
process.stdout.write(JSON.stringify({build,year:w.year,day:w.day,seed:w.seed,records,abroad,releases,tx:(g.transfers||[]).slice().reverse()}));
"""
world=json.loads(subprocess.check_output(['node','-e',extract,str(src/f'after-{end}.v8')]))
assert (world['build'],world['seed'],world['year'],world['day'])==(build,expected_seed,end+1,0)
people=world['records']
names={k:'Extern · '+v for k,v in world['abroad'].items()}
names.update({'free':'Vrij'})
clubs={}
stats=defaultdict(Counter)
active=defaultdict(dict)
signed=defaultdict(list)
offers=defaultdict(list)
participation=defaultdict(set)
competition=[]
decision=[]
loans={}
foreign={}
books=[]
weekly_at_close=defaultdict(list)
watchers=defaultdict(set)
arrivals=defaultdict(list)
preArrive={}
clubstats=defaultdict(Counter)
seen={}
starts={}
openingPay={}
openingLevel={}
openTeam={}
origins={}
international=[]
for y in range(1,end+2):
    a=opening if y==1 else load(y,'opening')
    for t,b in a['clubs'].items():
        names[t]=b['name']
        clubs[y,t]=[b['country'],b['division']]
        starts[y,t]=b['cash']
        active[y,t]={p['id']:p['rating'] for p in b['roster']}
        for p in b['roster']:
            openingPay[y,p['id']]=p['weekly']
            openingLevel[y,p['id']]=p['rating']
            openTeam[y,p['id']]=p.get('owner') or t
    for p in a['external42']:
        if not p.get('young42'):
            active[y,p['club']][p['id']]=p['rating']
            openingPay[y,p['id']]=p.get('weekly')
            openingLevel[y,p['id']]=p['rating']
            openTeam[y,p['id']]=p.get('owner') or p['club']
    for p in a['freeRegistration42']:
        prior=p.get('previous') or {}
        origins[y,p['id']]=[prior.get('club'),prior.get('exit42'),prior.get('wage')]
    stats[y]['free']=len(a['free'])
    if y>end:
        break
    for stage in ['opening','deadline','after-window','last-match']:
        point=a if stage=='opening' else load(y,stage)
        for t,b in point['clubs'].items():
            for p in b['roster']:
                if p.get('owner') and p.get('share') is not None:
                    loans[y,p['id'],p['owner'],t]=p['share']
                if stage=='last-match':
                    weekly_at_close[y].append(p['weekly'])
    data=load(y,'players')
    for x in data['externalFlows42']:
        key=(y,x['day'],x['id'],x['from'],x['to'])
        foreign[key]=x
        if x.get('loan'):
            loans[y,x['id'],x['from'],x['to']]=x['share']
    for t,b in data['teams'].items():
        if (y,t) not in clubs:
            names[t]=b['name']
            clubs[y,t]=[b['country'],b['division']+1]
            starts[y,t]=None
    for t,row in load(y,'cash')['clubs'].items():
        b=row.get('ledger')
        if not b:
            books.append([y,t,None])
            continue
        assert b['year']==y
        income=sum(b.get(k,0) for k in ('income','merit','transition','prizes','gate','sponsor20','catering37','merch9','clubEvents'))
        # Project spending includes scouting missions. Remove those once.
        scout=b.get('missions29',0)
        projects=b.get('projects',0)-scout
        fees=b.get('fees',0)
        deals=b.get('signings',0)
        books.append([y,t,[income,projects,scout,deals,fees,b.get('sales',0),b.get('payroll',0),b['closing']]])


# Some closing events are flushed alongside the following season opening.
# Stop reading that last file as soon as the calendar moves beyond opening.
def process(file_year):
    f=src/f'season-{file_year}-events.jsonl.gz'
    with gzip.open(f,'rb') as stream:
        for line in stream:
            if b'"event":"fee-opening"' in line:
                continue
            e=json.loads(line)
            y,d=e['year'],e['day']
            if y>end and (d or e['event'] not in ('pre-arrival','annual')):
                if d: break
                continue
            k=e['event']
            p=e.get('player')
            t=e.get('club')
            assert y in (file_year-1,file_year)
            if 'squad' in e:
                for r in e['arrive']:
                    arrivals[y,r[0],t].append((d,e['squad']))
                continue
            if k=='pre-arrival' and e.get('registered'):
                preArrive[y,p,t]=e
            if y>end:
                continue
            if k=='signed':
                signed[y,d,p,t].append(e)
            elif k=='follow':
                watchers[y,p].add(t)
            elif k=='negotiation':
                stats[y]['overleg']+=1
                stats[y]['akkoord']+=int(e.get('accepted',False))
                clubstats[y,t]['overleg']+=1
                if e.get('accepted'):
                    clubstats[y,t]['akkoord']+=1
            elif k=='loan-list':
                stats[y]['shortlist']+=1
                stats[y]['voorkeur']+=int(e.get('chosen',False))
            elif k=='international-offer':
                international.append(e)
            elif k=='fee-counter':
                stats[y]['prijsreactie']+=1
            elif k in ('transfer-proposal','free-proposal'):
                offers[y,d,p,e.get('prior') if k=='transfer-proposal' else 'free'].append(e)
            elif k in ('free-resolution','cross-resolution','pre-decision'):
                bids=e.get('offers',[])
                bidders=sorted({b['to'] if isinstance(b,dict) else b[0] for b in bids})
                source={'free-resolution':'vrij','cross-resolution':'extern','pre-decision':'voorcontract'}[k]
                winner=e.get('winner') or (e.get('flow') or {}).get('to')
                assessment=e.get('assessment') or {}
                decision.append((y,d,source,p,bidders,winner,assessment.get('choice'),assessment.get('valid')))
                if source=='vrij':
                    participation[y,d,p].update(bidders)
                for b in bids:
                    if isinstance(b,dict):
                        club,week,term,role,bonus=b['to'],b.get('weekly'),b.get('years'),b.get('role'),b.get('sign')
                    else:
                        club,week,term,role,bonus=b[:5]
                    competition.append([y,d,source,p,people.get(p,['–'])[0],len(bidders),club,label(club),amount(week),term,role,amount(bonus),winner,assessment.get('choice'),assessment.get('valid')])
            elif k=='academy-offers':
                seen[y,p,e.get('due')]=max(seen.get((y,p,e.get('due')),0),len(set(x[0] for x in e['offers'])))
for y in range(1,end+2):
    process(y)

renewals=[]
pay_review=[]
with_rivals={(y,d,p) for y,d,k,p,_,_,choice,valid in decision if k=='voorcontract' and choice=='renew' and valid}
release=[]
estate=set()
pre=[]
lease_end=defaultdict(list)
for p,(name,nat,caps,first,last,events,played) in people.items():
    for e in events:
        y,d,kind,t,value,detail=e[:6]
        if y>end:
            continue
        if kind in ('Contract afgelopen','Einde contract','Contract ontbonden','Faillissement','Jeugdopleiding verlaten','Jeugdopleiding onderbroken'):
            if kind=='Faillissement':
                estate.add((p,y,d,t))
            release.append([p,y,d,t,kind])
        elif kind in ('Verlenging','Optie gelicht','Jeugdcontract'):
            stats[y][kind]+=1
            prev=openingPay.get((y,p))
            renewal=next((x for x in signed[y,d,p,t] if x.get('weekly')==value),None)
            if kind=='Verlenging' and renewal and renewal.get('previous') and value>0:
                x=renewal
                before=x['previous']
                full_weeks=52*x['years']-weeks(d)
                fee=x.get('signing')
                old_level=openingLevel.get((y-1,p))
                level=openingLevel.get((y,p))
                delta=level-old_level if level is not None and old_level is not None else None
                pay_review.append(dict(y=y,d=d,p=p,t=t,before=before,after=value,age=x['age'],rating=x['rating'],old_term=x.get('contract'),
                    years=x['years'],reference=x.get('reference'),bonus=fee,role=x.get('role'),opponent=(y,d,p) in with_rivals,
                    full=value+fee/full_weeks if fee is not None and full_weeks>0 else None,growth=delta,
                    same=openTeam.get((y,p))==t,opening=prev))
            renewals.append([y,d,p,name,kind,t,label(t),amount(prev),amount(value) if kind!='Optie gelicht' else None,
                            (renewal or {}).get('years'),amount((renewal or {}).get('signing')),detail])
        elif kind=='Voorcontract':
            pre.append((p,y,d,t))
        elif kind in ('Terug na huur','Einde huur','Koopoptie'):
            lease_end[y,p].append((d,kind,e[6][4] if len(e)>6 and e[6] else None))
assert set(map(tuple,world['releases']))==estate
# Keep the registration, the financial transaction and actual appearances
# separate. In particular a pre-contract uses a free registration on day zero.
tx=[]
waiting=defaultdict(list)

for y,d,p,name,old,t,price,kind,rating in world['tx']:
    loan=kind in ('Huur','Verhuur')
    arrival=preArrive.get((y,p,t)) if d==0 and old=='free' else None
    if y>end and not arrival:
        continue
    mode='huur' if loan else 'voorcontract' if arrival else 'vrij' if old=='free' else 'koop'
    source=arrival['prior'] if arrival else old
    group=clubstats[y,t]
    group[mode]+=1
    group[mode+'bedrag']+=price
    if source!='free':
        clubstats[y,source]['uit_'+mode]+=1
    if mode=='koop':
        clubstats[y,source]['omzet']+=price
    s=next((x for x in signed.get((y,d,p,t),[]) if x.get('prior')!=t),{})
    if not s:
        # A free agent may return to a previous employer. A loanee may
        # stay permanently at the same club. Match their real signature.
        matches=signed.get((y,d,p,t),[])
        s=arrival or (matches[0] if len(matches)==1 else {})
    week=s.get('weekly')
    bonus=s.get('signing')
    term=s.get('years')
    if kind=='Koopoptie' and term:
        # When exercised after the licence review sign17 runs just before
        # the loan code restores the complete new term (years+1).
        contract=next((e for e in people[p][5] if e[:4]==[y,d,'Contract',t] and e[4]==week),None)
        if contract and contract[5].endswith(' jr'):
            term=int(contract[5].split()[-2])+1
    role=s.get('role')
    package=price+bonus+week*(52*term-weeks(d)) if not loan and None not in [week,bonus,term] else None
    present=next(((day,r) for day,r in arrivals[y,p,t] if day>=d),None)
    if present:
        observed,roster=present
        rivals=sorted([(r[1],r[0]) for r in roster if r[0]!=p],reverse=True)
    elif (d==0 or ext(t)) and p in active.get((y,t),{}):
        observed=0
        rivals=sorted([(r,i) for i,r in active[y,t].items() if i!=p],reverse=True)
    else:
        observed=None
        rivals=[]
    share=loans.get((y,p,old,t)) if loan else None
    back=None
    if loan and lease_end[y,p] and lease_end[y,p][0][0]>=d:
        back=lease_end[y,p].pop(0)
    played=[r for r in people[p][6] if r[0]==y and r[1]==t]
    minutes=sum(r[4] for r in played) if not ext(t) and y<=end else None
    tx.append(dict(y=y,d=d,p=p,name=name,c=t,old=source,value=s.get('marketValue'),mode=mode,price=price,kind=kind,rating=rating,weekly=week,bonus=bonus,term=term,
                   role=role,package=package,share=share,back=back,minutes=minutes,observed=observed,rivals=rivals))
    if old=='free':
        waiting[p].append(tx[-1])

def rival_names(a):
    return ' / '.join(people.get(i,[i])[0]+' ('+str(r)+')' for r,i in a['rivals'][:7])

def tx_row(a):
    t,old=a['c'],a['old']
    y=a['y']
    back=a['back'] or (None,None,None)
    return [y,a['d'],a['p'],a['name'],a['rating'],a['mode'],a['kind'],old,label(old),t,label(t),league(clubs.get((y,t),[None,None])[1]),
            amount(a['price']),amount(a['value']),amount(a['weekly']),amount(a['bonus']),a['term'],a['role'],amount(a['package']),a['share'],*back,a['minutes'],a['observed'],rival_names(a)]
write('transacties','seizoen dag speler naam rating route boeking van werkgever naar nieuwe_werkgever divisie som waarde_voor_ondertekening weekloon tekengeld contractjaren_inclusief_lopend rol pakket_euro huurder_loonaandeel einde_huur_dag uitkomst_huur afsluiting minuten_club_in_seizoen groepsdag zeven_hoogste_anderen',map(tx_row,tx))
write('afspraken','seizoen dag speler naam handeling club naam_club loon_opening loon_afspraak jaren tekengeld toelichting',renewals)
write('bieders','seizoen dag route speler naam bieders bieder naam_club weekloon jaren rol tekengeld winnaar keuze geldige_voorstellen',competition)

# A sequence of distinct spells permits one player to be released more
# than once. Single-use matches avoid crediting the same free arrival twice.
for p in opening['freeRegistration42']:
    release.append([p['id'],1,0,(p.get('previous') or {}).get('club'),'Startvoorraad'])
source_types={'Contract afgelopen':'Contractafloop','Einde contract':'Extern afgelopen',
              'Jeugdopleiding verlaten':'Uit opleiding','Jeugdopleiding onderbroken':'Uit opleiding'}
spells=[]

records=[]
for p,y,d,t,reason in sorted(release,key=lambda x:(x[1],x[2],x[0])):
    a=waiting[p].pop(0) if waiting.get(p) else None
    if a:
        assert (a['y'],a['d'])>=(y,d),(a,p,y,d)
    kind='Voorcontract' if a and a['mode']=='voorcontract' else source_types.get(reason,reason)
    if kind=='Voorcontract':
        assert t==a['old'] and y+1==a['y'] and (p,y,preArrive[a['y'],p,a['c']]['signed'],a['c']) in pre
    first,who=people[p][0],a and a['c']
    spells.append((p,y,d,t,kind,a))
    closed='getekend' if a else 'gestopt' if people[p][4] else 'nog vrij'
    priority=origins.get((y+1,p),[None,None,None])[1] if reason not in ['Startvoorraad','Faillissement','Contract ontbonden'] else None
    bidders=sorted(participation.get((a['y'],a['d'],p),[])) if a else []
    history=[p,first,kind,reason,y,d,t,label(t),priority,closed,
        a and a['y'],a and a['d'],who,label(who),amount(a and a['weekly']),amount(a and a['bonus']),
        a and a['observed'],rival_names(a) if a else None,' / '.join(map(label,bidders)),a and a['minutes']]
    records.append(history)
assert not any(waiting.values()),[(p,len(a)) for p,a in waiting.items() if a][:8]
write('vrijgave','speler naam bron aanleiding seizoen dag van vorige_werkgever uitgang status tekent_seizoen tekent_dag naar nieuwe_werkgever weekloon tekengeld groepsdag ploeggenoten waargenomen_bieders minuten_seizoen',records)

def book_row(row):
    y,t,b=row
    group=clubstats[y,t]
    return [y,t,label(t),*clubs[y,t],amount(starts[y,t]),*map(amount,b or [None]*8),
            *(group[key] for key in ('koop','uit_koop','huur','uit_huur','vrij','voorcontract','overleg','akkoord'))]
write('clubs','seizoen club naam land divisie kas_observatie_dag0 inkomsten projecten_training scouting koop_huur tekengeld verkoop_verhuur betaalde_lonen eindkas gekocht verkocht gehuurd verhuurd vrij voorcontract overleg persoonlijk_akkoord',map(book_row,books))
# Annual observations use real career outcomes, not simulated counterfactuals.
rows=[]
competition_rows=[]
annual=[]
for y in years:
    moves=[a for a in tx if a['y']==y]
    sales=[a for a in moves if a['mode']=='koop']
    free=[a for a in moves if a['mode']=='vrij']
    hires=[a for a in moves if a['mode']=='huur']
    deals=[a for a in moves if a['mode']!='huur']
    joined=sum(yy==y+1 for yy,p,t in preArrive)
    rows.append([y,len(sales),money(sum(x['price'] for x in sales)),money(med(x['price'] for x in sales)),len(hires),money(med(x['price'] for x in hires)),
                 len(free),joined,stats[y]['Verlenging'],stats[y]['Optie gelicht'],stats[y]['Jeugdcontract']])
    contracts=[r for r in renewals if r[0]==y and r[4]=='Verlenging']
    annual.append([y,money(med(weekly_at_close[y])),money(med(x['weekly'] for x in sales)),money(med(x['weekly'] for x in free)),
                   money(med(r[8]/1000 for r in contracts if r[8] is not None)),money(med(x['bonus'] for x in deals)),
                   money(med(x['package'] for x in deals)),str(sum(a['package'] is not None for a in deals))+' / '+str(len(deals))])
    groups=[]
    for mode in ('vrij','voorcontract','extern'):
        counts=[len(c[4]) for c in decision if c[0]==y and c[2]==mode]
        groups.append(str(sum(v>=2 for v in counts))+' / '+str(len(counts)))
    domestic=[len(set(x['club'] for x in es)) for (yy,d,p,t),es in offers.items() if yy==y and t!='free']
    academy=[v for (yy,p,d),v in seen.items() if yy==y]
    competition_rows.append([y,*groups,str(sum(v>=2 for v in domestic))+' / '+str(len(domestic)),stats[y]['prijsreactie'],
                            str(sum(v>=2 for v in academy))+' / '+str(len(academy))])
all_tx=[a for a in tx if a['y']<=end]
loanu=[a for a in all_tx if a['mode']=='huur']
known=[a for a in loanu if a['share'] is not None]
paid=[a for a in all_tx if a['mode']=='koop']
selected=[a for a in all_tx if a['role'] in (2,3,4) and not ext(a['c'])]
strong=[a for a in selected if a['rating']>=75]
sections=[f"""# Transfers, werkzoekenden en geld in de markt

De reeks omvat S1 t/m S{end}, startwaarde {expected_seed}, inclusief de aansluitingen uit getekende voorcontracten op dag 0 van S{end+1}. Een carrière geeft voorbeelden en verhoudingen binnen die wereld. We kunnen er niet uit afleiden wat iedere andere carrière zal opleveren. Alle bedragen staan in euro's.

## Wat tekenden de clubs?

{table('S|Koop|Koopsommen|Mediaan koop|Huur|Mediaan huur|Vrij|Aansluiting volgend jaar|Verlengd|Cluboptie|Eerste contract',rows)}

De tabel telt de wereldwijde registraties per seizoen, inclusief externe werkgevers. Een koop is tegelijk een verkoop. Ook een overname na huur telt bij de vaste overstappen. Een huur telt eenmaal op de startdatum. De bruto overeengekomen som kan verschillen van wat in het seizoen werkelijk binnenkomt door termijnen, terugbetalingen en doorverkoop. Een voorcontract telt uitsluitend bij aansluiting na afloop van het vermelde seizoen. De vrije markt sluit die aansluitingen uit. Verlengingen en uitgeoefende clubopties komen uit de loopbaan van iedere speler, ook na pensioen.

{table('S|Loon laatste speeldag|Loon aankoop|Loon vrij|Loon verlenging|Tekengeld|Vast pakket|Dekking',annual)}

De tabel geeft medianen. Het eerste weekloon betreft alle profs in de selecties van de acht gespeelde landen op de laatste speeldag. De andere weeklonen betreffen nieuwe overeenkomsten wereldwijd. Tekengeld en vast pakket betreffen vaste overstappen in het aangegeven seizoen, inclusief aansluiting uit een vorig voorcontract. Het pakket telt transfersom, tekengeld en het aanvangsloon over de resterende duur inclusief het lopende deeljaar volgens de 52 betaalweken. Een optreden, bonus, klassewissel, vervroegde verkoop of latere contractwijziging kan de uiteindelijke beloning veranderen. Dekking toont het aantal koppelingen met alle drie de bedragen ten opzichte van alle vaste overstappen in dat jaar.

## Wanneer is er echte concurrentie?

{table('S|Vrij|Voorcontract|Internationaal|Vaste koop in acht landen|Prijsreacties|Jeugd',competition_rows)}

De breuk toont dossiers met ten minste twee verschillende bieders tegenover alle waargenomen dossiers. Bij vrije spelers, voorcontracten en internationale voorstellen gebruiken we de gelijktijdig voorliggende biedingen op het beslismoment. Een bod kan daarna wegvallen bij controle van de dekking of de voorwaarden. De kolom vaste koop telt afzonderlijk de op dezelfde dag aan de biedingsfunctie aangeboden voorstellen per combinatie van speler en verkoper. Biedingen op verschillende dagen kunnen ook gelijktijdig geldig zijn. De prijsreacties zijn waarnemingen van de functie die de vraagprijs bij concurrentie herbeoordeelt. Bij jeugd telt het hoogste aantal clubs per speler en vastgelegde beslisdatum. Een verkorting van de termijn kan een extra waarneming opleveren. De deelreeksen hebben dus verschillende noemers.

{n(sum(len(s) for s in watchers.values()))} combinaties van waargenomen volger, speler en seizoen en {n(sum(stats[y]['overleg'] for y in years))} verkennende contractberekeningen in de AI-zoekroute staan los van de biedingen. Bij {n(sum(stats[y]['akkoord'] for y in years))} berekeningen kwam een persoonlijk pakket uit de verkenning. Die aantallen omvatten herbeoordelingen. Eén kandidaat kan op verschillende momenten door dezelfde club zijn beoordeeld. Een latere andere keuze, budgetwijziging of weigering van een werkgever kan registratie verhinderen.
"""]
def chosen_bidders(row):
    y,d,route,p,bidders,winner,choice,count=row
    return [b for b in competition if b[0:4]==[y,d,route,p]]
for route in ('vrij','voorcontract'):
    choices=[e for e in decision if e[2]==route and len(e[4])>=2 and e[5]]
    if not choices: continue
    selection=max(choices,key=lambda e:len(e[4]))
    y,d,_,p,bidders,winner,_,_=selection
    sample=[f"{r[7]} ({money(r[8]/1000)} per week)" for r in chosen_bidders(selection) if r[8] is not None]
    sections.append(f"**Voorbeeld {route}.** S{y}, dag {d}, {people[p][0]}. De waarneming bevat {len(bidders)} bieders. De waargenomen weeklonen bij de start van de beoordeling zijn {', '.join(sample[:5])}"+(' en andere.' if len(sample)>5 else '.')+f" De keuze viel op {label(winner)}. De bedragen zijn gemeten vóór een eventuele laatste reactie.")
# Next sale while still at the original free buyer. Flag observed short
# intervals for analysis. No real-world minimum or profitability is assumed.
recent={}
turnover=[]
for a in tx:
    if a['y']>end or a['mode']=='huur':
        continue
    before=recent.pop(a['p'],None)
    if a['mode']=='vrij':
        recent[a['p']]=a
    if a['mode']=='koop' and before and a['old']==before['c'] and before['y']==a['y']:
        turnover.append((a['d']-before['d'],before,a))
quick=sorted((r for r in turnover if r[0]<=26),key=lambda r:(r[0],-r[-1]['price']))
priced=[a for a in paid if a['value']]
sections.append(f"""### Vraagprijs, onderhandeling en doorverkoop

Bij {n(len(priced))} van de {n(len(paid))} aankopen is een indicatieve waarde vóór het aangaan van het nieuwe contract vastgelegd. De gerealiseerde prijs lag {n(sum(a['price']<a['value'] for a in priced))} keer lager, {n(sum(a['price']==a['value'] for a in priced))} keer gelijk en {n(sum(a['price']>a['value'] for a in priced))} keer hoger. De mediane verhouding tussen koopsom en indicatie is {n(med(a['price']/a['value'] for a in priced),3)}. De indicatie gebruikt de werkelijke spelergegevens voor dit onderzoek. Bij het zoeken werkt de andere club met haar eigen waarneming. De indicatie is geen verplichte prijs.

Een speler die als vrije prof tekende, werd in {len(turnover)} gevallen in datzelfde seizoen doorverkocht. Daarvan vielen {len(quick)} verkopen binnen 26 kalenderdagen na ondertekening. Die termijn is een onderzoeksgrens op basis van de lengte van het eerste venster. Een snelle wissel kan financieel aantrekkelijk zijn en verdient aandacht bij de beoordeling van de markt. De brutovergoeding is geen winstberekening. Ook tekengeld, loon, eventuele doorverkooprechten, beschikbaarheid van een vervanger en de instemming van de speler tellen mee.""")
if quick:
    days,old,new=quick[0]
    sections.append(f"De kortste waargenomen tussenperiode is {days} dagen. In S{old['y']} tekende {old['name']} op dag {old['d']} bij {label(old['c'])} voor {money(old['weekly'])} per week en {money(old['bonus'])} tekengeld. Op dag {new['d']} nam {label(new['c'])} hem over voor {money(new['price'])}. Het nieuwe contract vermeldt {money(new['weekly'])} per week en {money(new['bonus'])} tekengeld.")
source_rows=[]
for reason in ['Startvoorraad','Contractafloop','Extern afgelopen','Uit opleiding','Contract ontbonden','Faillissement','Voorcontract']:
    rows=[r for r in spells if r[4]==reason]
    moved=[r[-1] for r in rows if r[-1]]
    source_rows.append([reason,len(rows),len({r[0] for r in rows}),
        sum(not ext(a['c']) for a in moved),sum(ext(a['c']) for a in moved),
        sum(not r[-1] and bool(people[r[0]][4]) for r in rows),
        sum(not r[-1] and not people[r[0]][4] for r in rows)])
    assert sum(source_rows[-1][3:])==len(rows)
assert sum(row[-1] for row in source_rows)==stats[end+1]['free']
sections.append(f"""## Wat gebeurde er na vrijgave?

{table('Oorzaak|Registraties|Personen|Naar acht landen|Naar extern|Gestopt zonder nieuw contract|Nog vrij',source_rows)}

Elke periode zonder werkgever is aan één eerstvolgende ondertekening gekoppeld op basis van speler, club, seizoen, dag en gebeurtenis. Dezelfde persoon kan in verschillende rijen voorkomen. De vergelijking met de boedellijsten bevestigt {len(estate)} vrijgaven bij faillissement. De eerdere referentie van 61 vrijgaven bij 19 uitspraken en 60 personen staat los van de 61 contractvertrekken vóór die eerdere uitspraken. Ook hier blijven vrijgave bij een uitspraak en afloop van een contract afzonderlijke gebeurtenissen.

Bij de opening van S1 waren {stats[1]['free']} spelers vrij. Bij de opening van S{end+1} zijn dat {stats[end+1]['free']}. Nieuw vrijgekomen personen op de laatste overgang hebben nog geen volgend seizoen gehad om werk te vinden. Een voorcontract brengt geen vergoeding aan de oude club op en leidt bij uitvoering tot aansluiting op dag 0. De koopprijs en huursom gaan in beginsel naar de oude werkgever. Bij een vrije overstap gaat het tekengeld naar de speler.""")
expiries=[r for r in spells if r[4]=='Contractafloop' and r[1]<end]
projections=[a for a in tx if a['mode']=='voorcontract']
stopped=sum(people[p][4]==y for p,y,d,t in pre if (y+1,p,t) not in preArrive)
assert len(projections)==len(preArrive)
predecisions=Counter(c[6] for c in decision if c[2]=='voorcontract')
sections.append(f"""Van de {len(pre)} geregistreerde voorcontracten leidden {len(projections)} tot aansluiting. Bij {stopped} van de {len(pre)-len(projections)} overblijvende afspraken eindigde de loopbaan in hetzelfde seizoen. Bij de waargenomen beslissingen kozen spelers {predecisions['renew']} keer voor verlenging, {predecisions['move']} keer voor een overstap en {predecisions['wait']} keer voor wachten. Bij {sum(r[7] is not None and r[7]>=2 for r in decision if r[2]=='voorcontract')} beoordelingen bleven minstens twee voorstellen van andere clubs overeind na de inhoudelijke toets. Een hoger openingsbod is dus geen garantie op vertrek.""")
if expiries:
    signed=[r for r in expiries if r[5]]
    same=sum(r[5]['c']==r[3] for r in signed)
    sections.append(f"Op {n(len(expiries))} gewone aflopende contracten bij speelbare clubs met ten minste één volgend meetseizoen volgden {n(len(signed))} nieuwe contracten. Daarvan waren er {n(same)} bij dezelfde en {n(len(signed)-same)} bij een andere werkgever. Uiterlijk op dag 26 van het volgende seizoen waren {n(sum(r[5]['y']==r[1]+1 and r[5]['d']<=26 for r in signed))} overeenkomsten ondertekend. Voorcontracten en faillissementen tellen afzonderlijk.")
cases=[]
for cause in ('Startvoorraad','Contractafloop','Contract ontbonden','Faillissement','Extern afgelopen','Uit opleiding','Voorcontract'):
    examples=[r for r in spells if r[4]==cause and r[-1] and r[-1]['rivals'] and not ext(r[-1]['c'])]
    if not examples:
        continue
    p,y,d,t,_,a=max(examples,key=lambda r:(len(participation.get((r[-1]['y'],r[-1]['d'],r[0]),[])),r[-1]['rating']))
    candidates=sorted(participation.get((a['y'],a['d'],p),[]))
    rivals=', '.join(f'{people[i][0]} ({v})' for v,i in a['rivals'][:2])
    others=[label(i) for i in candidates if i!=a['c']]
    cases.append([cause,a['name'],label(t),f"S{a['y']} d{a['d']} · {label(a['c'])}",money(a['weekly']),money(a['bonus']),
        ', '.join(others[:3]) or '–',f"d{a['observed']} · {rivals}"])
sections.append(table('Bron|Speler|Vorige club of school|Nieuwe club|Weekloon|Tekengeld|Andere vrije bieders, max. 3|Twee sterkste ploeggenoten',cases))
sections.append("De laatste kolom laat de eerste waargenomen selectie na aankomst zien. De ratings zijn achteraf gemeten en kunnen afwijken van de schatting van een geïnteresseerde club. Een streepje bij andere bieders betekent dat de vrije beslisroute geen gelijktijdige concurrent vastlegde. De volledige koppeling staat in markt43-vrijgave.csv. Voor de startvoorraad kan de oude werkgever een geregistreerde voorganger zijn van vóór de carrière.")

# Map observed loan shares separately from the lending club's price.
detail=[]
for y in years:
    group=[a for a in loanu if a['y']==y]
    outcomes=Counter(a['back'][2] for a in group if a['back'])
    detail.append([y,len(group),sum(x['price']==0 for x in group),money(sum(x['price'] for x in group)),
                   *(sum(x['share']==s for x in group) for s in (0,.5,.75,1,None)),
                   outcomes['recall'],outcomes['return'],outcomes['mutual'],outcomes['option'],outcomes['mandatory']])
sections.append(f"""## Huur, verdeling van het loon en de bank

{table('S|Huur|Zonder huursom|Totaal huursom|0%|50%|75%|100%|Onbekend|Teruggehaald|Teruggestuurd|Overleg|Optie benut|Verplicht gekocht',detail)}

De percentages zijn het loonaandeel van de huurder. De verdeling is bij {len(known)} van de {len(loanu)} huurovereenkomsten vastgelegd via een selectiemeting of een internationale boeking. De laatste vijf kolommen tellen afzonderlijke uitkomsten uit de spelershistorie. Gewoon aflopen en internationale terugkeer vallen daarbuiten. De huursommen zijn bij aanvang gemeten, vóór latere verrekeningen.

In {n(sum(stats[y]['shortlist'] for y in years))} waargenomen zoekrondes lag een huurmogelijkheid op tafel. In {n(sum(stats[y]['voorkeur'] for y in years))} daarvan kreeg de beste huurkandidaat een hogere score dan het beste vergeleken alternatief of, bij ontbreken daarvan, dan nul. De ondertekening hangt ook van de uitlenende club en de speler af. Bij vaste overstappen naar speelbare clubs waren er {n(len(selected))} contracten met een reserve- of rotatierol voor {n(len(set(a['p'] for a in selected)))} unieke spelers. Bij {n(len(strong))} contracten ging het om {n(len(set(a['p'] for a in strong)))} spelers met een gemeten rating van minstens 75. Die grens dient uitsluitend voor dit overzicht.""")
reserves=[a for a in selected if a['role']==2]
if reserves:
    example=max(reserves,key=lambda a:(a['d']<=26 and len(a['rivals'])>=5,a['rating']))
    y,d,p,c=example['y'],example['d'],example['p'],example['c']
    sections.append(f"Een voorbeeld is {example['name']} met rating {example['rating']}. {label(c)} legde hem op dag {d} van S{y} vast als reserve tegen {money(example['weekly'])} per week. Bij de eerste selectiemeting na ondertekening hadden {sum(v>example['rating'] for v,i in example['rivals'])} ploeggenoten een hogere rating. In dit seizoen boekte hij bij die club {n(example['minutes'],1)} officiële clubminuten. Minuten per clubseizoen kunnen ook een eerdere huurperiode omvatten.")

def division(c,y):
    return clubs.get((y,c),[None,None])[1]

def measures(items):
    return [len(items),*(sum(a['mode']==mode for a in items) for mode in ('koop','huur','vrij','voorcontract'))]
market_by_level=[]
for d in range(1,6):
    items=[a for a in all_tx if division(a['c'],a['y'])==d]
    clubs_d={(y,t) for y,t,b in books if division(t,y)==d}
    buyers={(a['y'],a['c']) for a in items}
    unsigned=clubs_d-buyers
    free_only=sum({a['mode'] for a in items if (a['y'],a['c'])==k}=={'vrij'} for k in buyers)
    market_by_level.append([league(d),len(clubs_d),*measures(items),free_only,len(unsigned)])
sections.append(f"""## Keuzes per niveau

{table('Niveau|Clubseizoenen|Registraties|Koop|Huur|Vrij|Uit voorcontract|Alleen vrij|Geen van vier',market_by_level)}

De divisie is die van de club aan de opening van het seizoen waarin de speler aansluit. De twee laatste kolommen tellen clubseizoenen. Eigen jeugd, verlenging en terugkeer van huur vallen buiten deze vier routes. De opening van S{end+1} wordt hier buiten beschouwing gelaten. Een seizoen met alleen vrije nieuwkomers toont afhankelijkheid in de gerealiseerde bezetting. Uit de registratie volgt niet dat alle andere alternatieven onmogelijk waren. Minder uitstroom bij de verkoper kan de goedkope route voor andere clubs verkleinen. Deze ene carrière is geen gecontroleerde vergelijking van twee versies met dezelfde vervolgkeuzes.""")
# The observer recorded the actual starters but not the loan flag. Rebuild
# it from dated legal registrations, including early returns and purchases.
spans=defaultdict(list)
for a in loanu:
    day=a['back'][0] if a.get('back') else None
    spans[a['y'],a['c'],a['p']].append((a['d'],day))
counts=defaultdict(Counter)
matches=[]
for y in years:
    lineups=load(y,'lineups')
    assert lineups['missing']==0 and lineups['perHalf']==20
    for game in lineups['games']:
        if game['type'] in ('intl','friendly'):
            continue
        d=game['day']
        for side in game['teams']:
            c=side['club']
            ids=[p['id'] for p in side['entries'] if p['start']]
            assert len(ids)==len(set(ids))==5
            rented=[]
            unsure=[]
            for p in ids:
                for start,finish in spans[y,c,p]:
                    if not start<=d:
                        continue
                    if finish is None:
                        unsure.append(p)
                    elif d<finish:
                        rented.append(p)
            assert len(set(rented))==len(rented)
            d4=division(c,1)==4
            matches.append([y,d,game['id'],game['type'],c,label(c),division(c,1),side['division'],','.join(ids),len(rented),','.join(rented),','.join(unsure)])
            for group in ['Officiële clubduels']+(['Competitie'] if game['type']=='league' else []):
                for original in (['Alle clubs','Oorspronkelijk D4'] if d4 else ['Alle clubs']):
                    for yr in [y,0]:
                        st=counts[group,original,yr]
                        st['starts']+=5
                        st['rented']+=len(rented)
                        st['unknown']+=len(unsure)
write('basis','seizoen dag duel soort club naam divisie_start divisie_nu basis gehuurd huurders einddatum_onbekend',matches)

def share_starts(group,cohort,y):
    cnt=counts[group,cohort,y]
    a,b=cnt['rented'],cnt['starts']
    return f'{n(a)} / {n(b)} ({pct(a,b)})'
def basis(y):
    return [y or 'Samen',*[share_starts(k,g,y) for k in ('Competitie','Officiële clubduels') for g in ('Alle clubs','Oorspronkelijk D4')]]
sections.append(f"""## Huurlingen in de werkelijke basis

{table('S|Competitie, alle clubs|Competitie, oorspronkelijke D4|Alle officiële clubduels|Alle officiële duels, oorspronkelijke D4',[basis(y) for y in [*years,0]])}

De referentie uit 2.42A noemt 39,1% van de basisplaatsen en 45,5% bij de oorspronkelijke vierdeklassers. De definitie van alle opgenomen wedstrijdsoorten is daar niet volledig gespecificeerd. De reguliere competitieduels vormen hier een afzonderlijke telling, zoals in de gedocumenteerde tussenmeting 2.42B. De brede kolommen nemen ook onder meer beker, Europese wedstrijden, play-offs en wachtcompetitie mee. De oorspronkelijke D4 is de vaste groep uit S1, ook na een divisiewissel.

Per werkelijk opgestelde speler is de datum gekoppeld aan de huurovereenkomst bij die club. Het begin telt mee. Terugkeer, terughalen, terugsturen of koop beëindigt de huur vóór de eerstvolgende aftrap. Voor {counts['Officiële clubduels','Alle clubs',0]['unknown']} basisplaatsen ontbreekt een sluitende einddatum. Die staan apart in markt43-basis.csv en tellen niet mee als bevestigde huurplaats. Reglementaire uitslagen zonder aftrap leveren geen basisplaatsen op. In deze wereld zijn er bij {sum(bool(a['back']) for a in loanu)} van de {len(loanu)} gestarte huren vastgelegde eindgebeurtenissen, tegenover 6.316 afgelopen huren in de aangeleverde wereld 2.42A.""")
# Compare the actual immediately preceding wage, not a scout's estimate or
# an opening-day wage that may already have changed in the meantime.
domestic=[r for r in pay_review if not ext(r['t'])]
def pay_row(title,items):
    lower=sum(r['after']<r['before'] for r in items)
    return [title,n(len(items)),n(lower),pct(lower,len(items)),
        n(med((r['after']/r['before']-1)*100 for r in items),2),
        n(sum(r['full'] is not None and r['full']<r['before'] for r in items)),
        n(med(r['full']/r['reference'] for r in items if r['reference'] and r['full'] is not None),3)]
paygroups=[
    ('Acht landen',domestic),('Met externe werkgevers',pay_review),
    ('Tot 24 jaar',[r for r in domestic if r['age']<24]),
    ('24 t/m 29 jaar',[r for r in domestic if 24<=r['age']<30]),
    ('30 jaar en ouder',[r for r in domestic if r['age']>=30]),
    ('Rating gestegen',[r for r in domestic if (r['growth'] or 0)>0]),
    ('Rating gelijk',[r for r in domestic if r['growth']==0]),
    ('Rating gedaald',[r for r in domestic if (r['growth'] or 0)<0]),
    ('Hoogstens twee contractjaren',[r for r in domestic if r['years']<=2]),
    ('Drie of meer contractjaren',[r for r in domestic if r['years']>=3]),
    ('Met geldig concurrerend voorcontractbod',[r for r in domestic if r['opponent']]),
]
write('verlengingen','seizoen dag speler naam club naam_club leeftijd rating verandering_sinds_vorige_opening oud_weekloon nieuw_weekloon tekenpremie oud_contract nieuw_contract rol tegenbod_voorcontract loon_met_premie referentie',
      ([r['y'],r['d'],r['p'],people[r['p']][0],r['t'],label(r['t']),r['age'],r['rating'],r['growth'],
        amount(r['before']),amount(r['after']),amount(r['bonus']),r['old_term'],r['years'],r['role'],int(r['opponent']),amount(r['full']),amount(r['reference'])] for r in pay_review))
comparable=[r for r in domestic if r['same'] and r['opening']]
total_local=sum(r[4]=='Verlenging' and not ext(r[5]) for r in renewals)
sections.append(f"""## Wie levert bij verlenging vast loon in?

In 2.42A ging het om 4.033 van 7.198 vergelijkbare verlengingen ({pct(4033,7198)}). In deze reeks zijn bij {n(len(domestic))} van {n(total_local)} verlengingen bij speelbare clubs het direct voorafgaande en het nieuwe vaste weekloon aan dezelfde handtekening gekoppeld. De afzonderlijke telling met openingsloon bij dezelfde juridische werkgever geeft {n(sum(r['after']<r['opening'] for r in comparable))} verlagingen op {n(len(comparable))} ({pct(sum(r['after']<r['opening'] for r in comparable),len(comparable))}). De gepubliceerde diagnose van 2.42A gebruikte onder meer selectiemetingen. De historische personen en peilmomenten zijn hier niet per dossier te reconstrueren.

{table('Groep|Vergelijkbaar|Lager|Aandeel|Mediane mutatie (%)|Ook lager met tekengeld|Mediaan t.o.v. referentie',[pay_row(title,items) for title,items in paygroups])}

Na de tweede rij betreffen de groepen alleen speelbare clubs. De leeftijd geldt op de beslisdag. Ratinggroei vergelijkt twee opeenvolgende seizoensopeningen vóór het besluit. Wie op een van die momenten geen werkgever had, valt buiten deze drie groeirijen. De looptijd is inclusief het lopende seizoen. De laatste groep koppelt de verlenging aan de afwijzing van ten minste één geldig voorcontractvoorstel op dezelfde dag. Andere vormen van interesse kunnen in alle groepen voorkomen.

Tekengeld is gedeeld door de resterende betaalweken en bij het nieuwe loon opgeteld waar beide gegevens beschikbaar waren ({n(sum(r['full'] is not None for r in domestic))} gevallen). De laatste kolom vergelijkt die gecombineerde weekwaarde met het toenmalige loonanker voor de gemeten rating. Dat anker is geen persoonlijk minimum. Onzekere prestatiepremies, opties, klassestappen, vertrouwen en loyaliteit zijn niet afzonderlijk in euro's beschikbaar. De groepsverschillen beschrijven welke afspraken samengaan. Leeftijd, contractduur en onderhandelingsruimte hangen onderling samen. De cijfers bewijzen geen individuele beweegreden.""")
adjusted=[r for r in domestic if r['full'] is not None and r['reference']]
if adjusted:
    cheaper=[r for r in adjusted if r['after']<r['before']]
    under=[r for r in adjusted if r['full']<.8*r['reference']]
    old=sum(r['before']>r['reference'] for r in cheaper)
    sections.append(f"""Van de {n(len(cheaper))} verlagingen met bekend tekengeld en een vergelijkbaar loonanker lag het oude loon in {n(old)} gevallen al boven het toenmalige anker. Bij {n(sum(r['full']>=r['before'] for r in cheaper))} verlagingen compenseert het nieuwe tekengeld op zichzelf de daling van het vaste weekloon over de nieuwe looptijd. Een eventueel eerder ontvangen tekenbedrag blijft buiten die vergelijking. Bij {n(len(under))} van alle {n(len(adjusted))} bruikbare verlengingen blijft het nieuwe loon inclusief tekengeld onder 80% van het anker ({pct(len(under),len(adjusted))}). De grens van 80% is alleen een beschrijvend meetpunt.

Een daling van het vaste loon en een uitzonderlijk lage nieuwe beloning zijn verschillende uitkomsten. De verhouding tot het anker helpt om ze uiteen te houden. Dat anker komt uit dezelfde spelwereld. Zonder een onafhankelijke vergelijking voor dezelfde rol, looptijd, premies en alternatieven kan deze proef structurele onderbetaling niet uitsluiten.""")
    if end>1:
        sections.append(table('Seizoen in acht landen|Vergelijkbaar|Lager|Aandeel|Mediane mutatie (%)|Ook lager met tekengeld|Mediaan t.o.v. referentie',
                              [pay_row(y,[r for r in domestic if r['y']==y]) for y in years]))

def book_totals(label_,accounts):
    xs=[b for y,t,b in accounts if b]
    totals=[sum(x[k] for x in xs) for k in range(8)]
    income,projects,scouting,buys,fees,sales,pay,closing=totals
    opening_cash=sum(starts[y,t] for y,t,b in accounts if b and starts[y,t] is not None)
    return [label_,str(len(xs))+' / '+str(len(accounts)),money(opening_cash),money(income),money(projects),money(scouting),money(buys),
            money(fees),money(sales),pct(projects+scouting+buys+fees,income)]
book_table=[book_totals(f'S{yr}',[r for r in books if r[0]==yr]) for yr in years]
book_table.extend(book_totals(league(d),[r for r in books if division(r[1],r[0])==d]) for d in range(1,6))
regions=[]
for country in sorted({v[0] for v in clubs.values()}):
    ids=set(t for (y,t),b in clubs.items() if b[0]==country)
    ins=[a for a in all_tx if a['c'] in ids]
    outs=[a for a in all_tx if a['old'] in ids]
    regions.append([country,*measures(ins),sum(x['mode']=='koop' for x in outs),
                    sum(x['mode']=='huur' for x in outs),sum(ext(x['old']) for x in ins),sum(ext(x['c']) for x in outs)])
sections.append(f"""## Wat besteden clubs in verhouding tot hun middelen?

{table('Meetgroep|Boeken|Kas dag 0|Inkomsten|Project en training|Scout|Koop en huur|Tekengeld|Verkoop en verhuur|Uitgaven / inkomsten',book_table)}

De rijen per seizoen en de rijen per actuele divisie beschrijven dezelfde clubs op twee manieren. De kas is de som van de beschikbare saldi op de openingsmetingen, inclusief negatieve standen. Bij divisies is dat de optelsom van opeenvolgende openingssaldi, dus geen bedrag om in één keer uit te geven. De inkomsten omvatten rechten, verhuur van accommodaties, loondekking, plaatsings- en overgangsbedragen, prijzen, poortontvangsten, sponsoring, horeca, winkel en evenementen. Transferopbrengsten, externe kapitaalstortingen en leningen blijven apart. De noemer is bruto vóór reguliere kosten. De teller is de som van projecten en training, scoutingopdrachten, geregistreerde aankopen en huur plus tekengeld. Het gaat om boekingsbedragen na eventuele teruggave. Termijnen, depotmutaties, bonussen en latere loonsommen blijven erbuiten. Een hoog percentage kan met een eerdere kasreserve of verkoop samengaan. Het zegt op zichzelf niets beslissends over de betaalbaarheid.

{table('Land|Binnen|Koop|Huur|Vrij|Voorcontract|Verkocht|Verhuurd|Van extern|Naar extern',regions)}

Instroom omvat ook binnenlandse overstappen. Een directe overgang met een externe werkgever telt in de laatste twee kolommen, inclusief aansluitingen uit voorcontract. Een clubloze speler telt alleen in de vrije route, ook als hij eerder in een ander land werkte. Werkland en nationaliteit kunnen verschillen.""")
country_rows=Counter()
for x in all_tx:
    def region(t):
        return ('Extern · '+world['abroad'][t]) if ext(t) else 'Vrij' if t=='free' else clubs[x['y'],t][0]
    country_rows[x['y'],region(x['old']),region(x['c']),x['mode']]+=1
write('landen','seizoen van naar route aantal',([*k,country_rows[k]] for k in sorted(country_rows)))
# Show both directions of the external market, where ext-ext moves carry no
# cash to or from the eight playable countries.
def cross_row(y):
    flows=[v for key,v in foreign.items() if key[0]==y]
    incoming=[v for v in flows if v.get('club') and ext(v['from'])]
    outgoing=[v for v in flows if v.get('club') and ext(v['to'])]
    return [y,len(incoming),sum(bool(v['loan']) for v in incoming),money(sum(v['price'] for v in incoming)),len(outgoing),
        money(sum(v['price'] for v in outgoing)),sum(not v.get('club') for v in flows),money(sum(v['fee'] for v in flows))]
sections.append(f"""## Van een buitenlandse werkgever naar je club

{table('S|Van extern|Daarvan huur|Bruto naar extern|Verkocht aan extern|Bruto ontvangen|Tussen externe werkgevers|Netto acht landen',[cross_row(y) for y in years])}

Hier tellen alleen directe contractoverdrachten uit de internationale betalingsadministratie, inclusief huur. Het nettobedrag betreft de transfersom of huursom. Tekengeld gaat aan de speler, ook bij een overstap tussen twee externe werkgevers. Een voorcontract en een overstap van een vrije speler hebben geen overdrachtsprijs tussen werkgevers.

In de basisversie 2.42AE bestond de externe arbeidsmarkt al. Een werkgever buiten de acht landen heeft een eigen registratie, selectie, begroting en contracten. Spelers kunnen daar instromen via de bestaande generatie of opleiding en ook uit een van de gespeelde landen komen. De werkgever is de wederpartij. Het nationale elftal beoordeelt de oproep afzonderlijk. Versie 2.43 gebruikt dezelfde registraties. De nieuwe beoordeling van planning en budget levert op zichzelf geen nieuwe spelers op.

1. Open **Transfers → Markt → Internationaal**. Tik op **Filters → Werkland**, kies het land van de werkgever en tik op **Toon spelers**. Je kunt in **Speler of club** een naam invoeren en **Zoek** kiezen. Gebruik **Vrij** voor spelers zonder werkgever.
2. Open de spelerskaart. Je ziet de geschatte kwaliteiten, de informatiegraad, opleiding, werkgever, indicatie van het niveau, contractduur en interlands. Kies desgewenst **Volgen**, **Scout sturen** of **Vergelijken**. De club kent haar eigen middelen. De zaakwaarnemer kent de belangen van de speler. Interne loonondergrens en volledige rivaliserende pakketten staan niet op de kaart.
3. Kies **Kopen** en vul de transfersom, het weekloon, het tekengeld, de looptijd en de selectierol in. Bij **Huren** vul je de huursom en je loonaandeel in. Tik op **Bod uitbrengen** en volg de reactie. Bij een al lopend bod kun je **Bod wijzigen** gebruiken. Bij een aflopend contract kan **Bij afloop onder voorbehoud** beschikbaar zijn. Die belangstelling wacht op vrijgave. Een al getekend voorcontract bindt de partijen eerder.
4. Met een eigen club en een andere werkgever kies je eerst de juiste club via **Eigendom → Mijn club**. De aangestelde trainer kan de marktbevoegdheid van de eigenaar niet overnemen. Beide kantoren bewaren eigen rapporten en voorstellen.""")
cases_in=[a for a in paid if ext(a['old']) and not ext(a['c'])]
cases_out=[a for a in paid if ext(a['c']) and not ext(a['old'])]
for candidates,title in [(cases_in,'Een aankoop'),(cases_out,'Een verkoop')]:
    if not candidates: continue
    a=max(candidates,key=lambda x:(people[x['p']][2]>0,people[x['p']][2],x['price']))
    y,d,p,c,t=a['y'],a['d'],a['p'],a['c'],a['old']
    name,nat,caps,first,*_=people[p]
    bids=[b for b in international if (b['year'],b['player'],b['from'],b['club'])==(y,p,t,c) and b['day']<=d]
    attempts=('De koper diende dat seizoen voor deze speler één voorstel in.' if len(bids)==1 else f'De koper diende dat seizoen voor deze speler {len(bids)} voorstellen bij deze werkgever in.')
    call=f"De eerste vastgelegde interland was in S{first[0]} op dag {first[1]}." if first else "Er is geen eerste interland met datum vastgelegd."
    sections.append(f"**{title} uit de gewone carrière.** {name} ({nat}) verhuisde op dag {d} van S{y} van {label(t)} naar {label(c)}. {attempts} De verkoper ontving bruto {money(a['price'])}. De overeenkomst vermeldt {money(a['bonus'])} tekengeld en {money(a['weekly'])} per week. Op het einde van de meting staan {caps} interlands op zijn naam. {call}")
write('internationaal','seizoen dag speler naam werkgever koper koop_huur bedrag weekloon tekengeld bij_afloop weigering tegenbod dag_besluit',
      ([r['year'],r['day'],r['player'],people[r['player']][0],label(r['from']),label(r['club']),'huur' if r.get('loan') else 'koop',amount(r.get('fee')),amount(r.get('weekly')),amount(r.get('sign')),int(bool(r.get('expiry'))),r.get('refused'),amount(r.get('counter')),r.get('due')] for r in international))
# Controlled example, never alter or load the main career in the test.
test=json.loads(subprocess.check_output(['node','tools/marktproef43.mjs']))
assert test['id']=='p5bjffl-0'
trials=[]
for r in test['desks']:
    b=r['bid']
    trials.append([r['club'],league(r['division']),money(r['cash']),str(r['report'])+'%',money(b['fee']),money(b['weekly']),r['answer']['reason'] or 'Akkoord op dag '+str(r['answer']['due'])])
q=test['paid']
f=test['free']
sections.append(f"""### Afzonderlijke proef met dezelfde international

{test['name']} is in deze proef {test['age']} jaar en heeft nog één contractjaar bij de werkgever in Brazilië. De proef uit tools/marktproef43.mjs wisselt per club alleen de besturing. Bij dezelfde informatie krijgen mens en AI dezelfde zoekuitkomst, rapportgraad, indicatie en reactie. De bedragen hieronder zijn de doorgerekende voorstellen. Bij een sportieve weigering kan de beslissing vallen voordat betaalbaarheid doorslaggevend wordt.

{table('Club|Niveau|Kas|Rapport|Transfersom|Weekloon|Reactie bij beide rollen',trials)}

PSV krijgt bij een te lage transfersom een tegenvraag. Bij aanvaarding van het volledige pakket op dag 2 daalt de kas van {money(q['before'][0])} naar {money(q['after'][0])}. De Braziliaanse werkgever ontvangt {money(q['bid']['fee'])} en de speler {money(q['bid']['sign'])} tekengeld. De proef herlaadt de wereld tijdens de oproep voor Brazilië en verwerkt de overdracht tweemaal. Er is één speler en één betaling. Op dag 4 koopt de eerdere werkgever hem in een afzonderlijk overeengekomen transactie terug voor dezelfde prijs met {money(q['flows'][1]['signing'])} tekengeld en {money(q['flows'][1]['weekly'])} weekloon. Daarna staan de twee kassen op {money(q['returned'][0])} en {money(q['returned'][1])}. Hij blijft in de Braziliaanse selectie.

In een tweede kopie wordt dezelfde speler vooraf vrijgemaakt. Hij tekent bij PSV voor {money(f['weekly'])} per week en {money(f['fee'])} tekengeld. De eerdere werkgever ontvangt niets. Dit is een gecontroleerde vergelijking van registraties en boekingen. De gewone carrière is voor geen van deze proeven aangepast.

## Bestanden en beperkingen

De CSV-bestanden met voorvoegsel markt43 bevatten transacties, vrijgaven, afspraken, verlengingen, gelijktijdige bieders, internationale benaderingen, landenstromen, clubboeken en werkelijke basisplaatsen. Een lege cel geeft een ontbrekende of niet toepasselijke waarneming aan. De aandelen in de huurtabel zijn fracties van één in de CSV. Een bedrag is in euro's. De proeven meten handelingen en gevolgen, zonder alle toekomstige alternatieven, belangen, beleidsvoorkeuren of toevallige uitkomsten vast te leggen.""")
(out/'markt43.md').write_text('\n\n'.join(sections)+'\n',encoding='utf-8')
print(f'S1–S{end}, {len(tx)} registraties met aansluitingen op de volgende opening, {len(spells)} perioden vrij, {len(domestic)} vergelijkbare verlengingen in de acht landen, {len(matches)*5} officiële basisplaatsen.')
