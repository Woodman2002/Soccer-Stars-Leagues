"""Kies zelf de snelle dossiers uit de oorspronkelijke 2.43-herhaling.

Vergelijk de hele keten binnen dat seizoen, ook als na de eerste snelle
doorverkoop een derde club volgt. Euro's, zonder toekomstige premies.
"""
import gzip
import json
from argparse import ArgumentParser
from collections import defaultdict
from hashlib import sha256
from pathlib import Path


def scan(root, end=None):
    key = lambda p: tuple(map(int, p.name.split('.')[0].split('-')[1:]))
    files = sorted(root.glob('periode-*-*.jsonl.gz'), key=key)
    if end:
        files = [p for p in files if key(p)<end]
    if not files:
        raise ValueError('Geen volledig speelblok')
    expected = (1, 0)
    moves, pre, hashes = [], set(), {}
    names = {}
    for path in files:
        assert key(path) == expected, (path, expected)
        digest = sha256()
        with gzip.open(path) as raw:
            for line in raw:
                digest.update(line)
                tag = line.split(b',', 3)[2]
                if tag == b'"transactions"':
                    y, d, _, tx = json.loads(line)
                    moves.extend(tx)
                    expected = y, d
                elif tag == b'"opening"':
                    y, d, _, _, _, clubs, _ = json.loads(line)
                    for cid, name, *_ in clubs:
                        names[y,cid] = name
                elif tag == b'"arrive-pre"':
                    y, d, _, queue = json.loads(line)
                    pre.update((y, p, club) for p, club, _, _, start in queue if start == y-1)
            assert tag == b'"transactions"', path
        hashes[path.name] = digest.hexdigest()
    assert not end or end==expected, 'Gevraagde ochtend ontbreekt'
    assert moves == sorted(moves, key=lambda x:x[:2])
    held, all_trips, fast = {}, 0, {}
    for row in moves:
        y,d,p,name,old,new,fee,kind,_ = row
        if kind in ('Huur', 'Verhuur'):
            continue
        first = held.pop(p, None)
        if old=='free':
            if d!=0 or (y,p,new) not in pre:
                held[p] = row
        elif first and first[0]==y and first[5]==old:
            all_trips += 1
            if d-first[1] <= 26:
                assert (y,p) not in fast
                fast[y,p] = first
    return files, hashes, expected, all_trips, fast, moves, names


def details(files, fast):
    observations = defaultdict(list)
    for path in files:
        year = int(path.name.split('-')[1])
        ids = {p for y,p in fast if y==year}
        if not ids:
            continue
        wanted = tuple(b'"'+p.encode()+b'"' for p in ids)
        with gzip.open(path) as lines:
            for raw in lines:
                if not any(pid in raw for pid in wanted):
                    continue
                y,d,kind,*a = json.loads(raw)
                if kind in ('available', 'choose'):
                    for row in a[2 if kind=='available' else 0]:
                        if row[0] in ids:
                            observations[y,row[0]].append((d,kind,row))
                elif kind in ('sign','ai','price','bid','premium') and a[1] in ids:
                    observations[y,a[1]].append((d,kind,a))
    return observations


def euros(x):
    return round(x*1000, 2)


def chain(first, moves, observations, names):
    y,start,p,name = first[:4]
    records = observations[y,p]
    history = [r for r in moves if r[0]==y and r[2]==p and r[1]>=start]
    assert history[0] == first
    actual = [r for r in history if r[7] not in ('Huur', 'Verhuur')]
    assert len(actual)>=2 and actual[1][1]-start<=26
    prior = next((a[9] for d,k,a in records if k=='available' and d<=start),None)
    known = prior and prior['club']
    club = lambda c:names.get((y,c),c)
    result = dict(jaar=y,id=p,naam=name,vorige_club=club(known),
                  vorige_weekloon=euros(prior['wage']) if prior and prior.get('wage') is not None else None,
                  reden=prior and prior.get('exit42'),vergoeding_vrij=0,stappen=[])
    for i,(_,d,_,_,seller,buyer,fee,kind,_) in enumerate(actual):
        assert (i==0 and seller=='free') or (i>0 and actual[i-1][5]==seller)
        signatures = [a for day,k,a in records if k=='sign' and day==d and a[0]==buyer]
        assert len(signatures)==1,(name,d,len(signatures))
        a = signatures[0]
        old, terms, right, wage = a[2][:4]
        if i:
            assert old == seller
            assert not any(dt>actual[i-1][1] and dt<=d and k=='sign' and v[0]==seller for dt,k,v in records), 'Tussentijdse verlenging apart beoordelen'
        x = a[8] or {}
        bids = [(day,q) for day,k,q in records if k=='bid' and day<=d and (q[2] or 'free')==seller]
        bids = [(day,q) for day,q in bids if not i or day>=actual[i-1][1]]
        mine = [(day,q) for day,q in bids if q[0]==buyer and q[3]==fee]
        assert mine,(name,d,seller,buyer)
        when,q = mine[-1]
        # A player can renegotiate a pending offer when other clubs join.
        # Check the final package at the decision, keep the opening separately.
        finals = {v[1]:v for dt,k,v in records if k=='choose' and dt==d and v[2]==seller}
        final = finals.get(buyer,q)
        assert tuple(final[4:8]) == (a[6],a[7],a[5],a[4]), (name,d,final,a)

        reviews = [(day,r) for day,k,r in records if k=='ai' and day<=when and r[0]==buyer and
                   r[3] and (r[2] or 'free')==seller and r[9]==fee]
        assert reviews,(name,d,buyer)
        day,r = reviews[-1]
        prices = [v for dt,k,v in records if k=='price' and dt==day and v[0]==buyer and v[2]==seller]
        entry = min(dt for dt,k,v in records if k in ('price','ai','bid') and v[0]==buyer and dt<=d)
        due = fee//2 if x.get('split') else 0
        # The old executable settled the previous club's profit share in
        # whole thousands. Do not silently substitute the later euro rule.
        claim = 0
        if right and right['holder']==seller:
            claim = int(.5 + max(0,fee-right['price'])*right['percent']/100)
        sign = a[7]
        exit_price = (terms or {}).get('buyout',0)
        step = dict(club=club(buyer),dag=d,voorstel=when,eerst_gezien=entry,
            alternatief=[dict(dag=dt,club=club(v[0]),som=euros(v[3]),loon_eerst=euros(v[4]),
                              loon=euros(finals.get(v[0],v)[4]),teken=euros(finals.get(v[0],v)[5]),
                              jaren=finals.get(v[0],v)[6],rol=finals.get(v[0],v)[7],in_beraad=v[0] in finals) for dt,v in bids if v[0]!=buyer],
            schatting=r[5],bekend=r[6],vraag=euros(prices[-1][3]) if prices else None,
            toestemming_bod=q[8],toestemming_contract=a[3],looneis=a[6]>=a[13],
            som=euros(fee),eerste_deel=euros(fee-due),termijn=euros(due),
            winstrecht_oude_club=club(right['club']) if right else None,
            afdracht=euros(claim),afkoop_vorige=euros(exit_price),nieuwe_afkoop=euros(x.get('buyout',0)),
            jaren=a[5],rol=a[4],loon_eerst=euros(q[4]),week=euros(a[6]),teken=euros(sign),promotie_verkoper=euros(x.get('extra',0)),
            nieuw_winstpercentage=q[10],minuten_bij_overgang=a[2][8],
            speler_voorwaardelijk={k:euros(x[k]) for k in ('europe28','title28','promotion','appearance','goal28') if x.get(k)},
            loonaanpassing=bool(x.get('adjust')),optie=bool(x.get('extend')),
            vast_bij_gelijk_loon=euros(fee+sign+a[6]*(52*a[12]-a[10])))
        if i:
            prev = result['stappen'][-1]
            assert prev['week']==euros(wage) and prev['nieuwe_afkoop']==euros(exit_price)
            assert not any(t[7] in ('Huur','Verhuur') and prev['dag']<=t[1]<=d for t in history)
            earned = (a[10]-previous_weeks)*wage
            premiums = sum(v[2] for dt,k,v in records if k=='premium' and v[0]==seller and prev['dag']<=dt<=d)
            cost = earned+premiums+prev['teken']/1000
            net = fee-claim-cost-prev['som']/1000
            prev.update(loonkosten=euros(earned),premies=euros(premiums),speler_verdiend=euros(cost),
                        speler_met_volgende_tekenpremie=euros(cost+sign),resultaat_vast=euros(net),
                        saldo_zonder_open_termijnen=euros(net-due+prev['termijn']/1000))
        result['stappen'].append(step)
        previous_weeks = a[10]
    return result


def analyse(root, end=None):
    files, hashes, cutoff, total, fast, moves, names = scan(root, end)
    observations = details(files,fast)
    return dict(volgende_dag=cutoff,alle=total,snel=len(fast),blokken=hashes,
                ketens=[chain(first,moves,observations,names) for first in fast.values()])


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('doel',type=Path)
    args.add_argument('--tot',type=int,nargs=2,metavar=('JAAR','OCHTEND'))
    opt=args.parse_args()
    evidence=analyse(opt.bron,tuple(opt.tot) if opt.tot else None)
    opt.doel.write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')
    print(evidence['volgende_dag'],evidence['snel'],'snelle uit',evidence['alle'])
