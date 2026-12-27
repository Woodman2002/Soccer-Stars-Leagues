"""Read completed steps only. No game code, RNG, or live calendar access."""
import csv, gzip, json, hashlib, subprocess, sys
from pathlib import Path
src=Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist/sim-23901-20')
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('../Onderzoek-2.44')
log=out/'controles'
lines=(log/'sim.jsonl').read_text().splitlines(keepends=True)
header,*steps=[json.loads(line) for line in lines if line.endswith('\n')]
digest=lambda name:hashlib.sha256(Path(name).read_bytes()).hexdigest()
assert header['seed']==23901 and header['perHalf']==20 and header['exact'] and header['role']=='vrij' and header['clubs']==272 and header['workers']==4
assert header['seasons']==10 and header['build']==digest('dist/site/world/game-worker.js') and header['roundBuild']==digest('dist/site/world/game-round.js')
complete=[r for r in steps if r['finished']]
assert [r['year'] for r in complete]==list(range(1,len(complete)+1))
allrows=[]
for r in complete:
 y=r['year']
 ts=[s for s in steps if s['year']==y]
 assert [s['day'] for s in ts]==[*range(14,169,14),172]
 assert all(s['year']==y and s['clubs']==272 and s['seed']==23901 for s in ts)
 assert r['valid'] and r['afterValid'] and r['nextYear']==y+1
 assert r['issues']==0 and r['unexplained42']==0 and r['clubBooks']==272 and not r['cash']['issues'],r
 assert r['lineups']['missing']==0
 data=json.loads((src/f'season-{y}.json').read_text())
 assert data['build']==header['build'] and data['year']==y and data['seed']==23901
 m=data['matches']
 assert m['games']==r['games']==sum(m['byType'].values()) and m['missing']==0 and m['perHalf']==20
 assert m['withStats']+m['forfeits']==r['games']
 assert r['lineups']['recorded']+r['lineups']['forfeits']+m['byType'].get('intl',0)==r['games']
 assert data['technical']['clock']['errors']==0
 with gzip.open(src/f'duels-{y}.json.gz','rt') as f:duels=json.load(f)
 assert duels['build']==header['build'] and duels['year']==y
 games=duels['results']
 assert len(set(g['id'] for g in games))==len(games)==r['games']
 assert all(g['stats']!=bool(g.get('forfeit')) for g in games)
 assert m['forfeits']==sum(bool(g.get('forfeit')) for g in games)
 scores=[[g['id'],g['h'],g['a'],g['sc'],g.get('winner')] for g in games]
 assert hashlib.sha256(json.dumps(scores,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()==r['scores']
 with gzip.open(src/f'season-{y}-cash.json.gz','rt') as f:cash=json.load(f)
 assert cash['build']==header['build'] and cash['seed']==23901 and not cash['issues'] and len(cash['clubs'])==272
 check=log/f'alle-dagen-S{y}.jsonl'
 if not check.exists():
  raw=subprocess.check_output(['node','tools/volgen44.mjs',src,'23901',str(y)])
  check.write_bytes(raw)
 snapshots=[json.loads(s) for s in check.read_text().splitlines()]
 assert snapshots[-1]['year']==y+1 and snapshots[-1]['kind']=='volgende opening'
 assert snapshots[-2]['games']==r['games'] and snapshots[-2]['kind']=='slot'
 ids=[k for k,t in cash['clubs'].items() if t['difference'] is None or t['ledger'].get('other') is None]
 assert len(ids)==272-cash['checked']
 times=lambda k:sum(t['times'][k] for t in ts)
 row=dict(S=y,uitslagen=r['games'],gespeeld=m['withStats'],toegekend=m['forfeits'],
          clubduels=r['lineups']['recorded'],zonder_opstelling=r['lineups']['missing'],
          klokken=data['technical']['clock']['compared'],klokfouten=data['technical']['clock']['errors'],
          rood_slot=data['clubs']['negativeCash'],loon_open_slot=data['clubs']['arrears'],
          niet_ingeschreven=len(snapshots[26]['unregistered']),failliet=r['closures'],
          boeken=r['clubBooks'],direct_gekoppeld=cash['checked'],afzonderlijk=', '.join(ids),
          kasverschillen=len(cash['issues']),overdracht_verschil_eur=round(r['unexplained42']*1000),
          herstelpunten=len(snapshots)-1,parallel=times('batched'),duels_ms=times('roundMs'),
          kalender_ms=times('calendarMs'),controle_en_opslaan_ms=times('auditSaveMs'),
          cpu_ms=times('cpuMs'),looptijd_ms=sum(t['ms'] for t in ts),hoogste_rss_MiB=round(max(t['rss'] for t in ts)/1048576),
          volgende_bytes=r['bytes'],uitslaghash=r['scores'],eindbestand=digest(src/f'after-{y}.v8'))
 allrows.append(row)
 print(y,*(f'{k}={row[k]}' for k in ['gespeeld','toegekend','rood_slot','loon_open_slot','niet_ingeschreven','failliet','afzonderlijk','kasverschillen','looptijd_ms','hoogste_rss_MiB']),flush=True)
if len(complete)==10:
 assert len(steps)==130 and steps[-1]==complete[-1]
 assert digest(src/'after-10.v8')==digest(src/'world.v8')
 with (out/'data/jaarcontrole44.csv').open('w',encoding='utf-8-sig',newline='') as f:
  writer=csv.DictWriter(f,fieldnames=allrows[0],delimiter=';')
  writer.writeheader()
  writer.writerows(allrows)
