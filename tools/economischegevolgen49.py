"""Vergelijk clubjaren uit één wereld. Draai na geldverschuiving49.py.
python3 tools/economischegevolgen49.py SIMULATIE BRONNEN VERGELIJKING
Een gemeten verandering is geen schatting van een zuiver oorzakelijk effect.
"""
from collections import defaultdict, Counter
from statistics import median
from math import hypot
from pathlib import Path
import sys
from geldverloop49 import rows,write,read

BASE='kas_open lonen_jaar kwaliteit selectie'.split()
OUTCOMES='rechten locatie sponsor plaats overgang duels_geld beker premie_eu europa_thuis baten inkomsten lonen_jaar spelersloon loonruimte trainer staf onderhoud exploitatie regulier verkoop aankoop investering kas_slot resultaat loon_slot'.split()

def relative(a,b):
    if a is None or b is None:return 0 if a==b else 1
    return abs(a-b)/(abs(a)+abs(b)) if a or b else 0

def distance(a,b):
    return hypot(*(relative(a[k],b[k])for k in BASE))

def med(values):
    xs=[x for x in values if x!=None]
    return round(median(xs),6) if xs else None

def read_clubs(folder,out):
    agenda={(x['jaar'],x['id']):x for x in rows(folder/'clubs49.csv')}
    data={}
    for x in rows(out/'clubs.csv'):
        key=x['jaar'],x['id']
        a=agenda[key]
        for k in ('club','land','klasse','volgend','rechten','sponsor','overgang'):assert a[k]==x[k],(key,k)
        for k in ('kwaliteit','volgende_vijf'):
            if x[k]!=None:x[k]=float(x[k])
        data[key]=x
    assert len(agenda)==len(data)
    return data

def occurrences(current,following):
    kinds=[]
    for move in ('promotie','degradatie'):
        if current[move]:kinds.append(move)
    if 'geweigerd' in str(current['jaarbesluit']):kinds.append('licentie geweigerd')
    if not current['inschrijving']:kinds.append('inschrijving gemist')
    if current['boedel']:kinds.append('faillissement')
    if current['europa'] and not following['europa']:kinds.append('Europa weggevallen')
    if not current['europa'] and following['europa']:kinds.append('Europa erbij')
    return kinds

def compare(kind,target,after,other,later):
    if other['klasse']!=target['klasse'] or other['id']==target['id']:return False
    if not other['inschrijving'] or other['boedel'] or later['boedel']:return False
    if kind=='licentie geweigerd':
        return 'geweigerd' not in str(other['jaarbesluit']) and other['promotie']
    if kind.startswith('Europa ') and later['klasse']!=after['klasse']:return False
    if kind=='Europa erbij':return not other['europa'] and not later['europa']
    if kind=='Europa weggevallen':return other['europa'] and later['europa']
    return other['volgend']==other['klasse']==later['klasse']

def matches(data,n):
    table=defaultdict(list)
    for (year,id),x in data.items():table[year,x['klasse']].append(x)
    for (year,id),target in data.items():
        if year==n:continue
        after=data.get((year+1,id))
        assert after is not None
        for kind in occurrences(target,after):
            choices=[o for o in table[year,target['klasse']] if
                compare(kind,target,after,o,data[year+1,o['id']])]
            local=[o for o in choices if o['land']==target['land']]
            # In another association the winning waiter can be the only
            # comparable licence holder. Preserve the country distinction.
            options=local or choices
            mate=min(options,key=lambda o:(distance(target,o),o['id']),default=None)
            scope='zelfde land' if local else 'ander land' if options else 'geen vergelijking'
            state=dict(jaar=year,gebeurtenis=kind,id=id,club=target['club'],land=target['land'],klasse=target['klasse'],
                volgend=target['volgend'],feitelijk=after['klasse'],selectie=target['selectie'],gespeeld=target['gespeeld'],boedel=target['boedel'],
                boedel_na=after['boedel'],zelfde_club=int(not target['boedel'] and not after['boedel'] and target['club']==after['club']),uitspraak=target['jaarbesluit'],europa=target['europa'],europa_na=after['europa'],
                kandidaten=len(options),bereik=scope,ander_id=mate['id'] if mate else None,ander=mate['club'] if mate else None,
                ander_land=mate['land']if mate else None,afstand=round(distance(target,mate),5)if mate else None)
            for k in BASE:
                state['begin_'+k]=target[k]
                state['ander_'+k]=mate[k] if mate else None
            previous=data.get((year-1,id))
            peer_prev=data.get((year-1,mate['id'])) if mate else None
            peer_next=data.get((year+1,mate['id'])) if mate else None
            for k in OUTCOMES:
                delta=after[k]-target[k]
                state['delta_'+k]=delta
                state['ander_delta_'+k]=peer_next[k]-mate[k] if mate else None
                state['verschil_'+k]=delta-state['ander_delta_'+k] if mate else None
                if k in ('baten','inkomsten','regulier','spelersloon','kas_slot'):
                    state['vooraf_'+k]=(target[k]-previous[k])-(mate[k]-peer_prev[k])if previous and peer_prev else None
            yield state

def summarize(items):
    groups=defaultdict(list)
    for x in items:
        for period in (str(x['jaar']),'alle'):
            groups[period,x['gebeurtenis'],'alle'].append(x)
            groups[period,x['gebeurtenis'],x['bereik']].append(x)
            if x['zelfde_club'] and x['bereik']=='zelfde land':
                groups[period,x['gebeurtenis'],'zelfde land, doorgaande clubs'].append(x)
    for (year,kind,scope),xs in sorted(groups.items()):
        matched=[x for x in xs if x['ander_id']]
        record=dict(jaar=year,gebeurtenis=kind,bereik=scope,gevallen=len(xs),clubs=len({x['id']for x in xs}),
            doorgaand=sum(x['zelfde_club']for x in xs),gekoppeld=len(matched),andere_clubs=len({x['ander_id']for x in matched}),
            met_verleden=sum(x['vooraf_baten']!=None for x in xs),afstand=med(x['afstand']for x in matched))
        for k in OUTCOMES:
            record['delta_'+k]=med(x['delta_'+k]for x in xs)
            record['verschil_'+k]=med(x['verschil_'+k]for x in matched)
            if 'vooraf_'+k in xs[0]:record['vooraf_'+k]=med(x['vooraf_'+k]for x in matched)
        yield record

def losers(source,data,n,build):
    # A decisive played fixture contributes once. Test the actual
    # published earnings on this fixture, independently of year-end rank.
    for year in range(1,n+1):
        archive=read(source/f'duels-{year}.json.gz')
        assert archive['build']==build and archive['year']==year
        for f in archive['results']:
            if f['type']=='intl' or f.get('forfeit') or f.get('withdrawn'):continue
            if (year,f['h'])not in data or (year,f['a'])not in data:continue
            if f['sc'][0]==f['sc'][1]:continue
            idx=int(f['sc'][0]>f['sc'][1])
            teams=[data[year,f[k]]for k in ('h','a')]
            loser,winner=teams[idx],teams[1-idx]
            prizes=f.get('prizes')or [0,0]
            key=dict(jaar=year,duel=f['id'],dag=f['day'],soort=f['type'],land=loser['land'],klasse=loser['klasse'],
                winnaar=winner['id'],verliezer=loser['id'],thuis=int(idx==0),afstand=round(distance(loser,winner),5),
                kwaliteitsverschil=None if any(x['kwaliteit']is None for x in teams)else round(loser['kwaliteit']-winner['kwaliteit'],3),
                premie_verschil=round(1000*(prizes[idx]-prizes[1-idx])),
                eindstand_verschil=loser['plaats']-winner['plaats'],
                kas_vooraf=loser['kas_open']-winner['kas_open'],loonsom_vooraf=loser['lonen_jaar']-winner['lonen_jaar'])
            yield key

def results(rows):
    groups=defaultdict(list)
    for x in rows:
        for position in ('alle','thuis' if x['thuis'] else 'uit'):
            groups[x['jaar'],x['soort'],position].append(x)
    for (year,kind,home),xs in sorted(groups.items()):
        # Define the nearer half using only the two opening profiles.
        threshold=med(x['afstand']for x in xs)
        for label,items in [('alle',xs),('nabije helft',[x for x in xs if x['afstand']<=threshold])]:
            yield dict(jaar=year,soort=kind,verliezer=home,vergelijking=label,duels=len(items),
                verliezers=len({x['verliezer']for x in items}),afstand=med(x['afstand']for x in items),
                kwaliteit=med(x['kwaliteitsverschil']for x in items),kas=med(x['kas_vooraf']for x in items),
                loon=med(x['loonsom_vooraf']for x in items),premie=med(x['premie_verschil']for x in items),
                premie_totaal=sum(x['premie_verschil']for x in items),eindstand=med(x['eindstand_verschil']for x in items))

def run(source,folder,out):
    data=read_clubs(folder,out)
    n=max(k[0]for k in data)
    builds={x['worker']for x in rows(out/'jaren.csv')}
    assert len(builds)==1
    events=list(matches(data,n));scores=list(losers(source,data,n,builds.pop()))
    assert len({(x['jaar'],x['duel'])for x in scores})==len(scores)
    for name,q in [('gebeurtenissen',events),('gevolgen',list(summarize(events))),('nederlagen',scores),
                   ('premieverschil',list(results(scores)))]:
        write(out/(name+'.csv'),q)
    print(n,len(events),len(scores),Counter(x['gebeurtenis']for x in events))

if __name__=='__main__':run(*map(Path,sys.argv[1:4]))
