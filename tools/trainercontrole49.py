"""Controleer de uitgevoerde proef tegen de bewaarde opstellingen, uitslagen en keuzes."""
import gzip
import json
from pathlib import Path
from statistics import mean
from trainersaldo49 import read,summary,measure

base=Path(__file__).resolve().parents[1]/'docs/meting-3.0/veld/trainerproef'
def actions(path):
    with gzip.open(path,'rt') as f:
        return [json.loads(r) for r in f]

def check(version):
    d=base/version
    games=read([d/f'jaar{year}.jsonl' for year in range(1,4)])
    first=[]
    for year in range(1,4):
        rows=[r for r in games if r['year']==year]
        shots=actions(d/f'eerste-{year}.jsonl.gz')
        report=json.loads((d/f'open{year}.json').read_text())
        assert len(rows)==len(shots)==128 and report['year']==year
        assert report['round']==rows[0]['worker'] and report['verified']==20
        assert report['names']==sum(r['name'] for r in shots)
        assert report['discs']==sum(r['kickChange'] for r in shots)
        if version=='241':
            assert [r['base'] for r in rows]==json.loads((d/f'scores-{year}-27.json').read_text())
        for s,t in zip(rows,shots):
            assert s['id']==t['id'] and s['first']==t['side']
            assert s['changed']==t['changed'] and s['kickChange']==t['kickChange']
            assert s['managers'][t['side']]-s['managers'][1-t['side']]==t['adv']
            assert not (t['ball'] or t['kickBall'])
        first+=shots
    stats=json.loads((d/'saldo.json').read_text())
    for y in range(1,4):assert summary([r for r in games if r['year']==y])==stats[str(y)]
    assert summary(games)==stats['all']
    if version=='241':
        results=stats['all']
        for k,want in [('unequal',(368,1.55,.43)),('ten',(141,2.91,.66))]:
            r=results[k]
            assert (r['n'],round(r['mean'],2),round(r['margin'],2))==want
        assert sum(r['name'] for r in first)==326
        k=results['kick']
        assert (k['changed'],k['home'],k['away'])==(192,167,185)
    else:
        assert not any(t['grid'] for t in first)
    paths=actions(d/'spoor.jsonl.gz')
    for key in ['base','opening','later','switched']:
        trial=[r for r in paths if r['mode']==key]
        assert trial[-1]['after']==games[0][key]
        assert trial[0]['before']==[0,0]
        assert all(r['before']==l['after'] and r['n']==l['n']+1 for l,r in zip(trial,trial[1:]))
        if key in ['base','later']:
            a=first[0]['a' if key=='base' else 'b']
            assert a['who']==trial[0]['player'] and a['power']==trial[0]['power']
            assert trial[0]['layout']==paths[0]['layout']
    for group in [first,[x for x in first if abs(x['adv'])>=10]]:
        print(version,len(group),{k:sum(r[k] for r in group) for k,v in group[0].items() if type(v)==bool})
    return games

if __name__=='__main__':
    old,new=check('241'),check('300')
    def key(r):return tuple(str(r[k]) for k in ('year','h','a','managers','coaches','first','seed'))
    matches={key(r):r for r in old if r['year']==1}
    pairs=[(matches[key(r)],r) for r in new if key(r) in matches]
    print('Zelfde clubs, trainers, niveaus, aftrap en startwaarde in seizoen 1',len(pairs))
    for group in zip(*pairs):
        r=measure(group,10)
        print('Minstens tien punten verschil',r['n'],r['total'],r['mean'],r['margin'])
