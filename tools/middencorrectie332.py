"""Archiefcontrole voor V-6.04. Lees openingsdagen en metingen vlak voor de jaarovergang."""
from pathlib import Path
import collections
import gzip
import json
import sys

ROOT = Path(sys.argv[1] if len(sys.argv)>1 else '../scratch')
WORKERS = {121:'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
           257:'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'}


def band(r):
    return '<55' if r < 55 else '85+' if r >= 85 else '55-84'


def by_id(rows):
    result = {p['id']:p for p in rows}
    assert len(result)==len(rows)
    return result


def five(t,prefer=()):
    top = sorted(t['roster'], key=lambda p:(-p['rating'],p['id'] not in prefer,p['id']))[:5]
    assert (sum(p['rating'] for p in top)/5 if len(top)==5 else None)==t['quality']
    return {p['id']:p['rating'] for p in top}


def club_groups(a,b,groups):
    assert set(a)==set(b) and len(a)==272
    for team,t in a.items():
        u = b[team]
        old, new = five(t), five(u)
        if len(old)<5 or len(new)<5:
            groups['incomplete']['n']+=1
            continue
        d = groups[band(t['quality'])]
        keep = set(new) & set(old)
        growth = sum(new[k]-old[k] for k in keep)
        rotation = sum(new[k] for k in new.keys()-keep)-sum(old[k] for k in old.keys()-keep)
        change = sum(new.values())-sum(old.values())
        assert change==growth+rotation
        # Alternate tie-break. Prefer the other opening's five, forward and backward.
        next_pref = five(u,old)
        old_pref = five(t,new)
        fwd = sum(next_pref[k]-old[k] for k in set(old)&set(next_pref))
        rev = sum(new[k]-old_pref[k] for k in set(old_pref)&set(new))
        from_bench = len((new.keys()-keep)&{p['id'] for p in t['roster']})
        d.update(growth_next=fwd,growth_prior=rev,from_bench=from_bench,n=1,up=int(change>0),down=int(change<0),same_five=int(len(keep)==5),
                 old5=sum(old.values()),new5=sum(new.values()),retained=len(keep),
                 growth=growth,rotation=rotation,change=change)


def observed(version):
    def read(year, stage):
        src=ROOT/f'controle{version}/dist/sim-23901-20/season-{year}-{stage}.json.gz'
        with gzip.open(src) as f:
            data=json.load(f)
        assert data['year']==year and data['build']==WORKERS[version] and data['seed']==23901
        if stage=='opening':
            assert data['day']==0
            assert not any(p.get('owner') for t in data['clubs'].values() for p in t['roster'])
        return data

    players, annual, decade = (collections.defaultdict(collections.Counter) for _ in range(3))
    first = start = read(1,'opening')['clubs']
    for year in range(1,11):
        opening = by_id([p for t in start.values() for p in t['roster']])
        last = read(year,'players')
        before = by_id(last['rows']+last['external42'])
        end = read(year+1,'opening')
        nxt = by_id([p for t in end['clubs'].values() for p in t['roster']]
                    + end['freeRegistration42'] + end['external42'])
        for key,p in opening.items():
            r,age = p['rating'],p['age']
            d = players[band(r)+' / '+('<=21' if age<=21 else '31+' if age>=31 else '22-30')]
            d['start']+=1
            if key not in before:
                d['no_prior']+=1
                continue
            q = before[key]
            assert q['before']==r and (sum(q['attrs'])+2)//4==q['rating']
            prior = q['rating']-r
            assert prior>=0 and (not prior or sum(q['extra'])>0)
            d['early_up']+=int(prior>0)
            if key not in nxt:
                d['missing_next']+=1
                continue
            delta = nxt[key]['rating']-r
            d.update(n=1,up=int(delta>0),down=int(delta<0),early=prior,closing=delta-prior,change=delta)
        club_groups(start,end['clubs'],annual)
        start=end['clubs']
    club_groups(first,start,decade)
    return dict(players=players,annual=annual,decade=decade)


if __name__=='__main__':
    print(json.dumps({v:observed(v) for v in WORKERS},indent=1,sort_keys=True))
