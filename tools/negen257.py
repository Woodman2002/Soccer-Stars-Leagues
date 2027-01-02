"""40-24. Negen bij de opening, de betaalsporen en de opvolging.

Alleen vertrouwde, door de waarnemer bewaarde archieven. Geen hersimulatie.
python3 -B tools/negen257.py ../scratch ../scratch/controle327/vrijgave2 docs/meting-3.0/duur257/negen
"""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean
import csv
import gzip
import json
import subprocess
import sys

from topgeneraties257 import VERSIONS, require

CASES={'121':{'c150'},'257':{'c37','c137','c46','c123'}}

# De bestuursnaam alleen is geen unieke sleutel. Controleer ook het
# aantreden en het aantal tussenliggende wisselingen in dezelfde club.
EXTRACT="""
const fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict');
const [file,build,season]=process.argv.slice(1);
const bytes=fs.readFileSync(file==='-'?0:file);
const data=require('node:v8').deserialize(file.endsWith('.gz')?z.gunzipSync(bytes):bytes),w=data.w;
assert.deepEqual([data.build,w.year,w.day,w.seed,w.perHalf],[build,+season,0,23901,20]);
assert(w.exact && w.unemployed20 && !w.owner21?.active && !w.coach);
const club=Object.fromEntries(Object.entries(w.teams).map(([k,t])=>{
 const b=t.board20;
 return [k,[b.name,b.year,b.day,b.reason,b.skill,b.negotiation,b.finance,t.boards20?.length||0]];
}));
const stopped=+season===11?Object.fromEntries(w.globe20.retired.map(row=>[row[0],JSON.parse(row[9]).end26])):{};
console.log(JSON.stringify([club,stopped]));
"""


def boards(src,build,y):
    p=src/('before-1-0.v8.gz' if y==1 else f'after-{y-1}.v8')
    args=['node','-e',EXTRACT]
    if p.exists():
        return json.loads(subprocess.check_output([*args,str(p),build,str(y)]))
    with subprocess.Popen(['zstd','-dc',str(p)+'.zst'],stdout=subprocess.PIPE) as stream:
        raw=subprocess.check_output([*args,'-',build,str(y)],stdin=stream.stdout)
    require(stream.returncode==0,p)
    return json.loads(raw)


def eur(x):
    return round(x*1000)


def data(path):
    with gzip.open(path) as f:return json.load(f)


def write(path,rows):
    opener=gzip.open if path.suffix=='.gz' else open
    with opener(path,'wt',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    print(path.name,len(rows),path.stat().st_size)


def roster(t):
    return {p['id']:p for p in sorted(t['roster'],key=lambda x:(-x['rating'],x['id']))}


def payments(path,y,ids):
    # Records when a monitored amount changes plus explicit checkpoints.
    groups=defaultdict(list)
    with gzip.open(path/f'continuity-{y}.jsonl.gz') as f:
        for line in f:
            a=json.loads(line)
            require(a[0]==y,y,a[:4])
            groups[a[3]].append(a[:15])
    require(groups.keys()==ids,y)
    forecast={}
    with gzip.open(path/f'herstel-{y}.jsonl.gz') as f:
        for line in f:
            if b'"event":"opening"' not in line[:100]:continue
            row=json.loads(line)
            require(row['year']==y and row['id'] not in forecast)
            forecast[row['id']]=next((q for q in row.get('years',[]) if q['year']==y),{})
    require(len(forecast)==272,y,len(forecast))
    result={}
    for k,events in groups.items():
        stages=Counter(e[2] for e in events)
        require(stages['opening']==stages['registration']==stages['before-close']==1,y,k,stages)
        budget=forecast[k]
        result[k]=dict(waarnemingen=len(events),laagste_kas=eur(min(e[4] for e in events)),
             kasraming=eur(budget['cash']) if 'cash' in budget else None,
             tegenvaller=eur(budget['downside']) if 'downside' in budget else None,
             loon_open=eur(max(e[5]+e[6] for e in events)),krediet=eur(max(e[7] for e in events)),
             toezicht=max(e[8] for e in events),ingreep=int(any(e[9] or e[14] for e in events)))
    return result


def lineup(d,v,matches,logs):
    summary=defaultdict(list)
    usage=defaultdict(list)
    require(not d['missing'] and d['perHalf']==20)
    for m in d['games']:
        if m['type']!='league':continue
        for side,t in enumerate(m['teams']):
            k=t['club']
            starters=[p['rating'] for p in t['entries'] if p['start']]
            require(len(starters)==5 and mean(starters)==t['starting'],k,m['day'])
            other=m['teams'][1-side]
            home,away=m['score'][side],m['score'][1-side]
            summary[k].append((t['registered'],t['starting'],other['starting'],home,away))
            if k in CASES[v]:
                logs[v,k].append((d['year'],m['day'],{p['id']:(int(p['start']),p['minutes']) for p in t['entries']}))
                matches.append(dict(proef=v,jaar=d['year'],dag=m['day'],club=k,naam=t['name'],
                    tegen=other['name'],thuis=int(side==0),geregistreerd=t['registered'],
                    trainer=t['coachName'],niveau=t['manager'],keuze=t['opening'],
                    basis=t['starting'],tegenbasis=other['starting'],voor=home,tegen_goals=away))
            for p in t['entries']:
                usage[k,p['id']].append((m['day'],int(p['start']),p['minutes']))
    return summary,usage


def read_run(v,root,route,logs):
    version,n,build=VERSIONS[v]
    src=root/version/'dist/sim-23901-20'
    h=json.loads((route/f'historie-{v}.json').read_text())
    require((h['build'],h['seed'],h['day'],h['year'],len(h['years']))==(build,23901,0,11,n))
    def read(y,tag):
        d=data(src/f'season-{y}-{tag}.json.gz')
        require((d['year'],d['build'],d['seed'])==(y,build,23901))
        return d
    with gzip.open(route/f'routes{v}/clubjaren.csv.gz','rt',encoding='utf-8-sig') as f:
        cross={(int(a['jaar']),a['id']):a for a in csv.DictReader(f,delimiter=';')}
    require(len(cross)==n*272)
    openings={y:read(y,'opening')['clubs'] for y in range(1,n+2)}
    ids=openings[1].keys()
    states={y:boards(src,build,y) for y in openings}
    board={y:states[y][0] for y in openings}
    retired=states[n+1][1]
    require(len(ids)==272 and all(board[y].keys()==openings[y].keys()==ids for y in openings))
    years=defaultdict(list);deals=[];places=[];matches=[];trace=[]
    destination={y:{p['id']:k for k,t in teams.items() for p in t['roster']} for y,teams in openings.items()}
    for y in range(1,n+1):
        history=h['years'][y-1]
        failed={e[0] for e in history['estates']}
        require(history['year']==y)
        game,usage=lineup(read(y,'lineups'),v,matches,logs)
        d=read(y,'players')
        cash=read(y,'cash')
        require(not cash['issues'] and cash['checked']==272)
        paid=payments(src,y,ids)
        market=defaultdict(list)
        for yr,day,p,name,s,t,price,kind,rating,*_ in d['market']:
            require(yr==y,yr,y)
            if t in ids:market[t].append((day,p,name,s,price,kind,rating))
            if s in CASES[v] or t in CASES[v]:
                trace.append(dict(proef=v,jaar=y,dag=day,id=p,naam=name,van=s,naar=t,bedrag=eur(price),
                     route=kind,niveau=rating,volgende_club=destination[y+1].get(p)))
        for k in ids:
            t=openings[y][k];u=openings[y+1][k]
            a,b=roster(t),roster(u)
            require(not any(p.get('owner') for p in a.values()))
            x=list(a)[:5];z=list(b)[:5]
            same=set(x)&set(z)
            played=history['clubs'].get(k,{})
            rank=played.get('p')
            div=played.get('d') if rank else 0
            nextd=0
            if y<n:
                nxt=h['years'][y]['clubs'].get(k,{})
                if nxt.get('p'):nextd=nxt['d']
            c=cross[y,k]
            require((div,int(k in failed),len(a))==(int(c['gespeeld']),int(c['failliet']),int(c['ploeg'])))
            diff=kept=turn=None
            if len(x)==len(z)==5:
                kept=sum(b[p]['rating']-a[p]['rating'] for p in same)/5
                turn=(sum(b[p]['rating'] for p in set(z)-same)-sum(a[p]['rating'] for p in set(x)-same))/5
                diff=round(u['quality']-t['quality'],1)
                require(round(kept+turn,1)==diff and (kept,turn)==(float(c['ontwikkeling']),float(c['wisseling'])))
            e=cash['clubs'][k];g=e['ledger'];p=paid[k];bal=g['balance9']
            require(g['year']==y)
            incoming=[]
            for day,idx,name,s,price,kind,rating in sorted(market[k]):
                # Dezelfde persoon kan zelfs voor de eerste speeldag
                # vertrekken en terugkeren. Tel zijn gebruik maar één keer.
                new=min((m[0] for m in market[k] if m[1]==idx and m[0]>day),default=173)
                visits=[m for m in usage[k,idx] if day<=m[0]<new]
                arrived=idx in z and new==173
                starts=sum(m[1] for m in visits)
                row=dict(proef=v,jaar=y,club=k,dag=day,speler=idx,naam=name,van=s,route=kind,
                    som=eur(price),rating=rating,basis=starts,minuten=round(sum(m[2] for m in visits),1),
                    tweede_komst=new if new<173 else None,
                    volgend_rang=list(b).index(idx)+1 if idx in b and new==173 else None,
                    volgend_niveau=b[idx]['rating'] if idx in b and new==173 else None,in_vijf=int(arrived))
                incoming.append(row)
                deals.append(row)
            for idx in sorted(set(x)|set(z)):
                activity=usage[k,idx]
                places.append(dict(proef=v,jaar=y,club=k,id=idx,naam=(a.get(idx) or b[idx])['name'],
                    leeftijd=a[idx]['age'] if idx in a else None,contract=a[idx]['contract'] if idx in a else None,
                    begin_rang=list(a).index(idx)+1 if idx in a else None,begin=a[idx]['rating'] if idx in a else None,
                    basis=sum(t[1] for t in activity),minuten=round(sum(t[2] for t in activity),1),
                    einde_rang=list(b).index(idx)+1 if idx in b else None,einde=b[idx]['rating'] if idx in b else None,
                    volgende_club=destination[y+1].get(idx),gestopt=int(retired.get(idx)==y)))
            purchases=[r for r in incoming if r['route']=='Transfer']
            require(len({(r['speler'],r['dag']) for r in incoming})==len(incoming))
            require(sum(r['basis'] for r in incoming)<=5*len(game[k]),y,k)
            require(sum(r['in_vijf'] for r in incoming)<=5,y,k)
            options=[r for r in incoming if r['route']=='Koopoptie']
            appointments=board[y][k];following=board[y+1][k]
            samechair=appointments[:3]==following[:3] and appointments[7]==following[7]
            # Een bestuurswissel op de laatste dag blijft herkenbaar.
            change='nee' if samechair else ('slot' if following[1:3] in ([y,172],[y+1,0]) and
                                             following[7]==appointments[7]+1 else 'overig')
            support=eur(sum(max(0,g.get(a,0)) for a in ('relief42','wageAid42','rescue','liquidation','investor','ownerCapital21')))
            healthy=(p['laagste_kas']>0 and not max(p['loon_open'],p['krediet'],p['toezicht'],p['ingreep'],support)
                  and k not in failed and e['status']=='ok' and not e['withdrawn'] and bal['equity']>0
                  and t['cash']>0 and u['cash']>0 and not any(q[a] for q in (t,u,e) for a in ('arrears','debt')))
            games=game[k]
            avg=round(mean(row[1] for row in games),3) if games else None
            league=round(mean(row[2] for row in games),3) if games else None
            rec=dict(proef=v,jaar=y,club=k,naam=t['name'],divisie=div,plaats=rank,sportief=played.get('s'),
                volgende_divisie=nextd or None,duels=len(games),min_selectie=min((r[0] for r in games),default=None),
                max_selectie=max((r[0] for r in games),default=None),basissterkte=avg,tegenstander=league,
                winst=sum(r[3]>r[4] for r in games),gelijk=sum(r[3]==r[4] for r in games),
                verlies=sum(r[3]<r[4] for r in games),voor=sum(r[3] for r in games),tegen=sum(r[4] for r in games),
                spelers=len(a),begin=t['quality'],eindspelers=len(b),einde=u['quality'],verschil=diff,
                blijvers=kept,wissels=turn,leeftijd=round(mean(a[i]['age'] for i in x),1) if x else None,
                trainer=t.get('coach'),voorzitter=appointments[0],sinds=appointments[1],dag=appointments[2],
                reden=appointments[3],vaardigheid=appointments[4],onderhandelen=appointments[5],financien=appointments[6],
                wisseling=change,inkopen=len(purchases),uitgaven=sum(r['som'] for r in purchases),
                ingekocht_basis=sum(r['basis'] for r in purchases),ingekocht_vijf=sum(r['in_vijf'] for r in purchases),
                koopopties=len(options),optiesom=sum(r['som'] for r in options),
                vrije=sum(r['route']=='Transfervrij' for r in incoming),huur=sum(r['route']=='Huur' for r in incoming),
                begin_kas=eur(t['cash']),eind_kas=eur(u['cash']),resultaat=eur(bal['profit']),
                verkopen=eur(g.get('sales',0)),aanwinsten=eur(g.get('signings',0)),premies=eur(g.get('fees',0)),
                vermogen=eur(bal['equity']),loon=eur(g.get('playerCost11',0)),steun=support,**p,
                status=e['status'],failliet=int(k in failed),gezond=int(healthy))
            years[k].append(rec)
        print(v,y,flush=True)
    return years,deals,places,matches,trace


def groups(v,years):
    rows=[r for rr in years.values() for r in rr if r['spelers']==9 and r['duels']==14]
    healthy=[r for r in rows if r['gezond']]
    decade={k for k,rr in years.items() if all(r['gezond'] and r['duels']==14 for r in rr)}
    for label,group in [
        ('negen',rows),('gezond',healthy),
        ('gezond plus winst',[r for r in healthy if r['resultaat']>0]),
        ('gezond plus buffer',[r for r in healthy if r['kasraming']>0 and r['tegenvaller']>0]),
        ('gezond plus negen elk duel',[r for r in healthy if r['min_selectie']==9==r['max_selectie']]),
        ('gezond in alle tien',[r for r in healthy if r['club'] in decade])]:
        level=[r for r in group if r['verschil'] is not None]
        follow=[r for r in group if r['volgende_divisie'] and r['divisie']]
        lower=[r for r in follow if r['volgende_divisie']>r['divisie']]
        yield dict(proef=v,groep=label,jaren=len(group),clubs=len({r['club'] for r in group}),meetbaar=len(level),
           lager=sum(r['verschil']<0 for r in level),hoger=sum(r['verschil']>0 for r in level),
           zelfde=sum(r['verschil']==0 for r in level),vervolg=len(follow),gedegradeerd=len(lower),
           ook_sportief=sum((r['sportief'] or 0)>r['divisie'] for r in lower),
           gepromoveerd=sum(r['volgende_divisie']<r['divisie'] for r in follow),
           beide_meetbaar=sum(r['verschil'] is not None for r in follow),
           gedaald_en_gedegradeerd=sum(r['verschil'] is not None and r['verschil']<0 for r in lower))


def windows(v,years):
    def period(rows):
        x=rows[0]
        return dict(start=x['jaar'],voorzitter=x['voorzitter'],vaardigheid=x['vaardigheid'],
            onderhandelen=x['onderhandelen'],reden=x['reden'],gezond=sum(t['gezond'] for t in rows),
            laagste_kas=min(t['laagste_kas'] for t in rows),krediet=max(t['krediet'] for t in rows),
            loon_open=max(t['loon_open'] for t in rows),toezicht=max(t['toezicht'] for t in rows),
            begin=x['begin'],eind=rows[-1]['einde'],plaatsen=' '.join(f"{r['divisie']}/{r['plaats']}" for r in rows),
            basis=round(mean(r['basissterkte'] for r in rows),3),
            jaren_met_inkoop_in_vijf=sum(r['ingekocht_vijf']>0 for r in rows),
            **{k:sum(r[k] for r in rows) for k in ('inkopen','uitgaven','ingekocht_basis','ingekocht_vijf',
                'koopopties','optiesom','vrije','huur','resultaat')})
    for k,rows in years.items():
        for i in range(3,8):
            left,right=rows[i-3:i],rows[i:i+3]
            if left[-1]['wisseling']!='slot':continue
            if any(r['wisseling']!='nee' for r in left[:-1]+right[:-1]):continue
            if right[-1]['wisseling']=='overig':continue
            if any(r['duels']!=14 or r['failliet'] or r['verschil'] is None for r in left+right):continue
            yield dict(proef=v,club=k,naam=left[0]['naam'],
                       **{'voor_'+a:b for a,b in period(left).items()},
                       **{'na_'+a:b for a,b in period(right).items()})


def follow(buys,logs):
    # Gebruik voor een late aankoop evenveel wedstrijden als voor een
    # vroege. Afwezigheid en verhuur leveren bij de koper nul minuten op.
    for r in buys:
        key=(r['proef'],r['club'])
        if key not in logs or r['route'] not in ('Transfer','Koopoptie'):continue
        next_time=min(((a['jaar'],a['dag']) for a in buys if (a['proef'],a['club'])==key
                      and a['speler']==r['speler'] and (a['jaar'],a['dag'])>(r['jaar'],r['dag'])),default=(12,0))
        games=[d.get(r['speler'],(0,0)) if (y,day)<next_time else (0,0) for y,day,d in sorted(logs[key],key=lambda t:t[:2])
               if (y,day)>=(r['jaar'],r['dag'])][:14]
        yield dict(**r,gevolgd=len(games),basis14=sum(s for s,_ in games),minuten14=round(sum(m for _,m in games),1))


def run(root,route,out):
    out.mkdir(exist_ok=True,parents=True)
    clubs=[];buys=[];details=[];games=[];moves=[];comparison=[];regimes=[]
    logs=defaultdict(list)
    for v in ['121','257']:
        years,deals,places,matches,trace=read_run(v,root,route,logs)
        for k,r in years.items():
            clubs.extend(r)
        buys.extend(deals)
        details.extend(places)
        games.extend(matches)
        moves.extend(trace)
        comparison.extend(groups(v,years))
        regimes.extend(windows(v,years))
    write(out/'jaren.csv.gz',clubs)
    write(out/'aanwinsten.csv.gz',buys)
    write(out/'spelers.csv.gz',details)
    write(out/'groepen.csv',comparison)
    write(out/'besturen.csv',regimes)
    write(out/'duels.csv',games)
    write(out/'aankopen.csv',list(follow(buys,logs)))
    write(out/'markt.csv',sorted(moves,key=lambda x:(x['proef'],x['jaar'],x['dag'])))
    write(out/'clubs.csv',[q for q in clubs if q['club'] in CASES[q['proef']]])
    write(out/'vijf.csv',[q for q in details if q['club'] in CASES[q['proef']]])


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))

