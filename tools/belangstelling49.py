"""Herlees Antwerps vroege beoordelingen en afzonderlijke vensters met transfervrije spelers."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path
import subprocess
from antwerpreeks49 import season, PERIODS

DEST = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/markt/belangstelling49'
SRC = DEST / 'bron'
WORKER = 'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d'
MATCH = 'af5b5f4ee6e31ad510e5d3a2c6279e07e681c97584c675d6f26f1f1295adca6b'
BLOCKS = [(y,d) for y in range(3,8) for d in (PERIODS if y<7 else [0,14])]
FILES = [f'blok-{y}-{d}.json.gz' for y,d in BLOCKS]
CLUB = 'c211'


def digest(b):
    return hashlib.sha256(b).hexdigest()


def json_bytes(data):
    return json.dumps(data, ensure_ascii=False, separators=(',',':')).encode()


def verify(path, data, write):
    if write:
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(data)
    assert path.read_bytes()==data, path


def table(name, rows, write):
    text=io.StringIO()
    writer=csv.DictWriter(text,fieldnames=list(rows[0]),delimiter=';',lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    verify(DEST/(name+'.csv'),text.getvalue().encode('utf-8-sig'),write)


def free_agents(archive):
    # The 2.43 recorder logs sign17 before a completed immediate transfer.
    # Preserve the event order and dates. Stop each history at its first signature.
    sources=[]
    records={}
    materials=hashlib.sha256()
    for year in [1,2]:
        seen=defaultdict(list)
        agreements=[]
        pos=0
        for start in [0,14]:
            path=archive/f'periode-{year}-{start}.jsonl.gz'
            blob=path.read_bytes()
            materials.update(blob)
            sources.append([path.name,digest(blob)])
            for line in gzip.decompress(blob).splitlines():
                pos+=1
                rec=json.loads(line)
                y,d,kind=rec[:3]
                assert y==year
                if kind=='opening':
                    assert d==start==0 and rec[3]=='c0'
                    clubs={t[0]:t[1] for t in rec[5]}
                    names={p[0]:p[1] for p in rec[6]}
                    assert len(clubs)==272 and len(names)==len(rec[6])
                elif kind=='transactions':
                    agreements.extend(rec[3])
                elif kind in ('follow','ai','bid','sign','outside') and rec[4] in names and d<=26:
                    club,uid=rec[3:5]
                    if kind=='outside' and not rec[-1]:
                        continue
                    if kind in ('follow','ai','bid') and rec[5] is not None:
                        continue
                    k={'follow':'f','ai':'a','bid':'b','sign':'s','outside':'s'}[kind]
                    event=dict(i=pos,d=d,k=k,c=club)
                    if k=='a':
                        event['ok']=rec[6]
                    if k=='b':
                        event['held']=rec[14]
                    seen[uid].append(event)
        players=[]
        for tx in agreements:
            _,day,uid,name,_,winner,_,route=tx[:8]
            if uid not in names or day>26 or route!='Transfervrij':
                continue
            assert name==names[uid] and tx[4]=='free'
            history=seen[uid]
            i=next(n for n,v in enumerate(history) if v['k']=='s')
            assert history[i]['c']==winner and history[i]['d']==day
            players.append(dict(id=uid,name=name,signed=[day,winner],events=history[:i+1]))
        assert len(players)==len({p['id'] for p in players})
        records[f'v243s{year}']=dict(total=len(names),clubs=clubs,players=players)
    assert materials.hexdigest()=='7e10a12609df5b45120121d49c3693fe341ea6a3e09deb182382428e5a6ba25e'
    return dict(sources=sources,records=records)


def historical(archive, write):
    root=archive/'a02/herhaald'
    original=archive/'herhaling'
    verify(SRC/'loop.jsonl',(root/'loop.log').read_bytes(),write)
    for name in FILES:
        verify(SRC/name,(root/name).read_bytes(),write)
    cut=free_agents(original)
    if write:
        (SRC/'vrij243.json.gz').write_bytes(gzip.compress(json_bytes(cut),mtime=0))
    assert json.loads(gzip.decompress((SRC/'vrij243.json.gz').read_bytes()))==cut
    # Inspect the saved state without loading the game, advancing or writing it.
    check=root/'checkpoint.v8.pack'
    assert digest(check.read_bytes())=='86fe206eaada854cf14dcd86b184c6189255fcf922ddcb0dc72091964ac753f8'
    js="""
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {zstdDecompressSync} from 'node:zlib';
const {build,rounds,node,w}=deserialize(zstdDecompressSync(readFileSync(process.argv[1])));
const club=w.teams.c211;
const p=club.roster.find(p=>p.id==='p12qwkpd-0'),q=w.free.find(p=>p.id==='p1yqah1u-8');
console.log(JSON.stringify({build,rounds,node,seed:w.seed,year:w.year,day:w.day,club:club.name,
 roster:club.roster.map(x=>[x.id,x.name]),school:p.school29,events:p.life20.events.filter(x=>x[0]===7),
 free:[q.id,q.name,q.contract]}));
"""
    result=json.loads(subprocess.check_output(['node','--input-type=module','-e',js,str(check)]))
    result['input']=digest(check.read_bytes())
    result['initial']=digest((original/'hervat.v8.gz').read_bytes())
    verify(SRC/'slot243.json',json_bytes(result)+b'\n',write)


def validate():
    assert digest(b''.join((SRC/name).read_bytes() for name in sorted(FILES)))=='157400f3685492cc854575f6c3096d3d9f3b8635d730a66c0d0023d49707f038'
    log=(SRC/'loop.jsonl').read_bytes()
    assert digest(log)=='fbffd0bf4daf484638d11c798f11e4ed71ea94f436fa0280b574456d16407a0c'
    slot_raw=(SRC/'slot243.json').read_bytes()
    assert digest(slot_raw)=='d7f8c12a2a52d97bfdd63976d9815121134fc5425202bcaa07ee5e7d1070d77d'
    slot=json.loads(slot_raw)
    assert [slot[k] for k in ('build','rounds','year','day','seed')]==[WORKER,MATCH,7,28,23901]
    prior=slot['initial']
    pairs=[]
    for row in map(json.loads,log.splitlines()):
        if 'bron' in row:
            assert [row[k] for k in ('bron','build','rounds','seed','helft')]==[prior,WORKER,MATCH,23901,20]
            continue
        y,d=row['year'],row['day']
        pairs.append((y,d))
        raw=(SRC/f'blok-{y}-{d}.json.gz').read_bytes()
        card=json.loads(gzip.decompress(raw))['card']
        assert len(raw)==row['data']
        assert all(row[k]==card[k] for k in ('year','day','through','games','scores','moves','aantal'))
        prior=row['hash']
    assert pairs==BLOCKS and prior==slot['input']
    return slot


def antwerp7(data,slot,write):
    events=[(day,key,row) for day,team,key,row in data['activity'] if team==CLUB and day<=17]
    early=[(day,r) for day,k,r in events if k=='persoon' and r[3]]
    policy=[(d,r) for d,k,r in events if k=='beleid']
    assert len(early)==len(policy)==25
    accepted=Counter((d,x) for d,k,x in events if k=='beoordeeld')
    assert sum(accepted.values())==9
    ordered=[(d,x) for d,k,x in events if k=='lijst']
    assert len(ordered)==1 and ordered[0][0]==15 and len(ordered[0][1])==3
    shortlist=ordered[0][1]
    offers=[(d,v) for d,k,v in events if k=='ingediend']
    resolved=[(d,v) for d,k,v in events if k=='uitslag']
    assert len(offers)==len(resolved)==1
    day,bid=offers[0]
    assert day==15 and bid[:3]==[shortlist[0],True,17]
    assert resolved==[(17,[bid[0],None,None,[[CLUB,'free',17,*bid[4:8]]]])]
    assert slot['free']==[bid[0],'Thomas Mulder',0]
    contacts=[]
    for (d,row),(d2,grade) in zip(early,policy):
        id,name,seller=row[:3]
        assert d==d2 and id==grade[0]
        passed=grade[2] is not None and grade[2]>0
        if passed:
            assert accepted[d,id]>0
            accepted[d,id]-=1
        place=shortlist.index(id)+1 if passed and id in shortlist else ''
        contacts.append(dict(dag=d,id=id,naam=name,club=seller or 'vrij',weekloon=row[9],
            tekengeld=row[10],jaren=row[11],score=grade[2],clubja=int(passed),
            plaats=place,bod=int(place==1),beslisdag=17 if place==1 else '',
            gereserveerd=round(1000*grade[9]),gereserveerd_weekloon=round(1000*grade[10])))
    assert not sum(accepted.values()) and len({r['id'] for r in contacts})==13
    assert sum(x['bod'] for x in contacts)==1
    assert [slot['school'][i] for i in [0,1,3,4]]==[CLUB,7,7,CLUB]
    assert [r[:4] for r in slot['events']]==[[7,16,'Contract',CLUB],[7,16,'Jeugdcontract',CLUB]]
    control=data['data'][CLUB]['controle']['selectie']
    assert slot['roster']==[r[:2] for r in control]==[['p12qwkpd-0','Benjamin Mathieu']]
    signed=[(d,r) for d,k,r in events if k=='getekend']
    assert signed==[(16,[*slot['roster'][0],480,1000,3])]
    moves=[r for r in data['trades'] if CLUB in r[4:6] and r[1]<=17]
    assert [(r[1],r[4],r[7]) for r in moves]==[(3,CLUB,'Huur'),(14,CLUB,'Huur')]
    assert {q[2] for q in moves}=={p[0] for p in data['data'][CLUB]['opening']['selectie']}
    table('antwerp',contacts,write)
    table('dagen',[r for r in data['dagen'] if r['club']==CLUB],write)


def clubs(write):
    slot=validate()
    rows=[]
    for y in range(3,8):
        result=season(SRC,y,y<7)
        assert sum(r['clubs'] for r in result['klassen'])==272
        assert all((c['controle']['fit']>=5)==c['ingeschreven'] for c in result['data'].values())
        if y==3:
            old=DEST.parent/'antwerp/doorlopend/bronnen.csv'
            with old.open(encoding='utf-8-sig') as source:
                assert [r['sha256'] for r in csv.DictReader(source,delimiter=';')]==[q['sha256'] for q in result['bronnen'][:2]]
        for x in result['clubs']:
            if x['fit17']>=5:
                continue
            team=x['club']
            present={p[0] for p in result['data'][team]['opening']['selectie']}
            signed=[r[1]+(' (al bij opening)' if r[0] in present else ' (nieuw)') for d,who,k,r in result['activity'] if who==team and k=='getekend' and d<=17]
            assert x['gebruiker'] in (0,18) and x['verbodsdagen'] in (0,7,18)
            stage=('gebruiker' if x['gebruiker'] else 'verbod' if x['verbodsdagen']==18 else
                   'geen berekening' if not x['gesprek'] else 'geen akkoord' if not x['positief'] else 'positief')
            rows.append(dict(**x,route=stage,ondertekend=', '.join(signed)))
        if y==7:
            antwerp7(result,slot,write)
    assert Counter(row['route'] for row in rows)=={'gebruiker':1,'verbod':7,'geen berekening':1,'geen akkoord':2,'positief':1}
    table('tekorten',rows,write)


def records():
    raw=gzip.decompress((SRC/'vrij243.json.gz').read_bytes())
    assert digest(raw)=='5968b001d9a6c6308973f1948e1a04c25be31dccfefa211d24a576b513b993ae'
    early=json.loads(raw)
    for name in ['v241s1','v241s2','e653bd9','v243s1','v243s2','v257']:
        if name.startswith('v243'):
            data=early['records'][name]
        else:
            data=json.loads(gzip.decompress((DEST.parent/'terugmelding/bron'/(name+'.json.gz')).read_bytes()))
        yield name,data


def decide(original,clubs,source):
    uid,name=original['id'],original['name']
    day,winner=original['signed']
    events=original['events']
    assert all(a['d']<=b['d'] and a['i']<b['i'] for a,b in zip(events,events[1:]))
    assert [events[-1][k] for k in ('d','c','k')]==[day,winner,'s']
    bids=[e for e in events if e['k']=='b']
    assert bids and winner in {e['c'] for e in bids}
    first=bids[0]
    assert 0<=first['d']<=day<=26
    other={b['c'] for b in bids}-{winner}
    fast=int(first['d']==day and not other)
    contacts={e['c'] for e in events if e['k']=='f'}-{winner}
    explicit='live' in first
    if explicit:
        assert set(first['live'])-{winner}<=contacts
    rows=[]
    for club in sorted(contacts):
        rel=[e for e in events if e.get('c')==club]
        follow=next(e for e in rel if e['k']=='f')
        early=follow['d']<first['d']
        previous=[e for e in rel if e['k'] in ('a','x') and e['d']<first['d']]
        later=[e for e in rel if e['k'] in ('a','x') and e['d']>first['d']]
        alerts=[e for e in rel if e['k']=='c' and e['d']>first['d']]
        active=int(club in first['live']) if explicit else ''
        rows.append(dict(reeks=source,id=uid,speler=name,winnaar=winner,club=club,
            naam=clubs.get(club,''),volgdag=follow['d'],eerste_bod=first['d'],tekendag=day,
            eerder=int(early),actief=active,eerdere_toets=len(previous),
            eerder_positief=sum(e['ok'] for e in previous),later_bericht=len(alerts) if explicit else '',
            latere_toets=len(later),ander_bod=int(club in other)))
    per=dict(reeks=source,id=uid,speler=name,club=winner,naam=clubs.get(winner,''),
             eerste_bod=first['d'],tekendag=day,andere_volgers=len(contacts),
             voor_tekenen=sum(a['volgdag']<day for a in rows),
             voor_bod=sum(a['eerder'] for a in rows),
             toen_actief=sum(a['eerder'] and a['actief'] for a in rows) if explicit else '',
             actief_en_positief=sum(a['eerder'] and a['actief'] and a['eerder_positief']>0 for a in rows) if explicit else '',
             eerder_berekend=sum(a['eerder'] and a['eerdere_toets']>0 for a in rows),
             eerder_positief=sum(a['eerder'] and a['eerder_positief']>0 for a in rows),
             daarna_bericht=sum(a['later_bericht']>0 for a in rows) if explicit else '',
             later_berekend=sum(a['latere_toets']>0 for a in rows),andere_bieders=len(other),snel=fast)
    return per,rows


def free(write):
    people=[]
    rapid=[]
    groups=[]
    for name,data in records():
        cohort=[]
        for player in data['players']:
            if not player.get('signed'):
                continue
            r,pairs=decide(player,data['clubs'],name)
            people.append(r)
            cohort.append(r)
            if r['snel']:
                rapid.extend(pairs)
        for through in [17,26]:
            cut=[r for r in cohort if r['tekendag']<=through]
            quick=[r for r in cut if r['snel']]
            def count(group,field):
                if not group or group[0][field]=='':
                    return ''
                return sum(r[field]>0 for r in group)
            groups.append(dict(reeks=name,tot=through,vrij=data.get('total',len(data['players'])),
                getekend=len(cut),volger=count(cut,'andere_volgers'),voor_tekenen=count(cut,'voor_tekenen'),
                voor_bod=count(cut,'voor_bod'),ander_bod=count(cut,'andere_bieders'),
                later_bericht=count(cut,'daarna_bericht'),later_berekend=count(cut,'later_berekend'),
                snel=len(quick),snel_met_volger=count(quick,'andere_volgers'),
                snel_eerder=count(quick,'voor_bod'),snel_eerder_actief=count(quick,'toen_actief'),
                snel_actief_en_positief=count(quick,'actief_en_positief'),
                snel_eerder_berekend=count(quick,'eerder_berekend'),snel_eerder_positief=count(quick,'eerder_positief')))
    assert [(a['getekend'],a['snel']) for a in groups if a['tot']==26]==[(39,18),(38,24),(89,13),(88,13),(69,7),(78,6)]
    assert len(people)==len({(r['reeks'],r['id']) for r in people})
    assert all(not a['ander_bod'] and not a['latere_toets'] for a in rapid)
    table('vrije_spelers',people,write)
    table('snel',rapid,write)
    table('vensters',groups,write)
    assert len(rapid)==len({(r['reeks'],r['id'],r['club']) for r in rapid})
    assert all(not r['later_bericht'] for r in rapid)
    print('Ondertekeningen per reeks en combinaties bij snelle beslissingen',len(people),len(rapid))


def fuchs(write):
    root=DEST.parent/'terugmelding/bron'
    data=json.loads(gzip.decompress((root/'v257.json.gz').read_bytes()))
    fuchs,alonso,mukau='pi1wvy1-0','p9rrtaf-0','pmd5je4-0'
    player={p['id']:p for p in data['players']}
    history=player[fuchs]['events']
    first=next(e for e in history if e['k']=='b')
    assert first['d']==2 and first['c']=='c77' and not first['held']
    assert 'c7' in first['live']
    attempts=[e for e in history if e.get('c')=='c7' and e['k']=='a']
    assert [r['d'] for r in attempts]==[1,2]
    assert all(e['ok'] and e['i']<first['i'] for e in attempts)
    assert not any(e.get('c')=='c7' and e['k'] in ('b','c') for e in history)
    # Independent registration of the regular experiment. The file is the
    # retained extract, so line numbers refer to that extract alone.
    rows=[]
    with gzip.open(root/'neutraal/season-1-events.jsonl.gz') as stream:
        for line,body in enumerate(stream,1):
            e=json.loads(body)
            day,who,what,p=e['day'],e.get('club'),e['event'],e.get('player')
            if day not in (1,2) or p not in (fuchs,alonso,mukau):
                continue
            if not ((what=='negotiation' and who=='c7' and p==fuchs) or
                    (what=='free-proposal' and (p==fuchs or who=='c7')) or what=='signed'):
                continue
            if what=='negotiation':
                assert e['accepted']
            if what=='signed':
                assert [day,who]==player[p]['signed']
            rows.append(dict(regel=line,dag=day,stap=what,club=data['clubs'][who],id=p,
                             speler=player[p]['name'],weekloon=round(1000*e['weekly']),
                             tekengeld=round(1000*e['signing']),jaren=e['years']))
    assert [(r['dag'],r['weekloon']) for r in rows if r['stap']=='negotiation']==[(1,3750),(2,3800)]
    assert [(r['dag'],r['id']) for r in rows if r['stap']=='free-proposal']==[(1,alonso),(2,fuchs),(2,mukau)]
    assert sum(r['stap']=='signed' for r in rows)==3
    table('fuchs',rows,write)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--archief',type=Path,help='Oorspronkelijke herhaling met herhaling/ en a02/herhaald/.')
    cli.add_argument('--schrijf',action='store_true',help='Bewaar dezelfde uitkomsten in de meetmap.')
    args=cli.parse_args()
    if not __debug__:
        raise RuntimeError('Gebruik Python zonder optimalisatie om alle controles uit te voeren.')
    if args.archief:
        historical(args.archief,args.schrijf)
    clubs(args.schrijf)
    free(args.schrijf)
    fuchs(args.schrijf)
    print('54 bronblokken, vijf inschrijvingen, 25 gunstige beoordelingen en zes vrije markten gecontroleerd.')
