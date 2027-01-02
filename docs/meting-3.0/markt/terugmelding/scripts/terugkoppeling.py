"""Controleer de keten volger, gelegenheid, uitnodiging, voorwaarden en ingediend bod opnieuw per werkgever."""
import sys,json,gzip,collections as c
from pathlib import Path
src=Path('bewijs')
for id in sys.argv[1:]:
    datum=json.loads((src/(id+'.json')).read_text())
    check=json.loads(gzip.decompress((src/(id+'-detail.json.gz')).read_bytes()))
    result={r['id']:r for r in check}
    group=c.Counter()
    for r in datum['players']:
        if not r.get('signed'):continue
        d,club=r['signed'];E=r['events'];key=r['id'];links=result[key]['links']
        offers=[e for e in E if e['k']=='b'];first=offers[0]
        counters=sorted({e['c']for e in offers if e['c']!=club})
        assert links['anderBod']==counters
        if not counters and first['d']==d:group['snel']+=1
        period={}
        for e in E:
            who=e.get('c')
            if who==club or not who:continue
            log=period.setdefault(who,[])
            if e['k']=='c':
                assert any(f['k']=='f'and f['expiry']>=e['d'] for f in log),(id,key,who,e['d'])
            log.append(e)
        for label in ('uitgenodigdLater','naUitnodigingOnderzocht','naUitnodigingBod','naUitnodigingGeldig'):
            actual=[]
            for who,history in period.items():
                invite=next((k for k,e in enumerate(history)if e['k']=='c'and e['d']>first['d']),None)
                if invite is None:continue
                tail=history[invite+1:]
                if label=='naUitnodigingOnderzocht'and not any(x['k']in 'ax'for x in tail):continue
                if label in ('naUitnodigingBod','naUitnodigingGeldig')and not any(x['k']=='b'for x in tail):continue
                if label=='naUitnodigingGeldig'and who not in links['geldig']:continue
                actual.append(who)
            assert sorted(actual)==links[label],(id,key,label,actual,links[label])
            group[label]+=int(bool(actual))
            group[label+'-clubcontacten']+=len(actual)
    print(id,len(result),json.dumps(group))
