"""Kleine leescontrole op de eigen marktwaarneming, uitsluitend lokale bestanden."""
from fractions import Fraction
from pathlib import Path
import json
from collections import Counter
root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/duur327/reactie/markt336'
read=lambda p: json.loads((root/p).read_text())
build='0840afb0a8596cd8de8e8708059a3f0d987bb534ab59ee78f7590631fa810d07'
def weeks(day):
    paydays=[(172*i+26)//52 for i in range(53)]
    n=max(i for i,d in enumerate(paydays)if d<=day)
    return n+Fraction(day-paydays[n],paydays[n+1]-paydays[n])
def interest():
    w=read('markt336.json');q=read('markt336-uit.json')
    full=read('markt336-extra.json')
    assert all(full[k]==v for k,v in w.items())
    assert full['snapshot']=='9b818c4f795e44944b0f746a9743365f1b94069ae78683726f2d26babf6022fe'
    d,h=full['finance']['c29'],full['finance']['c232']
    assert (d['sales'],h['signings'],d['term'],h['term'])==(103+55,103+31,-51,51)
    assert all(x['cost']==x['paid'] and not x['due'] for x in (d,h))
    assert w['build']==q['build']==build and q['txCount']==len(w['market'])
    assert not w['entries'] and all('c29' not in clubs for d,match,clubs in w['kinds'])
    assert len(w['kinds'])==16
    assert q['issued']==w['issued']
    free={x[2]:x for x in w['market'] if x[4]=='free' and x[7]=='Transfervrij'}
    rows=q['summaries'];indexed={x['id']:x for x in rows}
    assert len(rows)==len(indexed)
    print('Handtekeningen vrij, al vrije spelers, overig',len(free),len(rows),[(x[3],x[1]) for k,x in free.items() if k not in indexed])
    for uid,u in indexed.items():
        assert [free[uid][1],free[uid][5]]==[u['day'],u['winner']]
        bids=[a for a in q['agents'][uid]if a['k']=='b']
        assert u['bid']==bids[0]['d'] and u['others']==len({e['c']for e in bids}-{u['winner']})
        assert u['immediate']==(u['day']==u['bid'] and not u['others'])
    def stat(rs):
        fast=[x for x in rs if x['immediate']]
        return len(rs),sum(x['followers']>0 for x in rs),sum(x['others']>0 for x in rs),len(fast),sum(x['early']>0 for x in fast),sum(bool(x['active']) for x in fast),sum(bool(x['positive']) for x in fast)
    print('Vrij, andere volger, andere bieder, direct, eerder, actief, positief',stat(rows))
    assert stat(rows)==(79,79,55,6,3,3,2)
    assert [sum(x['day']<=d for x in rows) for d in (20,21)]==[75,77]
    for name,buyer,other in [('Florian Fuchs','c77','c7'),('Youssouf Mukau','c7','c77')]:
        r,=(x for x in rows if x['name']==name)
        assert r['winner']==buyer and r['day']==2 and r['immediate'] and other in r['positive']
        assert any(a['k']=='a' and a['d']==1 and a['c']==other for a in q['agents'][r['id']])
    print('Einddag met 76',[(d,stat(ss))for d in range(27) if len(ss:=[x for x in rows if x['day']<=d])==76])
    print('Direct',[(x['name'],x['day'],x['positive']) for x in rows if x['immediate']])
    # responses42 via de module-export registreert alleen het externe pad.
    # De interne oproep van de eigen module is niet waargenomen.
    first,last=q['fast'][0]
    assert first[1]==11 and last[1]==25 and first[5]==last[4]=='c29'
    assert len(q['fast'])==1 and last[6]==103
    assert len(q['checks'])==4 and all(c['original'] and not c['low'] for c in q['checks'])
    assert min(e['d']for e in q['events']if e['club']=='c232')==21
    print('Toetsen',q['checks'])
    signs=[e for e in q['events']if e['k']=='sign']
    assert [s['d'] for s in signs]==[11,25]
    assert all(s['agreed'] and s['salary']>=s['minimum'] for s in signs)
    assert signs[1]['terms']==full['signed']
    print('Handtekeningen',[(e['d'],e['club'],e['salary'],e['sign'],e.get('agreed'),e.get('minimum'))for e in signs])
    diff=weeks(last[1])-weeks(first[1]);assert diff==Fraction(13,3)
    salary=round(1000*signs[0]['salary'])
    fixed=sum(e['bill']['amount'] for e in w['issued'] if not e['bill'].get('conditional'))
    contingent=sum(e['bill']['amount'] for e in w['issued'] if e['bill'].get('conditional'))
    assert (fixed,contingent)==(51,5)
    net=1000*last[6]-round(1000*signs[0]['sign'])-salary*diff
    assert (salary*diff,net-fixed*1000,net)==(1560,49440,100440)
    print('Vast loon naar tijd, direct na vaste kosten, incl. onbetaalde vordering',float(salary*diff),float(net-fixed*1000),float(net))
def antwerp():
    auto,manual=map(json.loads,(root/'antwerp336.jsonl').read_text().splitlines())
    for q in [auto,manual]:
        assert q['fingerprint']['build']==build and len(q['clubs'])==272
        club=next(x for x in q['clubs'] if x['id']=='c211')
        assert not club['verbod'] and (club['spelers'],club['kas'])==(8,835687)
        assert [club[k] for k in ('mandaat','bekeken','gesprek','akkoord','positief','bod')]==([1,109,16,15,7,1] if q is auto else [0]*6)
        print('Antwerp',q['fingerprint']['user'],club)
        print([x for x in q['register']if x[0]=='bod'])
    print('Automatische clubs naar laatste stap',Counter(next((k for k in ('bod','positief','akkoord','gesprek','actief')if c[k]),'inactief')for c in auto['clubs']))
if __name__=='__main__':
    interest()
    antwerp()

def repeat():
    # Alleen de waarnemingen die beide runs zelf deden.
    first=read('markt336-uit.json')
    second=read('markt337-uit.json')
    assert first.pop('build')==build
    current=second.pop('build')
    assert current=='c94c9ab7e9327dd9ba96972a47acc43473f6e643d2e7c1d1e9f8ab144fd0f3be'
    assert first.pop('issued') and second==first
    def cases(s):
        return [json.loads(row) for row in (root/f'antwerp{s}.jsonl').read_text().splitlines()]
    pairs=list(zip(cases(336),cases(337),strict=True))
    assert len(pairs)==2
    for old,new in pairs:
        a,b=old['fingerprint'],new['fingerprint']
        assert a.pop('build')==build and b.pop('build')==current
        # De slotstand omvat o.a. gewijzigd geheugen bij het verhuren van een speler.
        assert a.pop('slot') and b.pop('slot')
        assert old==new
    print('Beide Antwerp-keuzes en openingsmarkt gelijk op',current[:8],second['txCount'],'mutaties')
repeat()
