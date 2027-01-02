"""Verifieer op de oorspronkelijke regels wanneer drie jeugdcontracten in de marktvolgorde kwamen."""
from pathlib import Path
import gzip,sys,json,hashlib
base=Path('bewijs')
source=base/'v257-jeugd.json'
cases=[('p1a6f8xl-0','Kobbie Roberts','c65','prwp43c-0',4,2375),('p1cmnyts-1','Antonio De Santis','c164','ph4yccl-0',3,2050),('p1a72x0s-0','Martin Perković','c203','p4q96k1-0',0,920)]
youth={k for k,*_ in cases};targets={r[3]for r in cases};clubs={r[2]for r in cases}
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
if len(sys.argv)>1:
    sim=Path(sys.argv[1])/'dist/sim-23901-20'
    sourceplayers=sim/'season-1-players.json.gz'
    games=sim/'season-1-events.jsonl.gz'
    players=json.load(gzip.open(sourceplayers))
    selected=[(p['id'],p['name'],p['team'])for p in players['rows']if p['id']in youth]
    grads=[r for r in players['graduates']if r[0]in youth];events=[]
    with gzip.open(games)as stream:
        for i,line in enumerate(stream,1):
            if b'"day":5,'in line[:65]:break
            if not any(k in line for k in (b'"event":"signed"',b'"event":"academy"',b'"event":"academy-offers"',b'"event":"free-proposal"',b'"event":"live-choices44"')):continue
            e=json.loads(line)
            if (e.get('player')in youth|targets or e['event']=='academy'and e['club']in clubs)and e['day']<5:events.append([i,e])
    source.write_text(json.dumps(dict(bronnen={p.name:digest(p)for p in [sourceplayers,games]},names=selected,graduated=grads,events=events),ensure_ascii=False,indent=2))
original=json.loads(source.read_text())
assert len(original['graduated'])==len(original['names'])==3
meta=json.loads((base/'neutraal/bron.json').read_text())
assert original['bronnen']['season-1-events.jsonl.gz']==next(v for k,v in meta['origineel'].items()if k.endswith('season-1-events.jsonl.gz'))
finance=json.loads((base/'v257-kas.json').read_text())['events']
E=original['events'];assert E==sorted(E,key=lambda r:r[0])
for young,name,club,player,day,weekly in cases:
    assert [young,name,club]in original['names']
    assert [r[2]for r in original['graduated']if r[0]==young]==[club]
    def event(tag,id,owner=None):
        rows=[(i,r)for i,r in E if r['event']==tag and (id is None or r.get('player')==id)and(not owner or r.get('club')==owner)]
        assert len(rows)==1
        return rows[0]
    signed,entry=event('signed',young,club)
    accepted,academy=event('academy',None,club)
    rival=club if club!='c203'else 'c18'
    proposed,offer=event('free-proposal',player,rival)
    final,decision=event('live-choices44',player)
    assert proposed<signed<accepted<final
    assert entry['day']==day==academy['day']
    assert round(entry['weekly']*1000)==weekly
    assert any(r[0]==young and r[2]==club and round(r[3]*1000)==weekly for r in academy['arrive'])
    print(club,name,weekly,'dag',day,'regels',proposed,signed,accepted,final)
    if club=='c203':
        assert len(academy['squad'])==8
        continue
    assert [b['valid'] for b in decision['bids']if b['club']==club]==[False]
    rows=[r for r in finance if r.get('t')==club and r['day']==day and 'ok'in r]
    before=next(r for r in reversed(rows)if r['ok']);after=next(r for r in rows if not r['ok'])
    assert rows.index(before)<rows.index(after)and before['terms']==after['terms']
    assert before['terms']['weekly']==offer['weekly']
    assert set(map(tuple,after['crew']))-set(map(tuple,before['crew']))=={(young,name)}
    assert len(after['crew'])==len(before['crew'])+1
    assert {r[0]for r in academy['squad']}=={r[0]for r in after['crew']}
    year=2 if club=='c65'else 1
    values=[round(r['years'][year-1]['cash']*1000)for r in [before,after]]
    print('voor en na de jeugdinschrijving, seizoensraming',year,*values,after['reason'])
