"""Vergelijk werkelijk verloop en begroting van wachtclubs met vierdeklassers.

Na wachtanalyse.py, economie44.py, wachtbegroting49.mjs en geldverloop49.py
    python3 tools/wachtroutes49.py SIMULATIE BRONMAP UITVOER_GELDVERLOOP
Lees alleen een aaneensluitende reeks. De geschatte bedragen zijn hele euro's.
"""
import argparse
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median
from geldverloop49 import rows,write,read,average,total
from wachtanalyse import distance,snapshot,euro,opening_clubs,FILL


def compare(src,folder,out):
    data=rows(out/'clubs.csv')
    annual=rows(out/'jaren.csv')[0]
    worker,seed=annual['worker'],annual['seed']
    years=max(r['jaar']for r in data)
    actual={(r['jaar'],r['id']):r for r in data}
    assert len(actual)==len(data)
    plans={(r['S'],r['id'],r['ramingsjaar']):r for r in rows(folder/'betaaldagen44.csv')}
    waits=rows(folder/'wachtclubs.csv')
    pairs=[];forecasts=[];members=[];spells=[];cohorts=[]
    expected={};budget={}
    for y in range(1,years+1):
        info,sample=snapshot(src,y,0)
        stress=read(folder/f'wachtbegroting-{y}.json')
        assert info['build']==stress['build']==worker and info['seed']==stress['seed']==seed
        assert stress['year']==y
        expected[y]=opening_clubs(src,y,info,sample)
        for t in stress['records']:
            k=t['id'];key=y,k
            assert key not in budget
            budget[key]=t
            a=actual[key]
            assert t['kas']==a['kas_dag0'] and t['club']==a['club'] and t['klasse']==a['opening_klasse']
            assert a['land']==t['land'] and t['ingeschreven']-t['geweigerd']==t['verschil']
            for r in t['cases']:
                n=r['jaar'];check=plans.get((y,k,n));current=actual.get((n,k))
                if check:
                    for field in ('loon','termijnen','slot','tegenvaller','eerste_tekort','laagste'):
                        assert r[field]==check[field],(key,n,field,r[field],check[field])
                forecasts.append(dict(begroot_in=y,id=k,club=t['club'],land=t['land'],opening=t['klasse'],**r,
                    afgetekend_in_log=int(check is not None),werkelijke_klasse=current and current['klasse'],
                    werkelijke_lonen=current and current['spelersloon'],werkelijk_slot=current and current['kas_slot'],
                    zelfde_niveau=int(all(actual[j,k]['klasse']==t['klasse'] and actual[j,k]['inschrijving']
                        and not actual[j,k]['boedel'] for j in range(y,n+1)))if current else None))
    observed={(r['seizoen'],r['id']) for r in waits}
    assert len(observed)==len(waits)
    assert {(y,k)for(y,k),a in actual.items()if 5 in (a['opening_klasse'],a['klasse'])}<=observed
    history=defaultdict(list)
    for record in waits:
        y,k=record['seizoen'],record['id'];club=actual[y,k]
        sample=expected[y]
        start=sample[k]
        assert record['club']==club['club'] and record['land']==club['land']
        assert record['opening']==club['kas_dag0'] and record['volgende_opening']==club['volgende_kas_dag0']
        assert record['alle_gespeeld']==club['gespeeld']
        assert record['eigen_verstek']==club['verstek']
        assert record['failliet']==club['boedel']
        assert record['begin_divisie']==club['opening_klasse']
        history[k].append(record)
        # Failed admission can send a third- or fourth-tier team here.
        # Keep its history. Do not rank it as a fifth-tier opening.
        if record['begin_divisie']!=5:continue
        peers=[s for s in sample.values()if s['country']==start['country'] and s['id']!=k and
            s['d']==3 and s['payroll'] is not None and start['payroll'] is not None]
        if not peers:
            assert record['vergelijkingsclub'] is None
            continue
        p=min(peers,key=lambda z:(distance(start,z),z['id']))
        other=actual[y,p['id']]
        assert record['vergelijkingsclub']==p['name']==other['club']
        assert record['vergelijkingskas']==other['kas_dag0'] and record['vergelijkingsloon']==euro(p['payroll'])
        assert record['jaarloon']==euro(start['payroll']) and float(record['afstand'])==round(distance(p,start),4)
        def delta(name):
            a=start[name];b=p[name]
            return abs(a-b)/(abs(a)+abs(b)) if a or b else 0
        # The nearest neighbour is preserved even if cash signs differ.
        # A separate diagnostic shows pairs agreeing on both measures.
        d1,d2=delta('cash'),delta('payroll')
        row=dict(jaar=y,land=start['country'],id=k,club=start['name'],vierde_id=p['id'],vierde=p['name'],
            afstand=record['afstand'],afstand_kas=round(d1,4),afstand_loon=round(d2,4),
            beide_binnen_kwart=int(max(d1,d2)<=.25),loonraming=record['jaarloon'],vierde_loonraming=record['vergelijkingsloon'])
        for prefix,item in (('',club),('vierde_',other)):
            v=budget.get((y,item['id']))
            for name in ('opening_klasse klasse kas_open kas_dag0 spelersloon vrij_bij_koop schuld_open loon_open gemist gespeeld verstek '
                         'rechten locatie sponsor duels_geld plaats gewone_opbouw regulier verkoopkas aankoopkas afstoting '
                         'te_laat toezicht boedel kas_slot loon_slot volgend').split():row[prefix+name]=item[name]
            for name in ('ingeschreven','geweigerd','verschil'):row[prefix+name]=v and v[name]
        pairs.append(row)
    reuse=Counter((r['jaar'],r['vierde_id'])for r in pairs)
    for row in pairs:row['gekozen_als_vergelijking']=reuse[row['jaar'],row['vierde_id']]
    # A new spell begins after a time away or liquidation. An unplayed
    # year remains in the population. Never turn an exit into a success.
    for k,history_rows in sorted(history.items()):
        h=sorted(history_rows,key=lambda r:r['seizoen'])
        previous=None;number=0
        streak=[]
        def finish():
            if not streak:return
            all_years=[actual[r['seizoen'],k]for r in streak]
            start,end=streak[0]['seizoen'],streak[-1]['seizoen']
            last=all_years[-1]
            spells.append(dict(id=k,club=last['club'],land=last['land'],periode=number,van=start,tot=end,
                duur=len(streak),toegelaten=sum(r['inschrijving']=='toegelaten'for r in streak),
                geldig_zonder_promotie=sum(r['inschrijving']=='toegelaten'and not r['promotie']for r in streak),
                mislukt=total(streak,'gemist'),geldig_zonder_duel=total(streak,'zonder_duel'),
                promotie=total(streak,'promotie'),failliet=total(streak,'failliet'),
                doorstart=sum((r['doorstart']or 0)for r in streak)if all(r['doorstart']!=None for r in streak)else None,
                begin=all_years[0]['kas_open'],slot=last['kas_slot'],verliesjaren=total(all_years,'verlies'),
                gewoon_verlies=total(all_years,'gewoon_tekort'),loon_te_laat=total(all_years,'te_laat'),
                verkoopkas=total(all_years,'verkoopkas'),aankoopkas=total(all_years,'aankoopkas'),
                jaar_na=actual.get((end+1,k),{}).get('klasse'),toegang_na=actual.get((end+1,k),{}).get('inschrijving'),
                open_einde=int(end==years and last['volgend']==5 and not last['boedel'])))
        for r in h:
            y=r['seizoen'];a=actual[y,k]
            if not previous or y!=previous['seizoen']+1 or previous['failliet']:
                finish();number+=1;streak=[]
            streak.append(r)
            prior=actual.get((y-1,k));future=actual.get((y+1,k))
            state=r['inschrijving']
            origin='eerste jaar' if not prior else 'herstart' if prior['boedel'] else 'gebleven' if prior['klasse']==5 else 'ingestroomd'
            recovered=int(bool(prior and prior['gemist'] and state in ('toegelaten',FILL)))
            after_miss=int(bool(future and future['inschrijving']))if r['gemist']and future else None
            members.append(dict(**r,periode=number,jaar_in_periode=len(streak),instroom=origin,
                geldig_zonder_promotie=int(state=='toegelaten'and not r['promotie']),
                direct_hersteld=recovered,hersteld_daarna=after_miss,volgend_niveau=a['volgend'],
                te_laat=a['te_laat'],toezicht=a['toezicht'],kas_slot=a['kas_slot'],
                loon_slot=a['loon_slot'],gewone_opbouw=a['gewone_opbouw'],regulier=a['regulier'],
                verkoopkas=a['verkoopkas'],aankoopkas=a['aankoopkas'],noodverkoop=a['afstoting']))
            previous=r
        finish()
    for land in ['alle']+sorted(set(a['land'] for a in data)):
        for period,lo,hi in [('totaal',1,years),('S1–5',1,5),('S6–10',6,10),*[(f'S{n}',n,n) for n in range(1,years+1)]]:
            if hi>years:continue
            q=[r for r in members if (land=='alle'or r['land']==land)and lo<=r['seizoen']<=hi]
            c=Counter(r['id'] for r in q)
            v=dict(land=land,tijdvak=period,clubs=len(c),clubjaren=len(q),meerdere_jaren=sum(n>=2 for n in c.values()),
                meerdere_periodes=sum(len({r['periode']for r in q if r['id']==k})>=2 for k in c),
                direct_naar_vier=sum(r['inschrijving']==FILL for r in q),
                latere_instroom=sum(r['inschrijving']=='later ingestroomd' for r in q))
            for key in ('geldig_zonder_promotie gemist zonder_duel zonder_competitieduel eigen_verstek direct_hersteld '
                        'promotie failliet doorstart te_laat toezicht').split():
                v[key]=total(q,key) if all(r[key]!=None for r in q) else None
            assert v['geldig_zonder_promotie']+v['gemist']+v['promotie']+v['direct_naar_vier']+v['latere_instroom']==len(q)
            cohorts.append(v)
    comparisons=[]
    for category,test in (('alle',lambda r:True),('beide binnen kwart',lambda r:r['beide_binnen_kwart'])):
        for period,lo,hi in [('totaal',1,years),('S1–5',1,5),('S6–10',6,10)]:
            if hi>years:continue
            selected=[r for r in pairs if test(r)and lo<=r['jaar']<=hi]
            for prefix in ('','vierde_'):
                obs=[actual[r['jaar'],r[prefix+'id']]for r in selected]
                row=dict(tijdvak=period,groep=category,niveau=4 if prefix else 5,paren=len(obs),
                    clubs=len({r['id']for r in obs}),clubjaren=len({(r['jaar'],r['id'])for r in obs}))
                for name in ('kas_open spelersloon vrij_bij_koop rechten locatie sponsor duels_geld plaats gewone_opbouw '
                    'regulier verkoopkas aankoopkas afstoting kas_slot loon_slot').split():
                    row[name]=average(obs,name)
                for name in 'gemist zonder_duel verstek te_laat toezicht boedel'.split():row[name]=total(obs,name)
                comparisons.append(row)
    for name,q in [('wachtbegrotingen',forecasts),('wachtparen',pairs),('wachtleden',members),('wachtduur',spells),
                   ('wachtlanden',cohorts),('wachtvergelijking',comparisons)]:write(out/(name+'.csv'),q)
    print(years,'jaren',len(waits),'wachtclubjaren',len(history),'clubs',len(spells),'periodes',len(pairs),'paren',len(forecasts),'begrotingsjaren')

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path);args.add_argument('controle',type=Path);args.add_argument('uit',type=Path)
    opt=args.parse_args()
    compare(opt.bron,opt.controle,opt.uit)
