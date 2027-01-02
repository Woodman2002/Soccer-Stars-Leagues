"""Verdeel kasmutaties, onderscheid speelklasse en vergelijk vaste groepen.

python3 tools/geldverloop49.py SIMULATIEMAP GECONTROLEERDE_BRONNEN UITVOER
Benodigd zijn de bestanden van clubkas49, clubjaar49, economie44, trainerbetaling49, posten44 en in de
submap toezicht die van jaaruitspraken27. Gebruik één voltooide reeks.
De groepen zijn uitsluitend voor rapportage en worden nergens ingelezen
door de spelmotor. Onbekend blijft leeg, alle bedragen zijn hele euro's.
"""
import argparse
import csv
import gzip
import json
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median, mean

def rows(path):
    def typed(v):
        return None if v=='' else int(v) if v.removeprefix('-').isdigit() else v
    with path.open(encoding='utf-8-sig',newline='')as f:
        return [{k:typed(v) for k,v in row.items()}for row in csv.DictReader(f,delimiter=';')]

def write(file,data):
    if not data:return
    with file.open('w',encoding='utf-8-sig',newline='')as f:
        w=csv.DictWriter(f,fieldnames=data[0],delimiter=';',lineterminator='\n')
        w.writeheader();w.writerows(data)

def read(file):
    with (gzip.open(file,'rt')if file.suffix=='.gz'else file.open())as f:return json.load(f)

def money(value):
    return round(1000*value)

def closing_cash(hearing,estate,writeoff,restart):
    # De toezichthouder sluit de oude werkgever vóór afwikkeling af.
    # Het jaarboek van het clubnummer omvat ook de nieuwe kredietopname.
    if estate is None:
        assert writeoff==restart==0
        return hearing
    assert estate>=0 and restart>=0
    assert hearing+writeoff==0,(hearing,writeoff)
    return hearing+writeoff+restart


def band(level):
    if level is None:return 'geen vijf'
    return 'onder 55' if level<55 else '55–<70' if level<70 else '70–<85' if level<85 else '85 en hoger'

def quantile(values,fraction):
    # Linear interpolation on the sorted actual observations, endpoints included.
    v=sorted(values)
    index=(len(v)-1)*fraction;i=int(index)
    return round(v[i]+(v[min(i+1,len(v)-1)]-v[i])*(index-i),2)

def portfolio(records,field):
    v=[s[field]for s in records]
    positive=sum(max(x,0)for x in v)
    top=sum(sorted([max(x,0)for x in v],reverse=True)[:10])
    return dict(som=sum(v),tekorten=sum(x<0 for x in v),negatief=sum(min(0,x)for x in v),
        positief=positive,minimum=min(v),p10=quantile(v,.1),mediaan=median(v),p90=quantile(v,.9),maximum=max(v),
        tien_rijkste=top,aandeel_top10=round(100*top/positive,3)if positive else None,
        aandeel_netto=round(100*top/sum(v),3)if sum(v)>0 else None)

def trainer_cost(paid,appointments,closing,estate,morning_due,new_due,settled=0):
    """Include paid and outstanding signing fees once, across the year boundary."""
    assert 0<=new_due<=morning_due
    old_due=morning_due-new_due+settled
    return paid+appointments+closing+estate-old_due

def read_records(folder,register):
    def csvfile(name):return rows(register/(name+'.csv'))
    def index(name,key='jaar'):
        data=csvfile(name)
        result={(r[key],r['id']):r for r in data}
        assert len(result)==len(data),'Dubbele identiteiten '+name
        return result
    moneybook=index('clubkas49','seizoen')
    clubs=index('clubs49')
    receipts=index('postenboeken44','S')
    audit=index('toezicht/clubjaren')
    periods=index('clubjaren44','S')
    clearing=index('aansluiting44','S')
    assert set(moneybook)==set(clubs)==set(receipts)==set(audit)==set(periods)==set(clearing)
    assert not csvfile('postenverschillen44'), 'Controleer open constateringen uit het journaal.'
    episodes=defaultdict(list)
    for r in csvfile('betaalperiodes44'):episodes[r['S'],r['id']].append(r)
    tranches=defaultdict(Counter)
    for r in csvfile('postenfacturen44'):
        if r['uitstel_min'] is None:continue
        # The sale is recorded at invoice value. Its deferred portion is
        # actual income only at a later payment, not at signature. Advances
        # that cancel in the same year have no effect on the annual amount.
        tranches[r['S'],r['ontvanger']]['uitstel']+=r['bedrag']
        tranches[r['S'],r['betaler']]['uitgesteld']+=r['bedrag']
    for r in csvfile('postenregels44'):
        if r['post']!='term20': continue
        if r['koppeling'] in ('ontvangst','uitdeling','betaling'):
            tranches[r['S'],r['id']][r['koppeling']]+=r['bedrag']
    season=csvfile('totalen49')
    results=csvfile('controle49')
    post=csvfile('postenjaren44')
    assert season and len(season)==len(results)==len(post)
    worker=season[0]['worker']
    population={k for y,k in clubs if y==1}
    journal=defaultdict(Counter)
    for r in csvfile('bronposten49'):
        k=(r['seizoen'],r['id']);name=r['post']
        assert k in moneybook and name not in journal[k]
        journal[k][name]=r['euro']
    transfers=defaultdict(Counter)
    # The transfer archive is at gross price before distribution of resale rights.
    # A returned loan is a negative fee, with any penalty settled separately.
    for r in csvfile('overgangen49'):
        s,b,y,n=r['verkoper'],r['koper'],r['seizoen'],r['bedrag']
        cut,holder=r['aandeel'],r['doorverkoop']
        assert not cut or holder in population
        if r['termijncorrectie']:
            tranches[y,s]['boete']-=r['termijncorrectie']
            tranches[y,b]['boete']+=r['termijncorrectie']
        if s in population:
            transfers[y,s]['eigen_verkoop' if b in population else 'buiten_verkoop']+=n-cut
        if b in population:
            transfers[y,b]['eigen_aankoop' if s in population else 'buiten_aankoop']+=n
        if cut:transfers[y,holder]['eigen_verkoop' if b in population else 'buiten_verkoop']+=cut
    first=None;seed=None;nextcash={};data=[];schedules=[]
    appointments=[]
    for year,(summary,checks,controls)in enumerate(zip(season,results,post),1):
        assert summary['seizoen']==checks['jaar']==controls['S']==year
        assert worker==summary['worker']==checks['versie']
        assert summary['clubs']==controls['sluitend']==checks['clubs']==len(population)
        assert not (summary['afwijkingen']or checks['verschillen']or controls['verschillen']or controls['term_rest'])
        assert {k for a,k in clubs if a==year}==population
        def snapshot(name,y=year):
            d=read(folder/(name+'.json.gz'))
            assert d['build']==worker and d['year']==y and d['seed']==seed
            return d
        account=read(register/f'opening-{year}.json')
        if seed is None:seed=account['seed']
        agreements=read(register/f'trainerbetaling-{year}.json')
        assert agreements['year']==year and (agreements['seed'],agreements['build'])==(seed,worker)
        assert set(agreements['clubs'])==population
        appointments.extend(agreements['records'])
        assert account['build']==worker and account['seed']==seed and account['year']==year
        start=snapshot(f'season-{year}-opening')['clubs']
        if first is None:first=start
        actual=snapshot(f'season-{year}-last-match')['clubs']
        successor=snapshot(f'season-{year+1}-opening',year+1)['clubs']
        assert set(start)==set(actual)==set(successor)==population
        self_owned=Counter()
        for k,r in start.items():
            for p in r['roster']:
                if p['contract']>0:self_owned[p.get('owner')or k]+=1
        admits=snapshot(f'wacht-{year}-18')
        assert admits['registered']
        verdict={r['id']:r for r in admits['clubs']}
        current=[]
        for k in sorted(population):
            c=clubs[year,k];b=moneybook[year,k];a=audit[year,k];d=receipts[year,k];p=journal[year,k]
            init=start[k];measure=first[k];received=account['clubs'][k];x=transfers[year,k]
            assert c['club']==b['club']==a['club']==d['club']==init['name']==measure['name']
            assert c['land']==init['country']==measure['country']
            assert c['opening']==init['division']==a['klasse']
            assert b['speelniveau']==c['klasse']==actual[k]['division']
            assert c['toegelaten']==b['toegelaten']==int(not verdict.get(k,{}).get('pending'))
            assert c['gespeeld']==a['duels'],(k,year,c['gespeeld'],a['duels'])
            assert b['opening']==c['kas_open']==a['kas_begin']
            assert b['slot']==c['kas_slot']==a['jaarboekkas']
            morning=money(init['cash'])
            after=money(successor[k]['cash'])
            fee=b.get('trainer_dag0',0)
            new_fee=b.get('volgende_trainer_dag0',0)
            due=money(account.get('appointments',{}).get(k,{}).get('due',0))
            next_due=b.get('volgende_trainer_open',0)
            settled=b.get('aflossing_dag0',0)
            next_settled=b.get('volgende_aflossing_dag0',0)
            assert morning==money(received['cash'])==b['opening']-fee-settled
            assert after==b['slot']-new_fee-next_settled
            assert -p['coach']>=fee>=0 and new_fee>=0
            assert d['boek']==d['sluitend']==1
            if k in nextcash:assert nextcash[k]==(b['opening'],morning,fee,due,settled)
            nextcash[k]=(b['slot'],after,new_fee,next_due,next_settled)
            assert p['principal20']==d['opname']+d['herstart']-d['afgelost'],(k,year,p['principal20'],d)
            assert x['eigen_verkoop']+x['buiten_verkoop']==p['sales']
            assert x['eigen_aankoop']+x['buiten_aankoop']==-p['signings']
            f=tranches[year,k];e=periods[year,k];h=clearing[year,k];times=episodes[year,k]
            assert b['opening']==h['begin'] and e['kas']==morning==h['feitelijke_start']
            assert e['boekslot']==b['slot']==h['slot']==h['slot_berekend']
            assert e['volgende_kas']==after==h['na_grens']
            assert e['afwijking']==b['verschil'] and e['duels']==c['gespeeld']
            assert e['failliet']==int(c['dag_boedel']!=None)
            assert e['loon_te_laat']==int(bool(times))
            assert e['vrij']==e['kas']-e['vast']-a['loon_opening']
            assert money(init['arrears'])==a['loon_opening']
            closing_due=c['achterstand_slot']+b['trainer_achter_slot']
            assert closing_due+next_due-next_settled==money(successor[k]['arrears'])
            assert p['term20']==f['uitgesteld']-f['uitstel']+f['ontvangst']+f['betaling']+f['boete']+f['uitdeling'],(k,year,p['term20'],f)
            sales=p['sales']-f['uitstel']+f['ontvangst']
            costs=-p['signings']-f['uitgesteld']-f['betaling']
            assert sales-costs+f['boete']+f['uitdeling']==p['sales']+p['signings']+p['term20']
            coach=agreements['clubs'][k]
            assert coach['netto']==p['coach21']
            net_coach=coach['inkomend']-coach['uitgaand']
            trainer=trainer_cost(coach['uitbetaald'],-p['coach'],b['trainer_achter_slot'],
                                 b['trainer_boedel'],money(received['coachDue']),due,settled)
            assert coach['uitbetaald']==-p['coach21']+net_coach
            assert coach['uitbetaald']==coach['salaris']+coach['overige']
            regular_charges=c['last']+trainer+c['exploitatie']+c['onderhoud']+b['rente']-p['staff20']-p['licence9']
            comparable=c['reguliere_baten']-regular_charges
            # Exhaust the recorded cash flows exactly once. Keep the movement of
            # transfer deposits, old claims and forced asset sales separate.
            other_in=sum(p[q] for q in 'income merit transition prizes gate clubEvents catering37 merch9 sponsor20'.split())
            ordinary=-sum(p[q] for q in 'payroll operating maintenance interest fine fees coach repairs37 event9 licence9 goods9 registration9 stadium9 coach21 staff20 finance20 bonus'.split())
            # coach21 contains payments between employers, registered
            # separately below. The service buy-out is recorded as a
            # negative club event. Move that amount to external costs once.
            other_in+=h['afkoop_service']
            ordinary+=net_coach+h['afkoop_service']
            funding=sum(p[q]for q in 'rescue investor ownerCapital21 takeover20 dividend21'.split())
            net_assets=p['liquidation']+p['projects']
            special=p['writeoff22']+p['depot14']+p['loan20']
            change=other_in-ordinary+net_coach+funding+net_assets+special+p['sales']+p['signings']+p['term20']+p['principal20']
            assert b['slot']==b['opening']+change and change==sum(p.values()),(k,year,b['slot']-b['opening']-change)
            assert (a['boedel'] is not None)==bool(e['failliet']),(k,year,a['boedel'],e['failliet'])
            assert b['slot']==closing_cash(a['sluiting'],a['boedel'],p['writeoff22'],d['herstart']),(k,year)
            foreign=x['buiten_verkoop']-x['buiten_aankoop']
            internal=x['eigen_verkoop']-x['eigen_aankoop']
            actual_level=c['klasse']
            previous=init['division']
            level=c['volgend']
            club=dict(jaar=year,id=k,club=c['club'],land=c['land'],startklasse=measure['division'],
                startgroep=band(measure['quality']),openingsgroep=band(init['quality']),slotgroep=band(actual[k]['quality']),
                kwaliteit=init['quality'],volgende_vijf=successor[k]['quality'],opening_klasse=previous,
                klasse=actual_level,volgend=level,doorgeschoven=int(previous!=actual_level),
                promotie=int(level<actual_level),degradatie=int(level>actual_level),
                selectie=len(init['roster']),eigen_contracten=self_owned[k],
                minder_dan_vijf=int(self_owned[k]<5),tekort_en_rood=int(self_owned[k]<5 and b['opening']<0),
                fit_open=e['fit_open'],fit17=e['fit17'],getekend17=e['vast17'],verbod17=e['verbod17'],
                inschrijving=c['toegelaten'],gemist=int(not c['toegelaten']),gespeeld=c['gespeeld'],verstek=c['eigen_verstek'],
                zonder_duel=int(not c['gespeeld']),boedel=int(c['dag_boedel']!=None),
                toestand=c['status'],duels_geld=c['regulier'],rechten=c['rechten'],locatie=c['locatie'],sponsor=c['sponsor'],
                overgang=c['overgang'],licentie=-p['licence9'],diensten=h['diensten'],zorg=c['zorg'],
                trainer_ontvangen=coach['inkomend'],trainer_afkoop=coach['uitgaand'],trainer_netto=net_coach,
                trainer_salaris=coach['salaris'],trainer_overig=coach['overige'],service_afkoop=h['afkoop_service'],
                gewone_zonder_afkoop=e['gewoon_opbouw']-net_coach,gewone_kas=e['gewoon'],gewone_opbouw=e['gewoon_opbouw'],
                gewoon_tekort=int(e['gewoon_opbouw']<0),hulp=e['deelnamesteun'],vooruit_media=e['voorschot_media'],
                plaats=c['eindstand'],europa=c['euro'],premie_eu=c['europremies'],europa_thuis=c['europa_thuis'],beker=c['bekerpremies'],
                baten=c['reguliere_baten'],lasten=regular_charges,regulier=comparable,tekort=int(comparable<0),
                spelersloon=c['last'],betaald=c['betaald'],trainer=trainer,staf=-p['staff20'],onderhoud=c['onderhoud'],exploitatie=c['exploitatie'],
                rente=b['rente'],loonruimte=money(init['annualCapacity']),lonen_jaar=money(init['annualWages']),
                kas_open=b['opening'],kas_slot=b['slot'],mutatie=change,verlies=int(change<0),resultaat=b['resultaat'],
                kas_dag0=morning,trainer_dag0=fee,volgende_kas_dag0=after,volgende_trainer_dag0=new_fee,
                tekengeld_open_dag0=due,volgende_tekengeld_open_dag0=next_due,aanstellingen_betaald=-p['coach'],
                aflossing_dag0=settled,volgende_aflossing_dag0=next_settled,
                rood_open=int(b['opening']<0),rood_slot=int(b['slot']<0),schuld_open=b['schuld_open'],schuld_slot=b['schuld_slot'],
                gereserveerd=e['vast'],vrij_bij_koop=e['vrij'],vrije_ruimte_onder_nul=int(e['vrij']<0),
                verplichtingen=b['verplichtingen'],betaalruimte=b['vrij_na_loon'],krediet=b['krediet'],raming=b['raming'],
                inkomsten=b['realisatie'],afwijking=b['verschil'],absolute_fout=abs(b['verschil']),
                binnen_verkoop=x['eigen_verkoop'],binnen_aankoop=x['eigen_aankoop'],onderling=internal,
                extern_verkoop=x['buiten_verkoop'],extern_aankoop=x['buiten_aankoop'],buitenland=foreign,
                verkoop=p['sales'],aankoop=-p['signings'],afstoting=p['liquidation'],investering=-p['projects'],
                overige_baten=other_in,overige_kosten=ordinary,termijnen=p['term20'],depot=p['depot14'],kapitaal=funding,
                uitstel_verkoop=f['uitstel'],uitstel_aankoop=f['uitgesteld'],termijn_in=f['ontvangst'],termijn_uit=-f['betaling'],
                verkoopkas=sales,aankoopkas=costs,huurboete=f['boete'],uitdeling=f['uitdeling'],
                opname=d['opname'],herstart=d['herstart'],aflossing=d['afgelost'],kas_uitspraak=a['sluiting'] if e['failliet'] else None,boedelmutatie=p['writeoff22'],overige_huur=p['loan20'],
                dekking_verkoop=int(0<=b['slot']<sales),dekking_boek=e['verkoop_nodig'],
                dekking_nood=e['nood_omslag'],dekking_beide=int(0<=b['slot']<sales+p['liquidation']),
                loon_open=a['loon_opening'],loon_slot=closing_due,curator=b['loon_boedel']+b['trainer_boedel'],
                te_laat=e['loon_te_laat'],eerste_dag=e['eerste_loon'],krap_bij_slot=int(closing_due>0),
                nieuwe_achterstand=int(any(x['vanaf']>0 for x in times)),spelersdagen=e['spelers'],trainerdagen=e['trainer'],
                achterstand_spelers=int(e['spelers']>0),achterstand_trainer=int(e['trainer']>0),
                toezicht=a['waarschuwing_of_zwaarder'],verbod=e['verbod'],overdracht=e['overdracht'],
                jaarbesluit=a['jaarbesluit'],hersteld=int(a['jaarbesluit']=='hersteld'))
            assert club['dekking_boek']==int(0<=b['slot']<p['sales'])
            assert club['dekking_nood']==int(0<=b['slot']<p['liquidation'])
            current.append(club);data.append(club)
        assert sum(r['onderling']for r in current)==sum(r['trainer_netto'] for r in current)==0
        assert sum(r['trainer_afkoop']for r in current)==sum(q['afkoop']for q in agreements['records'])
        assert sum(r['buitenland']for r in current)==summary['boeknetto']
        assert sum(r['termijnen']for r in current)==controls['term_netto']
        assert sum(r['opname']+r['herstart'] for r in current)==controls['opgenomen']
        assert sum(r['aflossing']for r in current)==controls['afgelost']
        for field in ('kas_open','kas_slot','mutatie'):
            schedules.append(dict(jaar=year,veld=field,clubs=len(current),**portfolio(current,field)))
    return data,schedules,worker,seed,appointments

def total(xs,k):return sum(r[k]for r in xs)
def median_of(xs,name):return median([r[name]for r in xs])if xs else None
def average(xs,name):return round(mean(r[name]for r in xs),2)if xs else None
def collect(xs,**labels):
    out={**labels,'clubjaren':len(xs),'clubs':len({r['id']for r in xs})}
    for key in ('kas_open kas_slot mutatie resultaat verlies rood_open rood_slot schuld_open schuld_slot verplichtingen '
                'betaalruimte krediet rechten sponsor locatie plaats duels_geld premie_eu europa_thuis beker baten lasten '
                'regulier tekort raming inkomsten afwijking absolute_fout spelersloon betaald trainer staf exploitatie onderhoud rente '
                'investering afstoting verkoop aankoop dekking_verkoop binnen_verkoop binnen_aankoop onderling extern_verkoop '
                'extern_aankoop buitenland overige_baten overige_kosten termijnen depot kapitaal opname herstart aflossing '
                'boedelmutatie overige_huur loon_open loon_slot curator te_laat toezicht hersteld gemist zonder_duel verstek '
                'licentie diensten zorg trainer_ontvangen trainer_afkoop trainer_netto trainer_salaris trainer_overig '
                'service_afkoop gewone_zonder_afkoop fit_open fit17 getekend17 verbod17 overgang gewone_kas gewone_opbouw gewoon_tekort hulp vooruit_media '
                'gereserveerd vrij_bij_koop vrije_ruimte_onder_nul uitstel_verkoop uitstel_aankoop termijn_in termijn_uit '
                'verkoopkas aankoopkas huurboete uitdeling dekking_boek dekking_nood dekking_beide krap_bij_slot '
                'nieuwe_achterstand spelersdagen trainerdagen achterstand_spelers achterstand_trainer verbod '
                'boedel minder_dan_vijf tekort_en_rood promotie degradatie doorgeschoven').split():
        out[key]=total(xs,key)
    out.update(mediaan_open=median_of(xs,'kas_open'),mediaan_slot=median_of(xs,'kas_slot'),
        mediaan_resultaat=median_of(xs,'regulier'),mediaan_prognosefout=median_of(xs,'absolute_fout'))
    return out

def grouped(data,interval):
    fixed=[];mobile=[];years=[]
    groupings=(('land','land','land'),('klasse','startklasse','klasse'),('sterkte','startgroep','openingsgroep'),
        ('land en klasse','startklasse','klasse'))
    for tag,a,b in groupings:
        def key(r,v):
            return str(r[v])if tag!='land en klasse'else r['land']+' '+str(r[v])
        values={key(r,k)for r in data for k in (a,b)}
        if tag=='sterkte':values.update(['onder 55','55–<70','70–<85','85 en hoger','geen vijf'])
        for q in sorted(values):
            stable=[r for r in data if key(r,a)==q]
            current=[r for r in data if key(r,b)==q]
            played=[r for r in current if r['gespeeld']]
            for title,sample in [('vaste groep S1',stable),('actuele groep',current),('actuele groep met duels',played)]:
                years.append(collect(sample,tijdvak=interval,indeling=tag,groep=q,selectie=title))
            overlap=[r for r in current if key(r,a)==q]
            row=dict(tijdvak=interval,indeling=tag,groep=q,vast=len(stable),actueel=len(current),
                in_beide=len(overlap),ingestroomd=len(current)-len(overlap),uitgestroomd=len(stable)-len(overlap),
                gespeelde_jaren=len(played))
            for field in ('kas_open','kas_slot','regulier','afwijking','spelersloon','loon_slot','verkoop'):
                va=average(stable,field);vb=average(current,field);vc=average(played,field)
                row[field+'_vast']=va;row[field+'_actueel']=vb;row[field+'_spelend']=vc
                row[field+'_samenstelling']=round(vb-va,2)if va!=None and vb!=None else None
            mobile.append(row)
    for event,test in (
        ('speelt lager',lambda r:r['degradatie']),('speelt hoger',lambda r:r['promotie']),
        ('zelfde klasse',lambda r:not r['degradatie']and not r['promotie']),
        ('Europees',lambda r:r['europa']),('geen Europa',lambda r:not r['europa']),
        ('niet toegelaten',lambda r:r['gemist']),('gemist duel',lambda r:r['verstek']),
        ('negatieve openingskas',lambda r:r['rood_open']),('positief na verkoop',lambda r:r['dekking_verkoop'])):
        fixed.append(collect([r for r in data if test(r)],tijdvak=interval,groep=event))
    for group in ('onder 55','55–<70','70–<85','85 en hoger','geen vijf','alle'):
        for count,test in [('alle',lambda r:True),('minder dan vijf',lambda r:r['eigen_contracten']<5),
              ('vijf t/m zeven',lambda r:5<=r['eigen_contracten']<=7),('acht of meer',lambda r:r['eigen_contracten']>=8)]:
            for exclude in [False,True]:
                sample=[r for r in data if(group=='alle'or r['startgroep']==group)and test(r)and not(exclude and r['boedel'])]
                fixed.append(collect(sample,tijdvak=interval,groep=group+' · '+count+(' · zonder boedeljaren'if exclude else '')))
    return years,mobile,fixed

def ranges(data):
    n=max(r['jaar']for r in data)
    for y in range(1,n+1):yield f'S{y}',[r for r in data if r['jaar']==y]
    for a,b in [(1,5),(6,10)]:
        if n>=a:
            hi=min(b,n)
            yield f'S{a}–{hi}'+(' onvolledig'if hi<b else ''),[r for r in data if a<=r['jaar']<=hi]

def opening_records(src,n,worker,seed):
    rows=[]
    for y in range(1,n+2):
        snap=read(src/f'season-{y}-opening.json.gz')
        assert snap['year']==y and snap['day']==0 and (snap['build'],snap['seed'])==(worker,seed)
        clubs=snap['clubs']
        own=Counter(p.get('owner')or k for k,c in clubs.items()for p in c['roster']if p['contract']>0)
        ruling={}
        if y<=n:
            r=read(src/f'wacht-{y}-18.json.gz')
            assert r['registered']and r['year']==y and (r['build'],r['seed'])==(worker,seed)
            ruling={c['id']:c for c in r['clubs']}
        for k,r in clubs.items():
            status=ruling.get(k)
            missing=bool(status and status['pending'])if y<=n else None
            rows.append(dict(opening=y,id=k,club=r['name'],land=r['country'],klasse=r['division'],kas=money(r['cash']),
                eigen=own[k],aanwezig=len(r['roster']),negatief=int(r['cash']<0),te_weinig=int(own[k]<5),
                beide=int(r['cash']<0 and own[k]<5),tekort_inschrijving=status['gap']if status else None,
                gemist=int(missing)if missing!=None else None,toegelaten=int(not missing)if missing!=None else None))
    return rows

def analyze(src,register,out):
    data,schedule,worker,seed,appointments=read_records(src,register)
    n=max(r['jaar']for r in data)
    starts=opening_records(src,n,worker,seed)
    assert {r['id']for r in starts if r['opening']==n+1}=={r['id']for r in data if r['jaar']==n}
    summaries=[];current=[];compositions=[];events=[]
    for label,subset in ranges(data):
        result=collect(subset,tijdvak=label)
        # One club's first cash level and final cash level define the
        # cumulative change. Do not sum annual levels when describing wealth.
        early=min(r['jaar']for r in subset);late=max(r['jaar']for r in subset)
        initial={r['id']:r['kas_open']for r in subset if r['jaar']==early}
        final={r['id']:r['kas_slot']for r in subset if r['jaar']==late}
        changes=[final[k]-initial[k]for k in initial]
        assert sum(changes)==result['mutatie']
        summaries.append(dict(seed=seed,worker=worker,**result,eerste_kas=sum(initial.values()),laatste_kas=sum(final.values()),
            zelfde_club_daling=sum(x<0 for x in changes),zelfde_club_gelijk=changes.count(0),zelfde_club_stijging=sum(x>0 for x in changes),
            zelfde_club_mediaan=median(changes)))
        events_,composition,fixed=grouped(subset,label)
        current+=events_;compositions+=composition;events+=fixed
    for name,rows in [('trainerafkoop',appointments),('clubs',data),('verdeling',schedule),('jaren',summaries),('groepen',current),('verschuiving',compositions),('situaties',events),('openingen',starts)]:
        write(out/(name+'.csv'),rows)
    print(worker,seed,n,'afgesloten jaren',len(data),'clubjaren',len(starts),'clubopeningen')

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path);args.add_argument('controle',type=Path);args.add_argument('uit',type=Path)
    opt=args.parse_args()
    opt.uit.mkdir(parents=True,exist_ok=True)
    analyze(opt.bron,opt.controle,opt.uit)
