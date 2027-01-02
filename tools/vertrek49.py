"""Verbind de feitelijke jaarbeslissing aan vier kenmerken, inzet en beginregistratie."""
import csv
import gzip
import json
from collections import Counter,defaultdict
from pathlib import Path
from statistics import mean
import sys

sim,folder,source,out=map(Path,sys.argv[1:5])
out.mkdir(exist_ok=True,parents=True)

def read(name):
    with (folder/f'spelers44-{name}.csv').open(encoding='utf-8-sig',newline='') as f:
        yield from csv.DictReader(f,delimiter=';')

def table(name,keys,items):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';',lineterminator='\n')
        w.writerow(keys.split('|'))
        w.writerows(items)

skills=['kracht','precisie','massa','conditie']
changes=defaultdict(dict)
for r in read('ontwikkeling'):
    k=int(r['jaar']),r['speler']
    assert r['eigenschap'] not in changes[k]
    changes[k][r['eigenschap']]=r
exits={(int(r['jaar']),r['speler']):r for r in read('uitstroom')}
groups=defaultdict(list)
examples=[]
annual=[]
seen=set()
years=sorted(map(json.loads,source.read_text().splitlines()),key=lambda r:r['year'])
for i,trial in enumerate(years,1):
    assert i==trial['year']
    with gzip.open(sim/f'season-{i}-opening.json.gz') as f:world=json.load(f)
    assert (world['build'],world['seed'])==(trial['hash'],trial['seed'])
    assert world['clubs']['c0']['division'] in range(1,6)
    origins={p['id']:t['division'] for t in world['clubs'].values() for p in t['roster']}
    for r in trial['school']:
        line=exits.pop((r['year'],r['id']))
        assert line['soort']=='ander werk vanuit opleiding'
        assert (r['name'],r['age'],r['day'])==(line['naam'],int(line['leeftijd']),int(line['dag']))
    counts=Counter()
    for r in trial['observations']:
        k=i,r['id']
        assert r['year']==i and r['day']==172 and k not in seen
        seen.add(k)
        a=changes.pop(k)
        assert set(a)==set(skills)
        values=[a[s] for s in skills]
        assert all(int(x['leeftijd'])==r['age'] and abs(float(x['activiteit'].replace(',','.'))-r['minutes'])<=.50001 for x in values)
        assert [int(x['eind']) for x in values]==r['attrs']
        r['delta']=[int(x['verschil']) for x in values]
        r['initial']=int(values[0]['niveau'])
        line=exits.pop(k,None)
        assert (line is not None)==(r['outcome']!='speelt door')
        counts[r['outcome']]+=1
        if line:
            assert line['soort'].startswith(r['outcome'])
            assert (r['name'],r['age'],r['day'])==(line['naam'],int(line['leeftijd']),int(line['dag']))
            if r.get('club'):assert r['club']==line['club uitstroom']
        if r['free']>=2 or (r['age']<25 and line) or r['age']>=40 and r['fit']==100 and r['outcome']=='speelt door':
            examples.append([i,r['day'],r['id'],r['name'],r['age'],r['club'],r['free'],r['fit'],r['injuries'],r['minutes'],r['outcome'],r['chance'],r['roll']])
        age='tot 25' if r['age']<25 else '25–29' if r['age']<30 else '30–34' if r['age']<35 else '35+'
        use='0' if float(values[0]['activiteit'].replace(',','.'))==0 else '1–899' if r['minutes']<900 else '900+'
        groups['leeftijd',age,'alle'].append(r)
        groups['inzet',age,use].append(r)
        if r['age']>=30:
            groups['startniveau 30+',age,'onder 60' if r['initial']<60 else '60–79' if r['initial']<80 else '80+'].append(r)
            if r['id'] in origins:groups['openingsdivisie 30+',age,str(origins[r['id']])].append(r)
        if r.get('club') is None:groups['zonder contract',str(r['free']),'alle'].append(r)
        groups['blessurehistorie',age,'20+ dagen' if r['injuries'] else 'zonder lange blessure'].append(r)
    annual.append([i,trial['hash'],len(trial['school']),sum(counts.values()),counts['pensioen'],counts['ander werk'],counts['speelt door']])
assert not exits,list(exits)[:7]
rows=[]
for keys,g in sorted(groups.items()):
    m=lambda k:round(mean(r[k] for r in g),3)
    retired=sum(r['outcome']=='pensioen' for r in g)
    work=sum(r['outcome']=='ander werk' for r in g)
    rows.append([*keys,len(g),m('age'),m('initial'),m('minutes'),m('fit'),retired,work,round(sum(r['chance'] for r in g),3),
                 *[round(mean(r['delta'][i] for r in g),3) for i in range(4)]])
table('jaren','jaar|worker|ander werk vanuit opleiding|beslissingen|pensioen|ander werk vanuit vrije markt|speelt door',annual)
table('groepen','vergelijking|groep|deelgroep|beslissingen|leeftijd|beginniveau|activiteit|fit|pensioen|ander werk|som pensioenkansen|kracht|precisie|massa|conditie',rows)
table('personen','jaar|dag|speler|naam|leeftijd|werkgever|jaren vrij|fit|ernstig letsel ooit|activiteit|keuze|pensioenkans|trekking',examples)
print('Aangesloten',len(seen),'jaarbeslissingen, plus',sum(row[2] for row in annual),'rechtstreekse uitstroom uit de opleiding.')
