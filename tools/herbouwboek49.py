"""Controleer de beide herbouwroutes tegen hun werkelijke registratie.

python3 tools/herbouwboek49.py RAPPORTMAP UIT
De invoer komt uit herbouwrapport49.mjs en vraagprijs49.mjs.
"""
from pathlib import Path
import csv
import gzip
import json
import sys
from collections import defaultdict


def data(source,name):
    with gzip.open(source/(name+'.json.gz'))as f:
        return json.load(f)


def write(out,name,rows):
    assert rows,name
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
        stream=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter=';',lineterminator='\n')
        stream.writeheader()
        stream.writerows(rows)


def review(source,out):
    r=data(source,'route')
    costs=data(source,'vraagprijs')
    proof=r['choice']
    meta=proof['meta']
    team,year=meta['id'],meta['year']
    assert r['complete'] and len(r['follow'])==2
    assert (costs['club'],costs['year'],costs['build'])==(team,year,meta['build'])
    choice=proof['choice']
    offered=choice['listed']
    assert costs['targets']==[x['id']for x in offered]
    assert sum(x['weekly']*52 for x in offered)==choice['annual']
    assert choice['annual']>=choice['gap']>choice['annual']-offered[-1]['weekly']*52
    annual=[];history=[];moves=[];ledger=[];signals=[];appearances=[];matches=[]
    policy={x['id']:x for x in offered}
    tags={x['id']:x['name']for x in r['rows'][0]['squad']}
    index={(x['kind'],x['stage']):x for x in r['rows']}
    first=index['behoud','opening']
    assert first['annual']-first['capacity']==choice['gap']
    assert first['level']>1
    assert [x['id']for x in sorted((p for p in first['squad']if p['available']and not p.get('reserved') and not p['listed'] and p['owner']==team),key=lambda p:-p['weekly'])[:len(offered)]]==list(policy)
    for check in r['checks']:
        stage=check['stage']
        a=index['behoud',stage]
        b=index['herbouw',stage]
        assert check['annual']==b['annual']-a['annual']
        assert check['cash']==b['cash']-a['cash']
        assert check['tx']==(b['tx']==a['tx'])
        assert a['day']==b['day']and a['year']==b['year']
        for x in (a,b):
            assert x['players']==len(x['squad'])and x['margin']==x['capacity']-x['annual']
            case=dict(plan=x['kind'],moment=stage,jaar=x['year'],dag=x['day'])
            annual.append(dict(**case,klasse=x['level'],laatst_behaalde_plek=x.get('rank'),kas=x['cash'],
              loon_op_jaarbasis=x['annual'],looncapaciteit=x['capacity'],ruimte=x['margin'],uitbetaald=x['wagePaid'],
              spelers=x['players'],eigendom=x['owned'],vijf_sterksten=x['top5'],buiten_vijf=' / '.join(map(str,x['bench'])),
              vertrekverzoek=x['wishes'],sportief_dossier=x['sporting'],transfers=x['transferSales'],aankoop=x['purchases'],
              inschrijving_verwerkt=int(x['registered']),teruggetrokken=int(x['withdrawn']),uitgesloten=int(x['excluded'])))
            for key,amount in x['ledger'].items():
                ledger.append(dict(**case,post=key,tot_nu=amount))
            for p in x['squad']:
                history.append(dict(**case,id=p['id'],speler=p['name'],land=p.get('origin'),tweede_land=p.get('family'),loyaliteit=p['loyal'],ambitie=p['ambition'],
                 gebondenheid=p['home'],zekerheid=p['security'],loonbelang=p['money'],gevoel=p.get('feel'),uitgangsgroep=int(p['id']in tags),aangeboden_in_proef=int(p['id']in policy),
                 verhuurder=p['owner']if p['owner']!=team else None,niveau=p['score'],leeftijd=p['age'],wekelijks=p['weekly'],
                 seizoenen=p['remaining'],rol=p.get('role'),stemming=p['mood'],sportief_dossier=int(p['sporting']),verzoek=p.get('request'),
                 te_koop=int(p['listed']),interesse=' '.join(p['interest']),verlaging_bij_degradatie=int(p['relegation']),
                 cluboptie=int(p['option']),afkoopsom=p.get('clause'),stap_hoger=int(p['step']),vooraf_getekend=p.get('reserved')))
                for e in p['events']:
                    if e[0]<year or e[2]in ('Prijs','Debuut'):continue
                    record=dict(plan=x['kind'],jaar=e[0],dag=e[1],id=p['id'],speler=p['name'],soort=e[2],club=e[3],
                     bedrag=round(e[4]*1000),toelichting=e[5])
                    if record not in signals:signals.append(record)
            if stage in ('einde','voorwedstrijd'):
                for y,d,p,name,old,new,fee,what,level,*_ in reversed(x['tx']):
                    assert y==x['year']and team in (old,new)
                    moves.append(dict(plan=x['kind'],jaar=y,dag=d,id=p,speler=name,van=old,naar=new,bedrag=round(fee*1000),soort=what,niveau=level))
    for plan in ('behoud','herbouw'):
        original=index[plan,'opening']
        for p in original['squad']:
            if p['id'] in policy:
                assert p['weekly']==policy[p['id']]['weekly']
                if plan=='herbouw':assert p['listed']
        for season in (year,year+1):
            games=[x for x in r['games']if x['kind']==plan and x['season']==season and not x.get('forfeit')]
            assert games
            for match in games if season==year else games[:1]:
                head=dict(plan=plan,jaar=season,dag=match['day'],duel=match['id'],tegen=match['opponent'])
                entries=match['entries']
                starters=[p for p in entries if p['start']]
                assert len(starters)==5 and len(entries)==5+match['bank']
                assert abs(sum(p['rating']for p in starters)/5-match['starting'])<.001
                home=int(match['home'])
                matches.append(dict(**head,thuis=home,klasse=match['type'],voor=match['score'][1-home],tegen_doelen=match['score'][home],
                   basis=match['starting'],speelsterkte=match['effective'],fitheid=match['fit'],bank=match['bank'],
                   bankniveaus=' / '.join(str(p['rating'])for p in entries if not p['start']),afwezig=len(match['unavailable'])))
                for p in entries:
                    appearances.append(dict(**head,id=p['id'],speler=p['name'],niveau=p['rating'],basis=int(p['start']),minuten=p['minutes']))
    ask=[]
    for p in costs['observed']:
        ask.append(dict(plan='behoud'if p['kind']=='referentie'else p['kind'],jaar=p['year'],dag=p['day'],
           club=p['club'],id=p['id'],speler=p['name'],niveau=p['score'],jaren=p['years'],weekloon=p['wage'],
           open_aanbod=int(p['available']),verkoopbereid=int(p['listed']),afkoop=p['release'],vraagprijs=p['ask'],ondergrens=p['floor'],
           ruimste_koper=p['maximum']['name'],maximaal_bedrag=p['maximum']['limit'],kopers_met_budget=p['meet'],
           gesprek_mogelijk=p['canSpeak'],live_belangstelling=len(p['interest'])))
    assert all(any(x['id']==p and x['dag']==d and x['plan']==plan for x in ask)
        for p in policy for d in (0,17,22,27,164,172)for plan in ('behoud','herbouw'))
    out.mkdir(parents=True,exist_ok=True)
    for name,q in [('clubs',annual),('speler',history),('overgang',moves),('boek',ledger),('besluit',signals),
                   ('wedstrijd',matches),('minuten',appearances),('vraagprijs',ask)]:
        write(out,name,q)
    proof=dict(**proof,controls=r['checks'],tweede_seizoen=r['totals'],eerste_duel=r['follow'])
    (out/'controle.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False)+'\n')
    print(len(annual),len(history),len(moves),len(matches),len(appearances),len(ask))


if __name__=='__main__':
    review(*map(Path,sys.argv[1:]))
