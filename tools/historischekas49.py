"""Vergelijk de éénmalige oude openingen en afgesloten boekjaren van 2.40.
Eerst tools/reeks240.py en tools/boeking240.mjs draaien, daarna
python3 tools/historischekas49.py BRON OVERSTAPPEN UIT.
De enige koers is duizend euro per eenheid. Geen herschaling over de jaren.
"""
from collections import Counter,defaultdict
import csv,gzip,json,sys
from decimal import Decimal,ROUND_HALF_UP
from statistics import median,quantiles
from pathlib import Path

BUILD='ceb904bf336fc8b695b607b33d0bb71cf606131504652a58dda0bf2401d3c3fd'
ROUND='7d67baa3606461a23b0a57516c52505779c210be3796cce0737ceb0e3bbb38dc'
def read(path):
    with (gzip.open(path,'rt') if path.suffix=='.gz' else path.open())as f:d=json.load(f)
    meta=d['meta']
    assert (meta['build'],meta['roundBuild'],meta['seed'],meta['half'],meta['club'])==(BUILD,ROUND,23901,20,'c0')
    return d

def euro(n):return int((1000*Decimal(str(n or 0))).quantize(1,rounding=ROUND_HALF_UP))

def write(folder,name,rows):
    if not rows:return
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader();writer.writerows(rows)

def distribution(year,current,base):
    groups=sorted(current.values(),key=lambda g:g['cash']);cash=[t['cash']for t in groups]
    assert set(current)==set(base)
    delta={id:t['cash']-base[id]['cash']for id,t in current.items()}
    wages=[p for t in groups for p in t['players']]
    assert len({p['id']for p in wages})==len(wages)
    q1,_,q3=quantiles(cash,n=4,method='inclusive')
    annual=lambda k:52*sum(p[k]for p in wages)
    return dict(opening=year,clubs=len(cash),kas=sum(cash),negatief=sum(c<0 for c in cash),minimum=min(cash),
        kwart_onder=q1,mediaan=median(cash),kwart_boven=q3,maximum=max(cash),top_tien=sum(cash[-10:]),
        positief=sum(c for c in cash if c>0),krediet=sum(t['debt']for t in groups),
        dalers=sum(d<0 for d in delta.values()),verlies=sum(min(d,0)for d in delta.values()),
        stijgers=sum(d>0 for d in delta.values()),toename=sum(max(d,0)for d in delta.values()),
        mediaan_mutatie=median(delta.values()),spelers=len(wages),vast=annual('weekly'),startloon=annual('original'),
        rolbehoud=annual('sameRole'),in_huur=sum(bool(p.get('owner'))for p in wages))

def renewals(cases):
    for r in cases:
        options=r.get('terms') or {}
        old_annual=52*r['weekly']
        annual=52*r['rate']
        decreased=annual<old_annual
        years=r['renewed']
        extended=r['atClose'] or years>r['contract']
        premiums=any(options.get(k)for k in ('appearance','goal28','title28','europe28','promotion'))
        under_pressure=r['arrears']>0 or (r.get('watch') or 0)>=2
        yield dict(jaar=r['year'],dag=r['day'],slot=int(r['atClose']),club=r['club'],klasse=r['level'],
            id=r['id'],naam=r['name'],leeftijd=r['age'],niveau=r['rating'],vroeger=old_annual,
            getekend=annual,verschil=annual-old_annual,referentie=52*r['market'],weekbodem=r.get('minimum'),
            tekengeld=r['fee'],vorige_duur=r['contract'],duurzamer=int(extended),duur=years,
            oude_rol=r['role'],rol=r['newRole'],andere_rol=int(r['role']!=r['newRole']),premies=int(premiums),
            verlengoptie=int(bool(options.get('extend'))),aanpassing=int(bool(options.get('adjust'))),
            druk=int(under_pressure),kas_na_tekengeld=r['cash'],achterstand=r['arrears'],
            lager=int(decreased),lager_na_tekengeld=int(annual*years+r['fee']<old_annual*years))

def groups(cases):
    windows=[('heel',cases),('afsluiting',[r for r in cases if r['slot']]),
        ('regulier',[r for r in cases if not r['slot']])]
    for phase,rows in windows:
        for keep in [False,True]:
            selected=[r for r in rows if r['lager']]if keep else rows
            sums=lambda k:sum(r[k]for r in selected)
            yield dict(jaar=cases[0]['jaar'],moment=phase,groep='lager'if keep else'alle',aantal=len(selected),
                lager=sums('lager'),vroeger=sums('vroeger'),getekend=sums('getekend'),tekengeld=sums('tekengeld'),
                lager_na_tekengeld=sums('lager_na_tekengeld'),duurzamer=sums('duurzamer'),andere_rol=sums('andere_rol'),
                opties=sums('verlengoptie'),aanpassing=sums('aanpassing'),premies=sums('premies'),druk=sums('druk'))

def book(year,old,new,body,extra):
    assert body['rows']==body['expected']==extra['rows']
    assert body['declared']==len(body['renewals'])
    fees=Counter();received=Counter()
    for x in extra['payments']:
        assert x['from']!=x['to']
        fees[x['to']]+=x['price'];received[x['from']]+=x['price']
    assert set(old)==set(new)==set(body['books'])==set(extra['clubs'])
    claims=extra['bankClaims']
    estate={x['id']:x for x in claims}
    assert len(estate)==len(claims) and set(estate)<=set(old)
    assert all(x['year']==year and 0<=x['paid']<=x['principal'] for x in claims)
    for id,t in old.items():
        f=body['books'][id];b=f['ledger']
        assert b['year']==year and new[id]['name']==t['name'],(year,id)
        assert euro(b['opening'])==t['cash'],(year,id,'opening',euro(b['opening']),t['cash'])
        assert euro(b['closing'])==new[id]['cash'],(year,id,'slot',euro(b['closing']),new[id]['cash'])
        assert abs(b.get('other',0))<.0005,(year,id,'onbekende post',b['other'])
        plus='income merit transition prizes gate liquidation clubEvents rescue investor'.split()
        minus='payroll operating maintenance interest fine fees projects coach'.split()
        signed='catering37 repairs37 depot14 event9 licence9 merch9 goods9 registration9 stadium9 writeoff22 ownerCapital21 dividend21 sponsor20 staff20 finance20 bonus takeover20'.split()
        get=lambda k:euro(b.get(k,0))
        po=received[id]-fees[id]
        salary=po-get('coach21')
        assert salary>=get('coachPaid11'),(year,id,salary,get('coachPaid11'))
        external=[get(k)for k in plus]+[-get(k) for k in minus]+[get(k)for k in signed]+[-salary]
        inflow=sum(v for v in external if v>0)
        outflow=-sum(v for v in external if v<0)
        players=get('sales')-get('signings')+get('term20')+get('loan20')
        principal=get('principal20')
        # Bankruptcy moves the old principal to the estate without a
        # corresponding payment by the restarted business. The new loan
        # is still cash. Never erase the old loan or book a repayment.
        boedel=estate.get(id)
        taken=boedel['principal'] if boedel else 0
        start=boedel['opening'] if boedel else 0
        assert t['debt']+principal==new[id]['debt']+taken,(year,id,principal,new[id]['debt'],t['debt'],taken)
        before=euro((f.get('posted')or{}).get('principal20'))
        borrowed=max(0,before)+max(0,principal-before)
        repaid=borrowed-principal
        actual=new[id]['cash']-t['cash']
        delta=actual-(inflow-outflow+players+po+principal)
        assert abs(delta)<=2,(year,id,delta,actual)
        yield dict(jaar=year,id=id,club=t['name'],open=t['cash'],slot=new[id]['cash'],mutatie=actual,
            buiten_ontvangen=inflow,buiten_betaald=outflow,verkoop=get('sales'),aankoop=get('signings'),
            netto_termijn=get('term20'),netto_huur=get('loan20'),spelers=players,trainer_in=received[id],trainer_uit=fees[id],
            trainers_netto=po,opname=borrowed,aflossing=repaid,netto_krediet=principal,afronding=delta,
            schuld_open=t['debt'],schuld_slot=new[id]['debt'],boedel_krediet=taken,
            boedel_ontvangen=boedel['paid']if boedel else 0,herstartlening=start,boedels=int(bool(boedel)))

def main(source,details,output):
    output.mkdir(parents=True,exist_ok=True)
    stats=[];annual=[];cases=[];cohorts=[];accounts=[];details_rows=[]
    for year in range(1,12):
        path=source/f'opening-{year}.json.gz'
        if not path.exists():break
        d=read(path);assert d['year']==year
        now={t['id']:t for t in d['groups']}
        assert len(now)==272
        if year==1:base=now
        row=distribution(year,now,base)
        stats.append(row)
        print(year,row['kas'],row['dalers'],row['vast'],row['startloon'],row['rolbehoud'])
        if year>1:
            y=year-1
            r=read(source/f'slot-{y}.json.gz')
            extra=read(details/f'overstappen-{y}.json')
            cases_y=list(renewals(r['renewals']));cases.extend(cases_y)
            by=list(groups(cases_y));cohorts.extend(by)
            print(y,r['declared'],by[0]['vroeger'],by[0]['getekend'])
            books=list(book(y,prior,now,r,extra));accounts.extend(books)
            sums={k:sum(v[k]for v in books)for k in list(books[0])[3:]}
            assert sums['spelers']==sums['trainers_netto']==0,(y,sums)
            annual.append(dict(jaar=y,duels=r['rows'][0],ploeg=extra['user'],controle=r['sequence'],**sums))
        prior=now
    write(output,'openingen',stats);write(output,'geldstromen',annual)
    write(output,'contracten',cohorts);write(output,'clubs',accounts);write(output,'handtekeningen',cases)

if __name__=='__main__':main(*map(Path,sys.argv[1:4]))
