"""40-32. From repository root run python3 -B path/to/aanbod339.py TRUSTED_RUN OUTPUT [--s1].
Only read local trusted V8 career checkpoints and published yearly files. No engine execution.
"""
import argparse
import csv
import gzip
import json
import subprocess
from collections import Counter
from decimal import Decimal
from fractions import Fraction
from itertools import combinations, product
from pathlib import Path
from statistics import mean

ROOT = Path.cwd()
arg = argparse.ArgumentParser(description=__doc__)
arg.add_argument('run', type=Path)
arg.add_argument('output', type=Path)
arg.add_argument('--s1',action='store_true',help='Use only closed S1, S2 opening and S2 d27')
args = arg.parse_args()
RUN, OUT = args.run, args.output
LABEL={'51f4e554f043857c3d153041521981a5179758dbe1666f73fa927e6543f4b254':'339',
       '9daff96f042c156662dc15efb4a660226997ef1922097e840374b12d73795207':'340',
       '6a32d8df6e74ade5babf464f5b0cadea0fa64b0c917e781aae530d03ea9a77e1':'341',
       'f134624df9859abc685e85c6992881aad81cbcd0727b0012cdc479d2d25cb631':'342',
       '2dfb89039df74d2bddeec34837cca1bb7d858db8f28770f45ab7a13470871cfa':'343'}
assert RUN.resolve()!=OUT.resolve() and RUN.resolve() not in OUT.resolve().parents
assert __debug__, 'Controleer zonder -O'
log=json.loads((RUN/'jaren.json').read_text())
BUILD=log['build']
SERIES=LABEL[BUILD]
assert log['year']>=2 and log['seed']==23901 and not log.get('ingreep')
complete=log['year']>=3 and not args.s1

# Definitions from tools/eerstewissels241.py with identical rounding and tie policy.
def euros(number):
    result=Decimal(str(number))*1000
    assert result==int(result)
    return int(result)

def write(name,items):
    with (OUT/f'{name}.csv').open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=items[0].keys(),delimiter=';',lineterminator='\n')
        writer.writeheader()
        for row in items:
            writer.writerow({k:str(round(float(v),5)).replace('.',',') if isinstance(v,(float,Fraction)) else v
                             for k,v in row.items()})

def value(team):
    if len(team)>=5:
        return Fraction(sum(sorted((r['rating'] for r in team.values()),reverse=True)[:5]),5)

def possible(team):
    cutoff=sorted((r['rating'] for r in team.values()),reverse=True)[4]
    sure={i for i,r in team.items() if r['rating']>cutoff}
    tied=[i for i,r in team.items() if r['rating']==cutoff]
    return [sure | set(row) for row in combinations(tied,5-len(sure))]

def best(team,old=(),reverse=False):
    keys=sorted(team,reverse=reverse)
    return set(sorted(keys,key=lambda i:(-team[i]['rating'],i not in old))[:5])

def read(y,kind):
    with gzip.open(RUN/f'season-{y}-{kind}.json.gz') as f:
        v=json.load(f)
    assert (v['year'],v['seed'],v['build'])==(y,log['seed'],BUILD)
    return v

def events():
    # A day label alone cannot distinguish registrations at season change from later S2 day-zero deals.
    js="""
    import {gunzipSync} from 'node:zlib';
    import {readFileSync} from 'node:fs';
    import {deserialize} from 'node:v8';
    const {w,source}=deserialize(gunzipSync(readFileSync(process.argv[1])));
    const records=[],school=[],assets={};
    for(const t of Object.values(w.teams)){
      if (t.lastSale?.year===1)assets[t.id]=[t.lastSale.kind,t.lastSale.price];
      for(const p of t.roster)for(const e of p.life20?.events||[])
        if(e[0]===1&&e[2]==='Jeugdcontract'&&e[3]===t.id)school.push([t.id,p.id,e[1]]);
    }
    for (const team of [...Object.values(w.teams),...Object.values(w.globe20.nations).map(
        t=>({id:t.employer42?.id,roster:t.depth21||[]}))]){
      for(const p of team.roster){
        const trail=(p.life20?.events||[]).filter(e=>['Voorcontract','Voorcontract uitgevoerd','Transfervrij','Contract','Verlenging'].includes(e[2]));
        if (trail.some(e=>e[2]==='Transfervrij'||e[2]==='Voorcontract uitgevoerd'))
            records.push([team.id,p.id,trail,p.purchase32,w.hall32.buys[team.id+'|'+p.id],p.terms20?.sign28]);
      }
    }
    console.log(JSON.stringify({source,year:w.year,day:w.day,transfers:w.globe20.transfers,records,school,assets,retired:w.globe20.retired.map(r=>[r[0],r[3]])}));
    """
    s=json.loads(subprocess.check_output(['node','--input-type=module','-e',js,str(RUN/'opening-2.v8.gz')]))
    assert (s['source']['build'],s['source']['seed'],s['year'],s['day'])==(BUILD,log['seed'],2,0)
    assert s['source'].get('ingreep') is None, s['source']
    assert [r for r in s['transfers'] if r[0]==1]==players['market']
    offers=[r for r in s['transfers'] if r[0]==2]
    assert all(r[1]==0 and r[4]=='free' and r[6]==0 and r[7]=='Transfervrij' for r in offers)
    keys={(r[5],r[2]) for r in offers}
    assert len(keys)==len(offers)
    pre,terms={},{}
    for c,i,ev,buy,stamp,fee in s['records']:
        k=c,i
        actual=[e for e in ev if e[:4]==[2,0,'Voorcontract uitgevoerd',c]]
        if actual:
            assert len(actual)==1 and k in keys and k not in pre
            agreed,=[e for e in ev if e[0]==1 and e[2:4]==['Voorcontract',c]]
            assert agreed[1]>=86 and any(e[:5]==[2,0,'Contract',c,agreed[4]] for e in ev)
            pre[k]=agreed
            date=[2,0]
        elif k in tx and tx[k][4]=='free':
            date=tx[k][:2]
        else:
            continue
        assert any(e[:4]==[*date,'Transfervrij',c] for e in ev),(k,date,ev)
        contracts=[e for e in ev if e[2:4]==['Contract',c]]
        match,=[e for e in contracts if e[:2]==date]
        # Career records retain the original signing fee even after a later renewal.
        signing=None
        if buy and buy['c']==c:
            assert buy['fee']==0
            raw=Decimal(str(buy['cost']))*1000
            assert abs(raw-round(raw))<Decimal('0.00001')
            signing=round(raw)-52*euros(match[4])
            assert signing>=0 and signing%1000==0
        direct=stamp and [stamp['year'],stamp['day']]==date and not stamp['loan']
        if direct:
            assert stamp['fee']==0 and stamp['wage']==match[4]
            assert stamp['c']==c and stamp['p']==i
            assert signing==euros(stamp['signing'])
        unchanged=not any(e[2:4]==['Verlenging',c] and e[:2]>=date for e in ev)
        fallback=signing is not None and not direct and unchanged and fee is not None
        if fallback:
            assert signing==euros(fee)
        terms[k]=dict(dag_afspraak=pre[k][1] if k in pre else date[1],
                      weekloon_bij_tekenen=euros(match[4]),
                      tekengeld_bij_tekenen=signing if direct or fallback else None,
                      tekengeld_bron='boeking' if direct else 'voorwaarden' if fallback else None)
    assert pre.keys()==keys,(len(keys),len(pre),list(keys-pre.keys())[:5])
    return pre,terms,{(c,i):d for c,i,d in s['school']},s['assets'],dict(s['retired'])

def lineups(y):
    d=read(y,'lineups')
    assert d['perHalf']==20 and not d['missing'] and d['recorded']==len(d['games'])
    for g in d['games']:
        for t in g['teams']:
            c=t['club']
            last[c,y]=max(last[c,y],g['day'])
            starters=[p for p in t['entries'] if p['start']]
            assert len(starters)==5 and sum(p['rating'] for p in starters)/5==t['starting']
            if g['type'] in ('league','wait'):
                games[c,y]+=1
                score[c,y]+=sum(p['rating'] for p in starters)
            for p in t['entries']:
                starts[c,y,p['id']]+=int(p['start'])
                minutes[c,y,p['id']]+=Fraction(str(p['minutes']))
                borrowed[p['owner']!=c,y]+=Fraction(str(p['minutes']))

first,second,summer=read(1,'opening'),read(2,'opening'),read(2,'after-window')
assert [e['day'] for e in [first,second,summer]]==[0,0,27]
assert set(first['clubs'])==set(second['clubs'])==set(summer['clubs']) and len(first['clubs'])==272
for snap in [first,second]:
    assert not any(p.get('owner') for c in snap['clubs'].values() for p in c['roster'])
players=read(1,'players')
grows={(t,p):s for p,s,t in players['graduates']}
tx={(r[5],r[2]):r for r in players['market'] if r[7]!='Huur'}
pre,terms,school,assets,retired=events()
cash=read(1,'cash')
assert not cash['issues'] and cash['checked']==272
def balances():
    with gzip.open(RUN/'kas-1.json.gz') as f:
        record=json.load(f)
    assert record['source']['build']==BUILD and record['source']['seed']==log['seed'] and record['year']==1
    return {r['id']:euros(r['cash']) for r in record['signalen334'] if r['day']==21 and r['phase']=='day'}
day21=balances()
print('Voorcontracten wereld, regulier, extern',len(pre),sum(c in first['clubs'] for c,i in pre),sum(c.startswith('ext') for c,i in pre))
starts,minutes,score,games,borrowed=Counter(),Counter(),Counter(),Counter(),Counter()
last=Counter()
lineups(1)
if complete:
    lineups(2)

rows,details=[],[]
modes={key:Counter() for key in ['zoals 121','minimum per kolom','maximum per kolom']}
clubs=[c for c,r in first['clubs'].items() if r['quality']<55]
assert clubs==[c for c,r in first['clubs'].items() if value({p['id']:p for p in r['roster']})<55]
summer_club={p['id']:(c,p.get('owner',c)) for c,t in summer['clubs'].items() for p in t['roster']}
assert len(summer_club)==sum(len(t['roster']) for t in summer['clubs'].values())
for c in sorted(clubs,key=lambda k:int(k[1:])):
    a,b,d=[{p['id']:p for p in snap['clubs'][c]['roster']} for snap in [first,second,summer]]
    for team,snap in ((a,first),(b,second)):
        r=snap['clubs'][c]
        assert len(team)>=5 and len(team)==len(r['roster'])
        assert float(value(team))==r['quality']
        assert 52*sum(euros(p['weekly']) for p in team.values())==euros(r['annualWages'])
    base=dict(id=c,club=first['clubs'][c]['name'])
    route={}
    for i in b:
        k=c,i
        assert sum([i in a,k in pre,k in tx,k in grows])==1,(c,i)
        if i in a:
            route[i]='bank'
        elif k in pre:
            route[i]='voorcontract'
            assert pre[k][4]==b[i]['weekly']
        elif k in tx:
            t=tx[k]
            assert t[7] in ('Transfer','Transfervrij','Koopoptie') and (t[7]=='Transfervrij')==(t[4]=='free')
            route[i]='vrij' if t[4]=='free' else 'koop'
        else:
            route[i]='eigen_opleiding' if grows[k]==c else 'andere_opleiding'
    a5=best(a)
    b5=best(b,a5)
    d5=best(d,b5)
    def count(u,v):
        new=v-u
        free=sum(route[i]=='vrij' for i in new)
        signed=sum(route[i]=='voorcontract' for i in new)
        return Counter(wissels=len(new),gebleven=len((u-v)&b.keys()),vrij=free,voorcontract=signed,samen=free+signed)
    modes['zoals 121'].update(count(a5,b5))
    variants=[count(u,v) for u,v in product(possible(a),possible(b))]
    for key in variants[0]:
        modes['minimum per kolom'][key]+=min(x[key] for x in variants)
        modes['maximum per kolom'][key]+=max(x[key] for x in variants)
    new=b5-a5
    old=a5-b5
    retained=old&b.keys()
    baseline=mean(Fraction(a[i]['rating']) for i in old) if old else 0
    parts=Counter()
    for i in b5:
        if i in a5:
            parts['blijver']+=Fraction(b[i]['rating']-a[i]['rating'],5)
        else:
            parts[route[i]]+=(b[i]['rating']-baseline)/5
    assert sum(parts.values())==value(b)-value(a)
    books=cash['clubs'][c]['ledger']
    row=dict(**base,begin=value(a),eind=value(b),groei=value(b)-value(a),**count(a5,b5),
             omvang_S1=len(a),omvang_S2=len(b),loon_S1=euros(first['clubs'][c]['annualWages']),
             loon_S2=euros(second['clubs'][c]['annualWages']),
             jaarloon_gebleven=52*sum(euros(b[i]['weekly']) for i in retained),
             hele_selectie_vrij=sum(x=='vrij' for x in route.values()),
             hele_selectie_voorcontract=sum(x=='voorcontract' for x in route.values()),
             kas_begin=euros(books['opening']),kas_d21_signaal=day21.get(c),
             verkoop_voorzieningen=euros(books.get('liquidation',0)),laatste_verkoop=assets.get(c,[None])[0],
             bruto_laatste_verkoop=euros(assets[c][1]) if c in assets else None,
             vertrek_diensten=euros(books.get('serviceExit44',0)),
             boekwaarde_begin=euros(books['balance9']['opening']),boekwaarde_slot=euros(books['balance9']['closing']),
             gelijk_S1=int(len(possible(a))>1),gelijk_S2=int(len(possible(b))>1),
             zonder_beide=value({i:p for i,p in b.items() if route[i] not in ('vrij','voorcontract')}),
             spelers_d27=len(d),huur_d27=sum(bool(p.get('owner')) for p in d.values()),vijf_d27=value(d))
    for cat in ['blijver','bank','eigen_opleiding','andere_opleiding','vrij','voorcontract','koop']:
        row['bijdrage_'+cat]=parts[cat]
    for y in [1,2]:
        row[f'duels_S{y}']=games[c,y] if y==1 or complete else None
        row[f'basis_S{y}']=Fraction(score[c,y],games[c,y]*5) if games[c,y] else None
    rows.append(row)
    free_roster={i for i in b if route[i] in ('vrij','voorcontract')}
    for i in sorted(old|new|free_roster):
        person=b.get(i) or a[i]
        status=route[i] if i in new or i in free_roster else ('behouden' if i in retained else 'vertrokken')
        alt=value({j:p for j,p in b.items() if j!=i}) if i in new else None
        contract=terms[c,i] if status in ('vrij','voorcontract') else {}
        at,owner=summer_club.get(i,(None,None))
        details.append(dict(**base,speler_id=i,naam=person['name'],status=status,vijf_S1=int(i in a5),vijf_S2=int(i in b5),
            rating_S1=a.get(i,{}).get('rating'),rating_S2=b.get(i,{}).get('rating'),
            weekloon_S2=euros(b[i]['weekly']) if i in b else None,
            dag_afspraak=contract.get('dag_afspraak'),
            dag_instroom_S1=tx[c,i][1] if status in ('koop','vrij') else school.get((c,i)),
            koopsom=euros(tx[c,i][6]) if status=='koop' else None,
            weekloon_bij_tekenen=contract.get('weekloon_bij_tekenen'),
            tekengeld_bij_tekenen=contract.get('tekengeld_bij_tekenen'),tekengeld_bron=contract.get('tekengeld_bron'),
            winst_tegen_zesde=value(b)-alt if alt is not None else None,
            d27_club=at,d27_eigenaar=owner,d27_in_vijf=int(i in d5),
            d27_zeker_vijf=int(all(i in v for v in possible(d))),d27_mogelijk_vijf=int(any(i in v for v in possible(d))),
            laatste_duel_S1=last[c,1],starts_S1=starts[c,1,i],minuten_S1=minutes[c,1,i],
            starts_S2=starts[c,2,i] if complete else None,minuten_S2=minutes[c,2,i] if complete else None))
print(modes)

def historic():
    docs=ROOT/'docs'
    old=docs/'meting-3.0/duur241/wissels'
    with (old/'overzicht.csv').open(encoding='utf-8-sig') as f:
        results={r['proef']:r for r in csv.DictReader(f,delimiter=';')}
    with (old/'clubs.csv').open(encoding='utf-8-sig') as f:
        teams=list(csv.DictReader(f,delimiter=';'))
    with (old/'spelers.csv').open(encoding='utf-8-sig') as f:
        people=list(csv.DictReader(f,delimiter=';'))
    other=json.loads((docs/'meting-3.0/markt/vijftalgroei121.json').read_text())['eerste']
    for version in ('2.41','257'):
        t=[r for r in teams if r['proef']==version]
        p=[r for r in people if r['proef']==version]
        count=Counter(k['status'] for k in p)
        assert int(results[version]['clubs'])==len(t)
        assert sum(int(x['wissels']) for x in t)==count['behouden']+count['vertrokken']
        for route,status in [('vrij','vrij'),('voorcontract','voorcontract'),('gebleven','behouden')]:
            assert int(results[version][route])==sum(int(x[route]) for x in t)==count[status]
    results['121']=dict(proef='121',clubs=other['meetbaar'],stijgers=other['gestegen'],groei=other['groei'],
                        wissels=other['wissels'],gebleven=other['ook_gebleven'],
                        vrij=other['bronnen']['vrij']['plaatsen'],voorcontract=other['bronnen']['voorcontract']['plaatsen'])
    results['121']['samen']=results['121']['vrij']+results['121']['voorcontract']
    for file,text in [('wachten-voorcontract42','28 nieuwe spelers in hun beste vijf via een voorcontract'),
                      ('overtal42','60 spelers in dienst die een jaar eerder bij de beste vijf zaten')]:
        doc=(docs/'archief'/f'{file}.md').read_text(encoding='utf-8')
        assert text in doc and ' O' in doc and 'onder 55' in doc
    with gzip.open(docs/'meting-3.0/markt/terugmelding/bron/3715973.json.gz') as f:
        partial=json.load(f)['players']
    assert len(partial)==135 and sum(e['k']=='s' for p in partial for e in p['events'])==111
    assert max(e['d'] for p in partial for e in p['events'])==26
    results['2.42O']=dict(proef='2.42O',clubs=39,gebleven=60,voorcontract=28)
    results[SERIES]=dict(proef=SERIES,clubs=len(rows),stijgers=sum(r['groei']>0 for r in rows),
                        groei=mean(r['groei'] for r in rows),**modes['zoals 121'])
    keys=['proef','clubs','stijgers','groei','wissels','gebleven','vrij','voorcontract','samen']
    return [dict(**{k:results[v].get(k) for k in keys},bron=source) for v,source in (
        ('2.42O','verslagen O, ontbrekende noemers leeg'),('2.41','duur241/wissels'),
        ('121','markt/vijftalgroei121'),('257','duur241/wissels'),(SERIES,'slot'+SERIES+' S1 naar S2'))]

def flow():
    cohort={p[0] for p in first['free']}
    opening=[r for r in players['market'] if r[4]=='free' and r[2] in cohort]
    assert len({r[2] for r in opening})==len(cohort)==len(opening)
    assert all(r[7]=='Transfervrij' and r[6]==0 for r in opening)
    market=read(1,'after-window')
    active={p['id']:c for c,r in market['clubs'].items() for p in r['roster']}
    members={p['id']:c for c,r in second['clubs'].items() for p in r['roster']}
    external={p['id']:p['club'] for p in second['external42']}
    free={p[0] for p in second['free']}
    assert all(sum(i in group for group in (members,external,free,retired))==1 for i in cohort)
    return [dict(speler_id=i,naam=name,dag_inschrijving=day,werkgever=club,d27_regulier=active.get(i),
                 S2_regulier=members.get(i),S2_extern=external.get(i),S2_vrij=int(i in free),gestopt_leeftijd=retired.get(i))
            for y,day,i,name,_,club,*rest in sorted(opening,key=lambda r:(r[1],r[2]))]

def next_opening():
    opening={p['id']:p for p in second['freeRegistration42']}
    assert set(opening)=={p[0] for p in second['free']}
    free={p[0] for p in summer['free']}
    late={p[0] for p in read(1,'last-match')['free']}
    signed={}
    if complete:
        for y,day,i,_,seller,target,amount,kind,_ in read(2,'players')['market']:
            if i in opening and seller=='free' and kind=='Transfervrij' and y==2:
                if i not in signed or day<signed[i][0]:
                    signed[i]=day,target
    records=[]
    for i,p in opening.items():
        prev=p.get('previous',{})
        assert bool(prev)!=bool(p.get('school'))
        origin=prev['club'] if prev else p['school'][0]
        group=('extern' if origin.startswith('ext') else 'club') if prev else 'opleiding'
        records.append(dict(speler_id=i,naam=p['name'],rating=p['rating'],herkomst=group,eerdere_club=origin,
            vertrekreden=prev.get('exit42'),vrij_d172=int(i in late),vrij_d27=int(i in free),
            d27_regulier=summer_club.get(i,(None,None))[0],
            eerste_dag_ondertekening=signed.get(i,(None,None))[0],eerste_werkgever=signed.get(i,(None,None))[1]))
    return records

def overview():
    def total(k):
        return sum(r[k] for r in rows)
    def average(k):
        return mean(r[k] for r in rows if r[k] is not None)
    all_free=[p for p in details if p['status'] in ['vrij','voorcontract']]
    assert len(all_free)==total('hele_selectie_vrij')+total('hele_selectie_voorcontract')
    incoming=[p for p in all_free if p['vijf_S2']]
    held=[p for p in details if p['status']=='behouden']
    assert all(row['duels_S1'] for row in rows)
    assert len(held)==total('gebleven') and len(incoming)==total('samen')
    assert all(p['winst_tegen_zesde'] is not None and p['tekengeld_bij_tekenen'] is not None for p in incoming)
    assert all(t['zonder_beide'] is not None for t in rows)
    assert total('jaarloon_gebleven')==sum(52*p['weekloon_S2'] for p in held)
    v=dict(seed=log['seed'],build=BUILD,gespeelde_seizoenen_in_statistiek=2 if complete else 1,
           wereld_voorcontract=len(pre),extern_voorcontract=sum(c.startswith('ext') for c,i in pre),
           **modes['zoals 121'],clubs=len(rows),
           stijgers=sum(t['groei']>0 for t in rows),dalers=sum(t['groei']<0 for t in rows),
           meer_loon=sum(t['loon_S2']>t['loon_S1'] for t in rows),
           duurder_zonder_groei=sum(t['loon_S2']>t['loon_S1'] and t['groei']<=0 for t in rows),
           clubs_met_transfervrij=sum(bool(t['samen']) for t in rows),
           verlies_bij_weglaten=sum(t['zonder_beide']<t['eind'] for t in rows),
           winst_tegen_zesde=sum(p['winst_tegen_zesde']>0 for p in incoming),
           jaarloon_transfervrij=sum(p['weekloon_S2']*52 for p in incoming),
           bekend_tekengeld=sum(p['tekengeld_bij_tekenen'] is not None for p in incoming),
           tekengeld_bekend_samen=sum(p['tekengeld_bij_tekenen'] or 0 for p in incoming))
    for k in ['begin','eind','groei','basis_S1','zonder_beide','vijf_d27',*[x for x in rows[0] if x.startswith('bijdrage_')]]:
        v[k]=average(k)
    for k in ['loon_S1','loon_S2','jaarloon_gebleven','omvang_S1','omvang_S2','hele_selectie_vrij','hele_selectie_voorcontract']:
        v[k]=total(k)
    for label,group in [('aanwinst',incoming),('behouden',held)]:
        v[label+'_eigen_selectie_d27']=sum(p['d27_club']==p['id'] for p in group)
        v[label+'_vijf_d27']=sum(p['d27_in_vijf'] for p in group)
        v[label+'_zeker_d27']=sum(p['d27_zeker_vijf'] for p in group)
        v[label+'_mogelijk_d27']=sum(p['d27_mogelijk_vijf'] for p in group)
        v[label+'_gestart']=sum(p['starts_S2']>0 for p in group) if complete else None
        v[label+'_gespeeld']=sum(p['minuten_S2']>0 for p in group) if complete else None
    v['gemeten_basis_S2']=sum(bool(r['duels_S2']) for r in rows) if complete else None
    v['basis_S2']=average('basis_S2') if complete and v['gemeten_basis_S2'] else None
    v['groei_en_betere_basis']=sum(t['basis_S2'] is not None and t['basis_S2']>t['basis_S1'] and t['groei']>0 for t in rows) if complete else None
    v['loon_zonder_minuten']=sum(52*p['weekloon_S2'] for p in held if not p['minuten_S2']) if complete else None
    v['huurminuten_alle_clubs_S1']=borrowed[True,1]
    v['minuten_alle_clubs_S1']=borrowed[True,1]+borrowed[False,1]
    v['jaarloon_vrij_buiten_vijf']=52*sum(p['weekloon_S2'] for p in all_free if not p['vijf_S2'])
    v['vrij_na_laatste_duel']=sum(p['status']=='vrij' and p['dag_afspraak']>p['laatste_duel_S1'] for p in incoming)
    v['vrij_gestart_S1']=sum(p['status']=='vrij' and p['starts_S1']>0 for p in incoming)
    v['vrij_minuten_S1']=sum(p['minuten_S1'] for p in incoming if p['status']=='vrij')
    return v

contents={'overzicht':[overview()],'vergelijking':historic(),'clubs':rows,'spelers':details,
          'grens':[dict(volgorde=k,**c) for k,c in modes.items()],'vrije_opening':flow(),'vrije_start2':next_opening()}
OUT.mkdir(parents=True,exist_ok=True)
for category,records in contents.items():
    write(category,records)
