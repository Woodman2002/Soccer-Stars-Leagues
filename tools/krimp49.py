"""Verbind de oude bezettingsvraag aan bestaande opnamen. Leest geen spelcode."""
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
import csv
import gzip
import json
import sys


def save(dest,name,rows):
    with (dest/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def content(src,year,kind):
    with gzip.open(src/f'season-{year}-{kind}.json.gz','rb') as f:
        result=json.load(f)
    assert (result['year'],result['seed'],result['build'])==(year,23901,
            '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510')
    return result


def census(report,current,retired):
    locations={}
    def add(pid,key,team=None,owner=None,term=None):
        assert pid and pid not in locations,(pid,key,team)
        locations[pid]=[pid,key,team,owner,term]
    if current['day']==0:
        assert report['day']==0
        for t,club in report['clubs'].items():
            for p in club['roster']:
                add(p['id'],'club',t,p.get('owner'),p['contract'])
        for p in report['academy42']:
            add(p['id'],'jeugd',p['club'])
        for p in report['freeRegistration42']:
            add(p['id'],'vrij')
        for p in report['external42']:
            if p.get('young42'):
                add(p['id'],'externe jeugd',p['club'])
            else:
                add(p['id'],'extern',p['club'],p.get('owner'),p.get('contract'))
    else:
        status={'active':'club','external':'extern','free':'vrij','academy':'jeugd','externalAcademy':'externe jeugd'}
        for p in report['rows']+report['external42']:
            if p['status'] in ('active','external'):
                add(p['id'],status[p['status']],p['team'],p.get('owner'),p.get('contract'))
            else:
                add(p['id'],status[p['status']],p.get('team'))
    old=len(retired)
    for pid,end in current['retired']:
        assert pid not in retired and end==current['year']-int(current['day']==0)
        retired.add(pid)
    assert len(retired)==old+len(current['retired'])
    for pid in retired:
        add(pid,'gestopt')
    assert current['totals']==Counter(x[1] for x in locations.values())
    raw=json.dumps([locations[k] for k in sorted(locations)],separators=(',',':'),ensure_ascii=False)
    assert sha256(raw.encode()).hexdigest()==current['registry'],(current['year'],current['day'])
    return locations


def registration(src,y):
    # De buitenste dagregistratie bevat ook wijzigingen ná de controle.
    # Gebruik steeds het officiële moment van registration22.
    teams={}
    ids=set()
    with gzip.open(src/f'continuity-{y}.jsonl.gz','rb') as f:
        for line in f:
            if b'"registration"' not in line[:55]:
                continue
            r=json.loads(line)
            if r[0]!=y or r[2]!='registration':
                continue
            t=r[3]
            assert t not in teams and r[1]==17
            shirt={p[0]:p for p in r[21]}
            assert len(shirt)==len(r[21]) and not ids.intersection(shirt)
            assert all(p[2]>0 and p[4]!=t for p in r[21])
            assert sum(bool(p[5]) for p in r[21])==r[10]
            teams[t]=shirt
            ids.update(shirt)
            if len(teams)==272:
                break
    assert len(teams)==272
    return teams


def squad(book):
    output=defaultdict(set)
    for pid,kind,club,owner,term in book.values():
        if kind=='club':
            assert term>0 and club!=owner
            output[club].add(pid)
    return output


def arrival(info):
    active={p:(s,t,k) for p,s,t,k in info['pre']}
    assert len(active)==len(info['pre'])
    return active


def read_ledger(src,raw,limit):
    with raw.open() as f:
        snaps=list(map(json.loads,f))
    assert len({q['build'] for q in snaps})==1
    assert len(snaps)>=2*limit+1
    retired=set()
    initial=content(src,1,'opening')
    players=census(initial,snaps[0],retired)
    assert all(x['valid'] for x in snaps)
    entry=registration(src,1)
    for y in range(1,limit+1):
        a,b=snaps[2*y-1:2*y+1]
        assert [a['year'],a['day'],b['year'],b['day']]==[y,172,y+1,0]
        report=content(src,y,'players')
        last=census(report,a,retired)
        opening=content(src,y+1,'opening')
        then=census(opening,b,retired)
        assert players.keys()<=last.keys()<=then.keys()
        assert all(pid in players and players[pid][1] in ('jeugd','externe jeugd') for pid,end in a['retired'])
        assert {q[0] for q in report['retirements']}=={k for q in snaps[max(0,2*y-3):2*y-1] for k,end in q['retired']}
        assert all(u=='free' and kind=='Transfervrij' and then[pid][2]==t for pid,u,t,kind in b['pre'])
        following=registration(src,y+1) if y<10 else None
        assert report['teams'].keys()==entry.keys()==opening['clubs'].keys()
        assert {k for team in entry.values() for k in team}<=last.keys()
        early={}
        if following:
            upcoming=content(src,y+1,'players')
            for yr,d,pid,_,s,t,amount,route,*_ in reversed(upcoming['market']):
                if d<=17:
                    early.setdefault(pid,[]).append((d,s,t,round(amount*1000),route))
        yield y,entry,last,then,following,report,arrival(b),early
        players=then
        entry=following


def import_groups(source):
    def records(table):
        with (source/(table+'.csv')).open(encoding='utf-8-sig',newline='') as f:
            return list(csv.DictReader(f,delimiter=';'))
    defaults={(int(q['S']),q['id']):q for q in records('tijdlijnen')}
    inactive={(int(q['jaar']),q['id']) for q in records('zonder-duel')}
    assert len(defaults)==19 and len(inactive)==18
    assert {k for k,q in defaults.items() if not int(q['duels'])}==defaults.keys()&inactive
    return defaults,inactive


def cause(pid,before,after,pre,defaults):
    _,_,t,owner,term=before[pid]
    _,result,u,_,_=after[pid]
    if result=='gestopt':
        return 'gestopt'
    if result=='vrij':
        if term>1:
            assert t in defaults,(pid,t,term)
            return 'vrij_lopend'
        return 'vrij'
    if pid in pre:
        assert pre[pid]==('free',u,'Transfervrij')
        return 'voorcontract'
    assert owner and u==owner,(pid,t,owner,result,u)
    return 'terug'


def campaign(y,entry,last,then,following,report,pre,early,defaults,inactive):
    # De uitleenclub is een recht, niet een tweede speelplaats.
    clubs=report['teams']
    closed=squad(last)
    new=squad(then)
    trades=defaultdict(list)
    for yr,d,pid,name,s,t,price,kind,*_ in reversed(report['market']):
        assert yr==y
        if d<=17:
            continue
        if s in clubs:
            trades[s].append((pid,d,'uit',kind,t))
        if t in clubs:
            trades[t].append((pid,d,'in',kind,s))
    failures={t for year,t in defaults if year==y}
    for t in sorted(entry):
        next_key=y+1,t
        court=defaults.get(next_key)
        group=('uitspraak zonder duel' if next_key in inactive else 'uitspraak met duel') if court else (
            'zonder duel, geen uitspraak' if next_key in inactive else '')
        first=set(entry[t])
        final=closed[t]
        start=new[t]
        registration=set(following[t]) if following else None
        fit=lambda members:sum(bool(p[5]) for p in members.values())
        if court:
            assert (len(start),fit(following[t]))==(int(court['spelers_begin']),int(court['fit17']))
        details=[]
        lost=Counter()
        gain=Counter()
        sold={pid for pid,d,direction,k,_ in trades[t] if direction=='uit' and k in ('Transfer','Koopoptie')}
        traded={pid for pid,d,direction,k,_ in trades[t] if direction=='in'}
        expiring={pid for pid,q in entry[t].items() if q[2]==1 and not q[4]}
        for pid in final-start:
            lost[cause(pid,last,then,pre,failures)]+=1
        for pid in start-final:
            if pid not in last:
                assert t in failures and pid.startswith('herstart-'),(y,t,pid)
                gain['herstart']+=1
            elif pid in pre:
                assert pre[pid]==('free',t,'Transfervrij')
                gain['voorcontract']+=1
            else:
                assert last[pid][3]==t,(y,t,pid,last[pid],then[pid])
                gain['terug']+=1
        assert sum(lost.values())==len(final-start)
        assert sum(gain.values())==len(start-final)
        between=final-first
        count=dict(S=y,id=t,naam=clubs[t]['name'],vervolg=group,
            ingeschreven=len(first),fit=fit(entry[t]),na17_uit=len(first-final),na17_in=len(between),slot=len(final),
            tussendoor=len(traded-(first|final)),aflopend=len(expiring),verkocht=len((expiring-final)&sold),
            ander_vertrek=len(expiring-final-sold),afl_weg_bij_wissel=len((expiring&final)-start),
            afl_blijft=len(expiring&final&start),afl_terug=len((expiring-final)&start),
            nieuw_weg=len(between-start),nieuw_blijft=len(between&start),
            overig_weg=len((first&final)-expiring-start),
            uit_vrij=lost['vrij'],vrij_lopend=lost['vrij_lopend'],uit_voorcontract=lost['voorcontract'],
            uit_gestopt=lost['gestopt'],uit_terug=lost['terug'],uit=sum(lost.values()),
            zelfde=len(final&start),in_voorcontract=gain['voorcontract'],in_terug=gain['terug'],
            in_herstart=gain['herstart'],binnen=sum(gain.values()),opening=len(start),
            tot17_uit=len(start-registration) if following else None,
            tot17_in=len(registration-start) if following else None,
            volgend=len(registration) if following else None,
            fit_volgend=fit(following[t]) if following else None)
        assert count['uit']==count['afl_weg_bij_wissel']+count['nieuw_weg']+count['overig_weg']
        if group:
            lookup={r['id']:r['name'] for r in report['rows']+report['external42']}
            for pid in sorted(first|final|start|registration|traded):
                a=entry[t].get(pid)
                b=last.get(pid)
                c=then.get(pid)
                if not c:
                    assert pid in registration and pid not in first|final|start
                status='blijft' if pid in final&start else cause(pid,last,then,pre,failures) if pid in final else (
                    'inkomend voorcontract' if pid in pre else 'terug uit huur') if pid in start else ''
                class_='aflopend' if pid in expiring else 'huur' if a and a[4] else 'doorlopend' if a else (
                    'nieuw bij slot' if pid in final else 'tijdelijk onderweg' if pid in traded else 'na slot')
                steps=' / '.join(f'{d} {direction} {kind} {other}' for p,d,direction,kind,other in trades[t] if p==pid)
                change=[r for r in early.get(pid,[]) if t in r[1:3]]
                assert len(change)<=1
                if pid in start^registration:
                    assert change,(t,pid,change)
                d,s,u,fee,k=change[0] if change else (None,)*5
                details.append(dict(S=y,id=t,club=clubs[t]['name'],groep=group,speler=pid,naam=lookup.get(pid),
                    eerder=class_,ingeschreven=int(pid in first),fit=int(bool(a and a[5])),
                    contract=a[2] if a else None,huurt_van=a[4] if a else None,
                    getekend=steps,slot=int(pid in final),bij_slot=b[1] if b else None,
                    slotclub=b[2] if b else None,slot_huur=b[3] if b else None,slotduur=b[4] if b else None,
                    overgang=status,opening=int(pid in start),na_wissel=c[1] if c else None,
                    openingsclub=c[2] if c else None,openingduur=c[4] if c else None,
                    volgend=int(pid in registration),fit_volgend=int(pid in registration and following[t][pid][5]),
                    nieuwe_dag=d,van=s,naar=u,bedrag=fee,soort=k))
        yield count,details


def run(src,ledger,docs,dest,n=10):
    dest.mkdir(exist_ok=True,parents=True)
    defaults,inactive=import_groups(docs)
    groups=[]
    players=[]
    for args in read_ledger(src,ledger,n):
        for row,lines in campaign(*args,defaults,inactive):
            groups.append(row)
            players.extend(lines)
        print(args[0],len(groups),len(players),flush=True)
    save(dest,'werkgevers',groups)
    save(dest,'registraties',players)


if __name__=='__main__':
    run(*map(Path,sys.argv[1:5]),int(sys.argv[5]) if len(sys.argv)>5 else 10)
