"""Vergelijk de eerste zomer van de herhaling van 2.43 met de echte inschrijvingen.

De spelerstijdlijnen komen uit tools/voorcontractsporen.mjs en de gebeurtenissen
uit het laatste dagblok van tools/herhaal243.mjs. Ook een later hervatpunt kan
dezelfde eerdere zomer verifiëren. Voor deze eerste zomer is de lijst compleet.
"""
import gzip
import json
from argparse import ArgumentParser
from pathlib import Path


def analyse(block,trace):
    assert trace['build']=='f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d'
    assert trace['seed']==23901 and trace['year']>=2
    signed=[x for x in trace['contracts'] if x['year']==1]
    assert all(x['result']=='aangesloten' for x in signed)
    with gzip.open(block,'rb') as raw:
        items=[json.loads(line) for line in raw if b'"arrive-pre"'in line or b'"transactions"'in line]
    [promises]=[r[3] for r in items if r[:3]==[2,0,'arrive-pre']]
    [ledger]=[r[3] for r in items if r[:3]==[2,0,'transactions']]
    entries=[r for r in ledger if r[:2]==[2,0] and r[7]=='Transfervrij']
    by_id={x['id']:x for x in signed}
    registered={row[2]:row for row in entries}
    assert set(registered)==set(by_id)=={x[0] for x in promises}
    assert len(registered)==len(signed)==len(entries)==len(promises)
    rows=[]
    for pid,club,previous,day,year in sorted(promises):
        match=by_id[pid]
        assert [match['day'],match['to'],match['year']]==[day,club,year]
        assert registered[pid][3:7]==[match['name'],'free',club,0]
        if (trace['year'],trace['day'])==(2,0):assert match['current']==club
        rows.append([pid,match['name'],day,previous,club,round(match['weekly']*1000),*registered[pid][:2]])
    [ilias]=[x for x in trace['cases'] if x['id']=='p1t52ekv-1']
    return dict(build=trace['build'],seed=trace['seed'],year=1,
                ilias=[e for e in ilias['events'] if e[0]==1],
                fields=['id','naam','dag','vorige club','nieuwe club','weekloon','jaar inschrijving','dag inschrijving'],rows=rows)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('blok',type=Path)
    args.add_argument('tijdlijnen',type=Path)
    opt=args.parse_args()
    print(json.dumps(analyse(opt.blok,json.loads(opt.tijdlijnen.read_text())),ensure_ascii=False,indent=1))
