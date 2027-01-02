"""Herbereken per land en werkelijk niveau. De herkomst van de posten staat in geldverloop49."""
from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
from statistics import median
import subprocess
import sys
from clubroutes327 import readings, save

FIELDS = ('kas_open kas_slot verplichtingen schuld_slot krediet betaalruimte loonruimte lonen_jaar '
          'rechten locatie sponsor beker premie_eu spelersloon betaald loon_slot trainer staf '
          'onderhoud exploitatie rente investering afstoting verkoopkas aankoopkas termijnen '
          'gewone_opbouw resultaat raming inkomsten afwijking absolute_fout').split()


def source(root,name):
    f=root/(name+'.csv')
    stream=f.read_bytes() if f.exists() else subprocess.check_output(['zstd','-dc',str(f)+'.zst'])
    return list(csv.DictReader(stream.decode('utf-8-sig').splitlines(),delimiter=';'))


def run(root, register, history, out):
    if not __debug__:
        raise RuntimeError('Geen -O bij de controles.')
    hist=json.loads(history.read_text())
    build=hist['build']
    assert all(r['worker']==build and r['seed']=='23901' for r in source(register,'jaren'))
    records=source(register,'clubs')
    rows={(int(r['jaar']),r['id']):r for r in records}
    assert len(rows)==len(records)==2720
    groups=defaultdict(list)
    docs=[]
    def euro(x):
        return round(x*1000)
    for h in hist['years']:
        y=h['year']
        archive=readings(root,y,'cash',build)
        opening=readings(root,y,'opening',build)['clubs']
        final=readings(root,y,'last-match',build)['clubs']
        failed={e[0] for e in h['estates']}
        assert archive['checked']==272 and not archive['issues']
        for k,b in archive['clubs'].items():
            r=rows[y,k]
            v={f:int(r[f]) for f in FIELDS}
            book=b['ledger']
            eq=book['balance9']
            assert (k in failed)==bool(int(r['boedel']))
            assert final[k]['division']==int(r['klasse']) and opening[k]['country']==r['land']
            assert v['kas_open']==euro(book['opening']) and v['kas_slot']==euro(book['closing'])
            assert v['kas_slot']-v['kas_open']==int(r['mutatie'])==euro(book['net'])
            assert not book['other'] and v['kas_slot']==euro(b['opening'])
            assert v['schuld_slot']==euro(eq.get('debt',0))
            assert v['verplichtingen']==max(0,-v['kas_slot'])+sum(euro(eq.get(q,0)) for q in (
                'due','mediaAdvance44','deferred','debt','salaryDue','playerDue'))
            assert v['loonruimte']==euro(opening[k]['annualCapacity'])
            assert v['betaald']==euro(book['payroll']) and v['spelersloon']==euro(book.get('playerCost11',0))
            assert v['verkoopkas']==euro(book.get('sales',0))-int(r['uitstel_verkoop'])+int(r['termijn_in'])
            assert v['investering']==euro(book.get('projects',0))
            assert int(r['dekking_verkoop'])==int(0<=v['kas_slot']<v['verkoopkas'])
            assert v['afwijking']==v['inkomsten']-v['raming'] and abs(v['afwijking'])==v['absolute_fout']
            note='failliet' if k in failed else r['jaarbesluit']
            rank=h['clubs'].get(k,{}).get('p')
            assert bool(rank)!=bool(int(r['gemist'])), (y,k,rank,r['gemist'])
            level=str(h['clubs'][k]['d']) if rank else 'geen'
            assert not rank or level==r['klasse']
            doc=dict(jaar=y,id=k,club=r['club'],land=r['land'],klasse=level,administratief=r['klasse'],
                   start=opening[k]['division'],toestand=r['toestand'],
                   oud=r['jaarbesluit'],besluit=note,**v,zonder_verkoop_rood=int(r['dekking_verkoop']),
                   te_laat=int(r['te_laat']),gemist=int(r['gemist']),toezicht=int(r['toezicht']))
            docs.append(doc)
            for period in (str(y),'samen'):
                for country in (r['land'],'alle'):
                    for tier in (level,'alle'):
                        groups[period,country,tier].append(doc)
    out.mkdir(exist_ok=True,parents=True)
    stats=[]
    for (period,country,level),items in sorted(groups.items()):
        n=len(items)
        decisions=Counter(d['besluit'] for d in items)
        stats.append(dict(jaar=period,land=country,klasse=level,n=n,clubs=len({d['id'] for d in items}),
            verlies=sum(d['resultaat']<0 for d in items),rood=sum(d['kas_slot']<0 for d in items),
            gewoon_negatief=sum(d['gewone_opbouw']<0 for d in items),
            verkoop_nodig=sum(d['zonder_verkoop_rood'] for d in items),gemist=sum(d['gemist'] for d in items),
            achterstand=sum(d['loon_slot']>0 for d in items),verbod=decisions['verbod'],
            puntenaftrek=decisions['puntenaftrek'],failliet=decisions['failliet'],
            **{f:round(sum(d[f] for d in items)/n) for f in FIELDS},
            **{'mediaan_'+f:median(d[f] for d in items) for f in ['kas_slot','verplichtingen','betaalruimte','spelersloon','verkoopkas']}))
    extremes=[]
    for field in FIELDS:
        for label, fn in [('hoogste',max),('laagste',min)]:
            v=fn(d[field] for d in docs)
            matches=[d for d in docs if d[field]==v]
            extremes.append(dict(veld=field,zijde=label,gelijk=len(matches),**matches[0]))
    save(out/'geldgroepen.csv.gz',stats)
    save(out/'geldgrenzen.csv',extremes)
    save(out/'geld.csv.gz',docs)
    print(build[:8],next({k:i[k] for k in ('n','clubs','verlies','rood','verkoop_nodig','gemist','failliet')} for i in stats if i['jaar']=='samen' and i['land']==i['klasse']=='alle'))


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
