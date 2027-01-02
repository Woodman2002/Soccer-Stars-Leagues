"""Controleer de gevoeligheid van de oorspronkelijke paren voor selectie achteraf.

python3 tools/vergelijkclubs49.py BRONNEN VERGELIJKING UIT
Dezelfde bronparen als economischegevolgen49. Nieuwe tabellen in een eigen map.
"""
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
from statistics import median
import sys
from economischegevolgen49 import BASE,read_clubs,occurrences,compare,distance,matches
from geldverloop49 import rows,write

OUTCOMES='rechten sponsor duels_geld premie_eu europa_thuis direct_eu baten spelersloon regulier kas_slot'.split()


def alternatives(kind,t,o,p):
    # De overgang naar Europees voetbal is zelf de gebeurtenis. We kiezen
    # niet óók op de latere eindkas, divisie of overleving van de ander.
    if t['klasse']!=o['klasse']or t['id']==o['id']:return False
    if kind=='inschrijving gemist':return bool(o['inschrijving'])
    if kind=='faillissement':return not o['boedel']
    if not o['inschrijving']or o['boedel']:return False
    if kind=='licentie geweigerd':
        return 'geweigerd'not in str(o['jaarbesluit'])and bool(o['promotie'])
    if kind=='Europa erbij':return not o['europa']and not p['europa']
    if kind=='Europa weggevallen':return bool(o['europa']and p['europa'])
    return o['klasse']==o['volgend']


def choose(t,candidates):
    local=[o for o in candidates if o['land']==t['land']]
    chosen=local or candidates
    other=min(chosen,key=lambda x:(distance(t,x),x['id']),default=None)
    scope='eigen land' if local else 'andere landen' if candidates else 'geen'
    return other,scope,chosen


def inspect(data,stop):
    groups=defaultdict(list)
    for (year,_),t in data.items():groups[year,t['klasse']].append(t)
    for x in matches(data,stop):
        year=x['jaar'];kind=x['gebeurtenis'];id=x['id']
        t=data[year,id];a=data[year+1,id]
        def following(o):return data[year+1,o['id']]
        pool=groups[year,t['klasse']]
        # Eerst uitsluitend de kennis van een faillissement in het volgende
        # seizoen wegnemen. Elke overige reden om een club te kiezen blijft.
        no_survival=[o for o in pool if compare(kind,t,a,o,{**following(o),'boedel':0})]
        check,_,_=choose(t,no_survival)
        # Vervolgens ook de eis aan de latere speelklasse loslaten.
        broader=[o for o in pool if alternatives(kind,t,o,following(o))]
        o,field,options=choose(t,broader)
        record=dict(jaar=year,gebeurtenis=kind,id=id,club=t['club'],land=t['land'],klasse=t['klasse'],
            volgende=a['klasse'],europa=t['europa'],europa_na=a['europa'],
            ander_volgende=o and following(o)['klasse'],ander_europa=o and o['europa'],
            ander_europa_na=o and following(o)['europa'],boedel=t['boedel'],boedel_na=a['boedel'],oorspronkelijk=x['ander_id'],
            eerdere_naam=x['ander'],eerder_land=x['ander_land'],
            eerder_volgende=data[year+1,x['ander_id']]['klasse']if x['ander_id']else None,
            inclusief_latere_uitval=check and check['id'],vergelijking=o and o['id'],naam=o and o['club'],
            herkomst=field,keuze=len(options),andere_klasse=o and int(following(o)['klasse']!=a['klasse']),
            ander_boedel=o and o['boedel'],ander_boedel_na=o and following(o)['boedel'],
            afstand=o and round(distance(t,o),6),vooraf=int(year>1 and bool(o)))
        prev=data.get((year-1,id))
        peer_prev=data.get((year-1,o['id']))if o else None
        for key in BASE:
            record['eigen_'+key]=t[key]
            record['ander_'+key]=o and o[key]
        for k in OUTCOMES:
            diff=a[k]-t[k]
            record['eigen_mutatie_'+k]=diff
            record['eerst_'+k]=(x['verschil_premie_eu']+x['verschil_europa_thuis']if x['ander_id']else None)if k=='direct_eu'else x['verschil_'+k]
            record['paar_'+k]=diff-(following(o)[k]-o[k])if o else None
            record['veld_'+k]=diff-median([following(z)[k]-z[k]for z in options])if options else None
            record['ervoor_'+k]=(t[k]-prev[k])-(o[k]-peer_prev[k])if prev and o else None
        yield record


def med(items,k):
    values=[x[k]for x in items if x[k]is not None]
    return median(values)if values else None


def summary(records):
    groups=defaultdict(list)
    for r in records:
        scopes=['alle',r['herkomst']]
        if r['vergelijking']:
            if r['klasse']==r['volgende']==r['ander_volgende']:scopes.append('beide in dezelfde klasse gebleven')
            if not any(r[k]for k in ('europa','europa_na','ander_europa','ander_europa_na')):
                scopes.append('beide zonder Europa')
        for scope in scopes:
            groups[r['gebeurtenis'],scope].append(r)
    for (kind,scope),rs in sorted(groups.items()):
        matched=[x for x in rs if x['vergelijking']]
        shared=[x for x in matched if x['oorspronkelijk']]
        earlier=[x for x in matched if x['vooraf']]
        row=dict(gebeurtenis=kind,groep=scope,gevallen=len(rs),met_paar=len(matched),
            zonder_paar=len(rs)-len(matched),eerder_paar=sum(bool(x['oorspronkelijk'])for x in rs),
            ander_na_uitval=sum(x['oorspronkelijk']!=x['inclusief_latere_uitval']for x in rs),
            ander_na_klasse=sum(x['inclusief_latere_uitval']!=x['vergelijking']for x in rs),
            dezelfde_doelgroep=len(shared),ander_land=sum(x['herkomst']=='andere landen'for x in matched),
            in_andere_klasse=sum(x['andere_klasse']for x in matched),unieke_tegenpartijen=len({x['vergelijking']for x in matched}),
            met_verleden=len(earlier),uitval=sum(x['boedel_na']for x in rs),uitval_ander=sum(x['ander_boedel_na']for x in matched),
            afstand=med(matched,'afstand'))
        for k in OUTCOMES:
            for label,key,where in [('paar','paar',matched),('veld','veld',matched),
                   ('eerst','eerst',shared),('zelfde','paar',shared),
                   ('voor','ervoor',earlier),('na','paar',earlier)]:
                row[label+'_'+k]=med(where,key+'_'+k)
        yield row


def calculate(source,folder,dest):
    dest.mkdir(exist_ok=True,parents=True)
    data=read_clubs(source,folder)
    n=max(y for y,id in data)
    assert len(data)==272*n and n>=2
    for r in data.values():
        r['direct_eu']=r['premie_eu']+r['europa_thuis']
    table=list(inspect(data,n))
    original=rows(folder/'gebeurtenissen.csv')
    key=lambda x:(x['jaar'],x['gebeurtenis'],x['id'])
    assert {key(x):x['ander_id']for x in original}=={key(x):x['oorspronkelijk']for x in table}
    totals=list(summary(table))
    write(dest/'paren.csv',table)
    write(dest/'gevoeligheid.csv',totals)
    files=[source/'clubs49.csv',folder/'clubs.csv',folder/'gebeurtenissen.csv']
    stamp=rows(source/'totalen49.csv')
    assert len({x['worker']for x in stamp})==1
    write(dest/'bron.csv',[dict(jaar=n,worker=stamp[0]['worker'],bestand=p.name,
        sha256=sha256(p.read_bytes()).hexdigest())for p in files])
    for x in totals:
        if x['groep']=='alle':
            print(x['gebeurtenis'],*[x[k]for k in ('gevallen','met_paar','eerder_paar','ander_na_uitval','ander_na_klasse',
               'eerst_baten','zelfde_baten','paar_baten','veld_baten','eerst_direct_eu','zelfde_direct_eu','paar_direct_eu')])


if __name__=='__main__':calculate(*map(Path,sys.argv[1:]))
