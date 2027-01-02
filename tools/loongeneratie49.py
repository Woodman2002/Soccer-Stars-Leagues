"""Herleid de loonopbouw van de eerste dag tot en met de laatste week.

Lees de individuele, aanvankelijk getekende arbeidsduur. Bereken voor elk
interval opnieuw wie welk deel moest dragen. Vergelijk met de werkelijke
gezamenlijke boeking en controleer de afrekening van de achterstand apart.
"""
from collections import Counter,defaultdict
from pathlib import Path
from fractions import Fraction
import csv
import sys
import gzip
import json
from math import floor,ceil
from contractuitleg49 import load, money, save


def intervals(alljobs,current,files):
    year=current['year']
    parts=[Fraction(x*52).limit_denominator(10000)for x in current['parts']]
    assert parts[0]==0 and parts[-1]==52
    before=current['halves'][0]
    start={x['id']:x for x in before['positions']}
    assert all(not x.get('owner') for x in start.values())
    clubs={x['id']for x in before['clubs']}
    leases={}
    for h in current['halves'][:4]:
        for x in h['positions']:
            if x.get('owner'):
                leases[(x['id'],x['owner'],x['club'],x['start'])]=(x.get('share',1),x['rate'],x.get('stop',172))
    for x in current.get('short',[]):
        k=(x['id'],x['owner'],x['club'],x['start'])
        assert k not in leases and x['start']<x['source'] and 0<=x['share']<=1
        leases[k]=(x['share'],x['rate'],x['stop'])
    window=load(files/f'season-{year}-players.json.gz')
    assert current['build']==window['build'] and window['year']==year
    for x in window['externalFlows42']:
        if x.get('loan') and x['from'] in clubs:
            leases[(x['id'],x['from'],x['to'],x['day'])]=(x['share'],None,172)
    # Het laatste jaar bevat ook personen zonder gebeurtenis in dit seizoen.
    for p in set(start)|set(alljobs):
        events=alljobs.get(p,[])
        history=[e for e in events if e[0]<year and e[2]in ('Contract','Verlenging','Jeugdcontract')]
        present=[e for e in events if e[0]==year]
        x=start.get(p)
        if x:
            t,rate=x['club'],x['rate']
            previous=x.get('signed')
            vintage=previous[1]if previous else history[-1][0]if history else 0
            kind=history[-1][2]if history else 'Start'
            if previous and previous[1]==year:
                kind='Voorcontract' if previous[2]==0 else 'Contract'
        else:
            t,rate,vintage,kind=None,0,None,None
        loan=None
        last=0
        for event in present+[[year,172,'einde',None,0,None]]:
            y,day,route,employer,amount,origin=event[:6]
            assert last<=day<=172,(year,p,last,day,event)
            if day>last:
                earned=rate*(parts[day]-parts[last])
                if loan:
                    payer,share,stop=loan
                    amount_share=max(0,parts[min(day,stop)]-parts[last])*rate*share
                    if payer in clubs and amount_share:
                        yield payer,p,vintage,kind,'huur',amount_share,amount_share/rate
                    earned-=amount_share
                if t in clubs and earned:
                    yield t,p,vintage,kind,'eigen',earned,earned/rate
                last=day
            if route=='einde':
                break
            if route in ('Contract','Verlenging','Jeugdcontract'):
                t=employer
                rate=money(amount)
                vintage=year
                kind=route
                loan=None
            elif route in ('Contract afgelopen','Einde contract','Contract ontbonden','Faillissement'):
                t,rate,loan=None,0,None
            elif route in ('Huur','Verhuur') and (origin in clubs or employer in clubs):
                share,paid,stop=leases[p,origin,employer,day]
                if origin not in clubs:
                    rate=paid
                    t=origin
                    vintage=-1
                    kind='Extern'
                assert t==origin and (paid is None or rate==paid),(year,p,day,t,origin,rate,paid)
                loan=employer,Fraction(str(share)),stop or 172
            elif route in ('Terug na huur','Einde huur'):
                loan=None
            elif route=='Koopoptie' and t!=employer:
                t=employer
                vintage=year
                kind='Koopoptie'
                loan=None


def size(n):
    return '0-4' if n<5 else '5-7' if n<8 else '8-10' if n<=10 else '11+'


def rounded(value):
    return (2*value+1)//2


def payment_range(portion,cost,paid,opening,paid_old):
    # De club betaalt een gezamenlijke factuur. Ken geen prioriteit aan
    # afzonderlijke contracten toe waarvoor het betaalboek die niet kent.
    # De verschuldigde euro wordt voor de hele club afgerond. Een
    # afzonderlijke generatie kan daarom tussen neer- en opwaarts liggen.
    high=min(paid-paid_old,ceil(portion))
    low=max(0,paid-opening-(cost-floor(portion)))
    assert 0<=low<=high<=paid
    return low,high


def settled(files,year,cash):
    # Als het saldo tussentijds nul wordt, kunnen de oorspronkelijke
    # vorderingen niet ook nog in een latere betalingsachterstand zitten.
    low={}
    for (y,key),r in cash.items():
        opening=int(r['achterstand_open'])
        if y==year and opening and int(r['achterstand_slot']) and not int(r['loon_boedel']):
            low[key]=opening
    if low:
        tokens=tuple(b',"'+key.encode()+b'",' for key in low)
        with gzip.open(files/f'continuity-{year}.jsonl.gz')as stream:
            for line in stream:
                if not any(t in line for t in tokens):
                    continue
                row=json.loads(line)
                if row[0]==year and row[3]in low and not row[14]:
                    low[row[3]]=min(low[row[3]],money(row[5]))
                if not any(low.values()):
                    break
    return low


def change(prior,now):
    rows=dict(loonstijging=0,loondaling=0,tijd=0,instroom=0,uitstroom=0)
    for p in set(prior)|set(now):
        before,old=prior.get(p,(0,0))
        after,new=now.get(p,(0,0))
        if not before:
            rows['instroom']+=after
        elif not after:
            rows['uitstroom']-=before
        else:
            same=min(old,new)
            delta=same*(after/new-before/old)
            rows['loonstijging' if delta>0 else 'loondaling']+=delta
            rows['tijd']+=after-before-delta
    assert sum(rows.values())==sum(x[0]for x in now.values())-sum(x[0] for x in prior.values())
    return rows


def readable(row):
    return {k:round(float(v),6)if isinstance(v,Fraction) else v for k,v in row.items()}


def cohort(v):
    return 'buitenlandse huur' if v<0 else 'startvoorraad' if not v else 'S'+str(v)


def analysis_groups(annual,split):
    for topic,axes in [('alle',[]),('klasse',['klasse']),('omvang',['grootte']),('samen',['klasse','grootte'])]:
        total=defaultdict(Counter)
        wages=defaultdict(Counter)
        for x in annual:
            k=(x['jaar'],)+tuple(x[a] for a in axes)
            total[k]['clubs']+=1
            total[k].update({name:x[name]for name in (
              'geboekt','betaald','beginschuld','eindschuld','boedel','spelers','oud_min','oud_max',
              'loonstijging','loondaling','tijd','instroom','uitstroom','betaling_mutatie','afronding') if name in x})
        for x in split:
            k=(x['jaar'],)+tuple(x[a]for a in axes)+(x['generatie'],)
            wages[k]['clubs']+=1
            wages[k].update({name:x[name]for name in ('contractueel','betaald_min','betaald_max','huuraandeel','weken')})
        for mode,groups in (('loonloop',total),('loongeneraties',wages)):
            for keys,values in sorted(groups.items()):
                dim=dict(meetwijze=topic,jaar=keys[0],klasse='',grootte='')
                dim.update(dict(zip(axes,keys[1:])))
                if mode=='loongeneraties':
                    dim['generatie']=keys[-1]
                else:
                    for col in ('loonstijging','loondaling','tijd','instroom','uitstroom','betaling_mutatie','afronding'):
                        values.setdefault(col,'')
                yield mode,readable(dict(**dim,**values))


def analyze(src,files,books,out):
    ledger=load(src/'loonboek.json.gz')
    people={x['id']:x['rows']for x in ledger['people']}
    with (books/'clubs49.csv').open(encoding='utf-8-sig')as f:
        cash={(int(x['jaar']),x['id']):x for x in csv.DictReader(f,delimiter=';')}
    details=[]
    generations=[]
    previous={}
    for year in range(1,ledger['years']+1):
        current=load(src/f'contractbasis-{year}.json.gz')
        assert [current['build'],current['round']]==[ledger['build'],ledger['roundBuild']]
        current['short']=[x for x in ledger.get('short',[])if x['year']==year]
        low=settled(files,year,cash)
        by=defaultdict(Counter)
        weeks=defaultdict(Counter)
        who=defaultdict(lambda:defaultdict(lambda:[0,0]))
        for t,p,generation,kind,payer,amount,duration in intervals(people,current,files):
            by[t][generation,kind,payer]+=amount
            weeks[t][generation]+=duration
            who[t][p][0]+=amount
            who[t][p][1]+=duration
        for t in current['halves'][0]['clubs']:
            code=t['id']
            row=cash[year,code]
            cost,paid,start,end,estate=(int(row[k])for k in ('last','betaald','achterstand_open','achterstand_slot','loon_boedel'))
            assert start+cost==paid+end+estate,(year,code,start,cost,paid,end,estate)
            actual=sum(by[code].values())
            assert cost==rounded(actual),(year,code,cost,float(actual))
            assert t['registered']==int(row['spelers_open'])
            group=dict(jaar=year,id=code,club=t['name'],klasse=t['level'],spelers=t['registered'],grootte=size(t['registered']))
            # Rond uitsluitend de clubfactuur af. Een cohortfractie is
            # geen boeking, dus bewaar de breuk tot de laatste optelling.
            paid_old=max(0,paid-cost,start-low.get(code,start))
            assert paid_old<=min(start,paid)
            for vintage in sorted(weeks[code]):
                sub={k:v for k,v in by[code].items()if k[0]==vintage}
                piece=sum(sub.values())
                hired=sum(v for k,v in sub.items()if k[2]=='huur')
                minimum,maximum=payment_range(piece,cost,paid,start,paid_old)
                generations.append(dict(**group,generatie=cohort(vintage),contractueel=piece,
                    weken=weeks[code][vintage],huuraandeel=hired,betaald_min=minimum,betaald_max=maximum))
            last=cash.get((year-1,code))
            delta={}
            if last:
                assert int(last['achterstand_slot'])==start
                now=who[code]
                old=previous[code]
                delta=change(old,now)
                delta['afronding']=cost-int(last['last'])-sum(delta.values())
                delta['betaling_mutatie']=(paid-cost)-(int(last['betaald'])-int(last['last']))
                assert sum(delta.values())==paid-int(last['betaald'])
            details.append(dict(**group,
                geboekt=cost,betaald=paid,beginschuld=start,eindschuld=end,boedel=estate,berekend=rounded(actual),
                oud_min=paid_old,oud_max=min(start,paid),**delta))
        previous=who
        print(year,len(by),sum(x['betaald']for x in details if x['jaar']==year),flush=True)
    for x in details:
        for name in ('loonstijging','loondaling','tijd','instroom','uitstroom','betaling_mutatie','afronding'):
            x.setdefault(name,0)
    save(out,'looncontrole',map(readable,details))
    save(out,'loonopbouw',map(readable,generations))
    groups=defaultdict(list)
    for mode,x in analysis_groups(details,generations):
        groups[mode].append(x)
    for name,q in groups.items():
        save(out,name,q)


if __name__=='__main__':
    analyze(*(Path(x) for x in sys.argv[1:]))
