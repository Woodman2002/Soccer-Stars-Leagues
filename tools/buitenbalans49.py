"""Controleer de werkgeversrekening, speelregistratie en nationale selectie afzonderlijk."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from decimal import Decimal
import csv
import gzip
import json
from hashlib import file_digest
from pathlib import Path

LEAGUES = ('NED','ENG','GER','ESP','ITA','FRA','BEL','POR')


def euro(amount):
    x = Decimal(str(amount)) * 1000
    assert x == int(x), amount
    return int(x)


def ext(team):
    return bool(team and team.startswith('ext'))


def unique(items, key):
    result = {}
    for item in items:
        k = key(item)
        assert k not in result, k
        result[k] = item
    return result


def group(source):
    return {p['id']:p['club'] for p in source['external42'] if not p.get('young42')}


def read(root, y, kind):
    with gzip.open(root / f'season-{y}-{kind}.json.gz','rb') as f:
        data = json.load(f)
    assert data['year']==y
    return data


def write(folder, name, rows):
    with (folder / f'{name}.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer=csv.DictWriter(f, fieldnames=list(rows[0]), delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def events(root,y):
    with gzip.open(root/f'spelers44-{y}.jsonl.gz','rb') as f:
        for record in map(json.loads,f):
            yield record


def international(y, ev, op, countries, tight):
    # De effectieve bond van een speler met een tweede paspoort kan veranderen.
    # Gebruik daarom de waargenomen oproep op de dag van het duel.
    opened, roster, camps, used, played = {},set(),{},defaultdict(dict),set()
    for year,d,key,*item in ev:
        if year!=y:
            continue
        if key in ('opening','kamp'):
            team, players, squad, fixtures = item
            all_ids = unique(players,lambda q:q[0])
            fit = {p for p,v in all_ids.items() if not v[2]}
            calls = set(squad)
            assert calls<=fit and len(calls)==len(squad)
            if key=='opening':
                assert team not in opened and not roster.intersection(all_ids) and d==0
                roster.update(all_ids)
                opened[team] = Counter(v[1] for v in players if not v[2])
            else:
                for game,day,*_ in fixtures:
                    assert day == d and (team,game) not in camps
                    camps[team,game]=(d,all_ids,fit,calls)
        elif key=='interland':
            game,team,pid,_,minutes,*_=item
            if minutes>0:
                assert pid not in used[team,game]
                used[team,game][pid]=minutes
    expected=[p for k in ('academy42','freeRegistration42','external42')for p in op[k]]
    expected.extend(p for t in op['clubs'].values() for p in t['roster'])
    assert set(unique(expected,lambda p:p['id']))==roster
    assert set(opened)=={'n'+key for key in countries}
    games=defaultdict(list)
    for year,d,key,*item in ev:
        if key!='score': continue
        game,home,away,score,winner,reason,code,_,__,forfeit=item
        assert year==y and game not in played
        played.add(game)
        short=any(len(camps[team,game][3])<5 for team in (home,away))
        assert short==bool(forfeit)
        for team in (home,away):
            day, people, fit, called = camps[team,game]
            field=used.pop((team,game),{})
            assert day==d and field.keys()<=called and (not field if forfeit else len(field)>=5)
            if len(fit)<=5 or forfeit:
                for player in sorted(fit) or ['']:
                    tight.append(dict(S=y,dag=d,duel=game,land=team[1:],
                        tegen=(home if home!=team else away)[1:],thuis=home[1:],
                        uitslag='-'.join(map(str,score)),verstek=int(bool(forfeit)),fit=len(fit),
                        id=player,bron=people[player][1] if player else '',opgeroepen=int(player in called),
                        minuten=field.get(player,0)))
            games[team].append((len(fit),len(called),len(field),
                sum(people[p][1]=='extern' for p in field),
                sum(people[p][1]=='vrij' for p in field),
                sum(people[p][1] in ('jeugd','jeugd extern') for p in field),int(bool(forfeit))))
    assert not used and sum(map(len,games.values()))==2*len(played)
    for team in sorted(opened):
        sources = opened[team]
        assert set(sources)<=set(('club','extern','vrij','jeugd','jeugd extern'))
        g=games[team]
        row=dict(S=y,land=team[1:],extern_land=int(team[1:] not in LEAGUES),beschikbaar=sum(sources.values()),
                 clubs=sources['club'],extern=sources['extern'],vrij=sources['vrij'],jeugd=sources['jeugd']+sources['jeugd extern'],
                 duels=len(g),minste_fit=min((q[0]for q in g),default=''),minste_opgeroepen=min((q[1]for q in g),default=''),
                 minste_gespeeld=min((q[2]for q in g),default=''),inzetten=sum(q[2]for q in g),extern_inzet=sum(q[3]for q in g),
                 vrij_inzet=sum(q[4]for q in g),jeugd_inzet=sum(q[5]for q in g),verstek=sum(q[6]for q in g))
        yield row


def accounts(root, years):
    employers, flow, country, tight, sources = [],[],[],[],[]
    released_rows, waiting=[],{}
    def source(name):
        with (root/name).open('rb') as f:
            return file_digest(f,'sha256').hexdigest()
    last_agreements={}
    opening=read(root,1,'opening')
    origin=(opening['build'],opening['seed'])
    org=sorted(t['id'] for t in opening['externalEconomy42'])
    assert len(set(org))==87 and all(ext(t) for t in org)
    history=defaultdict(set)
    for pid,t in group(opening).items():
        history[pid].add(t)
    for y in range(1,years+1):
        players=read(root,y,'players')
        next_op=read(root,y+1,'opening')
        assert all((s['build'],s['seed'])==origin for s in (players,opening,next_op))
        sources.append(dict(S=y,worker=origin[0],startgetal=origin[1],
            opening=source(f'season-{y}-opening.json.gz'),spelers=source(f'season-{y}-players.json.gz'),
            waarnemingen=source(f'spelers44-{y}.jsonl.gz'),volgend=source(f'season-{y+1}-opening.json.gz')))
        begin, after=group(opening),group(next_op)
        active=unique(players['external42']+players['rows'],lambda r:r['id'])
        current={pid:p.get('owner') or p['team'] for pid,p in active.items()
                 if p['status'] in ('external','active') and ext(p.get('owner') or p['team'])}
        free=unique(next_op['freeRegistration42'],lambda r:r['id'])
        leave={p['id']:p['previous'] for p in free.values() if p.get('previous')}
        ec=unique(opening['externalEconomy42'],lambda r:r['id'])
        new=unique(next_op['externalEconomy42'],lambda r:r['id'])
        assert sorted(ec)==sorted(new)==org
        ev=list(events(root,y))
        country.extend(international(y,ev,opening,[t[3:] for t in org],tight))
        deadline={}
        renewed={}
        signings=Counter()
        before=Counter()
        pre=unique([r for r in ev if r[2]=='vrij extern' and r[10]],lambda r:r[3])
        stops=unique([r for r in ev if r[2]=='einde' and ext(r[4])],lambda r:r[3])
        born=unique([r for r in players['graduates'] if ext(r[2])],lambda r:r[0])
        early=Counter()
        for r in ev:
            if r[2]=='afloop':
                assert r[3] not in deadline and r[:2]==[y,172]
                deadline[r[3]]=unique([p for p in r[8] if not p[2]],lambda p:p[0])
            elif r[2]=='tekent':
                _,d,_,pid,t,is_renew,nat,week,term,sign,*_=r
                if is_renew:
                    assert r[0]==y
                    if t in deadline:
                        assert pid not in renewed and d==172
                        renewed[pid]=(t,euro(sign))
                    else:
                        before[t]+=1
                        early[t,0 if d<86 else 1 if d<172 else 2]+=1
                else:
                    signings[r[0],pid,t]+=1
        assert sorted(deadline)==org
        assert {pid:t for t,members in deadline.items()for pid in members}==current
        assert not pre.keys() & stops.keys()
        # De registratie op openingsdag kan al in de openingsstand zijn geboekt.
        # Controleer haar tegen de zomer ervoor en tel haar geen tweede maal.
        tx=players['market']
        keys=Counter((k[2],k[5]) for k in tx if k[7]=='Transfervrij' and k[1]==0)
        assert all(keys[pid,r[5]]==1 for pid,r in last_agreements.items())
        free_jobs=unique([r for r in ev if r[2]=='vrij extern' and not r[10]], lambda r:(r[3],r[5]))
        signed_free=Counter(pair for pair in free_jobs if ext(pair[1]))
        # Dezelfde persoon kan meermaals vrijkomen. Sluit elke periode bij de
        # eerste nieuwe handtekening of een einde zonder werkgever.
        for r in ev:
            if r[2] not in ('vrij extern','einde') or r[3] not in waiting:
                continue
            pid=r[3]
            row=waiting.pop(pid)
            assert r[0]==y
            if r[2]=='einde':
                assert not r[4]
                row.update(uitkomst='gestopt',jaar=y,dag=r[1])
            else:
                assert not r[10] and r[4]==row['werkgever'] and r[6]==row['S'], (r,row)
                assert any(m[1]==r[1] and m[2]==pid and m[5]==r[5] and m[7]=='Transfervrij' for m in tx)
                row.update(uitkomst='extern' if ext(r[5]) else 'club',jaar=y,dag=r[1],naar=r[5])
        assert waiting.keys()<=leave.keys(), (y,list(waiting.keys()-leave.keys())[:5])
        balance=defaultdict(Counter)
        cur=dict(begin)
        def record(d,pid,route,out,into,reason='',first=0):
            ret=int(route=='vrij' and bool(history[pid]))
            own=int(route=='vrij' and into in history[pid])
            info=free_jobs[pid,into] if route=='vrij' else None
            if info:
                assert info[:2]==[y,d]
            flow.append(dict(S=y,jaar=y+int(route=='zomer'),dag=d,id=pid,route=route,van=out,naar=into,reden=reason,
                             laatste=info[4] if info else '',vrij_sinds=info[6] if info else '',
                             eerste=first,herintreder=ret,terug_bij_werkgever=own))
            if route!='huur' and ext(into):
                history[pid].add(into)
        # Een aanbieding voor een eerste profbaan na een tijd als vrije speler
        # telt ook bij de afgestudeerden. Houd het aantal nieuwe banen enkel.
        for pid,school,t in born.values():
            if signed_free[pid,t]:
                continue
            assert pid not in cur and signings[y,pid,t]==1,(y,pid,t)
            signings[y,pid,t]-=1
            cur[pid]=t
            balance[t]['opleiding']+=1
            balance[t]['eerste']+=1
            balance[t]['eigen_opleiding']+=int(school==t)
            [day]=[r[1]for r in ev if r[2]=='tekent' and r[0]==y and r[3:6]==[pid,t,False]]
            record(day,pid,'jeugd',school,t,first=1)
        for year,d,pid,name,out,t,fee,kind,*_ in reversed(tx):
            if not (ext(t) or ext(out)):continue
            assert year==y
            if kind=='Huur':
                assert active[pid]['team']==t and active[pid].get('owner')==out,(y,pid,t,out)
                balance[t]['ingehuurd']+=1
                balance[out]['verhuurd']+=1
                at=after.get(pid) if ext(out) else next((cid for cid,club in next_op['clubs'].items() if any(p['id']==pid for p in club['roster'])),None)
                assert at==out or pid in stops or any(r[2]=='einde' and r[3]==pid for r in ev),(y,pid,at,out)
                balance[out]['terug']+=int(at==out)
                record(d,pid,'huur',out,t,'terug' if at==out else 'gestopt')
                continue
            if kind=='Transfervrij':
                assert ext(t) and out=='free' and fee==0
                if not d and pid in last_agreements and last_agreements[pid][5]==t:
                    assert begin.get(pid)==t
                    continue
                assert signed_free[pid,t]==1,(y,pid,t)
                signed_free[pid,t]-=1
                first=int(pid in born and born[pid][2]==t)
                balance[t]['vrije_markt']+=1
                balance[t]['eerste']+=first
                balance[t]['eigen_opleiding']+=int(first and born[pid][1]==t)
                balance[t]['herintreding']+=int(bool(history[pid]))
                balance[t]['terug_bij_werkgever']+=int(t in history[pid])
                record(d,pid,'vrij',out,t,first=first)
            else:
                assert kind=='Transfer' and out!=t
                if ext(out):
                    assert cur.pop(pid)==out
                    balance[out]['verkocht_intern' if ext(t) else 'verkocht']+=1
                if ext(t):balance[t]['gekocht_intern' if ext(out) else 'gekocht']+=1
                record(d,pid,'koop',out,t)
            if ext(t):
                assert pid not in cur and signings[y,pid,t]>0,(y,pid,t,kind)
                cur[pid]=t
                signings[y,pid,t]-=1
        assert cur==current,(y,len(cur),len(current),list(set(cur.items())^set(current.items()))[:5])
        assert not +signed_free
        for pid,r in pre.items():
            sy,d,key,_,out,t,*_=r
            assert [sy,d]==[y+1,0] and t!=out
            if ext(out):
                assert cur.get(pid)==out
                balance[out]['voor_uit_intern' if ext(t) else 'voor_uit']+=1
            if ext(t):
                assert after[pid]==t and signings[sy,pid,t]==1
                signings[sy,pid,t]-=1
                balance[t]['voor_in_intern' if ext(out) else 'voor_in']+=1
            record(0,pid,'zomer',out,t)
        assert not any(signings.values()),(y,+signings,-signings)
        for pid,t in current.items():
            years=deadline[t][pid][1]
            assert years>0
            k=balance[t]
            k['aflopend']+=int(years==1)
            if pid in stops:
                assert stops[pid][4]==t and pid not in after
                k['pensioen']+=1
                k['pensioen_lopend']+=int(years>1)
                record(stops[pid][1],pid,'pensioen',t,'gestopt')
            elif pid in pre:
                assert years==1
            elif pid in leave:
                assert years==1 and leave[pid]['club']==t
                key=leave[pid]['exit42']
                k[key]+=1
                record(172,pid,'afloop',t,'vrij',key)
                assert pid not in waiting
                waiting[pid]=dict(S=y,id=pid,werkgever=t,reden=key,uitkomst='nog vrij',jaar='',dag='',naar='')
                released_rows.append(waiting[pid])
            else:
                assert after.get(pid)==t and (years==1)==(pid in renewed),(y,pid,t,years)
        last_agreements=pre
        for t in org:
            opening_n=list(begin.values()).count(t)
            end=list(current.values()).count(t)
            next_n=list(after.values()).count(t)
            k=balance[t]
            assert opening_n+k['opleiding']+k['vrije_markt']+k['gekocht']+k['gekocht_intern']-k['verkocht']-k['verkocht_intern']==end
            x=new[t]['last']
            contract=x['contracts']
            assert x['year']==y
            assert all(contract[z]==k[z] for z in ('funds','notNeeded','perspective','noDeal'))
            fees=[price for team,price in renewed.values() if team==t]
            assert len(fees)==contract['renewed']
            released=sum(contract.values())-len(fees)
            assert end-k['voor_uit']-k['voor_uit_intern']-k['pensioen']-released+k['voor_in']+k['voor_in_intern']==next_n
            assert sum(contract.values())+k['voor_uit']+k['voor_uit_intern']+k['pensioen']-k['pensioen_lopend']==k['aflopend']
            op,receipts,trade,charge,scouts,pay,school,cash=map(euro,[x['opening'],x['receipts'],x['proceeds'],x['fees'],x['scouts'],x['payroll'],x.get('teaching',0),x['closing']])
            assert op+receipts+trade-charge-scouts-pay-school==cash
            assert cash-sum(fees)==euro(new[t]['cash']),(y,t,cash,sum(fees),new[t]['cash'])
            # De lokale opleiding heeft geen vaste uitkomst of gegarandeerde plaats.
            pupils=[p for p in opening['external42'] if p.get('young42') and p['club']==t]
            intake=sum(p['school'][1]==y for p in pupils)
            net=min(cash,cash-op)
            for key in ('reach','education'):
                delta=new[t][key]-ec[t][key]
                assert delta*net>=0 and (net!=0 or delta==0)
            employers.append(dict(S=y,werkgever=t,land=t[3:],extern_land=int(t[3:] not in LEAGUES),
                opening=opening_n,**{z:k[z] for z in ('opleiding','vrije_markt','gekocht','gekocht_intern','verkocht','verkocht_intern',
                    'eerste','eigen_opleiding','herintreding','terug_bij_werkgever','ingehuurd','verhuurd','terug')},
                slot=end,verlengd_voor=before[t],d0_85=early[t,0],d86_171=early[t,1],d172_voor=early[t,2],
                aflopend=k['aflopend'],verlengd_slot=len(fees),
                **{z:k[z]for z in ('voor_uit','voor_uit_intern','voor_in','voor_in_intern','pensioen','pensioen_lopend')},
                vrij=released,geen_geld=k['funds'],geen_behoefte=k['notNeeded'],perspectief=k['perspective'],geen_akkoord=k['noDeal'],
                volgend=next_n,kas_open=op,kas_op_d0=euro(ec[t]['cash']),inkomsten=receipts,handel=trade,premies=charge,scouting=scouts,lonen=pay,opleiding_euro=school,
                kas_slot=cash,premie_bij_verlenging=sum(fees),kas_volgend=euro(new[t]['cash']),
                leerlingen=len(pupils),instroom=intake,bereik=ec[t]['reach'],opleidingsniveau=ec[t]['education'],
                bereik_volgend=new[t]['reach'],niveau_volgend=new[t]['education']))
        opening=next_op
        print(y,len(begin),len(current),len(after),flush=True)
    return dict(werkgevers=employers,mutaties=flow,landen=country,smal=tight,vrij=released_rows,bronnen=sources)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('jaren',type=int)
    args.add_argument('uit',type=Path)
    opt=args.parse_args()
    files=accounts(opt.bron,opt.jaren)
    opt.uit.mkdir(parents=True,exist_ok=True)
    for name,rows in files.items():
        if rows:
            write(opt.uit,name,rows)
