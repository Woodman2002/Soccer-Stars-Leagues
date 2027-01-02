"""Vergelijk vaste rechten, tijdelijke dekking en gerealiseerde koopsommen.

Lees alleen de metingen van prijsoorzaak49, zomerrecht49 en koopuitkomst49.
Controleer per prijsstap en per verkoop de herkomst van de gebruikte bedragen.
"""
import csv
import gzip
import json
from collections import Counter
from pathlib import Path
from statistics import median
import sys


def load(file):
    with gzip.open(file, 'rt', encoding='utf-8') as stream:
        return json.load(stream)


def save(path, name, rows):
    if not rows:
        raise ValueError(f'Geen rijen voor {name}')
    path.mkdir(parents=True, exist_ok=True)
    with (path / f'{name}.csv').open('w', encoding='utf-8-sig', newline='') as stream:
        writer=csv.DictWriter(stream, fieldnames=list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def category(x):
    return 'doorlopend' if x['years']>1 else 'optie' if x['extension'] else 'aflopend'


def change_key(x):
    steps=set(x['changed'])
    active=[]
    if 'herstel' in steps:
        active.append('beschikbaarheid')
    if steps.intersection(('huurafloop','einderecht','overdracht','geenrisico')):
        active.append('vertrek')
    if 'aanwinsten' in steps:
        active.append('aankomst')
    if 'optie' in steps:
        active.append('optie')
    if not active:
        raise ValueError(x)
    return '+'.join(active)


def prices(doc):
    impacts=[]
    classes=[]
    for group in doc['totals']:
        year=group['year']
        rows=[x for x in doc['rows'] if x['year']==year]
        assert len(rows)==len(set(x['id'] for x in rows))==group['players']
        for x in rows:
            assert x['asks'][0]==x['prior']['ask'] and x['asks'][-1]==x['actual']['ask']
            assert x['changed']==[s for i,s in enumerate(doc['steps']) if i and x['asks'][i]!=x['asks'][i-1]]
        different=[x for x in rows if x['prior']['ask']!=x['actual']['ask']]
        assert len(different)==group['changed']
        changes=Counter(change_key(x) for x in different)
        for key,n in sorted(changes.items()):
            impacts.append(dict(jaar=year,wijziging=key,aantal=n))
        for kind in ('aflopend','optie','doorlopend'):
            held=[x for x in rows if category(x)==kind]
            focused=[x for x in different if category(x)==kind]
            if not held:
                continue
            def middle(f):
                return median(f(x)for x in focused) if focused else ''
            up=sum(x['prior']['ask']<x['actual']['ask'] for x in focused)
            classes.append(dict(jaar=year,recht=kind,bekeken=len(held),gewijzigd=len(focused),
                hoger=up,lager=len(focused)-up,oude_vraag=middle(lambda x:x['prior']['ask']),
                nieuwe_vraag=middle(lambda x:x['actual']['ask']),
                oud_promille=middle(lambda x:round(1000*x['prior']['ask']/x['value'])),
                nieuw_promille=middle(lambda x:round(1000*x['actual']['ask']/x['value'])),
                optiebasis=sum(x['actual']['option']for x in held),
                prijsstap_optie=sum('optie'in x['changed']for x in focused)))
    return impacts,classes


def proceeds(deals,case,year,kind,available=''):
    assert all(x['net']==x['fee']-x['share']for x in deals)
    # Het laatste deel van de lopende loonweek kan onafgerond zijn.
    assert all(abs(x['committed']-x['sign']-x['fee']-x['wages'])<=1 for x in deals)
    assert all(abs(x['pay']*52*(1-x['portion']+x['years'])-x['wages'])<=.51 for x in deals)
    def total(k):
        return sum(x[k] for x in deals)
    prices=[1000*x['fee']/x['value'] for x in deals]
    return dict(pad=case,jaar=year,recht=kind,beschikbaar=available,overgestapt=len(deals),marktwaarde=total('value'),
                transfersom=total('fee'),doorverkoop=total('share'),verkoper_netto=total('net'),
                loonrest_bespaard=total('saved'),tekengeld=total('sign'),basisloon=total('wages'),
                koper_vast=total('committed'),prijs_promille=round(median(prices))if prices else '')


def summer(docs,case):
    rows=[]
    assert len(set((doc['reference'],doc['round'])for doc in docs))==1
    for doc in docs:
        for cls in ('aflopend','optie','doorlopend'):
            def include(x):
                return category(dict(years=x['oldYears'],extension=x['option']))==cls
            rights=[x for x in doc['all'] if include(x)]
            sold=[x for x in doc['sales'] if include(x)]
            if rights:
                rows.append(proceeds(sold,case,doc['year'],cls,len(rights)))
    return rows


def pair(ref,trial,archive):
    assert [ref['kind'],trial['kind']]==['referentie','aanpassing']
    assert ref['reference']==trial['reference']==archive['reference']
    assert ref['trial']==trial['trial']
    assert ref['round']==trial['round']==archive['round']
    def key(x):
        return (x['day'],x['pid'],x['seller'],x['buyer'])
    reference={(x['day'],x['id'],x['club'],x['to']):x for x in archive['sales'] if not x['external']}
    matched=set()
    early=[]
    totals=[]
    details=[]
    for d in (ref,trial):
        year=archive['year']
        assert [x['day']for x in d['days']]==list(range(164,173))
        assert not any(x['type']=='Transfer' and not x['matched'] for x in d['sales'])
        early.append(sorted((key(x),x['fee'],x['sign'],x['wages']) for x in d['deals'] if x['earlier']))
        for cat in ('eerder getekend','aflopend','optie','doorlopend'):
            def include(x):
                if x['earlier']:
                    return cat=='eerder getekend'
                return category(dict(years=x['oldYears'],extension=x['option']))==cat
            deals=[x for x in d['deals'] if include(x)]
            row=proceeds(deals,d['kind'],year,cat)
            row.update(uitgesteld=sum(x['late'] for x in deals),uitbetaald=sum(x['today'] for x in deals),
                       direct_koper=sum(x['buyerNow'] for x in deals),voorwaardelijk=sum(x['conditional'] for x in deals))
            totals.append(row)
            for x in deals:
                assert x['buyerNow']==x['fee']-x['late']+x['sign']
                assert x['today']==x['net']-x['late']
                if d['kind']=='referentie' and key(x) in reference:
                    old=reference[key(x)]
                    for field in ('fee','share','years','pay','sign','wages','committed'):
                        assert x[field]==old[field],(key(x),field,x[field],old[field])
                    matched.add(key(x))
                if cat not in ('aflopend','optie'):
                    continue
                pre=x.get('pre',{})
                details.append(dict(pad=d['kind'],speler=x['name'],dag=x['day'],van=x['oldClub'],naar=x['newClub'],
                    recht=cat,marktwaarde=x['value'],bedrag=x['fee'],verkoper=x['net'],besparing=x['saved'],
                    tekenpremie=x['sign'],wekelijks=x['pay'],jaren=x['years'],koper=x['committed'],
                    voorcontract=pre.get('cost',''),voorstel_geldig=pre.get('valid',''),
                    wil_wachten=pre.get('wait',''),reden=pre.get('reason','')))
    assert matched==set(reference)
    assert early[0]==early[1]
    return totals,details


def paired_sales(ref,trial):
    def pairs(d):
        records={}
        for x in d['deals']:
            if x['earlier']:
                continue
            key=x['pid'],x['seller'],x['buyer']
            assert key not in records
            records[key]=x
        return records
    before,after=pairs(ref),pairs(trial)
    for k in sorted(before.keys() & after.keys()):
        old,new=before[k],after[k]
        yield dict(speler=k[0],naam=old['name'],verkoper=old['oldClub'],koper=old['newClub'],
                   dag_oud=old['day'],dag_nieuw=new['day'],prijs_oud=old['fee'],prijs_nieuw=new['fee'],
                   begroting_oud=old['committed'],begroting_nieuw=new['committed'],
                   loon_oud=old['pay'],loon_nieuw=new['pay'],jaren_oud=old['years'],jaren_nieuw=new['years'])


def main(args):
    src,out=map(Path,args[:2])
    measurements=[load(path) for path in sorted(src.glob('verkoop-*.json.gz'),key=lambda p:int(p.stem.split('-')[-1].split('.')[0]))]
    if len(args)>2:
        save(out,'zomeromzet',summer(measurements,args[2]))
        return
    doc=load(src/'prijsstappen.json.gz')
    assert all(m['reference']==doc['reference'] for m in measurements)
    effects,clubs=prices(doc)
    save(out,'prijsstappen',effects)
    save(out,'prijsrechten',clubs)
    save(out,'zomeromzet',summer(measurements,'referentie'))
    ref=load(src/'koopsom-referentie-1.json.gz')
    trial=load(src/'koopsom-aanpassing-1.json.gz')
    assert trial['trial']==doc['trial']
    totals,details=pair(ref,trial,measurements[0])
    save(out,'koopsommen',totals)
    save(out,'gelijke_kopen',list(paired_sales(ref,trial)))
    if details:
        save(out,'aflopende_kopen',details)


if __name__=='__main__':
    main(sys.argv[1:])
