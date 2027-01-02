"""Breng loonlasten samen per speler, ook na huur en wisseling van club."""
from collections import Counter,defaultdict
from pathlib import Path
from fractions import Fraction
import csv
import sys
from contractuitleg49 import save,load
from loongeneratie49 import intervals,rounded,change


def lees(naam):
    with naam.open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


def tel(ledger,people,src,files,jaar,books):
    current=load(src/f'contractbasis-{jaar}.json.gz')
    assert [current['build'],current['round']]==[ledger['build'],ledger['roundBuild']]
    current['short']=[x for x in ledger.get('short',[])if x['year']==jaar]
    clubs=Counter()
    by=defaultdict(lambda:[0,0])
    workers=defaultdict(set)
    leases=set()
    for club,p,_,_,soort,amount,duration in intervals(people,current,files):
        assert amount>0 and duration>0
        by[p][0]+=amount
        by[p][1]+=duration
        workers[p].add(club)
        if soort=='huur':
            leases.add(p)
        clubs[club]+=amount
    assert all(0<days<=52 for _,days in by.values())
    report={r['id']:int(r['last'])for r in books if int(r['jaar'])==jaar}
    assert set(clubs)<=report.keys() and report
    assert all(rounded(clubs[club])==total for club,total in report.items())
    return by,workers,leases,sum(report.values()),len(report)


def categorie(p,jaar,a,b,journaal):
    oud,vorige,betaalhuur,*_=a
    nieuw,huidige,huur,*_=b
    if p not in oud:return 'ingestroomd'
    if p not in nieuw:return 'uitgestroomd'
    # De betaler kan wisselen tijdens een lopend arbeidscontract. Splits
    # de huurgevallen af vóór het vergelijken van de overige werkgevers.
    acties=[row for row in journaal if row[0]in (jaar-1,jaar)]
    if p in huur or p in betaalhuur or any(r[2]in ('Huur','Verhuur') for r in acties):
        return 'met huur'
    if vorige[p]!=huidige[p] or len(vorige[p])>1:return 'andere betaler'
    if any(r[2]=='Verlenging' and r[0]==jaar and r[1]<172 for r in acties):
        return 'zelfde club, dit jaar verlengd'
    if any(r[2]=='Verlenging' and r[0]==jaar-1 for r in acties):
        return 'zelfde club, vorig jaar verlengd'
    return 'zelfde club, overig'


def euro(x):
    return round(float(x),6)if isinstance(x,Fraction)else x


def jaarovergangen(jaar,a,b,groups):
    by=defaultdict(Counter)
    assert a.keys()==b.keys()
    for club,x in a.items():
        y=b[club]
        # Compare these same employers on both sides. A higher opening
        # can also follow a vacant licence, so record the levels themselves.
        route=(int(x['klasse']),int(y['opening_klasse']),int(x['boedel']))
        r=by[route]
        r['clubs']+=1
        for label,z in (('voor',x),('na',y)):
            r['loon_'+label]+=int(z['spelersloon'])
            r['betaald_'+label]+=int(z['betaald'])
            r['gewoon_'+label]+=int(z['gewone_kas'])
            r['inkomsten_'+label]+=z['inkomsten']
            r['overige_kosten_'+label]+=z['overige_kosten']
            for veld in ('rechten','duels_geld','sponsor','locatie','plaats'):
                r[veld+'_'+label]+=int(z[veld])
            r['schuld_'+label]+=int(z['loon_slot'])
            r['zonder_duel_'+label]+=int(z['zonder_duel'])
            r['gewone_verliezen_'+label]+=int(int(z['gewone_kas'])<0)
            assert int(z['gewone_opbouw'])==int(z['gewone_kas'])+int(z['betaald'])-int(z['spelersloon'])
    for (vorig,opening,opnieuw),rij in sorted(by.items()):
        groups.append(dict(jaar=jaar,vorig=vorig,opening=opening,na_boedel=opnieuw,**rij))


def analyse(src,files,books,meting,out):
    ledger=load(src/'loonboek.json.gz')
    people={x['id']:x['rows']for x in ledger['people']}
    book=lees(books/'clubs49.csv')
    clubs=defaultdict(dict)
    resultaat={(int(x['S']),x['id']):x for x in lees(books/'clubjaren44.csv')}
    for x in lees(meting/'clubs.csv'):
        jaar=int(x['jaar'])
        assert x['id'] not in clubs[jaar]
        r=resultaat[jaar,x['id']]
        x['inkomsten']=int(r['opbrengst'])
        x['overige_kosten']=int(r['kosten'])-int(x['betaald'])
        assert x['inkomsten']-x['overige_kosten']-int(x['betaald'])==int(x['gewone_kas'])
        clubs[jaar][x['id']]=x
    groepen=[]
    totals=[]
    details=[]
    old=None
    for jaar in range(1,ledger['years']+1):
        now=tel(ledger,people,src,files,jaar,book)
        assert sum(int(x['spelersloon'])for x in clubs[jaar].values())==now[3]
        if old is not None:
            jaarovergangen(jaar,clubs[jaar-1],clubs[jaar],groepen)
            current=now[0]
            prev=old[0]
            groups=defaultdict(Counter)
            for p in sorted(prev.keys()|current.keys()):
                group=categorie(p,jaar,old,now,people.get(p,()))
                before,u=prev.get(p,(0,0))
                after,v=current.get(p,(0,0))
                row=groups[group]
                row.update(dict(spelers=1,vorig=before,huidig=after,weken_vorig=u,weken_huidig=v,verschil=after-before))
                delta=change({p:(before,u)},{p:(after,v)})
                row.update(delta)
                row['hoger']+=int(delta['loonstijging']>0)
                row['lager']+=int(delta['loondaling']<0)
                row['allebei']+=int(before>0 and after>0)
            total=Counter()
            for group,row in sorted(groups.items()):
                assert row['verschil']==sum(row[k]for k in ('instroom','uitstroom','tijd','loonstijging','loondaling'))
                total.update(row)
                details.append(dict(jaar=jaar,betaler=group,**{k:euro(v)for k,v in row.items()}))
            assert all(total[k]==v for k,v in change(prev,current).items())
            assert total['huidig']==sum(c for c,_ in current.values())
            assert total['vorig']==sum(c for c,_ in prev.values())
            delta=now[3]-old[3]
            afronding=delta-total['verschil']
            assert abs(afronding)<=(old[4]+now[4])/2
            totals.append(dict(jaar=jaar,bron=ledger['build'],clubs=now[4],
                              begin=old[3],einde=now[3],toename=delta,afronding=euro(afronding),
                              **{k:euro(v)for k,v in total.items()}))
            print(jaar,len(current),delta,flush=True)
        old=now
    save(out,'alle_lonen',totals)
    save(out,'betalers',details)
    save(out,'dezelfde_clubs',groepen)


if __name__=='__main__':
    analyse(*(Path(x)for x in sys.argv[1:]))
