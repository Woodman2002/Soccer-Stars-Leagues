"""Vergelijk twee volledig gekoppelde reeksen. Bewaar beslissingen buiten het spel."""
import argparse
import json
import math
from pathlib import Path
from statistics import median
from veldbeeld49 import report


def turns(g,team):
    return [x for x in g['detail'] if x['side']==team^g['side']]


def check(g):
    detail=g['detail']
    assert len(detail)==len({t['count'] for t in detail})==sum(t['shots'] for t in g['rows'])
    assert detail[0]['side']==g['side']^g['first']
    for i,r in enumerate(g['rows']):
        a=turns(g,i)
        assert len(a)==r['shots']
        assert sum(t['options'] for t in a)==r['tries']
        assert sum(t['kick'] for t in a)==r['kick']
        assert sum(t['xg'] for t in a)==r['xg']
        assert sum(t['xg']>=400 for t in a)==r['clear']
        assert sum(t['xg']>=400 and not t['kick'] and t['both']==1 for t in a)==r['success']
        assert sum(t['both']==1 for t in a if not t['kick'])==r['goal']
        assert sum(t['both']==-1 for t in a if not t['kick'])==r['own']
        assert math.isclose(sum(abs(t['steps'])*t['step'] for t in a),r['aim'],abs_tol=1e-8)
        assert math.isclose(sum(abs(t['power']-t['given']) for t in a),r['power'],abs_tol=1e-10)
        assert all(.035<=t[k]<=1 for t in a for k in ('minimum','power','given'))


def timing(games):
    rows=[t for g in games for t in g['rows']]
    assert all(0<t['ms']<math.inf for t in rows)
    # ms includes the decision to skip a turn. Per-match totals are paired,
    # per-decision averages include passes. No time measured inside the save.
    return dict(median_ms_per_game=round(median(sum(t['ms'] for t in g['rows']) for g in games),2),
                ms_per_decision=round(sum(t['ms'] for t in rows)/sum(t['shots']+t['waste'] for t in rows),3))


def aiming(actions):
    a=[t for t in actions if not t['kick']]
    target=[t for t in a if t['exact']==1]
    return dict(moves=len(actions),considered_under_10=sum(t['minimum']<.1 for t in actions),
                planned_under_10=sum(t['power']<.1 for t in actions),
                given_under_10=sum(t['given']<.1 for t in actions),
                full=sum(t['power']==1 for t in actions),
                open_play=len(a),planned_goal=len(target),
                angle_only=sum(t['onlyAngle']==1 for t in target),
                power_only=sum(t['onlyPower']==1 for t in target),
                kept=sum(t['both']==1 for t in target),
                unplanned=sum(t['both']==1 and t['exact']!=1 for t in a),
                would_miss=sum(t['exact']!=1 and t['expected'] for t in a),
                expected=sum(t['expected'] for t in a))


def compare(before,after,n):
    a,b={},{}
    old=report(before,n,games_by_key=a)
    new=report(after,n,games_by_key=b)
    assert a.keys()==b.keys() and old['worker']!=new['worker'] and old['node']==new['node']
    for k in a:
        assert all(a[k][z]==b[k][z] for z in ('initial','teams','trainer','side','first')),k
        assert len(b[k]['trainer'])==len(b[k]['initial'])==2 and all(len(q)==5 for q in b[k]['initial'])
        check(b[k])
    out=dict(node=old['node'],before=old['worker'],after=new['worker'],pairs=len(a),modes={})
    for mode,cases in old['results'].items():
        keys=[k for k in sorted(a) if k[0]==mode]
        pairs=out['modes'][mode]=dict(n=len(keys),changed_motion=sum(a[k]['motion']!=b[k]['motion'] for k in keys),
            changed_score=sum(a[k]['score']!=b[k]['score'] for k in keys),
            times=[timing([games[k] for k in keys]) for games in (a,b)],cases={})
        for case in cases:
            group=[k for k in keys if k[1]==case]
            pairs['cases'][case]=dict(
                changed_score=sum(a[k]['score']!=b[k]['score'] for k in group),
                starts=[dict(seed=k[2],side=k[3],first=k[4],score=b[k]['score'])
                        for k in group if b[k]['score'][0]<b[k]['score'][1] and case in
                        ('Real–Helmond','Bayern–Helmond','Real–MVV')],
                aiming=[aiming([t for k in group for t in turns(b[k],i)]) for i in (0,1)])
    return out


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--seeds',type=int,default=16)
    p.add_argument('before',type=Path)
    p.add_argument('after',nargs='+',type=Path)
    args=p.parse_args()
    print(json.dumps(compare([args.before],args.after,args.seeds),indent=2,ensure_ascii=False))
