"""Herleid de twee besluiten uit vaste 121-archieven, zonder nieuwe loopbaan."""
import gzip
import json
import re
import subprocess
from collections import defaultdict
from fractions import Fraction
from pathlib import Path
from sys import argv

BUILD = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'


def register(src):
    code = """
    const {w,build}=require('node:v8').deserialize(require('fs').readFileSync(process.argv[1]));
    process.stdout.write(JSON.stringify({year:w.year,day:w.day,seed:w.seed,build,tx:w.globe20.transfers.slice().reverse()}));
    """
    world = json.loads(subprocess.check_output(['node','-e',code,str(src/'after-10.v8')]))
    assert [world[k] for k in ('year','day','seed','build')] == [11,0,23901,BUILD]
    tx = world['tx']
    assert tx == sorted(tx,key=lambda a:a[:2])
    held, pairs = {}, []
    for row in tx:
        y,d,p,_,old,club,fee,kind,_ = row
        if y>10 or kind in ('Huur','Verhuur'):
            continue
        first = held.pop(p,None)
        if old=='free':
            assert fee==0
            held[p] = row
        elif first and first[0]==y and first[5]==old:
            pairs.append((first,row))
    return tx,pairs


def scan(src,year,ids,opening):
    # The first lines can be closing records from the previous season.
    # Do not stop on a player's future decision day inside a nested object.
    match = re.compile(b'"player":"(' + b'|'.join(p.encode() for p in ids) + b')"')
    pre, log = set(), defaultdict(list)
    stop = f'{{"year":{year},"day":27,'.encode()
    with gzip.open(src/f'season-{year}-events.jsonl.gz') as stream:
        for line in stream:
            if opening and line.startswith(stop):
                break
            if b'"event":"pre-arrival"' in line:
                r = json.loads(line)
                if r.get('registered') and r['year']==year:
                    assert r['day']==0
                    pre.add((r['player'],r['club']))
            if ids and match.search(line):
                r = json.loads(line)
                if r['year']==year and r.get('player') in ids:
                    log[r['player']].append(r)
    return pre,log


def one(rows):
    rows = list(rows)
    assert len(rows)==1, rows[:3]
    return rows[0]


def weeks(d):
    # Weekly pay dates in the 172-day game calendar.
    dates = [(i*172+26)//52 for i in range(53)]
    a = max(i for i,day in enumerate(dates) if day<=d)
    return a+Fraction(d-dates[a],dates[a+1]-dates[a])


def eur(n):
    return round(n*1000)


def story(a,b,tx,events,previous,names,bills,opening):
    y,d,p,name,_,seller,*_ = a
    end,buyer,fee = b[1],b[5],b[6]
    assert end<=26 and fee>0
    before = [e for e in events if e['day']<=end]
    assert len([e for e in before if e['event']=='signed'])==2
    assert [r for r in tx if r[0]==y and r[2]==p and d<=r[1]<=end]==[a,b]

    def step(row):
        _,day,_,_,origin,t,price,_,_ = row
        free = origin=='free'
        own = [e for e in before if e.get('club')==t and e['day']<=day]
        def find(tag):
            return [r for r in own if r['event']==tag]
        signed = one(e for e in find('signed') if e['day']==day)
        kind = 'free-proposal' if free else 'international-offer' if t.startswith('ext') else 'transfer-proposal'
        offer = one(e for e in find(kind) if (free or e.get('prior',e.get('from'))==origin)
                    and e.get('fee',0)==price and e.get('due',e['day'])==day)
        date = offer['day']
        note = None
        if kind=='international-offer':
            res = one(e for e in before if e['event']=='cross-resolution' and e['day']==day and e.get('flow'))
            bid = one(o for o,v in zip(res['offers'],res['valid44'],strict=True)
                      if v['valid'] and o['to']==t and o['from']==origin and o['authorized'])
            assert [bid[k] for k in ('fee','weekly','role','sign','years')]==[price,signed['weekly'],signed['role'],signed['signing'],signed['years']]
            term = one(e for e in find('international-terms') if e['day']==date and e['accepted'] and e['weekly']==offer['weekly'])
            assert term['willing'] and signed['weekly']>=term['minimum']
            level,know,route = term['estimate'],None,'internationaal'
        else:
            assert all(signed[k]==offer[k] for k in ['years','signing','role'])
            if offer['held']:
                valid = [o for r in before if r['day']==day and r['event']=='live-choices44' and r.get('club')==t
                         for o in r['bids'] if o['owner']==origin and o['club']==t and o['valid']]
                assert valid and all(o['fee']==price for o in valid)
            else:
                assert date==day and signed['weekly']==offer['weekly']
            route = 'herbeoordeeld' if offer['held'] else 'direct'
            if free and any(r['day']==0 and r['live'] for r in find('international-expiry')):
                prior = [r for r in previous if r.get('club')==t and r.get('expiry') and r.get('from')==signed['prior']]
                sent = one(e for e in prior if e['event']=='international-offer' and not e.get('refused') and
                           e['weekly']==offer['weekly'] and e['sign']==offer['signing'])
                probe = one(e for e in prior if e['event']=='international-search' and e['day']==sent['day'] and
                            e['feasible'] and e['weekly']==sent['weekly'])
                note = [y-1,sent['day']]
                level,know = probe['estimate'],probe['confidence']
            else:
                offer_check = one(e for e in find('negotiation') if e['day']==date and e.get('accepted') and
                                  e.get('weekly')==offer['weekly'] and e.get('guaranteed')==price)
                level,know = offer_check['report'][:2]
        return dict(club=t,naam=names.get(t,t),route=route,aanvraag=note,bod=date,tekent=day,
                    schatting=level,kennis=round(know,2) if know is not None else None,eerste_loon=eur(offer['weekly']),
                    loon=eur(signed['weekly']),tekengeld=eur(signed['signing']),jaren=signed['years'],
                    rol=signed['role'],afkoop=eur(signed['exit45'])),signed,offer

    free,first,_ = step(a)
    bought,last,bid = step(b)
    assert last['prior']==seller and last['previousExit45']==first['exit45']
    assert last['previousTerms49']==first['terms49'] and last['previous']==first['weekly']
    assert first['contract']==0 and first.get('prior')!=seller
    origin = one(r for r in opening['freeRegistration42'] if r['id']==p)
    assert first.get('prior')==(origin.get('previous') or {}).get('club')
    school = (origin.get('school') or [None])[0]
    assert first.get('prior') or school
    money = [r for r in bills if r['name']==name and r['to']==buyer and r['from']==seller]
    part = sum(e['amount'] for e in money if not e.get('conditional'))
    assert part==(fee//2 if bid.get('split') else 0)
    extra = sum(e['amount'] for e in money if e.get('conditional'))
    wage = (weeks(end)-weeks(d))*free['loon']
    remain = (52*bought['jaren']-weeks(end))*bought['loon']
    sales = [r for r in tx if r[0]==y and r[2]==p and r[1]>end]
    future = [[r[1],r[4],r[5],eur(r[6]),r[7]] for r in sales]
    rights = bid.get('sellOn',0)
    assert not (future and rights)
    seen = min(e['day'] for e in before if e.get('club')==buyer and e['event'] in
               ['follow','fee-opening','negotiation','international-terms','international-search','international-offer'])
    others = sorted({e['club'] for e in before if e['event']=='free-proposal' and e['club']!=seller})
    return dict(jaar=y,id=p,naam=name,van=first.get('prior'),opleiding=school,vrij=free,koop=bought,
                andere_vrije_bieders=others,koper_in_beeld=seen,som=eur(fee),termijn=eur(part),
                voorwaardelijk=eur(extra),winstaandeel=rights,loon_tot_vertrek=round(float(wage),2),
                netto=round(float(eur(fee)-free['tekengeld']-wage),2),
                speler=round(float(free['tekengeld']+wage+bought['tekengeld']),2),
                koper=round(float(eur(fee)+bought['tekengeld']+remain),2),later=future)


def result(src):
    tx,pairs = register(src)
    years,stories = [],[]
    for y in range(1,11):
        year = [(a,b) for a,b in pairs if a[0]==y]
        candidates = [a[2] for a,b in year if b[1]-a[1]<=26]
        pre,events = scan(src,y,candidates,True)
        free = [(a,b) for a,b in year if a[1] or (a[2],a[5]) not in pre]
        fast = [(a,b) for a,b in free if b[1]-a[1]<=26]
        years.append([y,len(year),len(free),len(fast)])
        if not fast:
            continue
        candidates = [a[2] for a,b in fast if any(e.get('club')==a[5] and e['event']=='international-expiry'
                      and e.get('live') for e in events[a[2]])]
        previous = scan(src,y-1,candidates,False)[1] if candidates else defaultdict(list)
        def load(tag):
            with gzip.open(src/f'season-{y}-{tag}.json.gz') as f:
                obj=json.load(f)
            assert obj['build']==BUILD and obj['year']==y and obj['seed']==23901
            return obj
        opening = load('opening')
        names = {t:r['name'] for t,r in opening['clubs'].items()}
        lineups = load('lineups')
        assert lineups['missing']==0
        for a,b in fast:
            for g in lineups['games']:
                if a[1]<=g['day']<=b[1]:
                    for t in g['teams']:
                        if t['club']==a[5]:
                            played = [e for e in t['entries'] if e['id']==a[2] and
                                      (e['minutes'] or e['goals49'] or e['bonus49'])]
                            assert not played, (a[2],g['day'],played)
        bills = load('players')['bills']
        stories.extend(story(a,b,tx,events[a[2]],previous[a[2]],names,bills,opening) for a,b in fast)
    return dict(bron=BUILD,per_jaar=years,dossiers=stories)


if __name__=='__main__':
    print(json.dumps(result(Path(argv[1])),indent=2,ensure_ascii=False))
