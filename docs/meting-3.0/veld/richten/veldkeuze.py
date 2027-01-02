"""Controleer de borden van de kruising tegen de volledige, bewaarde partijen."""
import csv
import gzip
import hashlib
import json
from pathlib import Path
from statistics import mean
import sys

root=Path(__file__).resolve().parent
archive=root/'na.jsonl.gz'
with gzip.open(root/'lezen.jsonl.gz','rt') as f:
    meta=json.loads(next(f))
    cases=[json.loads(line) for line in f]
assert meta['archive']==hashlib.sha256(archive.read_bytes()).hexdigest()
assert meta['start']==23901 and meta['amount']==4 and len(cases)==48
reference={}
with gzip.open(archive,'rt') as f:
    for line in f:
        obj=json.loads(line)
        if 'mode' in obj:
            assert obj['game']==meta['game']
            mode='los' if obj['exhibition'] else 'loopbaan'
        elif obj['seed']<23905:
            # One start per seed and fixture. Both sides and kickoffs in each mode.
            k=(obj['seed']-23901)^(3 if mode=='loopbaan' else 0)
            for g in obj['results']:
                if (g['side'],g['first'])==divmod(k,2):
                    reference[mode,obj['name'],obj['seed']]=g
rows=[]
for game in cases:
    key=game['mode'],game['name'],game['seed']
    g=reference.pop(key)
    assert all(game[f]==g[f] for f in ('side','first','score','motion'))
    shots={a['count']:a for a in g['detail'] if not a['kick']}
    assert len(set(a['count'] for a in game['turns']))==len(game['turns'])
    for turn in game['turns']:
        assert 0<=turn['aimTime']<turn['limit'] and turn['otherLimit']>0
        s=turn['side']
        table=turn['table']
        a=table[0][0]
        if a.get('skip'):
            assert turn['count'] not in shots
        else:
            d=shots.pop(turn['count'])
            assert d['side']==s and a['intent']==[d['slot'],d['angle'],d['power']]
            assert a['xg']==d['xg'] and a['goal']-a['own']==d['both']
        for left,right in table:
            if not (left.get('skip') or right.get('skip')):
                if left['intent']==right['intent']:
                    for field in ('release','xg','goal','own','attempt','on','miss'):
                        assert left[field]==right[field]
                for shot in (left,right):
                    assert 0<=shot['xg']<=1000 and shot['goal']+shot['own']<=1
        rows.append((key[1],s^g['side'],turn))
    assert not shots
assert not reference

def describe(group,p,r):
    actions=[t['table'][p][r] for t in group]
    def total(field):
        return sum(a.get(field,0) for a in actions)
    other=[t['table'][p][1-r] for t in group]
    only=sum(a.get('goal',0) and not b.get('goal',0) for a,b in zip(actions,other))
    both=sum(a.get('goal',0) and b.get('goal',0) for a,b in zip(actions,other))
    assert only+both==total('goal')
    return [len(group),round(mean(t['read'][r]['sight'] for t in group),2),
            round(mean(t['read'][r]['tactics'] for t in group),2),
            round(total('n')/len(group),2),
            sum(a.get('intent')!=b.get('intent') for a,b in zip(actions,other)),
            total('skip'),total('attempt'),total('on'),total('goal'),total('own'),
            total('xg')/1000,only,both]
out=csv.writer(sys.stdout,lineterminator='\n')
out.writerow(['duel','aan_zet','kwaliteiten','inschatting','beurten','zicht','tactiek','zetten_per_beurt',
              'anders_bij_andere_inschatting','overslaan','pogingen','op_doel','goals','tegen_bij_eigen_beurt','xg','goal_alleen_met_deze_inschatting','goal_bij_beide_inschattingen'])
for name in sorted(set(k for k,_,_ in rows)):
    for i,club in enumerate(name.split('–')):
        group=[t for k,s,t in rows if k==name and s==i]
        for p in (0,1):
            for r in (0,1):
                out.writerow([name,club,['eigen','van andere vijf'][p],['eigen','berekend met andere vier waarden'][r],*describe(group,p,r)])
