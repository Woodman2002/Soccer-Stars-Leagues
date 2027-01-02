"""Vergelijk twee herhalingen van dag 164 en de latere waarneming.
python3 tools/sportuitkomst49.py PROEFMAP CLUBS.CSV UITVOER
CLUBS.CSV hoort bij de ongewijzigde historische reeks van deze proefmap.
Elke herhaling begint met dezelfde oude wereld. Dit is geen doorlopende
herziening van de oude carrière. Geldbedragen in hele euro's.
"""
from pathlib import Path
from statistics import median,mean
import sys
import json
from geldverloop49 import rows,write

def clubs(source,ledger):
    people={(x['jaar'],x['id']):x for x in ledger}
    archives=set()
    years=set()
    data=[]
    for path in sorted(source.glob('opening-*.json')):
        q=json.loads(path.read_text())
        y=q['year']
        assert path.name==f'opening-{y}.json' and y not in years
        years.add(y)
        archives.add(tuple(q[k] for k in ('seed','archive','before','after','round')))
        assert len(archives)==1 and q['before']!=q['after']
        a=q['original']
        b=q['trial']
        assert set(a)==set(b)=={i for s,i in people if s==y}
        for i,u in a.items():
            v=b[i]
            x=people[y,i]
            r=people.get((y+1,i))
            assert all(u[k]==v[k] for k in ('name','country','division','rank','current','payroll','end','terms')),(y,i)
            assert u['name']==x['club'] and u['country']==x['land'] and u['division']==x['klasse'],(y,i)
            d=v['level']
            kind='onbekend' if d is None else 'daler' if d>u['division'] else 'stijger' if d<u['division'] else 'blijver'
            item=dict(jaar=y,id=i,club=x['club'],land=x['land'],niveau=u['division'],sportief=d,uitkomst=x['volgend'],
                      soort=kind,afwijkend=int(d!=x['volgend']) if d else None,
                      inkomsten=r['inkomsten'] if r else None,regulier=r['baten'] if r else None,
                      loon_lopend=u['payroll'],rechten=v.get('rights'),sponsor=v.get('sponsor'),thuis=v.get('gate'),
                      prijs=v.get('merit'))
            for tag,z in [('oud',u),('nieuw',v)]:
                signed=[a for a in z['decisions'] if a.get('signed')]
                assert len(signed)==len({a['id'] for a in signed})
                # Verlengingen gaan meteen in. Alleen de volledige jaren
                # na de lopende competitie tellen mee in deze vergelijking.
                def change(d,offset):
                    old=d['old'] if d['years']>offset else 0
                    new=d['weekly'] if d['duration']>offset else 0
                    return 52*(new-old)
                for d in signed:
                    assert 0<d['years']<d['duration']<=4
                first=sum(change(d,1) for d in signed)
                later=sum(change(d,j) for d in signed for j in (2,3))
                item.update({k+'_'+tag:v for k,v in dict(
                    loon_verlenging=first,loon_later=later,rest_loon=z['after']-u['payroll']-first,
                    begroting=z['turnover'],kosten=z['operations'],ruimte=z['room'],na_afloop=z['close'],
                    verlengd=len(signed),tekengeld=sum(a['fee'] for a in signed),
                    nieuw_te_koop=z['listed'],loon_na=z['after'],kas_na=z['cash']).items()})
            data.append(item)
    assert data
    return data

def observation(y,group,records):
    assert records
    r=dict(jaar=y,groep=group,clubs=len(records),afwijkend=sum(x['afwijkend'] or 0 for x in records))
    for k in ('begroting','ruimte','verlengd','nieuw_te_koop','tekengeld','loon_verlenging','loon_later','rest_loon','loon_na','kas_na'):
        for tag in ('oud','nieuw'):
            name=k+'_'+tag
            r[name]=sum(x[name] for x in records)
    for k in ('inkomsten','regulier'):
        pairs=[tuple(abs(x['begroting_'+tag]-x[k]) for tag in ('oud','nieuw')) for x in records if x[k] is not None]
        r[k+'_bekend']=len(pairs)
        r[k+'_kleiner']=sum(b<a for a,b in pairs)
        r[k+'_groter']=sum(b>a for a,b in pairs)
        for tag,values in zip(('oud','nieuw'),zip(*pairs) if pairs else ([],[])):
            r[k+'_mae_'+tag]=round(mean(values)) if values else None
            r[k+'_mediaan_'+tag]=round(median(values)) if values else None
    return r

def groups(data):
    for y in sorted({x['jaar'] for x in data})+['samen']:
        period=[x for x in data if x['jaar']==y or y=='samen']
        names=('daler','stijger','blijver','onbekend')
        parts={n:[x for x in period if x['soort']==n] for n in names}
        parts['alle']=period
        parts['naar wachtkamer']=[x for x in period if x['sportief']==5 and x['niveau']!=5]
        parts['blijft in wachtkamer']=[x for x in period if x['sportief']==5 and x['niveau']==5]
        parts['in wachtkamer']=[x for x in period if x['sportief']==5]
        parts['uit wachtkamer']=[x for x in period if x['sportief'] is not None and x['sportief']<5 and x['niveau']==5]
        for name,part in parts.items():
            if part:yield observation(y,name,part)

def report(source,table,out):
    data=clubs(source,rows(table))
    out.mkdir(exist_ok=True,parents=True)
    write(out/'clubs.csv',data)
    write(out/'groepen.csv',list(groups(data)))
    write(out/'afwijkend.csv',[x for x in data if x['afwijkend']])
    if not any(x['afwijkend'] for x in data):print('Geen afwijkende eindindeling')
    print(len(data),'begrotingen en',sum(x['inkomsten'] is not None for x in data),'latere opbrengsten')

if __name__=='__main__':
    report(*map(Path,sys.argv[1:]))
