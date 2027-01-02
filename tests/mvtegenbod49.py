"""Herbereken de niet-ondertekende voorstellen en de kas op de beslisdag."""
import gzip
import json
from pathlib import Path
from sys import argv

root = Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
voor, na = (json.loads(Path(p).read_text()) for p in (argv[1:] or [root/'mvvoor49.json',root/'mvna49.json']))

def euro(amount):
    return round(1000*amount)

assert voor['build']==na['build']=='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
assert voor['worker']!=na['worker']
for world in (voor,na):
    assert [world[x] for x in ('club','seller','id')]==['c32','c29','ptjf886-0']
    assert [a['day'] for a in world['checks']]==[22,23,23]
    assert [a['eligible'] for a in world['checks']]==[True,True,False]
    assert [a['funding'] for a in world['checks']]==[True,True,False]
    for a in world['checks']:
        assert a['permission'] and a['seller'] and a['willing'] and a['wageAccepted']
        assert not a['delivery'] and a['fee']==56 and euro(a['weekly'])==460
    assert [a['pending'] for a in world['days']]==[True,False]
assert voor['checks'][:-1]==na['checks'][:-1]
alt,real=(x['drafts'][-1] for x in (voor,na))
assert {k:v for k,v in real.items() if k not in ('score','agenda')}=={k:v for k,v in alt.items() if k!='score'}
assert alt['score']>0 and real['score'] is None
assert real['day']==23 and real['player']=='p12w86mc-7'
assert (real['fee'],euro(real['weekly']),real['years'])==(23,130,4)
assert real['pending']==[['p19lt99o-6','c21',23,154,.496,4,True],['ptjf886-0','c29',23,56,.46,2,False]]
assert real['school']==[dict(day=24,fee=1,weekly=.24)]
assert all(not x['adjust'] for x in real['agenda'])
assert [(euro(x['weekly']),x['span'],euro(x['initial'])) for x in real['agenda']]==[(496,3,22320),(460,1,20700),(240,2,10720)]
net=real['forecast'][1]
annual=52*(496+460+240)
now=78000+57000+1000
assert euro(real['held'])==now and euro(real['heldLater'])==77000
assert euro(real['heldPay'])*52==annual
previous=now+77000+annual
assert euro(net[1])-previous==1254
initial=(496+460)*45+240*44+240*2//3
assert initial==53740
assert euro(net[2])-(now+77000+initial)==4923
assert euro(net[1])-(previous+initial)==-52486
for world,n,cash,forecast in [(voor,2,215150,-35314),(na,1,238150,291)]:
    tx=world['days'][-1]['tx']
    assert len(tx)==n
    assert [t[2] for t in tx]==['p19lt99o-6','p12w86mc-7'][:n]
    end=world['checks'][-1]
    assert euro(end['cash'])==cash and euro(end['forecast'][1][1])==forecast
    assert 'seizoen 2' in end['issue']
print('MVV. Drie open voorstellen, € 53.740 lopend loon en twee controles van de kas en reserve.')

previous=json.loads(gzip.decompress((root/'doorverkoopbedrag-raming.json.gz').read_bytes()))
costa=json.loads((root/'costa49.json').read_text())
assert costa['worker']==voor['worker'] and costa['worker']!=previous['worker']
for data in (previous,costa):
    del data['worker'],data['ui']
assert previous==costa and costa['valid']
clause=costa['clause']
sale,other=costa['originalRows']
assert clause==dict(club='c271',holder='c95',price=4,percent=10)
assert sale[1:4]==['c95','c199',9]
share=(sale[3]-clause['price'])*10*clause['percent']
assert euro(costa['part'])==share==500
transactions=costa['after']
assert len(transactions['events'])==1 and transactions['events'][0]['beneficiary']==clause['club']
receipt=euro(sale[3])-share
assert transactions['sales'][0][0]==sale[0] and euro(transactions['sales'][0][3])==receipt
movement=[euro(b['cash'])-euro(a['cash']) for a,b in zip(costa['opening'],transactions['clubs'],strict=True)]
assert movement==[share,receipt+euro(other[3]),0]
assert euro(costa['opening'][2]['deposit'])==euro(sale[3])
print('Costa. € 500 winstrecht, € 8.500 netto uit de overdracht en geen tweede afschrijving.')
