"""Vergelijk de oorspronkelijke jaarcode van casussen43 met de werkelijke inschrijvingsdatum."""
from pathlib import Path
from collections import Counter
import gzip
import json
import sys
import subprocess
from clubroutes327 import readings,save

def run(root, out):
    if not __debug__:raise RuntimeError('Geen -O bij de controles.')
    extract="""
    const x=require('node:v8').deserialize(require('fs').readFileSync(process.argv[1]));
    const w=x.w;
    const start=[];
    function read(id,life){
      for(const row of life?.events||[])if(row[2]==='Jeugdcontract')start.push([row[0],id,row[3]]);
    }
    for(const t of Object.values(w.teams))for(const p of t.roster)read(p.id,p.life20);
    for(const t of Object.values(w.globe20.nations))for(const p of t.depth21||[])read(p.id,p.life20);
    for(const p of w.free)read(p.id,p.life20);
    for(const [id,,,,,,,,,body] of w.globe20.retired)read(id,JSON.parse(body));
    console.log(JSON.stringify({seed:w.seed,year:w.year,build:x.build,tx:[...w.globe20.transfers].reverse(),start,
      failed:(w.estates22||[]).map(x=>[x.year,x.id])}));
    """
    raw=json.loads(subprocess.check_output(['node','-e',extract,str(root/'after-10.v8')]))
    assert raw['seed']==23901 and raw['year']==11
    first=set(map(tuple,raw['start']))
    fail=set(map(tuple,raw['failed']))
    pre={}
    for y in range(2,12):
        with gzip.open(root/f'season-{y}-events.jsonl.gz') as stream:
            for line in stream:
                if line.startswith(('{"year":%d,"day":1,' % y).encode()):break
                if b'"event":"pre-arrival"' in line:
                    e=json.loads(line)
                    if e['year']==y and e.get('registered'):
                        key=y,e['club'],e['player']
                        assert not e['day'] and key not in pre
                        pre[key]=e['prior']
    legacy,dates,recent={},{},{}
    seen=set()
    for year,day,p,name,old,t,price,kind,rating in raw['tx']:
        k=year,t,p
        pc=day==0 and old=='free' and k in pre
        if year>10 and not pc:continue
        loan=kind in ('Huur','Verhuur')
        if pc:
            assert not price and k not in seen
            seen.add(k)
        source=pre[k] if pc else old
        mode='na huur' if loan else 'voorcontract' if pc else 'vrij' if old=='free' else 'koop'
        label='extern' if source and source.startswith('ext') else mode
        legacy[k]=label
        shifted=year-int(pc),t,p
        dates[shifted]=label
        if not loan:recent[shifted]=(mode,source)
    assert seen==set(pre)
    def bygrade(t):return sorted(t['roster'],key=lambda x:-x['rating'])[:5]
    def points(rows):return sum(r['rating'] for r in rows)
    def table(y):return readings(root,y,'opening',raw['build'])['clubs']
    rows=[]
    totals=[]
    a=table(1)
    small={k for k in a if points(bygrade(a[k]))<55*5}
    failed={k for y,k in fail}
    for y in range(1,11):
        b=table(y+1)
        for k,t in a.items():
            prior={p['id'] for p in t['roster']}
            new={p['id'] for p in b[k]['roster']}
            f,g=bygrade(t),bygrade(b[k])
            if min(len(f),len(g))<5:continue
            was={p['id']:p for p in f}
            now={p['id']:p for p in g}
            diff=points(g)-points(f)
            kept=sum(now[i]['rating']-was[i]['rating'] for i in now.keys()&was.keys())
            came=[p for p in g if p['id'] not in was]
            gone=[p for p in f if p['id'] not in now]
            assert len(came)==len(gone)
            status='klein' if k in small else 'anders'
            common=dict(jaar=y,club=k,naam=t['name'],start=status,boedel=int(k in failed))
            totals.append(dict(**common,verschil=diff,blijvers=kept,wissels=len(came)))
            check=kept
            for p,r in zip(came,gone):
                i=p['id']
                tag=y,k,i
                def via(book):
                    if (y,k) in fail:return 'doorstart'
                    if i in prior:return 'doorgeschoven'
                    return book.get(tag,'opleiding' if p.get('academy') else 'overig')
                mode,source=recent.get(tag,('',''))
                if (y,k) in fail:correct='doorstart'
                elif mode:correct=mode
                elif i in prior:correct='doorgeschoven'
                elif (y,i,k) in first:correct='opleiding'
                else:correct='onbekend'
                delta=p['rating']-r['rating']
                check+=delta
                rows.append(dict(**common,id=i,speler=p['name'],rating=p['rating'],vertrek=r['id'],
                     oud=r['rating'],gebleven=int(r['id'] in new),verschil=delta,
                     oorspronkelijk=via(legacy),datum=via(dates),registratie=correct,van=source,
                     extern=int(bool(source and source.startswith('ext'))),
                     voorcontract=int((y+1,k,i) in pre),overlap=int(i in prior)))
            assert check==diff
        a=b
    save(out/'rangwissels.csv.gz',rows)
    save(out/'rangtotalen.csv.gz',totals)
    print(out.name,len(seen),len(rows),len(totals),len(small),len(small-failed))
    print('controle',Counter(x['registratie'] for x in rows))
    for group in ('alle','klein'):
        keep=lambda x:group=='alle' or x['start']=='klein' and not x['boedel']
        allrows=[x for x in totals if keep(x)]
        moves=[x for x in rows if keep(x)]
        portion=[x for x in moves if x['registratie']=='voorcontract']
        print(group,len(allrows),sum(x['verschil'] for x in allrows),sum(x['blijvers'] for x in allrows),
              Counter(x['oorspronkelijk'] for x in portion),Counter(x['registratie'] for x in moves if x['oorspronkelijk']=='overig'))
        for method in ('oorspronkelijk','datum','registratie'):
            outrow=[]
            for kind in ('voorcontract','overig','onbekend'):
                changes=[x['verschil'] for x in moves if x[method]==kind]
                if changes:outrow.append([kind,len(changes),sum(changes),sum(i for i in changes if i>0),sum(i<0 for i in changes)])
            print(method,outrow)
    assert not any(x['registratie']=='onbekend' for x in rows)

if __name__=='__main__':run(*map(Path,sys.argv[1:]))
