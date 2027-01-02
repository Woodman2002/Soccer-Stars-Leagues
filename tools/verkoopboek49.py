"""Herleid de kas van drie clubs tot zes afzonderlijke jaarboeken. Bedragen in hele euro's."""
from pathlib import Path
from collections import Counter
import gzip, hashlib, json, sys

TEAMS=('c19','c22','c271')
WORKER='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
INCOME='income merit transition prizes gate sales liquidation clubEvents rescue investor'.split()
EXPENSE='payroll operating maintenance interest fine signings fees projects coach'.split()
SIGNED='catering37 repairs37 depot14 event9 licence9 merch9 goods9 registration9 stadium9 writeoff22 coach21 ownerCapital21 dividend21 sponsor20 staff20 finance20 bonus term20 principal20 takeover20 loan20'.split()

def euro(a):
    assert abs(a*1000-round(a*1000))<1e-5,a
    return round(a*1000)

def extract(directory,output):
    origin={}
    def read(name):
        data=(directory/name).read_bytes()
        origin[name]=hashlib.sha256(data).hexdigest()
        if 'jsonl' in name:
            return [json.loads(row) for row in gzip.decompress(data).splitlines()]
        res=json.loads(gzip.decompress(data))
        assert res['build']==WORKER and res['year']==year and res['seed']==23901
        return res
    claim=json.loads(gzip.decompress((output.parent/'verkoopclaim.json.gz').read_bytes()))
    assert claim['worker']==WORKER
    c=claim['clause']
    sources,entries,invoices,accounts,third=[],[],[],[],[]
    last={}
    for year in range(1,7):
        cash=read(f'season-{year}-cash.json.gz')
        opening=read(f'season-{year}-opening.json.gz')['clubs']
        market=read(f'season-{year}-players.json.gz')['market']
        daily=read(f'journaal-{year}.jsonl.gz')
        [opened]=[r['clubs'] for r in daily if r['event']=='accounts' and r['phase']=='opening']
        [before]=[r['clubs'] for r in daily if r['event']=='accounts' and r['phase']=='before-close']
        assert not cash['issues']
        sold=Counter()
        bought=Counter()
        terms=Counter()
        for row in market:
            y,d,p,name,old,new,price,kind,*_=row
            if old not in TEAMS and new not in TEAMS and not (y==3 and p==claim['id']):
                continue
            assert year==y
            value=euro(price)
            if old in TEAMS:
                sold[old]+=value
            if new in TEAMS:
                bought[new]+=value
            entries.append([year,d,p,name,old,new,value,kind])
            if y==3 and p==claim['id']:
                assert [old,new,d,price]==[claim['from'],claim['to'],claim['day'],claim['fee']]
                share=1000*((max(0,price-c['price'])*c['percent']+50)//100)
                sold[c['club']]+=share
                third.append([year,d,p,old,c['club'],share])
        for item in sources:
            assert item['year']==year and item['day']==1
            payer,recipient=item['to'],item['from']
            tier=opening[payer]['division']
            due=not item.get('conditional') or tier-1<item['base']
            amount=euro(item['amount']) if due else 0
            terms[payer]-=amount
            terms[recipient]+=amount
            invoices.append([year,payer,recipient,item['name'],euro(item['amount']),
                             item['base']+1 if item.get('conditional') else None,tier,amount])
        sources=[r for r in cash['bills'] if r.get('from') in TEAMS or r.get('to') in TEAMS]
        for item in sources:
            # De vaste koopprijs is al opgenomen. Haal de tweede termijn pas
            # op de betaaldag door de kas. Een promotiebeding heeft nu nog geen waarde.
            if not item.get('conditional'):
                terms[item['to']]+=euro(item['amount'])
                terms[item['from']]-=euro(item['amount'])
        for club in TEAMS:
            record=cash['clubs'][club]
            bill=record['ledger']
            assert record['difference']==bill['other']==0
            first=euro(bill['opening'])
            close=euro(record['cash'])
            assert first==euro(opened[club]['cash'])==last.get(club,first)
            lines={k:euro(bill[k])*(-1 if k in EXPENSE else 1) for k in INCOME+EXPENSE+SIGNED if bill.get(k)}
            assert close==euro(bill['closing'])==first+sum(lines.values())==first+euro(bill['net'])
            last[club]=close
            for key,expected in [('sales',sold[club]),('signings',bought[club]),('term20',terms[club])]:
                assert euro(bill.get(key,0))==expected==euro(before[club]['flows'].get(key,0)),(year,club,key,expected)
            accounts.append(dict(year=year,id=club,name=record['name'],open=first,close=close,lines=lines,
                debt=euro(record['debt']),unpaid=euro(record['arrears'])))
        print(year,sum(x['open'] for x in accounts[-3:]),*[sum(x['lines'].get(k,0) for x in accounts[-3:]) for k in
            ('sales','signings','term20','writeoff22','principal20')],sum(last.values()))
    assert not sources
    result=dict(origin=origin,orders=entries,invoices=invoices,books=accounts,third=third)
    output.write_bytes(gzip.compress(json.dumps(result,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))

if __name__=='__main__':
    extract(Path(sys.argv[1]), Path(sys.argv[2]))
