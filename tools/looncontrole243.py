"""Verifieer twee seizoenen 2.43 zonder tools/loonsporen243.mjs."""
from collections import Counter, defaultdict
from bisect import bisect_right
from decimal import Decimal
from fractions import Fraction
import gzip, json, os, re, pathlib, hashlib, subprocess
source = pathlib.Path(os.environ['HIST'])
game=pathlib.Path(__file__).resolve().parents[1]
def old(path):
    return subprocess.check_output(['git','-C',game,'show','cf67acc:'+path],text=True)
roles=json.loads(re.search('const roles17=(\\[.*?\\]);',old('src/world/deals.js'))[1].replace("'",'"'))
assert 'w.long16?320:172' in old('src/shared/calendar.js')
# Exacte betaalweken in een kort seizoen. Dag i wordt in de oude motor
# naar het dichtstbijzijnde gehele getal afgerond, half naar boven.
stops=[(172*i+26)//52 for i in range(53)]
def elapsed(d):
    assert 0<=d<=172
    n=bisect_right(stops,d)-1
    return Fraction(n) if d==172 else n+Fraction(d-stops[n],stops[n+1]-stops[n])
def euro(value):
    euros=value*1000
    assert euros==int(euros)
    return int(euros)
# Eerste spoor. Alle gebeurtenissen op naam in het echte spelersarchief.
archive=json.loads(subprocess.check_output(['node',game/'tools/loonarchief243.mjs']),parse_float=Decimal)
clubs=archive['clubs']
events=defaultdict(list)
types=Counter()
for pid,y,d,kind,c,pay,note,status,name in archive['event']:
    events[y,d,pid,c].append((kind,pay,note,status,name))
    types[y,kind,c in clubs]+=1
print('Archief',sorted(types.items()))
# Tweede spoor. Geobserveerde voorstellen en getekende arbeidscontracten.
scans=defaultdict(list)
offer=defaultdict(list)
starts={}
counts=Counter()
dig=hashlib.sha256((source/'hervat.v8.gz').read_bytes())
for a in (1,2):
    day=0
    while day<=168:
        block = source/f'periode-{a}-{day}.jsonl.gz'
        dig.update(block.read_bytes())
        with gzip.open(block) as stream:
            for i,line in enumerate(stream):
                if not any(w in line[:38] for w in [b'"sign"',b'"pre"',b'"opening"']):continue
                row=json.loads(line,parse_float=Decimal)
                y,d,k=row[:3]
                if y==3:continue
                if k=='opening':
                    for c,name,country,division,cash,boss,roster in row[5]:
                        for pid,title,age,rating,wage,term,loan,minutes,role in roster:
                            assert (y,pid) not in starts
                            starts[y,pid]=[loan or c,rating,wage,term,role]
                if k=='pre' and row[8]:
                    offer[(y,row[4],row[5])].append([d,row[3],euro(row[6]),euro(row[7])])
                if k=='sign':
                    c,pid=row[3:5]
                    scans[y,d,pid,c].append(row)
                    counts[y,c in clubs,row[5][0]==c]+=1
        assert json.loads(line)[:3]==([a,day+14,'transactions'] if day<168 else [a+1,0,'transactions'])
        day+=14
print('Dagen',dig.hexdigest(),'Getekend naar seizoen, speelbaar en zelfde club',sorted(counts.items()))
# De kandidaattelling komt vanuit de geschiedenis. Koppel pas daarna naar
# een daadwerkelijk getekend contract. Controleer loon, rol en looptijd.
out=defaultdict(list)
for key in sorted(events):
    y,d,p,c=key
    for kind,pay,note,status,name in events[key]:
        if c not in clubs or kind!='Verlenging':continue
        assert len(scans[key])==1,(key,len(scans[key]))
        row=scans[key][0]
        prev,approval,role,years,salary,bonus,terms,_,past,name2,contract=row[5:16]
        assert terms.get('sign28',bonus)==bonus
        assert name==name2 and approval and prev[0]==c and salary==pay and pay>0 and prev[3]>0 and bonus>=0,(key,row,name)
        assert note==f'{roles[role]} · {contract} jr' and contract==years>prev[4],(key,note,row)
        assert abs(Fraction(past)-elapsed(d))<Fraction(1,10**12)
        weeks=52*contract-elapsed(d)
        old=euro(prev[3])
        new=euro(pay)
        fixed=euro(bonus)
        lost=(old-new)*weeks-fixed
        oldterm=52*prev[4]-elapsed(d)
        assert weeks>oldterm>=0
        out[y].append(dict(day=d,id=p,club=c,age=prev[6],name=name,status=status,role=roles[role],before=old,after=new,sign=fixed,
            oldyrs=prev[4],yrs=contract,lower=old>new,lost=lost,netloss=old*oldterm-new*weeks-fixed,
            simpleloss=(old-new)*52*contract-fixed,terms=terms,oldterms=prev[1]))
for key,rows in scans.items():
    y,d,p,c=key
    for r in rows:
        if c in clubs and r[5][0]==c and not any(e[0]=='Verlenging' for e in events[key]):
            assert len(events[key])==1 and events[key][0][0]=='Contract'
            print('Uitgesloten',key,r[14],events[key])
for y,all_ in sorted(out.items()):
    print('SEIZOEN',y)
    print('Bewaarplaats',Counter(r['status'] for r in all_))
    print('Toegekend',Counter((r['oldyrs'],r['yrs']) for r in all_))
    print('Termen',Counter(k for r in all_ if r['lower'] for k,v in r['terms'].items() if v))
    byplayer=defaultdict(list)
    for r in all_:
        byplayer[r['id']].append(r)
    print('Per speler',Counter(len(v) for v in byplayer.values()),'clubwissels',sum(len(set(s['club'] for s in g))>1 for g in byplayer.values()))
    print('Oud-nieuw laatste seizoen',sum(g[-1]['after']<g[0]['before'] for g in byplayer.values()))
    for group in [all_,[g[0] for g in byplayer.values()],[r for g in byplayer.values() for r in g[1:]],*[ [r for r in all_ if r['age'] in ages] for ages in [range(24),range(24,30),range(30,99)]]]:
        print('n,lager,ook lager incl tekengeld,totale waarde lager,vol jaren', len(group), sum(r['lower'] for r in group),
             sum(r['lost']>0 for r in group), sum(r['netloss']>0 for r in group),sum(r['simpleloss']>0 for r in group))
    low=[r for r in all_ if r['lower']]
    print('Jaarbasis',sum(r['before']*52 for r in all_),sum(r['after']*52 for r in all_),'Tekengeld lager',sum(r['sign'] for r in low))
    bonuses=('goal28','appearance','europe28','title28','promotion')
    print('Premies bij lager',sum(any(r['terms'].get(k) for k in bonuses) for r in low))
    first={}
    for r in all_:first.setdefault((r['id'],r['club']),r)
    print('Per paar',len(first),sum(r['lower'] for r in first.values()),sum(r['lost']>0 for r in first.values()))
    print('Zelfde club bij start',sum(bool(starts.get((y,r['id']),[None])[0]==r['club']) for r in all_))
    subset=[r for r in first.values() if starts.get((y,r['id']),[None])[0]==r['club']]
    print('Eerste, zelfde club bij start',len(subset),sum(r['before']*52 for r in subset),sum(r['after']*52 for r in subset))
    if y==2:
        changes=Counter()
        for r in all_:
            pid=r['id']
            if (1,pid) in starts and (2,pid) in starts:
                change=starts[2,pid][1]-starts[1,pid][1]
                category='gelijk' if change==0 else 'gestegen' if change>0 else 'gedaald'
            else:category='onbekend'
            changes[category,'alle']+=1
            if r['lower']:changes[category,'lager']+=1
        print('Sterkte',changes)
    print('Kleinste verschil',min(abs(r['lost']) for r in low),'vervallen weken',sum(bool(r['lost']>0)!=bool(r['simpleloss']>0) for r in low))
    for r in low:
        if (r['lost']>0)!=(r['simpleloss']>0):
            print('Voorbeeld',r)
            break
    used=defaultdict(list)
    for r in all_:
        key=(y,r['id'],r['club'])
        bids=[a for a in offer[key] if a[0]<=r['day'] and a not in used[key]]
        used[key]+=bids
        if bids and r['lower']:
            assert first[r['id'],r['club']]==r
            print('Met bod',r['id'],r['name'],r['club'],r['day'],r['before'],r['after'],r['sign'],r['yrs'],bids)
