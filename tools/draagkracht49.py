"""Onderzoek één afzonderlijke proef na jaarboeken49.sh.
python3 tools/draagkracht49.py PROEF/vergelijking PAD_NAAR_TABELMAP [PROEF/bronnen]

Reken achteraf ook de kassen zonder spelerstransfers uit. Dit laat alle
andere posten, inclusief de werkelijk opgebouwde lonen, ongewijzigd.
Het is een gevoeligheidsanalyse, geen wereld die anders heeft gespeeld.
"""
from collections import Counter,defaultdict
from pathlib import Path
from statistics import median
import sys
from geldverloop49 import rows,write

RECEIPTS='duels_geld rechten locatie sponsor plaats'.split()
OUTGOINGS='spelersloon trainer exploitatie onderhoud rente staf licentie'.split()
ADDITIONS='overige_baten trainer_netto kapitaal afstoting boedelmutatie depot overige_huur opname herstart'.split()
CHARGES='overige_kosten investering aflossing'.split()
CHANGES=RECEIPTS+['baten','overgang','beker','premie_eu','europa_thuis']+OUTGOINGS+[
    'lasten','regulier','lonen_jaar','loonruimte','verkoopkas','aankoopkas','investering','kas_slot']

def audit(r):
    total=lambda fields:sum(r[k]for k in fields)
    assert total(RECEIPTS)==r['baten']
    assert total(OUTGOINGS)==r['lasten']
    assert r['baten']-r['lasten']==r['regulier']
    players=r['verkoopkas']-r['aankoopkas']+r['huurboete']+r['uitdeling']
    assert players==r['verkoop']-r['aankoop']+r['termijnen']
    change=total(ADDITIONS)-total(CHARGES)+players
    assert change==r['mutatie']==r['kas_slot']-r['kas_open']
    assert bool(r['boedel'])==(r['kas_uitspraak']is not None)
    if r['boedel']:
        assert r['kas_uitspraak']==-r['boedelmutatie'] and r['kas_slot']==r['herstart']
    else:assert not r['boedelmutatie'] and not r['herstart']
    # Stop bij de oude werkgever. Betalingen aan de boedel dezelfde
    # dag zijn in deze boekhouding al in de einduitspraak verwerkt.
    slot=r['kas_uitspraak']if r['boedel']else r['kas_slot']
    return dict(r,slot_voor_doorstart=slot,zonder_spelershandel=slot-players,
                zonder_aankoopsom=slot+r['aankoopkas'],zonder_afstoting=slot-r['afstoting'])

def summary(group,level,xs):
    count=lambda k:sum(x[k]for x in xs)
    neg=lambda k:sum(x[k]<0 for x in xs)
    med=lambda k:median(x[k]for x in xs)
    out=dict(periode=group,niveau=level,clubjaren=len(xs),clubs=len({x['id']for x in xs}),
        zonder_duel=count('zonder_duel'),gemist=count('gemist'),boedels=count('boedel'),
        loon_te_laat=count('te_laat'),toezicht=count('toezicht'),onbetaald_einde=count('krap_bij_slot'),
        regulier_verlies=neg('regulier'),negatief_einde=neg('slot_voor_doorstart'),
        negatief_zonder_spelershandel=neg('zonder_spelershandel'),negatief_zonder_aankoopsom=neg('zonder_aankoopsom'),
        negatief_zonder_afstoting=neg('zonder_afstoting'),met_afstoting=sum(x['afstoting']>0 for x in xs))
    for k in ['kas_open','slot_voor_doorstart','zonder_spelershandel']+CHANGES:
        out['mediaan_'+k]=med(k)
    return out

def paths(table,last):
    for (year,id),r in table.items():
        if year==last:continue
        one=table[year+1,id]
        changes=[kind for kind in ['degradatie','promotie']if r[kind]]
        if not r['europa'] and one['europa']:changes.append('Europa erbij')
        if r['europa'] and not one['europa']:changes.append('Europa weg')
        if r['klasse']==5 and r['volgend']==5:changes.append('geen terugkeer')
        if r['afstoting']:changes.append('verkoop activa')
        for change in changes:
            previous=r
            for age in range(1,min(3,last-year)+1):
                now=table[year+age,id]
                assert previous['kas_slot']==now['kas_open']
                assert previous['volgend']==now['opening_klasse']
                if previous['boedel']:break
                yield dict(jaar=year,id=id,club=r['club'],land=r['land'],gebeurtenis=change,na=age,
                    van=r['klasse'],naar=r['volgend'],eerste=one['klasse'],nu=now['klasse'],
                    weigering=now['gemist'],failliet=now['boedel'],loonachterstand=now['te_laat'],
                    opnieuw_gedaald=now['degradatie'],opnieuw_gestegen=now['promotie'],
                    **{'delta_'+k:now[k]-r[k]for k in CHANGES},
                    gewoon_verlies=now['tekort'],rood=now['slot_voor_doorstart']<0,
                    afstoting=now['afstoting'],aankoop=now['aankoopkas'],investering=now['investering'])
                previous=now

def drift(events):
    groups=defaultdict(list)
    for x in events:
        groups[x['gebeurtenis'],x['na'],x['van']].append(x)
        groups[x['gebeurtenis'],x['na'],0].append(x)
    for (what,age,level),xs in sorted(groups.items()):
        valid=[x for x in xs if not x['failliet']]
        yield dict(gebeurtenis=what,na=age,van=level or 'alle',gevallen=len(xs),
            clubs=len({x['id']for x in xs}),andere_start=sum(x['eerste']!=x['naar']for x in xs),
            met_jaarafsluiting=len(valid),uitspraak=len(xs)-len(valid),
            meer_opbrengst=sum(x['delta_baten']>0 for x in valid),
            hoger_loon=sum(x['delta_spelersloon']>0 for x in valid),
            meer_gekocht=sum(x['delta_aankoopkas']>0 for x in valid),
            meer_geinvesteerd=sum(x['delta_investering']>0 for x in valid),
            verlies=sum(x['gewoon_verlies']for x in valid),negatief=sum(x['rood']for x in valid),
            **{'mediaan_delta_'+k:median(x['delta_'+k]for x in valid)if valid else None for k in CHANGES})

def cohort(table,last):
    # Keep one fixed set of events through the two following years.
    # A successor after insolvency is not the former employer.
    for (year,id),x in table.items():
        if year+2>last:continue
        for direction in ('promotie','degradatie'):
            if not x[direction]:continue
            for age in range(3):
                r=table[year+age,id]
                ratio=round(100*r['spelersloon']/r['baten'],3) if r['baten']>0 and not r['boedel']else None
                yield dict(jaar=year,id=id,club=x['club'],land=x['land'],richting=direction,
                    vanuit=x['klasse'],na=age,ratio=ratio,**{k:r[k]for k in ['klasse','volgend',
                    'inschrijving','boedel','te_laat','kas_open','slot_voor_doorstart','afstoting',
                    'service_afkoop','opname','aflossing','vooruit_media']+CHANGES})
                if r['boedel']:break

def windows(forecasts,table):
    # Reconstitute each opening including the unfilled places. Never
    # compare an all-waiting scenario with years after actual promotion.
    plans=defaultdict(list)
    for x in forecasts:plans[x['begroot_in'],x['id']].append(x)
    for (year,id),items in sorted(plans.items()):
        r=table[year,id]
        xs=sorted(items,key=lambda q:q['jaar'])
        assert len(xs)>=5
        cash=r.get('kas_dag0',r['kas_open'])
        replacements=keep=0
        for offset,x in enumerate(xs[:5]):
            assert x['jaar']==year+offset and r['opening_klasse']==x['opening']
            assert x['club']==r['club']
            cash+=x['inkomsten']-x['vast']-x['loon']-x['termijnen']
            replacements+=x['vervangingsraming']
            keep+=max(0,xs[0]['loon']-x['loon'])
            assert cash==x['slot']
            assert cash-replacements==x['met_vervanging']
            assert cash-keep==x['met_openingsloon']
        trajectory=[x['met_vervanging']for x in xs[:5]]
        same=[x for x in xs[:5]if x['zelfde_niveau']]
        assert same==xs[:len(same)]
        yield dict(jaar=year,id=id,club=r['club'],land=r['land'],niveau=r['opening_klasse'],
            opening=r.get('kas_dag0',r['kas_open']),vast=xs[0]['vast'],loon=xs[0]['loon'],inkomsten=xs[0]['inkomsten'],
            eerste_kastekort=xs[0]['eerste_tekort'],laagste_kas=xs[0]['laagste'],
            zonder_vervanging=cash,minstens_openingsloon=cash-keep,
            **{'met_vervanging_'+str(i+1):amount for i,amount in enumerate(trajectory)},
            ononderbroken=len(same),laatste_werkelijke_kas=same[-1]['werkelijk_slot']if same else None,
            laatst_geraamd=same[-1]['met_vervanging']if same else None)

def sales(transactions,table,last):
    periods=defaultdict(list)
    for x in transactions:
        assert x['type']in ('sale','settled')
        assert x['voor']+x['ontvangst']-x['loon_betaald']==x['erna']
        periods[x['S'],x['id']].append(x)
    for (year,id),x in table.items():
        events=periods.pop((year,id),[])
        sale=[event for event in events if event['type']=='sale']
        award=sum(item['ontvangst']for item in sale)
        price=sum(item['ontvangst']for item in events)
        paid=sum(item['loon_betaald']for item in events)
        assert award==x['afstoting']
        assert award-price==x['service_afkoop']
        if not events:continue
        outcome=dict(jaar=year,id=id,club=x['club'],land=x['land'],niveau=x['klasse'],verkopen=len(sale),
           eerste=events[0]['dag'],laatste=events[-1]['dag'],zaken=', '.join(item['gebouw']for item in sale),
           toezicht_voor=events[0]['toezicht_voor'],toezicht_na=events[-1]['toezicht_na'],
           bruto=award,service=award-price,na_service=price,direct_loon=paid,netto_kasmutatie=price-paid,
           plaatsen=events[0]['plaatsen'],na_verkoop=events[-1]['plaatsen_na'],
           huur_na=events[-1]['huur_na'],bouwrecht=events[-1]['bouwrecht_na'],
           wijziging_jaarlast=sum(item['onderhoud_na']-item['onderhoud']for item in events))
        for age in range(4):
            q=table.get((year+age,id))if year+age<=last else None
            if age and outcome['failliet_'+str(age-1)] in (1,None):q=None
            for key,field in [('slot','slot_voor_doorstart'),('failliet','boedel'),('te_laat','te_laat'),
                        ('afstoting','afstoting'),('onderhoud','onderhoud'),('regulier','regulier')]:
                outcome[key+'_'+str(age)]=q and q[field]
        yield outcome
    assert not periods

def run(src,dest,folder=None):
    years=rows(src/'jaren.csv')
    keys={(r['seed'],r['worker'])for r in years}
    assert len(keys)==1
    seed,build=keys.pop()
    data=rows(src/'clubs.csv')
    counts=Counter(x['jaar']for x in data)
    n=max(counts)
    assert counts==Counter({i:272 for i in range(1,n+1)})
    table={(x['jaar'],x['id']):audit(x)for x in data}
    assert len(data)==len(table)
    totals=[]
    for group in range(n+1):
        for level in range(6):
            xs=[x for (year,id),x in table.items()if (not group or group==year)and(not level or level==x['klasse'])]
            if xs:totals.append(summary(group or 'alle',level or 'alle',xs))
    events=list(paths(table,n))
    cases=list(windows(rows(src/'wachtbegrotingen.csv'),table))
    dest.mkdir(exist_ok=True,parents=True)
    exports=[('niveaus',totals),('vervolg',list(drift(events))),('begrotingen',cases),('routes',list(cohort(table,n)))]
    if folder:exports.append(('activa',list(sales(rows(folder/'transacties44.csv'),table,n))))
    for name,items in exports:
        path=dest/(name+'.csv')
        if items:write(path,[dict(seed=seed,worker=build,**x) for x in items])
        else:assert not path.exists(),'Oud bestand in uitvoermap'
    print(build,n,len(data),len(events))

if __name__=='__main__':run(*map(Path,sys.argv[1:]))
