"""Genk en drie verwante gevallen, uitsluitend historische reeksen."""
from collections import Counter,defaultdict
import gzip
import json
from pathlib import Path
from statistics import mean
import subprocess
import sys
from degradatie257 import BUILDS, YEARS, eur, save, ordered, own, avg

CASES={'c207':'Genk','c141':'Como','c182':'Lorient','c204':'Union SG'}

def snapshot(source,v,n):
    data=json.loads(subprocess.check_output(['node',Path(__file__).with_suffix('.mjs'),source,str(n),*CASES]))
    assert data['build']==BUILDS[v]
    return data['seen']

def collect(source,v,n,cohort):
    stats={}
    focus={p['id']:p['club'] for p in cohort}
    for i,k in focus.items():
        stats[i]=dict(r=0,yes=0,exit=0,listed=0,sport=0,review=0,agreed=0,rejected=Counter(),talk=set(),held=[],offer=[],chosen=[])
    # Limit the logs to reviews of players employed by the four clubs on day zero.
    prefix=tuple(b'"event":"'+x+b'"' for x in (b'retention',b'renewal',b'negotiation',b'transfer-proposal',b'pre-offer',b'pre-decision'))
    with gzip.open(source/'sim-23901-20'/f'season-{n}-events.jsonl.gz') as f:
        for line in f:
            pos=line.find(b'"event":',0,60)
            if pos<0 or not line.startswith(prefix,pos):
                continue
            start=line.find(b'"player":"',pos,150)
            if start<0:
                continue
            i=line[start+10:line.find(b'"',start+10)].decode()
            if i not in focus:
                continue
            a=json.loads(line)
            assert a['player']==i and a['year']==n
            c=a['club']
            q=a['event']
            r=stats[i]
            k=focus[i]
            if q=='retention' and c==k:
                r['r']+=1
                r['yes']+=int(bool(a.get('retain')))
                r['exit']+=int(bool(a.get('exit')))
                r['listed']+=int(bool(a.get('listed')))
            if q=='renewal' and c==k:
                r['review']+=1
                r['agreed']+=int(bool(a.get('accepted')))
                variants=(a.get('review') or {}).get('variants44') or []
                if any('competitieniveau past niet' in (v.get('reason') or '') for v in variants):
                    r['sport']+=1
            if q=='negotiation' and a.get('owner')==k and c!=k:
                r['talk'].add(c)
                if not a.get('accepted'):
                    r['rejected'][a.get('rejection') or '?']+=1
            if q in ('transfer-proposal','pre-offer') and a.get('prior')==k:
                if a.get('held') or a.get('submitted'):
                    r['held' if q=='transfer-proposal' else 'offer'].append([a['day'],c,eur(a.get('fee')),eur(a.get('weekly'))])
            if q=='pre-decision' and c==k and a.get('winner'):
                r['chosen'].append([a['day'],a['winner']])
    for r in stats.values():
        r['talk']=sorted(r['talk'])
    return stats
def clean(rows):
    return ' / '.join(' '.join(map(str,row)) for row in rows)

def analyse(source,v,out):
    base=source/'sim-23901-20'
    h=json.loads(subprocess.check_output(['node',Path(__file__).with_suffix('.mjs'),source,'history',*CASES]))
    assert h['build']==BUILDS[v]
    def read(n,key):
        x=json.load(gzip.open(base/f'season-{n}-{key}.json.gz'))
        assert (x['year'],x['build'],x['seed'])==(n,BUILDS[v],23901)
        return x
    openings={y:read(y,'opening')['clubs'] for y in range(1,12)}
    def club(k):
        return openings[1].get(k,{}).get('name') or k
    def past(i,n,k):
        return [e for e in h['people'].get(i,[]) if e[0]==n and e[3]==k]
    for n in YEARS:
        cohort=snapshot(source,v,n)
        decisions=collect(source,v,n,cohort)
        d27=read(n,'after-window')['clubs']
        ledger=read(n,'cash')['clubs']
        matches=read(n,'lineups')
        market=read(n,'players')['market']
        games=defaultdict(list)
        used=defaultdict(float)
        starts=Counter()
        for f in matches['games']:
            if f['type']!='league' or f.get('quick'):
                continue
            assert len(f['teams'])==2
            for side,t in enumerate(f['teams']):
                u=f['teams'][1-side]
                k=t['club']
                assert sum(bool(p['start']) for p in t['entries'])==5
                starters=[]
                mass=0
                total=0
                rental=0
                for p in t['entries']:
                    if p['start']:
                        starters.append(p['id'])
                        starts[k,p['id']]+=1
                    m=p['minutes']
                    mass+=m*p['rating']
                    total+=m
                    rental+=m*(p['owner']!=k)
                    used[k,p['id']]+=m
                row=dict(proef=v,jaar=n,id=k,club=club(k),duel=f['id'],dag=f['day'],tegen=u['name'],
                 top=t['top'],tegen_top=u['top'],basis=t['starting'],actueel=t['effective'],tegen_basis=u['starting'],
                 tegen_actueel=u['effective'],trainer=t['manager'],tegen_trainer=u['manager'],fit=t['fit'],bank=t['bench'],
                 gewogen=round(mass/total,6),huur=round(rental,3),minuten=round(total,3),voor=f['score'][side],
                 tegendoel=f['score'][1-side],starters=' '.join(starters))
                games[k].append(row)
                if k in CASES:
                    out['duels'].append(row)
        for k,g in games.items():
            division,rank,sport,assigned=h['seasons'][n-1][k]
            assert division==d27[k]['division'] and rank
            money=ledger[k]['ledger']
            def part(key):
                return eur(money.get(key))
            basepay=sum(part(key) for key in ('rights','sponsor20','gate','merit','cup','europe'))
            own27=ordered(own(d27[k]).values())
            roster=ordered(d27[k]['roster'])
            r=dict(proef=v,jaar=n,id=k,club=club(k),land=d27[k]['country'],niveau=division,plaats=rank,sport=sport,volgend=assigned,
                duels=len(g),w=sum(x['voor']>x['tegendoel'] for x in g),g=sum(x['voor']==x['tegendoel'] for x in g),
                v=sum(x['voor']<x['tegendoel'] for x in g),saldo=sum(x['voor']-x['tegendoel'] for x in g),
                eigen=len(own27),gehuurd=len(roster)-len(own27),sterkte27=avg(roster[:5],5),eigen27=avg(own27[:5],5),bank27=avg(roster[5:]),
                tv=part('rights'),sponsor=part('sponsor20'),kaarten=part('gate'),eindstand=part('merit'),beker=part('cup'),europa=part('europe'),
                zes_posten=basepay,loon=part('playerCost11'),betaald=part('payroll'),achterstal=eur(money['balance9'].get('playerDue')),
                kas_begin=part('opening'),kas_eind=part('closing'),resultaat=eur(money['balance9']['profit']),
                inkoop=part('signings'),verkoop=part('sales'),verkoop_bezit=part('liquidation'),
                capaciteit=eur(openings[n][k]['annualCapacity']),loon_open=eur(openings[n][k]['annualWages']))
            for col in ('top','tegen_top','basis','actueel','tegen_basis','tegen_actueel','trainer','tegen_trainer','fit','bank','gewogen'):
                r[col]=round(mean(x[col] for x in g),5)
            for col,z in (('top','top'),('basis','basis'),('actueel','actueel')):
                r['verschil_'+col]=round(mean(x[z]-x['tegen_'+z] for x in g),5)
            r['huurminuten']=round(sum(x['huur'] for x in g),2)
            r['minuten']=round(sum(x['minuten'] for x in g),2)
            out['clubjaren'].append(r)
        for k,name in CASES.items():
            assert club(k)==name
            home=own(openings[n][k])
            people=[p for p in cohort if p['club']==k]
            assert home.keys()=={p['id'] for p in people}
            current={p['id']:p for p in d27[k]['roster']}
            ranks={p['id']:j+1 for j,p in enumerate(ordered(home.values()))}
            mids={p['id']:j+1 for j,p in enumerate(ordered(current.values()))}
            annual=home.keys()|current.keys()|{i for a,i in used if a==k and used[a,i]>0}
            for i in sorted(annual):
                op,summer=home.get(i,{}),current.get(i,{})
                z=next((x for x in people if x['id']==i),{})
                a=decisions.get(i,{})
                if op:
                    assert (z['level'],z['rating'],eur(z['weekly']))==(openings[n][k]['division'],op['rating'],eur(op['weekly']))
                def display(key):
                    return round(z[key],4) if key in z else None
                tx=[q for q in market if q[0]==n and q[2]==i and k in q[4:6]]
                moves=[[q[1],q[7],club(q[4]),club(q[5]),eur(q[6])] for q in sorted(tx,key=lambda m:m[1])]
                logs=past(i,n,k)
                linked=own(openings[n+1][k]).get(i)
                other=next((club(j) for j,t in openings[n+1].items() if any(p['id']==i for p in t['roster'])),None)
                row=dict(proef=v,jaar=n,id=k,club=name,speler=i,naam=op.get('name') or summer.get('name') or (tx[0][3] if tx else ''),
                 rang_open=ranks.get(i),rating=op.get('rating'),leeftijd=op.get('age'),contract=op.get('contract'),
                 week=eur(op.get('weekly')) if op else None,beding=z.get('adjust'),referentie=eur(z.get('ref')) if z else None,
                 verandering=z.get('moved'),binding=display('loyal'),ambitie=display('ambition'),thuis=display('home'),
                 familie=z.get('family'),vertrouwen=display('trust'),promotie=z.get('promotion'),
                 stap=display('step'),eis=z.get('hard'),druk=display('pressure'),wil_hoger=z.get('leave'),
                 druk_zonder_binding=display('blindPressure'),wil_zonder_binding=z.get('blind'),oorzaak_toets=z.get('reason'),
                 vraag=z.get('want'),oorzaak=z.get('why'),status=z.get('status'),weigert=z.get('noRenew'),
                 behoudstoets=a.get('r'),behouden=a.get('yes'),vertrek=a.get('exit'),lijst=a.get('listed'),verlengtoets=a.get('review'),
                 akkoord=a.get('agreed'),niveau_blokkeert=a.get('sport'),gesprek=len(a['talk']) if a else None,
                 afwijzing=clean(sorted(a.get('rejected',{}).items())),biedingen=clean(a.get('held',[])),
                 voorcontracten=clean(a.get('offer',[])),gekozen=clean(a.get('chosen',[])),
                 bijgetekend=clean([[e[1],eur(e[4]),e[5]] for e in logs if e[2]=='Verlenging']),
                 verloop=clean([[e[1],e[2],e[5] if len(e)>5 else '',e[6] if len(e)>6 else ''] for e in logs if e[2]!='Verlenging']),
                 transfers=clean(moves),rang27=mids.get(i),rating27=summer.get('rating'),eigenaar=summer.get('owner'),week27=eur(summer.get('weekly')) if summer else None,
                 weekaandeel=eur(summer['weekly']*summer.get('share',1)) if summer else None,basis=starts[k,i],minuten=round(used[k,i],2),
                 volgende=other,contract_na=linked.get('contract') if linked else None,week_na=eur(linked['weekly']) if linked else None)
                out['spelers'].append(row)
        print(v,n,len(games),sum(r['review'] for r in decisions.values()),flush=True)
def main(a,b,dest):
    if not __debug__:
        raise SystemExit('Voer uit zonder -O.')
    out=defaultdict(list)
    for v,path in [(257,a),(121,b)]:
        analyse(path,v,out)
    dest.mkdir(exist_ok=True,parents=True)
    for f,rows in out.items():
        rows.sort(key=lambda r:(r['proef'],int(r['id'][1:]),r['jaar'],r.get('dag',0),r.get('speler','')))
        save(dest,f+'.csv.gz',rows)
        print(f,len(rows),flush=True)

if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))

