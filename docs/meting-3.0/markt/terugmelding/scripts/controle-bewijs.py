"""Controleer de integriteit van de marktwaarneming met bewuste afwijkingen in tijdelijke exemplaren."""
import json,copy,pathlib,subprocess,sys
from kansen import analyse
root=pathlib.Path('bewijs')
key='e653bd9'
source=json.loads((root/(key+'.json')).read_text())
def alter(label,change):
    data=copy.deepcopy(source)
    chosen=[p for p in data['players']if p.get('signed')]
    change(chosen)
    try:analyse(data,key)
    except AssertionError:print(label,'afgewezen')
    else:raise ValueError(label)
def swap_valid(chosen):
    r=next(e for p in chosen for e in p['events']if e['k']=='r' and e.get('c'))
    for t in r['trials']:
        if t[0]==r['c']:t[1]=False
def extra_bid(chosen):
    r=next(e for p in chosen for e in p['events']if e['k']=='r' and e.get('c'))
    r['trials'].append(['onbekend',True])
def bad_time(chosen):
    E=chosen[0]['events'];E[0]['d']=E[-1]['d']+1
def invalid_contact(chosen):
    chosen[0]['events'][-1]['live'].append('onbekend')
def no_bid(chosen):
    p=chosen[0];p['events']=[e for e in p['events']if e['k']!='b']
alter('afwijkende boekingsdag',lambda p:p[0]['moved'].__setitem__(0,-1))
alter('andere werkgever',lambda p:p[0]['moved'].__setitem__(1,'afwijking'))
alter('onderschrijving zonder voorstel',no_bid)
alter('ongeldige winnaar',swap_valid)
alter('verzonnen tweede bieder',extra_bid)
alter('omgekeerde tijd',bad_time)
alter('verzonnen actieve volger',invalid_contact)
alter('dubbele speler',lambda p:p[0].__setitem__('id',p[1]['id']))
print('Oorspronkelijke meting blijft geldig',analyse(source,key)[0]['getekend'])
