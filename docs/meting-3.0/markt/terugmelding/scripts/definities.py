"""Toets de drie gebruikelijke lezingen van ondertekening op de bieddag, zonder een cohorte op een uitkomst te selecteren."""
import collections,json,sys
from pathlib import Path
src=Path('bewijs')
for v in sys.argv[1:]:
    data=json.loads((src/(v+'.json')).read_text())
    n=collections.Counter()
    for r in data['players']:
        if not r.get('signed'):continue
        n['getekend']+=1
        day,winner=r['signed'];E=r['events']
        bids=[a for a in E if a['k']=='b']
        reviews=[a for a in E if a['k']=='r']
        assert bids
        original=not any(a['c']!=winner for a in bids)and bids[0]['d']==day
        won_today=any(a['d']==day and a['c']==winner for a in bids)
        final=reviews[-1]if reviews and reviews[-1]['d']==day and reviews[-1].get('c')==winner else None
        trials=final['trials']if final else []
        alone=won_today and not any(who!=winner for who,value in trials)
        only_valid=won_today and not any(who!=winner and value for who,value in trials)
        assert not original or alone
        assert not alone or only_valid
        n['eersteBodZonderAndereIndiener']+=original
        n['winnendBodZonderAndereLaatsteIndiener']+=alone
        n['winnendBodZonderAndereGeldige']+=only_valid
        n['winnendBodOpTekendag']+=won_today
        n['actiefBijBod']=n.get('actiefBijBod',0)+int(any(who!=winner for who in bids[0]['live']))
        n['actiefBijKeuze']=n.get('actiefBijKeuze',0)+int(any(who!=winner for who in E[-1]['live']))
        n['eerderActief']=n.get('eerderActief',0)+int(any(a['k']=='f'and a['c']!=winner and a['d']<day for a in E))
    print(v,json.dumps(n))
