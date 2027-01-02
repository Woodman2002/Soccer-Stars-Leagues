"""Vergelijk de markt op dezelfde ochtenden en minuten over het hele seizoen."""
import csv
import gzip
import json
from collections import Counter
from pathlib import Path
from statistics import median
import sys


def load(root, year, tag):
    with gzip.open(root / f'season-{year}-{tag}.json.gz') as stream:
        row = json.load(stream)
    assert row['year'] == year
    return row


def registers(row):
    members = {p['id']:club for club,t in row['clubs'].items() for p in t['roster']}
    free = {p[0] for p in row['free']}
    assert len(row['clubs']) == 272 and len(free)==len(row['free'])
    assert len(members)==sum(len(t['roster']) for t in row['clubs'].values())
    assert not free.intersection(members)
    return members, free


def annual(root, year, source):
    def read(tag):
        data = load(root, year, tag)
        assert [data['seed'], data['build']] == source
        return data
    # In some runs the 'deadline' observation is on day 17, in others
    # on day 27. Use the date, never mix the morning and end of day 27.
    opening, middle, end = [read(k) for k in ('opening','deadline','last-match')]
    day = 'deadline' if middle['day']==27 else 'after-window'
    if day!='deadline':
        middle=read(day)
    assert opening['day']==0 and middle['day']==27
    nxt=load(root,year+1,'opening')
    assert [nxt['seed'],nxt['build']]==source and nxt['day']==0
    ext={p['id']:p['club'] for p in opening['external42']}
    employers={t['id'] for t in opening['externalEconomy42']}
    assert len(ext)==len(opening['external42']) and len(employers)==87 and set(ext.values())<=employers
    players,free=registers(opening)
    assert not set(ext).intersection(set(players)|free)
    signed,waiting=registers(middle)
    after,left=registers(end)
    at_start,others=registers(nxt)
    next_ext={p['id']:p['club'] for p in nxt['external42']}
    observations=[]
    for tag,v in [('opening',opening),(day,middle),('last-match',end)]:
        row=read('market-'+tag)
        assert row['day']==v['day']
        sequence=row['rows']['players']
        employed,jobless=registers(v)
        market={p['id']:p['club'] for p in sequence}
        assert len(sequence)==len(market)
        assert market=={**employed,**dict.fromkeys(jobless)}
        waits=[p['waiting'] for p in sequence if not p['club']]
        assert all(x>=0 for x in waits)
        observations.append(dict(jaar=year,dag=v['day'],onder_contract=len(employed),vrij=len(jobless),
             mediaan_jaar=median(waits) if waits else None,langste_jaar=max(waits,default=None),
             minstens_een_jaar=sum(x>=1 for x in waits),minstens_twee_jaar=sum(x>=2 for x in waits)))
    roster=[p for team in middle['clubs'].values() for p in team['roster']]
    hired=Counter(signed[p['id']] for p in roster if p.get('owner'))
    reports=read('players')
    rows=reports['rows']+reports['external42']
    assert len({p['id'] for p in rows})==len(rows)
    minutes=0
    rent=0
    for p in rows:
        played=p.get('actualClubMinutes') or 0
        borrowed=p.get('loanMinutes') or 0
        assert 0<=borrowed<=played+1e-6,(root,year,p['id'],played,borrowed)
        minutes+=played
        rent+=borrowed
    assert minutes>0
    tx=reports['market']
    assert all(x[0]==year for x in tx)
    actions=Counter(x[7] for x in tx)
    xflows=reports['externalFlows42']
    assert all(x['year']==year for x in xflows)
    # Rows from international transfers partly overlap with the general log.
    # This is a separate count of counterparties, never an additional flow.
    abroad={club for x in xflows for club in (x['from'],x['to']) if club in employers}
    assert all(x['external'] in abroad for x in xflows)
    pools=[set(at_start),set(next_ext),others]
    assert sum(map(len,pools))==len(set.union(*pools))
    destinations=[len(free.intersection(g)) for g in pools]
    level=[len(t['roster']) for t in middle['clubs'].values()]
    output=dict(jaar=year,werkgevers=len(employers),extern=len(ext),extern_actief=len(abroad),start_vrij=len(free),
        vrij_dag27=len(waiting),vrij_slot=len(left),vrij_volgende=len(others),
        start_naar_club=destinations[0],start_naar_extern=destinations[1],start_weer_vrij=destinations[2],
        start_buiten_profregister=len(free)-sum(destinations),dag27_naar_club=len(free.intersection(signed)),
        onder_vijf=sum(n<5 for n in level),vijf_zes=sum(5<=n<7 for n in level),zeven=sum(n==7 for n in level),
        acht_of_meer=sum(n>=8 for n in level),huur_dag27=sum(hired.values()),huurvrij=272-len(hired),
        vier_of_meer=sum(n>=4 for n in hired.values()),maximum=max(hired.values(),default=0),
        huur_nieuw=actions['Huur'],transfervrij=actions['Transfervrij'],koop=actions['Transfer'],
        minuten=round(minutes,6),huurminuten=round(rent,6),huur_pct=round(100*rent/minutes,4))
    return output,observations


def main(root,out):
    if not __debug__:
        raise RuntimeError('Voer de controle met alle beweringen uit.')
    origin=load(root,1,'opening')
    source=[origin['seed'],origin['build']]
    years,windows=[],[]
    while (root/f'season-{len(years)+2}-opening.json.gz').is_file():
        y=len(years)+1
        a,b=annual(root,y,source)
        years.append(a)
        windows.extend(b)
    assert years
    out.mkdir(exist_ok=True,parents=True)
    for name,rows in [('markt',years),('wachttijd',windows)]:
        with (out/(name+'.csv')).open('w',encoding='utf8',newline='') as stream:
            writer=csv.DictWriter(stream,fieldnames=rows[0],delimiter=';',lineterminator='\n')
            writer.writeheader()
            writer.writerows(rows)
    pct=100*sum(r['huurminuten'] for r in years)/sum(r['minuten'] for r in years)
    print(*source,len(years),sum(r['huur_dag27'] for r in years),round(pct,4))
    source_note=dict(seed=source[0],build=source[1],years=len(years))
    if (root/'1-0.json.gz').exists():
        for year in range(1,len(years)+2):
            with gzip.open(root/f'{year}-0.json.gz') as stream:
                start=json.load(stream)
            assert [start['seed'],start['build']]==source and start['year']==year and start['day']==0
            if year==1 and 'ingreep' in start:
                assert start['ingreep'] in ('zonder-tips','zonder-partners')
                source_note['ingreep']=start['ingreep']
            assert source_note.get('ingreep')==start.get('ingreep')
    (out/'bron.json').write_text(json.dumps(source_note,indent=2)+'\n')


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
