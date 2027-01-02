"""Eén dossier per unieke combinatie van een andere werkgever en een ondertekenaar."""
from pathlib import Path
import collections as c,json,gzip,csv,sys
root=Path('bewijs')
sources=['v241s1','v241s2','6ec28b8','a654648','2b79a90','3715973','e653bd9','v257']
def analyse(name):
    data=json.loads((root/(name+'.json')).read_text())
    details=json.load(gzip.open(root/(('v241'if name.startswith('v241')else name)+'-detail.json.gz')))
    if name.startswith('v241'):details=[q for q in details if q['seizoen']==int(name[-1])]
    observed={r['id']:r for r in details}
    offers=c.defaultdict(set);signed=c.defaultdict(set)
    for p in data['players']:
        for e in p['events']:
            if e['k']=='b':offers[e['d'],e['c']].add(p['id'])
            if e['k']=='s':signed[e['d'],e['c']].add(p['id'])
    counts=c.Counter();rows=[]
    for p in data['players']:
        if not p.get('signed'):continue
        d,winner=p['signed'];E=p['events'];first=next(e for e in E if e['k']=='b')
        links=observed[p['id']]['links']
        for who in links['volger']:
            track=[e for e in E if e.get('c')==who]
            watched=[e for e in track if e['k']=='f']
            live=who in first['live']
            public=watched[0]['d']<first['d']
            before=d>watched[0]['d']
            contacted=next((e for e in track if e['k']=='c'and e['d']>first['d']),None)
            counts['volgers']+=1
            if public:counts['voorBod']+=1
            if before:counts['voorTekenen']+=1
            if live:counts['actiefBijBod']+=1
            if public and live:counts['eerderActiefBijBod']+=1
            if not contacted:continue
            counts['uitgenodigd']+=1
            if contacted['d']==d:counts['uitgenodigdTekendag']+=1
            else:counts['uitgenodigdEerder']+=1
            terms=[e for e in track if e['k']in 'ax' and e['i']>contacted['i']]
            assessed=[e for e in terms if e['ok']]
            otherBids=set();otherSigned=set()
            for e in assessed:
                pair=e['d'],who
                otherBids.update(offers[pair]-{p['id']})
                otherSigned.update(offers[pair]&signed[pair]-{p['id']})
            bids=[e for e in track if e['k']=='b'and e['i']>contacted['i']]
            valid=who in links['geldig']and bool(bids)
            assert bool(terms)==(who in links['naUitnodigingOnderzocht'])
            assert bool(bids)==(who in links['naUitnodigingBod'])
            if terms:counts['berekend']+=1
            if assessed:counts['haalbaar']+=1
            if bids:counts['ingediend']+=1
            if valid:counts['geldig']+=1
            if bids and bids[0]['d']==contacted['d']:counts['zelfdeBieddag']+=1
            if bids and bids[0]['d']==d:counts['bodOpTekendag']+=1
            if not bids and assessed:
                counts['haalbaarZonderBod']+=1
                if otherBids:counts['anderBod']+=1
                if otherSigned:counts['andereAanwinst']+=1
            reason=sorted(set(e.get('rejection')or'geen registratie'for e in terms if not e['ok']))
            if not assessed and terms:
                counts['geenPakket']+=1
                counts['reden.'+('+'.join(reason)if len(reason)==1 else 'meerdere')]+=1
            rows.append([p['id'],p['name'],who,data['clubs'].get(who,''),watched[0]['d'],first['d'],int(live),contacted['d'],d,int(bool(terms)),int(bool(assessed)),'+'.join(reason),int(bool(bids)),int(valid),len(otherBids),len(otherSigned)])
    assert counts['uitgenodigd']==len(rows)==counts['uitgenodigdTekendag']+counts['uitgenodigdEerder']
    assert counts['geldig']<=counts['ingediend']<=counts['haalbaar']<=counts['berekend']<=counts['uitgenodigd']
    assert counts['geenPakket']+counts['haalbaar']==counts['berekend']
    assert counts['ingediend']+counts['haalbaarZonderBod']==counts['haalbaar']
    if name in ['e653bd9','v257']:
        with (root/('contacten-'+name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
            writer=csv.writer(f,delimiter=';',lineterminator='\n')
            writer.writerow(['Speler-ID','Speler','Andere club-ID','Andere club','Eerst gevolgd','Eerste bieddag','Actief bij eerste bod','Eerst uitgenodigd na eerste bieddag','Tekendag','Daarna berekend','Ten minste eenmaal haalbaar','Redenen van mislukte berekeningen','Bod na uitnodiging','Geldig in laatste ronde','Ander bod op dag van haalbaar pakket','Ander bod en contract op die dag'])
            writer.writerows(rows)
    print(json.dumps({'v':name,**counts},ensure_ascii=False))
for source in sources:analyse(source)
