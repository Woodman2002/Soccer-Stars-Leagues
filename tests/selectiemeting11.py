"""Vergelijk de meting van de selecties zelfstandig met de opgeslagen clubjaren."""
from collections import Counter,defaultdict
from pathlib import Path
import csv,gzip,json,sys


def content(path):
    with gzip.open(path) as stream:
        return json.load(stream)


def table(out,kind):
    with gzip.open(out/(kind+'.csv.gz'),'rt',encoding='utf-8-sig',newline='') as stream:
        yield from csv.DictReader(stream,delimiter=';')


def youth_audit(src,years,population,appearances):
    # Independent campaign log from the academy and the player record,
    # including graduates without a domestic club or a playing minute.
    signed=Counter()
    debut=Counter()
    for year in range(1,years+2):
        file=src/f'spelers44-{year}.jsonl.gz'
        if year>years and not file.exists():continue
        with gzip.open(file) as stream:
            for line in stream:
                # The earlier observer buffer can be flushed at the next opening.
                if year>years and line.startswith(f'[{year},'.encode()):break
                if not any(k in line[:38] for k in (b'"antwoord"',b'"vrij contract"',b'"debuut"')):continue
                y,d,kind,*row=json.loads(line)
                if y>years:continue
                if kind=='antwoord' and row[2]:signed[y,d,row[0],row[2]]+=1
                if kind=='vrij contract':signed[y,d,row[0],row[1]]+=1
                if kind=='debuut':debut[y,d,row[1],row[0],row[2]]+=1
    expected=Counter((int(p['contractjaar']),int(p['contractdag']),k,p['club'])
                     for k,p in population.items() if p['contractjaar'])
    assert signed==expected,(signed-expected,expected-signed)
    first=Counter(appearances[k] for _,_,k,_ in signed if k in appearances)
    assert debut==first,(debut-first,first-debut)
    for y,d,k,t,age in first:
        p=population[k]
        assert int(p['debuut'])==y and int(p['debuutleeftijd'])==age,(k,y,d,t,age,p)
    print('Contractdag en werkgever',signed.total(),'debuutdag, club en leeftijd',debut.total())
    print('Leeftijd bij het eerste binnenlandse optreden na opleiding',Counter(k[-1] for k in debut))


def audit(src,out,years):
    observed=Counter()
    appearances={}
    match_counts=Counter()
    available=Counter()
    for row in table(out,'opstellingen'):
        year=int(row['jaar'])
        assert year<=years
        key=year,row['id']
        observed[key]+=float(row['minuten'])
        if float(row['minuten'])>0:
            k=row['id']
            event=year,int(row['dag']),k,row['club'],int(row['leeftijd'])
            appearances[k]=min(appearances.get(k,event),event)
        available[key]+=row['beschikbaar']=='True'
        match_counts[year,row['duel'],row['club']]+=row['basis']=='True'
    assert all(value==5 for value in match_counts.values())
    stored={}
    talent=set()
    transfers=Counter()
    for year in range(1,years+1):
        book=content(src/f'season-{year}-players.json.gz')
        for person in book['rows']+book['external42']:
            k=year,person['id']
            assert k not in stored
            stored[k]=person.get('actualClubMinutes') or 0
            assert abs(observed[k]-stored[k])<.001,(k,observed[k],stored[k])
        for identity,origin,destination in book['graduates']:
            talent.add((year,identity,destination))
        for move in book['market']:
            if move[5] in book['teams'] and move[7]!='Koopoptie':
                transfers[year,move[1],move[2],move[5],round(1000*move[6])]+=1
    assert set(observed)<=set(stored)
    print('Minuten',len(observed),'spelersjaren in opstellingen op',len(stored),'personen in de jaarboeken, met herhaling per seizoen')
    population={p['id']:p for p in table(out,'loopbanen')}
    signed={(int(p['contractjaar']),key,p['club']) for key,p in population.items() if p['contractjaar']}
    assert signed==talent,(len(signed-talent),len(talent-signed))
    print('Eerste profcontracten',len(talent))
    youth_audit(src,years,population,appearances)
    arrivals=Counter()
    groups=defaultdict(list)
    for r in table(out,'mutaties'):
        year=int(r['jaar'])
        if r['prijs'] and year<=years:
            arrivals[year,int(r['transactie']),r['id'],r['club'],int(r['prijs'])]+=1
        groups[r['groep']].append(r)
    assert arrivals==transfers,(transfers-arrivals,arrivals-transfers)
    for rows in groups.values():
        for key in ['plaats','nieuw']:
            positions=[int(r[key]) for r in rows if r[key]]
            assert sorted(positions)==list(range(1,len(positions)+1))
        assert len({r['id'] for r in rows})==len(rows)
    print('Overgangen',arrivals.total(),'bij',len(groups),'wijzigingen inclusief meervoudig vertrek of komst')
    closed=content(out/f'selectie-after-{years}.json.gz')
    assert set(population)==set(closed['people'])
    start=content(out/'selectie-before-1-0.json.gz')
    initial={k for k,p in start['people'].items() if p['kind']=='club'}
    years_by_id=Counter()
    for (year,key),n in available.items():
        if n>0:years_by_id[key]+=1
    for season in range(years+1):
        cohort=initial if season==0 else {k for y,k,t in talent if y==season and t in start['clubs']}
        sample=[population[k] for k in cohort]
        home=lambda p:closed['people'][p['id']]
        noduel=[p for p in sample if int(p['duels'])==0]
        print('Start' if season==0 else f'Eerste contracten S{season}',len(sample),'zonder speelminuten',len(noduel),
              'waarvan hele periode beschikbaar in minstens één duel per jaar',
              sum(years_by_id[p['id']]==years-max(1,season)+1 for p in noduel),
              'waarvan als clubspeler op laatste meetpunt',sum(home(p)['kind']=='club' for p in noduel),
              'waarvan open vertrekwens op laatste meetpunt',sum(home(p).get('status')=='open' for p in noduel),
              'waarvan rol op laatste meetpunt',Counter(home(p).get('role') for p in noduel if home(p)['kind']=='club'))
    for year in range(1,years+1):
        poll=content(out/f'selectie-before-{year}-27.json.gz')
        players=poll['people']
        roles=Counter()
        for key,p in players.items():
            if p['kind']!='club' or not available[year,key]:continue
            if observed[year,key]==0:
                roles[p.get('role')]+=1
        print('Nul minuten bij inzetbare spelers naar rol op dag 27',year,roles)


if __name__=='__main__':
    if not __debug__:raise SystemExit('Deze controle vereist actieve assertions.')
    source,results,end=sys.argv[1:]
    audit(Path(source),Path(results),int(end))
