"""Gebruik de transacties uit het afgesloten seizoen en de beide vroege vrijelijsten uit 2.41."""
import gzip,json,sys
from pathlib import Path
src=Path(sys.argv[1])
for y in range(1,11):
    path=lambda s:src/f'season-{y}-{s}.json.gz'
    read=lambda s:json.load(gzip.open(path(s)))
    if not path('market-after-window').is_file():break
    e=read('market-opening');l=read('market-after-window')
    assert e['day']==0 and e['year']==l['year']==y and e['build']==l['build'] and e['seed']==l['seed']==23901
    ids={p['id']for p in e['rows']['players']if not p['club']}
    signed={p['id']for p in l['rows']['players']if p['club']and p['id'] in ids}
    opening=read('opening')
    if y==1:
        small={k for k,t in opening['clubs'].items()if t['quality']<55}
        assert len(small)==39
    q=dict(year=y,n=len(ids),day=l['day'],signed=len(signed),worker=e['build'])
    assert {row[0]for row in opening['free']}==ids
    if path('players').is_file():
        transfers=[a for a in read('players')['market']if a[0]==y and a[7]=='Transfervrij']
        first={a[2]:a for a in transfers if a[2]in ids}
        q.update(yearFree=len(transfers),openingSignatures=len(first),deadline=sum(a[1]<=26 for a in first.values()),other=sum(a[1]<=26 and a[2]not in ids for a in transfers),firstDay=sum(a[1]==0 for a in first.values()),within3=sum(a[1]<=2 for a in first.values()),different=sorted({a[2]for a in first.values()if a[1]<l['day']}^signed))
        group=[x for x in transfers if x[5]in small]
        q.update(small=len(group),smallSummer=sum(t[1]<=26 for t in group))
        after=src/f'season-{y+1}-opening.json.gz'
        if after.is_file():
            roster={k:t['roster']for k,t in json.load(gzip.open(after))['clubs'].items()}
            assert all(all(a['rating']>=b['rating']for a,b in zip(row,row[1:]))for row in roster.values())
            winner=lambda t: t[2]in [p['id']for p in roster[t[5]][:5]]
            eq=lambda t: len(roster[t[5]])>5 and roster[t[5]][4]['rating']==roster[t[5]][5]['rating']
            q.update(smallTopFive=sum(winner(x)for x in group),smallIncomplete=sum(len(roster[x[5]])<5 and winner(x)for x in group),tieAtCutoff=sum(eq(x)and winner(x)for x in group))
    print(json.dumps(q))
