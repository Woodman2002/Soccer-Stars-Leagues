"""40-32. Read archived S1 and S2 only, with the original 2.41 HTML in its ZIP.
python3 -B tools/eerstewissels241.py ORIGINAL_ZIP SIM241 SIM257 [OUT]
"""
import csv
import gzip
import json
import sys
import zipfile
from collections import Counter
from decimal import Decimal
from fractions import Fraction
from hashlib import sha256
from itertools import combinations, product
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[4]) if len(sys.argv)>4 else ROOT/'docs/meting-3.0/duur241/wissels'
BUILD = {'2.41':'787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d',
         '257':'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'}
with zipfile.ZipFile(sys.argv[1]) as z:
    source=z.read('Onderzoek-2.41.html')
    handoff=z.read('SSL-2.42AE-Overdracht.md')
assert sha256(source).hexdigest()=='aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'
assert sha256(handoff).hexdigest()=='6db6677258ae03bc32497ed3e7dcb4336d320060129665b6fd964206b12606cf'
html=json.JSONDecoder().raw_decode(source.decode().split('const data=',1)[1])[0]['clubs']
assert '244 van de 487 plaatswisselingen' in handoff.decode()
# Documentary observations in O, not reconstructed player-level evidence.
for file,text in [('wachten-voorcontract42','28 nieuwe spelers in hun beste vijf via een voorcontract'),
                  ('overtal42','60 spelers in dienst die een jaar eerder bij de beste vijf zaten')]:
    doc=(ROOT/'docs/archief'/f'{file}.md').read_text(encoding='utf-8')
    assert text in doc and ' O' in doc and 'onder 55' in doc

with gzip.open(ROOT/'docs/meting-3.0/markt/terugmelding/bron/3715973.json.gz') as f:
    partial=json.load(f)['players']
assert len(partial)==135 and sum(e['k']=='s' for p in partial for e in p['events'])==111
assert max(e['d'] for p in partial for e in p['events'])==26

def euros(number):
    result=Decimal(str(number))*1000
    assert result==int(result)
    return int(result)

def write(name,items):
    with (OUT/f'{name}.csv').open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=items[0].keys(),delimiter=';',lineterminator='\n')
        writer.writeheader()
        for row in items:
            writer.writerow({k:str(round(float(v),5)).replace('.',',') if isinstance(v,(float,Fraction)) else v
                             for k,v in row.items()})

def value(team):
    if len(team)>=5:
        return Fraction(sum(sorted((r['rating'] for r in team.values()),reverse=True)[:5]),5)

def possible(team):
    cutoff=sorted((r['rating'] for r in team.values()),reverse=True)[4]
    sure={i for i,r in team.items() if r['rating']>cutoff}
    tied=[i for i,r in team.items() if r['rating']==cutoff]
    return [sure | set(row) for row in combinations(tied,5-len(sure))]

def best(team,old=(),reverse=False):
    keys=sorted(team,reverse=reverse)
    return set(sorted(keys,key=lambda i:(-team[i]['rating'],i not in old))[:5])

def by_report(key,season,team):
    titles={f"{p['name']} ({p['rating']})":i for i,p in team.items()}
    assert len(team)==len(titles)
    printed=html[key]['open'][season-1]
    assert printed['q']==printed['own']==float(value(team))
    return {titles[k] for k in printed['five']}

def analyse(rev,folder):
    def read(y,kind):
        with gzip.open(folder/f'season-{y}-{kind}.json.gz') as f:
            data=json.load(f)
        assert (data['year'],data['seed'])==(y,23901)
        if rev!='2.41' or kind!='players':
            assert data['build']==BUILD[rev]
        return data

    opening=[read(y,'opening') for y in (1,2)]
    for snap in opening:
        assert snap['day']==0 and len(snap['clubs'])==272
        assert not any(p.get('owner') for c in snap['clubs'].values() for p in c['roster'])
        assert not any(p.get('owner') for p in snap.get('external42',[]))
    first,second=[snap['clubs'] for snap in opening]
    assert set(first)==set(second)
    if rev=='2.41':
        assert set(first)==set(html)
    ids=[c for c,row in first.items() if row['quality']<55]
    clubs=[c for c,row in first.items() if value({p['id']:p for p in row['roster']})<55]
    assert ids==clubs
    if rev=='2.41':
        assert set(ids)=={c for c in html if html[c]['open'][0]['own']<55}
    players=read(1,'players')
    sales=players['market']
    graduate={(t,p):s for p,s,t in players['graduates']}
    tx={(t,p):r for r in sales for y,d,p,n,s,t,price,kind,rating in [r] if kind!='Huur'}
    pre={}
    contracts={}
    zero={(r[5],r[2]) for r in read(2,'players')['market']
          if r[0]==2 and r[1]==0 and r[4]=='free' and not r[6] and r[7]=='Transfervrij'}
    if rev=='257':
        # Day zero also contains regular deals made AFTER the snapshot.
        with gzip.open(folder/'season-2-events.jsonl.gz') as f:
            for line in f:
                if line.startswith(b'{"year":2,"day":1,'):
                    break
                if b'"event":"pre-arrival"' in line:
                    e=json.loads(line)
                    if e['registered']:
                        k=(e['club'],e['player'])
                        assert e['year']==2 and e['day']==0 and k not in pre
                        pre[k]=e
        assert set(pre)<=zero and len(zero)==169 and len(pre)==167
        with gzip.open(folder/'season-1-events.jsonl.gz') as f:
            for line in f:
                if b'"event":"signed"' not in line:
                    continue
                e=json.loads(line)
                k=(e['club'],e['player'])
                # A later renewal may also produce a "signed" event.
                if k in tx and tx[k][7]=='Transfervrij' and tx[k][1]==e['day'] and not e['contract']:
                    assert k not in contracts and e['year']==1
                    contracts[k]=e
    else:
        assert len(zero)==5
    for c,i in zero:
        if c in second:
            assert any(p['id']==i for p in second[c]['roster'])==((c,i) in pre)

    starts=Counter()
    minutes=Counter()
    games=Counter()
    score=Counter()
    for year in (1,2):
        season=read(year,'lineups')
        assert season['perHalf']==20 and not season['missing'] and not season['forfeits']
        assert season['recorded']==len(season['games'])
        for g in season['games']:
            for team in g['teams']:
                c=team['club']
                if c not in ids:
                    continue
                entries=team['entries']
                starters=[p for p in entries if p['start']]
                assert len(starters)==5 and sum(p['rating'] for p in starters)/5==team['starting']
                if g['type'] in ('league','wait'):
                    games[c,year]+=1
                    score[c,year]+=sum(p['rating'] for p in starters)
                if year==2:
                    for p in entries:
                        starts[c,p['id']]+=int(p['start'])
                        if rev=='257':
                            minutes[c,p['id']]+=p['minutes']

    results=[]
    details=[]
    modes={}
    margins=Counter()
    limits=Counter()
    for c in sorted(ids,key=lambda x:int(x[1:])):
        a,b=[{p['id']:p for p in snap[c]['roster']} for snap in (first,second)]
        for team,snap in ((a,first),(b,second)):
            assert len(team)>=5 and len(team)==len(snap[c]['roster'])
            assert float(value(team))==snap[c]['quality']
            assert 52*sum(euros(p['weekly']) for p in team.values())==euros(snap[c]['annualWages'])
        base=dict(proef=rev,id=c,club=first[c]['name'])
        route={}
        prices=Counter()
        for i in b:
            k=(c,i)
            assert sum([i in a,k in pre,k in tx,k in graduate])==1,(rev,c,i)
            if i in a:
                route[i]='eigen'
            elif k in pre:
                route[i]='voorcontract'
                assert pre[k]['weekly']==b[i]['weekly']
            elif k in tx:
                year,day,player,name,seller,target,price,kind,rating=tx[k]
                assert year==1 and kind in ('Transfer','Transfervrij','Koopoptie')
                assert (kind=='Transfervrij')==(seller=='free')
                route[i]='vrij' if seller=='free' else 'koop'
                prices[i]=euros(price)
            else:
                route[i]='eigen_opleiding' if graduate[k]==c else 'andere_opleiding'
        a5=best(a)
        b5=best(b,a5)
        def count(u,v):
            out=u-v
            new=v-u
            free={i for i in new if route[i]=='vrij'}
            pres={i for i in new if route[i]=='voorcontract'}
            assert len(new)==len(out)
            return Counter(wissels=len(new),gebleven=len(out&set(b)),vrij=len(free),
                           voorcontract=len(pres),samen=len(free|pres))
        variants={'zoals 121':(a5,b5),'omgekeerde ID':(best(a,reverse=True),best(b,best(a,reverse=True),True)),
                  'openingsvolgorde':(set(sorted(a,key=lambda i:-a[i]['rating'])[:5]),
                                       set(sorted(b,key=lambda i:-b[i]['rating'])[:5]))}
        if rev=='2.41':
            variants['HTML']=(by_report(c,1,a),by_report(c,2,b))
        oldsets,newsets=possible(a),possible(b)
        for mode,(u,v) in variants.items():
            assert u in oldsets and v in newsets
            modes.setdefault(mode,Counter()).update(count(u,v))
        possibilities=[count(u,v) for u,v in product(oldsets,newsets)]
        for measure in possibilities[0]:
            margins[measure]+=min(row[measure] for row in possibilities)
            limits[measure]+=max(row[measure] for row in possibilities)

        new=b5-a5
        out=a5-b5
        kept=out&set(b)
        baseline=mean(Fraction(a[i]['rating']) for i in out) if out else 0
        parts=Counter()
        for i in b5:
            if i in a5:
                parts['blijver']+=Fraction(b[i]['rating']-a[i]['rating'],5)
            else:
                category='bank' if i in a else route[i]
                parts[category]+=(b[i]['rating']-baseline)/5
        assert sum(parts.values())==value(b)-value(a)

        row=dict(**base,begin=value(a),eind=value(b),groei=value(b)-value(a),
                 omvang_S1=len(a),omvang_S2=len(b),loon_S1=euros(first[c]['annualWages']),
                 loon_S2=euros(second[c]['annualWages']),**count(a5,b5),
                 jaarloon_gebleven=52*sum(euros(b[i]['weekly']) for i in kept),
                 starts_gebleven=sum(starts[c,i] for i in kept),transfersom_nieuwe_vijf=sum(prices[i] for i in new),
                 grens_gelijk_S1=int(len(oldsets)>1),grens_gelijk_S2=int(len(newsets)>1))
        for cat in ['blijver','bank','eigen_opleiding','andere_opleiding','vrij','voorcontract','koop']:
            row['bijdrage_'+cat]=parts[cat]
        for y in [1,2]:
            row[f'duels_S{y}']=games[c,y]
            row[f'basis_S{y}']=Fraction(score[c,y],games[c,y]*5)
        for name,omit in [('vrij',{'vrij'}),('voorcontract',{'voorcontract'}),('beide',{'vrij','voorcontract'})]:
            row[f'zonder_{name}']=value({i:p for i,p in b.items() if route[i] not in omit})
        results.append(row)
        for i in sorted(a5|b5):
            person=b.get(i) or a[i]
            status='blijver' if i in a5&b5 else ('bank' if i in a else route[i]) if i in new else (
                'behouden' if i in kept else 'vertrokken')
            alternative=value({j:p for j,p in b.items() if j!=i}) if i in new else None
            terms=None
            if rev=='257' and status in ('vrij','voorcontract'):
                terms=pre[c,i] if status=='voorcontract' else contracts[c,i]
            details.append(dict(**base,speler_id=i,naam=person['name'],status=status,
                rating_S1=a.get(i,{}).get('rating'),rating_S2=b.get(i,{}).get('rating'),
                weekloon_S2=euros(b[i]['weekly']) if i in b else None,
                plek_S2=int(i in b5),starts_S2=starts[c,i],minuten_S2=minutes[c,i] if rev=='257' else None,
                winst_tegen_zesde=value(b)-alternative if alternative is not None else None,
                transfersom=prices[i] if i in new else None,
                weekloon_bij_tekenen=euros(terms['weekly']) if terms else None,
                tekengeld_transfervrij=euros(terms['signing']) if terms else None))
    modes['minimum per kolom']=margins
    modes['maximum per kolom']=limits
    checks=[dict(proef=rev,volgorde=mode,**v) for mode,v in modes.items()]
    assert len(results)==(39 if rev=='2.41' else 38)
    assert sum(r['wissels'] for r in results)==(35 if rev=='2.41' else 67)
    assert sum(r['gebleven'] for r in results)==(18 if rev=='2.41' else 48)
    assert sum(r['voorcontract'] for r in results)==(0 if rev=='2.41' else 12)
    assert sum(r['vrij'] for r in results)==(7 if rev=='2.41' else 21)
    assert sum(r['groei']>0 for r in results)==(32 if rev=='2.41' else 31)
    assert len(details)==len(results)*5+sum(r['wissels'] for r in results)
    print(rev,len(results),'clubs.',dict(modes['zoals 121']))
    return results,details,checks

def summary(rows,players):
    r=rows[0]['proef']
    incoming=[p for p in players if p['status'] in ('vrij','voorcontract')]
    retained=[p for p in players if p['status']=='behouden']
    assert len(retained)==sum(t['gebleven'] for t in rows)
    assert len(incoming)==sum(t['samen'] for t in rows)
    assert all(p['winst_tegen_zesde'] is not None for p in incoming)
    assert all(t['zonder_beide'] is not None for t in rows)
    out=dict(proef=r,clubs=len(rows),stijgers=sum(t['groei']>0 for t in rows),dalers=sum(t['groei']<0 for t in rows),
             meer_loon=sum(t['loon_S2']>t['loon_S1'] for t in rows),
             duurder_zonder_groei=sum(t['loon_S2']>t['loon_S1'] and t['groei']<=0 for t in rows),
             betere_basis=sum(t['basis_S2']>t['basis_S1'] for t in rows),
             groei_en_betere_basis=sum(t['basis_S2']>t['basis_S1'] and t['groei']>0 for t in rows),
             clubs_met_transfervrij=sum(bool(t['samen']) for t in rows),
             verlies_bij_weglaten=sum(t['zonder_beide']<t['eind'] for t in rows),
             winst_tegen_zesde=sum(p['winst_tegen_zesde']>0 for p in incoming),
             transfervrij_gestart=sum(p['starts_S2']>0 for p in incoming),
             behouden_gestart=sum(p['starts_S2']>0 for p in retained),
             behouden_gespeeld=sum(p['minuten_S2']>0 for p in retained) if r=='257' else None,
             loon_zonder_minuten=sum(p['weekloon_S2']*52 for p in retained if not p['minuten_S2']) if r=='257' else None,
             jaarloon_transfervrij=sum(p['weekloon_S2']*52 for p in incoming),
             tekengeld_transfervrij=sum(p['tekengeld_transfervrij'] for p in incoming) if r=='257' else None)
    for k in ('begin','eind','groei','basis_S1','basis_S2','zonder_beide',*[x for x in rows[0] if x.startswith('bijdrage_')]):
        out[k]=mean(t[k] for t in rows)
    for k in ('loon_S1','loon_S2','wissels','gebleven','vrij','voorcontract','samen','jaarloon_gebleven',
              'omvang_S1','omvang_S2','transfersom_nieuwe_vijf'):
        out[k]=sum(t[k] for t in rows)
    assert out['eind']-out['begin']==out['groei']
    assert out['jaarloon_gebleven']==sum(p['weekloon_S2']*52 for p in retained)
    if r=='257':
        assert out['tekengeld_transfervrij']==283000
        assert out['behouden_gespeeld']==22 and out['loon_zonder_minuten']==493480
    return out

data=[analyse(rev,Path(src)) for rev,src in zip(BUILD,sys.argv[2:4])]
assert len(data)==2
totals=[summary(a,b) for a,b,_ in data]
OUT.mkdir(exist_ok=True,parents=True)
write('overzicht',totals)
for name,(a,b) in zip(['clubs','spelers','grens'],zip(*data)):
    write(name,a+b)

