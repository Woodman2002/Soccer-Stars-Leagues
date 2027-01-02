"""Onderzoek individuele huur en groepsomvang op dagsluiting én over het hele seizoen."""
from pathlib import Path
import csv
from collections import Counter,defaultdict
import json
import sys
import gzip


def rows(folder,name,sep=';'):
    with (folder/(name+'.csv')).open() as f:return list(csv.DictReader(f,delimiter=sep))


def table(path,items):
    with path.open('w') as stream:
        writer=csv.DictWriter(stream,fieldnames=items[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(items)


def load(path):
    with gzip.open(path) as src:return json.load(src)


def evaluate(root,folder):
    meta=json.loads((root/'jaren.json').read_text())
    yearcount=meta['year']-1
    assert meta['seed'] in (23901,717,8921) and meta.get('ingreep') in (None,'zonder-partners')
    hires=rows(folder,'afspraken',',')
    played=rows(folder,'huurinzet')
    outcome={(int(q['jaar']),q['club'],q['id']):q for q in played}
    assert len(hires)==len(played)==len(outcome)
    clubs=[];annual=[]
    for year in range(1,yearcount+1):
        after=load(root/f'season-{year}-after-window.json.gz')
        end=load(root/f'season-{year}-players.json.gz')
        start=load(root/f'season-{year}-opening.json.gz')
        new=load(root/f'season-{year+1}-opening.json.gz')
        assert all(q['seed']==meta['seed'] and q['build']==meta['build'] for q in (after,end,start,new))
        local=start['clubs']
        deals=defaultdict(list)
        for h in hires:
            if int(h['jaar'])==year:deals[h['club']].append(h)
        counts=Counter()
        for code,team in local.items():
            middle=after['clubs'][code]
            loans=deals[code]
            visitors={p['id'] for p in middle['roster'] if p.get('owner')}
            assert {h['id'] for h in loans}==visitors
            all_in=[x for x in end['market'] if x[7]=='Huur' and x[5]==code]
            all_out=[x for x in end['market'] if x[7]=='Huur' and x[4]==code]
            assert all(any(x[2]==h['id'] and x[1]==int(h['start']) and x[4]==h['verhuurder']
                           and round(x[6]*1000)==int(h['huursom']) for x in all_in) for h in loans)
            fee=lambda x:sum(round(t[6]*1000) for t in x)
            items=[outcome[year,code,h['id']] for h in loans]
            absent=[r for r in items if float(r['kans_minuten'])>0 and not float(r['gespeeld_minuten'])]
            emptyids={i['id'] for i in absent}
            n,own=len(visitors),len(middle['roster'])-len(visitors)
            cash_unused=sum(int(h['huursom']) for h in loans if h['id'] in emptyids)
            chance=sum(float(h['inzetbaar']) for h in loans)
            used=sum(float(h['minuten']) for h in loans)
            assert used<=chance+.00001
            counts.update(zonder=int(n==0),een=int(n==1),twee=int(n==2),drie=int(n==3),vier_plus=int(n>=4),
                 volledige_zomer=n,bij_partner=sum(int(h['partner_op_dag27']) for h in loans),
                 minstens_halve_selectie=int(n>=own and n>0),in_en_uit=int(bool(all_in and all_out)),
                 minstens_drie_beide=int(min(len(all_in),len(all_out))>=3),
                 minder_dan_vijf_eigen=int(own<5),nooit_inzetbaar=sum(float(r['kans_minuten'])==0 for r in items),
                 ongebruikt=len(absent),som_ongebruikt=cash_unused,met_kosten_ongebruikt=sum(int(h['huursom'])>0 for h in loans if h['id'] in emptyids),
                 eigen_terug=len(new['clubs'][code]['roster']),eigen_terug_krap=int(n>0 and len(new['clubs'][code]['roster'])<7),
                 gemist=sum(h['gemist']=='1' for h in loans),minder_dan_kwart=sum(float(h['minuten'])*4<float(h['inzetbaar']) for h in loans))
            clubs.append(dict(jaar=year,id=code,naam=team['name'],start=len(team['roster']),eigen=own,huur=n,
                huursommen=sum(int(h['huursom']) for h in loans),minuten=round(used,5),kans=round(chance,5),
                gemist=sum(h['gemist']=='1' for h in loans),ongebruikt=len(absent),som_ongebruikt=cash_unused,
                hele_jaar_in=len(all_in),hele_jaar_uit=len(all_out),betaald=fee(all_in),ontvangen=fee(all_out),
                volgende=len(new['clubs'][code]['roster'])))
        assert sum(counts[k] for k in ('zonder','een','twee','drie','vier_plus'))==272
        assert counts['volledige_zomer']==sum(len(q) for q in deals.values())
        annual.append(dict(jaar=year,**counts))
    assert len(clubs)==yearcount*272
    table(folder/'huurclubs.csv',clubs)
    table(folder/'huurspreiding.csv',annual)
    return annual


def compare(main,control,first,second):
    a=load(main/'1-0.json.gz')
    b=load(control/'1-0.json.gz')
    assert b.pop('ingreep')=='zonder-partners' and a==b
    for tag in ('opening','market-opening'):
        assert load(main/f'season-1-{tag}.json.gz')==load(control/f'season-1-{tag}.json.gz')
    assert json.loads((main/'herlaad-1.json').read_text())['worldHash']==json.loads((control/'herlaad-1.json').read_text())['worldHash']
    assert all(int(x['einde'])==0 and int(x['markt'])==0 for x in rows(second,'partners',','))
    together=[]
    for folder,label in [(first,'gewoon'),(second,'zonder samenwerking')]:
        for group,association,stats in zip(rows(folder,'huurspreiding')[:2],rows(folder,'partners',',')[:2],rows(folder,'markt')[:2],strict=True):
            together.append(dict(proef=label,**group,partners=association['einde'],minuten=stats['minuten'],huurminuten=stats['huurminuten']))
    assert len(together)==4
    table(second/'vergelijking.csv',together)


if __name__=='__main__':
    if not __debug__:raise ValueError('Gebruik geen -O')
    root,folder,*rest=map(Path,sys.argv[1:])
    for d in evaluate(root,folder):print(d)
    if rest:compare(rest[0],root,rest[1],folder)
