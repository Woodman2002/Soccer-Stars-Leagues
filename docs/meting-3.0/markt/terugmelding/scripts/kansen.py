"""Vergelijk eerste contracten op d0–26. Maak prioriteit, geldigheid en echte reacties afzonderlijk controleerbaar."""
import json,sys,collections as c,hashlib,gzip
from pathlib import Path
src=Path(sys.argv[1])if len(sys.argv)>1 else Path('bewijs')
def read(kind):
    rows=[json.loads(line)for line in (src/f'{kind}.jsonl').read_text().splitlines()if line.strip()]
    return {r['v']:r for r in rows}
def analyse(data,ver):
    result=[];allrows=data['players'];ids=[row['id']for row in allrows]
    assert len(set(ids))==len(ids)
    alt=c.defaultdict(set);done=c.defaultdict(set)
    for r in allrows:
        for e in r['events']:
            if e['k']=='b':alt[e['d'],e['c']].add(r['id'])
            if e['k']=='s':done[e['d'],e['c']].add(r['id'])
    firstIndex=[]
    for r in allrows:
        if not r.get('signed'):continue
        uid=r['id'];d,buyer=r['signed'];E=r['events'];x=E[-1]
        assert [x['k'],x['d'],x['c']]==['s',d,buyer]
        assert r['moved']==[d,buyer,'Transfervrij']
        assert all(a['d']<=b['d']and a['i']<b['i'] for a,b in zip(E,E[1:]))
        bids=[a for a in E if a['k']=='b']
        reviews=[a for a in E if a['k']=='r']
        assert bids and any(a['c']==buyer for a in bids), [ver,uid,r['name'],bids]
        f=bids[0];first=f['d'];assert 0<=first<=d<=26
        assert all(b['due']>=b['d']for b in bids)
        final=reviews[-1]if reviews and reviews[-1].get('c')==buyer and reviews[-1]['d']==d else None
        trials=final['trials'] if final else []
        if final:
            assert (buyer,True)in map(tuple,trials),[buyer,trials]
        else:
            assert any(a['c']==buyer and a['d']==d and not a['held']for a in bids),[ver,r['name'],buyer,bids,reviews]
        get=lambda kind:[a for a in E if a['k']in kind and a.get('c')!=buyer]
        allc=lambda rows:{e['c']for e in rows}
        leads=get('f');seen=allc(leads);terms=get('ax');invites=get('c')
        previous=allc(a for a in leads if a['d']<first)
        prior=allc(a for a in leads if a['d']<d)
        early=allc(a for a in leads if a['d']<=first)
        liveFirst=set(f['live'])-{buyer};liveFinal=set(x['live'])-{buyer}
        submissions=allc(get('b'))
        others={k for k,_ in trials if k!=buyer}
        eligible={k for k,valid in trials if valid and k!=buyer}
        assert eligible<=others<=submissions
        assert allc(invites)<=seen and liveFirst<=seen and liveFinal<=seen,[uid,seen,liveFirst,liveFinal,allc(invites)]
        invited=allc(a for a in invites if first<a['d']<=d)
        reacted=allc(a for a in terms if any(q['c']==a['c']and q['i']<a['i']and first<q['d']<=a['d']for q in invites))
        response=allc(a for a in get('b') if any(q['c']==a['c']and q['i']<a['i']and first<q['d']<=a['d']for q in invites))
        plus=[a for a in terms if a['ok']]
        choices={}
        for q in plus:
            if q['c'] in submissions:continue
            key=q['d'],q['c'];opt=alt[key]-{uid}
            if opt:choices[key]=sorted(opt)
        othersigned={k:v for k,v in choices.items()if set(v)&done[k]}
        assert response<=invited and reacted<=invited
        sets=dict(volger=seen,eerderDanBod=previous,eerderDanKeuze=prior,
            actiefBijEerste=liveFirst,actiefBijEersteEnEerder=liveFirst&previous,actiefBijKeuze=liveFinal,
            onderzocht=allc(terms),haalbaar=allc(plus),naEersteDag=allc(a for a in terms if a['c'] in early and a['d']>first),
            uitgenodigd=allc(invites),uitgenodigdLater=invited,naUitnodigingOnderzocht=reacted,
            naUitnodigingBod=response,naUitnodigingGeldig=response&eligible,
            anderBod=submissions,inLaatsteRonde=others,geldig=eligible,
            alternatief={k[1]for k in choices},alternatiefGetekend={k[1]for k in othersigned})
        result.append(dict(id=uid,naam=r['name'],eerste=first,tekendag=d,club=buyer,ploeg=data['clubs'][buyer],eersteBieder=f['c'],
            snelleKeuze=d==first and not submissions,tweedeKans=bool(prior and first==d and not submissions),uitslag=final is not None,
            links={k:sorted(v)for k,v in sets.items()},alternatieven=[[j,c,v,sorted(done[j,c]&set(v))]for (j,c),v in choices.items()]))
    count=lambda cond:sum(bool(cond(r))for r in result)
    totals={key:count(lambda r:r['links'][key])for key in result[0]['links']}
    totals.update(snel=count(lambda r:r['snelleKeuze']),snelEerderGezien=count(lambda r:r['tweedeKans']),
      snelEerderActief=count(lambda r:r['snelleKeuze']and r['links']['actiefBijEersteEnEerder']),
      vroeg=count(lambda r:r['tekendag']<=2),geenAndereAlgemeen=count(lambda r:not r['links']['anderBod']),
      anderGeldigLaat=count(lambda r:bool(r['links']['geldig'])and r['tekendag']==r['eerste']))
    return {'v':ver,'openingsgroep':len(ids),'getekend':len(result),**totals},result
if __name__=='__main__':
    std,meet=map(read,['basis','waarneming'])
    data=[]
    for v,m in meet.items():
        total,rows=analyse(json.loads((src/(v+'.json')).read_text()),v)
        assert m['d27']['n']==len(rows)
        if v in std:assert {k:x for k,x in std[v].items()if k!='ms'}=={k:x for k,x in m.items()if k!='ms'}
        total['vergelijking']=v in std
        print(json.dumps(total,ensure_ascii=False));data.append(total)
        (src/(v+'-detail.json.gz')).write_bytes(gzip.compress(json.dumps(rows,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
    if data:(src/'uitslag.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
