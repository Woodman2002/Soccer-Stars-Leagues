"""Vergelijk werkelijk ingediende biedingen en getekende arbeidsvoorwaarden."""
import csv
import gzip
import json
from pathlib import Path
import sys


def lees(naam):
    with gzip.open(naam)as bestand:return json.load(bestand)


def schrijf(uit,naam,regels):
    uit.mkdir(parents=True,exist_ok=True)
    with (uit/(naam+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.DictWriter(f,fieldnames=regels[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(regels)


def verzamel(z,soort):
    gevonden={}
    for x in z[soort]:
        k=x['day'],x['club'],x['id']
        assert k not in gevonden,k
        q=x['submitted']
        if soort=='signed':
            assert q['weekly']==x['paid'] and q['appearance']==x['appearance'] and q['goal']==x['goal']
        gevonden[k]=x
    return gevonden


def waarde(x):
    return x and (x.get('held'),x.get('fee'),x['submitted'])


def verschil(sleutel,soort,a,b):
    if waarde(a)==waarde(b) and not (b or{}).get('original'):return
    x=b or a
    d=dict(ochtend=sleutel,soort='bod' if soort=='rows'else 'contract',dag=x['day'],club=x['name'],id=x['club'],
           naam=x['player'],code=x['id'],anders=int(waarde(a)!=waarde(b)))
    for k,j in (('voor',a),('na',b)):
        q=j.get('submitted',{}) if j else {}
        for label,veld in [('loon','weekly'),('duel','appearance'),('goal','goal'),('tekengeld','fee'),('jaren','years'),('rol','role')]:
            d[k+'_'+label]=q.get(veld)
        d[k+'_beraad']=int(j['held']) if j and 'held' in j else None
        d[k+'_prijs']=j and j.get('fee')
    vorige=(b or {}).get('original')
    if vorige:
        assert b['comparison']>0 and (vorige['appearance'] or vorige['goal'])
        nu=b['submitted']
        assert nu==vorige or not(nu['appearance'] or nu['goal'])
        assert all(nu[k]==vorige[k]for k in ('fee','role','years'))
    d['heroverwogen']=int(bool(vorige))
    d['oorspronkelijke_afspraak']=int(vorige==b['submitted']) if vorige else None
    return d


def analyse(archief,basis,variant,vervolg,uit):
    tabel=[];details=[]
    for one,two,kenmerk in ((basis,variant,'1'),(vervolg,vervolg,None)):
        for f in sorted(one.glob('basis-*.json.gz')):
            p=lees(f)
            q=lees(two/f.name.replace('basis','geldig'))
            assert all(p.get(k)==q.get(k) for k in ('seed','days','initial','source'))
            if p.get('source'):
                assert p['source']==archief
            n=p['days']
            if kenmerk:assert int(kenmerk)==n
            key=f"{p['seed']} ({n})"
            r=dict(ochtend=key,dagen=n,beoordeeld=q['considered'],vergelijkingen=q['comparisons'],
                   basis=p['build'],proef=q['build'],begin=p['initial'],eerder=p['final'],na=q['final'])
            for soort,veld in (('rows','biedingen'),('signed','contracten')):
                a,b=verzamel(p,soort),verzamel(q,soort)
                r[veld+'_voor']=len(a);r[veld+'_na']=len(b)
                r[veld+'_weg']=len(a.keys()-b.keys())
                r[veld+'_extra']=len(b.keys()-a.keys())
                r[veld+'_gewijzigd']=sum(waarde(a[k])!=waarde(b[k])for k in a.keys()&b.keys())
                for k in sorted(a.keys()|b.keys()):
                    row=verschil(key,soort,a.get(k),b.get(k))
                    if row:details.append(row)
            tabel.append(r)
    schrijf(uit,'ochtenden',tabel)
    schrijf(uit,'keuzes',details)


if __name__=='__main__':
    analyse('99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',*(Path(x)for x in sys.argv[1:]))
