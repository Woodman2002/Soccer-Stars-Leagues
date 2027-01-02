"""Herleid de spelerpremies van ondertekening naar speeldag en boeking."""
from collections import defaultdict
from pathlib import Path
from statistics import median
import csv
import gzip
import json
import sys


def euro(x):
    return round(x*1000)


def load(path):
    if path.suffix=='.gz':
        with gzip.open(path) as f:
            return json.load(f)
    return json.loads(path.read_text())


def export(path,rows):
    with path.open('w',encoding='utf-8',newline='') as f:
        out=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter=';',lineterminator='\n')
        out.writeheader()
        out.writerows(rows)
    print(path.name,len(rows))


def historical(data,source,season):
    # De eerste speeldag van het volgende contract hoort bij de nieuwe werkgever.
    assert data['build']==source['build']
    assert data['year']==source['year']==season
    clubs={t['id']:t for t in source['halves'][0]['clubs']}
    cutoff={}
    for e in sorted(data['events'],key=lambda x:x['order'],reverse=True):
        assert e['event']=='signed'
        c,id,day=e['club'],e['player'],e['day']
        last=cutoff.get(id,173)
        cutoff[id]=day
        terms=e['terms49']
        personal=[m for m in data['minutes'].get(id,[])if day<=m[1]<last and m[7]==c and m[2]>0]
        # Gebruik de echte minuten en de eigenaar bij elke wedstrijd.
        assert all(m[5]!=None and m[6]!=None for m in personal)
        apps=sum(m[2]>=20 for m in personal)
        goals=sum(m[5]for m in personal)
        paid=sum(euro(m[6])for m in personal)
        a,b=euro(terms['appearance']),euro(terms['goal28'])
        assert a*apps+b*goals==paid,(season,day,c,id)
        yield dict(jaar=season,klasse=clubs[c]['level'],club=c,speler=id,rol=e['role'],week=euro(e['weekly']),
                   wed=a,doel=b,duels=len(personal),minstens_twintig=apps,goals=goals,geboekt=paid)


def fraction(rows,key,base):
    return round(100*median(r[key]/r[base] for r in rows),2)


def split(rows,key):
    groups=defaultdict(list)
    for r in rows:
        groups[r[key]].append(r)
    return sorted(groups.items())


def actual(rows,reason,key):
    for group,part in split(rows,key):
        match=[r for r in part if r['wed']]
        goal=[r for r in part if r['doel']]
        yield dict(indeling=reason,groep=group,contracten=len(part),inzet=sum(bool(r['duels'])for r in part),
                   met_duelpremie=len(match),duel_duizend=sum(r['wed']==1000 for r in match),
                   duelpremie_pct_week=fraction(match,'wed','week')if match else '',
                   met_doelpremie=len(goal),doel_duizend=sum(r['doel']==1000 for r in goal),
                   doelpremie_pct_week=fraction(goal,'doel','week')if goal else '',
                   wed_uitbetaald=sum(r['wed']*r['minstens_twintig']for r in part),
                   doel_uitbetaald=sum(r['doel']*r['goals']for r in part),geboekt=sum(r['geboekt']for r in part))


def comparison(rows,reason,key):
    for group,part in split(rows,key):
        yield dict(indeling=reason,groep=group,concepten=len(part),bereid=sum(r['willing']for r in part),
                   duel_oud=fraction(part,'oldAppearance','ask'),duel_nieuw=fraction(part,'appearance','ask'),
                   doel_oud=fraction(part,'oldGoal','ask'),doel_nieuw=fraction(part,'goal','ask'),
                   vraag_loon_lager=sum(r['weekly']<r['without']for r in part),
                   vraag_loon_gelijk=sum(r['weekly']==r['without']for r in part),
                   vraag_loon_hoger=sum(r['weekly']>r['without']for r in part))


def main(old,prices,club,dest):
    dest.mkdir(parents=True,exist_ok=True)
    inputs=[]
    archive=[]
    for year in range(1,6):
        base=load(old/f'contractbasis-{year}.json.gz')
        data=load(old/f'contractenbron-{year}.json.gz')
        archive.extend(historical(data,base,year))
        inputs.append(dict(bron='121',seizoen=year,wereld=23901,werker=data['build'],start='',regels=len(data['events'])))
    export(dest/'ondertekend.csv',[r for k in ('jaar','klasse','rol')for r in actual(archive,k,k)])
    pairs=[]
    for seed in range(23901,23906):
        data=load(prices/f'{seed}.json')
        assert data['seed']==seed and data['year']==1
        inputs.append(dict(bron='nieuw',seizoen=1,wereld=seed,werker=data['build'],start=data['initial'],regels=len(data['rows'])))
        for r in data['rows']:
            r['wereld']=seed
            r['aanzien']=int(r['prestige']//10*10)
            pairs.append(r)
    regular=[r for r in pairs if r['job']==r['role']]
    assert len(set((x['wereld'],x['player']) for x in regular))==len(regular)
    simulated=[r for k,label in [('wereld','wereld'),('level','klasse'),('aanzien','clubaanzien vanaf'),('role','passende rol')]
               for r in comparison(regular,label,k)]
    simulated+=list(comparison([r for r in pairs if r['role']in (2,5,7)],'zelfde spelers', 'role'))
    export(dest/'nieuwe-voorstellen.csv',simulated)
    example=[r for r in regular if r['wereld']==23901 and r['club']in ('c26','c230','c232')]
    export(dest/'voorbeelden.csv',example)
    m=load(club/'premies.json')
    assert m['bonus']==m['amount']==sum(r['bonus']for r in m['rows'])
    assert m['appearances']==sum(r['appearance']for r in m['rows'])
    assert m['goals']==sum(r['goal']for r in m['rows'])
    real=[r for r in archive if r['jaar']==4 and r['club']=='c26']
    by=defaultdict(int)
    for a in real:
        by[a['speler']]+=a['geboekt']
    for p in m['roster']:
        if p['id']in by:assert p['bonus']==by[p['id']]
    export(dest/'veld.csv',m['roster'])
    export(dest/'per-wedstrijd.csv',sorted(m['rows'],key=lambda r:(r['day'],r['player'])))
    inputs.append(dict(bron='Vitesse vóór sluiting',seizoen=4,wereld=23901,werker=m['build'],start=m['point'],regels=len(m['rows'])))
    bids=[]
    for start,end in ((0,17),(22,27)):
        x=load(club/f'vergelijk-{start}-{end}.json')
        assert x['same'] and x['build']==m['build'] and len(x['offers'])==len(x['grades'])
        for q in x['offers']:
            [g]=[a for a in x['grades'] if a['id']==q['player'] and a['day']==q['day']]
            assert g['weekly']==euro(q['weekly']) and g['fee']==euro(q.get('fee',0))
            [close]=[r for r in x['days']if r['d']==q['day']]
            bids.append(dict(dag=g['day'],naam=g['name'],leeftijd=g['age'],rol=g['role'],kas=g['cash'],eerdere_biedingen=g['held'],
                       eerder_loon=g['heldPay'],koopsom=g['fee'],tekengeld=g['sign'],weekloon=g['weekly'],seizoenen=g['years'],
                       kosten=g['before']['cost'],blootstelling=g['before']['exposed'],beoordeling_oud=round(g['before']['score'],4),
                       herwaardering=round(g['after']['score'],4),raming_voor=g['end'],raming_kandidaat=g['result']['closing'],
                       tegenvaller=g['result']['low'],volgende_kas=close['cash'],volgende_raming=close['closing']))
        inputs.append(dict(bron=f'herwaardering dag {start}–{end}',seizoen=4,wereld=23901,werker=x['candidate'],start='',regels=len(x['grades'])))
    export(dest/'biedingen.csv',bids)
    export(dest/'bron.csv',inputs)


if __name__=='__main__':
    main(*(Path(x)for x in sys.argv[1:]))
