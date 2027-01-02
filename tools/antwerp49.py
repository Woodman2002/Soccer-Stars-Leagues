"""Vergelijk waargenomen gesprekken met geregistreerde instroom rond inschrijving."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from pathlib import Path
import csv
import gzip
import json

motor='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
antwerp='c211'


def save(out,name,rows):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        keys=dict.fromkeys(k for row in rows for k in row)
        writer=csv.DictWriter(f,fieldnames=list(keys),delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def positions(src,year):
    stages=defaultdict(list)
    with gzip.open(src/f'continuity-{year}.jsonl.gz','rb') as f:
        for record in map(json.loads,f):
            if record[0]!=year:
                continue
            if record[1]>17:
                break
            if record[2] in ('opening','day','registration'):
                stages[record[3]].append(record)
    assert len(stages)==272
    return stages


def entries(steps):
    first,=[r for r in steps if r[2]=='opening']
    last,=[r for r in steps if r[2]=='registration']
    assert first[1]==0 and last[1]==17
    for r in (first,last):
        assert r[10]==sum(bool(p[5]) for p in r[21])
    return first,last


def pupils(src,year):
    # 'belang' heeft in de waarnemer een selectiedrempel, 'bod' niet.
    end=False
    begin=False
    with gzip.open(src/f'spelers44-{year}.jsonl.gz','rb') as f:
        for row in map(json.loads,f):
            if row[0]!=year:
                continue
            if row[1]>17:
                end=True
                break
            if row[1]==0:
                begin=True
            if row[2] in ('bod','belang'):
                yield row
    assert begin and end


def events(src,year):
    period=f'{{"year":{year},"day":'.encode('ascii')
    selected={b'follow',b'negotiation',b'free-proposal',b'transfer-proposal',b'international-search',b'international-offer',
              b'loan-list',b'international-expiry',b'signed',b'pre-arrival',b'academy-offers'}
    limit=False
    seen=set()
    with gzip.open(src/f'season-{year}-events.jsonl.gz','rb') as f:
        for line in f:
            if not line.startswith(period):
                continue
            raw=line[len(period):len(period)+58]
            day,event=raw.split(b',"event":"',1)
            if int(day)>17:
                limit=True
                break
            seen.add(int(day))
            if event.split(b'"',1)[0] in selected:
                entry=json.loads(line)
                if entry['event']=='negotiation':
                    assert type(entry.get('accepted')) is bool
                yield entry
    assert limit and seen==set(range(18)),(year,seen)


def single(src,y):
    with gzip.open(src/f'season-{y}-opening.json.gz','rb') as f:
        opened=json.load(f)
    with gzip.open(src/f'season-{y}-players.json.gz','rb') as f:
        players=json.load(f)
    assert all((s['build'],s['seed'],s['year'])==(motor,23901,y) for s in (opened,players))
    clubs=opened['clubs']
    steps=positions(src,y)
    assert clubs.keys()==steps.keys() and clubs[antwerp]['name']=='Antwerp'
    short={t for t,s in steps.items() if entries(s)[1][10]<5}
    records={t:Counter() for t in clubs}
    people=defaultdict(set)
    data,trace=[],[]
    origins={}
    activated,bids={},set()
    evidence=defaultdict(list)
    signals=defaultdict(set)
    for t,c in clubs.items():
        for p in c['roster']:
            origins[p['id']]=t
    pre=set()
    new=defaultdict(list)
    youth={p:t for p,school,t in players['graduates'] if t in clubs}
    for row in pupils(src,y):
        _,day,kind,p,t=row[:5]
        if t not in clubs:
            continue
        if kind=='bod' and not row[9]:
            records[t]['jeugdbod']+=1
        if kind=='belang' and row[5]>0:
            records[t]['jeugdbelang']+=1
            if t in short:
                evidence[t].append(dict(S=y,club=t,dag=day,speler=p,stap='jeugdinteresse',positief=1))
    for e in events(src,y):
        key,t,p,day=e['event'],e.get('club'),e.get('player'),e['day']
        if key=='pre-arrival':
            if e['registered']:
                pre.add((p,e['to']))
            continue
        if key=='academy-offers':
            for offer in e['offers']:
                if offer[0] in clubs:
                    records[offer[0]]['school']+=1
            continue
        if t not in clubs:
            continue
        a=records[t]
        if key=='international-expiry':
            assert day==0
            if e['live']:
                assert e['free']
                activated[t,p]=e['from']
            continue
        if key=='free-proposal' and day==0:
            bids.add((t,p))
        if key=='signed':
            if youth.get(p)==t:
                new[t].append((day,p,'jeugd'))
            continue
        signals[t].add(day)
        a[key]+=1
        if key=='negotiation':
            people[t].add(p)
            a['yes']+=int(e['accepted'])
            if not e['accepted']:
                a[e.get('rejection') or 'onbekend']+=1
        elif key=='international-search':
            a['abroad']+=int(e['feasible'])
        elif key=='international-offer':
            a['international-ok']+=int(not e.get('refused'))
        if key not in ('follow','international-search'):
            evidence[t].append(dict(S=y,club=t,dag=day,speler=p,stap=key,
                positief=int(e['accepted']) if key=='negotiation' else '',
                duur=e.get('duration',''),loon=round(1000*e['proposedWeekly']) if e.get('proposedWeekly') is not None else '',
                kas=round(e['cash']*1000) if 'cash' in e else '',
                afwijzing=e.get('rejection') or e.get('refused') or '',reden=e.get('reason') or ''))
    for year,day,p,name,old,t,fee,kind,*_ in reversed(players['market']):
        assert year==y
        if t not in clubs or day>17:
            continue
        if (p,t) in pre:
            assert day==0 and kind=='Transfervrij'
            continue
        if (day,p,'jeugd') in new[t]:
            assert kind=='Transfervrij'
            new[t].remove((day,p,'jeugd'))
        new[t].append((day,p,kind))
    for t in sorted(clubs):
        s=records[t]
        first,last=entries(steps[t])
        fit={p[0] for p in last[21] if p[5]}
        incoming=Counter(q[2] for q in new[t])
        assert set(incoming)<=set(('Huur','Transfervrij','Transfer','jeugd','Koopoptie'))
        # Verkoop gevolgd door terughuur is wel een transfer, maar de
        # persoon stond ook bij opening al op de lijst van die club.
        returns=[(day,p,k) for day,p,k in new[t] if origins.get(p)==t]
        for day,p,k in returns:
            assert any(r[1]<=day and r[2]==p and r[4]==t for r in players['market']),(y,t,p,day,k)
        assert not any((p,t) in pre for day,p,k in new[t] if day==0)
        free=s['free-proposal']
        paid=s['transfer-proposal']
        result='geen gesprek' if not s['negotiation'] else 'geen akkoord' if not s['yes'] else 'positief'
        automatic=[p for a,p in bids if a==t and (a,p) in activated]
        pledged={(p,u) for p,u in pre if u==t}
        assert all(origins.get(p)==t for p,_ in pledged)
        week,=[r for r in steps[t] if r[2]=='day' and r[1]==7]
        data.append(dict(S=y,club=t,naam=clubs[t]['name'],klasse=first[-1]['division']+1,
            fit_open=first[10],verbod_open=int(first[8]>=6),fit17=last[10],verbod17=int(last[8]>=6),
            toezicht_open=first[8],toezicht_7=week[8],toezicht_17=last[8],
            volg=s['follow'],gesprek=s['negotiation'],uniek=len(people[t]),akkoord=s['yes'],
            koopbod=paid,vrij_bod=free,huurlijst=s['loan-list'],buiten=s['international-search'],buiten_optie=s['abroad'],
            buiten_bod=s['international-offer'],buiten_zonder_bezwaar=s['international-ok'],school=s['school'],
            jeugdinteresse=s['jeugdbelang'],jeugdbod=s['jeugdbod'],geactiveerd=len(automatic),voorcontract=len(pledged),huur=incoming['Huur'],koop=incoming['Transfer']+incoming['Koopoptie'],
            vrij=incoming['Transfervrij'],jeugd=incoming['jeugd'],aanwas=len(new[t]),fit_aanwas=len({p for _,p,_ in new[t]}&fit),
            terug=len(returns),nieuw_fit=len({p for _,p,_ in new[t] if origins.get(p)!=t}&fit),eerste=min(signals[t],default=''),laatste=max(signals[t],default=''),groep=result))
        if t==antwerp or t in short or not s['yes'] and (free or paid):
            trace.extend(evidence[t])
            for p in sorted(automatic):
                trace.append(dict(S=y,club=t,dag=0,speler=p,stap='afloopbod',positief='',afwijzing='',reden=activated[t,p]))
            for day,p,k in new[t]:
                trace.append(dict(S=y,club=t,dag=day,speler=p,stap=k,positief=int(p in fit),afwijzing='',reden=''))
    return data,trace


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('uit',type=Path)
    args.add_argument('years',nargs='*',type=int)
    opt=args.parse_args()
    opt.uit.mkdir(parents=True,exist_ok=True)
    records,log=[],[]
    for year in opt.years or range(1,11):
        book,events_y=single(opt.bron,year)
        print(year,len(book),len(events_y),sum(r['gesprek'] for r in book),flush=True)
        records.extend(book)
        log.extend(events_y)
    save(opt.uit,'clubs',records)
    save(opt.uit,'gevallen',log)
