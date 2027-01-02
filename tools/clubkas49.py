"""Herleid per juridische club en afgesloten seizoen uit lokale meetbestanden.

Draai eerst clubkas49.mjs met exact dezelfde meetworker. Bedragen in uitvoer
zijn hele euro's, op de afzonderlijke bronpost afgerond. Een ontbrekende
waarneming blijft leeg. Het veld 'overig' sluit de onafhankelijke som nooit.
"""
from pathlib import Path
from collections import Counter,defaultdict
import csv,gzip,json,sys
from itertools import permutations
from decimal import Decimal,ROUND_HALF_UP
from doorverkoop49 import aandeel

src,out=map(Path,sys.argv[1:3])
def read(f):
    with (gzip.open(f,'rt') if f.suffix=='.gz' else f.open()) as g:
        return json.load(g)
def eur(v):
    assert isinstance(v,(int,float))
    return int((Decimal(str(v))*1000).quantize(1,rounding=ROUND_HALF_UP))
def money(v,k):
    return eur(v.get(k,0))
def write(file,rows):
    with (out/file).open('w',encoding='utf-8-sig',newline='') as g:
        if not rows:return
        writer=csv.DictWriter(g,fieldnames=rows[0],delimiter=';')
        writer.writeheader()
        writer.writerows(rows)
def norm(tx):
    return tuple(tx[:3]+tx[4:8])
gains='income merit transition prizes gate sales liquidation clubEvents rescue investor'.split()
costs='payroll operating maintenance interest fine signings fees projects coach'.split()
signed='catering37 repairs37 depot14 event9 licence9 merch9 goods9 registration9 stadium9 writeoff22 coach21 ownerCapital21 dividend21 sponsor20 staff20 finance20 bonus term20 principal20 takeover20 loan20'.split()
rows=[];details=[];changes=[];deviations=[];annual=[];arrivals=[]
for y in range(1,21):
    cash=src/f'season-{y}-cash.json.gz'
    if not cash.exists():break
    snap=read(cash)
    build=snap['build']
    def source(f):
        obj=read(f)
        assert obj['build']==build and obj['year']==y,(f,obj['build'])
        return obj
    def issue(club,kind,count,note=''):
        deviations.append(dict(seizoen=y,club=club,controle=kind,verschil=count,opmerking=note))
    clubs=snap['clubs']
    active=source(src/f'season-{y}-players.json.gz')
    start=source(src/f'season-{y}-opening.json.gz')['clubs']
    games=source(src/f'duels-{y}.json.gz')['results']
    assert len({g['id']for g in games})==len(games),'Dubbele wedstrijdcode'
    meta=read(src/f'season-{y}.json')['matches']
    if len(games)!=meta['games']:issue('','aantal uitslagen',len(games)-meta['games'])
    if Counter(g['type'] for g in games)!=meta['byType']:issue('','wedstrijdtypen',1)
    if Counter('-'.join(map(str,g['sc']))for g in games)!=meta['scores']:issue('','scoreverdeling',1)
    assert set(start)==set(clubs),'Gewijzigde populatie. Controleer doorstart per identiteit.'
    path=out/f'opening-{y}.json'
    if not path.exists():issue('','geen originele openingskopie',1,'Kruiscontrole raming per post en overdracht doorverkoopclausules ontbreken')
    plan=source(path) if path.exists() else {}
    if plan and plan.get('resaleUnit') not in (1,1000):
        raise ValueError(f'Eenheid van de doorverkoop ontbreekt. Herhaal clubkas49.mjs met de oorspronkelijke spelversie voor S{y}.')
    successor=out/f'opening-{y+1}.json'
    following=read(successor) if successor.exists() else {}
    if not following:issue('','volgende openingskopie ontbreekt',1,'Controle op tekengeld en oude beloningen ontbreekt')
    if following:
        assert (following['year'],following['build'],following['seed'])==(y+1,build,snap['seed'])
        assert set(following['clubs'])==set(clubs)
    before=out/f'slotdag-{y}.json'
    last=source(before)['clubs'] if before.exists()else {}
    returns=source(out/f'returns-{y}.json')
    pairs=Counter();expected=Counter();leagues=defaultdict(list)
    admission=src/f'wacht-{y}-18.json.gz'
    field=source(admission)if admission.exists()else {}
    accepted={r['id']:r for r in field['clubs']} if field.get('registered')else {}
    for k,t in start.items():
        opening=accepted.get(k)
        if opening and opening['pending']:continue
        # The opening at day zero can precede a vacancy and promotion.
        level=clubs[k]['ledger']['division']+1
        if opening and opening['d']+1!=level:issue(k,'speelklasse bij inschrijving',opening['d']+1-level)
        leagues[t['country'],level].append(k)
    for (country,d),ids in leagues.items():
        expected.update(permutations(ids,2))
    home=Counter();awards=0
    for g in games:
        kind=g['type'];h,a=g['h'],g['a']
        if kind in ('league','wait'):pairs[h,a]+=1
        # Het proefarchief gebruikt 'forfeit', de livewereld 'forfeit14'.
        r=g.get('forfeit')or g.get('forfeit14')
        if r:
            awards+=1
            assert g['sc']==r['score']and min(r['available'])<5
            assert not g.get('attendance') and not g.get('sales') and not g.get('gate')
        elif h in clubs and kind not in ('friendly','intl'):
            home[h]+=1
    if awards!=meta['forfeits']:issue('','aantal reglementaire uitslagen',awards-meta['forfeits'])
    for pair,n in (expected-pairs).items():issue(pair[0],'ontbrekende ontmoeting',n,pair[1])
    for pair,n in (pairs-expected).items():issue(pair[0],'extra ontmoeting',n,pair[1])
    # Player-level sources also retain transfers beyond the recent market page.
    records=Counter(map(norm,returns['sales']))
    recent=Counter(map(norm,active['market']))
    for tx,n in (recent-records).items():
        issue(tx[2],'overgang ontbreekt in dossier',n,str(tx))
    sales=Counter();signings=Counter();receipts=payments=0
    foreign=Counter((f['day'],f['id'],f['from'],f['to'],eur(f['price']),eur(f['fee']))for f in active['externalFlows42'])
    resales={(a['id'],a['day'],a['seller'],a['buyer'],money(a,'gross')):a for a in returns.get('resales',[])}
    assert len(resales)==len(returns.get('resales',[]))
    for tx,n in records.items():
        year,day,p,old,new,fee,kind=tx
        if n!=1:issue(p,'dubbele transfer',n,str(tx))
        fee=eur(fee)*n
        cut=0;beneficiary=''
        r=plan.get('rights',{}).get(p)
        sale=resales.pop((p,day,old,new,fee),None)
        if sale:
            cut=fee-money(sale,'net')
            beneficiary=sale['prior']
        # A subsequent repurchase by the opening owner has different terms.
        if r and r['holder']==old and r['club']in clubs and kind not in ('Huur','Verhuur') and (not sale or sale['start'][0]<y):
            price=aandeel(fee,eur(r['price']),r['percent'],plan['resaleUnit'])
            if sale and (price!=cut or beneficiary!=r['club']):
                issue(p,'clausule en netto doorverkoop',price-cut,str(sale))
            cut=price;beneficiary=r['club']
        if cut:sales[beneficiary]+=cut
        if old in clubs:sales[old]+=fee-cut
        if new in clubs:signings[new]+=fee
        if old.startswith('ext')or new.startswith('ext'):
            if old!='free':foreign[day,p,old,new,fee,fee*(int(old in clubs)-int(new in clubs))]-=1
            if old in clubs:receipts+=fee
            if new in clubs:payments+=fee
        changes.append(dict(seizoen=y,dag=day,speler=p,soort=kind,verkoper=old,koper=new,bedrag=fee,
            doorverkoop=beneficiary,aandeel=cut,termijncorrectie=0,in_marktlijst=int(tx in recent)))
    for sale in resales.values():issue(sale['id'],'doorverkoop zonder overgang',1,str(sale))
    for tx,n in foreign.items():
        if n:issue(tx[1],'buitenlandse tegenpartij',n,str(tx))
    for e in returns['returns']:
        net=money(e,'net')
        penalty=money(e,'penalty')*(1 if e['side']=='recall' else -1)
        refund=net-penalty
        sales[e['parent']]-=refund;signings[e['borrower']]-=refund
        changes.append(dict(seizoen=y,dag=e['day'],speler=e['id'],soort='Huurafrekening',verkoper=e['parent'],koper=e['borrower'],bedrag=-refund,
            doorverkoop='',aandeel=0,termijncorrectie=penalty,in_marktlijst=''))
    totals=Counter()
    for k,t in clubs.items():
        s=start[k];b=t['ledger']
        if not b:
            issue(k,'geen jaarrekening',1);continue
        if t['name']!=s['name']or b['year']!=y:issue(k,'afwijkende identiteit',1,t['name'])
        eq=b['balance9'];asc=money(eq,'assets');debt=money(eq,'owed')
        opening=money(b,'opening');closing=money(b,'closing')
        assets=max(0,closing)+sum(money(eq,q)for q in ('buildings','claim','depot14'))
        liabilities=max(0,-closing)+sum(money(eq,q)for q in ('due','mediaAdvance44','deferred','debt','salaryDue','playerDue'))
        lines={q:money(b,q)*(-1 if q in costs else 1)for q in gains+costs+signed}
        received=sum(n for n in lines.values()if n>0);paid=sum(-n for n in lines.values()if n<0)
        started=plan.get('appointments',{}).get(k,{})
        paid_now=money(started,'paid')
        old_paid=money(started,'earlier')
        # A first-day signing fee belongs to the new year. Reconcile its
        # contract against the separate cash snapshot before using the flow.
        deal=following.get('appointments',{}).get(k,{})
        fee=money(deal,'paid')
        pending=money(deal,'due')
        arrears_paid=money(deal,'earlier')
        disbursed=money(t['flows'],'coach')-money(t['flows'],'coach21')
        if deal:
            arrivals.append(dict(seizoen=y+1,id=k,club=t['name'],trainer=deal['name'],trainer_id=deal['coach'],
                begin=closing,oud_betaald=arrears_paid,tekengeld=money(deal,'sign'),betaald=fee,openstaand=pending,kas=money(t,'cash')))
        diffs=dict(opening=opening-paid_now-old_paid-money(s,'cash'),kas=opening+received-paid-closing,
            aanstelling=disbursed-fee-arrears_paid,tekengeld=money(deal,'sign')-fee-pending,
            oude_beloning=max(0,arrears_paid-money(eq,'salaryDue')),
            volgende_ochtend=closing-disbursed-money(t,'cash'),eerste_dag=max(0,paid_now+lines['coach']),
            overig=money(b,'other'),volgende=closing-money(t,'opening'),
            bank=money(eq,'cash')-closing,bezit=asc-assets,schuld=debt-liabilities,
            eigen=asc-debt-money(eq,'equity'),resultaat=money(eq,'opening')+money(eq,'profit')+money(eq,'funding')-money(eq,'equity'),
            verkoop=lines['sales']-sales[k],aankoop=-lines['signings']-signings[k])
        for key,diff in diffs.items():
            if diff:issue(k,key,diff,t['name'])
        for key,n in lines.items():
            if n:details.append(dict(seizoen=y,id=k,club=t['name'],post=key,euro=n))
        a=b.get('outlook42')or {}
        forecast=money(a,'income')
        income=lines['income']-money(b,'wageAid42')
        actual=income+lines['merit']+lines['prizes']+lines['sponsor20']+money(b,'leagueNet41')
        if not a:issue(k,'raming ontbreekt',1)
        elif actual!=money(a,'actual') or actual-forecast!=money(a,'error'):issue(k,'raming en realisatie',actual-money(a,'actual'))
        init=plan.get('clubs',{}).get(k)
        delta={key:None for key in ('vroeg','basis','publiek','sponsor','positie','premies')}
        due=money(init,'playerDue')if init else None
        estate=returns.get('estates',{}).get(k,{})
        if init:
            wage_error=due+money(b,'playerCost11')-money(b,'payroll')-money(eq,'playerDue')-money(estate,'players')
            if wage_error:issue(k,'afrekening spelerslonen',wage_error,t['name'])
            earlier=money(init,'forecast')
            base=earlier-sum(money(init,q)for q in ('gates','sponsor','merit','prizes'))
            delta=dict(vroeg=earlier-forecast,basis=income-base,publiek=money(b,'leagueNet41')-money(init,'gates'),
                sponsor=lines['sponsor20']-money(init,'sponsor'),positie=lines['merit']-money(init,'merit'),premies=lines['prizes']-money(init,'prizes'))
            assert sum(delta.values())==actual-forecast
        def game(n):
            return round(n/home[k]) if home[k] and n is not None else 'geen thuisduels' if not home[k] else None
        available=money(init,'available')if init else None
        lastcash=money(last[k],'cash')if k in last else None
        change=closing-lastcash if lastcash is not None else None
        rows.append(dict(seizoen=y,id=k,club=t['name'],land=s['country'],divisie=s['division'],volgend=t['division'],
            thuis=home[k],opening=opening,ontvangsten=received,uitgaven=paid,voor_afrekening=lastcash,afrekening=change,slot=closing,nieuw=money(t,'opening'),
            trainer_dag0=paid_now,volgende_trainer_dag0=fee,volgende_trainer_open=pending,
            aflossing_dag0=old_paid,volgende_aflossing_dag0=arrears_paid,
            schuld_open=money(s,'debt'),schuld_slot=money(eq,'debt'),verplichtingen=liabilities,eigen=money(eq,'equity'),resultaat=money(eq,'profit'),
            krediet=money(init,'credit')if init else None,vrij_na_loon=available,kas_per_thuis=game(opening),schuld_per_thuis=game(money(s,'debt')),
            vrij_per_thuis=game(available),raming=forecast,realisatie=actual,verschil=actual-forecast,**delta,
            spelers_open=len(s['roster']),spelers_slot=last[k]['size']if k in last else None,
            loonraming=money(a,'wages'),loonlast=money(b,'playerCost11'),loonbetaald=money(b,'payroll'),
            speelniveau=b['division']+1,toegelaten=int(not accepted.get(k,{}).get('pending'))if field.get('registered')else None,
            loon_boedel=money(estate,'players'),trainer_boedel=money(estate,'coach'),
            loon_achter_open=due,loon_achter_slot=money(eq,'playerDue'),trainer_achter_slot=money(eq,'salaryDue'),
            scouting=money(b,'missions29'),scouting_voor=money(last[k],'missions')if k in last else None,
            rente=money(b,'interest')-lines['finance20'],termijnen=lines['term20'],depot=lines['depot14'],verschil_kas=diffs['kas'],verschil_verkoop=diffs['verkoop'],verschil_aankoop=diffs['aankoop']))
        totals.update(lines)
    if totals['sales']+totals['signings']!=receipts-payments:
        issue('','saldo buitenlandse transfers',totals['sales']+totals['signings']-receipts+payments)
    annual.append(dict(seizoen=y,worker=build,clubs=len(clubs),duels=len(games),paren=sum(pairs.values()),verwacht=sum(expected.values()),reglementair=awards,
        transfers=sum(records.values()),extra=sum((records-recent).values()),buitenlands=len(foreign),verkocht=receipts,gekocht=payments,netto=receipts-payments,
        boeknetto=totals['sales']+totals['signings'],afwijkingen=len([r for r in deviations if r['seizoen']==y])))
    print(annual[-1])
write('clubkas49.csv',rows)
write('aanstellingen49.csv',arrivals)
write('bronposten49.csv',details)
write('afwijkingen49.csv',deviations)
write('overgangen49.csv',changes)
write('totalen49.csv',annual)
if deviations:
    print('Controleer afwijkingen49.csv',deviations[:3])
    sys.exit(1)
