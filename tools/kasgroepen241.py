"""40-36. Reconcile the original 2.41 report to the ten archived seasons.
python3 -B tools/kasgroepen241.py SIM_DIR ORIGINAL_ZIP [OUTPUT_DIR]
Requires Node to read the final V8 save. Does not launch the game.
"""
import csv
import gzip
import json
import statistics
import subprocess
import sys
import zipfile
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from hashlib import sha256
from pathlib import Path

BUILD = '787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d'
ROUND = 'fe68fb8fc7d97fc31bd1d31f15dd21b9670b09c715d425948c3a31f760e63b3a'
REPORT = 'aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'
sim, archive = map(Path, sys.argv[1:3])
out = Path(sys.argv[3]) if len(sys.argv)>3 else Path('docs/meting-3.0/duur241/kas')

def euro(v):
    return int((Decimal(str(v or 0))*1000).to_integral_value(rounding=ROUND_HALF_UP))

def write(label, rows):
    with (out / (label+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

def read(year, kind):
    with gzip.open(sim / f'season-{year}-{kind}.json.gz') as f:
        part=json.load(f)
    assert (part['year'],part['seed']) == (year,23901)
    if kind!='players':
        assert part['build']==BUILD
    if kind in ('opening','after-window'):
        assert part['day']==(0 if kind=='opening' else 28)
    return part

def original(path):
    if path.suffix=='.zip':
        with zipfile.ZipFile(path) as z:
            source=z.read('Onderzoek-2.41.html')
    else:
        source=path.read_bytes()
    assert sha256(source).hexdigest()==REPORT
    doc=json.JSONDecoder().raw_decode(source.decode().split('const data=',1)[1])[0]
    assert len(doc['years'])==11 and len(doc['clubs'])==272
    return doc['clubs']

def final_save():
    # The final snapshot retains each appointment and the old legal entities.
    extract="""
const data=require('node:v8').deserialize(require('node:fs').readFileSync(process.argv[1]));
const {w,build,roundBuild,seed,half}=data;
const all=Object.values(w.teams);
const moves=all.flatMap(t=>(t.coachingHistory||[]).filter(a=>a.buyout>0)
 .map(a=>[a.year,a.from,t.id,a.buyout]));
const estates=w.estates22.map(e=>[e.id,e.year,e.day,e.debt,e.loan,e.unpaid11,
 e.creditors11.filter(c=>c.kind==='principal').reduce((n,c)=>n+c.amount-c.paid,0)]);
console.log(JSON.stringify({version:[build,roundBuild,seed,half,w.year,w.day],moves,estates,
 cash:Object.fromEntries(all.map(t=>[t.id,t.cash]))}));
"""
    v=json.loads(subprocess.check_output(['node','-e',extract,str(sim/'after-10.v8')]))
    assert v['version']==[BUILD,ROUND,23901,20,11,0]
    return v

doc=original(archive)
final=final_save()
ids=sorted(doc,key=lambda c:int(c[1:]))
coach_in=Counter()
coach_out=Counter()
for y,source,target,amount in final['moves']:
    assert source!=target and source in doc and target in doc and 1<=y<=10
    coach_in[y,source]+=euro(amount)
    coach_out[y,target]+=euro(amount)
estates={(y,c):(day,euro(old),euro(new),euro(unpaid)) for c,y,day,old,new,unpaid,remaining in final['estates']
         if euro(remaining)==euro(old)}
assert len(estates)==len(final['estates'])==5
opening={}
cash={}
for y in range(1,12):
    rows=read(y,'opening')['clubs']
    assert set(rows)==set(ids)
    opening[y]=rows
    cash[y]={c:euro(r['cash']) for c,r in rows.items()}
    for c,r in rows.items():
        club=doc[c]
        assert (r['name'],r['country'])==(club['name'],club['country'])
        snapshot=club['open'][y-1]
        assert snapshot['d']==r['division'] and euro(snapshot['cash'])==cash[y][c]
        assert euro(snapshot['debt'])==euro(r['debt'])
assert cash[11]=={c:euro(v) for c,v in final['cash'].items()}

def total(rows):
    sums=Counter()
    for r in rows:
        sums.update(r)
    return dict(sums)

def check(r):
    assert r['mutatie']==r['bruto']+r['noodverkoop']-r['uitgaven']+r['afboeking']+r['kapitaal']+r['nieuw_krediet']-r['afgelost']+r['spelers_netto']+r['trainers_netto']
    assert r['mutatie']==r['saldo_bedrijf']+r['spelers_netto']+r['trainers_netto']+r['kapitaal']+r['nieuw_krediet']-r['afgelost']

records={}
distribution=[]
credit=[]
annual=[]
prior_bills=[]
for y in range(1,11):
    report=read(y,'cash')
    window=read(y,'after-window')['clubs']
    players=read(y,'players')
    book=report['clubs']
    assert set(ids)==set(window)==set(book)==set(players['teams'])
    assert report['checked']==272 and not report['issues'] and report['bills']==players['bills']
    # The signature price in the transfer register is gross of later refunds.
    bought,rent=Counter(),Counter()
    for year,day,player,name,seller,buyer,price,kind,*rest in players['market']:
        assert year==y and buyer in doc and (seller in doc or seller=='free' and not price)
        bought[buyer]+=euro(price)
        if kind=='Huur':
            rent[buyer]+=euro(price)
    # Rebuild the net "term20" entry from last year's eligible invoices
    # and today's deferred purchase prices. No upcoming bonus is cash now.
    terms=Counter()
    fixed=conditional=deferred=0
    for b in prior_bills:
        assert b['year']==y and b['day']==1
        amount=euro(b['amount'])
        if b.get('conditional'):
            if opening[y][b['to']]['division']-1>=b['base']:
                continue
            conditional+=amount
        else:
            fixed+=amount
        terms[b['from']]+=amount
        terms[b['to']]-=amount
    prior_bills=report['bills']
    for b in prior_bills:
        assert b['year']==y+1 and b['day']==1 and not b.get('estate22')
        assert b['from'] in doc and b['to'] in doc
        if not b.get('conditional'):
            amount=euro(b['amount'])
            deferred+=amount
            terms[b['from']]-=amount
            terms[b['to']]+=amount
    for c in ids:
        a=book[c]
        b=a['ledger']
        printed=doc[c]['years'][y-1]
        before,after=opening[y][c],opening[y+1][c]
        window_row=window[c]
        interim=players['teams'][c]
        def get(k):
            return euro(b.get(k))
        def add(fields):
            return sum(get(k) for k in fields.split())
        assert not a['flows'] and not a['difference'] and not b['other']
        assert get('opening')==cash[y][c] and get('closing')==cash[y+1][c]
        assert get('net')==cash[y+1][c]-cash[y][c]
        assert get('depot14')==get('loan20')==0 and get('term20')==terms[c]
        assert get('sales')==euro(interim['sales']) and get('signings')==euro(interim['paid'])
        assert get('payroll')==get('playerPaid11')
        assert get('prizes')==add('cup europe')
        assert get('europe')==add('entry result title')
        for k,key in [('opening','opening'),('closing','closing'),('sales','sales'),('costs','signings'),
                      ('comp','fees'),('profit','net'),('salary','payroll'),('rights','income'),('merit','merit')]:
            assert euro(printed.get(k))==get(key),(y,c,k)
        for k,key in [('cash','cash'),('wage','annualWages'),('capacity','annualCapacity')]:
            assert euro(doc[c]['window'][y-1][k])==euro(window_row[key])
        # Every cash-relevant ledger field has one category. Do not count
        # service components or gross receipts reported twice as extra cash.
        gross=add('income merit transition prizes gate sponsor20 catering37 merch9')
        assert gross==euro(printed['gross'])
        coaches=coach_in[y,c]-coach_out[y,c]
        wages=coaches-get('coach21')
        assert wages>=get('coachPaid11'),(y,c,wages,get('coachPaid11'))
        external=wages+add('payroll operating maintenance interest fine fees projects coach')-add(
            'event9 goods9 licence9 registration9 stadium9 repairs37 staff20 finance20 bonus clubEvents')
        assert external>0
        change=get('net')
        player=get('sales')-get('signings')+get('term20')
        refund=bought[c]-get('signings')
        assert 0<=refund<=rent[c]
        capital=add('takeover20 investor ownerCapital21 dividend21 rescue')
        assert capital==get('takeover20')
        # These ten seasons have one ordinary draw visible before closing,
        # plus five new loans to successor clubs. No automatic loan from a
        # failed predecessor is entered a second time as a cash payment.
        day,old,successor,remaining=estates.get((y,c),(None,0,0,0))
        assert (a['status']=='bankrupt')==((y,c) in estates)
        assert bool(printed['bankrupt'])==bool(interim['bankrupt'])
        debt,pre,end=map(lambda t:euro(t['debt']),(before,interim,after))
        assert debt+get('principal20')==end+old
        ordinary=max(0,pre-debt)
        drawn=ordinary+successor
        repaid=drawn-get('principal20')
        assert repaid>=0 and pre==debt+ordinary
        assert end==(successor if day else pre-repaid)
        if day or debt or end or pre:
            credit.append(dict(S=y,id=c,club=a['name'],schuld_start=debt,voor_slot=pre,
                opgenomen=ordinary,afgelost=repaid,dag_boedel=day,bank_naar_boedel=old,
                alle_open_claims=remaining,doorstartlening=successor,schuld_eind=end,
                voor_slot_failliet=int(printed['bankrupt'])))
        r=dict(mutatie=change,bruto=gross,rechten=get('income'),rang=get('merit'),recettes=get('gate'),
            sponsors=get('sponsor20'),europa=get('europe'),beker=get('cup'),overgang=get('transition'),
            commercie=add('merch9 catering37'),noodverkoop=get('liquidation'),uitgaven=external,
            spelersloon=get('payroll'),opgebouwd=get('playerCost11'),trainer=wages+get('coach'),
            contractkosten=get('fees'),bonussen=-get('bonus'),bedrijfsvoering=get('operating'),
            onderhoud=get('maintenance'),projecten=get('projects'),rente=get('interest')-get('finance20'),
            overige_kosten=-add('event9 goods9 licence9 registration9 stadium9 repairs37 staff20 clubEvents')+get('fine'),
            afboeking=get('writeoff22'),saldo_bedrijf=gross+get('liquidation')+get('writeoff22')-external,
            verkopen=get('sales'),aankopen=get('signings'),huurteruggave_afgeleid=refund,termijnen=get('term20'),spelers_netto=player,
            trainer_ontvangen=coach_in[y,c],trainer_betaald=coach_out[y,c],trainers_netto=coaches,kapitaal=capital,
            nieuw_krediet=drawn,afgelost=repaid,loon_boven_ruimte=int(window_row['annualWages']>window_row['annualCapacity']))
        assert external==sum(r[k] for k in ('spelersloon','trainer','contractkosten','bonussen','bedrijfsvoering',
            'onderhoud','projecten','rente','overige_kosten'))
        check(r)
        records[y,c]=r
    group=total(records[y,c] for c in ids)
    assert group['spelers_netto']==group['trainers_netto']==group['termijnen']==0
    assert group['verkopen']==group['aankopen']
    check(group)
    annual.append(dict(S=y,jaarstart=sum(cash[y].values()),jaarslot=sum(cash[y+1].values()),**group,
        vaste_termijnen_inbaar=fixed,bonussen_inbaar=conditional,uitgesteld=deferred,
        spelers_per_zijde_na_termijnen=group['verkopen']+fixed+conditional-deferred,
        uitgaven_historisch=group['uitgaven']-group['noodverkoop']-group['afboeking'],
        nieuwe_voorwaardelijke_som=sum(euro(b['amount']) for b in prior_bills if b.get('conditional'))))

def med(rows):
    x=statistics.median(rows)
    return int(x) if int(x)==x else str(x).replace('.',',')

for y,all_cash in cash.items():
    values=sorted(all_cash.values())
    changes=[all_cash[c]-cash[1][c] for c in ids]
    n=len(values)
    rank=lambda a:values[n*a//100]
    distribution.append(dict(opening=y,totaal=sum(values),minimum=values[0],p10=rank(10),p25=rank(25),
        mediaan=med(values),p75=rank(75),p90=rank(90),maximum=values[-1],top10=sum(values[-10:]),
        top10_pct=str(round(100*sum(values[-10:])/sum(values),4)).replace('.',','),
        negatief=sum(i<0 for i in values),dalers=sum(x<0 for x in changes),stijgers=sum(x>0 for x in changes),
        mediaan_mutatie=med(changes),leningen=sum(euro(v['debt']) for v in opening[y].values()),
        achterstallig=sum(euro(v['arrears']) for v in opening[y].values())))
clubs=[]
combined={}
for c in ids:
    r=total(records[y,c] for y in range(1,11))
    check(r)
    combined[c]=r
    assert cash[11][c]-cash[1][c]==r['mutatie']
    clubs.append(dict(id=c,club=doc[c]['name'],land=doc[c]['country'],niveau_S1=opening[1][c]['division'],
        niveau_S10=opening[10][c]['division'],boedels=sum(v==c for y,v in estates),begin=cash[1][c],
        eind=cash[11][c],**r))

ranked=sorted(ids,key=lambda c:combined[c]['mutatie'])
start=sorted(ids,key=cash[1].get)
end=sorted(ids,key=cash[11].get)
groups=[]
def select(label,values):
    keys=list(values)
    r=total(combined[c] for c in keys)
    check(r)
    fields=['mutatie','bruto','rechten','recettes','europa','noodverkoop','uitgaven','spelersloon','projecten',
            'afboeking','saldo_bedrijf','verkopen','aankopen','termijnen','spelers_netto','trainers_netto',
            'kapitaal','nieuw_krediet','afgelost']
    groups.append(dict(groep=label,aantal=len(keys),dalers=sum(combined[c]['mutatie']<0 for c in keys),
        begin=sum(cash[1][c] for c in keys),eind=sum(cash[11][c] for c in keys),
        mediaan_eind=med([cash[11][c] for c in keys]),
        mediaan_mutatie=med([combined[c]['mutatie'] for c in keys]),**{k:r[k] for k in fields}))

select('alle',ids)
select('stijgers',[c for c in ids if combined[c]['mutatie']>0])
select('dalers',[c for c in ids if combined[c]['mutatie']<0])
select('sterkste stijging',ranked[-10:])
select('middelste 252',ranked[10:-10])
select('sterkste daling',ranked[:10])
select('hoogste kas S1',start[-10:])
select('overige S1',start[:-10])
select('hoogste kas S11',end[-10:])
select('overige S11',end[:-10])
for year in [1,10]:
    for level in range(1,6):
        label=f'D{level}' if level<5 else 'wachtkamer'
        select(f'{label} S{year}',[c for c in ids if opening[year][c]['division']==level])
for threshold in [True,False]:
    select('minstens acht zomers' if threshold else 'minder dan acht zomers',
           [c for c in ids if (combined[c]['loon_boven_ruimte']>=8)==threshold])
for flag in [True,False]:
    select('met doorstart' if flag else 'zonder doorstart',
           [c for c in ids if any(v==c for y,v in estates)==flag])

select('middelste 136',ranked[68:-68])
for flag in [True,False]:
    select('dalers met bedrijfsoverschot' if flag else 'dalers met bedrijfstekort',
           [c for c in ids if combined[c]['mutatie']<0 and (combined[c]['saldo_bedrijf']>0)==flag])
assert all(combined[c]['saldo_bedrijf']!=0 for c in ids)
assert sum(r['mutatie']<0 and r['saldo_bedrijf']>0 and r['saldo_bedrijf']+r['spelers_netto']<0
           for r in combined.values())==86
assert len(set(start[-10:])&set(end[-10:]))==9
all_rows=total(combined.values())
assert len(records)==2720 and len(cash)==11
assert (distribution[0]['totaal'],distribution[-1]['totaal'])==(2749454000,6647682258)
assert (distribution[-1]['dalers'],distribution[-1]['stijgers'])==(155,117)
assert (all_rows['nieuw_krediet'],all_rows['afgelost'])==(85000,32000)
assert distribution[-1]['leningen']==all_rows['nieuw_krediet']-all_rows['afgelost']-sum(a['bank_naar_boedel'] for a in credit)
assert (all_rows['verkopen'],all_rows['trainer_ontvangen'])==(13844224305,13336000)
assert sum(r['spelers_per_zijde_na_termijnen'] for r in annual)==13784855305
assert all_rows['huurteruggave_afgeleid']==16250695
assert all_rows['spelers_netto']==all_rows['trainers_netto']==0
assert all_rows['saldo_bedrijf']==3887205258 and all_rows['kapitaal']==10970000
for a in [1,3,6,8,10,15,20,22]:
    count=3 if a==3 else 5 if a in (10,15) else 2
    for field in ('aantal','dalers','mutatie','bruto','saldo_bedrijf','spelers_netto','trainers_netto','nieuw_krediet','afgelost'):
        assert sum(row[field] for row in groups[a:a+count])==groups[0][field],(a,field)
        assert groups[-2][field]+groups[-1][field]==groups[2][field],field
out.mkdir(parents=True,exist_ok=True)
for label,rows in [('standen',distribution),('groepen',groups),('boekjaren',annual),('krediet',credit),
                   ('clubs',sorted(clubs,key=lambda t:-t['mutatie']))]:
    write(label,rows)
print('272 clubs, 2.992 beginstanden, 2.720 boekjaren. Mutatie, stijgers, dalers',
      all_rows['mutatie'],distribution[-1]['stijgers'],distribution[-1]['dalers'])
print('Som onverklaarde afwijkingen per boekjaar in euro',sum(abs(row['jaarslot']-row['jaarstart']-row['mutatie']) for row in annual))

