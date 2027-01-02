"""Vergelijk vaste en actuele deelnemers, topclubs en instroom op dezelfde data."""
import csv
from collections import Counter,defaultdict
from pathlib import Path
from statistics import mean
import json
import sys
from clubroutes327 import readings,save,five,difference
from landen257 import group


def avg(xs):
    a=[x for x in xs if x is not None]
    return round(mean(a),5) if a else None


def top(clubs,n=10):
    rows=sorted(((-t['quality'],k) for k,t in clubs.items() if t['quality'] is not None))
    return dict((k,-r) for r,k in rows[:n]),(rows[n][0]==rows[n-1][0] if len(rows)>n else False)


def registers(o):
    seen={}
    def add(p,where,club):
        k=p['id']
        assert k not in seen
        seen[k]=dict(plek=where,club=club,naam=p.get('name'),leeftijd=p['age'],rating=p['rating'])
    for k,t in o['clubs'].items():
        expected=mean(p['rating'] for p in five(t).values()) if len(t['roster'])>=5 else None
        assert t['quality']==expected, (k,t['quality'],expected)
        for p in t['roster']:
            assert not p.get('owner')
            add(p,'club',k)
    for p in o['freeRegistration42']:
        add(p,'vrij',None)
    assert {p[0] for p in o['free']}=={k for k,p in seen.items() if p['plek']=='vrij'}
    for p in o['external42']:
        add(p,'opleiding extern' if p.get('young42') else 'extern',p['club'])
    for p in o['academy42']:
        add(p,'opleiding',p['club'])
    return seen


def clubtable(root, source, out):
    last=source['year']
    def read(y,tag):
        return readings(root,y,tag,source['build'],source['seed'])
    starts=[read(i,'opening') for i in range(1,last+1)]
    first=starts[0]['clubs']
    initial,initial_tie=top(first)
    annual,clubs,elite,generations,people=[],[],[],[],[]
    age_class={}
    entered={}
    first_name={}
    initial_stars={}
    initial_pros=set()
    observed=defaultdict(list)
    for y,o in enumerate(starts,1):
        ids=o['clubs']
        assert set(ids)==set(first) and len(ids)==272 and o['day']==0
        leaders,tie=top(ids)
        assert len(leaders)==10
        rank=list(leaders)
        orig=list(initial)
        for k in sorted(initial.keys()|leaders.keys()):
            p=ids[k]
            elite.append(dict(opening=y,id=k,club=p['name'],startplek=orig.index(k)+1 if k in initial else None,
                plek=rank.index(k)+1 if k in leaders else None,kwaliteit=p['quality'],begin=first[k]['quality'],
                gelijk_op_grens=int(tie),aantal=len(p['roster']),topspelers=sum(q['rating']>=90 for q in p['roster'])))
        players=registers(o)
        for key,p in players.items():
            if p['naam']:
                first_name.setdefault(key,p['naam'])
            if key not in age_class:
                age_class[key]=('start' if y==1 else 'nieuw')+' '+p['plek']
                entered[key]=y
            observed[key].append((y,p['plek'],p['rating']))
        prof={k:p for k,p in players.items() if not p['plek'].startswith('opleiding')}
        if y==1:
            initial_pros=set(prof)
            initial_stars={k:p for k,p in prof.items() if p['rating']>=90}
        for cut in (85,90,93,95):
            now={k for k,p in prof.items() if p['rating']>=cut}
            old={k for k,p in initial_stars.items() if p['rating']>=cut} if cut>=90 else None
            places=Counter(prof[k]['plek'] for k in now)
            generations.append(dict(opening=y,grens=cut,profs=len(prof),wereld=len(now),club=places['club'],
                vrij=places['vrij'],extern=places['extern'],behouden=len(now&old) if old is not None else None,
                gestegen_startprofs=len((now&initial_pros)-old) if old is not None else None,nieuw=len(now-initial_pros),
                nog_in_opleiding=sum(p['rating']>=cut and k not in prof for k,p in players.items())))
        annual.append(dict(opening=y,compleet=sum(p['quality'] is not None for p in ids.values()),
            totaal=avg(p['quality'] for p in ids.values()),groep_vanaf85=sum((p['quality'] or 0)>=85 for p in ids.values()),
            oorspronkelijke_tien=avg(ids[k]['quality'] for k in initial),volledig=sum(ids[k]['quality'] is not None for k in initial),
            actuele_tien=avg(leaders.values()),in_beide=len(initial.keys() & leaders.keys()),gelijke_grens=int(tie),
            gedaald=sum(ids[k]['quality'] is not None and ids[k]['quality']<initial[k] for k in initial)))
        if y>=last:
            continue
        h=source['years'][y-1]
        following=starts[y]['clubs']
        post=read(y,'deadline')
        if post['day']!=27:
            post=read(y,'after-window')
        assert post['day']==27
        books=read(y,'cash')['clubs']
        bankrupt={a[0] for a in h['estates']}
        for k,t in ids.items():
            nxt=following[k]
            postclub=post['clubs'][k]
            assert t['country']==first[k]['country']==postclub['country']
            a,b,c=five(t),five(postclub),five(nxt)
            same,develop,move=difference(t,nxt)
            ch=lambda left,right: None if None in (left,right) else round(right-left,3)
            change=ch(t['quality'],nxt['quality'])
            earlier={p['id'] for p in t['roster']}
            earlier5=set(a)
            others=set(c)-earlier5
            new=set(c)-earlier
            bank=others & earlier
            intake=Counter(players[p]['plek'] if p in players else 'tussentijds' for p in new)
            assert len(bank)+sum(intake.values())==len(others)
            row=h['clubs'].get(k,{})
            rank=row.get('p')
            division=row['d'] if rank else 0
            assert not division or division==postclub['division']
            ledger=books[k]['ledger']
            assert ledger['year']==y
            clubs.append(dict(jaar=y,id=k,naam=t['name'],land=t['country'],startdivisie=first[k]['division'],
                startgroep=group(first[k]['quality']),divisie=division,plaats=rank,groep=group(t['quality']),
                failliet=int(k in bankrupt),kas=round(t['cash']*1000),loon=round(ledger.get('playerCost11',0)*1000),
                voor=len(t['roster']),na=len(postclub['roster']),huur=sum(bool(p.get('owner')) for p in postclub['roster']),
                huur_in_vijf=sum(bool(p.get('owner')) for p in b.values()),volgende=len(nxt['roster']),
                basis=t['quality'],markt=postclub['quality'],slot=nxt['quality'],verschil=change,
                zomer=ch(t['quality'],postclub['quality']),zelfde=same,ontwikkeling=develop,samenstelling=move,
                van_bank=len(bank),uit_club=intake['club'],eerder_vrij=intake['vrij'],eerder_extern=intake['extern'],
                uit_opleiding=intake['opleiding']+intake['opleiding extern'],tussentijds=intake['tussentijds'],
                naar_bank=len((set(a)-set(c)) & {p['id'] for p in nxt['roster']})))
    for k,history in sorted(observed.items()):
        best=max((r for _,kind,r in history if not kind.startswith('opleiding')),default=0)
        if best<90:
            continue
        end=history[-1]
        people.append(dict(id=k,naam=first_name.get(k),eerste_opening=entered[k],groep=age_class[k],
            start=history[0][2],eerste_top=next(y for y,kind,r in history if r>=90 and not kind.startswith('opleiding')),
            hoogste=best,laatst_gezien=end[0],laatste_status=end[1],laatste_rating=end[2],
            nog_aanwezig=int(end[0]==last),nog_top=int(end[0]==last and end[2]>=90 and not end[1].startswith('opleiding'))))
    out.mkdir(exist_ok=True,parents=True)
    for title,rows in [('topclubs',elite),('topspelers',people),('openingen_top',annual),('generaties',generations),('clubontwikkeling',clubs)]:
        save(out/(title+'.csv'),rows)
    return clubs


def groups(rows):
    collect=defaultdict(list)
    for r in rows:
        y=r['jaar']
        for field in ('alle','land','startdivisie','divisie','startgroep','groep'):
            for stage in (str(y),'S1–5' if y<=5 else 'S6–10','totaal'):
                collect[stage,field,r.get(field,'alle')].append(r)
    result=[]
    for (stage,field,label),v in collect.items():
        a=[r for r in v if r['verschil'] is not None]
        assert all(abs(r['ontwikkeling']+r['samenstelling']-r['verschil'])<1e-8 for r in a)
        result.append(dict(periode=stage,soort=field,groep=label,jaren=len({r['jaar'] for r in v}),
            clubs=len({r['id'] for r in v}),clubjaren=len(v),paren=len(a),
            onvolledig=len(v)-len(a),zonder_klassering=sum(not t['plaats'] for t in v),failliet=sum(t['failliet'] for t in v),
            onder_zeven=sum(r['na']<7 for r in v),zonder_huur=sum(r['huur']==0 for r in v),
            vier_of_meer=sum(r['huur']>=4 for r in v),stijgt=sum(r['verschil']>0 for r in a),
            daalt=sum(r['verschil']<0 for r in a),
            **{k:avg(r[k] for r in v) for k in ('kas','loon','voor','na','huur','huur_in_vijf','volgende')},
            **{k:avg(r[k] for r in a) for k in ('basis','slot','verschil','ontwikkeling','samenstelling','van_bank','naar_bank',
                'uit_club','eerder_vrij','eerder_extern','uit_opleiding','tussentijds')}))
    return result


def main(root,hist,out):
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python.')
    h=json.loads(hist.read_text())
    assert len(h['years'])==h['year']-1 and h['seed']==23901 and not h.get('ingreep')
    rows=clubtable(root,h,out)
    summary=groups(rows)
    save(out/'groepen.csv',summary)
    print(h['build'][:8],len(rows),len(summary))


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
