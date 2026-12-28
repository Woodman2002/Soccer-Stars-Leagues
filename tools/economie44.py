"""Read-only financial analysis. Inputs are the observer logs, in k€.

Run after dossier43.mjs. Use only its completed annual steps. A new snapshot
can arrive while the current report is being prepared.
"""
import csv
import gzip
import json
import statistics as stats
import sys
from collections import Counter, defaultdict
from pathlib import Path

src=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20')
out=Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.44/data')
out.mkdir(parents=True,exist_ok=True)
def read(file):
    with gzip.open(file,'rt') as f:
        return json.load(f)
def stream(file):
    with gzip.open(file,'rt') as f:
        yield from map(json.loads,f)
def snap(year,point):
    return read(src/f'season-{year}-{point}.json.gz')
def euros(x):
    return round(x*1000) if x is not None else None
def fmt(x):
    if x is None:return '—'
    if isinstance(x,str):return x
    return (f'{x:,.2f}' if isinstance(x,float) else f'{x:,}').translate(str.maketrans(',.','.,'))
def mean(values):
    xs=[x for x in values if x is not None]
    return round(stats.mean(xs),2) if xs else None
def median(values):
    xs=[x for x in values if x is not None]
    return stats.median(xs) if xs else None
def pct(x,y):
    return round(100*x/y,2) if y else None
def write(name,items):
    if not items:return
    with (out/(name+'44.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        keys=list(dict.fromkeys(k for row in items for k in row))
        writer=csv.writer(f,delimiter=';')
        writer.writerow(keys)
        for row in items:
            writer.writerow([str(x).replace('.',',') if isinstance(x,float) else x for x in (row.get(k) for k in keys)])
def table(header,rows):
    result=['| '+header.replace('|',' | ')+' |','|'+'---|'*(header.count('|')+1)]
    for row in rows:
        assert len(row)==header.count('|')+1,(header,row)
        result.append('| '+' | '.join(fmt(x) for x in row)+' |')
    return '\n'.join(result)+'\n'
def level(i):
    return ['D1','D2','D3','D4','W'][i]
def grouping(values,key):
    groups=defaultdict(list)
    for x in values:groups[key(x)].append(x)
    return groups
def add(items,k):
    return sum(x.get(k) or 0 for x in items)
def interval(rows,k,year,who,common,exit_day):
    """Treat the last observed balance as standing up to the next change.
    Cut episodes at a year or legal-entity boundary and flag the open end.
    """
    series={}
    for r in rows:
        if r[1]<exit_day:series[r[1]]=euros(r[k])
    paid_dates={round(172*i/52) for i in range(1,53)}
    due=0;events=[];period=None
    for d in range(exit_day):
        due=series.get(d,due)
        if due:
            if not period:
                period=dict(**common,soort=who,vanaf=d,startbedrag=due,piek=due,loonrondes=0)
            period['piek']=max(period['piek'],due)
            period['loonrondes']+=int(d in paid_dates)
        if period and (not due or d==exit_day-1):
            end=d+int(bool(due))
            period.update(dagen=end-period['vanaf'],eerst_voldaan=d if not due else None,
                          open_bij_grens=due,einde='boedel' if due and exit_day<173 else 'boekgrens' if due else 'voldaan')
            events.append(period);period=None
    return events
def public_figure(m,k):
    return euros(m[k]) if k in m else None

history=read(out/'dossiers.json.gz')
end=len(history)-1
assert 1<=end<=10 and history[-1]['year']==end+1,'Gebruik eerst dossier43.mjs met gesloten seizoenen'
estates={(x['year'],x['id']):x for x in history[-1]['estates']}
opening={y:snap(y,'opening')['clubs'] for y in range(1,end+2)}
active=opening[1]
names={c:t['name'] for c,t in active.items()}
yearly=[];cashrows=[];arrears=[];claims=[];sales=[];cancellations=[];offers=[];assessments=[];trials=[];plans=[];contracts=[];alerts=[];schedules=[];entrants=[]
previous={};first_contract={};first_rate={};aggregate={};market_demand={}
labels=['geen','volgen','waarschuwing','herstelplan','toezicht','uitgavenlimiet','verbod','punten','weigering','degradatie','failliet']
for y in range(1,end+1):
    print('Economische controle S'+str(y),flush=True)
    records=grouping((x for x in stream(src/f'continuity-{y}.jsonl.gz') if x[0]==y),lambda x:x[3])
    logs=grouping((x for x in stream(src/f'herstel-{y}.jsonl.gz') if x['year']==y),lambda x:x['id'])
    completed=snap(y,'cash')
    assert not completed['issues'],completed['issues']
    ledgers=completed['clubs']
    results=read(src/f'duels-{y}.json.gz')['results']
    games=Counter();home=Counter();forfeits=Counter()
    for f in results:
        if f['type']=='intl':continue
        if f.get('forfeit'):
            forfeits.update([f['h'],f['a']]);continue
        games.update([f['h'],f['a']]);home[f['h']]+=1
    current={}
    for c,t in opening[y].items():
        r=records[c]
        assert r[0][2]=='opening' and r[-1][2]=='before-close',(c,y,r[0][2],r[-1][2])
        start=r[0];reg=next(z for z in r if z[2]=='registration')
        obs=logs[c]
        initial=next(z for z in obs if z['event']=='opening')
        entry=next((z for z in obs if z['event']=='entry'),{})
        assert euros(initial['cash'])==euros(t['cash'])
        a=ledgers[c];b=a['ledger'];nextclub=opening[y+1][c]
        entity=estates.get((y,c),{})
        judgement=history[y]['clubs'][c]['prior'].get('licence')
        status='bankrupt' if entity else (judgement or {}).get('action',a.get('status') or 'ok')
        common=dict(S=y,id=c,club=t['name'],land=t['country'],opening=level(t['division']-1))
        if entity:
            creditors=entity['creditors11']
            assert euros(sum(k['amount'] for k in creditors))==euros(entity['claims11'])
            assert euros(sum(k['paid'] for k in creditors))==euros(entity['paid11'])
            assert euros(entity['claims11']-entity['paid11'])==euros(entity['unpaid11'])
            for k in creditors:
                claims.append(dict(**common,dag=entity['day'],soort=k['kind'],tegenpartij=k.get('from') or k.get('name') or k.get('club'),
                    vordering=euros(k['amount']),betaald=euros(k['paid']),open=euros(k['amount']-k['paid'])))
        exit_day=entity.get('day',173)
        if exit_day==172:exit_day=173
        overdue={}
        for i,k in [(5,'spelers'),(6,'trainer')]:
            events=interval(r,i,y,k,common,exit_day)
            arrears+=events
            overdue[k]=sum(e['dagen'] for e in events)
            overdue[k+'_piek']=max((e['piek'] for e in events),default=0)
            overdue[k+'_eerste']=events[0]['vanaf'] if events else None
            overdue[k+'_perioden']=len(events)
        actual=level(reg[28]['division']) if not reg[9] else 'Geen'
        yearplan=initial['years']
        for k in yearplan:
            first=k['first'] or {}
            plans.append(dict(**common,ramingsjaar=k['year'],opening_na_facturen=public_figure(k,'dayOne'),
                loon=euros(k['payroll']),termijnen=euros(k['instalments']),eerste_tekort=first.get('day'),
                tekort=public_figure(first,'cash'),laagste=euros(k['deepest']['cash']),herstel=k.get('recovery'),
                slot=euros(k['cash']),tegenvaller=euros(k['downside'])))
        compiled=entry.get('entry')
        if compiled:
            for case in ('entered','absent'):
                q=compiled[case]
                trials.append(dict(**common,feitelijk=actual,scenario=case,dag=17,kas=euros(entry['cash']),uitkomst=euros(q['closing']),
                    rechten=euros(q['rights']),verhuur=euros(q['venue42']),sponsor=euros(q['sponsor']),recettes=euros(q['gate']),
                    gemeente=public_figure(q,'fieldNet44'),velduren=q.get('fieldHours44'),
                    rechten_bruto=public_figure(q,'grossRights44'),afgestaan=public_figure(q,'ceded44'),
                    exploitatie=euros(q['operating']),onderhoud=euros(q['maintenance']),staf=euros(q['staff']),speler_rest=euros(q['payroll']),
                    diensten=euros(q['relief42']),loonsteun=euros(q['wageAid42']),licentie=euros(q['licence']),
                    eerder_open=euros(entry['players']+entry['coach']),verschil_deelname=euros(compiled['difference'])))
        sale_total=exit_total=0
        for e in obs:
            event=e['event']
            if event=='review':
                report=e['report'];credit=e['credit'];assets=report['recovery43']
                liquid=report.get('liquidity44') or {}
                assessments.append(dict(**common,dag=e['day'],toezicht=e['watch'],kas=euros(e['cash']),
                    loon_open=euros(e['players']+e['coach']),opeisbaar=euros(e['due']),tekort=euros(report['shortfall']),
                    vrij=euros(report['available']),onafgedekt=euros(report['uncovered']),krediet=euros(credit.get('amount',0)),
                    bank=credit.get('reason') or 'beschikbaar',invorderbaar=euros(report['near']),gebouwen=euros(assets['property']),
                    spelers=euros(assets['players']),overdraagbaar=','.join(e.get('expendable',[])),
                    bouwdepot=public_figure(assets,'cancel44'),vrijkomend_gebouw=public_figure(assets,'freed44'),
                    gedwongen_stop=public_figure(report.get('current44') or {},'forced44'),
                    dekking_tussentijds=public_figure(report.get('current44') or {},'total'),
                    gedekt=int(liquid['backed']) if liquid else None,eerste_loondag=liquid.get('day'),
                    vaste_inkomsten=public_figure(liquid,'receipts'),tijdig_inbaar=public_figure(liquid,'claims'),
                    verplichtingen=public_figure(liquid,'obligations'),ruimte_na_loon=public_figure(liquid,'secured'),
                    kredietlijn=public_figure(liquid,'line'),kredietreden=liquid.get('reason'),
                    jaarmarge=public_figure(liquid,'structural'),na_reserveringen=public_figure(liquid,'yearEnd44'),
                    na_voorwaardelijk=public_figure(liquid,'bankEnd44'),overig_vast=public_figure(liquid,'outstanding'),
                    aangeboden=assets.get('listed44'),actieve_belangstelling=assets.get('interest44'),
                    correctie_vraagprijs=public_figure(assets,'discount44'),netto_depot=public_figure(assets,'secured44'),
                    dag_overdracht=assets.get('delivery44') or None,dekking_jaar=euros(assets['total']),
                    tekort_geraamd=euros(report['deficit']),deadline=e.get('deadline')))
            elif event in ('alternative','serviceQuote'):
                p=e.get('terms') or {}
                offers.append(dict(**common,dag=e['day'],keuze=e['kind'],type=event,kas=euros(e['cash']),loon_open=euros(e['players']+e['coach']),
                    voorstel=int(bool(p)),opbrengst=public_figure(p,'sale'),restkas=public_figure(p,'closing'),
                    loon_betaald=public_figure(p,'paid'),verschil_onderhoud=public_figure(p,'saving'),verschil_exploitatie=public_figure(p,'operations'),
                    huur=public_figure(p,'rent'),service_afkoop=public_figure(p,'fee'),herbouw=public_figure(p.get('rebuild') or {},'cost'),
                    herbouw_dagen=(p.get('rebuild') or {}).get('days'),bezwaar=p.get('reason')))
            elif event=='cancel':
                cost,loss,refund=(euros(e[k]) for k in ('cost','loss','refund'))
                assert cost==loss+refund and min(loss,refund)>=0,(y,c,e)
                cancellations.append(dict(**common,dag=e['day'],gebouw=e['kind'],gestort=cost,kosten=loss,
                    terugbetaald=refund,gedwongen=int(e['forced']),jaarafsluiting=int(e['closing'])))
            elif event in ('sale','settled') and e['ok']:
                before=e['before'];site=before['site'];after=e['after'];receipt=e.get('receipt') or {}
                amount=euros(receipt.get('price',0)) if event=='sale' else -euros(site['exit'])
                if event=='sale':sale_total+=amount
                else:exit_total-=amount
                wages=euros(before['players']+before['coach']-e['players']-e['coach'])
                assert abs(euros(before['cash'])+amount-wages-euros(e['cash']))<=1,(e,amount,wages)
                sales.append(dict(**common,dag=e['day'],type=event,gebouw=before['kind'],voor=euros(before['cash']),ontvangst=amount,
                    toezicht_voor=before.get('watch'),toezicht_na=e['watch'],gedwongen=e.get('liquidating'),
                    jaarafsluiting=e.get('closing'),loon_betaald=wages,erna=euros(e['cash']),plaatsen=site['seats'],plaatsen_na=after['seats'],
                    onderhoud=euros(site['maintenance']),onderhoud_na=euros(after['maintenance']),huur_na=euros(after.get('rent',0)),
                    bouwrecht_na=euros(after.get('right',0)),steun=site.get('support'),steun_na=after.get('support'),
                    opnieuw_rood_dag=next((i[1] for i in r if i[1]>e['day'] and i[4]<0),None)))
        actions=Counter()
        last=-1
        for i,row in enumerate(r):
            new=row[8]
            if new and new!=last:
                future=r[i+1:]
                clear=next((v for v in future if v[8]<2 and not (v[4]<0 or v[5] or v[6] or v[14])),None)
                relapse=next((v[1] for v in future if clear and v[1]>clear[1] and v[8]>=2),None)
                alerts.append(dict(**common,dag=row[1],niveau=new,maatregel=labels[new],van=last,kas=euros(row[4]),
                    loon_open=euros(row[5]+row[6]),dag_gedekt=clear[1] if clear else None,terugval=relapse,jaarbesluit=status))
            last=new
            actions[new]+=1
        def v(key):return euros(b.get(key) or 0)
        def total(keys):return sum(v(k) for k in keys.split())
        if initial.get('dayEnd'):
            assert sale_total==v('liquidation'),(y,c,'liquidation',sale_total,v('liquidation'))
            assert exit_total==v('serviceExit44'),(y,c,'serviceExit44',exit_total,v('serviceExit44'))
        # Fixed, league and commercial receipts booked once. Matchday trade
        # and admission advances live in the ordinary aggregate already.
        gate=total('gate merch9 goods9 catering37 event9')
        earnings=total('income merit sponsor20')+gate
        operating=total('operating maintenance payroll')-total('repairs37 licence9 coach21 staff20 bonus clubEvents serviceExit44')
        ordinary=earnings-operating
        exceptional=total('transition prizes')
        market=total('sales term20 depot14')-total('signings fees')
        investment=total('registration9 stadium9')-total('projects coach serviceExit44')
        finance=total('principal20 finance20 takeover20 ownerCapital21 dividend21 investor loan20')-total('fine interest')
        rescue=total('liquidation writeoff22 rescue')
        closing=v('opening')+ordinary+exceptional+market+investment+finance+rescue
        assert abs(v('closing')-closing)<=2,(y,c,v('closing')-closing,b)
        assert not v('other')
        booked=v('playerCost11');paid=v('payroll');opening_due=euros(start[5])
        due=euros(entity.get('unpaidPlayers11',b['balance9'].get('playerDue') or 0))
        pay_gap=booked-paid+opening_due-due
        outlook=b.get('outlook42')
        if outlook:
            assert euros(outlook['actual'])==v('income')-v('wageAid42')+v('merit')+v('prizes')+v('leagueNet41')+v('sponsor20')
            assert euros(outlook['error'])==euros(outlook['actual'])-euros(outlook['income'])
        else:outlook={}
        if G:=reg[22]:
            fee,dates,invoices,limit=G
            if invoices is not None:assert v('relief42')<=euros(invoices) and v('wageAid42')<=euros(limit)
        else:fee=dates=invoices=limit=None
        # Rights follow the rounded combined receipt less rent and wage aid.
        # These are components of net income, not separate cash deposits.
        if 'fieldHours44' in b:
            assert v('fieldGross44')-v('fieldCost44')==v('fieldNet44')
            assert 0<=v('fieldNet44')<=v('venue42')
            assert 0<=b['fieldHours44']<=500
            assert v('income')==total('rights venue42 wageAid42'),(y,c,b)
        if 'grossRights44' in b:
            assert v('grossRights44')==total('rights ceded44'),(y,c,b)
        media=b.get('media44') or {}
        advance=v('investor') if media.get('year')==y else 0
        choice=entity.get('selection44') or {}
        cashrows.append(dict(**common,begin=v('opening'),feitelijke_start=euros(t['cash']),vast=v('income'),rechten=public_figure(b,'rights'),
            rechten_bruto=public_figure(b,'grossRights44'),afgestaan=public_figure(b,'ceded44'),
            voorschot_media=advance,gereserveerd_media=public_figure(b['balance9'],'mediaAdvance44'),
            belegger=media.get('country'),overeenkomst=media.get('year'),status_media=media.get('status'),
            verhuur=public_figure(b,'venue42'),zaalhuur=v('venue42')-v('fieldNet44') if 'venue42' in b else None,
            velduren=b.get('fieldHours44'),gemeente_bruto=public_figure(b,'fieldGross44'),
            veldkosten=public_figure(b,'fieldCost44'),gemeente_netto=public_figure(b,'fieldNet44'),
            diensten=v('relief42'),loonsteun=v('wageAid42'),limiet_licenties=euros(fee),thuisdata=dates,
            facturen_bij_loting=euros(invoices),loonplafond=euros(limit),sponsoring=v('sponsor20'),merit=v('merit'),duels_netto=gate,
            exploitatie=v('operating'),onderhoud=v('maintenance'),trainer=-v('coach21'),staf=-v('staff20'),loon_betaald=paid,
            loon_oud=opening_due,loon_opgebouwd=booked,loon_nog_open=due,loon_verschil=pay_gap,bonus=-v('bonus'),
            overige_kosten=operating-total('operating maintenance payroll')+total('staff20 coach21 bonus'),
            gewoon=ordinary,beker=v('cup'),europa=v('europe'),prijzen=v('prizes'),overgang=v('transition'),
            verkopen=v('sales'),aankopen=v('signings'),contractkosten=v('fees'),termijnen=v('term20'),depot=v('depot14'),
            transfers_netto=market,investeringen=investment,na_sport_en_investering=ordinary+exceptional+market+investment,
            lening_netto=v('principal20'),rente=-v('finance20')+v('interest'),inbreng=total('takeover20 ownerCapital21 dividend21 investor')-advance,
            financiering=finance,afkoop_service=v('serviceExit44'),noodverkopen=v('liquidation'),getraceerd=sale_total,
            afwikkeling=total('writeoff22 rescue'),slot_berekend=closing,slot=v('closing'),verschil=v('closing')-closing,
            na_grens=euros(nextclub['cash']),nog_betalen=euros(b['balance9'].get('due',0)),nog_ontvangen=euros(b['balance9'].get('claim',0))))
        audit=entity.get('review43') or (judgement or {}).get('review43') or {}
        eligible=public_figure(audit,'eligible44')
        usable=public_figure(audit,'supported44' if audit.get('stalled44') else 'players') or 0
        if eligible is None and audit:
            eligible=euros(audit['total']-audit['players'])+usable
        if audit:
            assert eligible==euros(audit['total']-audit['players'])+usable,(y,c,eligible,audit)
            assert not audit.get('market44') or sum(euros(k['extra']) for k in audit['market44'])==euros(audit['supported44'])
        review=[x for x in obs if x['event']=='review']
        shortages=[e for e in review if e['report']['shortfall']>0]
        periods=[x for x in (overdue['spelers_eerste'],overdue['trainer_eerste']) if x is not None]
        lowest=min(r,key=lambda x:x[4]-x[5]-x[6])
        performance=dict(**common,groep=actual,volgend=level(nextclub['division']-1),duels=games[c],thuis=home[c],reglementair=forfeits[c],
            kas=euros(t['cash']),schuld=euros(t.get('debt',0)),vrij=euros(initial['free']),vast=euros(initial['reserved']),
            vaste_groep=level(active[c]['division']-1),omvang=len(t['roster']),getekend=start[11],fit_open=start[10],fit17=reg[10],vast17=reg[11],deelname=int(not reg[9]),
            kas17=euros(reg[4]),verlies_bij_uitval=public_figure(compiled or {},'difference'),kortst=euros(lowest[4]-lowest[5]-lowest[6]),
            laagste_dag=lowest[1],verbod_open=int(start[8]>=6),verbod17=int(reg[8]>=6),verbod=int(max(actions)>=6),
            toezicht=int(max(actions)>=2),zwaarste=max(actions),eerste_signaal=next((x[1] for x in r if x[8]>0),None),
            loon_te_laat=int(bool(periods)),eerste_loon=min(periods,default=None),**overdue,
            resultaat=public_figure(b['balance9'],'profit'),debetrente=v('interest'),hercontrole=len(review),
            gedekt_rood=int(any(e['cash']<0 and (e['report'].get('liquidity44') or {}).get('backed') for e in review)),
            tekort_positief=int(any(e['cash']>0 and (e['report'].get('liquidity44') or {}).get('shortage',0)>0 for e in review)),
            beschikbaar_krediet=sum(bool(e['credit'].get('ok')) for e in shortages),toetsen_tekort=len(shortages),
            opbrengst=earnings,kosten=operating,gewoon=ordinary,gewoon_opbouw=ordinary+paid-booked,transfer=market,
            verkoop=v('sales'),verkoop_nodig=int(v('sales')>0 and v('closing')>=0 and v('closing')-v('sales')<0),
            nood=v('liquidation'),nood_omslag=int(v('liquidation')>0 and v('closing')>=0 and v('closing')-v('liquidation')<0),
            deelnamesteun=v('relief42')+v('wageAid42'),kapitaal=finance,prijs=exceptional,
            velduren=b.get('fieldHours44'),gemeente_netto=public_figure(b,'fieldNet44'),
            voorschot_media=advance,afgestaan=public_figure(b,'ceded44'),
            herstart_kandidaten=choice.get('candidates'),herstart_eerste_loon=public_figure(choice,'initial'),
            herstart_goedkoopst=public_figure(choice,'cheapest'),herstart_keuze=public_figure(choice,'pay'),
            herstart_salarisruimte=public_figure(choice,'room'),herstart_uitvalraming=public_figure(choice,'missing'),
            inkomstenraming=public_figure(outlook,'income'),inkomsten=public_figure(outlook,'actual'),
            afwijking=public_figure(outlook,'error'),europa=v('europe'),beker=v('cup'),
            afwijking_zonder_prijs=euros(outlook['error'])-v('prizes')+euros(outlook.get('euro',0)) if outlook else None,
            scouting=abs(v('missions29')),loon_verschuldigd=booked,loon_betaald=paid,loonverschil=pay_gap,jaarbesluit=status,
            toets=public_figure(audit,'shortfall'),dekking=public_figure(audit,'total'),contractrechten=public_figure(audit,'players'),
            bouwdepot=public_figure(audit,'cancel44'),vrijkomend_gebouw=public_figure(audit,'freed44'),
            gedwongen_stop=public_figure(audit,'forced44'),stagnerend=int(bool(audit.get('stalled44'))),
            dekking_na=public_figure(audit,'finalCoverage44'),toelaatbaar=eligible,bruikbare_rechten=usable if audit else None,
            gesteund_recht=public_figure(audit,'supported44'),
            getoetste_biedingen=', '.join(f"{z['id']} ({z['buyer']}) {euros(z['fee'])} bruto, {euros(z['net'])} netto, {euros(z['extra'])} extra" for z in audit.get('market44',[])),
            aangeboden=audit.get('listed44'),met_belangstelling=audit.get('interest44'),
            vraagprijs_correctie=public_figure(audit,'discount44'),overdracht=public_figure(audit,'secured44'),
            overdracht_dag=audit.get('delivery44') or None,
            rechten_nodig=int(bool(audit and eligible>=euros(audit['shortfall'])>eligible-usable)),
            dagen_achter=audit.get('overdue'),failliet=int(status=='bankrupt'),dag=entity.get('day'),
            boedel=public_figure(entity,'claims11'),voldaan=public_figure(entity,'paid11'),open=public_figure(entity,'unpaid11'),
            nieuw_krediet=public_figure(entity,'loan'),boekslot=v('closing'),volgende_kas=euros(nextclub['cash']),
            volgende_bezetting=len(nextclub['roster']),vervolgloon=euros(nextclub['annualWages']),
            uitwijking=int(not reg[9] and level(t['division']-1)!=actual))
        yearly.append(performance)
        for player in t['roster']:
            pid=player['id'];prev=previous.get(pid);rate=euros(player['weekly']);old=prev['weekloon'] if prev else None
            first_contract.setdefault(pid,y);first_rate.setdefault(pid,rate)
            row=dict(**common,speler=pid,naam=player['name'],leeftijd=player['age'],rating=player['rating'],
                jaren=player['contract'],eigenaar=player.get('owner') or c,weekloon=rate,vorig=old,
                verschil=rate-old if old is not None else None,eerste_zichtbaar=first_contract[pid],eerste_loon=first_rate[pid],
                groep='start' if y==1 else 'dezelfde' if prev and prev['id']==c else 'overstap' if prev else 'instroom',
                selectie=len(t['roster']))
            assert pid not in current,(y,pid)
            current[pid]=row;contracts.append(row)
    previous=current

by={(r['S'],r['id']):r for r in yearly}
years=range(1,end+1)
levels=['D1','D2','D3','D4','W']
countries=sorted({x['land'] for x in yearly})
for x in yearly:
    prior=by.get((x['S']-1,x['id']),{})
    x['verliesreeks']=1+(0 if prior.get('failliet') else prior.get('verliesreeks',0)) if (x['resultaat'] or 0)<0 else 0
    future=[by[y,x['id']] for y in range(x['S']+1,end+1)]
    x['volgende_problemen']=next((z['S'] for z in future if z['toezicht'] or z['loon_te_laat'] or z['failliet']),None)
    x['volgende_rood']=next((z['S'] for z in future if z['kortst']<0 or z['boekslot']<0),None)
    x['volgende_uitspraak']=next((z['S'] for z in future if z['failliet']),None)
    x['volgende_fit17']=future[0]['fit17'] if future else None
    x['volgende_duels']=future[0]['duels'] if future else None
    x['zichtbare_vervolgjaren']=len(future)
    x['volledige_jaren_zonder_terugval']=next((n for n,i in enumerate(future)
      if i['toezicht'] or i['loon_te_laat'] or i['failliet']),len(future))
    x['vervolg_verkoop']=future[0]['verkoop'] if future else None
    x['vervolg_gewoon']=future[0]['gewoon_opbouw'] if future else None
    x['volgende_nieuwe_ban']=future[0]['verbod_open'] if future else None
for s in sales:
    for y in range(s['S']+1,end+1):
        if by[y-1,s['id']]['failliet']: break
        if by[y,s['id']]['kortst']<0:
            s['later_rood']=y;break
    s.setdefault('later_rood',None)
write('clubjaren',yearly);write('aansluiting',cashrows);write('betaalperiodes',arrears);write('schuldeisers',claims)
write('annuleringen',cancellations);write('transacties',sales);write('alternatieven',offers);write('herbeoordelingen',assessments)
write('betaaldagen',plans);write('lonen',contracts);write('toezicht',alerts);write('inschrijfkas',trials)

# Compare all residential levels, actual participants, and panels of the
# same teams on each side of the S5/S6 break. Equal club weights in panels.
def subsets(records,column):
    buckets=defaultdict(list)
    for x in records:
        grade=x[column]
        for land in [x['land'],'Alle']:
            for group in [grade,'Alle']+(['D4 + W'] if grade in ('D4','W') else []):
                buckets[land,group].append(x)
    return buckets
def summarize(rows):
    n=len(rows)
    return dict(jaren=n,clubs=len({x['id'] for x in rows}),duels=add(rows,'duels'),thuis=add(rows,'thuis'),
                geen_duel=sum(not r['duels'] for r in rows),kas_mediaan=median(x['kas'] for x in rows),
                kas_totaal=add(rows,'kas'),schuld=add(rows,'schuld'),ruimte_mediaan=median(x['vrij'] for x in rows),
                te_laat=add(rows,'loon_te_laat'),pct_te_laat=pct(add(rows,'loon_te_laat'),n),
                spelersdagen=add(rows,'spelers'),trainerdagen=add(rows,'trainer'),
                verbod=add(rows,'verbod'),verbod_opening=add(rows,'verbod_open'),failliet=add(rows,'failliet'),
                hersteld=sum(x['jaarbesluit']=='clear' for x in rows),
                verkoopafhankelijk=add(rows,'verkoop_nodig'),noodverkopen=sum(x['nood']>0 for x in rows),
                negatief=sum(x['gewoon_opbouw']<0 for x in rows),gewoon_gemiddeld=mean(x['gewoon'] for x in rows),
                na_loonopbouw=mean(x['gewoon_opbouw'] for x in rows),inkomsten=mean(x['opbrengst'] for x in rows),
                kosten=mean(x['kosten'] for x in rows),inkomsten_per_thuis=round(add(rows,'opbrengst')/add(rows,'thuis'),2) if add(rows,'thuis') else None,
                kosten_per_thuis=round(add(rows,'kosten')/add(rows,'thuis'),2) if add(rows,'thuis') else None,
                prognoseparen=sum(x['afwijking'] is not None for x in rows),prognosefout=mean(x['afwijking'] for x in rows),
                prognosefout_mediaan=median(x['afwijking'] for x in rows),
                fout_na_prijzen=mean(x['afwijking_zonder_prijs'] for x in rows))
summary=[];panels=[]
for field in ('opening','groep','vaste_groep'):
    for played in [False,True]:
        obs=[x for x in yearly if not played or x['duels']]
        for (country,d),bucket in subsets(obs,field).items():
            info=dict(indeling=field,gebied=country,niveau=d,steekproef='gespeeld' if played else 'alle')
            early=[x for x in bucket if x['S']<=5]
            late=[x for x in bucket if x['S']>=6]
            for label,rows in [*grouping(bucket,lambda r:'S'+str(r['S'])).items(),
                               ('S1–5',early),('S6–10',late),('Totaal',bucket)]:
                if rows:summary.append(dict(**info,periode=label,**summarize(rows)))
            if early and late:
                p1=grouping(early,lambda r:r['id']);p2=grouping(late,lambda r:r['id'])
                both=set(p1)&set(p2)
                metrics=dict(**info,gedeeld=len(both),alleen_eerst=len(set(p1)-both),alleen_later=len(set(p2)-both))
                for k in ['loon_te_laat','kas','verbod','schuld','gewoon_opbouw']:
                    a=mean(x[k] for x in early);b=mean(x[k] for x in late)
                    c=mean(stats.mean(x[k] for x in p1[club]) for club in both)
                    z=mean(stats.mean(x[k] for x in p2[club]) for club in both)
                    factor=100 if k in ('loon_te_laat','verbod') else 1
                    if factor==100:
                        a=pct(add(early,k),len(early));b=pct(add(late,k),len(late))
                        if both:
                            c=round(stats.mean(100*stats.mean(x[k] for x in p1[club]) for club in both),2)
                            z=round(stats.mean(100*stats.mean(x[k] for x in p2[club]) for club in both),2)
                    metrics.update({k+'_vroeg':a,k+'_laat':b,k+'_zelfde_eerst':c,k+'_zelfde_later':z,
                                    k+'_resteffect':round((b-a)-(z-c),2) if both else None})
                panels.append(metrics)
write('landen',summary);write('panel',panels)
ranked=[];wages=[];spells=[];closures=[]
cashbal={(x['S'],x['id']):x for x in cashrows}
# Include the final opening without inferring S11 activity or treating
# the balance before reserved wages and invoices as disposable cash.
last_start={}
for e in stream(src/f'herstel-{end+1}.jsonl.gz'):
    if e['event']=='opening' and e['year']==end+1:
        last_start[e['id']]=e
        if len(last_start)==len(active): break
assert last_start.keys()==active.keys()
for year in range(1,end+2):
    rows=sorted(opening[year].items(),key=lambda x:-x[1]['cash'])
    for rank,(c,t) in enumerate(rows,1):
        ranked.append(dict(S=year,id=c,club=t['name'],rang=rank,land=t['country'],opening=level(t['division']-1),
          kas=euros(t['cash']),schuld=euros(t['debt']),achterstand=euros(t['arrears']),loon=euros(t['annualWages']),
          capaciteit=euros(t['annualCapacity']),kas_na_reservering=by[year,c]['vrij'] if year<=end else euros(last_start[c]['free']),
          groei=euros(t['cash']-active[c]['cash']),omvang=len(t['roster'])))
for c in active:
    streak=[]
    for y in range(1,end+2):
        x=by.get((y,c))
        if streak and (not x or x['groep']!=streak[-1]['groep'] or streak[-1]['failliet']):
            spells.append(dict(id=c,club=names[c],land=active[c]['country'],niveau=streak[0]['groep'],vanaf=streak[0]['S'],
                tot=streak[-1]['S'],jaren=len(streak),negatief=sum(r['gewoon_opbouw']<0 for r in streak),
                gewoon=add(streak,'gewoon_opbouw'),kas_start=streak[0]['kas'],kas_slot=streak[-1]['boekslot'],
                op_tijd=sum(not r['loon_te_laat'] for r in streak),transfer=add(streak,'transfer'),
                prijzen=add(streak,'prijs'),nood=add(streak,'nood'),einde=streak[-1]['jaarbesluit']))
            streak=[]
        if x:streak.append(x)
for (year,grade),rows in grouping(contracts,lambda q:(q['S'],q['opening'])).items():
    for g,group in grouping(rows,lambda q:(q['groep'],q['eerste_zichtbaar'],q['selectie'])).items():
        wages.append(dict(S=year,niveau=grade,cohort=g[0],eerste_opening=g[1],selectie=g[2],
            spelers=len(group),weekloon=add(group,'weekloon'),gemiddeld=mean(x['weekloon'] for x in group),
            rating=mean(x['rating'] for x in group),verschil_gelijk=add(group,'verschil')))
for row in yearly:
    if row['failliet'] or row['jaarbesluit'] in ('clear','refuse') or not row['duels'] or row['toets'] or row['nood']:
        y=row['S'];c=row['id'];past=[by[z,c] for z in range(1,y+1)]
        last=max([x['S'] for x in past if x['failliet'] and x['S']<y],default=0)
        past=[x for x in past if x['S']>last]
        future=[]
        for z in range(y+1,end+1):
            future.append(by[z,c])
            if future[-1]['failliet']: break
        previous=by.get((y-1,c),{})
        def when(key):
            return next((f"S{x['S']} d{x[key]}" for x in past if x[key] is not None),None)
        closures.append(dict(**row,eerste_signaal_club=when('eerste_signaal'),eerste_loon_club=when('eerste_loon'),
           eerste_gewoon_verlies=next((x['S'] for x in past if x['gewoon_opbouw']<0),None),
           vorig_besluit=previous.get('jaarbesluit'),vorige_kas=previous.get('kas'),vorige_omvang=previous.get('omvang'),
           eerder_verkocht=sum(r['nood'] for r in past[:-1]),na_herstart_jaren=len(future) if row['failliet'] else None,
           eerder_failliet=last or None))
write('kasrang',ranked);write('loongroepen',wages);write('reeksen',spells);write('dossiers',closures)
def rate(r,k):
    return str(add(r,k))+'/'+str(len(r))
def filtered(y):
    return [x for x in yearly if x['S']==y]
def split(r):
    return [x for x in r if x['S']<=5],[x for x in r if x['S']>=6]
def pair(a,b,k):
    return rate(a,k)+' → '+rate(b,k)
def per(r):
    a,b=split(r)
    u,v=split([x for x in r if x['duels']])
    return [pair(a,b,'loon_te_laat'),pair(u,v,'loon_te_laat'),pair(a,b,'verbod'),
            fmt(median(x['kas'] for x in a))+' → '+fmt(median(x['kas'] for x in b))]
def unique(r):
    return len({x['id'] for x in r})
def grade_stats(d):
    r=[x for x in yearly if x['opening']==d]
    m=next((x for x in panels if x['indeling']=='opening' and x['gebied']=='Alle' and x['niveau']==d and x['steekproef']=='alle'),{})
    return [d,*per(r),m.get('gedeeld'),m.get('loon_te_laat_resteffect')]
def south(land):
    r=[x for x in yearly if x['land']==land and x['opening'] in ('D4','W')]
    return [land,len(r),add(r,'loon_te_laat'),add(r,'verbod'),sum(not z['duels'] for z in r),add(r,'failliet'),
            add(r,'spelers'),add(r,'trainer'),add(r,'nood_omslag'),add(r,'verkoop_nodig')]
def cashline(y):
    r=[x for x in ranked if x['S']==y]
    return [y,add(r,'kas'),median(x['kas'] for x in r),pct(add(r[:10],'kas'),add(r,'kas')),sum(x['kas']<0 for x in r),
            r[0]['club'],r[0]['kas'],r[-1]['club'],r[-1]['kas']]
def liquidityline(y):
    items=[x for x in yearly if x['S']==y]
    return [y,sum(x['resultaat'] is not None for x in items),sum(x['verliesreeks']>0 for x in items),
        sum(x['verliesreeks']>=2 for x in items),sum(x['boekslot']<0 for x in items),
        sum(x['hercontrole']>0 for x in items),add(items,'gedekt_rood'),add(items,'tekort_positief')]
def yearline(y):
    r=filtered(y)
    return [y,add(r,'loon_te_laat'),add(r,'toezicht'),add(r,'verbod'),sum(x['jaarbesluit']=='clear' for x in r),
            sum(not x['duels'] for x in r),sum(x['nood']>0 for x in r),add(r,'failliet'),
            add(r,'loon_verschuldigd'),add(r,'loon_betaald')]
def cross(ban,short):
    r=[x for x in yearly if x['verbod_open']==ban and (x['fit17']<5)==short]
    return ['Ja' if ban else 'Nee','< 5' if short else '≥ 5',len(r),sum(not x['duels'] for x in r),add(r,'failliet'),
            sum(not x['verbod17'] for x in r) if ban else '—']
def statusline(k):
    group=[x for x in alerts if x['niveau']==k]
    annual=[x for x in yearly if x['jaarbesluit']==['ok','watch','warning','plan','oversight','limit','ban','points','refuse','drop','bankrupt'][k]]
    return [labels[k],len(group),unique(group),sum(x['dag_gedekt'] is not None for x in group),
            sum(x['terugval'] is not None for x in group),len(annual),unique(annual),
            sum(x['volgende_problemen'] is not None for x in annual)]
def difference(d):
    r=[x for x in yearly if x['opening']==d and x['afwijking'] is not None]
    maximum=max(r,key=lambda x:x['afwijking'])
    odd=sorted(x['afwijking'] for x in r)
    return [d,len(r),mean(odd),median(odd),odd[0],odd[-1],maximum['club']+' S'+str(maximum['S']),
            mean(x['afwijking_zonder_prijs'] for x in r)]
def salaries(year):
    row=[x for x in contracts if x['S']==year]
    hold=[x for x in row if x['vorig'] is not None]
    prior=[x for x in contracts if x['S']==year-1]
    incoming=add(row,'weekloon')-add(hold,'weekloon')
    outgoing=add(prior,'weekloon')-add(hold,'vorig')
    a=add(hold,'verschil')
    assert add(row,'weekloon')==add(prior,'weekloon')+a+incoming-outgoing
    return [year,len(row),mean(x['weekloon'] for x in row),len(hold),a if year>1 else None,
          incoming-outgoing if year>1 else None,add(row,'weekloon')*52,add(filtered(year),'loon_betaald')-add(filtered(year),'loon_verschuldigd')]

refused=[x for x in yearly if x['jaarbesluit']=='refuse']
rec=[x for x in yearly if x['jaarbesluit']=='clear']
failures=[x for x in closures if x['failliet']]
no_games=[x for x in closures if not x['duels']]
fresh=[x for x in yearly if x['nood'] and x['boekslot']>0 and not x['failliet']]
futures=[x for x in plans if x['ramingsjaar']>x['S']]
critical=[x for x in futures if x['slot']>=0 and x['laagste']<0]
pay_diff=[x for x in cashrows if x['loon_verschil']]
based=[x for x in yearly if x['rechten_nodig'] and not x['failliet']]
continuing=[x for x in based if x['S']<end]
example=max((x for x in fresh if x['volgende_rood']),key=lambda z:z['nood'],default=None)
def by_amount(rows,key):
    return [mean(x[key] for x in rows),median(x[key] for x in rows)]
def cost_trial():
    return [[d['club'],d['S'],d['toets'],d['bruikbare_rechten'],d['aangeboden'],d['met_belangstelling'],
      d['vraagprijs_correctie'],d['vervolg_verkoop'],d['volgende_duels'],d['volgende_uitspraak']]
      for d in based]
def details(t):
    return [t['club'],t['S'],t['boekslot'],t['zichtbare_vervolgjaren'],t['volledige_jaren_zonder_terugval'],
      t['volgende_problemen'],t['volgende_rood'],t['volgende_uitspraak']]
# Track the actual seven identifiers through the next openings. For each
# legal entity stop at its own closure. A missing annual review is unknown.
restart_players=[]
def restart_series():
    known={}
    if (out/'contracten.csv').is_file():
        with (out/'contracten.csv').open(encoding='utf-8-sig',newline='') as f:
            for a in csv.DictReader(f,delimiter=';'):
                if a['speler'].startswith('herstart-'):
                    known[int(a['S']),a['id'],a['speler']]=a
    location={(y,p['id']):(club,p) for y,t in opening.items() for club,row in t.items() for p in row['roster']}
    for x in failures:
        birth=x['S']+1
        c=x['id']
        cohort=[p for p in opening[birth][c]['roster'] if p['id'].startswith('herstart-')]
        payroll=sum(euros(p['weekly'])*52 for p in cohort)
        assert len(cohort)==7 and len({p['id'] for p in cohort})==7 and payroll==x['herstart_keuze'],(c,birth,payroll,x['herstart_keuze'])
        assert all(p['contract']==1 and not p.get('owner') for p in cohort)
        for y in range(birth,end+2):
            for first in cohort:
                pid=first['id'];holder,p=location.get((y,pid),(None,{}));annual=known.get((y,c,pid),{})
                owner=p.get('owner') or holder
                restart_players.append(dict(S=y,id=c,club=x['club'],doorstart=birth,speler=pid,naam=first['name'],
                  weekloon_start=euros(first['weekly']),rating_start=first['rating'],openingsclub=names.get(holder),
                  werkgever=names.get(owner),eigen=int(owner==c),weekloon=public_figure(p,'weekly'),jaren=p.get('contract'),
                  eerste_verlengplan=annual.get('vroegste_plan'),laatste_verlengplan=annual.get('laatste_plan'),
                  beoordeeld=annual.get('beoordeeld'),positief=annual.get('plan_positief'),beoordeling=annual.get('toets'),
                  vervolg=annual.get('volgende'),volledig_jaar_gemeten=int(y<=end)))
            if by.get((y,c),{}).get('failliet'):break
if failures:
    restart_series()
    write('herstartspelers',restart_players)
def follow_up(x):
    first=x['S']+1
    text=f"De zeven gekoppelde eenjarige contracten bij de doorstart in S{first} kosten samen € {fmt(x['herstart_keuze'])} per jaar. De raming van de salarisruimte bij de keuze bedroeg € {fmt(x['herstart_salarisruimte'])}. Zonder toelating gaf de begroting een slot van € {fmt(x['herstart_uitvalraming'])}. De vervolgmeting eindigt bij de volgende uitspraak of bij de laatste beschikbare opening."
    tail=[]
    cohort=[r for r in restart_players if r['id']==x['id'] and r['doorstart']==first]
    for y,members in grouping(cohort,lambda r:r['S']).items():
        club=opening[y][x['id']];annual=by.get((y,x['id']),{})
        tail.append([y,len(club['roster']),add(members,'eigen'),annual.get('fit17'),annual.get('duels'),euros(club['cash']),
           euros(club['debt']),annual.get('scouting'),annual.get('loon_verschuldigd'),annual.get('gewoon_opbouw'),annual.get('nood'),annual.get('jaarbesluit')])
    return text+'\n\n'+table('S|Omvang|Zeven nog in eigendom|Fit 17|Duels|Beginkas|Schuld opening|Scouting|Spelersloon|Exploitatie|Noodverkoop|Besluit',tail)
parts=[
 '# Geld, deelname en herstel in '+(Path(__file__).resolve().parents[1]/'VERSION').read_text().strip(),
 f"De meetreeks omvat {len(yearly):,} clubjaren en {unique(yearly)} clubs tot en met S{end}. Alle bedragen zijn euro’s. Opening is de eerste ochtend. Toelating is de registratie na de beslissingen van dag 17. Duels zijn gespeelde clubwedstrijden. Een reglementaire uitslag telt apart. Onder toezicht betekent minimaal een waarschuwing op een meetmoment. Een oordeel bij de jaargrens staat in een aparte kolom. Geld bij een doorstart behoort aan een nieuwe rechtspersoon.",
 '## Elk seizoen afzonderlijk',
 table('S|Loon te laat|Toezicht|Verbod|Hersteld|Geen duel|Vastgoed verkocht|Failliet|Spelersloon opgebouwd|Spelersloon betaald',[yearline(y) for y in years]),
 '## Bond, gemeente en beleggers',
 table('S|Bondsdiensten|Bijdrage loon|Zaalhuur|Velduren|Afgenomen door gemeente|Gebruikskosten|Veld netto|Mediavoorschot|Afgestane rechten',
       [[y]+[add([x for x in cashrows if x['S']==y],key) for key in ('diensten','loonsteun','zaalhuur','velduren','gemeente_bruto','veldkosten','gemeente_netto','voorschot_media','afgestaan')] for y in years]),
 'Aansluiting44.csv splitst de verhuur per clubjaar. De netto afrekening van geleverde velduren en de zaalhuur maken samen deel uit van de vaste inkomsten. De exploitant houdt de gebruikskosten in. De bond deelt bestaande uitgaven. Een mediavoorschot brengt vandaag geld binnen en drukt de eigen opbrengst uit de eerstvolgende verkochte rechten. Het deel van de belegger is al afgetrokken van de bruto rechten. Bij een afgebroken seizoen is het pro rata aandeel van de belegger in hele euro’s afgerond. Het bruto recht sluit precies aan op dit aandeel plus de netto ontvangst van de club. Clubjaren44.csv geeft bij een doorstart de oorspronkelijke, goedkoopste en gekozen loonsom binnen dezelfde lokale proefgroep, de op dat moment ingeschatte ruimte en de uitvalraming voor de nieuwe organisatie.',
 '## Verlies, kas en betaalruimte',
 table('S|Bekend resultaat|Verlies|Tweede of later verliesjaar|Negatieve slotkas|Hercontrole|Gedekt rood bij controle|Positief met betaaltekort bij controle',[liquidityline(y) for y in years]),
 'De telling is per clubjaar. Verlies volgt uit de verandering van het eigen vermogen na correctie voor inbreng en uitkering. Na een doorstart begint een nieuwe reeks. Een onbekend resultaat onderbreekt de reeks. De slotkas komt rechtstreeks uit het geldboek. De laatste drie kolommen betreffen alleen de hercontroles bij bestaande aandacht, een termijn, roodstand of open loon. Een dossier kan in één jaar in beide laatste kolommen komen. De ene kolom vraagt een gedekte minstand, de andere een positief saldo dat met de tijdig inbare ontvangsten bij de eerstvolgende betalingen toch tekortschiet. Dit zijn waarnemingen tijdens de controle, geen telling van alle tijdelijke tekorten of daadwerkelijk opgenomen leningen. Zie herbeoordelingen44.csv voor de afzonderlijke bedragen en kredietredenen.',
 '## Verschil tussen de twee helften',
 table('Opening|Loon te laat|Alleen gespeeld|Verbod|Mediane kas|Clubs in beide helften|Rest in procentpunten',map(grade_stats,levels)),
 'In panel44.csv telt voor de vaste groep iedere club aan beide zijden even zwaar, ook als zij minder jaren op dat niveau uitkwam. Het resteffect is de verandering bij alle clubjaren min die bij dezelfde clubs. Dit omvat zowel wisseling van deelnemers als hun veranderde gewicht. landen44.csv bevat iedere combinatie van periode, land, niveau, openingsgroep of feitelijke indeling en wel of niet gespeeld. Het veld zonder deelname staat apart. Een club die na de eerste ochtend doorschuift kan in twee verschillende groepen staan.',
 '## Onderste twee niveaus bij opening',
 table('Land|Clubjaren|Loon te laat|Verbod|Geen duel|Uitspraak|Dagen spelers|Dagen trainers|Vastgoed veranderde teken kas|Spelersverkoop veranderde teken kas',map(south,countries)),
 'Een omslag meet de invloed van het bedrag op de geboekte eindkas bij verder dezelfde cijfers. Bij spelers omvat die post verkoop en verhuur. De berekening geeft geen vervangende selectie, geen ander onderhoud en geen bewijs dat een club anders zeker failliet ging. Een uitgave kan mede mogelijk zijn geworden door de eerdere verkoop.',
 '## Eerste betaling en herstel',
 table('Openingsverbod|Fit dag 17|Clubjaren|Geen duel|Failliet|Verbod bij inschrijving opgeheven',[cross(i,j) for i in [1,0] for j in [True,False]]),
 f"Er zijn {len(arrears)} aaneengesloten perioden met open loon binnen één boekjaar. Daarvan werden {sum(x['einde']=='voldaan' for x in arrears)} voor de jaargrens aantoonbaar ingelopen. Bij {sum(x['einde']=='voldaan' and x['dagen']<=7 for x in arrears)} gebeurde dat binnen zeven dagen. Bij {sum(x['loonrondes']>=2 for x in arrears)} stonden op minstens twee opeenvolgende betaaldagen bedragen open. Zie betaalperiodes44.csv voor eerste bedrag, piek, duur en eerste waargenomen volledige betaling per club en soort. De duur volgt het saldo na de laatste transacties en wedstrijden van de dag. Een nog open periode wordt bij de boekgrens of boedel afgeknipt. Loon dat dezelfde dag alsnog is betaald geeft geen dag achterstand. De toestand bij een tussentijdse beoordeling staat afzonderlijk in het hersteldossier.",
 f"Van {len(futures)} begrotingen voor latere contractjaren hadden er {len(critical)} een niet-negatieve eindkas maar eerder een tekort. De prognose verdeelt vaste rechten over de 52 betaalweken en plaatst latere termijnen op hun vervaldag. Onzekere ontvangsten staan pas bij afsluiting. De club kan intussen alsnog middelen vinden. Zie betaaldagen44.csv.",
 '## Maatregelen en terugval',
 table('Maatregel|Begin of overgang|Clubs|Gedekt binnen jaar|Terugval dat jaar|Jaarbesluiten|Clubs bij jaargrens|Later opnieuw problemen',[statusline(k) for k in range(1,11)]),
 f"De toestand op dag nul en iedere overgang naar een ander niveau tellen één keer. Doorlopend toezicht kan daardoor over een jaargrens tweemaal meetellen. Gedekt betekent geen open loon, geen roodstand en hoogstens volgen. Een jaarbesluit is een ander meetmoment. Er waren {len(rec)} jaarbesluiten hersteld bij {unique(rec)} clubs. In {sum(x['volgende_problemen'] is not None for x in rec)} gevallen is nadien opnieuw een waarschuwing, loonachterstand of faillissement waargenomen. Voor {sum(x['S']==end for x in rec)} is nog geen volgend seizoen afgesloten. Na {len(fresh)} positieve boeksloten met noodverkoop werd bij {sum(x['volgende_rood'] is not None for x in fresh)} later opnieuw negatieve ruimte gemeten. Einddatum meetreeks en herhaling bij dezelfde club beïnvloeden deze cijfers.",
 '### Hoe lang bleef het herstel zichtbaar?',
 table('Club|Besluit S|Slotkas|Vervolgjaren|Eerst zonder terugval|Opnieuw probleem S|Opnieuw tekort S|Uitspraak S',
       [details(z) for z in rec]) if rec else 'Geen jaarbesluit hersteld gemeten.',
 'De kolom eerst zonder terugval telt de volledige opeenvolgende jaren tot het eerstvolgende probleem. Bij een laatste waarneming aan de reeksgrens eindigt de meettijd daar. Een latere betalingsachterstand kan ook slechts kort duren.',
 (f"Bij {example['club']} in S{example['S']} bedroeg de noodverkoop € {fmt(example['nood'])} en de eindkas € {fmt(example['boekslot'])}. In S{example['volgende_rood']} was de ruimte na open loon op het laagste meetmoment € {fmt(by[example['volgende_rood'],example['id']]['kortst'])}." if example else
  'Een positieve jaarafsluiting na noodverkoop met een later gemeten tekort kwam binnen de gemeten jaren niet voor.'),
 '### Wanneer gaf geschatte spelerswaarde de doorslag?',
 f"Bij {len(based)} jaarbeoordelingen bleef de club overeind met een tekort dat zonder geschatte spelersrechten groter was dan de dekking. Voor {len(continuing)} is een volledig volgend jaar bekend. In {sum((z['vervolg_verkoop'] or 0)<=0 for z in continuing)} daarvan werd dat hele volgende jaar geen verkoop- of verhuuropbrengst geboekt. Een positieve boeking bewijst geen tijdige verkoop van precies de getaxeerde speler. De laatste kolom volgt de club tot de eerstvolgende uitspraak of tot de reeksgrens.",
 f"Bij {add(yearly,'stagnerend')} jaarbeoordelingen liep dezelfde wanbetaling na verplichte degradatie zonder verbetering door. Dan telt uitsluitend aanvullende onderbouwing per verkoopbaar spelersrecht. Bij {sum(bool(z['stagnerend'] and z['gesteund_recht']) for z in yearly)} van die beoordelingen ondersteunde een nog geldig slotbod de taxatie. clubjaren44.csv geeft de totale taxatie, de toegelaten waarde, de betreffende biedingen en de dekking na verplichte verkoop afzonderlijk. Een bod is geen ontvangst.",
 table('Club|S|Tekort|Bruikbare rechten|Aangeboden|Belangstelling|Vraagprijscorrectie|Volgend jaar verkocht of verhuurd|Duels daarna|Uitspraak S',
       cost_trial()) if based else 'Geen zaak met uitsluitend deze afhankelijkheid.',
 '## Spreiding in de clubkassen',
 table('Opening|Totaal|Mediaan|Top 10 in %|Negatief|Hoogste|Bedrag|Laagste|Bedrag',[cashline(y) for y in range(1,end+2)]),
 'Kasrang44.csv volgt de rang, de groei, de schuld en de loonruimte per club. De procentuele noemer bevat ook negatieve kassen. De mediaan ligt tussen rang 136 en 137. Een club met een grote kas kan al veel betalingen hebben toegezegd. Het veld kas na reservering bevat de al bekende contractuele termijnen, verplichtingen uit huur en openstaande lonen, ongeacht of die vandaag ineens opeisbaar zijn.',
 '## Hoe het loon veranderde',
 table('S|Spelers|Weekgemiddelde|Zelfde spelers|Mutatie gelijk per week|In min uit per week|Jaarwaarde opening|Betaald min opgebouwd',[salaries(y) for y in years]),
 'De eerste reeks is de prijs van de contracten bij opening, inclusief de volledige beloning van een gehuurde speler op één plek. De kolom mutatie gelijk telt de verschillen bij dezelfde personen, ook bij een overstap. De volgende kolom is de prijs van de instroom min die van de uitstroom. De twee verklaren samen exact de verandering in het waargenomen weektotaal. lonen44.csv volgt iedere speler met contractduur, leeftijd en selectieomvang. loongroepen44.csv groepeert per niveau, omvang en eerste waarneming. De eerste waarneming is geen bewijs van een eerste loopbaancontract.',
 f"De werkelijke loonkosten tijdens het jaar omvatten ook contractwissels, gedeeltelijke jaren en gedeelde huurlonen. De club boekt salarissen als één collectieve schuld. Het verschil tussen betaald en opgebouwd is de netto daling van dat openstaande bedrag vóór afwikkeling. Er is geen individuele uitbetaalvolgorde af te leiden. Bij {len(pay_diff)} regels is de koppeling beginloon plus opbouw min betaling met de eindschuld niet sluitend. Zie aansluiting44.csv.",
 '## Prognosefout bij dezelfde opbrengsten',
 table('Niveau|Paren|Gemiddeld|Mediaan|Laagste|Hoogste|Grootste meevaller|Zonder aanvullende prijzen',map(difference,levels)),
 'Realisatie is de vaste ontvangst zonder tijdelijke loonbijdrage, plus verdiensten voor de eindstand, netto competitieomzet, sponsoring en prijzengeld. Daarvan gaat dezelfde openingsraming af. De laatste kolom laat zien hoeveel overblijft wanneer werkelijk prijzengeld behalve de bij opening bekende Europese deelname buiten beschouwing blijft. Ook de openingsraming kan al een verwachte premie bevatten. Het is dus een gevoeligheid, geen zuivere schatting van een causale invloed. Bij een vroege uitspraak telt alleen de werkelijk verstreken tijd.',
 '## Geldstromen en besluiten per club',
 f"Alle {len(cashrows)} boeksloten zijn aangesloten met drie stappen. In aansluiting44.csv staan eerst de gewone ontvangsten en betalingen, met de dienstenbijdrage al van de kosten afgetrokken. Daarna volgen prijzen, overgang, transfers, depots en investeringen. Ten slotte rente, financiering, noodverkoop en afwikkeling. De ontvangsten uit verkoop en de afkoop van service in transacties44.csv zijn per clubjaar vergeleken met het jaarboek. De afkoopsom gaat eenmaal van de kas. Terugbetalingen bij een bouwstop verlagen de projectuitgaven. Restverschillen tussen herberekend en geboekt slot zijn maximaal € {max(abs(r['verschil']) for r in cashrows)}. De kas bij de seizoenstart kan al afwijken van de boekopening. Nog te betalen en te ontvangen posten zijn balansgegevens.",
 f"transacties44.csv bevat {len(sales)} geslaagde verkopen of afkopen. alternatieven44.csv bevat ook de afgewezen of niet beschikbare varianten per gebouw. herbeoordelingen44.csv toont krediet, overdraagbaarheid, beperkingen, opeisbare bedragen en termijnen vóór de wekelijkse toets. inschrijfkas44.csv vergelijkt de twee ramingen met dezelfde dan bekende inschrijvingen. reeksen44.csv bevat perioden op hetzelfde niveau. clubjaren44.csv en dossiers44.csv verbinden dit met wedstrijddeelname, nieuwe risico’s en het vervolg.",
 '## Gemiste programma’s en licentieweigeringen',
 table('Seizoen|Club|Opening|Fit 17|Verbod open|Jaarbesluit|Fit volgend jaar|Duels volgend jaar|Volgende uitspraak',
       [[x['S'],x['club'],x['opening'],x['fit17'],x['verbod_open'],x['jaarbesluit'],x['volgende_fit17'],x['volgende_duels'],x['volgende_uitspraak']]
        for x in yearly if not x['duels'] or x['jaarbesluit']=='refuse']) if refused or no_games else 'Er is geen clubjaar zonder duel of met geweigerde hogere licentie.',
 '## Uitspraken',
 table('S|Club|Dag|Eerste signaal|Eerste loon open|Opeisbaar|Dekking|Boedel|Open|Nieuw krediet|Aantal na grens',
       [[x['S'],x['club'],x['dag'],x['eerste_signaal_club'],x['eerste_loon_club'],x['toets'],x['toelaatbaar'],x['boedel'],x['open'],x['nieuw_krediet'],x['volgende_bezetting']]
       for x in failures]) if failures else 'Geen faillissement gemeten in deze reeks.'
]
if failures:
    parts.append('Bij iedere [doorstart](#tabel-herstartspelers44) volgen de zeven spelers na de uitspraak via hun persoonlijke nummer. Een uitgeleende speler blijft bij de eigenaar meetellen. Alleen de geregistreerde contractbesprekingen van de nieuwe rechtspersoon staan in de kolommen over verlenging. Een lege cel geeft geen waarneming. De laatste opening heeft nog geen jaarbesluit.')
if (out/'kopie44.csv').exists():
    with (out/'kopie44.csv').open(encoding='utf-8-sig',newline='') as f:
        variants=list(csv.DictReader(f,delimiter=';'))
    variants=[r for r in variants if int(r['S'])<=end]
    if variants:
        when=grouping(variants,lambda r:r['aanleiding'] if not r['aanleiding'].startswith('afgewezen ') else 'latere afwijzing')
        recap=[]
        for reason,rows in when.items():
            decisions={(r['S'],r['id'],r['feitelijke_dag']) for r in rows}
            exact={(r['S'],r['id'],r['feitelijke_dag']) for r in rows if r['verschil_dagen']=='0'}
            for offer,tries in grouping(rows,lambda r:r['keuze']).items():
                recap.append([reason,len(decisions),len(exact),offer,len(tries),sum(r['uitvoerbaar']=='1' for r in tries),max(int(r['verschil_dagen']) for r in tries)])
        parts.extend(['## Eerder uitvoerbare mogelijkheden op afzonderlijke kopieën',
            'De afzonderlijke [kopieën](#tabel-kopie44) scheiden de gewone lening van de omzetting van een tekort. Het werkadvies is de aanbeveling voor werkkapitaal zonder bod van een belegger. Een aanvraag in de proef gebruikt het advies of het geraamde betalingsgat, naar boven afgerond op hele duizenden. Een bankofferte moet ook op de gekopieerde rekening opgenomen kunnen worden. Het veld gemeten opname vermeldt alleen een boeking uit het werkelijke journaal.',
            'Het betaalpad loopt tot dag 17 of, indien later, de eerstvolgende loonronde. Iedere stap geeft dag, soort, kas na de bekende lasten, op tijd verhaalbare termijnen volgens de banktoets, tijdelijk uitgestelde schikking en resterend saldo. Opening, factuur en loon heten opening, invoice en pay. Een kale minstand zonder betaling telt buiten de piek. Vóór inschrijving staat het gewone tarief in deze raming zolang deelname nog mogelijk is. De bank beoordeelt het onderpand apart. Open biedingen staan afzonderlijk. De kolommen piek voor en piek na tonen het grootste geraamde tekort in dit venster, vóór en na één keuze. Jaarbedragen en onzekere wedstrijdopbrengsten geven geen onmiddellijk saldo.',
            'Alleen de waargenomen dag en eerdere informatie tellen mee. De kopie bevat de volledige wereld van de voorafgaande ochtend. Verschil nul betekent dezelfde speldag, mogelijk vóór een ander besluit dat eerder op die dag kwam. Bij een grotere afstand toetst de kopie een eerdere gelegenheid. Een beschikbaar bestuursvoorstel is geen voltooide handtekening. Een tegenproef legt geen uitslag of latere beslissing vast. De telling momenten is per aanleiding over alle varianten, een club kan meerdere redenen en data hebben.',
            table('Aanleiding|Momenten|Zelfde dag|Keuze|Proeven|Uitvoerbaar|Maximaal dagen eerder',recap)])
        for c in failures:
            rows=[z for z in variants if z['id']==c['id'] and (c['eerder_failliet'] or 0)<int(z['S'])<=c['S']]
            actions=[z for z in rows if z['uitvoerbaar']=='1' and z['keuze']!='inschrijvingsraming']
            def delta(z,a,b):return int(z[a])-int(z[b]) if z.get(a) and z.get(b) else 0
            helpful=[z for z in actions if delta(z,'piek_voor','piek_na')>0 or delta(z,'na_voorstel','geraamd_slot')>0]
            best=max(helpful,key=lambda z:(int(z['S']),int(z['kopie_dag']),delta(z,'piek_voor','piek_na'),delta(z,'na_voorstel','geraamd_slot')),default=None)
            if best:
                path=f"De laatste aangetroffen verbetering van de betaalpiek of het geraamde jaarslot was {best['keuze']} op S{best['S']} d{best['kopie_dag']}. De raming van de piek ging van € {fmt(int(best['piek_voor']))} naar € {fmt(int(best['piek_na']))}. De raming van de slotkas ging van € {fmt(int(best['geraamd_slot']))} naar € {fmt(int(best['na_voorstel']))}."
                if best.get('volgend_begin'):path+=f" Bij de volgende opening bleef volgens die raming na de eerste facturen € {fmt(int(best['volgend_begin']))} over."
                path+=' Een gunstiger bedrag bij één keuze bewijst geen duurzaam herstel of volledige selectie.'
            else:path='In deze varianten is geen uitvoerbare maatregel aangetroffen die het betalingsgat of de geraamde slotkas verbetert.'
            start=by[c['S'],c['id']]
            parts.extend(['### '+c['club']+' in S'+str(c['S']),
                f"Het jaar begon met € {fmt(start['kas'])} en {start['omvang']} spelers. Op d17 waren er {start['fit17']} fit. De club speelde {start['duels']} duels. De gewone exploitatie op basis van opgebouwd loon was € {fmt(start['gewoon_opbouw'])}. De vroegste waargenomen achterstand binnen deze rechtspersoon lag op {c['eerste_loon_club'] or 'geen geregistreerde datum'}. Bij de uitspraak stond € {fmt(c['toets'])} tegenover € {fmt(c['toelaatbaar'])} toegelaten dekking. De uiteindelijke boedel was € {fmt(c['boedel'])}.",
                f"Van {len(rows)} controles in deze rechtspersoon voldeden {len(actions)} varianten buiten de inschrijvingsraming aan hun voorwaarden. "+path,
                follow_up(c)])
if (out/'begroting44.md').exists():parts.append((out/'begroting44.md').read_text())
if end==10 and (out/'na-tien44.md').exists():parts.append((out/'na-tien44.md').read_text())
if (out/'oude-geldzaken44.md').exists():parts.append((out/'oude-geldzaken44.md').read_text())
(out/'economie44.md').write_text('\n\n'.join(parts)+'\n')
print(f"{len(yearly)} clubjaren, {len(sales)} transacties, {len(failures)} uitspraken, {len(pay_diff)} loonverschillen")
