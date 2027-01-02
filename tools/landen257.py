"""Naast elkaar lezen van 257 en 121. Gebruik --help voor de volgorde."""
import argparse
import csv
import gzip
import json
from hashlib import sha256
from pathlib import Path
from statistics import fmean, median, pstdev

BUILDS = {
    '257':'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f',
    '121':'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
}
BANDS = ('<55', '55–<70', '70–<85', '85+')
CHECK = Path(__file__).resolve().parents[1]/'docs/meting-3.0/duur257/landen/competities.json.gz'


def avg(stream):
    values=[v for v in stream if v is not None]
    return round(fmean(values),4) if values else None


def group(x):
    return 'onvolledig' if x is None else BANDS[sum(x>=a for a in (55,70,85))]


def quality(players):
    return sum(p['rating'] for p in players[:5])/5 if len(players)>=5 else None


def prepare(t):
    players=sorted(t['roster'], key=lambda p:(-p['rating'],p['id']))
    assert quality(players)==t['quality']
    own=[p for p in players if not p.get('owner')]
    t.update(q=t['quality'],band=group(t['quality']),size=len(players),
             own5=quality(own),ownSize=len(own),loans=len(players)-len(own),
             five={p['id']:p['rating'] for p in players[:5]},
             age=avg(p['age'] for p in players[:5]) if len(players)>=5 else None,roster=players)


def compare(first,last,keys):
    valid=[c for c in keys if last[c]['q'] is not None and first[c]['q'] is not None]
    pairs=[(first[c]['q'],last[c]['q']) for c in valid]
    return dict(paar=len(valid),begin=avg(x for x,y in pairs),eind=avg(y for x,y in pairs),
                spreiding_begin=round(pstdev(x for x,y in pairs),4) if pairs else None,
                spreiding_eind=round(pstdev(y for x,y in pairs),4) if pairs else None,
                verschil=avg(y-x for x,y in pairs),omhoog=sum(y>x for x,y in pairs),
                gelijk=sum(y==x for x,y in pairs),omlaag=sum(y<x for x,y in pairs))


def stats(teams):
    result={k:avg(t[k] for t in teams) for k in ('q','mean','bench','age','size','cash','debt','arrears','annualWages','annualCapacity')}
    valid=[t['q'] for t in teams if t['q'] is not None]
    both=[t for t in teams if t['own5'] is not None]
    result.update(n=len(teams),compleet=len(valid),onder5=len(teams)-len(valid),
                  vijf_tm_zeven=sum(5<=t['size']<=7 for t in teams),vanaf8=sum(t['size']>=8 for t in teams),
                  mediaan=round(median(valid),4) if valid else None,spreiding=round(pstdev(valid),4) if valid else None,
                  zonder_huur_compleet=len(both),alleen_met_huur=len(valid)-len(both),
                  huurverschil=avg(t['q']-t['own5'] for t in both),huur=sum(t['loans'] for t in teams))
    return result


def shift(t,u):
    # Dezelfde vijf plaatsen. Bij een gelijke rating beslist het ID de toerekening.
    x,y=t['five'],u['five']
    assert len(x)==len(y)==5
    same=sum(y[k]-x[k] for k in x.keys()&y.keys())
    swaps=sum(y[k] for k in y.keys()-x.keys())-sum(x[k] for k in x.keys()-y.keys())
    assert abs((u['q']-t['q'])*5-same-swaps)<1e-8
    return same/5,swaps/5,len(y.keys()-x.keys())


def audit(path,code,proof,out):
    expected=BUILDS[code]
    digest=sha256()

    def frame(y,stage,day=None):
        name=f'season-{y}-{stage}.json.gz'
        with (path/name).open('rb') as f:
            digest.update(name.encode())
            digest.update(sha256(f.read()).digest())
            f.seek(0)
            with gzip.GzipFile(fileobj=f) as stream:
                data=json.load(stream)
        assert [data['year'],data['seed'],data['build']]==[y,23901,expected],name
        if day is not None:assert data['day']==day
        return data

    stages=[]
    origins={}
    money={}
    for y in range(1,12):
        dates=[('opening',0)] if y==11 else [('opening',0),('after-window',28),('last-match',172)]
        for stage,day in dates:
            snapshot=frame(y,stage,day)
            clubs=snapshot['clubs']
            assert len(clubs)==272
            if stages:
                assert clubs.keys()==start.keys()
                assert all((t['name'],t['country'])==(start[c]['name'],start[c]['country']) for c,t in clubs.items())
            else:start=clubs
            for t in clubs.values():prepare(t)
            pids=[p['id'] for t in clubs.values() for p in t['roster']]
            assert len(pids)==len(set(pids))
            if not day:
                assert not any(t['loans'] for t in clubs.values())
                origins[y]={p[0]:'vrij' for p in snapshot['free']}
                origins[y].update({p['id']:'extern' for p in snapshot['external42']})
                origins[y].update({p['id']:'opleiding' for p in snapshot['academy42']})
                origins[y].update({p:'andere club' for p in pids})
            stages.append(clubs)
        if y<=10:
            cash=frame(y,'cash')
            assert cash['checked']==272 and not cash['issues'] and cash['clubs'].keys()==start.keys()
            money[y]={k:t['ledger'] for k,t in cash['clubs'].items()}

    last=stages[-1]
    exits=proof['exits']
    exited={c for y,c,d,r in exits}
    assert all(r==y+1 and c in start for y,c,d,r in exits)
    assert len(exits)==(22 if code=='257' else 19)
    missing={(y,c) for y,c in proof['missed']}
    assert len(missing)==len(proof['missed'])
    if code=='121':
        # Het oudere jaarboek mist het veld unregistered49 bij drie latere
        # faillissementen. Controleer apart bij de inschrijving zelf.
        with (CHECK.parents[2]/'duur121/Inschrijving.csv').open(encoding='utf-8-sig') as f:
            rows=list(csv.DictReader(f,delimiter=';'))
        assert len(rows)==2720
        recorded={(int(t['jaar']),t['club']) for t in rows if int(t['niet_ingeschreven'])}
        assert missing<=recorded and recorded-missing=={(5,'c232'),(6,'c271'),(10,'c28')}
        assert recorded-missing<={(y,c) for y,c,d,r in exits}
        missing=recorded
    assert missing=={(y,c) for y in money for c,t in stages[3*y-2].items() if t['size']<5}
    balanced=[c for c in start if c not in exited and all(s[c]['q'] is not None for s in stages)]
    countries=sorted({t['country'] for t in start.values()})
    assert len(countries)==8 and all(sum(t['country']==k for t in start.values())==34 for k in countries)
    groups=[('wereld','alle',list(start))]
    for key,options in [('band',BANDS),('country',countries),('division',range(1,6))]:
        for label in options:
            groups.append((key,label,[c for c,t in start.items() if t[key]==label]))
    for key,label,ids in groups:
        meta=dict(reeks=code,indeling=key,groep=label)
        if key in ('band','wereld'):
            for first,end in [(1,1),(1,5),(6,10),(1,10)]:
                panel=[c for c in ids if c in balanced]
                via={k:[] for k in ('huur','vrij','bank','andere club','extern','opleiding','overig')}
                actual=0
                for y in range(first,end+1):
                    for c in panel:
                        a=stages[3*(y-1)][c]
                        b=stages[3*(y-1)+1][c]
                        _,swaps,_=shift(a,b)
                        actual+=swaps
                        old={p['id'] for p in a['roster']}
                        lost=[v for k,v in a['five'].items() if k not in b['five']]
                        for p in b['roster'][:5]:
                            k=p['id']
                            if k in a['five']:continue
                            how='huur' if p.get('owner') else 'bank' if k in old else origins[y].get(k,'overig')
                            via[how].append((p['rating']-fmean(lost))/5)
                assert abs(actual-sum(map(sum,via.values())))<1e-8
                for route,values in via.items():
                    out['aanwas'].append(dict(**meta,van=first,tm=end,n=len(panel),route=route,
                        plaatsen=len(values),verschil=round(sum(values)/len(panel),4)))
        for what,cohort in [('alle',ids),('geen faillissement',[c for c in ids if c not in exited]),
                            ('met faillissement',[c for c in ids if c in exited]),
                            ('31 compleet',[c for c in ids if c in balanced])]:
            out['groepen'].append(dict(**meta,selectie=what,n=len(cohort),**compare(start,last,cohort),
                failliet=sum(c in cohort for y,c,d,r in exits),gemist=sum(c in cohort for y,c in missing)))
        for index,s in enumerate(stages):
            y=index//3+1
            date=[0,28,172][index%3]
            cohorts=[('start',ids)]
            if key in ('division','band'):cohorts.append(('actueel',[c for c,t in s.items() if t[key]==label]))
            if key=='wereld':cohorts.append(('31 compleet',balanced))
            for basis,cohort in cohorts:
                out['stadia'].append(dict(**meta,selectie=basis,jaar=y,dag=date,**stats([s[c] for c in cohort])))
        for first,end in [(1,1),(1,5),(6,10),(1,10)]:
            # Complete, doorlopende clubs vormen een vast panel over alle deelperiodes.
            panel=[c for c in ids if c in balanced]
            if not panel:continue
            base=dict(**meta,van=first,tm=end,n=len(panel))
            change=avg(stages[3*end][c]['q']-stages[3*(first-1)][c]['q'] for c in panel)
            totals=[]
            for j,term in enumerate(('markt','rest','wisseling')):
                changes=[shift(stages[3*(y-1)+j][c],stages[3*(y-1)+j+1][c])
                         for c in panel for y in range(first,end+1)]
                keep,move,swaps=(sum(row[i] for row in changes)/len(panel) for i in range(3))
                totals.append(keep+move)
                out['fasen'].append(dict(**base,fase=term,bestaand=round(keep,4),vervanging=round(move,4),
                    vervangen_plekken=round(swaps,4),samen=round(keep+move,4),hele_periode=change))
            assert abs(sum(totals)-change)<.0001
        for y in money:
            fields=('grossRights44','rights','sponsor20','gate','prizes','europe','payroll','sales','signings','projects','net')
            out['boek'].append(dict(**meta,jaar=y,n=len(ids),**{
                k:avg(money[y][c].get(k,0) for c in ids) for k in fields}))
    for c,t in start.items():
        u=last[c]
        out['clubs'].append(dict(reeks=code,id=c,club=t['name'],land=t['country'],groep=t['band'],
           begin=t['q'],eind=u['q'],verschil=round(u['q']-t['q'],1) if u['q'] is not None else None,
           startdivisie=t['division'],slotdivisie=u['division'],spelers1=t['size'],spelers11=u['size'],
           kas1=round(t['cash'],3),kas11=round(u['cash'],3),schuld11=u['debt'],achterstand11=u['arrears'],
           failliet=sum(cid==c for y,cid,d,r in exits),gemist=sum(cid==c for y,cid in missing),
           **{f'jaar{y}':stages[3*(y-1)][c]['q'] for y in range(2,11)}))
    for y,table in enumerate(proof['opening'],1):
        field=stages[(y-1)*3]
        assert {r[0] for r in table}==set(countries)
        for place,(land,points,gross,fixed,neutral,levels,actual) in enumerate(table,1):
            for d,index in enumerate(levels,1):
                subset=[t for t in field.values() if t['country']==land and t['division']==d]
                n,played=actual[d-1] if actual else (None,None)
                out['landen'].append(dict(reeks=code,jaar=y,land=land,divisie=d,markt=index,
                    clubs=len(subset),volledig=sum(t['size']>=5 for t in subset),beste5=avg(t['q'] for t in subset),
                    gespeeld_vorig=played,aantal_vorig=n,eu_positie=place if d==1 else None,
                    coefficient=points if d==1 else None,tv_euro=gross if d==1 else None,
                    startmarkt_euro=fixed if d==1 else None,zonder_europese_factor_euro=neutral if d==1 else None))
    out['bronnen'].append(dict(reeks=code,worker=expected,bronreeks=digest.hexdigest(),
        compleet=len(balanced),faillissementen=len(exits),clubs_failliet=len(exited),gemist=len(missing)))


def market_indices(code,proof,out):
    years=[{row[0]:row for row in table} for table in proof['opening']]
    for d in range(5):
        rate=.025 if d==4 else .065
        changes=[]
        for c in years[0]:
            start=years[0][c][5][d]
            end=years[-1][c][5][d]
            actual=[s[c][6][d][1] for s in years[1:]]
            # Geen imputatie als de wachtkamer geen waarneming heeft.
            valid=[v for v in actual if v is not None]
            previous=start
            up=down=0
            for row,observed in zip(years[1:],actual):
                nxt=row[c][5][d]
                expected=previous if observed is None else previous+rate*(observed-previous)
                assert abs(nxt-expected)<.000011
                up+=nxt>previous
                down+=nxt<previous
                previous=nxt
            assert up+down<=len(valid)
            initial=(valid[0]-start)*(1-(1-rate)**len(valid))
            changes.append((start,end,valid[0],initial,up,down,10-len(valid)))
        a,b,v,base,up,down,missing=zip(*changes)
        out['indices'].append(dict(reeks=code,niveau=d+1,stijging=sum(up),daling=sum(down),
             geen_data=sum(missing),hoger_na_10=sum(i>j for i,j in zip(b,a)),eerste_index=avg(a),
             eerste_waarneming=avg(v),laatste_index=avg(b),verschil=round(fmean(b)-fmean(a),4),
             eerste_niveau_vast=avg(base),latere_wijzigingen=round(fmean(b)-fmean(a)-fmean(base),4)))


def sensitivity(proof,out):
    assert proof['hash']==proof['build']==BUILDS['257']
    rows=proof['rows']
    assert len(rows)==len({(r[0],r[1]) for r in rows})==2720
    by_id={(r[0],r[1]):r for r in rows}
    keys={r['id']:r['groep'] for r in out['clubs'] if r['reeks']=='257'}
    assert set(by_id)=={(y,c)for y in range(1,11) for c in keys}
    assert all(type(v) is int for r in rows for v in r[5:7])
    for m,method in enumerate(['markt','club','beide'],1):
        for part in ('vast','premie','samen'):
            def money(row,mode):
                gross,cut,merit=row[7+mode]
                if part=='vast':return gross-cut
                if part=='premie':return merit
                return gross-cut+merit
            groups=[('wereld','alle',rows)]
            for d in range(1,6):groups.append(('niveau',d,[r for r in rows if r[3]==d]))
            for k in BANDS:groups.append(('band',k,[r for r in rows if keys[r[1]]==k]))
            for k in sorted({r[2] for r in rows}):groups.append(('land',k,[r for r in rows if r[2]==k]))
            for y in range(1,11):groups.append(('jaar',y,[r for r in rows if r[0]==y]))
            for k,group_id,subset in groups:
                base=sum(money(r,0) for r in subset)
                delta=[money(r,m)-money(r,0) for r in subset]
                pairs=[(r,by_id[r[0]-1,r[1]]) for r in subset if r[0]>1]
                annual=[(money(r,0)-money(u,0),money(r,m)-money(u,m)) for r,u in pairs]
                out['gevoeligheid'].append(dict(variant=method,deel=part,soort=k,groep=group_id,
                    n=len(subset),ontvangsten=base,verschil=sum(delta),absoluut=sum(map(abs,delta)),
                    mediaan_abs=median(map(abs,delta)),min=min(delta),max=max(delta),
                    meer=sum(v>0 for v in delta),minder=sum(v<0 for v in delta),
                    jaarparen=len(pairs),daling_naar_stijging=sum(a<0<b for a,b in annual),
                    stijging_naar_daling=sum(a>0>b for a,b in annual),
                    netto_plus_min=sum(0<r[5]<-v for r,v in zip(subset,delta)),
                    netto_min_plus=sum(0>r[5]>-v for r,v in zip(subset,delta)),
                    slot_plus_min=sum(0<r[6]<-v for r,v in zip(subset,delta)),
                    slot_min_plus=sum(0>r[6]>-v for r,v in zip(subset,delta)),
                    slot_nul_min=sum(r[6]==0 and v<0 for r,v in zip(subset,delta)),
                    slot_nul_plus=sum(r[6]==0 and v>0 for r,v in zip(subset,delta))))


if __name__=='__main__':
    if not __debug__:raise SystemExit('Laat -O weg.')
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('map257',type=Path)
    parser.add_argument('map121',type=Path)
    parser.add_argument('uit',type=Path)
    parser.add_argument('--competities',type=Path,default=CHECK)
    parser.add_argument('--tv',type=Path,default=CHECK.parent/'tv.json.gz')
    args=parser.parse_args()
    with gzip.open(args.competities,'rt') as source:
        proof=json.load(source)
    out={name:[] for name in ('bronnen','groepen','stadia','fasen','boek','clubs','landen','indices','gevoeligheid','aanwas')}
    for code,source in [('257',args.map257),('121',args.map121)]:
        audit(source,code,proof[code],out)
        market_indices(code,proof[code],out)
    with gzip.open(args.tv,'rt') as source:
        sensitivity(json.load(source),out)
    args.uit.mkdir(parents=True,exist_ok=True)
    for name,rows in out.items():
        with (args.uit/(name+'.csv')).open('w',encoding='utf-8',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=rows[0].keys(),lineterminator='\n')
            writer.writeheader()
            writer.writerows(rows)
