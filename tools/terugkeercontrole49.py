"""Vergelijk de metingen uit terugkeerproef49 zonder invloed van lijstvolgorde.

Gebruik python3 tools/terugkeercontrole49.py UITVOERMAPPAD verandering-*.json.gz.
Behoud herhaalde gelijke records. Niet-afwijkende lijstposities vallen aan
beide zijden weg uit de telling. Een verschoven record is geen nieuwe koop.
"""
from collections import Counter
import csv
import gzip
import json
from pathlib import Path
import sys


def split(changes):
    def records(key):
        return Counter(json.dumps(row[key],sort_keys=True,ensure_ascii=False)for row in changes if key in row)
    previous,current=records('was'),records('becomes')
    return tuple([json.loads(r)for r in d.elements()]for d in (previous-current,current-previous))


def review(doc):
    base=doc['meta']
    rows=[]
    for item in doc['checks']:
        old,new=split(item['market'])
        first,second=split(item['fees'])
        def changed(a,b,fields):return any(a.get(k)!=b.get(k)for k in fields)
        actual=[]
        for row in item['contracts']:
            a,b=row.get('was',{}),row.get('becomes',{})
            if changed(a,b,('club','role','years','weekly')):actual.append(row)
        assert len(actual)<=item['summary']['contracts']
        if item['summary']['equal']:assert not(old or new or first or second or actual or item['payments'])
        rows.append(dict(jaar=base['year'],begin=base['first'],voor_dag=item['summary']['day'],
            identiek=int(item['summary']['equal']),kassen=len(item['payments']),contracten=len(actual),
            contractdossiers=len(item['contracts']),alleen_oud=len(old),alleen_nieuw=len(new),
            prijsberekeningen_oud=len(first),prijsberekeningen_nieuw=len(second)))
    assert [r['voor_dag']for r in rows]==list(range(base['first']+1,base['last']+1))
    return rows


def main(args):
    folder=Path(args[0]);folder.mkdir(parents=True,exist_ok=True)
    records=[];workers=set()
    for path in args[1:]:
        with gzip.open(path,'rt')as f:doc=json.load(f)
        workers.add(tuple(doc['meta'][k] for k in ('reference','trial','round')))
        records.extend(review(doc))
    assert len(workers)==1 and len(records)==len({(r['jaar'],r['begin'],r['voor_dag'])for r in records})
    with (folder/'marktterugkeer.csv').open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.DictWriter(f,fieldnames=records[0],delimiter=';',lineterminator='\n')
        writer.writeheader();writer.writerows(sorted(records,key=lambda r:(r['jaar'],r['begin'],r['voor_dag'])))
    print(*workers,len(records),'dagen vergeleken')


if __name__=='__main__':
    check=[{'was':1,'becomes':2},{'was':2,'becomes':1},{'was':2,'becomes':3}]
    assert split(check)==([2],[3])
    main(sys.argv[1:])
