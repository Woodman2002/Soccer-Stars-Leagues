from pathlib import Path
import gzip,json,csv,math
from collections import Counter
import sys


def lees(path):
    with gzip.open(path) as f:return json.load(f)


def overzicht(path):
    tabel=[];details=[];diff=[]
    sets={}
    for file in sorted(path.glob('*-all-0.json.gz')):
        if not file.name.startswith(('prijs-', 'historisch-')):continue
        other=Path(str(file).replace('-0.json.gz','-1.json.gz'))
        assert other.exists(), other
        a,b=map(lees,(file,other))
        for key in ('initial','seed','build','only'):
            assert a[key]==b[key]
        assert a['trial'] is False and b['trial'] is True
        assert a['without']==b['without']==0
        seed=str(a['seed'])
        sets[seed]=a
        v=a['list']
        def keuze(x,tag):
            keys=('club','id','week','held','fee') if tag=='bids' else ('club','id','week','appearance','goal')
            return tuple(x.get(k) for k in keys)
        row=dict(proef=seed,beoordeeld=a['all'],na=b['all'],premies=len(v),afname=sum(x['extra']>0 for x in v),afgevallen=sum(x['after']<=0 for x in v))
        for label,field in [('bids','biedingen'),('signed','getekend')]:
            before,after=(Counter(keuze(x,label) for x in s[label]) for s in (a,b))
            left,right=before-after,after-before
            row[field]=sum(before.values())
            row[field+'_vervallen']=sum(left.values());row[field+'_nieuw']=sum(right.values())
            for sign,d in [('vervallen',left),('nieuw',right)]:
                for x in d.elements():diff.append((seed,sign,field,x))
        row['tekst_gelijk']=int(a['records']==b['records'])
        row['hash_voor']=a['records'][-1];row['hash_na']=b['records'][-1];row['worker']=a['build'];row['wereld']=a['initial']
        tabel.append(row)
        actual={x['idx']:x for x in a['bids'] if x.get('idx') is not None}
        for i,x in enumerate(v):
            if x['score']<0:raise ValueError(x)
            assert x['score']>=x['after']-1e-8
            prior=x['oldGoals']/(5+x['oldMinutes']/90)
            ae=min(x['available'],x['minutes']/90*1.25)*x['appearance']
            be=x['minutes']/90*prior*x['goal']
            assert math.isclose(x['extra'],ae+be,abs_tol=.51)
            details.append(dict(proef=seed,voorstel=i,club=x['name'],speler=x['player'],week=x['wage'],wedstrijd=x['appearance'],
                                doelpunt=x['goal'],vast=x['commit'],getoetst=int(i in actual),gereserveerd=int(actual.get(i,{}).get('held',False)),
                                herleid=x['extra'],eerder=x['score'],met_premie=x['after']))
    return sets,tabel,details,diff


def naast(path,sets):
    tabel=[]
    for f in sorted(path.glob('twee-*-all-0.json.gz')):
        a=lees(f)
        seed=str(a['seed'])
        b=sets[seed]
        assert a['initial']==b['initial'] and a['records']==b['records'] and a['build']==b['build']
        idxs={x['idx'] for x in a['bids'] if x.get('idx') is not None}
        assert sorted(x['index']for x in a['pairs'])==list(range(len(a['list'])))
        for x in a['pairs']:
            i=x['index'];q=a['list'][i]
            assert q['commit']==q['fee']+q['sign']+52*q['years']*q['wage']
            # Calendar sensitivity only. If the same minutes and prior
            # applied in every year, the total expected premium scales
            # linearly inside the resource logarithm. Reconstruct the ratio
            # from the original impact before euro display rounding.
            d=q['retention']*(q['finance']+q['risk'])
            ratio=math.expm1(q['impact']/d) if d else 0
            recurring=q['score']-d*math.log1p(q['years']*ratio)
            assert recurring<=q['after']+1e-10
            row=dict(proef=seed,bod=int(i in idxs),voorstel=i,id=q['club'],club=q['name'],code=q['id'],speler=q['player'],
                     jaren=q['years'],rol=q['role'],prijs=q['fee'],tekengeld=q['sign'],beschikbaar=q['available'],
                     loon=q['wage'],wedstrijd=q['appearance'],doelpunt=q['goal'],vast=q['commit'],eerdere_goals=q['oldGoals'],
                     eerdere_minuten=q['oldMinutes'],minuten=q['minutes'],premie_in_vergelijking=q['extra'],eerst=q['score'],gewogen=q['after'],
                     geen_vergelijking=x['refusal'],ander_weekloon=x.get('wage'),ander_vast=x.get('fixed'),verschil=x.get('gain'),
                     andere_waardering=x.get('score'),omslag=int(x.get('different',False)),
                     herhaald=recurring,omslag_langer=int(x.get('score') is not None and recurring<x['score']<q['score']))
            if isinstance(row['ander_vast'],int):
                assert row['ander_vast']-row['vast']==row['verschil']
            tabel.append(row)
    return tabel


def bewijs(a,b):
    for k in ('initial','seed','build','only'):
        assert a[k]==b[k]
    assert not a['trial'] and b['trial']
    assert a['without']==b['without']==0


def gewijzigd(path,sets):
    opname=[];verschillen=[];reacties=[]
    for f in sorted(path.glob('twee-*-all-0.json.gz')):
        a,b=lees(f),lees(Path(str(f).replace('-0.json.gz','-1.json.gz')))
        bewijs(a,b)
        seed=str(a['seed'])
        assert a['records']==sets[seed]['records']
        # Follow precisely the individually graded bids with an original
        # premium. A personal revision can replace the proposal object.
        # Link that revision by player and club, not the former object.
        relevant={(x['club'],x['id']) for x in a['bids'] if x.get('idx') is not None}
        def keuze(q,tag):
            rows={}
            for x in q[tag]:
                sleutel=(x['club'],x['id'])
                assert sleutel not in rows
                pos=x.get('idx')
                if tag=='bids' and sleutel not in relevant:continue
                if tag=='bids' and pos is None:
                    assert 'appearance' in x and 'goal' in x,(seed,sleutel)
                term=q['list'][pos] if pos is not None else x
                rows[sleutel]=(x['week'],x.get('appearance',term['appearance']),x.get('goal',term['goal']))
            return rows

        gegevens=dict(proef=seed,beoordeeld=len(a['pairs']),gewisseld=sum(bool(x.get('switched')) for x in b['pairs']))
        for tag,k in [('bids','bod'),('signed','contract')]:
            left,right=keuze(a,tag),keuze(b,tag)
            gegevens[k]=len(left)
            gegevens[k+'_beide']=len(left.keys()&right.keys())
            gegevens[k+'_verschil']=0
            for key in sorted(left.keys()|right.keys()):
                if left.get(key)==right.get(key):continue
                gegevens[k+'_verschil']+=1
                begin=left.get(key,('', '', ''))
                eind=right.get(key,('', '', ''))
                verschillen.append(dict(proef=seed,soort=k,id=key[0],code=key[1],eerder=begin[0],wedstrijd=begin[1],doel=begin[2],
                                         nu=eind[0],wedstrijd_nu=eind[1],doel_nu=eind[2]))
        gegevens['basis']=a['records'][0];gegevens['na']=b['records'][0]
        opname.append(gegevens)

        pad=Path(str(f).replace('twee-','gevolg-'))
        if not pad.exists():continue
        p,q=lees(pad),lees(Path(str(pad).replace('-0.json.gz','-1.json.gz')))
        bewijs(p,q)
        assert p['records'][0]==gegevens['basis'] and q['records'][0]==gegevens['na']
        assert len(p['records'])==len(q['records'])==len(p['waiting'])==len(q['waiting'])==3
        gewijzigd={x['code']for x in verschillen if x['proef']==seed}
        for z,variant in ((p,'eerder'),(q,'alternatief')):
            for n,dag in enumerate(z['waiting'],1):
                assert dag['day']==n
                for sleutel,soort in (('pending','in beraad'),('signed','getekend')):
                    for x in dag[sleutel]:
                        if x['id'] not in gewijzigd:continue
                        reacties.append(dict(proef=seed,variant=variant,ochtend=n,soort=soort,id=x['club'],code=x['id'],
                                             week=x.get('wage',x.get('week')),wedstrijd=x['appearance'],doel=x['goal'],
                                             termijn=x.get('due'),wereld=z['records'][n-1]))
    return opname,verschillen,reacties


def schrijf(dest,naam,rows):
    assert rows,naam
    with (dest/(naam+'.csv')).open('w',encoding='utf-8',newline='')as f:
        writer=csv.DictWriter(f,list(rows[0]),delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def main(bron,dest):
    dest.mkdir(exist_ok=True,parents=True)
    sets,table,details,diff=overzicht(bron)
    assert not diff,diff
    pairs=naast(bron,sets)
    opname,verschillen,reacties=gewijzigd(bron,sets)
    schrijf(dest,'weging',table)
    schrijf(dest,'varianten',pairs)
    schrijf(dest,'besluiten',opname)
    schrijf(dest,'aanpassingen',verschillen)
    if reacties:schrijf(dest,'reacties',reacties)


if __name__=='__main__':
    main(*(Path(x)for x in sys.argv[1:]))
