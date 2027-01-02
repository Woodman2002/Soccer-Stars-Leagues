"""Herleid de jaarlijkse wisseling van de beste vijf. Een doorstart is geen doorgaande club."""
from collections import defaultdict
from statistics import mean, median, pstdev
from pathlib import Path
import csv
import sys
from huurbreedte257 import stats,save

HERE=Path(__file__).resolve().parents[1]/'docs/meting-3.0/duur257'


def read(filename):
    with (HERE/filename).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';' if filename.startswith('tien/') else ','))


def describe(start,end,ids):
    a=[start[i] for i in ids if start[i] is not None]
    b=[end[i] for i in ids if end[i] is not None]
    keep=[i for i in ids if start[i] is not None and end[i] is not None]
    differences={i:round(end[i]-start[i],1) for i in keep}
    ascending=sorted(differences.values())
    def extreme(x):
        return ', '.join(i for i,d in sorted(differences.items()) if d==x)
    def val(fn,v):
        return round(fn(v),4) if v else None
    def paired(fn,col):
        return val(fn,[col[i] for i in keep])
    largest=ascending[-1] if ascending else None
    smallest=ascending[0] if ascending else None
    return dict(n=len(ids),zonder_vijf_begin=len(ids)-len(a),zonder_vijf_eind=len(ids)-len(b),
        paar=len(differences),omhoog=sum(d>0 for d in ascending),gelijk=ascending.count(0),
        omlaag=sum(d<0 for d in ascending),minimum=smallest,id_minimum=extreme(smallest),
        maximum=largest,id_maximum=extreme(largest),gemiddeld_begin=val(mean,a),gemiddeld_eind=val(mean,b),
        mediaan_begin=val(median,a),mediaan_eind=val(median,b),
        spreiding_begin=val(pstdev,a),spreiding_eind=val(pstdev,b),
        paar_begin=paired(mean,start),paar_eind=paired(mean,end),paar_verandering=val(mean,ascending),
        paar_spreiding_begin=paired(pstdev,start),paar_spreiding_eind=paired(pstdev,end))


def run(root,out):
    year_data={y:stats(root,y,'opening') for y in range(1,12)}
    ids=sorted(year_data[1])
    q={y:{i:club['quality'] for i,club in group.items()} for y,group in year_data.items()}
    for y in q:
        assert sorted(q[y])==ids
    baseline=[r for r in read('landen/clubs.csv') if r['reeks']=='257']
    assert len(baseline)==272
    for r in baseline:
        for y in q:
            name={1:'begin',11:'eind'}.get(y,'jaar'+str(y))
            assert q[y][r['id']]==(float(r[name]) if r[name] else None)
    all_years=[r for r in read('landen/stadia.csv') if r['reeks']=='257' and r['indeling']=='wereld' and
        r['groep']=='alle' and r['selectie']=='start' and r['dag']=='0']
    assert len(all_years)==11
    for snapshot in all_years:
        g=[x for x in q[int(snapshot['jaar'])].values() if x is not None]
        assert int(snapshot['compleet'])==len(g)
        assert abs(float(snapshot['q'])-mean(g))<=.000051
        assert abs(float(snapshot['spreiding'])-pstdev(g))<=.000051
    failed=defaultdict(set)
    missed=defaultdict(set)
    for r in read('tien/risico.csv'):
        if r['dag_failliet']:
            failed[int(r['jaar'])].add(r['id'])
        if r['duels']=='0':
            missed[int(r['jaar'])].add(r['id'])
    changed=set().union(*failed.values())
    assert len(changed)==20
    rows=[]
    for first,until in ([(i,i+1) for i in range(1,11)]+[(1,6),(6,11),(1,11)]):
        years=list(range(first,until))
        restarts=[i for y in years for i in failed[y]]
        empty=[i for y in years for i in missed[y]]
        for mode,omit in [('alle plaatsen',set()),('doorlopend in periode',set(restarts)),('nooit failliet',changed)]:
            use=[i for i in ids if i not in omit]
            summary=describe(q[first],q[until],use)
            assert summary['paar']==sum(summary[k] for k in ('omhoog','gelijk','omlaag'))
            rows.append(dict(van=first,tot=until,selectie=mode,uitgesloten=len(omit),
             gemiste_inschrijvingen=sum(i in use for i in empty),doorstarts=sum(i in use for i in restarts),
             **summary))
    assert sum(r['gemiste_inschrijvingen'] for r in rows[:30:3])==28
    assert sum(r['doorstarts'] for r in rows[:30:3])==22
    save(out/'jaarparen.csv',rows)
    print('Alle 2.992 beginstanden vergeleken. Totale verdeling en gelijkblijvende clubplaatsen.')
    for line in rows[-3:]:
        print(*(line[k] for k in ('selectie','n','paar','omhoog','gelijk','omlaag','minimum','maximum','paar_spreiding_begin','paar_spreiding_eind')))


if __name__=='__main__':
    run(Path(sys.argv[1]), Path(sys.argv[2]))
