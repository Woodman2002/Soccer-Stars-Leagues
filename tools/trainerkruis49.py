"""05-29. Controle van de gekoppelde wedstrijden en de bewaarde beslissingen."""
import csv
from hashlib import sha256
from itertools import groupby
import json
from pathlib import Path
import sys


def trace(game):
    return next(t for t in game['turns'] if t['club']==0)


def plan(turn):
    return [turn[k] for k in ('slot','angle','power')]


def gap(game):
    return game['score'][0]-game['score'][1]


def show(games):
    moves=[t for game in games for t in game['turns'] if t['club']==0]
    goals=[sum(g['score'][s] for g in games) for s in (0,1)]
    gifts=sum(t['against'] for g in games for t in g['turns'] if t['club'])
    assert goals[0]==sum(t['goal'] for t in moves)+gifts
    print('Vijf',games[0]['five'],'trainer',games[0]['coach'],'doelpunten',goals,'acties',len(moves),
          'pogingen',sum(t['attack'] for t in moves),'op doel',sum(t['on'] for t in moves),
          'wissels',sum(g['subs'][0] for g in games))


def compare(label,blocks,offset,choices):
    pairs=[(g[i],g[i+offset]) for g in blocks for i in choices]
    delta=[gap(b)-gap(a) for a,b in pairs]
    print(label,'saldo beter/gelijk/slechter',sum(d>0 for d in delta),delta.count(0),
          sum(d<0 for d in delta),'min/max',min(delta),max(delta))
    kick=[(trace(a),trace(b)) for a,b in pairs if a['index'] in [0,3]]
    assert len(kick)==16
    print('Bij eigen aftrap',len(kick),'ander plan',sum(plan(a)!=plan(b) for a,b in kick),
          'andere speler',sum(a['id']!=b['id'] for a,b in kick),'andere tijd',sum(a['time']!=b['time'] for a,b in kick))


def rows(games,lines):
    yield ['Wereld','Veldkant','Aftrap','Vijf uit','Trainer uit','Trainer','Voor','Tegen','Acties','Pogingen',
           'Op doel','Wissels','Eerste speler','Eerste keuze','SHA-256 van het duel inclusief alle metingen']
    for game,line in zip(games,lines,strict=True):
        seed=game['seed']
        first=trace(game)
        own=[t for t in game['turns'] if not t['club']]
        assert len(own)==game['checked']
        yield [seed,'links' if game['index']<2 else 'rechts','Roda' if game['index'] in [0,3] else 'TOP',
               game['guest'] if game['five'] else seed,game['guest'] if game['coach'] else seed,
               game['name'],*game['score'],len(own),sum(t['attack'] for t in own),sum(t['on'] for t in own),
               game['subs'][0],first['who'],first['type'],sha256(line.encode()).hexdigest()]


def check(source):
    meta,*lines=source.read_text().splitlines()
    header=json.loads(meta)
    games=list(map(json.loads,lines))
    assert len(games)==64 and header['seeds']==list(range(23901,23905))
    blocks=[list(v) for _,v in groupby(games,lambda g:(g['seed'],g['index']))]
    assert [(v[0]['seed'],v[0]['index']) for v in blocks]==[(s,i) for s in header['seeds'] for i in range(4)]
    for v in blocks:
        assert [(g['five'],g['coach']) for g in v]==[(0,0),(0,1),(1,0),(1,1)]
        for key in ['board','plan','bench','opponent']:
            assert len({g['identity'][key] for g in v})==1
        for i in [0,2]:
            assert v[i]['identity']['roster']==v[i+1]['identity']['roster']
            if v[0]['index'] in [0,3]:
                a,b=map(trace,v[i:i+2])
                assert a['n']==b['n']==0 and a['sight']==b['sight']
                assert a['limit']==b['limit'] and a['ball']==b['ball']
        for i in [0,1]:
            assert v[i]['identity']['coach']==v[i+2]['identity']['coach']
    for i in range(4):
        show([v[i] for v in blocks])
    compare('Trainer',blocks,1,(0,2))
    compare('Spelers',blocks,2,(0,1))
    first=list(map(trace,games))
    print('Trainer verwisseld bij de eerste eigen actie op dezelfde klok',len(first),
          'andere keuze',sum(plan(r)!=plan(r['switched']) for r in first),
          'andere lokale schatting',sum(not r['switched']['sameView'] for r in first))
    print('Gelijke uitvoering na trainerwissel',sum(g['checked'] for g in games),
          'waarvan onder tijdsdruk',sum(t['rush']>0 for g in games for t in g['turns'] if not t['club']),
          'acties beide teams',sum(len(g['turns']) for g in games))
    with source.with_suffix('.csv').open('w',newline='') as f:
        csv.writer(f,delimiter=';',lineterminator='\n').writerows(rows(games,lines))


if __name__=='__main__':
    check(Path(sys.argv[1]))
