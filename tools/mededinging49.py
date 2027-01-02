"""Vergelijk biedingen op dezelfde beslisdag. Het eerste contract is het eindpunt."""
import json,gzip,sys
from pathlib import Path
from vrijeopening49 import measure

def compare(folder,out):
    info,players,histories=measure(folder)
    data=[]
    for person in players:
        pid=person['id']
        trace=histories[pid]
        day=person['tekendag']
        if day is None:
            data.append(dict(id=pid,name=person['naam'],day=None))
            continue
        result=trace[-1]
        assert result['event']=='signed' and result['day']==day
        buyer=result['club']
        proposals=[e for e in trace if e['event']=='free-proposal' and e['held']]
        decisions=[e for e in trace if e['event']=='live-choices44']
        first=person['eerste_bod']
        assert first==min([day]+[e['day'] for e in proposals])
        final=decisions[-1] if decisions else None
        if final:
            assert final['day']==day and final.get('club')==buyer
        bids=[a for a in final['bids'] if a['owner']=='free'] if final else []
        assert len(bids)==len({a['club']for a in bids})
        assert not bids or buyer in {a['club']for a in bids if a['valid']}
        lead=[(e['day'],e['club']) for e in trace if e['event']=='follow'and e['club']!=buyer]
        early={club for when,club in lead if when<=first}
        seen={club for when,club in lead if when<day}
        known={club for _,club in lead}
        examined={(e['day'],e['club']) for e in trace if e['event']in ('negotiation','international-terms')and e['club']!=buyer}
        others={e['club']for e in proposals if e['club']!=buyer}
        submitted={a['club'] for a in bids if a['club']!=buyer}
        valid={a['club'] for a in bids if a['valid']and a['club']!=buyer}
        assert valid<=submitted<=others
        assert first<=day<=26
        data.append(dict(id=pid,name=person['naam'],day=day,first=first,winner=buyer,club=person['uitkomst'],
           followers=sorted(known),beforeOffer=sorted({c for d,c in lead if d<first}),
           beforeDecision=sorted(seen),terms=sorted({c for d,c in examined}),
           revisited=sorted({c for d,c in examined if first<d<=day and c in early}),
           proposals=sorted(others),eligible=sorted(valid),
           simultaneous=sorted(submitted),
           sameDay=sorted({a['club']for a in bids if a['club']in valid and a['day']==day}),
           trace=[dict(day=e['day'],club=e['club'],due=e.get('due'))for e in proposals],
           rounds=[dict(day=e['day'],winner=e.get('club'),bids=e['bids']) for e in decisions]))
    meta=dict(seed=info['seed'],build=info['build'],opener=len(data),players=data)
    raw=(json.dumps(meta,separators=(',',':'),ensure_ascii=False)+'\n').encode()
    out.write_bytes(gzip.compress(raw,mtime=0))
    done=[r for r in data if r['day'] is not None]
    count=lambda key:sum(bool(r[key]) for r in done)
    print(out.stem,len(data),len(done),*[count(k)for k in ('followers','beforeOffer','beforeDecision','terms','revisited','proposals','simultaneous','eligible','sameDay')],
        sum(not r['proposals'] and r['day']==r['first']for r in done),
        sum(not r['proposals'] and r['day']==r['first'] and bool(r['beforeDecision'])for r in done),
        sum(any(before['day']<r['day']and before['winner']is None for before in r['rounds'])for r in done))

if __name__=='__main__':compare(*map(Path,sys.argv[1:]))
