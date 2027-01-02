"""Herhaal 5+5 vanuit de gecontroleerde clubboeken. Een ID kan een doorstart omvatten."""
import csv
import gzip
import json
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean
import sys
from clubroutes327 import save

FIELDS = 'kas_open kas_slot gewone_opbouw afwijking absolute_fout verplichtingen te_laat loon_slot zonder_verkoop_rood gemist spelersloon lonen_jaar betaalruimte loonruimte rechten locatie sponsor beker premie_eu trainer staf onderhoud exploitatie rente investering verkoopkas aankoopkas termijnen'.split()
STATS = FIELDS + 'negatief uitstaand herstel uitspraak gewoon_inkomen overige_kosten stadion_netto algemene_kosten'.split()
PERIODS = ['1-5','6-10']

def metrics(entries):
    return {f:mean(r[f] for r in entries) for f in STATS}

def clean(row):
    return {k:round(v,7) if isinstance(v,float) else v for k,v in row.items()}

def main(path,root):
    if not __debug__:
        raise RuntimeError('Voer de controle zonder -O uit.')
    with gzip.open(path/'geld.csv.gz','rt') as raw:
        table=list(csv.DictReader(raw,delimiter=';'))
    assert len(table)==len({(r['jaar'],r['id']) for r in table})==2720
    assert Counter(int(r['jaar']) for r in table)=={i:272 for i in range(1,11)}
    assert len(set(r['land'] for r in table))==8
    groups=defaultdict(list)
    first,bankrupt={},set()
    books={}
    for year in range(1,11):
        with gzip.open(root/f'season-{year}-cash.json.gz') as stream:
            yr=json.load(stream)
        if not books:build=yr['build']
        assert yr['build']==build and yr['seed']==23901 and yr['year']==year and yr['checked']==272 and not yr['issues']
        for k,b in yr['clubs'].items():
            book=b['ledger']
            def total(keys):
                return sum(round((book.get(q) or 0)*1000) for q in keys.split())
            net=total('gate merch9 goods9 catering37 event9')
            income=total('income merit sponsor20')+net
            cost=total('operating maintenance')-total('repairs37 licence9 coach21 staff20 bonus clubEvents serviceExit44')
            books[year,k]=(net,income,cost,total('playerCost11'))
    assert len(books)==2720
    for r in sorted(table,key=lambda r:int(r['jaar'])):
        i=r['jaar']=int(r['jaar'])
        assert bool(int(r['gemist']))==(r['klasse']=='geen')
        assert (r['toestand']=='gespeeld')==(r['klasse']!='geen')
        k=r['id']
        first.setdefault(k,r['start'])
        for f in FIELDS:r[f]=int(r[f])
        net,income,cost,salary=books[i,k]
        assert salary==r['spelersloon'] and income-cost-salary==r['gewone_opbouw']
        r.update(gewoon_inkomen=income,overige_kosten=cost,stadion_netto=net,algemene_kosten=cost+r['spelersloon'])
        r.update(negatief=int(r['gewone_opbouw']<0),uitstaand=int(r['loon_slot']>0),
                 herstel=int(r['besluit']=='hersteld'),uitspraak=int(r['besluit']=='failliet'))
        if r['uitspraak']:bankrupt.add(k)
        for land in ['alle',r['land']]:
            def tiers(x):
                return [x]+(['4+5'] if x in ('4','5') else [])
            for tier in ['alle']+tiers(r['administratief']):
                groups[land,tier,'alle'].append(r)
                if r['toestand']=='gespeeld':groups[land,tier,'gespeeld'].append(r)
            for tier in tiers(first[k]):groups[land,tier,'start'].append(r)
            for tier in tiers(r['start']):groups[land,tier,'opening'].append(r)
    assert len(first)==272
    years,full,bridge=[],[],[]
    for (country,d,selection),data in sorted(groups.items()):
        bucket=defaultdict(list)
        for r in data:bucket[r['jaar']].append(r)
        for y in range(1,11):
            a=bucket[y]
            years.append(clean(dict(land=country,klasse=d,groep=selection,jaar=y,n=len(a),
                          **(metrics(a) if a else {f:None for f in STATS}))))
        # Een stand na doorstart kan niet voor de oude club spreken.
        # Toon hem wel in de jaarcijfers en de afzonderlijke analyse per clubplaats.
        byclub=[defaultdict(list),defaultdict(list)]
        for r in data:byclub[int(r['jaar']>5)][r['id']].append(r)
        same=set(byclub[0])&set(byclub[1])
        periods=[]
        for j,clubs in enumerate(byclub):
            raw=[r for k in sorted(clubs) for r in clubs[k]]
            fixed={k:metrics(clubs[k]) for k in sorted(same)}
            series={}
            for how,items,ids in [
                ('clubjaren',raw,len(clubs)),('zelfde plaatsen',list(fixed.values()),len(fixed)),
                ('zelfde clubs', [v for k,v in fixed.items() if k not in bankrupt],len(same-bankrupt))]:
                stats=metrics(items) if items else {f:None for f in STATS}
                series[how]=stats
                full.append(clean(dict(land=country,klasse=d,groep=selection,weging=how,periode=PERIODS[j],
                           clubs=ids,jaren=len(raw) if how=='clubjaren' else
                           sum(len(clubs[k]) for k in same if how=='zelfde plaatsen' or k not in bankrupt),**stats)))
            periods.append(series)
        if not same:continue
        for f in STATS:
            both=[m['clubjaren'][f] for m in periods]
            fixed=[m['zelfde plaatsen'][f] for m in periods]
            stay=[m['zelfde clubs'][f] for m in periods]
            delta=both[1]-both[0]
            kept=fixed[1]-fixed[0]
            effect=(both[1]-fixed[1])-(both[0]-fixed[0])
            assert abs(delta-kept-effect)<1e-6
            if (d=='alle' and selection=='alle') or selection=='start':
                assert abs(effect)<1e-6
            bridge.append(clean(dict(land=country,klasse=d,groep=selection,post=f,zelfde_plekken=len(same),
                          zonder_doorstart=len(same-bankrupt),verschil=delta,zelfde_plekken_verschil=kept,
                          samenstelling_en_jaren=effect,vaste_clubs_verschil=None if stay[0] is None else stay[1]-stay[0])))
    # Elk jaar behoort tot precies één land en één klasse. Ook voor echte
    # speeljaren en vaste groepen moet het wereldgemiddelde opnieuw sluiten.
    for y in range(1,11):
        for sel in ('alle','gespeeld','start','opening'):
            check=[r for r in years if r['groep']==sel and r['jaar']==y]
            if sel in ('alle','gespeeld'):
                grand=next(r for r in check if r['land']==r['klasse']=='alle')
            else:
                grand=next(r for r in years if r['groep']=='alle' and r['jaar']==y and r['land']==r['klasse']=='alle')
            detail=[r for r in check if r['land']!='alle' and r['klasse'] not in ('alle','4+5') and r['n']]
            assert sum(r['n'] for r in detail)==grand['n']
            for f in STATS:
                assert abs(grand[f]-sum(r[f]*r['n'] for r in detail)/grand['n'])<1e-6
    save(path/'tijdvakken.csv.gz',full)
    save(path/'jaarbeeld.csv.gz',years)
    save(path/'groepswisseling.csv.gz',bridge)
    for r in full:
        if r['klasse']=='alle' and r['land']=='alle' and r['weging']=='clubjaren':
            print(path.name,r['periode'],r['groep'],r['jaren'],*(round(r[f],4) for f in
                  ['te_laat','uitstaand','herstel','uitspraak','gewone_opbouw','zonder_verkoop_rood']))
if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('Geef eerst de map met tabellen en dan de map met seizoenen.')
    main(*map(Path,sys.argv[1:]))
