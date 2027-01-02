"""Herleid de twee contracten. Optioneel de compacte selectie uit beide archieven opnieuw maken."""
import argparse
from collections import Counter
import csv
from fractions import Fraction
import gzip
import json
from pathlib import Path
import subprocess
from belangstelling49 import BLOCKS, DEST, SRC, decide, digest, records, validate

OUT = DEST.parents[1] / 'duur327/reactie/doorverkoop333.json.gz'
WORKER = 'f3a7e5e333368b78a9cac3d8650b3a750f99d7530821f949a4d63652361eb004'
LOANS = {'Huur', 'Verhuur'}


def read(path):
    with gzip.open(path) as f:
        return json.load(f)


def turns(moves):
    """Eerste volgende vaste wissel door de ontvangende club in datzelfde jaar."""
    prev = {}
    for tx in moves:
        if tx[7] in LOANS:
            continue
        prev_tx = prev.pop(tx[2], None)
        if tx[4] == 'free':
            prev[tx[2]] = tx
        elif prev_tx and tx[0] == prev_tx[0] and tx[4] == prev_tx[5]:
            yield prev_tx, tx


def weeks(day):
    stops = [(172 * i + 26) // 52 for i in range(53)]
    n = max(k for k, d in enumerate(stops) if d <= day)
    return Fraction(52) if n == 52 else n + Fraction(day - stops[n], stops[n + 1] - stops[n])


def contracts(check, slot, moves):
    assert digest(check.read_bytes()) == slot['input']
    # Controle via het spelersverleden, óók bij personen die inmiddels zijn gestopt.
    js = """
import {readFileSync as file} from 'node:fs';
import {zstdDecompressSync as unzip} from 'node:zlib';
import {deserialize} from 'node:v8';
const {w,build}=deserialize(unzip(file(process.argv[1])));
const reg=new Map(),add=p=>reg.set(p.id,p.life20);
for(const t of Object.values(w.teams))t.roster.forEach(add);
w.free.forEach(add);
for(const t of Object.values(w.globe20.nations))(t.depth21||[]).forEach(add);
for(const [id,,,,,,,,,body] of w.globe20.retired)if(body)reg.set(id,JSON.parse(body));
const tx=w.globe20.transfers.slice().reverse(),prev=new Map(),e={};
for(const x of tx){
 if(['Huur','Verhuur'].includes(x[7]))continue;
 const old=prev.get(x[2]); prev.delete(x[2]);
 if(x[4]==='free')prev.set(x[2],x);
 else if(old&&old[0]===x[0]&&old[5]===x[4])
   e[x[2]]={events:reg.get(x[2]).events,years:reg.get(x[2]).years};
}
console.log(JSON.stringify({build,tx,e,names:Object.fromEntries(Object.values(w.teams).map(t=>[t.id,t.name]))}));
"""
    v = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js, str(check)]))
    tx = v['tx']
    assert v['build'] == slot['build'] and len(tx) == 6972 and tx[-len(moves):] == moves
    result = []
    for a, b in turns(tx):
        life = v['e'][a[2]]
        years = life['events']
        pre = [e for e in years if a[1] == 0 and e[2] == 'Voorcontract' and e[0] == a[0]-1 and e[3] == a[5]]
        signed = []
        for r in (a, b):
            (row,) = [e for e in years if e[:2] == r[:2] and e[2:4] == ['Contract', r[5]]]
            signed.append(row)
        loans = [r for r in tx if r[7] in LOANS and r[2] == a[2] and r[0] == a[0] and a[1] <= r[1] <= b[1]]
        result.append(dict(old=a, sale=b, pre=pre, contracts=signed, loans=loans,
                           previous=[r for r in years if r[0]==a[0]-1][-1:],
                           games=[r for r in life['years'] if r[0]==a[0]],
                           names=[v['names'].get(r[5], r[5]) for r in (a,b)]))
    return dict(checkpoint=slot['input'], rows=result)


def selection(path, replay):
    x = json.loads(replay.read_bytes())
    uid = x['start']['id']
    data = []
    for year in (1, 2):
        hashes = {}
        def get(name):
            p = path / (name + '.json.gz')
            hashes[name] = digest(p.read_bytes())
            y = read(p)
            assert y.get('build', y.get('source', {}).get('build')) == x['build'] == WORKER and y['year'] == year
            return y

        players = get(f'season-{year}-players')
        journal = get(f'kas-{year}')
        ac = get(f'season-{year}-cash')['clubs']
        lineups = get(f'season-{year}-lineups')
        assert lineups['missing'] == 0 and min(g['day'] for g in lineups['games']
            if any(t['club'] in ('c232','c29') for t in g['teams'])) >= 27
        fields = ['playerCost11','playerPaid11','signings','sales','fees','bonus','term20','wageAid42']
        books = {c:{k:ac[c]['ledger'].get(k, 0) for k in fields} for c in ('c232','c29')}
        (player,) = [p for p in players['rows'] if p['id'] == uid]
        apps = sorted([g['day'],t['club'],p['minutes'],p['start'],p.get('goals49',0),p.get('bonus49',0)]
                      for g in lineups['games'] for t in g['teams'] for p in t['entries'] if p['id'] == uid)
        market = players['market'][::-1]
        pairs = [list(pair) for pair in turns(market)]
        for a,b in pairs:
            assert not any(r[7] in LOANS and a[2] == r[2] and a[1] <= r[1] <= b[1] for r in market)
        day = 23 if year == 1 else 1
        data.append(dict(source=hashes, player=player, previous=players['teams']['c230']['name'], games=apps,
                         invoices=[e for e in journal['invoices'] if e['bill'].get('name') == player['name']],
                         books=books, turns=pairs,
                         events=[r for r in journal['events'] if r[0] == day and r[1] in books],
                         transfers=[r for r in market if r[4]=='c29' or r[5]=='c232']))
    return dict(replay=x, seasons=data)


def old_cases(item, slot, blocks):
    years = Counter()
    control = {}
    for y in range(3,8):
        own = [r for k, b in blocks if k == y for r in b['tx'] if r[0] == y]
        for a,b in turns(own):
            control[(y,a[2],a[1])] = b
    assert item['checkpoint'] == slot['input'] and len(item['rows']) == 62
    quick, pre = [], []
    for row in item['rows']:
        a,b = row['old'],row['sale']
        assert a[0] == b[0] and a[2] == b[2] and a[5] == b[4] and a[4] == 'free' and a[6] == 0
        assert b[7] not in LOANS and b[1] >= a[1] and len(row['pre']) <= 1
        for r,e in zip((a,b),row['contracts'],strict=True):
            assert e[:4] == [r[0],r[1],'Contract',r[5]]
        if row['pre']:
            e = row['pre'][0]
            assert a[1] == 0 and e[0] == a[0] - 1 and e[2:4] == ['Voorcontract',a[5]]
            if b[1] - a[1] <= 26:
                pre.append(a[3])
            continue
        if a[0] >= 3:
            assert control.pop((a[0],a[2],a[1])) == b
        years[a[0]] += 1
        if b[1] - a[1] <= 26:
            assert not row['loans']
            quick.append(row)
            rates = [round(e[4]*1000) for e in row['contracts']]
            wages = rates[0] * (weeks(b[1]) - weeks(a[1]))
            print(a[0],a[3],a[1],b[1],*row['names'],b[6]*1000,*rates,round(float(wages),2))
    assert not control and years == {1:7,2:7,3:10,4:4,5:4,6:6}
    assert [r['old'][3] for r in quick[:3]] == ['Moussa Mukau','Junior Ngamaleu','Levi Koster']
    assert pre == ['Ayman Shahin','Thomas Smit','Adrián Rodríguez','Rubén Martín']
    early = json.loads((DEST.parent/'kosterafronding49.json').read_bytes())['continuation']
    assert (early['count'],early['fast'],early['through']) == (years[1]+years[2],3,[3,0])
    assert len(quick) == 9 and sum(r['sale'][6] for r in quick[3:]) == 5629
    print('2.43 na vrije handtekening',sum(years.values()),'snel',len(quick),'na voorcontract',pre)
    y5 = [b for y,b in blocks if y==5]
    uid = 'p1787z49-8'
    actions = [e for b in y5 for e in b['events'] if e[2] in ('bod','persoon','getekend') and e[3][0]==uid]
    assert [(d,c,r[9]) for d,c,k,r in actions if k=='persoon' and r[3]] == [
        (4,'c271',90),(4,'c262',77),(5,'c271',90),(6,'c262',85),(7,'c262',85)]
    assert [(d,c,r[2:]) for d,c,k,r in actions if k=='bod'] == [(5,'c271',[None,0,90,0,1,True])]
    assert [(d,c,r[2:]) for d,c,k,r in actions if k=='getekend'] == [(7,'c271',[90,0,1])]
    assert [(d,c,r.index(uid)+1) for b in y5 for d,c,k,r in b['events'] if k=='lijst' and uid in r] == [
        (4,'c271',2),(5,'c271',1),(6,'c262',3)]
    payroll = y5[-1]['byTeam']['c271']['rekening']
    assert payroll['playerCost11'] == payroll['playerPaid11'] == 71.314
    assert payroll['sales'] == sum(r[6] for b in y5 for r in b['tx'] if r[4]=='c271' and r[7]=='Transfer') == 21
    assert payroll['wageAid42'] == 25.374 and y5[-1]['byTeam']['c33']['rekening']['signings'] == 4
    assert 3000 - (weeks(26)-weeks(7))*90 == 2460
    assert 3000 + (52-weeks(26))*79 == 6476
    apps = [(r['old'][3], g[4]) for r in quick[3:] for g in r['games'] if g[1]==r['old'][5]]
    assert apps == [('Milan van den Heuvel',90)]


def new_case(case):
    x = case['replay']
    a,b = case['seasons']
    assert x['build']==WORKER and x['txCount']==302 and [len(s['turns']) for s in (a,b)]==[4,5]
    assert x['fast']==[r for r in a['turns'] if r[1][1]-r[0][1]<=26]
    (first,last), = x['fast']
    assert [first[1],last[1],last[4],last[5],last[6]] == [5,23,'c29','c232',106]
    assert x['start']['previous']['club']=='c230' and a['previous']=='Virton'
    e=x['events']
    offers=[r for r in e if r['k']=='offer']
    assert [(r['d'],r['club'],r['salary'],r['fee']) for r in offers]==[
        (3,'c164',.29,0),(4,'c29',.35,0),(21,'c232',.43,106)]
    assert all(r['willing'] and not r['sellOn'] and not r['previousClause'] for r in offers)
    for o,c in zip(offers,x['checks'],strict=True):
        assert c['club']==o['club'] and c['day']==o['d'] and c['original'] and c['personal']
        assert .001<c['minimum']<=o['salary'] and not c['low']
    prices = [r for r in e if r['k']=='price' and r['seller']=='c29']
    assert sum(r['d']<21 for r in prices)==38
    assert [(r['d'],r['club'],r['fee']) for r in prices if r['d']<=21 and r['ask']<=r['limit']]==[
        (20,'c270',81),(21,'c232',106)]
    mid,final = [r for r in e if r['k']=='sign']
    for r,o in [(mid,offers[1]),(final,offers[2])]:
        assert r['agreed'] and r['minimum']<=r['salary']==o['salary'] and r['years']==3 and r['sign']==1
        assert r['weeks']==weeks(r['d']) and not r['terms']['buyout'] and not r['terms']['extra']
    assert [(r['club'],r['d']) for r in (mid,final)]==[('c29',5),('c232',23)]
    (issued,)=x['issued']
    assert issued['price']==106 and issued['bill']==dict(year=2,day=1,to='c232',**{'from':'c29'},amount=53,name=first[3])
    (invoice,)=b['invoices']
    assert invoice['due'] and invoice['day']==1 and invoice['bill']==issued['bill']
    for s,amount,phase in [(a,53,'spread20'),(b,-53,'day20')]:
        for c,n in [('c232',amount),('c29',-amount)]:
            assert sum(r[1:5]==[c,'term20',n,phase] for r in s['events'])==1
            bk=s['books'][c]
            assert bk['term20']==sum(r[3] for r in s['events'] if r[1]==c and r[2]=='term20')
            assert bk['playerCost11']==bk['playerPaid11'] and not bk['wageAid42']
        assert sum(r[6] for r in s['transfers'] if r[4]=='c29')==s['books']['c29']['sales']
        assert sum(r[6] for r in s['transfers'] if r[5]=='c232')==s['books']['c232']['signings']
        p=s['player']
        assert p['id']==first[2] and p['team']=='c232' and p['wage']==.43
        assert all(g[1]=='c232' for g in s['games'])
        assert sum(g[3] for g in s['games'])==p['starts']
        assert abs(sum(g[2] for g in s['games'])-p['actualClubMinutes'])<.001
    assert [(g[0],g[4],g[5]) for g in a['games'] if g[4]]==[(d,1,.235) for d in (27,51,79,139)]
    assert sum(g[5] for g in a['games']) == -a['books']['c232']['bonus'] == .94
    assert (a['player']['starts'], b['player']['games'], b['player']['request'])==(18,0,'Transfer')
    wages = (weeks(23)-weeks(5))*350
    assert 106000-1000-wages==103075 and wages+2000==3925
    assert 106000+1000+(52-weeks(23))*430+940==127290
    print('Militão · kas na eerste deel',53000-1000-wages,'na tweede deel',106000-1000-wages,
          'Heist incl. doelpunten S1 en tweede termijn',127290)


def windows(replay):
    # De volledige periode tot de eerste competitiedag. Geen uitsluiting op uitkomst.
    totals={}
    for name,data in records():
        cohort=[decide(p,data['clubs'],name)[0] for p in data['players'] if p.get('signed')]
        totals[name]=[(r['tekendag'],bool(r['andere_volgers']),r['snel']) for r in cohort]
    rows = replay['summaries']
    assert len(rows)==len({r['id'] for r in rows})==78
    totals['f3a7e5e3']=[(r['day'],bool(r['followers']),r['immediate']) for r in rows]
    hits={}
    for name,group in totals.items():
        for d in range(27):
            subset=[r for r in group if r[0]<=d]
            if len(subset)==76:
                hits[name,d]=sum(r[1] for r in subset),sum(r[2] for r in subset)
    assert hits=={('e653bd9',12):(74,11),('v243s1',17):(74,10),
                  **{('f3a7e5e3',d):(76,6) for d in range(10,21)}}
    assert [sum(bool(r['others']) for r in rows if r['day']<=d) for d in (17,26)]==[50,51]
    quick=[r for r in rows if r['immediate']]
    assert [sum(bool(r[k]) for r in quick) for k in ('early','active','positive')]==[3,3,2]
    print('76 op de einddag · (andere volger, snel)',hits)
    # Controleer beide historische kolommen. Ontbrekende seizoenen niet aanvullen.
    with (DEST/'tekorten.csv').open(encoding='utf-8-sig') as f:
        shortages=list(csv.DictReader(f,delimiter=';'))
    assert len(shortages)==12 and sum(int(r['positief']) for r in shortages)==25
    assert [sum(int(r[k])==0 for r in shortages) for k in ['gesprek','positief']]==[9,11]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--oud',type=Path,help='Hervatpunt S7 dag 28 van de herhaling 2.43')
    parser.add_argument('--nieuw',type=Path,help='Map met de jaarboeken van f3a7e5e3')
    parser.add_argument('--markt',type=Path,help='JSON uit doorverkoop333.mjs')
    parser.add_argument('--schrijf',action='store_true',help='Uitsnede opnieuw uit alle bronnen opbouwen')
    args=parser.parse_args()
    slot=validate()
    blocks=[(y,read(SRC/f'blok-{y}-{d}.json.gz')) for y,d in BLOCKS]
    moves=[r for _,b in blocks for r in b['tx']]
    assert len(moves)==5140
    if args.schrijf:
        assert args.oud and args.nieuw and args.markt
    assert bool(args.nieuw)==bool(args.markt)
    src={} if args.schrijf else read(OUT)
    if args.oud:
        v=contracts(args.oud,slot,moves)
        if args.schrijf: src['old']=v
        assert v==src['old']
    if args.nieuw:
        v=selection(args.nieuw,args.markt)
        if args.schrijf: src['current']=v
        assert v==src['current']
    old_cases(src['old'],slot,blocks)
    new_case(src['current'])
    windows(src['current']['replay'])
    if args.schrijf:
        blob=json.dumps(src,ensure_ascii=False,separators=(',',':')).encode()
        OUT.write_bytes(gzip.compress(blob,mtime=0))


if __name__=='__main__':
    main()
