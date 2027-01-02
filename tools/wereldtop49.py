"""Vergelijk de hele spelersgroep, de sterkste vijf en de feitelijke opstellingen.

python3 tools/wereldtop49.py OPENINGEN.jsonl SELECTIES11 SPELERS44 UIT
De groepen worden uitsluitend na de wedstrijden toegepast.
"""
from argparse import ArgumentParser
from collections import defaultdict, Counter
from itertools import groupby
from pathlib import Path
from statistics import mean
import csv,gzip,json
from geldverloop49 import rows,write

LEVELS=(0,55,70,85,90,93,95)
def level(q):
    return next(x for x in reversed(LEVELS)if q>=x)

def best(roster):
    # Split exactly tied places. No ordering by name, ID, or later outcome.
    counts=Counter(p['rating'] for p in roster)
    left=5
    shares={}
    for q,n in sorted(counts.items(),reverse=True):
        shares[q]=min(left,n)/n
        left-=min(left,n)
    out={p['id']:shares[p['rating']]for p in roster}
    assert abs(sum(out.values())-min(5,len(roster)))<1e-6
    return out

def occupancy(file,universe):
    groups=defaultdict(Counter)
    starters=defaultdict(set)
    eligible=defaultdict(set)
    fixtures=set()
    with gzip.open(file,'rt',encoding='utf-8-sig',newline='')as f:
        r=csv.DictReader(f,delimiter=';')
        league=(x for x in r if x['type']=='league' and int(x['jaar'])in universe)
        for key,part in groupby(league,lambda x:(int(x['jaar']),x['duel'],x['club'])):
            assert key not in fixtures,key
            fixtures.add(key)
            players=list(part)
            assert len(players)==len({p['id']for p in players})==int(players[0]['aantal'])
            assert sum(p['basis']=='True' for p in players)==5
            assert sum(p['beschikbaar']=='True'for p in players)==int(players[0]['inzetbaar'])
            for p in players:
                ready=p['beschikbaar']=='True'
                started=p['basis']=='True'
                assert ready or not started and not float(p['minuten'])
                y,q,i=key[0],level(int(p['rating'])),p['id']
                entry=groups[y,q]
                entry['selectie']+=1
                entry['inzetbaar']+=ready
                entry['basis']+=started
                entry['ingevallen']+=int(not started and float(p['minuten'])>0)
                entry['ongebruikt']+=int(ready and not started and not float(p['minuten']))
                entry['minuten']+=float(p['minuten'])
                if ready:eligible[y,q].add(i)
                if started:starters[y,q].add(i)
    for (y,q),a in sorted(groups.items()):
        assert a['basis']+a['ingevallen']+a['ongebruikt']==a['inzetbaar']
        a['minuten']=round(a['minuten'],3)
        yield dict(jaar=y,vanaf=q,**a,verschillende_inzetbaar=len(eligible[y,q]),verschillende_starters=len(starters[y,q]))

def openings(report,teams):
    allpeople={}
    for rec in report:
        y=rec['year']
        assert y==len(allpeople)+1
        data={p['id']:p for p in rec['players']}
        assert len(data)==len(rec['players'])
        clubs=defaultdict(list)
        for i,p in data.items():
            assert p['year']==y and len(p['attrs'])==4 and p['rating']==(sum(p['attrs'])+2)//4
            if p['desk']=='club':clubs[p['employer']].append(p)
        weights={pid:v for roster in clubs.values()for pid,v in best(roster).items()}
        assert abs(sum(weights.values())-sum(min(5,len(a))for a in clubs.values()))<1e-6
        for i,p in data.items():p['share']=weights.get(i,0)
        allpeople[y]=data
        for q in LEVELS:
            a=[p for p in data.values()if level(p['rating'])==q]
            teams.append(dict(opening=y,vanaf=q,wereld=len(a),clubs=sum(p['desk']=='club'for p in a),
                extern=sum(p['desk']=='extern'for p in a),vrij=sum(p['desk']=='vrij'for p in a),
                fit_bij_clubs=sum(p['fit']and p['desk']=='club'for p in a),
                sterkste_vijf=round(sum(p['share']for p in a),5)))
    return allpeople

def analyse(file,selection,observer,out):
    ledger=rows(observer/'spelers44-wereld.csv')
    report=list(map(json.loads,file.read_text().splitlines()))
    assert len({(r['build'],r['seed'])for r in report})==1
    assert len(ledger)==len(report)
    assert json.load(gzip.open(selection/'selectie-before-1-0.json.gz'))['build']==report[0]['build']
    teams=[]
    state=openings(report,teams)
    end=len(state)
    for year,people in state.items():
        check=ledger[year-1]
        assert len(people)==check['prof en vrij']
        for q in (85,90,93,95):assert sum(p['rating']>=q for p in people.values())==check[str(q)+'+']
    lines=list(occupancy(selection/'opstellingen.csv.gz',range(1,end)))
    top=[]
    for y,people in state.items():
        for q in (90,93,95):
            chosen=[p for p in people.values()if p['rating']>=q]
            attrs=[p['attrs']for p in chosen]
            top.append(dict(opening=y,grens=q,wereld=len(chosen),vrij=sum(p['desk']=='vrij'for p in chosen),
                extern=sum(p['desk']=='extern' for p in chosen),speelbaar=sum(p['desk']=='club'for p in chosen),
                vijf=round(sum(p['share']for p in chosen),5),opleiding=sum(bool(p.get('entry'))for p in chosen),
                **{k:round(mean(a[i]for a in attrs),3) if attrs else None for i,k in enumerate(['kracht','precisie','massa','conditie'])},
                alle_vier=sum(min(a)>=q for a in attrs),een_op_99=sum(max(a)==99 for a in attrs)))
    archive={p['speler']:p for p in rows(observer/'spelers44-uitstroom.csv')}
    history=[]
    # Count each individual only once in the incoming or outgoing set.
    # A player dropping and regaining a level inside the interval stays
    # in the retained group but is not continuously above the threshold.
    for span in range(1,end):
        for start in range(1,end-span+1):
            stop=start+span
            for q in (90,93,95):
                high=lambda y:{i for i,p in state[y].items()if p['rating']>=q}
                a,b=high(start),high(stop)
                retired={i for i in a-b if i not in state[stop]}
                assert all(i in archive and start<=archive[i]['jaar']<stop for i in retired)
                years=[high(y)for y in range(start,stop+1)]
                earlier=set().union(*(high(y)for y in range(1,start)))
                now=b-a
                returned=now&earlier
                grown=(now-returned)&state[start].keys()
                entering=now-returned-grown
                assert len(a)-len(retired)-len((a-b)-retired)+len(returned)+len(grown)+len(entering)==len(b)
                history.append(dict(van=start,tot=stop,duur=span,grens=q,begin=len(a),behoud=len(a&b),
                    voortdurend=len(set.intersection(*years)),weg=len(retired),terugval=len((a-b)-retired),
                    terugkeer=len(returned),gegroeid=len(grown),nieuwe_instroom=len(entering),
                    vanuit_opleiding=sum(bool(state[stop][i].get('entry'))for i in now),slot=len(b)))
    # Follow the same people from the same observation age. No row for
    # a duration that exceeds the data. Free agents remain in the world.
    generations=[]
    for q in (90,93,95):
        cohorts=defaultdict(list)
        previous=set()
        for year in range(1,end+1):
            for i,p in state[year].items():
                if p['rating']<q or i in previous:continue
                previous.add(i)
                cohorts[year].append(i)
        for year,ids in sorted(cohorts.items()):
            for span in range(end-year+1):
                stop=year+span
                current=[state[stop][i] for i in ids if i in state[stop]]
                retained=[p for p in current if p['rating']>=q]
                young=sum(bool(state[year][i].get('entry'))for i in ids)
                generations.append(dict(eerste=year,duur=span,tot=stop,grens=q,aantal=len(ids),
                    leeftijd_bij_instroom=round(mean(state[year][i]['age']for i in ids),2),
                    lichting=young,behoud=len(retained),terugval=len(current)-len(retained),
                    vertrokken=len(ids)-len(current),in_de_vijf=round(sum(p['share']for p in retained),5)))
    out.mkdir(parents=True,exist_ok=True)
    for name,group in [('groepen',teams),('competitie',lines),('vaardigheden',top),('overgang',history),('generaties',generations)]:
        write(out/(name+'.csv'),group)
    # Smaller audit extract. Includes individuals below the threshold
    # before or after their highest opening and actual ages at the time.
    ids={i for people in state.values()for i,p in people.items()if p['rating']>=85}
    individuals=[]
    for y,people in state.items():
        for i in sorted(ids&people.keys()):
            p=people[i]
            individuals.append(dict(jaar=y,id=i,naam=p['name'],leeftijd=p['age'],geboren=p.get('birth'),
                status=p['desk'],club=p['employer'],lichting=p.get('entry'),instroom=p.get('entryRating'),
                rating=p['rating'],kracht=p['attrs'][0],precisie=p['attrs'][1],massa=p['attrs'][2],conditie=p['attrs'][3],
                bij_de_vijf=round(p['share'],5),einde=archive.get(i,{}).get('jaar')))
    write(out/'personen.csv',individuals)
    print(report[0]['build'],end,len(ids),'personen ooit 85+',sum(r['basis']for r in lines),'competitiestarts')

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    for key in ('file','selection','observer','out'):args.add_argument(key,type=Path)
    analyse(**vars(args.parse_args()))
