"""Wie had aantoonbaar tijd bij de allereerste vrije inschrijving?"""
from pathlib import Path
import csv, sys
from vrijeopening49 import measure

def study(folder,out):
    start,opening,history=measure(folder)
    clubs=start['clubs']
    rows=[]
    for p in opening:
        if p['tekendag'] is None:continue
        h=history[p['id']]
        done=h[-1]
        assert done['event']=='signed'
        start_day=p['eerste_bod']
        end=done['day']
        def others(k):
            return {x['club'] for x in h if x['event']==k and x['club']!=done['club']}
        known=others('follow')
        before={x['club'] for x in h if x['event']=='follow' and x['club'] in known and x['day']<start_day}
        in_time={x['club'] for x in h if x['event']=='follow' and x['club'] in known and x['day']<end}
        already={x['club'] for x in h if x['event']=='follow' and x['club'] in known and x['day']<=start_day}
        revisit={x['club'] for x in h if x['event'] in ['negotiation','international-terms'] and x['club'] in already and start_day<x['day']<=end}
        bids={x['club'] for x in h if x['event']=='free-proposal' and x['held'] and x['club']!=done['club']}
        assert before<=in_time<=known and len(bids)+1==p['concreet_inclusief_ondertekening']
        label=lambda group:' / '.join(sorted(clubs.get(cid,{}).get('name',cid) for cid in group))
        rows.append(dict(id=p['id'],naam=p['naam'],getekend_bij=p['uitkomst'],bod=start_day,besluit=end,
            wachtdagen=end-start_day,andere_volgers=len(known),eerder_dan_bod=len(before),
            eerder_dan_besluit=len(in_time),alleen_op_beslisdag=len(known-in_time),
            opnieuw_beoordeeld=len(revisit),overige_bieders=len(bids),volgers_met_tijd=label(in_time),
            alleen_dezelfde_dag=label(known-in_time),beoordeeld_na_bod=label(revisit),andere_bieders=label(bids)))
    with out.open('w',encoding='utf-8-sig') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    print(out.stem,len(rows),{k:sum(bool(x[k]) for x in rows) for k in list(rows[0])[5:12]},
          'direct zonder ander bod',sum(not r['overige_bieders'] and not r['wachtdagen'] for r in rows))
    for r in rows:
        if r['naam'] in ['Alexandre Morin','Jamal Lange','Milan van Vliet']:print(list(r.values())[:12])
if __name__=='__main__':study(*map(Path,sys.argv[1:]))
