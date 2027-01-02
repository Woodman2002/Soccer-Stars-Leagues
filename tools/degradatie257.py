"""Meet echte jaarwisselingen en contracten in de ongewijzigde carrières 257 en 121."""
from collections import Counter, defaultdict
import csv
import gzip
import io
import json
from pathlib import Path
from statistics import mean
import subprocess
import sys

BUILDS = {257:'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f',
          121:'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'}
YEARS = range(1,11)
HERE = Path(__file__).parent
def eur(v):
    return round((v or 0)*1000)

def save(out, name, rows):
    stream = io.StringIO()
    writer = csv.DictWriter(stream, fieldnames=rows[0], lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    text = stream.getvalue().encode()
    if name.endswith('.gz'):
        text = gzip.compress(text, mtime=0)
    (out/name).write_bytes(text)

def ordered(squad):
    return sorted(squad, key=lambda p:(-p['rating'],p['id']))

def own(team):
    return {p['id']:p for p in team['roster'] if not p.get('owner')}

def avg(players, minimum=1):
    if len(players)>=minimum:
        return round(mean(p['rating'] for p in players),2)

def fixed(core):
    return 52*sum(eur(p['weekly']) for p in core)

def event_history(root,y):
    output = subprocess.check_output(['node',HERE/'degradatie257.mjs',root,str(y)])
    return json.loads(output)

def market_events(root, years):
    for year in years:
        with gzip.open(root/f'season-{year}-events.jsonl.gz') as stream:
            for row in stream:
                if b'"event":"signed","club":"c' in row or b'"event":"renewal","club":"c' in row or b'"event":"payment-risk44","club":"c' in row:
                    x = json.loads(row)
                    if len(x['club']) > 4:
                        continue
                    review = x.get('review') or {}
                    details = review.get('variants44') or []
                    yield dict(year=x['year'], day=x['day'], club=x['club'], player=x['player'], kind=x['event'],
                        prior=x.get('prior'), previous=x.get('previous'), weekly=x.get('weekly'), years=x.get('years'),
                        contract=x.get('contract'), signed=x.get('accepted'), signing=x.get('signing'), rating=x.get('rating'),
                        market=x.get('marketValue'), listed=x.get('listed'), request=x.get('request'),
                        reason=sorted({d.get('reason') or d.get('decision') for d in details if d.get('reason') or d.get('decision')}),
                        cash=x.get('cash'), rivals=len(x.get('rivals') or ()), peak=x.get('peak'), extra=x.get('extra'),
                        route=x.get('route'))

def close_check(c, book, prior):
    """Match the actual annual contracts, including the previous sale of a share."""
    s = c.get('sponsor')
    r = c['receipts']
    assert r[8] and r[9]==0 and r[10]==0
    assert book['division']==c['played']
    assert eur(book['rights'])==eur(book['grossRights44'])-eur(book.get('ceded44'))
    assert eur(book.get('prizes'))==eur(book.get('cup'))+eur(book.get('europe'))
    assert eur(book.get('europe'))==sum(eur(book.get(k)) for k in ('entry','result','title'))
    assert eur(book['gate'])==eur(r[6])+eur(r[7])
    assert book['year']==r[0]
    if s:
        assert (s[0],s[3],s[4])==(r[0],r[1],r[2])
    else:
        assert not r[2]
    base = r[2]+r[5] if r[1]=='vast' else r[2]*(.54+.62*r[3]/r[4]) if r[4] else .54*r[2]
    assert int(base*1000+.5)==eur(book.get('sponsor20'))
    media = prior.get('media44') or {}
    pct = media['pct'] if media.get('status')=='signed' else 0
    if pct:
        assert media['year']==book['year']-1
        actual = book['media44']
        assert actual['status']=='settled' and actual['year']==media['year']
        assert actual['pct']==pct and eur(actual['proceeds'])==eur(book['ceded44'])
    assert (eur(book['grossRights44'])*pct+50)//100==eur(book.get('ceded44'))
    return pct

def field(root,version,out):
    def read(y,kind):
        with gzip.open(root/f'season-{y}-{kind}.json.gz') as stream:
            item = json.load(stream)
        assert item['build']==BUILDS[version] and item['seed']==23901
        return item
    records = {y:event_history(root,y) for y in YEARS}
    assert all((d['year'],d['build'])==(n,BUILDS[version]) for n,d in records.items())
    team = {y:x['clubs'] for y,x in records.items()}
    books = {y:{k:v['ledger'] for k,v in read(y,'cash')['clubs'].items()} for y in YEARS}
    opening = {y:read(y,'opening')['clubs'] for y in YEARS}
    day27 = {y:read(y,'after-window')['clubs'] for y in YEARS}
    final = {y:read(y,'last-match')['clubs'] for y in YEARS}
    assert all(len(year)==272 for year in day27.values())
    def ledger(y,k):
        return books.get(y,{}).get(k,{})
    def history(year,club,i):
        return [e for e in records[year]['changes'].get(i,[]) if e[3]==club]
    def same(y,k,step):
        pos = team[y][k]
        return pos['played']+step==pos.get('sport')==pos.get('next')==team[y+1][k].get('played')
    def live(y,k):
        return all(team[a][k].get('admitted') and team[a][k].get('played') is not None
                   and not team[a][k].get('licence')=='bankrupt' for a in range(y,y+3))
    moves, europe = [], []
    for k in team[1]:
        for y in range(1,9):
            if not live(y,k):
                continue
            for sign,group in ((1,'D'),(-1,'P')):
                if same(y,k,sign) and same(y+1,k,sign):
                    moves.append((group,k,y))
            # The first year did not have a prior European field.
            if y>=2 and not ledger(y,k).get('europe') and ledger(y+1,k).get('europe'):
                europe.append(('E',k,y))
    context = {(n,k) for group,k,y in moves+europe for n in range(y,y+3)}
    cases = {(n,k) for group,k,y in moves for n in range(y,y+3)}
    print('Proef',version,Counter(g for g,k,y in moves+europe),len(cases),'clubjaren',flush=True)
    games, deals, employer, school = defaultdict(list), defaultdict(list), {}, {}
    for year in YEARS:
        for k,t in day27[year].items():
            for p in t['roster']:
                employer[year,p['id']] = p.get('owner') or k
        lineups=read(year,'lineups')
        for f in lineups['games']:
            if f['type'] not in ('league','wait') or f.get('quick'):
                continue
            for t in f['teams']:
                k=t['club']
                if (year,k) in cases and sum(bool(p['start']) for p in t['entries'])==5:
                    games[year,k].append((f['day'],f['id'],t,f))
        archive=read(year,'players')
        for pid,academy,k in archive['graduates']:
            school[year,pid,k]=academy
        for tx in archive['market']:
            if tx[0]==year and tx[1]<=27 and tx[7]=='Huur' and tx[5].startswith('ext'):
                employer.setdefault((year,tx[2]),tx[4])
            if tx[0]==year:
                deals[year,tx[2]].append(tx)
    signed, reviews, risks = {}, defaultdict(list), defaultdict(list)
    watch=context|{(y+3,k) for _,k,y in moves if y+3 in YEARS}
    for x in market_events(root,YEARS):
        key=(x['year'],x['club'],x['player'])
        if key[:2] not in watch:
            continue
        if x['kind']=='signed':
            signed[key+(x['day'],)] = x
        elif x['kind']=='renewal':
            reviews[key].append(x)
        else:
            risks[key].append(x)
    for n,k in sorted(context):
        l=ledger(n,k)
        s=day27[n][k]
        q=team[n][k]
        pct=close_check(q,l,ledger(n-1,k))
        r=q.get('sponsor') or ['','','','',0,0]
        allp=ordered(s['roster'])
        home=ordered(own(s).values())
        m=(l.get('media44') or {})
        assert s['division']==q['played']+1
        assert eur(l['opening'])+eur(l['net'])==eur(l['closing'])
        prev=eur(ledger(n-1,k).get('balance9',{}).get('playerDue'))
        assert prev+eur(l['playerCost11'])==eur(l['payroll'])+eur(l['balance9'].get('playerDue'))
        a=dict(proef=version,id=k,club=s['name'],jaar=n,niveau=s['division'],plaats=q['rank'],
          tv_bruto=eur(l['grossRights44']),oud_percentage=pct,afgestaan=eur(l['ceded44']),
          tv_netto=eur(l['rights']),rechten_voorschot=eur(m.get('advance')) if m.get('status')=='signed' else 0,
          sponsorjaar=r[0],tekendag=r[1],sponsor=r[2],vorm=r[3],grondslag=eur(r[4]),
          betaald_sponsor=eur(l.get('sponsor20')),publiek=q['receipts'][3],plaatsen=q['receipts'][4],
          kaart=eur(l['gate']),kaart_seizoen=eur(q['receipts'][6]),kaart_los=eur(q['receipts'][7]),
          standgeld=eur(l['merit']),beker=eur(l.get('cup')),europa=eur(l['europe']),titel=eur(l.get('title')),
          overgang=eur(l['transition']),locatie=eur(l.get('venue42')),steun=eur(l.get('wageAid42')),
          achterstal_begin=prev,betaalde_lonen=eur(l['payroll']),loonkosten=eur(l.get('playerCost11')),
          achterstallig_spelers=eur(l['balance9'].get('playerDue')),achterstallig_trainer=eur(l['balance9'].get('salaryDue')),
          kas_open=eur(l['opening']),kas_slot=eur(l['closing']),schuld_slot=eur(l['balance9'].get('debt')),
          resultaat=eur(l['balance9']['profit']),inkoop=eur(l.get('signings')),verkoop=eur(l.get('sales')),
          verkoop_bezit=eur(l.get('liquidation')),kapitaal=eur(l.get('ownerCapital21')),investeerder=eur(l.get('investor')),redding=eur(l.get('rescue')),
          termijn_netto=eur(l.get('term20')),projecten=eur(l.get('projects')),gebouwen=eur(l['balance9']['buildings']),
          staf=eur(l.get('staff20')),trainer=s.get('coachLevel'),trainer_betaald=eur(l.get('coachPaid11')),
          capaciteit_open=eur(opening[n][k]['annualCapacity']),lonen_open=eur(opening[n][k]['annualWages']),
          capaciteit_d27=eur(s['annualCapacity']),loon_d27=eur(s['annualWages']),selectie=len(allp),eigen=len(home),huur=len(allp)-len(home),
          vijf=avg(allp[:5],5),bank=avg(allp[5:]),eigen_vijf=avg(home[:5],5),eigen_bank=avg(home[5:]))
        a['vergelijkbare_inkomsten']=sum(a[x] for x in ('tv_netto','betaald_sponsor','kaart','standgeld','beker','europa'))
        out['boek'].append(a)
    for group,k,y in moves:
        key=dict(proef=version,soort=group,id=k,club=day27[y][k]['name'],begin=y)
        core=ordered(own(day27[y][k]).values())[:5]
        founders={p['id'] for p in core}
        original=ordered(own(day27[y][k]).values())
        for n in (y,y+1):
            a=own(final[n][k])
            b=own(opening[n+1][k])
            clauses = {i:(c,w,adjust) for i,c,w,adjust in team[n][k]['clauses']}
            for i in sorted(a.keys()&b.keys()):
                pos,w,adjust = clauses[i]
                assert pos==a[i]['contract']-1==b[i]['contract']
                before,after=eur(a[i]['weekly']),eur(b[i]['weekly'])
                expected=(before*(88 if group=='D' else 112)+50)//100 if adjust else before
                assert expected==after
                out['loon'].append(dict(**key,jaar=n,speler=i,naam=a[i]['name'],kern=int(i in founders),
                    voor=before,beding=int(adjust),erna=after,resterend=pos))
        for p in core:
            i=p['id']
            row=dict(**key,speler=i,naam=p['name'],rating=p['rating'],leeftijd=p['age'],week=eur(p['weekly']),contract=p['contract'])
            after=[e for e in history(y,k,i) if e[1]>27]
            row['bij0']=' / '.join(f'd{e[1]} {eur(e[4])}' for e in after if e[2]=='Verlenging')
            row['optie0']=' / '.join(str(e[1]) for e in after if e[2]=='Optie gelicht')
            for offset in range(1,4):
                n=y+offset
                seen=n in day27
                new=own(day27[n][k]).get(i) if seen else None
                row[f'start{offset}']=int(i in own(opening[n][k])) if seen else None
                row[f'dag27_{offset}']=int(bool(new)) if seen else None
                row[f'week{offset}']=eur(new['weekly']) if new else None
                row[f'werkgever{offset}']=employer.get((n,i))
                txs=[m for m in deals[n-1,i] if m[1]>27]+[m for m in deals[n,i] if m[1]<=27]
                row[f'weg{offset}']=' / '.join(f"S{m[0]} d{m[1]} {m[7]} {m[5]} {eur(m[6])}" for m in txs if m[4]==k) if seen else None
                if not seen:
                    continue
                events=history(n,k,i)
                renewed=[e for e in events if e[2]=='Verlenging']
                options=[e for e in events if e[2]=='Optie gelicht']
                catalogue=reviews[n,k,i]
                if offset==2:
                    row['gesprekken']=len(catalogue)
                    row['instemming']=sum(bool(c.get('signed')) for c in catalogue)
                    row['gemelde_rivalen']=max([c['rivals'] for c in catalogue] or [0])
                    row['varianten_afgewezen']=' / '.join(sorted({s for c in catalogue for s in c['reason'] if s!='possible'}))
                    row['betalingsrisico']=sum(c.get('route')=='renew' for c in risks[n,k,i])
                    row['afloop']=' / '.join(str(e[6]) if len(e)>6 else e[2] for e in events if e[2]=='Contract afgelopen')
                    row['gehonoreerd_week']=' / '.join(f"d{c['day']} {eur(c.get('weekly'))}" for c in catalogue if c.get('signed'))
                    row['aangeboden_bij']=' / '.join(f"d{c['day']} {eur(c.get('cash'))}" for c in catalogue if c.get('signed'))
                for e in renewed:
                    signature=signed[n,k,i,e[1]]
                    assert eur(signature['weekly'])==eur(e[4])
                    out['verlengingen'].append(dict(**key,jaar=n,dag=e[1],speler=i,naam=p['name'],
                        niveau=day27[n][k]['division'],week_oud=eur(signature.get('previous')),
                        week_nieuw=eur(e[4]),afspraak=e[5],tekengeld=eur(signature.get('signing'))))
                row[f'bij{offset}']=' / '.join(f'd{e[1]} {eur(e[4])}' for e in renewed)
                row[f'optie{offset}']=' / '.join(str(e[1]) for e in options)
            out['spelers'].append(row)
        for n in range(y,y+3):
            current=own(day27[n][k])
            retained=founders&current.keys()
            bound=core[-1]['rating']
            tied=[p for p in original if p['rating']==bound]
            sure=[p for p in original if p['rating']>bound]
            count=sum(p['id'] in current for p in sure)
            tie=sum(p['id'] in current for p in tied)
            spots=len(core)-len(sure)
            first=sorted(games[n,k],key=lambda item:(item[0],item[1]))[:3]
            known={p['id'] for p in day27[n][k]['roster']}
            last={p['id'] for p in day27[n-1][k]['roster']} if n>y else known
            new=known-last
            played=defaultdict(list)
            for day,match,t,f in first:
                for p in t['entries']:
                    played[p['id']].append(p)
                opponent=next(r for r in f['teams'] if r['club']!=k)
                side=int(f['teams'][1]['club']==k)
                starters=[p for p in t['entries'] if p['start']]
                out['aftrap'].append(dict(**key,jaar=n,dag=day,duel=match,tegen=opponent['name'],
                 score=f['score'][side],tegen_score=f['score'][1-side],basis=t['starting'],fit=t['fit'],
                 trainer=t['manager'],tegen_basis=opponent['starting'],kern=sum(p['id'] in founders for p in starters),
                 nieuw=sum(p['id'] in new for p in starters) if n>y else None,
                 gehuurd=sum(p.get('owner')!=k for p in starters),basis_ids=' '.join(p['id'] for p in starters)))
            if n>y:
                for p in ordered(day27[n][k]['roster']):
                    i=p['id']
                    if i not in new:
                        continue
                    academy=school.get((n,i,k)) or school.get((n-1,i,k))
                    txs=[m for m in deals[n-1,i] if m[1]>27]+[m for m in deals[n,i] if m[1]<=27]
                    transactions=[m for m in txs if m[5]==k and (m[7]=='Huur')==bool(p.get('owner'))]
                    tx=max(transactions,key=lambda m:(m[0],m[1])) if transactions else None
                    kind='Huur' if p.get('owner') else tx[7] if tx else ('Terug bij werkgever' if employer.get((n-1,i))==k else 'Eigen opleiding' if academy==k else 'Andere opleiding' if academy else 'Geen marktregel')
                    out['aanwas'].append(dict(**key,jaar=n,speler=i,naam=p['name'],rating=p['rating'],leeftijd=p['age'],
                     route=kind,jaar_overstap=tx[0] if tx else None,dag_overstap=tx[1] if tx else None,van=tx[4] if tx else p.get('owner') or academy,bedrag=eur(tx[6]) if tx else None,
                     week=eur(p['weekly']),aandeel=p.get('share',1),week_aandeel=eur(p['weekly']*p.get('share',1)),
                     aftrappen=len(first),basis=sum(bool(r['start']) for r in played[i]),
                     minuten=round(sum(r['minutes'] for r in played[i]),2)))
            out['reeksen'].append(dict(**key,jaar=n,kern=len(core),kernloon=fixed(core),
             nog_eigen=len(retained),minimum=count+max(0,spots-len(tied)+tie),maximum=count+min(tie,spots),
             resterend_loon=fixed([current[i] for i in retained]),aantal_nieuw=len(new),
             aftrappen=len(first),basis=round(mean(t['starting'] for _,_,t,f in first),2) if first else None,
             nieuw_minuten=round(sum(e['minutes'] for i in new for e in played[i]),2) if n>y else None,
             totaal_minuten=round(sum(e['minutes'] for entries in played.values() for e in entries),2)))
    for group,k,y in europe:
        key=dict(proef=version,id=k,club=day27[y][k]['name'],begin=y)
        for n in range(y,y+3):
            bids=[]
            paid=0
            for (season,i),txs in deals.items():
                if season!=n:
                    continue
                for tx in txs:
                    if tx[5]!=k or tx[7]!='Transfer':
                        continue
                    paid+=1
                    q=signed.get((n,k,i,tx[1]))
                    if not q or not q.get('market'):
                        continue
                    ratio=tx[6]/q['market']
                    bids.append((ratio,tx,q))
            if bids:
                ratio,tx,q=max(bids,key=lambda b:b[0])
            out['europa'].append(dict(**key,jaar=n,aankopen=paid,vergelijkbaar=len(bids),boven=sum(i>1 for i,_,_ in bids),
             hoogste=round(ratio,3) if bids else None,dag=tx[1] if bids else None,naam=tx[3] if bids else None,
             bedrag=eur(tx[6]) if bids else None,marktwaarde=eur(q['market']) if bids else None))

def main():
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python zonder -O.')
    if len(sys.argv)!=4:
        raise SystemExit('degradatie257.py REEKS257 REEKS121 UITVOER')
    dest=Path(sys.argv[3])
    dest.mkdir(parents=True,exist_ok=True)
    out=defaultdict(list)
    for version,path in zip(BUILDS,sys.argv[1:3]):
        field(Path(path),version,out)
    for key,rows in out.items():
        rows.sort(key=lambda r:(r['proef'],r.get('soort',''),int(r['id'][1:]),r.get('begin',0),r.get('jaar',0),r.get('dag') or 0,r.get('speler','')))
        save(dest,key+('.csv' if key in ['reeksen','europa'] else '.csv.gz'),rows)
        print(key,len(rows),flush=True)

if __name__=='__main__':
    main()

