"""Controleer de aansluiting op de negen afgesloten jaren en schrijf alleen het vervolg."""
import gzip
import json
from argparse import ArgumentParser
from pathlib import Path
from buitenbalans49 import accounts, write
from buitenzoeken49 import read, run


def text(row):
    return {k:str(x) if x is not None else '' for k,x in row.items()}


def split(first, years, results):
    for table,rows in results.items():
        before=read(first,table)
        old=[r for r in rows if r['S']<years]
        assert len(old)==len(before),(table,len(old),len(before))
        additions=[]
        for prior,new in zip(before,old,strict=True):
            if table=='vrij' and prior['uitkomst']=='nog vrij':
                assert all(text(new)[k]==prior[k] for k in ['S','id','werkgever','reden'])
                assert (new['jaar']==years and new['uitkomst']!='nog vrij') or text(new)==prior
                additions.append(new)
            else:
                assert prior==text(new),(table,prior,new)
        additions.extend(r for r in rows if r['S']==years)
        if additions:
            yield table,additions



def promises(base, proof, dst):
    # De volledige tijdlijnen na overgang tien vormen een tweede,
    # onafhankelijke ingang naast de vier opnamedagen per jaar.
    old=base.parent/'markt/aansluitingen'
    with gzip.open(old/'121.jsonl.gz','rb') as f:
        years=list(map(json.loads,f))
    extra=json.loads((old/'slot121.json').read_text())
    for y in extra['summers']:
        years.append({**y,'rows':[dict(zip(extra['fields'],r,strict=True)) for r in y['rows']]})
    last=json.loads((proof/'aansluitingen.json').read_text())
    years.append(last)
    timeline=json.loads((proof/'personen10.json').read_text())
    assert [timeline[k] for k in ('year','day','seed','unsigned','unknown')]==[11,0,23901,[],[]]
    assert [y['year'] for y in years]==list(range(1,11))
    contracts={(r['year'],r['id']):r for r in timeline['contracts']}
    assert len(contracts)==len(timeline['contracts'])
    checked=len(contracts)
    released=[]
    for y in years:
        assert y['build']==timeline['build'] and y['seed']==timeline['seed']
        for r in y['rows']:
            a=contracts.pop((y['year'],r['id']))
            assert (a['name'],a['day'],a['to'],round(1000*a['weekly']),a['confirmed'],a['result'])==(
                r['name'],r['day'],r['to'],r['weekly'],r['registration'] is not None,r['reason'])
            if a['released']:
                released.append((y['year'],r['id']))
    assert not contracts
    assert {(q['year'],q['id']) for q in extra['released']}=={r for r in released if r[0]<=9}
    selected={r['id'] for r in last['rows'] if r['expired']}|{p for y,p in released if y==10}|{'p1t52ekv-1'}
    people={}
    for person in timeline['cases']:
        pid=person['id']
        if pid in selected:
            assert pid not in people
            people[pid]={**person,'events':[e for e in person['events'] if e[0]>=10 and
                e[2] in ('Voorcontract','Voorcontract blijft geldig','Voorcontract uitgevoerd','Voorcontract vervallen',
                         'Faillissement','Contract','Verlenging','Transfervrij')]}
    assert set(people)==selected
    again=json.loads((proof/'herhaling.json').read_text())
    recent=json.loads((proof/'herhaling2.json').read_text())
    engines=[t.pop('worker') for t in (again,recent)]
    assert len(set(engines))==2 and again==recent and recent['build']==last['build']
    rows=last.pop('rows')
    fields=extra['fields']
    doc=dict(**last,checks=checked,cases=people,workers=engines,replay=recent,fields=fields)
    lines=[json.dumps([r[k] for k in fields],ensure_ascii=False) for r in rows]
    text=json.dumps(doc,ensure_ascii=False,indent=1)[:-2]+',\n "rows": [\n  '+',\n  '.join(lines)+'\n ]\n}\n'
    assert [dict(zip(fields,t,strict=True)) for t in json.loads(text)['rows']]==rows
    (dst/'zomer.json').write_text(text,encoding='utf-8')


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('metingen',type=Path)
    args.add_argument('uit',type=Path)
    opt=args.parse_args()
    base=Path(__file__).resolve().parents[1]/'docs/meting-3.0/buiten121'
    opt.uit.mkdir(parents=True,exist_ok=False)
    for name,rows in split(base,10,accounts(opt.bron,10)):
        write(opt.uit,name,rows)
    run(opt.uit,[opt.metingen/'zoek10.json'])
    promises(base,opt.metingen,opt.uit)
