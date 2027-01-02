"""H-F17. Read the original documents, the snapshots and the S11 copy report.
python3 -B tools/kasopening241.py ORIGINAL_ZIP SIM241 SIM257 [OUT]
"""
from collections import Counter
import csv
import gzip
from hashlib import sha256
import json
from pathlib import Path
import sys
import zipfile

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[4]) if len(sys.argv)>4 else ROOT/'docs/meting-3.0/duur241/kasopening'
ZIP,OLD,NEW=map(Path,sys.argv[1:4])
BUILD='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
EARLY='787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d'
CASES={'Fortuna Sittard':(4,-61577,'verbod'),'Telstar':(3,0,'puntenaftrek'),
       'FC Emmen':(4,-15986,'verbod'),'Sheffield United':(3,-10594,'toezicht'),
       'Famalicão':(4,-7551,'puntenaftrek')}

def write(name,items):
    with (OUT/f'{name}.csv').open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=items[0].keys(),delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(items)

def euro(x):
    v=round(x*1000)
    assert abs(x*1000-v)<0.0001
    return v

def read(path):
    with gzip.open(path) as f:
        return json.load(f)

def original():
    with zipfile.ZipFile(ZIP) as z:
        source=z.read('Onderzoek-2.41.html')
    assert sha256(source).hexdigest()=='aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'
    data=json.JSONDecoder().raw_decode(source.decode().split('const data=',1)[1])[0]['clubs']
    rows=read(OLD/'season-11-opening.json.gz')
    assert (rows['build'],rows['seed'],rows['year'],rows['day'])==(EARLY,23901,11,0)
    assert set(rows['clubs'])==set(data) and len(data)==272
    for c,t in rows['clubs'].items():
        h=data[c]['open'][10]
        assert data[c]['name']==t['name'] and h['owned']==len(t['roster']) and not h['loans']
        assert euro(h['cash'])==euro(t['cash'])
    return rows['clubs']

def written():
    archive=ROOT/'docs/archief'
    report=(archive/'uitkomsten-2.43.md').read_text(encoding='utf-8')
    later=(archive/'financiele-voorgeschiedenis-2.44.md').read_text(encoding='utf-8')
    market=(archive/'markt44.md').read_text(encoding='utf-8')
    assert 'Bij de start van S11 hebben Fortuna Sittard, Telstar, FC Emmen, Sheffield United en Famalicão minder dan vijf eigen spelers.' in report
    assert '23 negatieve kassen en vijf clubs met minder dan vijf eigen spelers. Vier zaten in beide groepen.' in later
    assert sum(cash<0 for n,cash,action in CASES.values())==4
    for name,(n,cash,action) in CASES.items():
        money=('−' if cash<0 else '')+'€ '+f'{abs(cash):,}'.replace(',','.')
        size={4:'vier',3:'drie'}[n]
        for doc in (later,market):
            line=doc[doc.index('Fortuna Sittard had vier spelers, −€ 61.577'):].split('\n')[0]
            key='Emmen' if name=='FC Emmen' else name
            case=line[line.index(key):].split('. ',1)[0]
            assert size in case and money in case and action in case

def events(y,kind,until):
    with gzip.open(NEW/f'{kind}-{y}.jsonl.gz') as f:
        for line in f:
            e=json.loads(line)
            year,day=(e['year'],e['day']) if isinstance(e,dict) else e[:2]
            assert year==y
            if day>until:
                return
            yield e

def archived(y):
    start=read(NEW/f'season-{y}-opening.json.gz')
    assert (start['build'],start['year'],start['seed'],start['day'])==(BUILD,y,23901,0)
    clubs=start['clubs']
    assert len(clubs)==272
    assert not any(p.get('owner') for t in clubs.values() for p in t['roster'])
    assert not any(p.get('owner') for p in start['external42'])
    if y==11:
        return copy(clubs)
    init,registration,prior={},{},{}
    for r in events(y,'continuity',17):
        target={'opening':init,'registration':registration}.get(r[2])
        if target is not None:
            assert r[3] not in target and r[1]==(17 if target is registration else 0)
            target[r[3]]=r
    for r in events(y,'herstel',17):
        if r['event']=='entry':
            assert r['day']==17 and r['id'] not in prior
            prior[r['id']]=r
    assert set(clubs)==set(init)==set(registration)==set(prior)
    admitted=read(NEW/f'wacht-{y}-18.json.gz')
    assert (admitted['build'],admitted['year'],admitted['seed'],admitted['day'])==(BUILD,y,23901,18)
    assert admitted['registered']
    after={t['id']:t for t in admitted['clubs']}
    results=[]
    used=set()
    for c,t in clubs.items():
        a,b,r=init[c],registration[c],prior[c]
        assert {p[0] for p in a[21]}=={p['id'] for p in t['roster']}
        assert euro(t['cash'])==euro(a[4])
        ps=[p for p in r['roster'] if p[1]>0 and p[4]!=c and p[5] is None]
        assert {p[0]:(p[1],p[4]) for p in ps}=={p[0]:(p[2],p[4]) for p in b[21]}
        assert len(ps)==len(b[21])
        fit=[p for p in ps if max(p[2] or 0,p[3] or 0)<=17]
        assert len(fit)==b[10]==sum(p[5] for p in b[21])
        assert not used.intersection(p[0] for p in ps)
        used.update(p[0] for p in ps)
        assert [r['cash'],r['players'],r['coach'],r['watch']]==[b[4],b[5],b[6],b[8]]
        missing=set(r.get('venues') or []) & {'training','medical','stand'}
        assert b[9]==(len(fit)<5 or bool(missing))
        if b[28]['division']>=3 or b[9]:
            assert after[c]['pending']==b[9] and after[c]['d']==b[28]['division']
        results.append(dict(S=y,id=c,club=t['name'],start_kas=euro(t['cash']),start_eigen=len(t['roster']),
            start_fit=a[10],toets17_eigen=sum(not p[4] for p in ps),toets17_huur=sum(bool(p[4]) for p in ps),
            toets17_fit=len(fit),toets17_eigen_fit=sum(not p[4] for p in fit),
            toets17_kas=euro(b[4]),toets17_achterstand=euro(b[5]+b[6]),
            toets17_voorzieningen_mis='+'.join(sorted(missing)),
            inschrijving='gemist' if b[9] else 'toegelaten'))
    missed={r['id'] for r in results if r['inschrijving']=='gemist'}
    assert {c for c,row in after.items() if row['pending']}==missed
    played=read(NEW/f'season-{y}-lineups.json.gz')
    assert (played['build'],played['year'],played['seed'],played['perHalf'])==(BUILD,y,23901,20)
    assert played['recorded']==len(played['games']) and not played['missing']
    actual={t['club'] for g in played['games'] if g['type']!='friendly' for t in g['teams']}
    assert actual==set(clubs)-missed
    return results

def copy(clubs):
    digest=sha256((OUT/'inschrijving11.csv').read_bytes()).hexdigest()
    assert digest=='5aac923b88f068ad03cc3c81fd39a640ce9ee56bd3c44431c28358f0bb30bfc0'
    with (OUT/'inschrijving11.csv').open(encoding='utf-8-sig') as f:
        data=list(csv.DictReader(f,delimiter=';'))
    assert len(data)==272 and {r['id'] for r in data}==set(clubs)
    results=[]
    for r in data:
        c=r['id']
        assert r['club']==clubs[c]['name'] and int(r['start_kas'])==euro(clubs[c]['cash'])
        assert int(r['start_eigen'])==len(clubs[c]['roster']) and int(r['start_huur'])==0
        missed=r['inschrijving']=='gemist'
        assert missed==bool(int(r['ochtend18_wacht_op_toelating']))
        assert missed==(int(r['toets17_fit'])<5 or bool(r['toets17_voorzieningen_mis']))
        assert int(r['toets17_fit'])<=int(r['toets17_eigen'])+int(r['toets17_huur'])
        results.append(dict(S=11,id=c,club=r['club'],**{k:int(r[k]) for k in ('start_kas','start_eigen',
            'start_fit','toets17_eigen','toets17_huur','toets17_fit','toets17_eigen_fit','toets17_kas',
            'toets17_achterstand')},toets17_voorzieningen_mis=r['toets17_voorzieningen_mis'],
            inschrijving=r['inschrijving']))
    assert {r['club'] for r in results if r['inschrijving']=='gemist'}=={'Annecy','Lommel','Tubize'}
    return results

def summarize(rows):
    missing=lambda r:r['inschrijving']=='gemist'
    few=lambda r:r['start_eigen']<5
    red=lambda r:r['start_kas']<0
    return dict(S=rows[0]['S'],clubs=len(rows),start_negatief=sum(map(red,rows)),
        start_onder_vijf=sum(map(few,rows)),beide=sum(few(r) and red(r) for r in rows),
        start_minder_dan_vijf_fit=sum(r['start_fit']<5 for r in rows),
        toelating_na_kleine_start=sum(few(r) and not missing(r) for r in rows),
        gemist_na_kleine_start=sum(few(r) and missing(r) for r in rows),
        gemist_na_rood=sum(red(r) and missing(r) for r in rows),
        gemist_na_beide=sum(few(r) and red(r) and missing(r) for r in rows),
        gemist_na_vijf_of_meer=sum(not few(r) and missing(r) for r in rows),
        kas_negatief_bij_toets=sum(r['toets17_kas']<0 for r in rows),
        gemist_en_negatief_bij_toets=sum(r['toets17_kas']<0 and missing(r) for r in rows),
        onder_vijf_bij_toets=sum(r['toets17_fit']<5 for r in rows),
        voorzieningen_ontbreken=sum(bool(r['toets17_voorzieningen_mis']) for r in rows),
        precies_vijf_bij_toets=sum(r['toets17_fit']==5 for r in rows),
        huur_nodig_bij_toets=sum(r['toets17_eigen_fit']<5<=r['toets17_fit'] for r in rows),
        gemist=sum(map(missing,rows)),toegelaten=sum(not missing(r) for r in rows))

def oldstats(old):
    count=Counter()
    for c,t in old.items():
        red=t['cash']<0
        few=len(t['roster'])<5
        count.update(negatief=red,onder=few,beide=few and red)
    assert (count['negatief'],count['onder'],count['beide'])==(6,11,3)

written()
old=original()
oldstats(old)
cases=[]
concerns=[]
seasons=[]
overlap=[]
for y in range(1,12):
    rows=archived(y)
    assert len(rows)==len({r['id'] for r in rows})==272
    total=summarize(rows)
    seasons.append(total)
    print(total['S'],total['start_negatief'],total['start_onder_vijf'],total['beide'],total['gemist'])
    cases.extend(r for r in rows if r['club'] in CASES)
    concerns.extend(r for r in rows if r['start_eigen']<5 or r['start_fit']<5 or r['inschrijving']=='gemist')
    if y==11:
        for name,(n,cash,sanction) in CASES.items():
            previous,=[t for t in old.values() if t['name']==name]
            curr,=[r for r in rows if r['club']==name]
            overlap.append(dict(club=name,eigen_241=len(previous['roster']),kas_241=euro(previous['cash']),
                eigen_243=n,kas_243=cash,maatregel_243=sanction,eigen_257=curr['start_eigen'],
                kas_257=curr['start_kas'],eigen_fit17_257=curr['toets17_eigen_fit'],fit17_257=curr['toets17_fit'],
                kas17_257=curr['toets17_kas'],toelating_257=curr['inschrijving']))
assert len(cases)==55 and len(overlap)==5 and all(r['toelating_257']=='toegelaten' for r in overlap)
assert [sum(s[k] for s in seasons[:10]) for k in ('clubs','start_negatief','start_onder_vijf','beide',
        'gemist','gemist_na_beide','gemist_en_negatief_bij_toets')]==[2720,219,49,30,28,25,16]
assert (seasons[-1]['start_negatief'],seasons[-1]['start_onder_vijf'],seasons[-1]['beide'])==(26,4,3)
write('jaren',seasons)
write('vijf',overlap)
write('voorbeelden',cases)
write('tekorten',concerns)
