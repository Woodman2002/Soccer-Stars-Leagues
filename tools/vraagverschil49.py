"""Vergelijk de prijsopbouw voor dezelfde speler bij dezelfde club en ochtend.
python3 tools/vraagverschil49.py OPBOUW_VOOR OPBOUW_NA TOETS_VOOR TOETS_NA UIT"""
from pathlib import Path
import sys
from slotkeuze49 import read,write


def detail(source,check):
    data=read(source)
    bids=read(check)
    assert data['build']==bids['build']
    index=lambda t:(t['archive'],t['seed'],t['y'],t['club'],t['id'])
    values={index(t):t for t in data['rows']}
    assert len(values)==len(data['rows'])==len(bids['rows'])
    assert set(values)=={index(t)for t in bids['rows']}
    return data['build'],values


def price(old,new,oldcheck,newcheck,output):
    first,before=detail(old,oldcheck)
    second,after=detail(new,newcheck)
    assert first!=second
    checked=[]
    for key in sorted(before.keys()|after.keys()):
        a=before.get(key)
        b=after.get(key)
        t=a or b
        if a and b:
            for k in ('age','years','player','value','risk','available','level','closing','baseline',
                      'opportunity','distress','roleWeight','gap','discount','listed'):
                assert a[k]==b[k],(key,k,a[k],b[k])
        changed=bool(a and b and a['ask']!=b['ask'])
        if changed:
            assert b['ask']<a['ask'] and a['listed'] and a['closing']<0 and a['years']>1
        checked.append(dict(jaar=t['y'],id=t['club'],club=t['name'],speler=t['id'],naam=t['player'],
                 afdeling=t['level'],beschikbaar=t['available'],jaartekort=max(0,-round(t['closing']*1000)),
                 afstand=t['gap'],waarde=t['value']*1000,
                 zelfde=int(bool(a and b)),verschil=int(changed),
                 vraag_voor=a and a['ask']*1000,vraag_na=b and b['ask']*1000,
                 vervanging=round(t['opportunity']*1000),basis=round(t['baseline']*1000),
                 belang_voor=a and round(a['importance']*1000),belang_na=b and round(b['importance']*1000)))
    write(output/'prijscontrole.csv',[dict(voor=first,na=second,aantal_voor=len(before),aantal_na=len(after),
              gelijk=sum(r['zelfde']for r in checked),andere_prijs=sum(r['verschil']for r in checked))])
    write(output/'prijsopbouw.csv',checked)


if __name__=='__main__':price(*map(Path,sys.argv[1:]))
