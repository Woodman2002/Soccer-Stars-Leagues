"""Controleer de bron van de kasgroei per openingsgroep en kostensoort.
python3 tools/kasconcentratie49.py HISTORISCH BOEKINGEN UIT
Werk met de ongewijzigde bestanden van reeks240 en boeking240.
"""
from pathlib import Path
import sys
from collections import Counter, defaultdict
from fractions import Fraction
from statistics import median
from historischekas49 import read,euro,write,book,distribution,renewals,groups

# De brontabel bevat getekende posten én posten met een vaste richting.
# Omzet delen en Europese bedragen zijn uitsplitsingen, geen extra inkomsten.
SOURCES={
    'rechten':('income',), 'sponsoring':('sponsor20',), 'publiek':('gate',),
    'plaats':('merit',), 'overgang':('transition',), 'prijzengeld':('prizes',),
    'winkel':('merch9','goods9'), 'wedstrijd':('catering37','event9','clubEvents'),
    'betaald_loon':('-payroll',), 'tekengeld':('-fees',), 'premies':('bonus',),
    'staf':('staff20',), 'bedrijf':('-operating',), 'onderhoud':('-maintenance','repairs37'),
    'terrein':('-projects','stadium9','liquidation'), 'rente':('-interest','finance20'),
    'deelname':('-fine','licence9','registration9'), 'garantie':('depot14',),
    'kapitaal':('investor','ownerCapital21','dividend21','rescue','takeover20'),
    'afboeking':('writeoff22',)
}
POSTS=(*SOURCES,'trainer')
TRANSFERS=('spelers','trainers_netto','netto_krediet','afronding')


def split(b,j):
    x={k:sum(euro(b.get(p)) if p[0]!='-'else -euro(b.get(p[1:]))for p in v)
        for k,v in SOURCES.items()}
    # Contractafkoop aan of van een andere club is al gedekt door de koppeling
    # van dezelfde benoeming aan beide grootboeken in historischekas49.
    x['trainer']=euro(b.get('coach21'))-j['trainers_netto']-euro(b.get('coach'))
    x.update({k:j[k]for k in TRANSFERS})
    assert sum(x.values())==j['mutatie'],(j['jaar'],j['id'],sum(x.values()),j['mutatie'])
    assert sum(x[k] for k in POSTS)==j['buiten_ontvangen']-j['buiten_betaald']
    return x


def top(scores):
    ranked=sorted(scores,key=lambda k:(scores[k],k),reverse=True)
    return set(ranked[:10])


def concentrations(opening,base,current,accounts):
    assert set(base)==set(current)==set(accounts)
    a={k:v['cash']for k,v in base.items()}
    b={k:v['cash']for k,v in current.items()}
    changed={k:b[k]-a[k] for k in a}
    winners={k for k in a if b[k]>a[k]}
    losers={k for k in a if b[k]<a[k]}
    universe=set(a)
    for name,ids in [('alle',universe),('top bij de start',top(a)),('overige bij de start',universe-top(a)),
                     ('top nu',top(b)),('overige nu',universe-top(b)),('grootste stijgers',top(changed)),
                     ('stijgers',winners),('dalers',losers),('gelijk',universe-winners-losers)]:
        row=dict(opening=opening,groep=name,clubs=len(ids),in_beide=len(ids&top(b)&top(a)),
                 begin=sum(a[k]for k in ids),nu=sum(b[k]for k in ids),verschil=sum(changed[k]for k in ids),
                 mediaan=median([changed[k]for k in ids]) if ids else None,
                 rood=sum(b[k]<0 for k in ids))
        movement={field:sum(accounts[k][field]for k in ids)for field in POSTS+TRANSFERS}
        assert sum(movement.values())==row['verschil']
        row['buiten']=sum(movement[f]for f in POSTS)
        row.update(movement)
        yield row




def elapsed(day):
    # shared/calendar.js, deals.js (portion11) en finance.js
    # (splitPastWages) van dccdc31, normale kalender van 172 dagen.
    assert 0<=day<=172
    def payday(week):return (172*week+26)//52
    if day==172:return Fraction(1)
    n=day*52//172
    if payday(n+1)<=day:n+=1
    return (n+Fraction(day-payday(n),payday(n+1)-payday(n)))/52


def remaining(row):
    # Bij de jaarovergang zet market.js het afgelopen contract op 1
    # voor de beoordeling. Er staat dan geen eerdere loonweek meer open.
    old=row['vorige_duur']-elapsed(row['dag']) if not row['slot'] else Fraction(0)
    new=row['duur']-elapsed(row['dag']) if not row['slot'] else Fraction(row['duur'])
    assert new>old>=0
    return old*row['vroeger'],new*row['getekend']+row['tekengeld']


def terms(rows):
    by=defaultdict(list)
    for r in rows:
        direction='lager' if r['lager'] else 'hoger' if r['verschil']>0 else 'gelijk'
        role='groter'if r['rol']>r['oude_rol']else 'kleiner' if r['rol']<r['oude_rol']else'gelijk'
        group=(direction,'slot'if r['slot']else'tijdens',role,r['druk'],r['premies'])
        by[group].append(r)
    for (direction,phase,role,pressure,bonuses),subset in sorted(by.items()):
        costs=list(map(remaining,subset))
        known=[x for x in subset if x['weekbodem']is not None]
        assert all(r['getekend']>=52*r['weekbodem']for r in known)
        row=lambda k:sum(r[k]for r in subset)
        yield dict(jaarloon=direction,moment=phase,rol=role,toezicht_of_loon_open=pressure,premie=bonuses,
            aantal=len(subset),voor=row('vroeger'),na=row('getekend'),tekengeld=row('tekengeld'),
            resterend_oud=round(sum(x for x,y in costs)),resterend_nieuw=round(sum(y for x,y in costs)),
            meer_resterend=sum(y>x for x,y in costs),minder_resterend=sum(y<x for x,y in costs),
            aanpassing=row('aanpassing'),optie=row('verlengoptie'),bodem_bekend=len(known),
            op_bodem=sum(52*x['weekbodem']==x['getekend']for x in known))



def calendar(rows):
    by=defaultdict(Counter)
    for r in rows:
        day=by[(r['jaar'],r['dag'])]
        day.update(aantal=1,voor=r['vroeger'],na=r['getekend'],lager=r['lager'])
    for (season,day),values in sorted(by.items()):
        yield dict(jaar=season,dag=day,**values)


def windows(dates,size=1148):
    # Elke unieke aaneengesloten reeks hele beslisdagen komt aan bod.
    # Geen ondertekeningen selecteren binnen een dag, club of spelersgroep.
    start=0
    active=Counter()
    for stop,r in enumerate(dates):
        active.update({k:r[k]for k in ('aantal','voor','na','lager')})
        while active['aantal']>size:
            active.subtract({k:dates[start][k]for k in active})
            start+=1
        if active['aantal']!=size:continue
        old=(active['voor']+5000)//10000
        new=(active['na']+5000)//10000
        yield dict(van_jaar=dates[start]['jaar'],van_dag=dates[start]['dag'],tot_jaar=r['jaar'],tot_dag=r['dag'],
                   **active,beide_sommen=int(old==46011 and new==41512))


def variants(data):
    for name,predicate in [
        ('alles',lambda x:True),('lager',lambda x:x['lager']),
        ('lager en langer',lambda x:x['lager'] and x['duurzamer']),
        ('lager en andere rol',lambda x:x['lager'] and x['andere_rol']),
        ('lager en met premie',lambda x:x['lager'] and x['premies']),
        ('lager onder druk',lambda x:x['lager'] and x['druk']),
        ('lager na tekengeld',lambda x:x['lager_na_tekengeld']),
    ]:
        subset=[x for x in data if predicate(x)]
        yield dict(groep=name,aantal=len(subset),voor=sum(x['vroeger']for x in subset),
                   na=sum(x['getekend']for x in subset),teken=sum(x['tekengeld']for x in subset))


def calculate(source,details,output):
    output.mkdir(exist_ok=True,parents=True)
    periods=[];cohorts=[];ranked=[];personal=[];contracts=[];links=[];estates=[];debts=Counter()
    for year in range(1,12):
        name=source/f'opening-{year}.json.gz'
        if not name.exists():break
        d=read(name)
        now={t['id']:t for t in d['groups']}
        assert d['year']==year and len(now)==272
        if year==1:
            base=now
            prior=now
            cumulative={k:Counter()for k in base}
        else:
            y=year-1
            r=read(source/f'slot-{y}.json.gz')
            extra=read(details/f'overstappen-{y}.json')
            assert y==r['y']==extra['year'] and r['rows']==extra['rows']==r['expected']
            movement=list(book(y,prior,now,r,extra))
            for j in movement:
                k=j['id']
                cumulative[k].update(split(r['books'][k]['ledger'],j))
                debts[k]+=j['boedel_krediet']
                if j['boedels']:
                    e,=[z for z in extra['bankClaims'] if z['id']==k]
                    estates.append(dict(jaar=y,dag=e['day'],id=k,club=j['club'],definitief=int(e['closed']),
                        schuld_open=j['schuld_open'],krediet_in_kas=j['netto_krediet'],naar_boedel=e['principal'],
                        via_boedel_voldaan=e['paid'],herstart=e['opening'],schuld_slot=j['schuld_slot'],
                        overige_achterstand=e['arrears']))
            assert all(sum(x[k] for x in movement)==0 for k in ('spelers','trainers_netto'))
            a=r['renewals']
            assert len(a)==r['declared']
            assert all(x['source']in ('contract','directe boeking') and x['fee']>=0 for x in a)
            season=list(renewals(a))
            assert all((not x['slot']or x['dag']==172)and x['vorige_duur']==1 for x in season)
            contracts.extend(season)
            cohorts.extend(groups(season))
            links.append(dict(seizoen=y,duels=r['rows'][0],bayern=r['rows'][1],barcelona=r['rows'][2],
                         real=r['rows'][3],roda_niveau=r['rows'][4],roda_plaats=r['rows'][5],
                         helmond_niveau=r['rows'][6],helmond_plaats=r['rows'][7],controle=r['sequence'],
                         transacties=len(extra['payments']),verlengingen=r['declared']))
        periods.append(distribution(year,now,base))
        ranked.extend(concentrations(year,base,now,cumulative))
        prior=now
    assert links
    for k,t in now.items():
        a=base[k]
        amount=t['cash']-a['cash']
        assert a['debt']+cumulative[k]['netto_krediet']==t['debt']+debts[k]
        personal.append(dict(id=k,club=t['name'],schuld_start=a['debt'],naar_boedel=debts[k],land=t['country'],van=a['level'],naar=t['level'],
            start=a['cash'],kas=t['cash'],mutatie=amount,restschuld=t['debt'],
            **{f:cumulative[k][f]for f in POSTS+TRANSFERS}))
    assert sum(j['mutatie']for j in personal)==periods[-1]['kas']-periods[0]['kas']
    print(periods[-1]['opening'],periods[-1]['kas'],periods[-1]['dalers'],len(contracts))
    if estates:write(output,'boedels',estates)
    write(output,'spreiding',periods)
    write(output,'groepen',ranked)
    write(output,'clubs',sorted(personal,key=lambda x:(-x['mutatie'],x['id'])))
    write(output,'contracten',cohorts)
    write(output,'verdeling',list(variants(contracts)))
    write(output,'contractduur',list(terms(contracts)))
    dates=list(calendar(contracts))
    write(output,'tekendagen',dates)
    periods=list(windows(dates))
    if periods:write(output,'steekproef',periods)
    else:(output/'steekproef.csv').write_text('van_jaar;van_dag;tot_jaar;tot_dag;aantal;voor;na;lager;beide_sommen\n')
    write(output,'controle',links)

if __name__=='__main__':calculate(*map(Path,sys.argv[1:]))
