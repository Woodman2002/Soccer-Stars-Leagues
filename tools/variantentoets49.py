"""Vergelijk de afgewezen varianten met de ongewijzigde AI per positie."""
from collections import defaultdict
import json
from pathlib import Path
import sys


def analyse(path):
    head,*rows=[json.loads(line) for line in path.read_text().splitlines()]
    assert head['variant'] in ('samen','gedraaid')
    n=head['N']
    by_game=defaultdict(list)
    games={}
    for x in rows:
        key=x['id']
        assert key not in games
        if 'total' in x:
            assert len(by_game[key])==x['different']<=x['total']
            assert len({d['n'] for d in by_game[key]})==len(by_game[key])
            assert all(d['baseline']==x['baseline'] for d in by_game[key])
            games[key]=x
        else:
            assert all(0<=x[k]['goals']+x[k]['own']<=n for k in ('original','combined'))
            by_game[key].append(x)
    assert set(games)==set(by_game)=={
        f'{seed}/{left}/{right}/{side}/{first}' for seed in range(head['first'],head['first']+head['count'])
        for left,right in head['cases'] for side in range(2) for first in range(2)}

    def block(keys):
        choices=[v for i in keys for v in by_game[i]]
        def net(a):
            return a['goals']-a['own']
        delta=[net(x['combined'])-net(x['original']) for x in choices]
        return dict(games=len(keys),turns=sum(games[i]['total'] for i in keys),changes=len(choices),
            distribution=[sum(n<0 for n in delta),delta.count(0),sum(n>0 for n in delta)],
            delta=sum(delta)/n,
            totals={k:{field:sum(x[k][field] for x in choices) for field in ('exact','played','goals','own')}
                    for k in ('original','combined')})
    return dict(**head,all=block(games),seeds={seed:block([i for i in games if i.startswith(seed+'/')])
        for seed in sorted(set(k.split('/')[0] for k in games))},
        play_on={k:block([i for i in games if games[i]['baseline']==(k=='original')]) for k in ('original','combined')},
        teams={l+'/'+r:block([i for i in games if '/'+l+'/'+r+'/' in i]) for l,r in head['cases']})


if __name__=='__main__':
    print(json.dumps([analyse(Path(p)) for p in sys.argv[1:]],ensure_ascii=False,indent=2))
