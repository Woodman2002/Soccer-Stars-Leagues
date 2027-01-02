"""Herbereken de financiële bijlage voor twee bestaande meetreeksen.
Gebruik de map met historische marktcijfers en per reeks de mappen van
geldverloop49, draagkracht49 en basisvijf49. Sluit af met stadionjaren en uitvoer.
Optioneel volgen de eerste jaarovergang van 257 en de bijbehorende clubcijfers.
"""
from collections import Counter
import gzip
import json
from pathlib import Path
from statistics import median
import sys
from geldverloop49 import rows,write,read
from stadionjaren49 import balances
from draagkracht49 import audit

def levels(proef,clubs,folder,history):
    actual=rows(folder/'niveaus.csv')
    plans=rows(folder/'begrotingen.csv')
    if proef==68:
        published=rows(history/'vergelijking18/niveaus.csv')
        assert plans==rows(history/'vergelijking18/begrotingen.csv')
    assert {(x['jaar'],x['id']) for x in plans}=={k for k,x in clubs.items()if x['opening_klasse']>=4}
    motor=published[0]['worker']if proef==68 else '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
    assert {r['worker']for r in actual}=={motor}
    for r in actual:
        if r['periode']!='alle':continue
        level=r['niveau']
        xs=[x for x in clubs.values()if level=='alle'or x['klasse']==level]
        # Deze oude motoren betaalden de aanstellingen al in de geboekte
        # periode. De toenmalige maatstaf liet deze ene post buiten beschouwing.
        former=[x['regulier']+x['aanstellingen_betaald']for x in xs]
        now=[x['regulier']for x in xs]
        old_count=sum(x<0 for x in former)
        old_value=median(former)
        assert len(xs)==r['clubjaren']and sum(x<0 for x in now)==r['regulier_verlies']
        assert median(now)==float(r['mediaan_regulier'])
        if proef==68:
            old,=[o for o in published if o['periode']=='alle'and o['niveau']==level]
            assert old_count==old['regulier_verlies']and old_value==float(old['mediaan_regulier'])
            for k in ('negatief_einde','negatief_zonder_spelershandel','boedels','gemist'):
                assert r[k]==old[k]
        yield dict(proef=proef,klasse=level,clubjaren=len(xs),
            gewijzigd=sum(x['aanstellingen_betaald']>0 for x in xs),
            aanstellingen=sum(x['aanstellingen_betaald']for x in xs),
            verlies_eerst=old_count,verlies_nu=r['regulier_verlies'],
            mediaan_eerst=old_value,mediaan_nu=median(now),
            eindkas_negatief=r['negatief_einde'],zonder_handel_negatief=r['negatief_zonder_spelershandel'])

def morning(proef,clubs,folder,history):
    early=history/'inschrijving'/str(proef)
    raw=rows(folder/'wachtmarkt.csv')
    older=rows(early/'wachtmarkt.csv')
    last=max(x['jaar']for x in older)
    with gzip.open(early/'offertes.jsonl.gz')as prev,gzip.open(folder/'offertes.jsonl.gz')as curr:
        assert prev.read()==b''.join(next(curr)for _ in older)
    wait=Counter((y,d)for (y,k),r in clubs.items()if r['opening_klasse']==5 for d in (0,17))
    assert Counter((x['jaar'],x['dag'])for x in raw)==wait
    margins=('zonder_spelersloon','saldo_bij_laagste','saldo_bij_vijf_vrije')
    for start,now in zip(older,(x for x in raw if x['jaar']<=last),strict=True):
        fee=clubs[now['jaar'],now['id']]['aanstellingen_betaald']
        corrected={k:v-fee if k in margins and v is not None else v for k,v in start.items()}
        assert corrected==now,(proef,now['jaar'],now['id'],now['dag'])
    for season in sorted({x['jaar']for x in raw}):
        waiting={k for (y,k),x in clubs.items()if y==season and x['opening_klasse']==5}
        for day in (0,17):
            group=[x for x in raw if x['jaar']==season and x['dag']==day]
            assert len(group)==len(waiting)and {x['id']for x in group}==waiting
            delta=[clubs[season,x['id']]['aanstellingen_betaald']for x in group]
            stats={}
            for k in margins:
                figures=[(x[k],fee)for x,fee in zip(group,delta)if x[k]is not None]
                stats[k]=len(figures)
                stats[k+'_tekort']=sum(v<0 for v,fee in figures)
                stats[k+'_omslag']=sum(v<0<=v+fee for v,fee in figures)
            yield dict(proef=proef,jaar=season,dag=day,opening=len(group),
                doorgeschoven=sum(clubs[season,k]['klasse']==4 for k in waiting),
                klasse_vijf_na_indeling=sum(x['klasse']==5 for (y,k),x in clubs.items()if y==season),
                geen_vijf_op_ochtend=sum(x['verwacht']<5 for x in group),
                geen_vijf_bij_inschrijving=sum(x['fit17']<5 for x in group),
                gewijzigd=sum(v>0 for v in delta),aanstellingen=sum(delta),**stats)

def shortage(folder):
    with gzip.open(folder/'offertes.jsonl.gz','rt')as f:
        offers={(x['year'],x['id'],x['day']):x for x in map(json.loads,f)}
    for x in rows(folder/'wachtmarkt.csv'):
        r=offers.pop((x['jaar'],x['id'],x['dag']))
        assert x['verwacht']==len(r['own'])and x['club']==r['club']
        if x['fit17']>=5:continue
        reasons=r['reasons']
        ban=sum(v for k,v in reasons.items()if k.startswith('Transferverbod.'))
        late=reasons.get('geen tijdige reactie',0)
        no=reasons.get('geen belangstelling',0)
        assert x['verbod']and x['verwacht']<5 and not r['options']
        assert r['free']==ban+late+no
        assert r['school']==reasons.get('opleiding · Los eerst de financiële problemen op.',0)
        yield dict(jaar=x['jaar'],id=x['id'],club=x['club'],dag=x['dag'],verwacht=x['verwacht'],
            fit17=x['fit17'],vrije_pool=r['free'],geen_belangstelling=no,te_laat=late,
            transferverbod=ban,jeugd_geblokkeerd=r['school'])
    assert not offers

def rent(tables,source,history):
    saved=history/'stadionjaren'
    for k in ('contracten','jaren','start','uitspraken'):
        assert rows(source/(k+'.csv'))==rows(saved/(k+'.csv'))
    for old,x in zip(rows(saved/'huurjaren.csv'),rows(source/'huurjaren.csv'),strict=True):
        fee=tables[x['proef']][x['jaar'],x['id']]['aanstellingen_betaald']
        assert x==dict(old,lasten=old['lasten']+fee,regulier=old['regulier']-fee)
        if fee:
            yield dict(proef=x['proef'],jaar=x['jaar'],id=x['id'],club=x['club'],
                regulier_eerst=old['regulier'],aanstellingen=fee,regulier_nu=x['regulier'],
                huur=x['huur'],opbouw=x['opbouw'],opbouw_met_aanstelling=x['opbouw']-fee,
                zonder_service=x['zonder_service'],zonder_service_met_aanstelling=x['zonder_service']-fee,
                zonder_huur=x['zonder_huur'],zonder_huur_met_aanstelling=x['zonder_huur']-fee)

def transition(file,folder):
    first=read(file)
    assert first['mode']=='257'and first['y']==1
    assert {x['worker']for x in rows(folder/'jaren.csv')}=={first['build']}
    entries=[x for x in rows(folder/'clubs.csv')if x['jaar']==1]
    assert len(entries)==272 and {x['id']for x in entries}==set(first['clubs'])
    for x in entries:
        day=first['clubs'][x['id']]
        assert day['name']==x['club']
        slot=balances(x,day['closing'])
        if slot!=day['closing']:
            yield dict(club=x['club'],id=x['id'],kas_slot=slot,tekengeld=x['volgende_trainer_dag0'],
                       afgelost=x['volgende_aflossing_dag0'],kas_ochtend=day['closing'])

def run(history,boek68,niveau68,markt68,boek121,niveau121,markt121,stadium,out,*later):
    assert len(later)in (0,2)
    tables={};totals=[];observations=[]
    for proef,period,base,measures,offers in [(68,4,boek68,niveau68,markt68),(121,10,boek121,niveau121,markt121)]:
        items=rows(base/'clubs.csv')
        lookup={(r['jaar'],r['id']):audit(r)for r in items}
        assert len(items)==len(lookup)==period*272
        assert all(r['kas_open']==r['kas_dag0']and r['kas_slot']==r['volgende_kas_dag0']for r in items)
        tables[proef]=lookup
        totals.extend(levels(proef,lookup,measures,history))
        observations.extend(morning(proef,lookup,offers,history))
    out.mkdir(exist_ok=True,parents=True)
    write(out/'niveaus.csv',totals)
    write(out/'ochtenden.csv',observations)
    write(out/'huurverschillen.csv',list(rent(tables,stadium,history)))
    kruis=rows(markt121/'kruistelling.csv')
    assert sum(x['clubjaren']for x in kruis)==len(tables[121])
    for key,field in [('failliet','boedel'),('geen_duel','zonder_duel')]:
        assert sum(x[key]for x in kruis)==sum(x[field]for x in tables[121].values())
    write(out/'kruistelling121.csv',kruis)
    write(out/'tekorten121.csv',list(shortage(markt121)))
    if later:write(out/'opening257.csv',list(transition(*later)))

if __name__=='__main__':run(*map(Path,sys.argv[1:]))
