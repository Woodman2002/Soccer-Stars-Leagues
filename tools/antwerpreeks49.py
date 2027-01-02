"""Herlees 2.43 per blok. Splits nul gesprekken, nul geschikte pakketten en nul inschrijvingen."""
from collections import Counter, defaultdict
from pathlib import Path
from hashlib import sha256
import csv
import gzip
import json
import sys
from antwerp49 import save

DAYS = list(range(18))
PERIODS = list(range(0,173,14))
IDS = {f'c{i}' for i in range(272)}


def earlier(root,y):
    # Before S3 the earlier recording includes every event, without the desk markers.
    stats=defaultdict(Counter)
    levels={}
    for start in PERIODS:
        path=root/f'periode-{y}-{start}.jsonl.gz'
        with gzip.open(path) as source:
            for body in source:
                if not any(k in body[:42] for k in [b',"ai",',b',"opening",']):
                    continue
                row=json.loads(body)
                if row[2]=='opening':
                    assert row[:5]==[y,0,'opening','c0',None] and not levels
                    levels={t[0]:t[3]+1 for t in row[5]}
                    assert levels.keys()==IDS
                if row[2]!='ai':
                    continue
                assert row[0]==y and start<=row[1]<start+14
                t,agree=row[3],row[6]
                if t not in IDS:
                    assert t.startswith('ext')
                    continue
                assert type(agree) is bool
                c=stats[levels[t]]
                c['jaarGesprek']+=1
                c['jaarPositief']+=agree
                if row[1]<=17:
                    c['gesprek']+=1
                    c['positief']+=agree
    return groups(y,levels,stats,True)


def groups(y,levels,counts,complete):
    output=[]
    sizes=Counter(levels.values())
    assert sum(sizes.values())==272 and set(sizes)==set(range(1,6))
    for level,n in sorted(sizes.items()):
        s=counts[level]
        assert s['positief']<=s['gesprek']<=s['jaarGesprek']
        assert s['positief']<=s['jaarPositief']<=s['jaarGesprek']
        output.append(dict(S=y,klasse=level,clubs=n,tot17=s['gesprek'],tot17ja=s['positief'],
            seizoen=s['jaarGesprek'] if complete else '',seizoenja=s['jaarPositief'] if complete else ''))
    return output


def load(root,y,start):
    path=root/f'blok-{y}-{start}.json.gz'
    data=gzip.decompress(path.read_bytes())
    block=json.loads(data)
    c=block['card']
    assert (c['year'],c['day'])==(y,start)
    assert c['finished']==(start==168)
    assert c['finished'] or c['through']==start+14
    assert block['byTeam'].keys()==IDS
    assert len(block['tx'])==c['aantal']
    assert [r[0] for r in block['dayRows']]==list(range(start,min(18,start+14)))
    assert all(r[1] in IDS or r[1] is None for r in block['dayRows'])
    for t in IDS:
        stats=block['totals'].get(t,{})
        assert stats.get('start',0)==len(block['dayRows'])
        if start==0:
            assert block['byTeam'][t]['naam'] and block['byTeam'][t]['opening']['niveau']>0
        if start==14:
            assert type(block['byTeam'][t]['ingeschreven']) is bool
            assert block['byTeam'][t]['controle']['fit']>=0
        if start==168:
            assert min(block['byTeam'][t]['duels'],block['byTeam'][t]['reglementair'])>=0
        assert stats.get('gesprek',0)==stats.get('positief',0)+sum(n for k,n in stats.items() if k.startswith('af_'))
        assert stats.get('positief',0)<=stats.get('jaarPositief',0)<=stats.get('jaarGesprek',0)
    return block,dict(S=y,dag=start,volgende=c['through'],wedstrijden=c['games'],transacties=c['aantal'],
        sha256=sha256(data).hexdigest(),uitslagen=c['scores'])


def decisions(t,club,rows,actions,tx,stats,finished,y):
    opening=club['opening']
    control=club['controle']
    moves=[r for r in tx if r[5]==t and r[0]==y and 0<=r[1]<=17]
    employees=Counter(v[7] for v in moves)
    detail=[(d,tag,data) for d,c,tag,data in actions if c==t]
    contacts=[v for d,tag,v in detail if tag=='persoon']
    assert len(contacts)==stats['gesprek']
    assert all(type(v[3]) is bool for v in contacts)
    positive=[v for v in contacts if v[3]]
    assert len(positive)==stats['positief']
    assert [d for d,k,v in detail if k=='start']==DAYS
    usage=[d for d,user,clubs in rows if user==t]
    assert all(t in clubs and clubs[t]['gebruiker']==(user==t) for d,user,clubs in rows)
    bans=[d for d,user,clubs in rows if clubs[t]['verbod']]
    if finished:
        assert club['duels'] or club['reglementair'] or not club['ingeschreven'],(y,t)
    daily=[]
    for d,user,clubs in rows:
        day=clubs[t]
        notes=[(k,v) for day0,k,v in detail if d==day0]
        counts=Counter(k for k,v in notes)
        ready=sum(v[3] for k,v in notes if k=='persoon')
        legal=counts['mag']
        assert legal in [0,1] and not (legal and (t==user or day['verbod']))
        daily.append(dict(S=y,club=t,dag=d,gebruiker=int(t==user),kas=day['kas'],fit=day['fit'],
            verbod=int(day['verbod']),bevoegd=legal,actief=sum(any(v) for k,v in notes if k=='besluit'),
            gesprek=counts['persoon'],positief=ready,clubja=counts['beoordeeld'],
            huurlijst=sum(v for k,v in notes if k=='huur'),huurvoorrang=counts['huurEerst'],
            bod=counts['bod'],overgangen=sum(r[1]==d for r in moves)))
    assert sum(c['actief'] for c in daily)==stats['actief']
    assert sum(c['bevoegd'] for c in daily)==stats['mag']
    row=dict(S=y,club=t,naam=club['naam'],klasse=opening['niveau'],gebruiker=len(usage),kas=opening['kas'],
        spelers=opening['spelers'],fit=opening['fit'],verbod=int(opening['verbod']),verbodsdagen=len(bans),
        bevoegd=stats['mag'],actief=stats['actief'],bekeken=stats['bekeken'],gesprek=stats['gesprek'],
        personen=len({v[0] for v in contacts}),positief=len(positive),uniek=len({v[0] for v in positive}),
        begroting=stats['af_budget'],speler=stats['af_player'],loon=stats['af_wage'],toestemming=stats['af_permit'],
        overige=sum(n for k,n in stats.items() if k.startswith('af_') and k[3:] not in ('budget','player','wage','permit')),
        strategie=stats['strategie'],clubja=stats['beoordeeld'],lijst=stats['lijst'],bod=stats['bod'],
        huurlijst=stats['huurOptie'],huurvoorrang=stats['huurEerst'],
        huur=employees['Huur'],koop=employees['Transfer'],vrij=employees['Transfervrij'],
        anders=len(moves)-sum(employees[x] for x in ('Transfer','Transfervrij','Huur')),
        kas17=control['kas'],fit17=control['fit'],toegelaten=int(club['ingeschreven']),
        duels=club.get('duels',''),reglementair=club.get('reglementair',''),
        jaar=stats['jaarGesprek'] if finished else '',jaarja=stats['jaarPositief'] if finished else '',
        nieuweKas=club.get('volgend',{}).get('kas',''))
    return row,daily


def season(root,y,complete):
    data={}
    hashes=[]
    day_rows=[]
    activity=[]
    totals=defaultdict(Counter)
    trades=[]
    full={}
    for start in PERIODS if complete else [0,14]:
        block,meta=load(root,y,start)
        hashes.append(meta)
        day_rows+=block['dayRows']
        activity+=block['events']
        trades+=block['tx']
        for t,team in block['byTeam'].items():
            data.setdefault(t,{}).update(team)
            if 'heelJaar' in team:
                rec=full.setdefault(t,{'personen':set(),'reden':Counter()})
                rec['personen'].update(team['heelJaar']['personen'])
                rec['reden'].update(team['heelJaar']['reden'])
        for t,count in block['totals'].items():
            totals[t].update(count)
    assert [d for d,_,_ in day_rows]==DAYS
    by_level=defaultdict(Counter)
    league={}
    focus=[]
    daily=[]
    for t in sorted(data,key=lambda c:int(c[1:])):
        club=data[t]
        level=league[t]=club['opening']['niveau']
        s=totals[t]
        by_level[level].update(s)
        if t in full:
            assert sum(full[t]['reden'].values())==s['jaarGesprek']
        if t in ('c0','c211','c271') or not club['ingeschreven'] or club['controle']['fit']<5 or club.get('duels')==0:
            row,agenda=decisions(t,club,day_rows,activity,trades,s,complete,y)
            focus.append(row)
            daily+=agenda
    return dict(klassen=groups(y,league,by_level,complete),bronnen=hashes,clubs=focus,dagen=daily,
                activity=activity,trades=trades,full=full,data=data)


def euros(x):
    return round(x*1000)


def statement(book):
    # Reconstruct actual annual cash. Split the operating lines independently.
    def net(keys):
        return sum((1 if not k.startswith('-') else -1)*euros(book.get(k.lstrip('-'),0))
                   for k in keys.split())

    q=dict(inkomsten=net('income merit transition'),prijzen=net('prizes'),recette=net('gate'),
           partner=net('sponsor20'),handel=net('catering37 merch9 goods9 event9 clubEvents'),
           loon=net('-payroll'),trainer=net('coach21 -coach'),staf=net('staff20'),
           verkoop=net('sales'),koop=net('-signings'),overeenkomst=net('-fees'),termijnen=net('term20'),
           huren=net('loan20'),premies=net('bonus'),werk=net('-operating -projects licence9 registration9 -fine'),
           onderhoud=net('-maintenance repairs37'),financiering=net('-interest finance20 principal20 depot14'),
           kapitaal=net('rescue investor ownerCapital21 dividend21 takeover20'),
           buitengewoon=net('liquidation writeoff22 stadium9'),aansluiting=net('other'))
    assert net('opening')+sum(q.values())==net('closing'),(book['year'],q,book)
    assert sum(q.values())==net('net')
    return dict(S=book['year'],opening=net('opening'),**q,verschil=net('net'),slot=net('closing'))


def origin(path):
    info=json.loads(path.read_text())
    assert info['build']=='f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d'
    data=[]
    for r in info['rows']:
        cash,payroll,international,sales,signings,*_=map(euros,r['kaart'])
        data.append(dict(S=r['seizoen'],klasse=r['klasse'],rang=r['plaats'],punten=r['punten']['total'],
            volgende=r['volgende'],kas=cash,loon=payroll,verkopen=sales,aankopen=signings))
    return data,info['boeken']


def sport(y,r):
    h=r['klasse']
    archive=h['money'] if h else r.get('zonderRang')
    assert archive,(y,r)
    cash,payroll,international,sales,signings,*_=map(euros,archive)
    return dict(S=y,klasse=r['opening']['niveau'],rang=h['place'] if h else '',
        punten=h['points42']['total'] if h and h.get('points42') else '',
        volgende=r['volgend']['niveau'],kas=cash,loon=payroll,verkopen=sales,aankopen=signings)


def build(first,root,history,dest,y_end,complete):
    early,runs=origin(history)
    out=defaultdict(list)
    out['sport']=early
    for y in (1,2):
        out['klassen']+=earlier(first,y)
    for y in range(3,y_end+1):
        block=season(root,y,complete or y!=y_end)
        if complete or y!=y_end:
            r=block['data']['c211']
            runs.append(r['rekening'])
            out['sport'].append(sport(y,r))
        for tag in ('klassen','bronnen','clubs','dagen'):
            out[tag]+=block[tag]
    for i,b in enumerate(runs):
        assert b['year']==i+1
        row=statement(b)
        assert row['opening']==(out['sport'][i-1]['kas'] if i else 1060171)
        q=out['sport'][i]
        assert [row['slot'],-row['loon'],row['verkoop'],-row['koop']]==[q['kas'],q['loon'],q['verkopen'],q['aankopen']]
        out['kas'].append(row)
    dest.mkdir(parents=True,exist_ok=True)
    for key,rows in out.items():
        save(dest,key,rows)


if __name__=='__main__':
    first,root,history,dest,year,last=sys.argv[1:]
    assert last in ('opening','heel')
    build(Path(first),Path(root),Path(history),Path(dest),int(year),last=='heel')
