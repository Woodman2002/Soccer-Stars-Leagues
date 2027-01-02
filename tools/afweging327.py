"""De 89 bestaande kerncontracten na degradatie uit de vier Genk-dossiers."""
from pathlib import Path
from collections import defaultdict,Counter
import json,csv,gzip,sys,re,subprocess
from degradatie257 import BUILDS, eur, save

def population(path):
    known=defaultdict(dict)
    with gzip.open(path/'spelers.csv.gz','rt') as f:
        for r in csv.DictReader(f):
            if not r['rang_open'] or int(r['rang_open'])>5 or r['verandering']!='-1':
                continue
            if re.search(r'(?:^| / )0 Contract ',r['verloop']):
                continue
            known[int(r['proef']),int(r['jaar'])][r['speler']]=r
    assert sum(map(len,known.values()))==89
    return known

def market(root,y,targets):
    with gzip.open(root/'sim-23901-20'/f'season-{y}-events.jsonl.gz') as f:
        watched={i.encode() for i in targets}
        for m in f:
            start=m.find(b'"player":"',0,160)
            if start<0:
                continue
            i=m[start+10:m.find(b'"',start+10)]
            if i not in watched:
                continue
            r=json.loads(m);i=i.decode()
            if r.get('year')!=y or r.get('player')!=i:continue
            k=targets[i]['id']
            t,c=r['event'],r.get('club')
            owner=(r.get('owner') if t in ('negotiation','follow') else
                r.get('from') if t.startswith('international') else
                c if t in ('renewal','retention','pre-decision') else r.get('prior'))
            if owner!=k or t not in ('follow','fee-opening','negotiation','transfer-proposal','pre-offer',
               'international-search','international-offer','pre-decision','retention','renewal'):
                continue
            yield r

def enc(data):
    return ' / '.join(' '.join(str(j) for j in m) for m in data)
def decimal(v):
    return round(v,4) if v is not None else None
def process(root,v,y,targets):
    page=defaultdict(dict)
    keep=defaultdict(list)
    for r in market(root,y,targets):
        t,c,d,i=r['event'],r['club'],r['day'],r['player']
        if t in ('renewal','retention','pre-decision'):
            item=[d,t,r.get('accepted'),r.get('listed'),r.get('retain'),r.get('exit'),decimal(r.get('shortage')),r.get('winner')]
            if t=='pre-decision':
                a=r.get('assessment') or {}
                item.extend([a.get('choice'),a.get('home'),a.get('reason')])
            keep[i].append(item)
            continue
        if c==targets[i]['id']:
            continue
        row=page[i].setdefault(c,dict(scout=[],fee=[],talk=[],submit=[],international=[]))
        if t=='follow':
            row['scout'].append([d,decimal(r.get('fit'))])
        if t=='fee-opening':
            row['fee'].append([d,eur(r.get('ask')),eur(r.get('limit')),eur(r.get('openingFee')),r.get('estimate')])
        if t=='negotiation':
            row['talk'].append([d,int(r['accepted']),r.get('rejection') or '',eur(r.get('fee')),eur(r.get('weekly')),eur(r.get('proposedWeekly'))])
        if t in ('transfer-proposal','pre-offer','international-offer'):
            row['submit'].append([d,t,int(r.get('held') or r.get('submitted') or (t=='international-offer' and not r.get('refused'))),
             eur(r.get('fee')),eur(r.get('weekly')),r.get('reason') or r.get('refused') or ''])
        if t=='international-search':
            row['international'].append([d,int(r['feasible']),int(bool(r.get('expiry'))),int(bool(r.get('loan')))])
    return dict(page=page,keep=keep)
def morning(root,modern,y,day,ids):
    output=subprocess.check_output(['node',Path('tools/afweging327.mjs'),root,modern,str(y),str(day),*ids])
    return json.loads(output)

def checks(group):
    silent={(121,8):'pyivesm-4',(257,8):next(i for i,row in group[257,8].items() if row['naam']=='Benjamin Girard')}
    for v,y in sorted([(v,y)for v in [121,257]for y in range(2,11)],reverse=True):
        ids=list(group.get((v,y),{}))
        yield v,y,0,ids
        if (v,y) in silent:
            assert silent[v,y] in ids
            for day in (17,19,22,27,164,172):
                yield v,y,day,[silent[v,y]]
def slots(root,y,ids):
    output=subprocess.check_output(['node',Path('tools/afweging327.mjs'),root,'slot',str(y),'0',*ids])
    return {a['id']:a for a in json.loads(output)}
def details(root,y,targets):
    result={i:dict(renewal=[],personal=[],signed=[],close=[],loan=[])for i in targets}
    with gzip.open(root/'sim-23901-20'/f'season-{y}-events.jsonl.gz') as f:
        needle=re.compile(b'"(?:'+b'|'.join(t.encode()for t in targets)+b')"')
        for m in f:
            if not any(t in m[:90] for t in (b'"loan-list"',b'"renewal"',b'"negotiation"',b'"signed"',b'"pre-arrival"',b'"live-choices44"')):
                continue
            if not needle.search(m):continue
            r=json.loads(m)
            if r.get('year')!=y:continue
            t,c,d,i=r['event'],r.get('club'),r['day'],r.get('player')
            if t=='loan-list':
                for o in r.get('options')or[]:
                    if o[0]in targets and targets[o[0]]['id']==o[1]:
                        result[o[0]]['loan'].append([d,c,eur(o[2]),o[3],decimal(o[4]),int(bool(r.get('chosen')and i==o[0]))])
            if i not in targets:continue
            k=targets[i]['id']
            if t=='renewal'and c==k:
                a=r['review']
                reasons=sorted(set(x.get('reason')or x.get('decision') for x in a.get('variants44',[])if x.get('reason') or x.get('decision')))
                result[i]['renewal'].append([d,eur(r.get('weekly')),r.get('role'),int(r['accepted']),r.get('years'),r.get('request'),a.get('refusedReason'),reasons])
            if t=='negotiation' and r.get('owner')==k:
                result[i]['personal'].append([d,c,r.get('reason'),r.get('rejection'),r.get('refusal'),r.get('role'),r.get('report')])
            if t=='signed'and (r.get('prior')==k or c==k):
                result[i]['signed'].append([d,c,r.get('prior'),eur(r.get('weekly')),r.get('years'),r.get('role')])
            if t=='live-choices44':
                bids=[[b['club'],b['valid'],eur(b.get('fee'))]for b in r.get('bids',[])if b.get('owner')==k]
                if bids:result[i]['close'].append([d,c,bids])
    return result
def key(v,y,i):
    return {'proef':v,'jaar':y,'speler':i}

def concat(items):
    return ' / '.join(str(x) for x in items if x)

def grouped(items):
    return concat(f'{k} {n}' for k,n in sorted(Counter(items).items()) if k)

def maximum(bids):
    good=[(a[2]/a[1],a[2],c,a) for c,b in bids.items() for a in b['fee'] if a[1]>0]
    ratio,_,club,top=max(good,default=[None,None,None,[None]*5])
    return dict(topclub=club,dag=top[0],vraagprijs=top[1],plafond=top[2],opening=top[3],schatting=top[4],ratio=decimal(ratio))

def analyse(v,y,targets,tx,detail,slot,out):
    for i,r in sorted(targets.items()):
        meta=key(v,y,i)
        bids=tx['page'].get(i,{})
        info=detail[i]
        end=slot[i]
        own=r['id']
        defs=tx['keep'].get(i,[])
        actual=[e for e in end['events'] if e[2]=='Verlenging' and e[3]==own]
        signed=[s for s in info['signed']if s[2]==own]
        assert bool(actual)==bool(r['bijgetekend'])
        assert (end['team']==own)==(r['volgende']==r['club'])
        if end['team']==own:
            route='verlengd'if actual else 'doorlopend'
            if not actual:assert int(r['contract_na'])==int(r['contract'])-1
        elif 'Transfer 'in r['transfers']:route='verkocht'
        elif r['gekozen']:
            route='voorcontract'
            assert end['team']==r['gekozen'].split()[-1]
        else:
            assert end['team']in ('gestopt','vrij')
            route=end['team']
        def entries(what):return [a for b in bids.values()for a in b[what]]
        def count(what):return sum(bool(b[what])for b in bids.values())
        submit=entries('submit')
        fees=entries('fee')
        talks=entries('talk')
        assert count('talk')==int(r['gesprek'])
        possible=sum(a[2]>=a[1]>0 for a in fees)
        status=('persoonlijk' if talks else 'poging' if submit else 'geen prijs' if not fees else
                'plafond haalt vraag'if possible else 'plafond lager')
        params={k:r[k]for k in 'id club naam rang_open rating leeftijd contract week referentie stap eis binding ambitie familie vertrouwen druk wil_hoger wil_zonder_binding vraag oorzaak status weigert'.split()}
        cases={k:r[k]for k in 'bijgetekend verloop transfers volgende contract_na week_na'.split()}
        if route=='verkocht':
            assert signed and signed[0][1]!=own
        if actual:
            assert sorted((e[1],eur(e[4]))for e in actual)==sorted((s[0],s[3])for s in signed if s[1]==own)
        row=dict(**meta,**params,markt=status,gevolgd=count('scout'),prijzen=count('fee'),keer=len(fees),
            dekking=possible,**maximum(bids),persoonlijk=count('talk'),toetsen=len(talks),
            haalbaar=sum(a[1]for a in talks),afgewezen=grouped(a[2]for a in talks if a[2]),
            reden=grouped(a[2]for a in info['personal']if a[2]),biedingen=len(submit),huurkeuze=len(info['loan']),
            huur=enc(info['loan']),aanbod=enc([[a[0],c,*a[1:]]for c,b in bids.items()for a in b['submit']]),
            voorbesluit=enc([[a[0],*a[7:]]for a in defs if a[1]=='pre-decision']),
            verlengtoets=len(info['renewal']),plan=sum(a[3]for a in info['renewal']),
            bezwaar=concat(sorted(set(z for a in info['renewal']for z in [a[6],*a[7]]if z and z!='possible'))),
            vergelijking=enc(info["close"]),handtekening=enc(signed),uitkomst=route,volgend_id=end['team'],**cases)
        out['afweging'].append(row)
        for club,b in sorted(bids.items()):
            reject=[a for a in info['personal'] if a[1]==club and a[2]]
            out['clubs'].append(dict(**meta,kandidaat=club,gevolgd=enc(b['scout']),keer=len(b['fee']),
                **maximum({club:b}),voorwaarden=enc(b['talk']),reden=grouped(a[2]for a in reject),
                aanbod=enc(b['submit'])))
        for a in info['renewal']:
            out['verlenging'].append(dict(**meta,dag=a[0],loon=a[1]if a[3]else None,rol=a[2],plan=a[3],
               duur=a[4],verzoek=a[5],bezwaar=a[6],varianten=concat(a[7]),
               getekend=any(e[1]==a[0]for e in actual)))

def audit(groups,roots,current,out):
    for v,y,d,ids in checks(groups):
        logged,modern=morning(roots[v],current,y,d,ids)
        assert logged['build']==BUILDS[v]
        assert set(ids)=={a['id']for a in logged['lines']}
        for old,new in zip(logged['lines'],modern['lines'],strict=True):
            assert all(old.get(k)==new.get(k) for k in old.keys()|new.keys()if k not in ('richtprijs','grens'))
            i=old['id']
            if not d:
                r=groups[v,y][i]
                assert old['club']==r['id'] and old['week']==int(r['week'])
                assert old['risico']==float(r['druk']) and str(old['hoger'])==r['wil_hoger']
            case=dict(**key(v,y,i),dag=d)
            case.update({k:old.get(k) for k in ('club naam week ref contract risico hoger hard competitie rol stap loonbijdrage '
                'binding geloof loyaal ambitie vertrouwen verzoek reden geblokkeerd promotie verkoop gesloten vervanger '
                'richtprijs grens lijst uitstap selectie huur').split()})
            case['hechting']=case.pop('binding')
            case.update(nieuwe_prijs=new.get('richtprijs'),nieuwe_grens=new.get('grens'))
            for field in ('try','yes'):
                for label,value in zip(('druk','vertrek','geloof','status','verzoek'),old.get(field,[None]*5),strict=True):
                    case[field+'_'+label]=value
            out['ochtenden'].append(case)
        for sample in logged,modern:
            for a in sample['family']:
                params={k:a.get(k) for k in 'naam nat familie club rol sterkte tegen eerder met zonder vraagt akkoord akkoord_zonder waarom verschil'.split()}
                out['familie'].append(dict(**key(v,y,a['speler']),worker=sample['build'][:8],**params))

def promises(v,y,targets,slot,root,current,out):
    old,new=morning(root,current,y,164,['--afspraak',*targets])
    assert old['agreements']==new['agreements']
    seen=set()
    for x in old['agreements']:
        i=x['speler']
        assert i in targets and i not in seen
        seen.add(i)
        if x['club']!=targets[i]['id'] or x.get('afspraak')!='promotion':
            continue
        pact=[a for a in slot[i]['pact'] if a['club']==x['club'] and a['from']==x['begonnen']]
        assert len(pact)<=1
        e=pact[0] if pact else {}
        fields={k:x.get(k)for k in 'club naam status reden toets hoger hard vertrouwen stevig trainer nu seizoen geloof zonder'.split()}
        out['promotie'].append(dict(**key(v,y,i),**fields,besproken=e.get('startDay34'),door=e.get('by42'),
         afloop=e.get('day'),nagekomen=e.get('kept'),waarom=e.get('reason')))
    assert seen==set(targets)

def main(a,b,current,target):
    roots={257:a,121:b}
    groups=population(target)
    out=defaultdict(list)
    for (v,y),group in sorted(groups.items()):
        root=roots[v]
        slot=slots(root,y,group)
        analyse(v,y,group,process(root,v,y,group),details(root,y,group),slot,out)
        promises(v,y,group,slot,root,current,out)
    audit(groups,roots,current,out)
    assert Counter(r['uitkomst']for r in out['afweging'])==dict(doorlopend=41,verlengd=13,voorcontract=7,vrij=2,gestopt=7,verkocht=19)
    for name,rows in out.items():
        print(name,len(rows))
        save(target,name+'.csv.gz',rows)

if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))

