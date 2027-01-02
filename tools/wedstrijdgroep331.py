"""Controleer eigendom en werkelijke bezetting op wedstrijddagen. Lees werkelijke starters, inclusief nul minuten."""
import gzip
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean

from clubroutes327 import readings, save
from veldsterkte327 import team


def first_five(players):
    ratings = sorted((p['rating'] for p in players),reverse=True)
    return sum(ratings[:5])/5 if len(ratings)>=5 else None


def depth(t, available, missing, key):
    roster = available+missing
    away = t['away']
    ids = {x['id'] for x in roster+away}
    assert len(ids)==len(roster)+len(away)
    assert all(x['at']!=key for x in away)
    owned = [p for p in roster if (p.get('owner') or key)==key] + away
    assert len(owned)==t['owned'] and first_five(owned)==t['ownedFive']
    return dict(eigendom=len(owned),eigendom5=t['ownedFive'],verhuurd=len(away),gehuurd=len(roster)+len(away)-len(owned),
                aanwezig=len(roster),aanwezig5=first_five(roster),inzetbaar=len(available),inzetbaar5=first_five(available))


def values(t):
    a=team(t)
    info=depth(t,t['entries'],t['unavailable'],t['club'])
    assert a['sterkste']==info['aanwezig5'] and a['beschikbaar']==info['inzetbaar5']
    # Preserve the selected five even if a substitute is stronger.
    bench=sorted([p for p in t['entries'] if not p['start']],key=lambda p:(-p['effective'],-p['rating'],p['id']))
    top=sorted((p['effective'] for p in t['entries']),reverse=True)
    def average(xs):
        return mean([p['effective'] for p in xs]) if xs else None
    return dict(**info,fit5=sum(top[:5])/5,basis=a['basis'],basis_fit=a['actueel'],fitheid=a['fit'],
        wissel1=average(bench[:1]),wissel2=average(bench[1:2]),restbank=average(bench[2:]),later_ingevallen=a['wissels'],
        invalminuten=a['minuten_bank'],minuten=a['speeltijd'],huurminuten=a['huurminuten'],
        huur_op_bank=any(p['owner']!=t['club'] for p in bench),
        huurbasis=sum(p['start'] and p['owner']!=t['club'] for p in t['entries']),
        uitval=len(t['unavailable']),geblesseerd=sum(bool(p['injured']) for p in t['unavailable']),
        geschorst=sum(bool(p['suspended']) for p in t['unavailable']),interland=sum(bool(p['duty']) for p in t['unavailable']))


def summary(rows):
    x=dict(duels=len(rows),te_krap=sum(r['inzetbaar']<7 for r in rows),
           geen_wissel=sum(r['inzetbaar']==5 for r in rows),
           vijf_eigen_ontbreekt=sum(r['eigendom5'] is None for r in rows),
           beschikbare_huurling_zonder_minuten=sum(r['huur_op_bank'] and not r['huurminuten'] for r in rows))
    for k in ('eigendom','eigendom5','verhuurd','gehuurd','aanwezig','aanwezig5','inzetbaar','inzetbaar5','fit5',
              'basis','basis_fit','fitheid','huurbasis','wissel1','wissel2','restbank','later_ingevallen','uitval'):
        seen=[r[k] for r in rows if r[k] is not None]
        if k in ('wissel1','wissel2','restbank'):
            x['met_'+k]=len(seen)
        x[k]=round(mean(seen),4) if seen else None
    for k in ('minuten','invalminuten','huurminuten','geblesseerd','geschorst','interland'):
        x[k]=round(sum(r[k] for r in rows),6)
    return x


def inspect(root, y, build, seed):
    read=lambda tag: readings(root,y,tag,build,seed)
    opened=read('opening')['clubs']
    after=read('after-window')
    assert after['day']==27
    market=after['clubs']
    annual=read('players')
    positions=read('lineups')
    assert positions['perHalf']==20 and positions['missing']==0
    with gzip.open(root/f'duels-{y}.json.gz') as stream:
        dates=json.load(stream)
    assert dates['build']==build and dates['year']==y
    played={f['id']:f for f in dates['results'] if f['type']!='intl'}
    assert len(played)==positions['recorded']+positions['forfeits']
    clubs=defaultdict(list)
    missing=[]
    for g in positions['games']:
        f=played.pop(g['id'])
        assert not g['quick'] and not f.get('forfeit')
        assert [f['h'],f['a']]==[t['club'] for t in g['teams']]
        assert g['score']==f['sc'] and g['type']==f['type'] and g['day']==f['day']
        for t in g['teams']:
            row=values(t)
            assert row['minuten']>0 and 0<=row['huurminuten']<=row['minuten']
            clubs[t['club']].append(row)
    for f in played.values():
        assert f['forfeit'] and len(f['absence'])==2
        for t in f['absence']:
            available=[p for p in t['roster'] if p['available']]
            absent=[p for p in t['roster'] if not p['available']]
            missing.append(dict(jaar=y,dag=f['day'],duel=f['id'],club=t['id'],**depth(t,available,absent,t['id'])))
    assert set(clubs)<=opened.keys()==market.keys()
    details=[]
    for k,t in market.items():
        hired=sum(bool(p.get('owner')) for p in t['roster'])
        details.append(dict(jaar=y,id=k,club=t['name'],land=t['country'],divisie=t['division'],
                            spelers_dag27=len(t['roster']),huur_dag27=hired,**summary(clubs[k])))
    allrows=[r for lines in clubs.values() for r in lines]
    assert len(allrows)==2*positions['recorded']
    # The transfer log includes both directions to other employers.
    routes=Counter()
    for move in annual['market']:
        if move[7]=='Huur':
            a,b=move[4:6]
            assert a!=b
            routes[(a in market,b in market)]+=1
    total=summary(allrows)
    total['reglementair']=len(played)
    total['clubs_zonder_duel']=sum(not x['duels'] for x in details)
    total['huur_intern']=routes[True,True]
    total['van_extern']=routes[False,True]
    total['naar_extern']=routes[True,False]
    total['tussen_extern']=routes[False,False]
    return details,missing,dict(jaar=y,**total)


def run(root, out):
    if not __debug__:
        raise RuntimeError('Gebruik de controles zonder -O.')
    out.mkdir(exist_ok=True,parents=True)
    source=json.loads((root/'1-0-opslag.json').read_text())
    assert source['opstellingen'] and not source.get('ingreep')
    full,absent,years=[],[],[]
    while (root/f'{len(years)+1}-controle.json').is_file():
        y=len(years)+1
        rows,empty,year=inspect(root,y,source['build'],source['seed'])
        assert len(rows)==272
        full.extend(rows)
        absent.extend(empty)
        years.append(year)
    assert years
    save(out/'wedstrijdgroep.csv',years)
    save(out/'wissels.csv',full)
    if absent:
        save(out/'ontbrekend.csv',absent)
    print(source['build'][:8],len(years),sum(r['duels'] for r in years),len(absent))


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
