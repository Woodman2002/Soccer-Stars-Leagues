"""Vergelijk de drie overgangen van Paz en Lewis met de werkelijk waargenomen aanbiedingen."""
from pathlib import Path
import csv
import gzip
import json
import hashlib
import subprocess
import sys
from topgeneraties257 import VERSIONS, require

PORTS={'121':('p5jpuke-4','c139'),'257':('p10g32fe-4','c46')}


def read(path):
    with gzip.open(path) as f:return json.load(f)


def archive(root,v):
    pid,k=PORTS[v]
    folder,_,build=VERSIONS[v]
    path=root/folder/'dist/sim-23901-20'
    def source(y,tag):
        d=read(path/f'season-{y}-{tag}.json.gz')
        require((d['year'],d['build'],d['seed'])==(y,build,23901))
        return d
    teams=source(7,'opening')['clubs']
    rows=sorted(x for x in source(7,'players')['market'] if x[2]==pid)
    require(len(rows)==3 and rows[0][5]==rows[1][4]==rows[2][5]==k and rows[1][5]==rows[2][4])
    ids={x[4] for x in rows}|{k}
    marker=pid.encode()
    events=[]
    with gzip.open(path/'season-7-events.jsonl.gz') as f:
        for line in f:
            if marker not in line:continue
            x=json.loads(line)
            if x['year']!=7 or x['day']>27 or x.get('club') not in ids:continue
            if (x.get('player')==pid and x['event'] in ('follow','fee-opening','negotiation','signed','transfer-proposal','live-choices44')
              or x['event'] in ('market','before-market') and (any(t[0]==pid for t in x['arrive']+x['out']) or x['club']==k)):
                events.append(x)
    return dict(id=pid,buyer=k,names={t:teams[t]['name'] for t in ids},moves=rows,events=events)


def eur(x):
    return round(x*1000) if x is not None else None


def write(folder,name,rows):
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        out=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        out.writeheader()
        out.writerows(rows)


def signings(v,info):
    events=info['events']
    roles={2:'Reserve',5:'Basisspeler',6:'Sleutelspeler'}
    for year,day,idx,name,owner,buyer,fee,kind,rating,*_ in info['moves']:
        def event(tag,when,where=()):
            found=[e for e in events if e['event']==tag and e['club']==buyer and e['day']==when and
                   all(e[k]==n for k,n in where)]
            require(len(found)==1,v,tag,when,buyer,found)
            return found[0]
        bid=next(e for e in events if e['event']=='transfer-proposal' and e['club']==buyer and e['fee']==fee)
        start=bid['day']
        ask=event('fee-opening',start)
        sign=event('signed',day)
        personal=event('negotiation',start,[('guaranteed',fee)])
        status=next(e for e in events if e['club']==buyer and e['day']>=day and
                    any(p[0]==idx for p in e.get('arrive',[])))
        require(day<=status['day']<=day+1 and sign['prior']==bid['prior']==owner and personal['accepted'])
        require(bid['exit45']==sign['previousExit45'] and bid['buyout45']==sign['buyout45'])
        require(sign['weekly']==bid['weekly'] and sign['signing']==bid['signing'])
        require(bid['held']==bool(day>start) and not bid['split'] and not bid['sellOn'])
        if v=='257':require(fee==bid['exit45']==ask['ask']<=ask['limit'])
        if v=='121':require(not sign['exit45'] and not bid['exit45'] and bid['due']==day)
        yield dict(proef=v,speler=name,id=idx,van=info['names'][owner],naar=info['names'][buyer],boddag=start,dag=day,
          rating=rating,scout=ask['estimate'],volgers=ask['competition'],kas=eur(personal['cash']),
          markt=eur(ask['marketValue']),vraag=eur(ask['ask']),limiet=eur(ask['limit']),openingsbod=eur(ask['openingFee']),
          som=eur(fee),oude_clausule=eur(bid['exit45']),nieuwe_clausule=eur(sign['buyout45']),loon=eur(sign['weekly']),
          tekengeld=eur(sign['signing']),rol=roles[sign['role']],duur=sign['years'],selectiedag=status['day'],
          spelers=len(status['squad']),sterker=sum(p[1]>rating for p in status['squad']),
          vijf_voor=status['before']['rating'],vijf_na=status['after']['rating'])


def outcomes(root,v):
    pid,k=PORTS[v]
    folder,_,build=VERSIONS[v]
    src=root/folder/'dist/sim-23901-20'
    for year in range(7,11):
        d=read(src/f'season-{year}-players.json.gz')
        require(d['year']==year and d['build']==build and d['seed']==23901)
        people=[p for p in d['rows'] if p['id']==pid]
        require(len(people)==1)
        p=people[0]
        moves=sorted(e for e in d['market'] if e[2]==pid)
        yield dict(proef=v,jaar=year,speler=p['name'],jaarclub=d['teams'][p['team']]['name'],rating=p['rating'],
                   basis=p['starts'],minuten=p['minutes'],verkocht=eur(sum(e[6] for e in moves if e[4]==k)),
                   gekocht=eur(sum(e[6] for e in moves if e[5]==k)),dag_uit=' '.join(str(e[1]) for e in moves if e[4]==k))


def decisions(v,probe,contracts):
    old,new=probe['stages']
    require(probe['old']==VERSIONS[v][2] and probe['id']==PORTS[v][0])
    for key in ('player','buyer','buyerRows','history','owner'):
        require(old[key]==new[key],v,key)
    for stage in (old,new):
        events=stage['events']
        which=stage['version']
        quote=next((x for x in events if x['event']=='price'),{})
        bids=[a for a in events if a['event']=='hold28']
        stages=[(i,x) for i,x in enumerate(events) if x['event']=='strategy42']
        if which=='oud':
            expected=next(q for q in contracts if q['boddag']==probe['target'] and q['proef']==v)
            require(len(bids)==1 and expected['som']==eur(bids[0]['fee']) and
                    expected['limiet']==eur(quote['limit']) and expected['kas']==eur(stage['buyer'][1]))
            if v=='257':require(stage['ownerAfter']==probe['club'] and not bids[0]['held'])
            else:require(bids[0]['held'] and stage['pending']==[[probe['seller'],probe['club'],bids[0]['fee'],probe['target']+1]])
        for i,x in stages or [(0,{'result':{}})]:
            answer=next((z for z in reversed(events[:i]) if z['event']=='aiDeal'),{})
            r=x['result']
            if r:require(abs(r['sport']-r['penalty']-r['score'])<1e-8)
            row=next((a for a in bids if a['fee']==x.get('fee')),None)
            report=quote.get('report')
            rating=int((sum(report[k] for k in ('power','aim','mass','stamina'))+2)//4) if report else None
            use=next((z for z in reversed(events[:i]) if z['event']=='use'),{})
            alternative=None
            if 'idle' in use:
                # Zelfde beoordeelde pakket. Alleen de aparte term voor de
                # ongebruikte transfersom verdwijnt uit de drukvergelijking.
                base=use['uncovered']*use['caution']/use['flexibility']
                pressure=use['pressure']
                require(abs(pressure-base-use['idle']/max(.001,use['service']))<1e-8)
                term=lambda q:(max(0,r['sport'])*q+use['overlap'])/(1+q)
                alternative=r['score']+term(pressure)-term(base)
            yield dict(proef=v,dag=probe['target'],motor=which,speler=stage['player'][0],verkoper=stage['owner'],
              koper=stage['buyer'][0],kas=eur(stage['buyer'][1]),opslag=probe['snapshot'],bundel=probe['old' if which=='oud' else 'modern'],
              oordeel=rating,potentie=report and report['potential'],basisgrens=quote.get('need'),
              eerste_score=quote.get('fit0'),vraag=eur(quote.get('ask')),limiet=eur(quote.get('limit')),
              bod=eur(x.get('fee')),termijn=eur(r.get('instalment')),akkoord=answer.get('accepted'),
              loon=eur(answer.get('weekly')),sport=r.get('sport'),afslag=r.get('penalty'),score=r.get('score'),
              ingediend=int(bool(row)),openstaand=int(bool(row and row['held'])),club_na=stage['ownerAfter'],
              verwacht_aandeel=use.get('share'),benutting=use.get('use'),ongebruikt=eur(use.get('idle')),
              zonder_ongebruikte_som=alternative)


def inspect(v,rows):
    for x in rows:
        for i,z in enumerate(x['probes']):
            require(abs(z['fit']-(max(z['contribution'],z['cover'])+z['relief']-z['cost']))<1e-8)
            yield dict(proef=v,dag=x['day'],speler=x['player'][0],bron=x['owner'],kas=eur(x['cash']),
                afkoop=eur(x['player'][4]),spelers=len(x['roster']),grens=x['cut'],inschatting=x['estimate'],
                variant='onderrand' if i else 'rapport',marge=z['margin'],niveau=z['level'],
                tactische_rang=z['rank']+1,basis=z['improvement'],bank=z['depth'],opvolging=z['succession'],
                ontwikkeling=z['training'],bijdrage=z['contribution'],dekking=z['cover'],ontlasting=z['relief'],
                beoordeling=z['fit'],limiet=eur(z['limit']))


def main(root,site,out,cache=None):
    out.mkdir(exist_ok=True,parents=True)
    records={};transfers=[];summer=[];scores=[];quotes=[]
    existing=read(cache) if cache and cache.is_file() else None
    def replay(v,mode):
        if existing:return existing[v][mode]
        if cache:
            return json.loads((cache/f'koop{mode}{v}.json').read_text())
        cmd=['node',str(Path(__file__).with_suffix('.mjs')),str(root),v,str(site),mode]
        return json.loads(subprocess.check_output(cmd))
    for v in PORTS:
        folder,_,build=VERSIONS[v]
        base=root/folder/'dist'
        code=(base/'site/world/game-worker.js').read_bytes()
        require(hashlib.sha256(code).hexdigest()==build)
        require((b'const idle=fee*(1-use)*(1-reserve)*retention;' in code)==(v=='257'))
        info=archive(root,v)
        transfers.extend(signings(v,info))
        summer.extend(outcomes(root,v))
        modes=('dag','prijs','eerste') if v=='121' else ('dag','prijs')
        raw=records[v]={k:replay(v,k) for k in modes}
        for name in modes:
            if name=='prijs':quotes.extend(inspect(v,raw[name]))
            else:
                inputfile=base/'sim-23901-20'/f"before-7-{raw[name]['start']}.v8.gz"
                require(hashlib.sha256(inputfile.read_bytes()).hexdigest()==raw[name]['snapshot'])
                scores.extend(decisions(v,raw[name],transfers))
    require(len({x['dag']['modern'] for x in records.values()}|{records['121']['eerste']['modern']})==1)
    require(hashlib.sha256((site/'world/game-worker.js').read_bytes()).hexdigest()==records['121']['dag']['modern'])
    write(out,'terugkoop',transfers)
    write(out,'loopbaan',summer)
    write(out,'besluit',sorted(scores,key=lambda a:(a['proef'],a['dag'])))
    write(out,'waarneming',quotes)
    (out/'dagoordelen.json.gz').write_bytes(gzip.compress(json.dumps(records,ensure_ascii=False).encode(),mtime=0))
    print(len(transfers),'overgangen',len(summer),'spelerjaren',len(scores),'wegingen',len(quotes),'prijzen')


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))

