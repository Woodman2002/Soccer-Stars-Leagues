"""Vergelijk het openingsaanbod met transacties en geldige medebiedingen tot dag 26."""
import sys,gzip,json,csv
from collections import Counter
from pathlib import Path
from statistics import median

def measure(folder):
    def load(phase):
        with gzip.open(folder/f'season-1-{phase}.json.gz') as f:return json.load(f)
    start,end=load('opening'),load('deadline')
    assert start['build']==end['build'] and start['seed']==end['seed'] and start['day']==0 and end['day']==27
    pool={p['id']:p for p in start['freeRegistration42']}
    assert len(pool)==len(start['free'])
    left={p[0] for p in end['free']}
    histories={pid:[] for pid in pool}
    def name(cid):
        return start['clubs'].get(cid,{}).get('name',cid)
    with gzip.open(folder/'season-1-events.jsonl.gz') as f:
        for line in f:
            if b'"event":"fee-opening"' in line:continue
            if b'"day":28,"event":' in line[:55]:break
            x=json.loads(line)
            if x['day']>26:break
            if x.get('player') not in pool:continue
            h=histories[x['player']]
            if h and h[-1]['event']=='signed':continue
            if x['event'] in ['follow','free-proposal','negotiation','international-terms','live-choices44','signed']:
                h.append(x)
    results=[]
    for pid,p in pool.items():
        h=histories[pid]
        choose=lambda k:[x for x in h if x['event']==k]
        sign=choose('signed')
        assert len(sign)<=1
        contract=sign[0] if sign else {}
        winner=contract.get('club')
        assert not sign or contract['contract']==0
        assert bool(sign)==(pid not in left),(pid,p['name'],pid in left,contract)
        followers={x['club'] for x in choose('follow')}
        negotiations=choose('negotiation')+choose('international-terms')
        judged={x['club'] for x in negotiations}
        proposed=[x for x in choose('free-proposal') if x['held']]
        submitted={x['club'] for x in proposed}
        # Some transactions are concluded directly rather than held for comparison.
        if sign:submitted.add(winner)
        actual={x['club'] for z in choose('live-choices44') for x in z['bids'] if x['owner']=='free' and x['valid']}
        first=min([x['day'] for x in proposed]+[x['day'] for x in sign],default=None)
        day=contract.get('day')
        wage,fee=contract.get('weekly'),contract.get('signing')
        results.append(dict(id=pid,naam=p['name'],niveau=p['rating'],leeftijd=p['age'],
            vorige=name(p['previous']['club']),reden=p['previous'].get('exit42','onbekend'),
            gevolgd=len(followers),beoordeeld=len(judged),overige_volgers=len(followers-{winner}),
            concreet_inclusief_ondertekening=len(submitted),geldig_bij_vergelijking=len(actual),
            eerste_bod=first,tekendag=day,uitkomst=name(winner) if sign else 'vrij',
            diezelfde_dag=int(bool(sign) and day==first),weekloon=round(1000*wage) if sign else None,
            tekengeld=round(1000*fee) if sign else None,jaren=contract.get('years'),
            pakket=round(1000*(wage*52*contract['years']+fee)) if sign else None,
            volgers=' / '.join(sorted(map(name,followers))),bieders=' / '.join(sorted(map(name,submitted))),
            geweigerd=' / '.join(f'{k} ({v})' for k,v in Counter(x.get('reason') or x.get('rejection') or 'onbekend' for x in negotiations if not x.get('accepted')).items())))
    return start,results,histories

def report(dst,key,folder):
    start,rows,histories=measure(folder)
    with (dst/(key+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        out=csv.DictWriter(f,fieldnames=rows[0],delimiter=';')
        out.writeheader();out.writerows(rows)
    paid=[x for x in rows if x['tekendag'] is not None]
    rivals=sum(x['overige_volgers']>0 for x in paid)
    direct=sum(x['diezelfde_dag'] and x['concreet_inclusief_ondertekening']==1 for x in paid)
    exact=sum(x['geldig_bij_vergelijking']>1 for x in paid)
    print(key,start['build'],len(rows),len(paid),rivals,direct,exact,median(x['tekendag'] for x in paid))
    return rows,start,histories
if __name__=='__main__':
    dst=Path(sys.argv[1])
    dst.mkdir(exist_ok=True,parents=True)
    for arg in sys.argv[2:]:
        key,folder=arg.split('=',1)
        report(dst,key,Path(folder))
