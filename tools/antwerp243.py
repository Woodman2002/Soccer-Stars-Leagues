"""Herlees de 2.43-herhaling tot en met inschrijving, apart van de oude jaartotalen."""
from collections import Counter, defaultdict
from pathlib import Path
import gzip
import json
from hashlib import sha256
import sys
from antwerp49 import save


def replay(root,y):
    files={}
    days=set()
    stats=defaultdict(Counter)
    contacts=defaultdict(list)
    moves=defaultdict(list)
    for start in [0,14]:
        file=root/f'periode-{y}-{start}.jsonl.gz'
        body=gzip.decompress(file.read_bytes())
        files[f'blok_{start}']=sha256(body).hexdigest()
        records=map(json.loads,body.splitlines())
        for row in records:
            year,day,kind=row[:3]
            assert year==y
            if kind=='opening':
                assert day==0 and row[3:5]==['c0',None]
                teams={t[0]:t for t in row[5]}
                assert len(teams)==272
            if kind=='transactions':
                for movement in row[3]:
                    a,d,p,name,old,t,price,mode,*_=movement
                    assert a==year
                    if t in teams and d<=17:
                        moves[t].append((d,p,old,mode))
            if day>17:
                continue
            if kind=='available':
                assert row[3:5]==['c0',None] and day not in days
                days.add(day)
            if kind in ('ai','bid','international','follow') and row[3] in teams:
                t,p=row[3:5]
                stats[t][kind]+=1
                if kind=='ai':
                    assert row[18]=='c0' and t!=row[18] and row[17]==teams[t][3]
                    contacts[t].append((day,p,row[6]))
                    assert type(row[6]) is bool
    assert days==set(range(18))
    data=[]
    for t,team in sorted(teams.items()):
        s=stats[t]
        grouped={a[1] for a in contacts[t]}
        approved=[r for r in contacts[t] if r[2]]
        outcomes=Counter(r[-1] for r in moves[t])
        data.append(dict(S=y,club=t,naam=team[1],gebruikersclub=int(t=='c0'),
            klasse=team[3]+1,kas=round(1000*team[4]),selectie=len(team[6]),
            volg=s['follow'],gesprek=s['ai'],personen=len(grouped),positief=len(approved),
            positief_uniek=len({row[1] for row in approved}),bod=s['bid'],internationaal=s['international'],
            huur=outcomes['Huur'],koop=outcomes['Transfer'],vrij=outcomes['Transfervrij'],
            andere=len(moves[t])-sum(outcomes[k]for k in ('Huur','Transfer','Transfervrij'))))
    return data,dict(S=y,**files)


if __name__=='__main__':
    source,dest=map(Path,sys.argv[1:])
    dest.mkdir(exist_ok=True,parents=True)
    stats=[]
    sources=[]
    for y in [1,2]:
        rows,proof=replay(source,y)
        stats.extend(rows)
        sources.append(proof)
    save(dest,'vroeg',stats)
    save(dest,'herhaling',sources)
