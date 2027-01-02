"""Reconcile professional registrations and cross-border routes on full audit years.
Usage: python3 tools/grensloop49.py SIM SPELERS44 OUTPUT
"""
from collections import Counter,defaultdict
from pathlib import Path
import gzip,json,csv,sys
sim,table,out=map(Path,sys.argv[1:4])
out.mkdir(parents=True,exist_ok=True)
def read(name):
    with (table/f'spelers44-{name}.csv').open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))
def save(name,header,rows):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        csvfile=csv.writer(f,delimiter=';',lineterminator='\n')
        csvfile.writerow(header.split('|'))
        csvfile.writerows(rows)
def opening(year):
    with gzip.open(sim/f'season-{year}-opening.json.gz') as f:
        o=json.load(f)
    assert o['year']==year and o['day']==0
    data={}
    def add(p,employer):
        assert p['id'] not in data,(p['id'],employer)
        data[p['id']]=(employer,p)
    for k,t in o['clubs'].items():
        for p in t['roster']:add(p,k)
    for p in o['external42']:
        if not p.get('young42'):add(p,p['club'])
    for p in o['freeRegistration42']:add(p,'vrij')
    return data,o['build'],o['seed']
def ext(k):return (k or '').startswith('ext')
def border(x,y):return ext(x)!=ext(y) and 'vrij' not in (x,y)
def eur(v):return round(v*1000)
def direction(o):return 'naar buiten' if ext(o) else 'naar acht'
def line(items):return ', '.join(sorted(items))
people=read('opleiding')
outsiders={r['speler']:r for r in people if ext(r['opleider'])}
moves=read('grensverkeer')
stops={(int(r['jaar']),r['speler']):r['soort'] for r in read('uitstroom')}
# sign17 wordt ook uitgevoerd bij de ingang van een voorcontract op dag 0.
# Dat is dezelfde verbintenis, ook wanneer de speler kort als vrij is gemarkeerd.
def payment(f):
    return tuple(eur(float(f[k].replace(',','.'))) for k in ('premie k€','weekloon k€'))
free={}
summer={}
for f in read('vrij-extern'):
    key=int(f['jaar']),int(f['dag']),f['speler']
    assert key not in free and key not in summer,('twee inschrijvingen',key)
    assert f['voorcontract'] in ('true','false')
    if f['voorcontract']=='true':
        assert key[1]==0,key
        summer[key]=f
    else:free[key]=f
confirmed=set()

bids=defaultdict(set); interest=defaultdict(set); contacts=defaultdict(set)
transfers=[];duration=len(read('wereld'))-1
start,build,seed=opening(1)
openings=[{p:t for p,(t,_) in start.items()}]
print('Wereld',seed,build,'seizoenen',duration)
for y in range(1,duration+1):
    end,b,s=opening(y+1)
    assert (b,s)==(build,seed)
    openings.append({p:t for p,(t,_) in end.items()})
    results=Counter()
    def add(k,p,day,src,dst,fee,wage,actual):
        state,data=end.get(p,(stops.get((y,p),'onbekend'),{}))
        assert state!='onbekend',(y,p,k)
        name=data.get('name') or start.get(p,('',{}))[1].get('name')
        if not name:name=next((r['naam'] for r in people if r['speler']==p),None)
        at=start.get(p,('opleiding',{}))[0]
        if src==dst or not ext(src) and not ext(dst):return
        route=direction(dst) if border(src,dst) else 'extern onderling'
        if not src:route='zonder vorige werkgever'
        results[(k,route)]+=1
        transfers.append([y,day,p,name,at,k,route,src,dst,fee,wage,actual,state])
    for m in moves:
        if int(m['jaar'])!=y:continue
        add('huur' if m['huur']=='true' else 'overgang',m['speler'],m['dag'],m['van'],m['naar'],m['prijs euro'],m['loon euro'],'ingeschreven')
    for (year,day,p),f in free.items():
        if year==y:
            add('vrij',p,day,f['vorige werkgever'],f['werkgever'],*payment(f),'getekend')
    # Aan het einde van een dag kan een zojuist getekend aanbod
    # uit de wachtlijst zijn. Tel ook de werkelijke inschrijfmomenten.
    with gzip.open(sim/f'spelers44-{y}.jsonl.gz') as f:
        for raw in f:
            if not any(k in raw for k in (b'"bod"',b'"belang"',b'"agent"')):continue
            sy,day,key,p,club,*details=json.loads(raw)
            if p not in outsiders:continue
            if key=='bod' and not details[4]:bids[p].add(club)
            if key=='belang' and details[0]>0:interest[p].add(club)
            if key=='agent':contacts[p].add((sy,day))
    with gzip.open(sim/f'season-{y}-events.jsonl.gz') as f:
        for raw in f:
            if b'"academy-offers"' not in raw and b'"pre-decision"' not in raw and b'"free-resolution"' not in raw:continue
            r=json.loads(raw);p=r['player'];k=r['event']
            if k=='academy-offers' and p in outsiders:
                bids[p].update(o[0] for o in r['offers'])
            if k=='pre-decision' and r.get('winner'):
                dst=r['winner'];src=r['club']
                if not ext(src) and not ext(dst):continue
                o=next(x for x in r['offers'] if x[0]==dst)
                key=y+1,0,p
                signed=summer.pop(key,None)
                if signed:
                    assert (src,dst)==(signed['vorige werkgever'],signed['werkgever']),key
                    assert (eur(o[4]),eur(o[1]))==payment(signed),key
                    assert end[p][0]==dst,key
                    status='ingegaan'
                else:
                    # In het register van de volgende opening moet dan ook een
                    # reden staan waarom de toezegging niet is uitgevoerd.
                    assert stops.get((y,p))=='pensioen',('inschrijving ontbreekt',key)
                    status='vervallen bij pensioen'
                add('voorcontract',p,r['day'],src,dst,eur(o[4]),eur(o[1]),status)
            if k=='free-resolution' and r.get('winner'):
                key=y,r['day'],p
                signed=free.get(key)
                if not signed:
                    previous=start.get(p,('',{}))[1].get('previous') or {}
                    assert not ext(r['winner']) and not ext(previous.get('club')),('handtekening ontbreekt',key)
                    continue
                assert key not in confirmed and signed['werkgever']==r['winner'],key
                o=next(x for x in r['offers'] if x[0]==r['winner'])
                assert (eur(o[4]),eur(o[1]))==payment(signed),key
                confirmed.add(key)
    print(y,len(start),len(end),dict(results))
    start=end
assert not summer,('afspraak ontbreekt',list(summer)[:5])
print('Vrije ondertekeningen ook bevestigd via besluit',len(confirmed))
save('over-de-grens','jaar|dag|speler|naam|status start|route|richting|vertrek|aankomst|prijs of premie euro|weekloon of bijdrage euro|moment|volgende opening',transfers)
# Follow the same ID across every available opening, not just the first one.
paths=[]
for p in sorted({r[2] for r in transfers}):
    states=[]
    terminal=None
    for i,roster in enumerate(openings):
        if stops.get((i,p)):
            assert not terminal,p
            terminal=stops[i,p]
        if terminal:assert p not in roster,p
        states.append(terminal or roster.get(p,'nog geen profregistratie'))
    paths.append([p,*states])
save('vervolg','speler|'+'|'.join(f'opening {y}' for y in range(1,len(openings)+1)),paths)
save('buitenschool','id|naam|paspoort|opleider|lichting|dagen met zaakwaarnemer|positieve beoordelingen per club|waargenomen bieders|eerste contract|jaar|slot',[
    [p,d['naam'],d['land'],d['opleider'],d['lichting'],len(contacts[p]),line(interest[p]),line(bids[p]),d['eerste club'],d['contractjaar'],d['eindstatus']] for p,d in outsiders.items()])
print('Aantal verschillende bieders in de bewaarde jeugdvoorstellen',Counter(len(bids[p]) for p in outsiders))
print('Loopbaan',Counter(d['eindstatus'] for d in outsiders.values()).most_common(10))
