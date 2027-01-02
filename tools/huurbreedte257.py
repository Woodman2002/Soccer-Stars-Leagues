"""Vergelijk vaste en actuele sterktegroepen, met en zonder doorgestarte clubplaatsen."""
from argparse import ArgumentParser
from collections import defaultdict, Counter
import csv
import gzip
import json
from statistics import mean
from pathlib import Path

BUILD = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'


def band(q):
    if q is None:
        return 'geen vijf'
    return 'onder 55' if q < 55 else '55 tot 70' if q < 70 else '70 tot 85' if q < 85 else '85 en hoger'


def quality(players):
    if len(players) >= 5:
        return sum(sorted((p['rating'] for p in players),reverse=True)[:5])/5


def loan_range(players):
    if len(players) < 5:
        return 0,0
    threshold = sorted((p['rating'] for p in players),reverse=True)[4]
    first = [p for p in players if p['rating'] > threshold]
    tied = [p for p in players if p['rating'] == threshold]
    certain = sum(bool(p.get('owner')) for p in first)
    temporary = sum(bool(p.get('owner')) for p in tied)
    n = 5-len(first)
    return certain+max(0,n-len(tied)+temporary),certain+min(n,temporary)


def stats(root,year,stage):
    with gzip.open(root/f'season-{year}-{stage}.json.gz') as f:
        x = json.load(f)
    assert (x['seed'],x['build'],x['year']) == (23901,BUILD,year)
    if stage=='lineups':
        assert not x['missing'] and x['perHalf']==20
        return x
    assert len(x['clubs'])==272
    assert x['day']==dict(opening=0,deadline=27)[stage]
    for t in x['clubs'].values():
        assert 1<=t['division']<=5
        assert t['quality']==quality(t['roster'])
    return x['clubs']


def matches(source,year,seen):
    data = defaultdict(Counter)
    at_club = defaultdict(Counter)
    games = source['games']
    for game in sorted(games,key=lambda x:x['day']):
        assert len(game['teams'])==2
        for t in game['teams']:
            club = t['club']
            entry = data[club]
            players = t['entries']
            assert len(players)==5+t['bench'] and sum(p['start'] for p in players)==5
            if not entry:
                entry['eerste_dag']=game['day']
                entry['beschikbaar']=len(players)
            entry['wedstrijden']+=1
            entry['totaal']+=sum(p['minutes'] for p in players)
            for p in players:
                if p['owner']==club:
                    continue
                entry['starts']+=p['start']
                entry['minuten']+=p['minutes']
                key = (club,p['id'],p['owner'])
                seen.add((year,*key))
                at_club[key]['minuten']+=p['minutes']
                at_club[key]['starts']+=p['start']
    return data,at_club


def save(path,rows):
    with path.open('w',encoding='utf-8',newline='') as f:
        out=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        out.writeheader()
        out.writerows(rows)


def collect(root,loans,risks):
    with risks.open() as f:
        failed={(int(r['jaar']),r['id']) for r in csv.DictReader(f,delimiter=';') if r['dag_failliet']}
    ever={i for _,i in failed}
    assert (len(failed),len(ever))==(22,20)
    opening=stats(root,1,'opening')
    fixed={i:band(t['quality']) for i,t in opening.items()}
    last=fixed.copy()
    registry=[json.loads(line) for line in loans.read_text().splitlines()]
    assert len(registry)==10
    seen=set()
    rows=[]
    for year,register in enumerate(registry,1):
        assert (register['build'],register['year'])==(BUILD,year)
        by_id={r['id']:r for r in register['rows']}
        assert len(by_id)==len(register['rows'])
        clubs=stats(root,year,'deadline')
        next_year=stats(root,year+1,'opening')
        series=stats(root,year,'lineups')
        field,played=matches(series,year,seen)
        assert not set(field)-set(clubs)
        for i,t in clubs.items():
            players=t['roster']
            borrowed=[p for p in players if p.get('owner')]
            own=[p for p in players if not p.get('owner')]
            assert len(borrowed)+len(own)==len(players)
            q=t['quality']
            own_level=quality(own)
            low,high=loan_range(players)
            moves=[]
            minutes=started=0
            for p in borrowed:
                b=by_id.pop(p['id'])
                assert (b['owner'],b['team'],b['wage'],b['share'])==(p['owner'],i,round(1000*p['weekly']),p['share'])
                moves.append(b)
                performance=played[i,p['id'],p['owner']]
                started+=performance['starts']
                minutes+=performance['minuten']
            a=field[i]
            n=next_year[i]['roster']
            continuing={p['id'] for p in n if not p.get('owner')}
            assert q is None or own_level is None or q>=own_level
            rows.append(dict(jaar=year,id=i,club=t['name'],land=t['country'],klasse=t['division'],
                ooit_failliet=int(i in ever),dit_jaar_failliet=int((year,i) in failed),
                startgroep=fixed[i],vorige_groep=last[i],groep=band(q),beste_vijf=q,eigen_vijf=own_level,
                winst=round(q-own_level,1) if own_level is not None else None,
                omvang=len(players),eigen=len(own),huur=len(borrowed),min_in_vijf=low,max_in_vijf=high,
                huursom=sum(b['fee'] for b in moves),weekloon_huur=sum(round(b['wage']*b['share']) for b in moves),
                korte_huur=sum(b['end'] is not None for b in moves),met_doel=sum(b['goal']>0 for b in moves),
                eerste_dag=a.get('eerste_dag'),inzetbaar_eerste_duel=a.get('beschikbaar'),
                duels=a['wedstrijden'],minuten=round(a['totaal'],5),huurminuten=round(a['minuten'],5),
                huurbasis=a['starts'],minuten_zomergroep=round(minutes,5),basis_zomergroep=started,
                eigen_volgende_opening=len(continuing),van_gehuurd_naar_eigen=sum(p['id'] in continuing for p in borrowed)))
            last[i]=band(q)
        assert not by_id
    assert len(rows)==2720 and sum(r['duels'] for r in rows)==2*21443
    print('Verschillende speler-huurclub-eigenaar-combinaties per jaar in opstellingen',len(seen))
    return rows


def summary(selection):
    def total(k):
        return sum(r[k] for r in selection)
    def average(k):
        xs=[r[k] for r in selection if r[k] is not None]
        return round(mean(xs),3) if xs else None
    enough=[r for r in selection if r['omvang']>=5]
    sizes=Counter('onvolledig' if r['omvang']<5 else 'vijf_zeven' if r['omvang']<=7 else 'acht_plus' for r in selection)
    assert sum(sizes.values())==len(selection)
    return dict(aantal=len(selection),andere_groep=sum(r['groep']!=r['vorige_groep'] for r in selection),
        onvolledig=sizes['onvolledig'],vijf_zeven=sizes['vijf_zeven'],acht_plus=sizes['acht_plus'],
        eigen_tekort=sum(r['eigen']<5 for r in selection),huur_nodig=sum(r['eigen']<5 for r in enough),
        geen_bank=sum(r['omvang']==5 for r in selection),geen_duel=sum(not r['duels'] for r in selection),
        rating=average('beste_vijf'),omvang=average('omvang'),eigen=average('eigen'),
        huur=total('huur'),hoogste=max((r['huur'] for r in selection),default=0),
        min_vijf=total('min_in_vijf'),max_vijf=total('max_in_vijf'),
        vergelijkbaar=sum(r['winst'] is not None and r['huur']>0 for r in selection),
        winst=round(mean(r['winst'] for r in selection if r['winst'] is not None and r['huur']>0),3)
            if any(r['winst'] is not None and r['huur']>0 for r in selection) else None,
        huursom=total('huursom'),weekloon=total('weekloon_huur'),duels=total('duels'),
        minuten=round(total('minuten'),3),huurminuten=round(total('huurminuten'),3),
        aandeel=round(100*total('huurminuten')/total('minuten'),3) if total('minuten') else None,
        basisplaatsen=total('huurbasis'),korte_huur=total('korte_huur'),doel=total('met_doel'),
        eigen_volgende_opening=average('eigen_volgende_opening'),eerst_gehuurd=total('van_gehuurd_naar_eigen'))


def run(root,register,risks,out):
    out.mkdir(exist_ok=True,parents=True)
    data=collect(root,register,risks)
    save(out/'clubs.csv',data)
    rows=[]
    for key in ('startgroep','groep'):
        for scope in ('alle','zonder failliet jaar','nooit failliet'):
            filtered=[r for r in data if scope=='alle' or not r['dit_jaar_failliet' if scope=='zonder failliet jaar' else 'ooit_failliet']]
            assert len(filtered)=={'alle':2720,'zonder failliet jaar':2698,'nooit failliet':2520}[scope]
            for year in range(11):
                subset=[r for r in filtered if not year or r['jaar']==year]
                for group in ('alle','onder 55','55 tot 70','70 tot 85','85 en hoger','geen vijf'):
                    q=[r for r in subset if group=='alle' or r[key]==group]
                    rows.append(dict(jaar=year or 'alle',basis=key,bereik=scope,klasse=group,**summary(q)))
    save(out/'groepen.csv',rows)
    print(rows[0])


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    for key in ('root','register','risks','out'):
        args.add_argument(key,type=Path)
    run(**vars(args.parse_args()))
