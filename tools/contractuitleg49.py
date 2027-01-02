"""Vergelijk vaste rechten bij de huidige werkgever en de eerste loonschaal.

Gebruik python3 tools/contractuitleg49.py BRON UIT JAAR [...] na contractbasis49.mjs
en contractenbron49.py. Alleen getekende afspraken worden als verlenging geteld.
"""
from pathlib import Path
from statistics import median
from collections import Counter,defaultdict
from decimal import Decimal
import csv
import gzip
import json
import sys


def load(file):
    with gzip.open(file,'rt',encoding='utf-8') as stream:
        return json.load(stream)


def save(path,name,rows):
    data=list(rows)
    if not data:
        return
    path.mkdir(parents=True,exist_ok=True)
    with (path/f'{name}.csv').open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.DictWriter(f,fieldnames=data[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(data)


def money(x):
    return int(round(Decimal(str(x or 0))*1000))


def direction(delta):
    return 'lager' if delta<0 else 'hoger' if delta>0 else 'gelijk'


def ageclass(n):
    return '17-22' if n<23 else '23-28' if n<29 else '29-32' if n<33 else '33+'


def term_kind(x):
    if x['years']>x['contract']:
        return 'langer'
    return 'even lang' if x['years']==x['contract'] else 'korter'


def rank(x):
    return 't/m 49' if x<50 else '50-59' if x<60 else '60-69' if x<70 else '70-79' if x<80 else '80-89' if x<90 else '90+'


VARIABLES=('appearance','goal28','title28','europe28','promotion')


def clauses(e,job):
    # De archiefwaarnemer bewaart alle zeven getallen of helemaal niets.
    # Een niet bewaarde variabele vergoeding is geen bewezen nulpremie.
    if 'terms49' in e:
        for x in ('terms49','previousTerms49'):
            assert all(k in e[x] for k in VARIABLES+('adjust','extend'))
        return e['terms49'],e['previousTerms49'],'ondertekening'
    if job is not None:
        return job.get('terms')or{},None,'tussenstand'
    return None,None,'onbekend'


def matchpay(games,club,day,cutoff,terms,prior):
    # De clubhouder is de betaler, ook bij tijdelijke uitlening.
    # De minuutgrens geldt op de ongeronde klok. Speelminuten bij
    # de huurder blijven apart van de eigen speelminuten.
    rows=[m for m in games if day<=m[1]<cutoff and m[2]>0 and
          (m[7] if len(m)>7 else m[0])==club]
    own=[m for m in rows if m[0]==club]
    known=bool(rows) and all(len(m)>7 and m[5] is not None and m[6] is not None for m in rows)
    goals=sum(m[5]for m in rows)if known else None
    enough=sum(m[2]>=20 for m in rows)
    def value(x):
        if not known or x is None:
            return None
        return enough*money(x.get('appearance'))+goals*money(x.get('goal28'))
    actual=sum(money(m[6])for m in rows)if known else None
    return dict(premieduels=len(rows),waarvan_uitgeleend=len(rows)-len(own),doelpunten=goals,
                betaalde_wedstrijdpremie=actual,berekende_wedstrijdpremie=value(terms),
                oude_voorwaarden_bij_dezelfde_inzet=value(prior))


def rows_for(d,source):
    year=d['year']
    assert (source['build'],source['year'])==(d['build'],year)
    parts=d['parts']
    assert parts[0]==0 and parts[-1]==1 and parts==sorted(parts)
    jobs={}
    seen=defaultdict(list)
    stages=d['halves']
    clubs={t['id']:t for t in stages[0]['clubs']}
    for stage in stages:
        for x in stage['positions']:
            seen[x['id']].append((stage,x))
            if x.get('signed'):
                t,y,day,n,role=x['signed']
                if y==year:
                    jobs.setdefault((x['id'],t,day),x)
    choices={(x['player'],x['club'],x['day']):x for x in source['choices']}
    spells=defaultdict(list)
    not_renewed=[]
    for e in source['deals']:
        p,t,day=e['player'],e['club'],e['day']
        # Een huurder die aansluitend koopt, blijft zijn naam op de kaart
        # houden. De bestaande werkgever is dan wel degelijk een ander.
        if not e.get('match'):
            loans=[(s,x)for s,x in seen[p] if s['year']==year and s['day']<=day and
                   x['club']==t and x.get('owner') and x['owner']!=t]
            assert loans,(year,p,t,day)
            not_renewed.append(dict(jaar=year,speler=p,dag=day,van=loans[-1][1]['owner'],naar=t))
            continue
        assert e['possible']==1 and e['match']['oldYears']==e['contract'],(year,p,t,day)
        spells[p,t].append(e)
    results=[]
    for (p,t),offers in sorted(spells.items()):
        offers.sort(key=lambda e:(e['day'],e['order']))
        facts=seen[p]
        name=next((x['name']for s,x in facts),p)
        opening=next((x for s,x in facts if s['stage']=='0' and x['club']==t),{})
        following=next((x for s,x in facts if s['stage']=='volgend' and x['club']==t),{})
        for idx,e in enumerate(offers):
            day=e['day']
            job=jobs.get((p,t,day))
            annual=52*money(e['previous'])
            rate=52*money(e['weekly'])
            payload=e['match']
            terms,prior,origin=clauses(e,job)
            if idx:
                earlier=offers[idx-1]
                assert earlier['day']<day and earlier['weekly']==e['previous'] and earlier['years']==e['contract'],(year,t,p,day)
            if job:
                assert job['signed'][3:]==[e['years'],e['role']],(year,p,t,day)
            cutoff=next((r['day']for r in source['events'] if r['player']==p and r['order']>e['order']),173)
            old_minutes=[m for m in source['minutes'].get(p,[]) if m[0]==t and m[1]<day]
            later=[m for m in source['minutes'].get(p,[]) if m[0]==t and day<=m[1]<cutoff]
            n=sum(m[2]>=20 for m in later)
            before=round(sum(m[2]for m in old_minutes),3)
            minutes=round(sum(m[2]for m in later),3)
            ratio=parts[day]
            oldcash=annual*(e['contract']-ratio)
            extra=(e['years']-e['contract'])*rate
            signing=money(e.get('signing'))
            commitment=rate*(e['years']-ratio)+signing
            change=(rate-annual)*(e['contract']-ratio)
            assert abs((commitment-oldcash)-(change+signing+extra))<.001
            oldrole=payload['oldRole']
            assert oldrole in range(8) and e['role'] in range(8)
            choice=choices.get((p,t,day))
            pressure=payload.get('pressure')or 0
            arrears=money(payload.get('arrears'))
            difficulty=(money(payload.get('cash'))<0 or arrears>0 or (payload.get('watch')or 0)>=2)
            review=payload.get('review') or {}
            blocked=sum(review.get(k)or 0 for k in ('policy','funding','signing'))
            variants=review.get('variants44')
            earlier=variants if variants is not None else []
            expensive=[v for v in earlier if v.get('decision')in ('signing','funding','policy')
                and v.get('years')==e['years'] and v.get('role')==e['role'] and v.get('weekly') is not None]
            higher=[v for v in expensive if money(v['weekly'])>money(e['weekly'])]
            barrier=next((v for v in higher if v.get('decision')=='funding'),None)
            bonus=None if terms is None else int(any(terms.get(k) for k in ('appearance','goal28','title28','europe28','promotion')))
            recorded=matchpay(source['minutes'].get(p,[]),t,day,cutoff,terms,prior)
            # Een uitbetaler is nooit een andere club dan de werkgever.
            # Minuten uit een latere huur worden niet bij deze telling opgeteld.
            results.append(dict(jaar=year,dag=day,speler=p,naam=name,club=t,naam_club=clubs[t]['name'],
                klasse=clubs[t]['level'],leeftijd=e['age'],niveau=e['rating'],referentie=money(e['reference']),
                eerste=int(idx==0),laatste=int(idx==len(offers)-1),aantal=len(offers),oud_jaar=annual,nieuw_jaar=rate,
                verschil=rate-annual,looptijd_oud=e['contract'],looptijd_nieuw=e['years'],lengte=term_kind(e),
                rol_oud=oldrole,rol_nieuw=e['role'],rol=direction(e['role']-oldrole),
                vooruitzicht_oud=d['target'][oldrole],vooruitzicht_nieuw=d['target'][e['role']],
                reserve=money(payload.get('cash')),achterstand=arrears,toezicht=payload.get('watch')or 0,
                financiele_druk=int(difficulty),druk=pressure,afgewezen_varianten=blocked,
                geweigerd_beleid=review.get('policy')or 0,geweigerd_tekengeld=review.get('signing')or 0,
                geweigerd_dekking=review.get('funding')or 0,varianten_bewaard=int(variants is not None),
                hoger_geweigerd_bij_dezelfde_rol_en_duur=int(bool(higher))if variants is not None else None,
                verschil_geweigerd_jaarloon=52*(money(barrier['weekly'])-money(e['weekly']))if barrier else None,
                afgewezen_vooruit=money(barrier.get('fee'))if barrier else None,
                afgewezen_reden=barrier.get('reason')if barrier else None,
                verzoek=payload.get('request'),rivalen=len(payload.get('rivals')or[]),voorcontract=int(bool(choice and choice.get('kept'))),
                tekengeld=signing,voorheen=round(oldcash),contractwaarde=round(commitment),
                op_resterende_duur=round(change),nieuwe_seizoenen=extra,
                met_tekengeld=round(change+signing),jaarequivalent_extra=round(signing/(e['years']-ratio)),
                premiebron=origin,**recorded,
                oude_premie_aanwezig=int(any(prior.get(k)for k in VARIABLES))if prior is not None else None,
                premie_aanwezig=bonus,inzetpremie=money(terms.get('appearance')) if terms is not None else None,
                voorwaardelijk=','.join(k for k in ('appearance','goal28','title28','europe28','promotion') if terms.get(k))if terms is not None else None,
                **{k:money(terms.get(k))if terms is not None else None for k in VARIABLES},
                **{'vorige_'+k:money(prior.get(k))if prior is not None else None for k in VARIABLES},
                niveauclausule=int(bool(terms.get('adjust')))if terms is not None else None,
                cluboptie=int(bool(terms.get('extend')))if terms is not None else None,
                starts=sum(m[3]for m in later),minuten_ervoor=before,minuten_daarna=minutes,inzet_minimaal_twintig=n,
                verdiend_bij_de_club=n*money(terms.get('appearance'))if terms is not None else None,
                startweek=opening.get('rate'),volgende_week=following.get('rate'),volgend_niveau=following.get('rating'),
                loon_herzien=direction(rate-annual)))
    return results,not_renewed


def group_by(items,fn):
    groups=defaultdict(list)
    for x in items:groups[fn(x)].append(x)
    return sorted(groups.items())


def grouping(year,cases):
    for name,key in [('totaal',lambda x:'alle'),('leeftijd',lambda x:ageclass(x['leeftijd'])),
                     ('niveau',lambda x:rank(x['niveau'])),('klasse',lambda x:x['klasse']),
                     ('rol',lambda x:x['rol']),('duur',lambda x:x['lengte']),
                     ('dag',lambda x:'start' if x['dag']<=26 else 'slot' if x['dag']>=164 else 'competitie'),
                     ('druk',lambda x:x['financiele_druk']),('nummer',lambda x:'eerste'if x['eerste']else 'opnieuw')]:
        for label,sub in group_by(cases,key):
            for direction_,q in group_by(sub,lambda x:x['loon_herzien']):
                def total(k):return sum(x[k]or 0 for x in q)
                yield dict(jaar=year,maatstaf=name,groep=label,loon=direction_,aantal=len(q),
                    voor=total('oud_jaar'),na=total('nieuw_jaar'),verschil=total('verschil'),
                    tekengeld=total('tekengeld'),nieuw_vast=total('contractwaarde'),oud_vast=total('voorheen'),
                    resterende_looptijd=total('op_resterende_duur'),extra_jaren=total('nieuwe_seizoenen'),
                    langer=sum(x['lengte']=='langer'for x in q),zwaardere_rol=sum(x['rol']=='hoger'for x in q),
                    lichtere_rol=sum(x['rol']=='lager'for x in q),druk=total('financiele_druk'),
                    concreet_obstakel=sum(x['afgewezen_varianten']>0 for x in q),
                    beleid=sum(x['geweigerd_beleid']>0 for x in q),vooruit=sum(x['geweigerd_tekengeld']>0 for x in q),
                    dekking=sum(x['geweigerd_dekking']>0 for x in q),varianten_bewaard=total('varianten_bewaard'),
                    hoger_afgewezen=total('hoger_geweigerd_bij_dezelfde_rol_en_duur'),
                    hoger_onvoldoende_dekking=sum(x['verschil_geweigerd_jaarloon']is not None for x in q),
                    met_premie=total('premie_aanwezig'),premie_onbekend=sum(x['premie_aanwezig']is None for x in q),
                    verdiende_inzetpremie=total('verdiend_bij_de_club'),
                    premies_op_handtekening=sum(x['premiebron']=='ondertekening'for x in q),
                    rechtstreeks_geboekt=sum(x['betaalde_wedstrijdpremie']is not None for x in q),
                    betaalde_wedstrijdpremie=total('betaalde_wedstrijdpremie'),
                    oude_voorwaarden_bij_dezelfde_inzet=total('oude_voorwaarden_bij_dezelfde_inzet'),
                    tekengeld_dekt_daling=sum(direction_=='lager'and x['met_tekengeld']>=0 for x in q),
                    meer_zekerheid=sum(x['contractwaarde']>x['voorheen'] for x in q),
                    nieuwe_minuut=sum(x['minuten_daarna']>0 for x in q),
                    minuten=round(total('minuten_daarna'),3))


def start(stage):
    year=stage['year']
    tagged=[]
    for x in stage['positions']:
        if x.get('owner'):
            source='huur'
        elif not x.get('signed'):
            source='zonder nieuwe ondertekening'
        else:
            source='contract uit S'+str(x['signed'][1])
        tagged.append({**x,'source':source})
    for key,fn in [('totaal',lambda x:'alle'),('leeftijd',lambda x:ageclass(x['age'])),
                   ('niveau',lambda x:rank(x['rating'])),('vaste rol',lambda x:x['role']),
                   ('klasse',lambda x:x['level']),('generatie',lambda x:x['source']),
                   ('duur',lambda x:x['years'])]:
        for label,players in group_by(tagged,fn):
            def annual(k):return 52*sum(p[k]or 0 for p in players)
            yield dict(opening=year,kenmerk=key,groep=label,spelers=len(players),feitelijk=annual('rate'),
                nieuwe_inschatting=annual('fresh'),behoud_rol=annual('sameRole'),grondslag=annual('base'),
                loonreferentie=annual('reference'),referentie_bekend=sum(p['reference'] is not None for p in players),
                lager=sum(p['rate']<p['sameRole'] for p in players),
                ouder_contract=sum(bool(p.get('possible'))and 0 not in p['possible']for p in players),
                mediaan_jaar=52*median(p['rate']for p in players))


def analyze(src,out,years):
    summary=[]
    agreements=[]
    samples=[]
    exceptions=[]
    buildup=[]
    old=None
    for year in years:
        d=load(src/f'contractbasis-{year}.json.gz')
        e=load(src/f'contractenbron-{year}.json.gz')
        if old is not None:
            assert d['build']==old['build'] and year==old['year']+1
            assert d['halves'][0]['positions']==old['halves'][-1]['positions']
        old=d
        samples.extend(start(d['halves'][0]))
        rows,others=rows_for(d,e)
        exceptions.extend(others)
        agreements.extend(rows)
        summary.extend(grouping(year,rows))
        first=[x for x in rows if x['eerste']]
        last=[x for x in rows if x['laatste']]
        before=sum(x['oud_jaar']for x in first)
        after=sum(x['nieuw_jaar']for x in last)
        assert len(first)==len(last) and after-before==sum(x['verschil']for x in rows)
        buildup.append(dict(jaar=year,berekening=d['build'],akkoorden=len(rows),werkrelaties=len(first),
            herhaald=sum(x['aantal']>1 for x in first),voor=before,na=after,verschil=after-before,
            alle_voor=sum(x['oud_jaar']for x in rows),alle_na=sum(x['nieuw_jaar']for x in rows),
            variabel_onbekend=sum(x['premie_aanwezig']is None for x in rows),na_huur=len(others)))
        print(year,len(rows),len(first),before,after,len(others),flush=True)
    samples.extend(start(old['halves'][-1]))
    for name,data in [('verlengingen',agreements),('loonverschil',summary),('loonoverzicht',buildup),
                      ('beginlonen',samples),('huur_naar_koop',exceptions)]:
        save(out,name,data)


if __name__=='__main__':
    analyze(Path(sys.argv[1]),Path(sys.argv[2]),list(map(int,sys.argv[3:])))
