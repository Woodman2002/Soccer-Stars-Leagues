"""Verifieer de kleine controlegroep uit 2.41 zonder te corrigeren naar een doelgetal."""
from pathlib import Path
import kansen,hashlib,gzip,json,sys
src=Path('bewijs')
stats=[json.loads(line)for line in (src/'meet241.jsonl').read_text().splitlines()if line.strip()]
files=Path(sys.argv[1])
allrows=[]
for s in stats:
    v=s['key'];year=int(v[-1])
    if sys.argv[1]=='--opgeslagen':
        raw=(src/(v+'-register.json')).read_bytes()
        registry=json.loads(raw)
    else:
        raw=(files/f'season-{year}-players.json.gz').read_bytes()
        assert hashlib.sha256(raw).hexdigest()==s['sourceRegistry']
        roster=json.loads(gzip.decompress(raw))
        registry=[t for t in roster['market']if t[0]==year and t[1]<=26]
        raw=json.dumps(registry,separators=(',',':'),ensure_ascii=False).encode()
        (src/(v+'-register.json')).write_bytes(raw)
    assert hashlib.sha256(raw).hexdigest()==s['registry']
    assert all(t[0]==year and t[1]<=26 for t in registry)
    assert len(registry)==s['deals']
    free=sorted([t[2],t[3],t[1],t[5]] for t in registry if t[7]=='Transfervrij')
    value,players=kansen.analyse(json.loads((src/(v+'.json')).read_text()),v)
    observed=sorted([p['id'],p['naam'],p['tekendag'],p['club']]for p in players)
    assert free==observed
    assert len(free)==s['free']==s['d27']['n']
    print(json.dumps(value,ensure_ascii=False))
    for p in players:p['seizoen']=year
    allrows.extend(players)
if allrows:
    print(json.dumps(dict(jaren=len(stats),alle=len(allrows),uniek=len({p['id']for p in allrows}),
        geinteresseerd=sum(bool(p['links']['volger'])for p in allrows),vroeg=sum(bool(p['links']['eerderDanKeuze'])for p in allrows),
        levend=sum(bool(p['links']['actiefBijEerste'])for p in allrows),
        snel=sum(p['snelleKeuze']for p in allrows),meerdereGeldig=sum(bool(p['links']['geldig'])for p in allrows))))
    (src/'v241-detail.json.gz').write_bytes(gzip.compress(json.dumps(allrows,separators=(',',':'),ensure_ascii=False).encode(),mtime=0))
