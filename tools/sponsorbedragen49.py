"""Vergelijk de voorstellen en reken de afrekening na onder dezelfde opkomst."""
import csv,gzip,json,sys
from pathlib import Path
from collections import defaultdict,Counter
from math import floor

def read(path):
    with path.open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))

def write(path,rows):
    with path.open('w',encoding='utf-8-sig',newline='')as f:
        w=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        w.writeheader();w.writerows(rows)

def main(path,out,books):
    with gzip.open(path)as f: data=json.load(f)
    out.mkdir(exist_ok=True,parents=True)
    clubs={};games=defaultdict(list)
    for tag,folder in books.items():
        for r in read(folder/'clubs49.csv'):
            clubs[tag,int(r['jaar']),r['id']]=r
        for r in read(folder/'publiek49.csv'):
            games[tag,int(r['jaar']),r['id']].append(r)
    totals=defaultdict(Counter);changed=[];sources=[]
    seen=set()
    for q in data['checks']:
        sources.append(dict(reeks=q['tag'],jaar=q['year'],versie=q['build'],duel=q['round'],proef=data['build'],
            ochtend17=q['checks'][0][1],ochtend19=q['checks'][1][1],afwezig=','.join(t['name']for t in q['absent'])))
        assert [x[0]for x in q['checks']]==[17,19]
        assert q['rows']+len(q['absent'])==272
        assert all(t['pending']for t in q['absent'])
    for r in data['outcomes']:
        key=r['tag'],r['year'],r['id']
        assert key not in seen;seen.add(key)
        archive=clubs[key]
        group=totals[key[:2]]
        group['clubs']+=1
        def settle(case):
            if case['id']is None:return 0
            price,variable=case['price'],case['bonus']
            if case['id']==1:
                seats=sum(int(m['open'])for m in games[key])
                attendees=sum(int(m['aanwezig'])for m in games[key])
                fill=attendees/seats if seats else 0
                return floor(price/1000*(.54+.62*fill)*1000+.5)
            if case['id']==2:
                price+=sum(floor(variable/1000*int(m['aanwezig'])/int(m['open'])*1000+.5)
                    for m in games[key]if m['soort']=='euro' and int(m['open']))
            return price
        row=dict(reeks=key[0],jaar=key[1],id=r['id'],club=r['club'],klasse=r['division'],kas=r['cash'],achterstand=r['arrears'])
        for before,alias in (('old','oud'),('now','nieuw')):
            x=r[before]
            actual=settle(x)
            if before=='old':assert int(archive['sponsor'])==actual,(key,actual,archive['sponsor'])
            row['naam_'+alias]=x['name']
            for field,value in [('gevraagd',x['asked']),('zonder_winst',x['unprofitable']),('ingetrokken',x['withdrawn']),
                ('geen_contract',int(x['id']==None)),('garantie',x['guarantee']),('raming',x['expected']),('bij_zelfde_bezoek',actual)]:
                row[field+'_'+alias]=value
                group[field+'_'+alias]+=value
        moved=any(row[k+'_oud']!=row[k+'_nieuw']for k in ('naam','garantie','raming','bij_zelfde_bezoek'))
        if moved:changed.append(row)
        group['andere_voorwaarden']+=int(moved)
        group['meer_zeker']+=int(row['garantie_nieuw']>row['garantie_oud'])
        group['minder_zeker']+=int(row['garantie_nieuw']<row['garantie_oud'])
    rows=[dict(reeks=k[0],jaar=k[1],**v)for k,v in sorted(totals.items())]
    print(sum(totals.values(),Counter()))
    write(out/'bronnen.csv',sources)
    write(out/'verschillen.csv',changed)
    write(out/'vergelijking.csv',rows)

if __name__=='__main__':
    source,destination,*inputs=sys.argv[1:]
    assert inputs and len(inputs)%2==0
    main(Path(source),Path(destination),{k:Path(v)for k,v in zip(inputs[::2],inputs[1::2])})
