"""Herleid registratie, eerste planning, gespeelde clubduels en afrekening na herladen."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/duur327/kalender'
ORIGINAL = '28a89cf1459d0ae84f4524f4d29a64c59adc865635cf04894e46c81ab261bceb'
OUT,ENGINE = ROOT,ORIGINAL
HASH = lambda b: hashlib.sha256(b).hexdigest()


def select_series(name,source=None,wait=False):
    """Bewaar de oude reeks op het gepubliceerde pad. Leid de nieuwe versie af uit haar eigen opening."""
    global OUT,ENGINE
    series=name or (source.name if source and source.name in ('definitief','slot336','slot337','slot338','slot339','slot340','slot341','slot342','slot343') else 'actueel')
    if source and source.name in ('actueel','definitief','slot336','slot337','slot338','slot339','slot340','slot341','slot342','slot343') and source.name!=series:
        raise ValueError(f'Bronmap {source} komt niet overeen met reeks {series}')
    OUT=ROOT if series=='actueel' else ROOT/series
    ENGINE=ORIGINAL if series=='actueel' else None
    first=OUT/'schema-1-0.json.gz'
    if first.exists():
        existing=json.loads(gzip.decompress(first.read_bytes()))
        assert (existing['year'],existing['day'],existing['seed'])==(1,0,23901)
        if ENGINE is not None:
            assert existing['build']==ENGINE
        ENGINE=existing['build']
    if source:
        marker=source/'1-0-opslag.json'
        if wait:
            print('Wacht op de openingsstand',marker,'voor',OUT,flush=True)
            while not marker.is_file():
                time.sleep(2)
        info=json.loads(marker.read_bytes())
        assert (info['year'],info['day'],info['seed'])==(1,0,23901)
        assert info.get('journaal332') and info.get('opstellingen') and not info.get('ingreep')
        assert ENGINE in (None,info['build']),('Andere rekenkern in deze reeks',ENGINE,info['build'])
        ENGINE=info['build']
    assert ENGINE and len(ENGINE)==64,('Nog geen openingsstand voor',series)
    if series!='actueel':
        assert ENGINE!=ORIGINAL,'De oude rekenkern hoort bij de meting actueel'
    print('Reeks',series,ENGINE,flush=True)


def take(base, file='laatste.v8.gz'):
    # Lees één atomair opgeslagen lokale momentopname. Geen seizoen doorspelen.
    js = """
import fs from 'node:fs'; import z from 'node:zlib'; import v8 from 'node:v8'; import crypto from 'node:crypto';
const raw=fs.readFileSync(process.argv[1]),{w,source}=v8.deserialize(z.gunzipSync(raw));
const digest=x=>crypto.createHash('sha256').update(x).digest('hex');
const rows=w.fixtures.filter(f=>f.type!=='intl').map(f=>[f.id,f.h,f.a,f.type,f.code,f.stage,f.day,!!f.withdrawn22]);
const cards=Object.values(w.teams).map(t=>{
 const c=t.commerce9?.year===w.year?t.commerce9:null;
 return [t.id,t.division,!!t.pending22,c?.members,c?.pass,c?.covered];
});
const played=w.fixtures.filter(f=>f.sc),world=JSON.stringify(w);
const close=Object.values(w.teams).map(t=>{
 const c=t.commerce9?.year===w.year?t.commerce9:null;
 return [t.id,t.gateIncome||0,c?.money,c?.remaining,c?.deferred,c?.refund];
});
const data=w.finished?{close,exits:w.withdrawals22?.filter(t=>t.year===w.year)||[]}:{rows,cards};
if(w.day===0)data.strength=w.strength;
console.log(JSON.stringify({year:w.year,day:w.day,build:source.build,seed:w.seed,source:digest(raw),...data,
 worldHash:digest(world),bytes:Buffer.byteLength(world),gameHash:digest(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner])))}));
"""
    data=json.loads(subprocess.check_output(['node','--input-type=module','-e',js,str(base/file)]))
    y,d=data['year'],data['day']
    assert data['build']==ENGINE and data['seed']==23901
    check=json.loads((base/f'{y}-{d}-opslag.json').read_bytes())
    for k in ('year','day','seed','build','bytes','gameHash'):
        assert data[k]==check[k]
    if d not in (0,27,172):
        return
    if ENGINE==ORIGINAL and y==1 and d==27:
        assert data['worldHash']=='409aa68b9f290239b2bd8aa5bf752c41486587ee0e052e6cd5b2fabff22443f1'
    path=OUT/f'schema-{y}-{d}.json.gz'
    if path.exists():
        old=json.loads(gzip.decompress(path.read_bytes()))
        assert all(data[k]==v for k,v in old.items())
    tmp=path.with_suffix('.nieuw')
    tmp.write_bytes(gzip.compress(packed(data),mtime=0))
    tmp.replace(path)
    print(path.name,len(data.get('rows',[])),path.stat().st_size)


def listen(base,until=10):
    """Bewaar agenda, kaartverkoop en eindstand vóór afrekening. Laat de proef ongemoeid."""
    OUT.mkdir(exist_ok=True)
    for y in (1,2,5,8):
        opening=f'opening-{y}.v8.gz'
        if y<=until+1 and (base/opening).is_file() and not (OUT/f'schema-{y}-0.json.gz').is_file():
            take(base,opening)
    last=None
    while True:
        y,d=max((tuple(map(int,p.name.split('-')[:2])) for p in base.glob('[0-9]*-[0-9]*-opslag.json')),default=(0,-1))
        if (y,d)!=last and (d in (0,27,172) and y<=until or d==0 and y==until+1):
            # Het overzicht en de eigenlijke wereld worden kort na elkaar vervangen.
            try:
                if not (base/'laatste.v8.gz').exists():
                    time.sleep(.5)
                    continue
                take(base)
            except (FileNotFoundError,subprocess.CalledProcessError,json.JSONDecodeError) as error:
                print('Herlees stand',y,d,error,flush=True)
                time.sleep(2)
                continue
            if (OUT/f'schema-{y}-{d}.json.gz').exists():
                last=(y,d)
        if y>until and (d>0 or last==(y,0)):
            return
        time.sleep(.5 if d in (164,172) else 2)


def packed(obj):
    return json.dumps(obj,separators=(',',':'),ensure_ascii=False).encode()


def euro(x):
    return round(1000*(x or 0))


def unique(rows,key):
    result={r[key]:r for r in rows}
    assert len(result)==len(rows)
    return result


def groupcheck(rows,groups):
    """Bewijs per groep en per ronde dat alle verplichte thuis/uitparen er één keer zijn."""
    byes={}
    actual=defaultdict(list)
    for _,h,a,kind,code,stage,day,void in rows:
        if kind in ('league','wait'):
            actual[kind,code].append((h,a,stage))
            assert not void
    for (kind,code),ids in groups.items():
        n=len(ids)
        rounds=0 if n<2 else 2*(n-1+n%2)
        assert kind=='wait' or n<=8
        games=actual.pop((kind,code),[])
        assert Counter((h,a) for h,a,_ in games)==Counter((h,a) for h in ids for a in ids if a!=h),code
        assert all(0<=stage<rounds for _,_,stage in games)
        for i in ids:
            byes[i]=[]
        for r in range(rounds):
            active=[i for h,a,s in games if s==r for i in (h,a)]
            assert len(active)==len(set(active))==n//2*2
            for i in ids-set(active):
                byes[i].append(r+1)
        assert all(len(byes[i])==rounds-2*(n-1) for i in ids)
    assert not actual
    return byes


def extract243(file,worker=None):
    # De latere, afgebroken 2.43-herhaling bevat S1–6 en het echte rooster op S7 dag 28.
    sha=HASH(file.read_bytes())
    assert sha=='86fe206eaada854cf14dcd86b184c6189255fcf922ddcb0dc72091964ac753f8'
    js="""
import fs from 'node:fs'; import z from 'node:zlib'; import v8 from 'node:v8';
import crypto from 'node:crypto'; import assert from 'node:assert/strict';
const {w,build}=v8.deserialize(z.zstdDecompressSync(fs.readFileSync(process.argv[1])));
const fixtures=w.fixtures.filter(f=>f.type==='league');
const rows=fixtures.map(f=>[f.id,f.h,f.a,f.type,f.code,f.stage,f.day,!!f.withdrawn22]);
const teams=Object.values(w.teams).map(t=>{
 const p=w.history[0].clubs[t.id];
 return [t.id,t.name,t.country,t.division,!!t.pending22,p?.division,p?.place,!!p?.uncontested22,t.licence?.restarted43];
});
const years=w.history.map(h=>{
 const results=h.scores.map(s=>s.slice(0,11)).concat(h.reports.map(r=>[r.h,r.a,...r.sc,r.day,r.type,r.code,r.stage,r.prizes,r.gate||0,r.forfeit14]));
 return [h.year,results.filter(s=>s[5]==='league').length,results.filter(s=>s[5]!=='intl'&&s[10])];
});
const t=w.teams.c237,c=t.commerce9;
const card={members:c.members,pass:c.pass,remaining:c.remaining,covered:c.covered,deferred:c.deferred,gate:t.gateIncome};
const results=fixtures.filter(f=>f.sc).map(f=>[f.id,f.sc,f.gate,!!f.forfeit14]);
console.log(JSON.stringify({build,year:w.year,day:w.day,seed:w.seed,years,rows,teams,card,results}));
// Alleen op twee wegwerpkopieën. Geen toeschrijving van de proefsommen aan het archief.
if(process.argv[2]){
 const code=fs.readFileSync(process.argv[2]);
 assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
 assert.equal(crypto.createHash('sha256').update(code).digest('hex'),build);
 globalThis.self={};
 const body=code.toString().split('const module49=')[0];
 const {F,C}=new Function(body+'\\nreturn {F:module15,C:module48}')();
 const euros=x=>Math.round((x||0)*1000);
 for(const miss of [false,true]){
  const a=structuredClone(w),home=a.teams.c237,s=home.commerce9;
  const games=a.fixtures.filter(f=>s.covered.includes(f.id)).sort((a,b)=>a.day-b.day);
  assert.equal(games.at(-1).id,'f2413');
  for(const f of games){
   a.day=f.day;
   if(miss&&f.id==='f2413'){
    for(const p of home.roster.slice(4))p.suspended20=f.day+1;
    C.simulateFixture(a,f,true);
    assert.deepEqual(f.sc,[0,3]);
    assert.deepEqual(f.forfeit14.available,[4,8]);
    assert(!f.stats&&!f.sales9&&!f.attendance&&!f.gate);
   }else F.gameSales9(a,f,home,a.teams[f.a]);
  }
  const releases=games.map(f=>euros(f.sales9?.released));
  assert.deepEqual(releases,[2737,2737,2737,2736,2737,miss?0:2736]);
  const before=euros(home.gateIncome),cash=euros(home.cash),refund=miss?2736:0;
  assert.equal(euros(s.deferred),refund);
  a.day=172;
  for(let n=0;n<2;n++){
   F.endSales9(a,home);
   assert.equal(euros(s.refund),refund);
   assert.equal(cash-euros(home.cash),refund);
   assert.equal(before-euros(home.gateIncome),refund);
  }
  console.error('2.43 tegenproef',miss?'verstek':'zes verkopen',releases,'terug',refund);
 }
}
"""
    args=['node','--input-type=module','-e',js,str(file)]
    if worker:
        args.append(str(worker))
    return dict(sha=sha,**json.loads(subprocess.check_output(args)))


def historical(old):
    assert old['build']=='f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d'
    assert (old['year'],old['day'],old['seed'])==(7,28,23901)
    assert [(y,n) for y,n,_ in old['years']]==[(i,1792) for i in range(6,0,-1)]
    (cup,)=[s for y,_,games in old['years'] for s in games]
    assert cup[:8]==['c19','c29',3,0,51,'cup','Nederland',1]
    assert cup[9]==0 and cup[10]['available']==[11,4] and old['years'][0][2]==[cup]
    clubs=unique(old['teams'],0)
    assert [i for i,t in clubs.items() if t[4]]==['c29','c33','c194','c211','c262','c270']
    groups=defaultdict(set)
    for i,_,country,d,out,*_ in clubs.values():
        if not out and d<4:
            groups['league',f'{country}/{d}'].add(i)
    assert len(groups)==32 and Counter(map(len,groups.values()))=={8:31,7:1}
    assert len(groups['league','België/3'])==7
    assert clubs['c236'][7] and clubs['c233'][8]==7
    byes=groupcheck(old['rows'],groups)
    assert len(byes['c237'])==2 and sum(map(len,byes.values()))==14
    games=unique(old['rows'],0)
    assert len(games)==1778 and games['f2413'][1:7]==['c237','c229','league','België/3',10,118]
    scores=unique(old['results'],0)
    assert set(scores)=={i for i,g in games.items() if g[6]<28} and not any(g[3] for g in scores.values())
    assert scores['f2385'][1]==[1,0] and games['f2385'][1:3]==['c230','c237']
    c=old['card']
    assert sorted(c['covered'])==sorted(i for i,g in games.items() if g[1]=='c237')
    assert c['remaining']==len(c['covered'])==6 and 'f2413' in c['covered']
    assert c['members']*c['pass']==euro(c['deferred'])==euro(c['gate'])==16420
    print('2.43 S7 d28',len(games),'gepland',len(scores),'al gespeeld, Roeselare vrij in',byes['c237'])
    for path in ('duur121/Aftrap.csv','duur257/roosters/jaren.csv'):
        table=readcsv(ROOT.parents[1]/path)
        gaps=Counter()
        for row in table:
            gaps[row['jaar']]+=int(row.get('basisplaatsen',row.get('basis')))
        result=[17920-gaps[str(y)] for y in (7,9)]
        assert result==([140,270] if path.startswith('duur121') else [260,430])
        print(path,'verschil S7 en S9',*result)
    review257()


def review257():
    """Sluit de oudere nuljaren en beide terugbetalingen op de eigen wedstrijdlijsten aan."""
    root=ROOT.parents[1]/'duur257/roosters'
    teams=readcsv(root/'clubs.csv.gz')
    years={(int(r['jaar']),r['id']):r for r in teams}
    assert len(teams)==len(years)==2720
    own=defaultdict(list)
    for f in readcsv(root/'duels.csv.gz'):
        for i in ('thuis','uit'):
            k=(int(f['jaar']),f[i])
            assert k in years
            own[k].append(f)
    empty=Counter()
    refunds=[]
    for (y,i),r in years.items():
        games=own[y,i]
        home=[f for f in games if f['thuis']==i]
        assert len({f['dag'] for f in games})==len(games)
        assert sum(not f['verstek'] for f in games)==int(r['alle_duels'])
        assert sum(int(f['losse_omzet'])+int(f['vrijval']) for f in home)==int(r['poort_jaar'])
        assert int(r['poort_voor'])-int(r['poort_jaar'])==int(r['terug'])
        if int(r['terug']):
            (q,)=[f for f in home if f['verstek']]
            assert q['soort']=='league' and not any(int(q[k]) for k in ('basis','aanwezig','vrijval','losse_omzet'))
            refunds.append((y,q['id'],int(r['terug'])))
        assert (not games)==(int(r['fit17'])<5)==(r['soort']=='geen')
        if not games:
            empty['start' if own[y-1,i] else 'vervolg']+=1
            empty['eindereeks' if y==10 else 'speelt' if own[y+1,i] else 'weer leeg']+=1
    assert refunds==[(8,'f2982',8053),(9,'f1773',4380)]
    assert empty=={'start':21,'vervolg':7,'speelt':18,'weer leeg':7,'eindereeks':3}
    assert [(int(years[y,'c19']['alle_duels']),int(years[y,'c19']['poort_jaar']))
            for y in range(4,8)]==[(15,110570),(0,0),(4,10425),(16,157370)]
    print('257',dict(empty),'terug',refunds)


def readcsv(path):
    raw=path.read_bytes()
    if path.suffix=='.gz':
        raw=gzip.decompress(raw)
    return list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig')),delimiter=';'))


def emit(name,rows,write):
    path=(ROOT if name=='rooster243.json.gz' else OUT)/name
    if isinstance(rows,dict):
        b=packed(rows)
    else:
        s=io.StringIO()
        out=csv.DictWriter(s,fieldnames=rows[0].keys(),delimiter=';',lineterminator='\n')
        out.writeheader()
        out.writerows(rows)
        b=s.getvalue().encode()
    if write:
        path.write_bytes(gzip.compress(b,mtime=0) if name.endswith('.gz') else b)
    else:
        stored=path.read_bytes()
        assert (gzip.decompress(stored) if name.endswith('.gz') else stored)==b,name


def snapshot(y,d):
    f=OUT/f'schema-{y}-{d}.json.gz'
    obj=json.loads(gzip.decompress(f.read_bytes()))
    assert (obj['year'],obj['day'],obj['build'],obj['seed'])==(y,d,ENGINE,23901)
    return obj


def gather(base,y,h):
    """Koppel de officiële wedstrijdwaarnemer aan opstellingen, uitslagenarchief en jaarboek."""
    hashes=[]
    def read(name):
        data=(base/name).read_bytes()
        hashes.append(dict(jaar=y,bron=name,sha256=HASH(data)))
        return json.loads(gzip.decompress(data) if name.endswith('.gz') else data)
    def season(name):
        x=read(f'season-{y}-{name}.json.gz')
        assert (x['year'],x['seed'],x['build'])==(y,23901,ENGINE)
        return x
    def reload(year):
        a=read(f'herlaad-{year}.json')
        b=snapshot(year,0)
        assert a['valid'] and a['history']==year-1 and a['games']==0 and a['day']==0
        assert (a['build'],a['seed'],a['year'])==(ENGINE,23901,year)
        assert (a['sourceHash'],a['worldHash'],a['bytes'])==(b['source'],b['worldHash'],b['bytes'])
    reload(y)
    reload(y+1)
    doc=read(f'duels-{y}.json.gz')
    assert doc['build']==ENGINE and doc['year']==h['year']==y
    fixtures=doc['results']
    assert len(unique(fixtures,'id'))==len(h['results'])
    # Neem interlands hier wél mee bij de integriteitscontrole van het gehele spel.
    # Vergelijk alle standen vóór en na de jaarwisseling, inclusief losse entree.
    def key(r):
        return (*r[:8],*map(euro,r[8] or [0,0]),euro(r[9]),bool(r[10]))
    def row(f):
        return [f['h'],f['a'],*f['sc'],f['day'],f['type'],f['code'],f['stage'],f.get('prizes'),f.get('gate'),f.get('forfeit')]
    assert Counter(map(key,h['results']))==Counter(key(row(f)) for f in fixtures)
    assert h['motor']==sum(not f.get('forfeit') for f in fixtures)
    hashes.append(dict(jaar=y,bron='jaren.json uitslagen',sha256=HASH(packed(h['results']))))
    for day in (0,17,19,27,41,55,69,83,97,111,125,139,153,164,172):
        ck=read(f'{y}-{day}-opslag.json')
        assert (ck['year'],ck['day'],ck['build'],ck['seed'])==(y,day,ENGINE,23901)
        played=[[f['id'],f['h'],f['a'],f['sc'],f.get('winner')]
                for f in fixtures if ck['finished'] or f['day']<day]
        assert ck['games']==len(played) and ck['gameHash']==HASH(packed(played)),(y,day)
        if day in (0,27,172) and (OUT/f'schema-{y}-{day}.json.gz').exists():
            stored=snapshot(y,day)
            assert all(stored[k]==ck[k] for k in ('gameHash','bytes'))
    result=[]
    lineup=season('lineups')
    games=unique(lineup['games'],'id')
    assert lineup['recorded']==len(games) and not lineup['missing'] and lineup['perHalf']==20
    for f in fixtures:
        if f['type']=='intl':
            continue
        i=f['id']
        a=f.get('forfeit')
        s=f.get('sales') or {}
        if a:
            assert i not in games and not f['stats'] and not (s or f.get('gate') or f.get('attendance'))
            assert any(a['absent']) and f['sc']==a['score']
            assert a['absent']==[n<5 for n in a['available']]
            count=0
        else:
            g=games.pop(i)
            assert not g['quick'] and f['stats'] and s
            assert (g['day'],g['type'],g['score'])==(f['day'],f['type'],f['sc'])
            assert [side['club'] for side in g['teams']]==[f['h'],f['a']]
            players=set()
            for side in g['teams']:
                starters=[p for p in side['entries'] if p['start']]
                assert len(starters)==5
                for p in starters:
                    assert p['id'] and p['minutes']>0 and p['id'] not in players
                    players.add(p['id'])
            count=len(players)
            assert euro(s['net'])==euro(f.get('gate'))
            assert 0<=s['away']<=s['single'] and euro(s['cost'])==s['shirts']*23+s['scarves']*6
        bonuses=f.get('prizes') or [0,0]
        result.append(dict(jaar=y,id=i,thuis=f['h'],uit=f['a'],soort=f['type'],code=f['code'],ronde=f['stage']+1,
            dag=f['day'],score='-'.join(map(str,f['sc'])),verstek=' '.join(map(str,a['available'])) if a else '',
            premie_thuis=euro(bonuses[0]),premie_uit=euro(bonuses[1]),
            ingetrokken=int(bool(f.get('withdrawn'))),basis=count,plaatsen=f.get('capacity') or 0,
            publiek=f.get('attendance') or 0,los=s.get('single',0),prijs=s.get('price',0),houders=s.get('holders',0),
            opkomst=s.get('served',0),omzet=euro(s.get('net')),vrijval=euro(s.get('released')),
            horeca=euro(s.get('hospitality')),winkel=euro(s.get('revenue')),inkoop=euro(s.get('cost')),
            kosten=euro(s.get('organisation'))))
    assert not games and lineup['forfeits']==sum(bool(f['verstek']) for f in result)
    books=season('cash')
    assert books['checked']==272 and not books['issues']
    states={}
    for d in (0,17,19,27):
        data=read(f'{y}-{d}.json.gz')
        assert (data['year'],data['day'],data['seed'],data['build'])==(y,d,23901,ENGINE)
        states[d]=unique(data['clubs'],'id')
    teams=season('opening')['clubs']
    raw=[]
    for i,club in teams.items():
        opening,early,post,end=[s[i] for s in states.values()]
        assert opening['division']==early['division'] and post['division']==end['division'],(y,i)
        b=books['clubs'][i]
        l=b['ledger']
        assert b['difference']==0 and euro(l['closing'])-euro(l['opening'])==euro(l['net'])
        record=h['clubs'].get(i,{})
        points=record.get('points') or {}
        if record.get('p'):
            assert record['d']==end['division']+1
        raw.append(dict(jaar=y,id=i,club=club['name'],land=club['country'],klasse0=opening['division']+1,
            fit0=opening['ready'],fit17=early['ready'],fit19=post['ready'],fit27=end['ready'],klasse27=end['division']+1,
            plaats=record.get('p') or 0,behaald=points.get('earned',0),aftrek=points.get('deducted',0),
            punten=points.get('total',0),plaatsgeld=euro(l.get('merit')),premies=euro(l.get('prizes')),
            poortjaar=euro(l.get('gate')),horecajaar=euro(l.get('catering37')),winkeljaar=euro(l.get('merch9')),
            inkoopjaar=-euro(l.get('goods9')),kostenjaar=-euro(l.get('event9')),groepnetto=euro(l.get('leagueNet41')),
            groephandel=euro(l.get('leagueTrade42')),groepthuis=l.get('leagueDates41') or 0))
    return result,raw,hashes


def analyse(y,games,raw):
    teams=unique(raw,'id')
    assert len(teams)==272
    pre,post=snapshot(y,0),snapshot(y,27)
    closing=snapshot(y,172) if (OUT/f'schema-{y}-172.json.gz').exists() else None
    figures=unique(closing['close'],0) if closing else {}
    first,plan=unique(pre['rows'],0),unique(post['rows'],0)
    def grouping(data):
        groups=defaultdict(set)
        for i,d,pending,*_ in data['cards']:
            if pending:
                continue
            country=teams[i]['land']
            key=('wait',country) if d==4 else ('league',f'{country}/{d}')
            groups[key].add(i)
        assert sum(1 for k in groups if k[0]=='league')==32
        return groupcheck(data['rows'],groups),groups
    grouping(pre)
    byes,groups=grouping(post)
    ready=unique(post['cards'],0)
    initial=unique(pre['cards'],0)
    assert set(ready)==set(initial)==set(teams)
    results=unique(games,'id')
    regular=('league','wait')
    for f in games:
        assert f['jaar']==y and f['thuis'] in teams and f['uit'] in teams
        i=f['id']
        if i in plan:
            assert plan[i][1:6]==[f['thuis'],f['uit'],f['soort'],f['code'],f['ronde']-1],(y,i)
        else:
            assert f['soort'] not in regular,(y,i)
        assert f['ingetrokken'] in (0,1)
        if f['verstek']:
            fit=list(map(int,f['verstek'].split()))
            assert len(fit)==2 and min(fit)<5 and f['basis']==0
            assert not any(f[k] for k in ('publiek','omzet','vrijval','horeca','winkel','inkoop','kosten'))
        else:
            assert f['basis']==10
        assert f['publiek']==f['opkomst']+f['los'] and 0<=f['opkomst']<=f['houders']
        assert 0<=f['los']<=f['plaatsen']-f['houders'] and f['omzet']==f['los']*f['prijs']
    # Ontbrekende finale duels moeten onderbouwd zijn door een echt besluit van de curator.
    gone=set(plan)-set(results)
    void={f['id'] for f in games if f['ingetrokken']}
    exits=closing['exits'] if closing else []
    assert gone=={i for x in exits for i in x['cancelled11'] if i in plan},(y,'zonder uitslag',gone)
    assert void=={i for x in exits for i in x['played11'] if i in results},(y,'ingetrokken',void)
    def pairing(source):
        bypair={tuple(g[1:5]):g for g in source.values()}
        assert len(bypair)==len(source)
        return bypair
    before,after=pairing(first),pairing(plan)
    def movement(rows):
        return sum(f['id'] in plan and plan[f['id']][6]!=f['dag'] for f in rows)
    def total(rows,k):
        return sum(r[k] for r in rows)
    def regular_money(rows):
        return total(rows,'horeca')+total(rows,'winkel')-total(rows,'inkoop')
    def net(rows):
        return total(rows,'omzet')+total(rows,'vrijval')+regular_money(rows)-total(rows,'kosten')
    clubs=[]
    for i,c in teams.items():
        _,division,out,members,price,ids=ready[i]
        assert c['klasse0']==initial[i][1]+1 and c['klasse27']==division+1
        members,price=members or 0,price or 0
        own=[f for f in games if i in (f['thuis'],f['uit'])]
        assert len(set(f['dag'] for f in own))==len(own),(y,i,'dubbele speeldag')
        if out:
            assert not own,(y,i,'ondanks uitsluiting')
        active=[f for f in own if not f['verstek']]
        home=sorted((f for f in active if f['thuis']==i),key=lambda f:f['dag'])
        group=[f for f in home if f['soort'] in regular]
        scheduled=[g for g in plan.values() if g[1]==i and g[3] in regular]
        assert sorted(ids or [])==sorted(g[0] for g in scheduled),(y,i,'paskaart')
        balance=members*price
        left=len(ids or [])
        for f in home:
            regular_home=f['soort'] in regular
            assert f['houders']==(min(f['plaatsen'],members) if regular_home else 0)
            # Exact dezelfde afrondingsvolgorde als round9 in finance.js.
            value=balance/1000/left*1000 if regular_home else 0
            amount=int(value)+int(value-int(value)>=.5)
            assert amount==f['vrijval'],(y,i,f['id'],balance,left,amount,f['vrijval'])
            balance-=amount
            left-=int(regular_home)
        assert balance>=0 and left==len(scheduled)-len(group)
        assert sum(f['omzet']+f['vrijval'] for f in home)==c['poortjaar'],(y,i,'kaartverkoop')
        if closing:
            _,gate,total_paid,remaining,deferred,refund=figures[i]
            assert euro(total_paid)==members*price and (remaining or 0)==left
            assert euro(deferred)+euro(refund)==balance and euro(gate)-euro(deferred)==c['poortjaar']
        for k in ('horeca','winkel','inkoop','kosten'):
            assert total(home,k)==c[k+'jaar'],(y,i,k)
        assert (len(group),regular_money(group),net(group))==(c['groepthuis'],c['groephandel'],c['groepnetto'])
        assert c['premies']==sum(f['premie_thuis' if f['thuis']==i else 'premie_uit'] for f in own)
        place=c['plaats']
        amount=0
        if division<4 and place:
            points=0
            for f in own:
                if f['soort']!='league' or f['ingetrokken']:
                    continue
                if f['verstek'] and max(map(int,f['verstek'].split()))<5:
                    continue
                a,b=map(int,f['score'].split('-'))
                if f['uit']==i:
                    a,b=b,a
                points+=3 if a>b else int(a==b)
            assert points==c['behaald']==c['punten']+c['aftrek']
            level=sorted(pre['strength'][c['land']],reverse=True)[division]
            bid=.62*2.95**((int(level+.5)-50)/10)
            pool=.41*bid*(52*8.6*.985**division)
            amount=1000*int(pool*.065*(9-place)+.5)
        assert c['plaatsgeld']==amount,(y,i,division,place,amount,c['plaatsgeld'])
        old={p for p in before if i in p[:2]}
        new={p for p in after if i in p[:2]}
        missed=sum(int(f['verstek'].split()[int(f['uit']==i)])<5 for f in own if f['verstek'])
        first_count=len(old)
        dropped=len(old-new)
        extra=len(new-old)
        renamed=sum(before[p][0]!=after[p][0] for p in old&new)
        moved=sum(before[p][6]!=after[p][6] for p in old&new)
        additions=sum(f['id'] not in plan for f in own)
        cancelled=sum(i in plan[k][1:3] for k in gone)
        assert first_count-dropped+extra==len(new)
        assert len(new)+additions==len(own)+cancelled
        rg=[f for f in own if f['soort'] in regular]
        club=dict(**c,toegelaten=int(not out),vrij=' '.join(map(str,byes.get(i,[]))),
            gepland0=first_count,vervallen=dropped,nieuw=extra,andere_id=renamed,andere_dag=moved,
            gepland27=len(new),later=additions,afgelast=cancelled,verplaatst=movement(own),uitslagen=len(own),
            aftrap=len(active),verstek=len(own)-len(active),eigen_verstek=missed,
            ingetrokken=total(own,'ingetrokken'),groep=len(rg),basisgroep=total(rg,'basis')//2,
            leden=members,pas=price,vooruit=members*price,losseeuro=total(home,'omzet'),
            vrijval=total(home,'vrijval'),terug=balance,bezoek=total(home,'publiek'))
        clubs.append(club)
    lg=[f for f in games if f['soort']=='league']
    ng=sum(g[3]=='league' for g in post['rows'])
    shrunken=1792-ng
    forfeits=sum(bool(f['verstek']) for f in lg)
    basis=total(lg,'basis')
    assert total(clubs,'uitslagen')==len(games)*2 and total(clubs,'verplaatst')==movement(games)*2
    assert 17920-basis==10*(shrunken+forfeits+ng-len(lg))
    main=[ids for (kind,_),ids in groups.items() if kind=='league']
    for group in main:
        final=sorted((teams[i] for i in group if teams[i]['plaats']),key=lambda c:c['plaats'])
        assert [r['plaats'] for r in final]==list(range(1,len(final)+1))
        assert [r['punten'] for r in final]==sorted((r['punten'] for r in final),reverse=True)
    return clubs,dict(jaar=y,voorlopig=sum(g[3]=='league' for g in pre['rows']),
        groepen8=sum(len(g)==8 for g in main),groepen7=sum(len(g)==7 for g in main),
        kleiner=sum(len(g)<7 for g in main),vrij=sum(len(byes[i]) for g in main for i in g),
        gepland=ng,verplaatst=movement(lg),afgelast=ng-len(lg),aftrap=len(lg)-forfeits,verstek=forfeits,
        ingetrokken=total(lg,'ingetrokken'),basis=basis,minder=17920-basis,los=total(lg,'omzet'),
        vrijval=total(lg,'vrijval'),bezoek=total(lg,'publiek'),netto=net(lg),plaatsgeld=total(clubs,'plaatsgeld'),
        alle_premies=total(clubs,'premies'),
        wacht=sum(f['soort']=='wait' for f in games),
        niet_ingeschreven=sum(not c['toegelaten'] for c in clubs),leeg=sum(c['aftrap']==0 for c in clubs),
        alle_duels=len(games),alle_aftrappen=total(games,'basis')//10,alle_verplaatst=movement(games),
        alle_ingetrokken=len(void),alle_afgelast=len(gone),alle_terug=total(clubs,'terug'),
        alle_kaartverkoop=total(clubs,'poortjaar'),slotmeting=int(bool(closing)))


def convert(t):
    strings={'id','thuis','uit','soort','code','score','verstek','club','land','vrij'}
    return {k:x if k in strings else int(x) for k,x in t.items()}


def run():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archief',type=Path,help='lokale map met de officiële jaarboeken en opstellingen')
    parser.add_argument('--reeks',choices=['actueel','definitief','slot336','slot337','slot338','slot339','slot340','slot341','slot342','slot343'],help='zonder bronmap standaard actueel')
    parser.add_argument('--oud',type=Path,help='vertrouwd, gecomprimeerd checkpoint.v8.pack van 2.43')
    parser.add_argument('--motor243',type=Path,help='gecontroleerde tegenproef met de historische 2.43-worker')
    parser.add_argument('--luister',type=Path,help='bewaar alleen de overzichten op dag 0, 27 en 172')
    parser.add_argument('--tot',type=int,help='laatste afgesloten seizoen')
    parser.add_argument('--schrijf',action='store_true',help='bewaar compacte tabellen uit de archiefbestanden')
    args=parser.parse_args()
    if not __debug__:
        parser.error('De controles vereisen ingeschakelde assertions.')
    if args.archief and args.luister:
        parser.error('Kies een archief of een lopende meting')
    select_series(args.reeks,args.luister or args.archief,bool(args.luister))
    if args.luister:
        listen(args.luister,args.tot or 10)
        return
    if args.schrijf and not args.archief:
        parser.error('--schrijf vereist --archief')
    if args.motor243 and not args.oud:
        parser.error('--motor243 vereist --oud')
    if args.oud:
        old=extract243(args.oud,args.motor243)
        emit('rooster243.json.gz',old,args.schrijf and OUT==ROOT)
    else:
        old=json.loads(gzip.decompress((ROOT/'rooster243.json.gz').read_bytes()))
    historical(old)
    if args.archief:
        archive=json.loads((args.archief/'jaren.json').read_bytes())
        assert archive['build']==ENGINE and archive['seed']==23901 and archive['day']==0
        assert archive['hash']==snapshot(archive['year'],0)['source']
        assert len(archive['years'])==archive['year']-1
        limit=args.tot or len(archive['years'])
        assert 1<=limit<=len(archive['years'])
    else:
        limit=len(readcsv(OUT/'jaren.csv'))
        saved_games=[convert(r) for r in readcsv(OUT/'duels.csv.gz')]
        saved_clubs=readcsv(OUT/'clubs.csv.gz')
        assert len(saved_clubs)==limit*272 and all(1<=r['jaar']<=limit for r in saved_games)
    all_games,clubs,years,sources=[],[],[],[]
    for y in range(1,limit+1):
        if args.archief:
            games,raw,hashes=gather(args.archief,y,archive['years'][y-1])
            sources+=hashes
        else:
            games=[r for r in saved_games if r['jaar']==y]
            keys=list(saved_clubs[0])
            raw=[convert({k:r[k] for k in keys[:keys.index('toegelaten')]}) for r in saved_clubs if r['jaar']==str(y)]
        club,summary=analyse(y,games,raw)
        all_games+=games
        clubs+=club
        years.append(summary)
        print(f"S{y}  {summary['gepland']} competitie, {summary['verplaatst']} verplaatst,"
              f" {summary['verstek']} verstek, {summary['basis']} starters,"
              f" {summary['alle_duels']} clubuitslagen, {summary['alle_terug']} euro terug")
        for t in club:
            if not t['aftrap'] or t['verstek'] or t['ingetrokken'] or t['afgelast'] or t['terug']:
                print(' ',t['club'],'fit',t['fit0'],t['fit17'],t['fit19'],'deelname',t['toegelaten'],
                      'aftrappen',t['aftrap'],'verstek',t['verstek'],'later ingetrokken',t['ingetrokken'],
                      'afgelast',t['afgelast'],'terug',t['terug'])
    emit('duels.csv.gz',all_games,args.schrijf)
    emit('clubs.csv.gz',clubs,args.schrijf)
    emit('jaren.csv',years,args.schrijf)
    if args.archief:
        emit('bronnen.csv',sources,args.schrijf)


if __name__=='__main__':
    run()
