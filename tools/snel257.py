"""Onderzoek H-M12 op basis van de bewaarde beslissingen, zonder nieuwe loopbaan."""
import csv
import gzip
from collections import Counter, defaultdict
from fractions import Fraction
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
import vrijeverkoop121 as v
from topgeneraties257 import VERSIONS, require

BUILD=VERSIONS['257'][2]
STUDY=Path(__file__).resolve().parents[1]/'docs/meting-3.0/duur257/snel'


def scan(src,year,ids,limit):
    pre=set()
    log=defaultdict(list)
    lineid = re.compile(b'"player":"(' + b'|'.join(p.encode() for p in ids) + b')"')
    stop = f'{{"year":{year},"day":{limit+1},'.encode()
    with gzip.open(src/f'season-{year}-events.jsonl.gz') as stream:
        for i,line in enumerate(stream):
            if line.startswith(stop):
                break
            if b'"event":"pre-arrival"' in line:
                r=json.loads(line)
                if r.get('registered') and r['year']==year:
                    require(r['day']==0)
                    pre.add((r['player'],r['club']))
            if not ids or not lineid.search(line):continue
            r=json.loads(line)
            if r['year']==year and r.get('player') in ids:
                log[r['player']].append(dict(n=i,**r))
    return pre,log


def extract(src):
    v.BUILD=BUILD
    tx,pairs=v.register(src)
    per_year=[]
    cases=[]
    for y in range(1,11):
        same=[(a,b) for a,b in pairs if a[0]==y]
        ids={a[2] for a,b in same if b[1]-a[1]<=26}
        until=max([1]+[b[1] for a,b in same if a[2] in ids])
        pre,events=scan(src,y,ids,until)
        ordinary=[(a,b) for a,b in same if a[1] or (a[2],a[5]) not in pre]
        fast=[(a,b) for a,b in ordinary if b[1]-a[1]<=26]
        per_year.append([y,len(same),len(ids),len(ordinary),len(fast)])
        print(per_year[-1],flush=True)
        if not fast:continue
        expiry=[a[2] for a,b in fast if any(e.get('club')==a[5] and e['event']=='international-expiry'
                      and e.get('live') for e in events[a[2]])]
        previous=scan(src,y-1,expiry,172)[1] if expiry else defaultdict(list)
        def load(tag):
            with gzip.open(src/f'season-{y}-{tag}.json.gz') as f:obj=json.load(f)
            require(obj['build']==BUILD and obj['year']==y and obj['seed']==23901)
            return obj
        op=load('opening')
        lineups=load('lineups')
        require(not lineups['missing'])
        bills=load('players')['bills']
        for a,b in fast:
            p=a[2]
            games=[[g['day'],g.get('type'),player] for g in lineups['games'] if a[1]<=g['day']<=b[1]
                   for t in g['teams'] if t['club']==a[5] for player in t['entries'] if player['id']==p]
            ts=[r for r in tx if r[0]>=y and r[2]==p]
            cases.append(dict(start=a,sale=b,tx=ts,early=previous[p],log=events[p],
                original=[r for r in op['freeRegistration42'] if r['id']==p],
                games=games,bills=[r for r in bills if r.get('name')==a[3]],
                names={k:t['name'] for k,t in op['clubs'].items() if k in {a[5],b[5]}}))
    return dict(years=per_year,cases=cases,build=BUILD)


def writeproof(src):
    data=extract(src)
    compressed=gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)
    require(len(compressed)<900000)
    (STUDY/'waarnemingen.json.gz').write_bytes(compressed)


def follow(src,books):
    """Alle transactiekoppels, ontvangst van het winstaandeel en de latere stand van André."""
    import io
    import subprocess
    v.BUILD=BUILD
    tx,pairs=v.register(src)
    early={}
    club={}
    for y in range(1,11):
        joined,_=scan(src,y,set(),0)
        early.update({(y,p,k):True for p,k in joined})
        with gzip.open(src/f'season-{y}-opening.json.gz') as f:
            op=json.load(f)
        require(op['build']==BUILD and op['year']==y)
        club.update({i:t['name'] for i,t in op['clubs'].items()})
    routes=[dict(start=a,sale=b,pre=a[1]==0 and bool(early.get((a[0],a[2],a[5])))) for a,b in pairs]
    ids={c['start'][2] for c in routes if not c['pre'] and c['sale'][1]-c['start'][1]<=26}
    content=subprocess.check_output(['zstd','-dc',str(books/'bronnen/overgangen49.csv.zst')])
    moves=[r for r in csv.DictReader(io.StringIO(content.decode('utf-8-sig')),delimiter=';') if r['speler'] in ids]
    cmd="""
    const {w}=require('node:v8').deserialize(require('fs').readFileSync(process.argv[1]));
    const p=w.teams.c90.roster.find(p=>p.id==='p1d7aauc-0');
    console.log(JSON.stringify({contract:p.contract,weekly:p.week17,terms:p.terms20,
        events:p.life20.events.filter(q=>q[0]===10)}));
    """
    ending=json.loads(subprocess.check_output(['node','-e',cmd,str(src/'after-10.v8')]))
    with gzip.open(src/'season-11-opening.json.gz') as f: nxt=json.load(f)
    require(nxt['build']==BUILD and nxt['year']==11)
    entry=v.one(p for p in nxt['clubs']['c90']['roster'] if p['id']=='p1d7aauc-0')
    require(entry['contract']==ending['contract']==3 and entry['weekly']==ending['weekly']==1.12)
    return dict(alle=routes,clubs=club,boekingen=moves,jaarovergang=ending)


def archive(root,books):
    data=follow(root,books)
    (STUDY/'overgangen.json.gz').write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False).encode(),mtime=0))


def read(name):
    with gzip.open(STUDY/(name+'.json.gz')) as f:return json.load(f)


def save(name,rows,regenerate):
    import io
    buf=io.StringIO()
    out=csv.DictWriter(buf,fieldnames=rows[0],delimiter=';',lineterminator='\n')
    out.writeheader()
    out.writerows(rows)
    path=STUDY/(name+'.csv')
    data=buf.getvalue().encode('utf-8-sig')
    if regenerate:path.write_bytes(data)
    require(path.read_bytes()==data,name)


def inspect(c,more):
    a,b=c['start'],c['sale']
    y,d,p,name,origin,s,_,kind,rating=a
    end,t,price=b[1],b[5],b[6]
    require(origin=='free' and kind=='Transfervrij' and end-d<=26)
    require(c['tx'][:2]==[a,b] and b[4]==s and b[7]=='Transfer' and b[8]==rating and not c['bills'])
    require(all(g['minutes']==0 and not g.get('goals49') and not g.get('bonus49') for _,_,g in c['games']))
    names=more['clubs']
    rows=[r for r in c['log'] if r['day']<=end]
    require(all(r['player']==p and r['year']==y for r in rows))
    first,last=[r for r in rows if r['event']=='signed']
    require(first['club']==s and last['club']==t and first['day']==d and last['day']==end)
    require(first['contract']==0 and last['prior']==s and last['previous']==first['weekly'])
    require(first['terms49']==last['previousTerms49'] and first['exit45']==last['previousExit45'])
    require(all(not r['terms49'][k] for r in [first,last] for k in ('goal28','appearance')))
    if c['original']:
        free=v.one(c['original'])
        prev=free.get('previous',{}).get('club')
        require(prev==first.get('prior') and (prev or free['school']))
        source='einde contract' if prev else 'opleiding'
        before=prev or free['school'][0]
    else:
        release=v.one(r for r in more['jaarovergang']['events'] if r[2]=='Contract ontbonden')
        require(release[1]==137 and release[3]==first['prior'] and release[4]==0 and d==139)
        source,before='ontbinding',release[3]
    book=[r for r in more['boekingen'] if r['speler']==p]
    for leg in (a,b):
        item=v.one(r for r in book if int(r['seizoen'])==y and int(r['dag'])==leg[1] and r['koper']==leg[5] and r['verkoper']==leg[4])
        require(int(item['bedrag'])==v.eur(leg[6]) and not int(item['aandeel']) and not int(item['termijncorrectie']))
    offers=[]
    for o in rows:
        tag=o['event']
        if tag not in ('free-proposal','transfer-proposal'):continue
        free=tag=='free-proposal'
        sign=first if free else last
        club=o['club']
        purchase=o.get('fee',0)
        won=sign['club']==club
        matches=[e for e in rows if e['event']=='negotiation' and e['club']==club and e['day']==o['day']
            and e['n']<o['n'] and e.get('accepted') and e['guaranteed']==purchase and
            all(e[k]==o[k] for k in ('role','years','weekly','signing'))]
        # Twee pogingen op dezelfde dag met exact dezelfde afspraak zijn geen twee contracten.
        require(matches and len({tuple(e['report']) for e in matches})==1,name,tag)
        negotiation=matches[-1]
        stamp=sign['day']
        week=o['weekly']
        if o['held']:
            live=[q for e in rows if e['event']=='live-choices44' and e['day']==stamp and e['n']<sign['n']
                  for q in e['bids'] if q['club']==club and q['owner']==('free' if free else s) and q['fee']==purchase]
            require(live and live[-1]['valid'] and o['due']==stamp)
            if free:
                pick=v.one(r for r in rows if r['event']=='free-resolution' and r['day']==stamp)
                require(pick['winner']==s)
                _,week,years,role,signing=v.one(e for e in pick['offers'] if e[0]==club)
                require([years,role,signing]==[o[k] for k in ('years','role','signing')])
        else:require(o['day']==stamp and won)
        if won:
            require(week==sign['weekly'] and sign['years']==o['years']+int(stamp>=164))
            require(sign['signing']==o['signing'] and sign['role']==o['role'])
        if not free:
            require(purchase==price and not o['split'] and o['exit45']==first['exit45'] and won)
            opening=v.one(r for r in rows if r['event']=='fee-opening' and r['day']==o['day'] and r['club']==club)
            require(opening['limit']>=price and opening['estimate']==negotiation['report'][0])
            require(not o['exit45'] or o['exit45']==price==opening['ask'])
        offers.append(dict(jaar=y,speler=name,speler_id=p,club=names[club],club_id=club,
           type='vrij' if free else 'koop',bod=o['day'],besluit=stamp,gewonnen=int(won),
           schatting=negotiation['report'][0],kennis=round(negotiation['report'][1],4),
           kas=v.eur(negotiation['cash']),beoordelingen=len(matches),regel_bod=o['n']+1,
           herbeoordeeld=int(o['held']),vraag='' if free else v.eur(opening['ask']),
           limiet='' if free else v.eur(opening['limit']),prijs=v.eur(purchase),eerste_week=v.eur(o['weekly']),
           slot_week=v.eur(week),teken=v.eur(o['signing']),rol=o['role'],jaren=o['years'],
           nieuwe_afkoop=v.eur(sign['exit45']) if won else '',regel_contract=sign['n']+1 if won else ''))
    require(sum(o['gewonnen'] for o in offers)==2)
    bid=v.one(e for e in rows if e['event']=='transfer-proposal')
    other=[q for q in offers if not q['gewonnen']]
    seen=min(e['day'] for e in rows if e.get('club')==t and e['event'] in ['follow','fee-opening','negotiation'])
    right=bid['sellOn']
    later=sum(int(r['aandeel']) for r in book if r['doorverkoop']==s and r['verkoper']==t)
    if right:
        next_sale=v.one(r for r in book if r['soort']=='Transfer' and r['verkoper']==t)
        require(later==right*max(0,int(next_sale['bedrag'])-v.eur(price))//100==9100)
    else:require(not later)
    wage=(v.weeks(end)-v.weeks(d))*v.eur(first['weekly'])
    value=v.eur(price)-v.eur(first['signing'])-wage
    earn=v.eur(first['signing'])+wage+v.eur(last['signing'])
    buyer=v.eur(price)+v.eur(last['signing'])+(last['years']*52-v.weeks(end))*v.eur(last['weekly'])
    amounts={'som':v.eur(price),'teken_eerst':v.eur(first['signing']),'loon':wage,'saldo':value,
             'teken_koper':v.eur(last['signing']),'speler':earn,'pakket_koper':buyer,'later':later,'saldo_met_aandeel':value+later}
    return dict(jaar=y,id=p,naam=name,herkomst=source,eerder=names[before],eerste=names[s],koper=names[t],
      rating=rating,start=d,vertrek=end,duur=end-d,koper_gezien=seen,eerdere_vrije_bieders=len(other),
      koper_verloor_vrij=int(any(q['club_id']==t for q in other)),afkoop=int(price==first['exit45']),
      procent=right,**amounts),offers


def probes(cases,src,site):
    results=list(map(json.loads,(STUDY/'keuzes.jsonl').read_text().splitlines()))
    require([a['jaar'] for a in results]==[9,10])
    for q in results:
        require(q['build']==BUILD)
        if site:require(sha256((site/'world/game-worker.js').read_bytes()).hexdigest()==q['newBuild'])
        if src:
            opening=0 if q['jaar']==9 else 164
            require(sha256((src/f"before-{q['jaar']}-{opening}.v8.gz").read_bytes()).hexdigest()==q['bron'])
        case=v.one(r for r in cases if r['start'][2]==q['id'])
        require(q['sales']==[case['start'] if q['jaar']==9 else case['sale']])
        old,new,signed=q['log']
        require(signed['instemming'] and signed['club']==q['sales'][0][5])
        require(old['review']==new['review'])
        require(all(r['persoonlijk'] and r['geldig'] and r['eenEuroBuitenBereik'] and not r['eenEuro'] for r in new['review']))
        if q['jaar']==9:
            require(new['keuze']==old['keuze']==max(new['review'],key=lambda x:x['voorkeur'])['id']=='c126')
            require(len(new['review'])==3)


def main():
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archief',nargs=2,type=Path,metavar=('PROEF257','JAARBOEK'))
    parser.add_argument('--schrijf',action='store_true')
    parser.add_argument('--site',type=Path)
    parser.add_argument('--herhaling243',type=Path)
    opt=parser.parse_args()
    if not __debug__: raise RuntimeError('Gebruik de controles van Python.')
    if opt.archief and opt.schrijf:
        writeproof(opt.archief[0])
        archive(*opt.archief)
    info=read('waarnemingen')
    extra=read('overgangen')
    if opt.archief and not opt.schrijf:
        require(extract(opt.archief[0])==info,'waarnemingen')
        require(follow(*opt.archief)==extra,'overgangen')
    probes(info['cases'],opt.archief and opt.archief[0],opt.site)
    if opt.herhaling243:
        import vrijewinst49
        old=STUDY.parents[1]/'markt'
        base=json.loads((old/'vrijewinst243.json').read_text())
        later=json.loads((old/'kosterafronding49.json').read_text())['continuation']
        run=vrijewinst49.analyse(opt.herhaling243,(3,0))
        require(run['ketens']==base['ketens'] and run['blokken']==base['blokken']|later['extra'])
        require((run['alle'],run['snel'])==(later['count'],later['fast']))
    require(info['build']==BUILD)
    short=[x for x in extra['alle'] if x['sale'][1]-x['start'][1]<=26 and not x['pre']]
    require([(r['start'],r['sale']) for r in short]==[(c['start'],c['sale']) for c in info['cases']])
    output=[]
    for y,count,nquick,regular,fast in info['years']:
        bucket=[x for x in extra['alle'] if x['start'][0]==y]
        require(len(bucket)==count and sum(not row['pre'] for row in bucket)==regular)
        require(sum(x['sale'][1]-x['start'][1]<=26 for x in bucket)==nquick)
        require(sum(x['start'][0]==y for x in short)==fast)
        output.append(dict(jaar=y,registraties=count,voorcontract=count-regular,snel_voorcontract=nquick-fast,
                           vrije_overeenkomst=regular,snel_vrij=fast))
    cases=[];bids=[]
    for c in info['cases']:
        case,offers=inspect(c,extra)
        cases.append(case)
        bids.extend(offers)
    sums={k:round(float(sum(row[k] for row in cases)),2) for k in list(cases[0])[list(cases[0]).index('som'):]}
    for case in cases:
        for k in sums:
            if isinstance(case[k],Fraction):case[k]=round(float(case[k]),2)
    for name,data in [('tellingen',output),('dossiers',cases),('keuzes',bids)]:save(name,data,opt.schrijf)
    print(len(extra['alle']),'registraties,',len(cases),'snelle vrije verkopen,',len(bids),'voorstellen,',sum(q['gewonnen'] for q in bids),'akkoorden.')
    print(sums)


if __name__=='__main__':main()
