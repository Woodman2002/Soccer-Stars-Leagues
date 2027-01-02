"""Vergelijk oude jaarovergangen zonder een seizoen opnieuw te spelen."""
import csv
import gzip
import json
import math
import sys
from collections import Counter,defaultdict
from pathlib import Path
from statistics import mean,median
from topgeneraties257 import VERSIONS,require

DOC=Path(__file__).resolve().parents[1]/'docs/meting-3.0/duur327'
REFUSED='hogere licentie geweigerd'
FIELDS='rechten stand sponsor stadion competitie_netto gewoon zonder_stand premie_eu spelersloon overig saldo saldo_met_europa verkoopnetto investeringen kasmutatie te_laat failliet'.split()
OUT=DOC/'gebeurtenissen'

def read(path):
    with gzip.open(path,'rt',encoding='utf-8-sig',newline='') as f:
        rows=list(csv.DictReader(f,delimiter=';'))
    result={(int(x['jaar']),x['id']):x for x in rows}
    require(len(rows)==len(result)==2720)
    return result

def write(name,rows):
    raw=[{k:round(v,5) if isinstance(v,float) else v for k,v in x.items()} for x in rows]
    path=OUT/name
    if name.endswith('.gz'):
        import io
        f=io.StringIO()
    else:f=path.open('w',encoding='utf-8',newline='')
    writer=csv.DictWriter(f,fieldnames=list(raw[0]),delimiter=';',lineterminator='\n')
    writer.writeheader();writer.writerows(raw)
    if name.endswith('.gz'):path.write_bytes(gzip.compress(f.getvalue().encode(),mtime=0))
    f.close()

def load(root,v):
    folder,years,stamp=VERSIONS[v]
    base=root/folder/'dist/sim-23901-20'
    docs=DOC/('routes'+v)
    money,clubs,field=[read(docs/(f+'.csv.gz')) for f in ('geld','clubjaren','veld')]
    require(money.keys()==clubs.keys()==field.keys())
    panel={}; forfeits=[]
    for y in range(1,years+1):
        def data(name):
            with gzip.open(base/(name+'.json.gz')) as f:x=json.load(f)
            require((x['year'],x['build'])==(y,stamp))
            return x
        cash=data(f'season-{y}-cash')
        opening=data(f'season-{y}-opening')
        require(not cash['issues'] and cash['seed']==opening['seed']==23901 and cash['checked']==272)
        stats=defaultdict(Counter);entries=defaultdict(list);home=defaultdict(list)
        games=data(f'duels-{y}')['results']
        require(len(games)==len({e['id'] for e in games}))
        for t in games:
            if t['type']=='intl':continue
            kind=t['type']
            if kind in ('league','euro') and not t.get('forfeit'):
                require('gate' in t or t['sales']['net']==0,t['id'])
            for side,c in enumerate([t['h'],t['a']]):
                stat=stats[c]
                if kind in ('league','wait'):stat['schema']+=1
                if t.get('forfeit'):
                    stat['verstek']+=1
                    continue
                stat['duels']+=1
                if kind=='league':
                    stat['competitie']+=1
                    stat['verlies']+=int(t['sc'][side]<t['sc'][1-side])
                    if side==0:home[c].append(round((t.get('gate') or 0)*1000))
                if kind=='euro':
                    entries[c].append((t['day'],int(t['code'])))
                    stat['toernooi']+=1; stat['premie']+=round(t['prizes'][side]*1000)
                    if side==0:stat['euro_loket']+=round((t.get('gate') or 0)*1000)
            if t.get('forfeit'):
                require(t['type']=='league' and not t.get('gate') and not t.get('stats'),t['id'])
                absent=t['forfeit']['absent'].index(True)
                forfeits.append(dict(proef=v,jaar=y,dag=t['day'],duel=t['id'],thuis=t['h'],uit=t['a'],
                     afwezig=[t['h'],t['a']][absent],reden=t['forfeit']['reason']))
        require(len(entries)==(32 if y>1 else 0))
        for case in forfeits:
            if case['jaar']!=y:continue
            other=home[case['thuis']]
            case.update(thuisclub=money[y,case['thuis']]['club'],uitclub=money[y,case['uit']]['club'],
                        gespeeld_thuis=len(other),gemiddeld_loket=mean(other) if other else None)
        for c,b in cash['clubs'].items():
            key=y,c
            r,t,ff=money[key],clubs[key],field[key]
            l=b['ledger']; g=stats[c]; a=opening['clubs'][c]
            def eur(keys):
                return sum(round((l.get(k) or 0)*1000) for k in keys.split())
            net=eur('gate merch9 goods9 catering37 event9')
            inc=eur('income merit sponsor20')+net
            cost=eur('operating maintenance')-eur('repairs37 licence9 coach21 staff20 bonus clubEvents serviceExit44')
            salary=eur('playerCost11')
            d=int(t['gespeeld'])
            require(inc-salary-cost==int(r['gewone_opbouw']) and salary==int(r['spelersloon']))
            require(g['premie']==int(r['premie_eu']) and eur('rights')==int(r['rechten']))
            require((g['duels'],g['competitie'],g['verlies'])==tuple(int(ff[k]) for k in ['alle','gespeeld','verlies']))
            require((not d)==(r['klasse']=='geen')==(g['duels']==0))
            require(d or (len(a['roster'])<5 and net==eur('rights')==eur('sponsor20')==eur('merit')==0))
            require(int(r['start'])==a['division'] and int(r['kas_open'])==eur('opening'))
            require(int(t['failliet'])==int(r['besluit']=='failliet'))
            panel[key]=dict(proef=v,jaar=y,id=c,club=r['club'],land=r['land'],klasse=d,
                init=int(r['start']),sport=int(t['sportief'] or 0),plaats=int(t['plaats'] or 0),
                rating=a['quality'],breedte=len(a['roster']),kas_open=int(r['kas_open']),
                jaarloon=int(r['lonen_jaar']),open_loon=round(a['arrears']*1000),kas_dag0=round(a['cash']*1000),
                kas_slot=int(r['kas_slot']),verplicht=int(r['verplichtingen']),
                toestand=r['toestand'],besluit=r['besluit'],schema=g['schema'],verstek=g['verstek'],
                duels=g['duels'],verlies=g['verlies'],europa=min(entries[c])[1]+1 if entries[c] else 0,
                eu_duels=g['toernooi'],euro_loket=g['euro_loket'],steun=eur('transition'),
                rechten=eur('rights'),stand=eur('merit'),sponsor=eur('sponsor20'),stadion=net,competitie_netto=eur('leagueNet41'),
                gewoon=inc,zonder_stand=inc-eur('merit'),premie_eu=g['premie'],spelersloon=salary,
                overig=cost,saldo=inc-salary-cost,saldo_met_europa=inc-salary-cost+g['premie'],
                verkoopnetto=int(r['verkoopkas'])-int(r['aankoopkas']),investeringen=int(r['investering']),
                kasmutatie=eur('closing')-eur('opening'),te_laat=int(r['te_laat']),failliet=int(t['failliet']))
    require(len(panel)==2720)
    return panel,forfeits

# Elke waarneming gebruikt twee volledige boeken. Een lag vereist dezelfde
# klasse in het jaar daarvoor en geen boedel tussen die twee oude boeken.
def eligible(case):
    a,b=case
    return a['klasse'] and not a['failliet']

def classify(tag,pair):
    a,b=pair; d,e=a['klasse'],b['klasse']
    if not eligible(pair):return
    if tag=='weigering':
        return int(a['besluit']==REFUSED)
    if tag=='geen_duels':
        return int(e==0)
    if not e:return
    if tag in ('promotie','degradatie'):
        if (d==1 and tag=='promotie') or (d==5 and tag=='degradatie'):return
        if d==e:return 0
        if (d>e)==(tag=='promotie'):return 1
        return
    if d!=e:return
    if tag=='europa_in':
        if not a['europa']:return int(bool(b['europa']))
    if tag=='europa_uit':
        if a['europa']:return int(not b['europa'])
    if a['europa'] or b['europa'] or a['verstek'] or b['verstek']:return
    if tag=='korter' and d==4 and a['schema']==14:
        return int(b['schema']<14)
    if tag=='alleen' and d==5 and a['schema']==2 and b['schema']<=2:
        return int(b['schema']==0)
    if tag=='nederlagen' and d<=4 and a['schema']==b['schema']==14:
        n=b['verlies']-a['verlies']
        if n>=2:return 1
        if n==0:return 0

def matchcost(tag,mode,pair,control):
    a,b=pair;c,d=control
    if a['jaar']!=c['jaar'] or a['klasse']!=c['klasse']:return
    rare=tag in ('weigering','geen_duels')
    if mode!='landen' and a['land']!=c['land']:return
    if tag in ('promotie','degradatie'):
        if any(x['europa'] for x in (a,b,c,d)):return
        if a['sport']!=b['klasse'] or c['sport']!=d['klasse']:return
    if tag=='nederlagen' and abs(a['verlies']-c['verlies'])>1:return
    if tag=='europa_uit' and a['europa']!=c['europa']:return
    if mode=='buren' and abs(a['plaats']-c['plaats'])>2:return
    if rare and a['te_laat']!=c['te_laat']:return
    if tag=='geen_duels' and b['init']!=d['init']:return
    if mode=='risico':
        if tag=='weigering' and a['sport']!=c['sport']:return
        if tag=='geen_duels' and ((b['breedte']<5)!=(d['breedte']<5) or abs(b['breedte']-d['breedte'])>1):return
    if mode=='schuld':
        if abs(b['breedte']-d['breedte'])>1 or d['breedte']>=5:return
        if (b['open_loon']>0)!=(d['open_loon']>0) or (b['kas_dag0']<=0)!=(d['kas_dag0']<=0):return
    if a['rating'] is None or c['rating'] is None:return
    if min(a['jaarloon'],c['jaarloon'],a['zonder_stand'],c['zonder_stand'])<=0:return
    gap=abs(a['rating']-c['rating'])
    salary=abs(math.log(a['jaarloon']/c['jaarloon']))
    revenue=abs(math.log(a['zonder_stand']/c['zonder_stand']))
    reserve=abs(a['kas_dag0']/a['zonder_stand']-c['kas_dag0']/c['zonder_stand'])
    # Geen vloer op de uitkomst. Grenzen hieronder gelden uitsluitend voor
    # de overeenkomst van de twee historische uitgangssituaties.
    scale=.65 if mode=='strikt' else 1
    if gap>5*scale or salary>math.log(2)*scale or revenue>math.log(1.6)*scale or reserve>1.5*scale:return
    return (gap/5)**2+(salary/math.log(2))**2+(revenue/math.log(1.6))**2+(reserve/1.5)**2

def match(panel,tag,mode,treated,controls):
    edges=[]
    for pair in treated:
        for comparison in controls[pair[0]['jaar'],pair[0]['klasse']]:
            cost=matchcost(tag,mode,pair,comparison)
            if cost is not None:
                edges.append((cost,pair[0]['jaar'],pair[0]['id'],comparison[0]['id']))
    used=set();other=set();pairs=[]
    for cost,y,k,c in sorted(edges):
        if (y,k) in used or (mode=='uniek' and (y,c) in other):continue
        used.add((y,k));other.add((y,c))
        a,b,u,v=(panel[key] for key in [(y,k),(y+1,k),(y,c),(y+1,c)])
        record=dict(proef=a['proef'],gebeurtenis=tag,wijze=mode,jaar=y,club=k,ander=c,afstand=cost,
                    land=a['land'],oud=a['klasse'],nieuw=b['klasse'],europa=b['europa'])
        pairs.append((record,a,b,u,v))
    return pairs

def summarise(panel,tag,mode,v,events,matched,group='alle'):
    meta=dict(proef=v,gebeurtenis=tag,wijze=mode,groep=group,gevallen=len(events),paren=len(matched),
              clubs=len({a['id'] for _,a,b,c,d in matched}),
              referenties=len({(c['jaar'],c['id']) for _,a,b,c,d in matched}))
    if not matched:return [],meta
    def average(fn):
        return mean(fn(a,b,c,d) for _,a,b,c,d in matched)
    meta.update(landen=len({a['land'] for _,a,b,c,d in matched}),
        sterkteverschil=average(lambda a,b,c,d:abs(a['rating']-c['rating'])),
        loonverschil_pct=average(lambda a,b,c,d:100*abs(a['jaarloon']/c['jaarloon']-1)),
        omzetverschil_pct=average(lambda a,b,c,d:100*abs(a['zonder_stand']/c['zonder_stand']-1)),
        kasverschil=average(lambda a,b,c,d:abs(a['kas_dag0']/a['zonder_stand']-c['kas_dag0']/c['zonder_stand'])),
        afstand_plaats=average(lambda a,b,c,d:abs(a['plaats']-c['plaats'])),
        zonder_duels=average(lambda a,b,c,d:int(b['klasse']==0)),
        verval=average(lambda a,b,c,d:(b['verlies']-a['verlies'])-(d['verlies']-c['verlies'])),
        schema=average(lambda a,b,c,d:(b['schema']-a['schema'])-(d['schema']-c['schema'])),
        overgang=average(lambda a,b,c,d:a['steun']-c['steun']))
    pre=[]
    for _,a,b,c,d in matched:
        if a['jaar']<2:continue
        old,other=panel[a['jaar']-1,a['id']],panel[c['jaar']-1,c['id']]
        if old['klasse']==other['klasse']==a['klasse'] and not (old['failliet'] or other['failliet']):
            pre.append((old,a,b,other,c,d))
    outcomes=[]
    for f in FIELDS:
        direct=[b[f]-d[f] for _,a,b,c,d in matched]
        baseline=[a[f]-c[f] for _,a,b,c,d in matched]
        delta=[x-y for x,y in zip(direct,baseline)]
        require(abs(mean(delta)-mean(direct)+mean(baseline))<.00001)
        prior=[(a[f]-z[f])-(c[f]-p[f]) for z,a,b,p,c,d in pre]
        after=[(b[f]-a[f])-(d[f]-c[f]) for z,a,b,p,c,d in pre]
        outcomes.append(dict(**{key:meta[key] for key in ('proef','gebeurtenis','wijze','groep','gevallen','paren')},
            post=f,voor=average(lambda a,b,c,d:a[f]),na=average(lambda a,b,c,d:b[f]),
            referentie_voor=average(lambda a,b,c,d:c[f]),referentie_na=average(lambda a,b,c,d:d[f]),
            verschil_voor=mean(baseline),verschil_na=mean(direct),verandering=mean(delta),mediaan=median(delta),
            positief=sum(z>0 for z in delta),negatief=sum(z<0 for z in delta),
            eerdere_paren=len(pre),trend_voor=mean(prior) if prior else None,zelfde_paren=mean(after) if after else None))
    return outcomes,meta

def main(root):
    OUT.mkdir(exist_ok=True,parents=True)
    records=[];res=[];cases=[];raw=[];counts=[];panelrows=[];forfeits=[]
    for v in ('121','257'):
        panel,miss=load(root,v)
        panelrows.extend(panel.values());forfeits.extend(miss)
        observations=[]
        for (y,c),a in panel.items():
            b=panel.get((y+1,c))
            pair=(a,b)
            if b:observations.append(pair)
            if a['besluit']==REFUSED or not a['klasse'] or (b and not b['klasse']):
                cases.append(dict(proef=v,jaar=y,id=c,club=a['club'],klasse=a['klasse'],recht=a['sport'],
                    uitspraak=a['besluit'],te_laat=a['te_laat'],kas_slot=a['kas_slot'],verplicht=a['verplicht'],
                    voor=a['gewoon'],loon=a['spelersloon'],saldo=a['saldo'],
                    **{k+'_na':b[k] if b else None for k in ('init','klasse','kas_dag0','open_loon','breedte','duels','toestand','besluit','rechten','stadion',
                            'gewoon','spelersloon','saldo','failliet')}))
        for tag in ('promotie','degradatie','europa_in','europa_uit','weigering','geen_duels','korter','alleen','nederlagen'):
            events=[e for e in observations if classify(tag,e)==1]
            controls=defaultdict(list)
            for pair in observations:
                if classify(tag,pair)==0:
                    a,b=pair;controls[a['jaar'],a['klasse']].append(pair)
            for label,subset in [('gebeurtenis',events),('kandidaten',[e for ls in controls.values() for e in ls])]:
                raw.append(dict(proef=v,gebeurtenis=tag,groep=label,gevallen=len(subset),clubs=len({a['id'] for a,b in subset}),
                    **{f+'_'+p:mean(row[i][f] for row in subset) for f in ('gewoon','premie_eu','spelersloon','saldo','te_laat','failliet','kasmutatie')
                       for i,p in enumerate(('voor','na'))}))
            modes=['land','strikt','uniek','buren']
            if tag in ('weigering','geen_duels','korter','alleen'):modes=['land','landen']
            if tag in ('weigering','geen_duels'):modes.append('risico')
            if tag=='geen_duels':modes.append('schuld')
            for mode in modes:
                matchset=match(panel,tag,mode,events,controls)
                records.extend(e[0] for e in matchset)
                def keep(group,test):
                    values,meta=summarise(panel,tag,mode,v,[e for e in events if test(*e)],
                              [e for e in matchset if test(e[1],e[2])],group)
                    counts.append(meta);res.extend(values)
                keep('alle',lambda a,b:True)
                if mode!='land':continue
                if tag in ('promotie','degradatie'):
                    for old in sorted({a['klasse'] for a,b in events}):
                        keep(f'uit_{old}',lambda a,b:a['klasse']==old)
                if tag=='europa_in':
                    for code in (1,2,3):keep(f'begin_{code}',lambda a,b:b['europa']==code)
                    keep('na_opstart',lambda a,b:a['jaar']>1)
        print(v,len(panel),len(records),len(res),len(cases),flush=True)
    for row in counts:
        for key in counts[0]:row.setdefault(key,None)
    for file,items in [('boek.csv.gz',panelrows),('paren.csv.gz',records),('waarnemingen.csv',raw),
                       ('dekking.csv',counts),('verschillen.csv.gz',res),('uitval.csv',cases),('verstek.csv',forfeits)]:
        write(file,items)

if __name__=='__main__':main(Path(sys.argv[1]))
