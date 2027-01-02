"""Maak het spoor van de biedingen, wedstrijden en openingsverboden controleerbaar.
python3 tools/boavistabewijs49.py METING BRON_68 UIT NA_TIEN68 NA_TIEN121 ARCHIEF68 ARCHIEF121
METING bevat de bestanden van verbodbeweging49, boavistasport49, boavistakeuze49
en onder uit/ de drie uitvoerbestanden van waardering11.
"""
from pathlib import Path
from hashlib import sha256
import sys
import shutil
import csv
from geldverloop49 import read,write


def calculate(folder,source,out,t68,t121,r68,r121):
    out.mkdir(exist_ok=True,parents=True)
    records=[];entries=[];roles=[];checks=[];before=[];after=[]
    for trial in [68,121]:
        d=read(folder/f'register-{trial}.json')
        for x in d['checks']:
            checks.append(dict(reeks=trial,bron=d['build'],wedstrijd=d['round'],**x))
        for x in d['books']:records.append(dict(reeks=trial,**x))
        for x in d['entries']:
            x['voor_dag17']=x.pop('before')
            entries.append(dict(reeks=trial,**x))
        replay,snapshot=(t68,r68)if trial==68 else(t121,r121)
        with (replay/'na-tien44.csv').open(encoding='utf-8-sig',newline='')as f:
            for reg in csv.DictReader(f,delimiter=';'):
                if reg['id']=='c178' and reg['S']=='2':
                    before.append(dict(reeks=trial,**reg))
        path=snapshot/'wacht-4-18.json.gz'
        final=read(path)
        assert [final[k]for k in ('seed','year','day','registered','build')]==[23901,4,18,True,d['build']]
        b=next(o for o in final['clubs']if o['id']=='c271')
        after.append(dict(reeks=trial,jaar=4,dag=18,club=b['name'],id=b['id'],verbod=int(b['ban']),
                  toezicht=b['watch'],deelname=int(not b['pending']),contracten=len(b['contracts']),
                  kas=round(b['cash']*1000),loon_open=round((b['arrears']+b['due'])*1000),
                  bron=sha256(path.read_bytes()).hexdigest()))
        for x in d['roles']:
            events=x.pop('events')or[]
            youth=next((k for k in events if k[2]=='Jeugdcontract'),None)
            if youth:
                assert x['from']=='andere instroom'
                x['from']='jeugdcontract'
            roles.append(dict(reeks=trial,**x,jeugd_dag=youth and youth[1]))
    write(out/'inschrijving_Brest.csv',before)
    write(out/'inschrijving_Boavista.csv',after)
    write(out/'openingen.csv',records)
    write(out/'bewegingen.csv',entries)
    write(out/'groepering.csv',roles)
    write(out/'bronnen.csv',checks)
    sport=read(folder/'sport.json')
    shutil.copyfile(folder/'sport.json',out/'sport.json')
    bids=read(folder/'boavista.json')
    assert all(x['prior']==x['current']for x in bids['offers']+bids['days'])
    plans=[];details=[];cases=[]
    for x in bids['days']:
        total=0
        for row in x['prior']['rows']:
            total+=row['replacement']or 0
            plans.append(dict(ochtend=x['day'],kas=x['prior']['cash'],ontvangsten=x['prior']['annual'],
                vaste_kosten=x['prior']['fixed'],loonruimte=x['prior']['capacity'],
                cumulatief=total,na_vervanging=row['cash']-total,**row))
    for grade in bids['offers']:
        data={k:v for k,v in grade.items()if k not in ('prior','current')}
        data['ruimte']=grade['prior']['capacity']
        data['vrij']=int(grade['prior']['approved'])
        data['jaar_1']=grade['prior']['rows'][0]['cash']
        data['jaar_2']=grade['prior']['rows'][1]['cash']
        details.append(data)
    write(out/'begroting.csv',plans)
    write(out/'kandidaten.csv',details)
    movements=[];versions=[];sales=[]
    for name in ['basis','c271','proef']:
        sample=read(folder/f'uit/biedingen-{name}-1-19-27.json.gz')
        assert sample['build']==bids['old']==sport['build']
        if name=='c271':assert sample['club']=='c271' and sample['same'] is True
        decisions=[x for x in sample['bids']if x['club']=='c271' and x['held']]
        offers=[x for x in sample['costly']if x['club']=='c271']
        signed=[x for x in sample['signed']if x[5]=='c271']
        versions.append(dict(proef=name,bron=sample['build'],alternatief=sample['adjusted'],begroting=bids['current'],
               open=sample['opening']['c271']['cash'],slot=sample['closing']['c271']['cash'],
               biedingen=len(decisions),aankopen=len(signed),bedrag=1000*sum(x[6]for x in signed)))
        for x in decisions:
            y=next(r for r in offers if r['id']==x['id'] and r['day']==x['day'] and r['fee']==x['fee'])
            z=next((r for r in signed if r[2]==x['id']and 1000*r[6]==x['fee']),None)
            if name=='basis':
                candidates=[r for r in details if r['day']==y['day']]
                assert y['id']==max(candidates,key=lambda r:r['score'])['player']
                assert y['prior']['score']==max(r['score']for r in candidates)
            movements.append(dict(proef=name,dag_bod=x['day'],naam=y['name'],id=x['id'],bod=x['fee'],teken=y['sign'],
               week=y['weekly'],jaren=y['terms'],totale_kosten=y['cost'],jaarruimte=y['annual'],
               geschatte_duels=y['games'],minuten=round(y['minutes'],1),oud=y['prior']['score'],
               aangepast=y['current']['score'],dag_overgang=z and z[1]))
    for p in sport['details']:
        y=next(x for x in movements if x['proef']=='basis'and x['id']==p['player'])
        assert y['bod']==p['fee'] and y['week']==p['weekly'] and y['jaren']==p['years']
        assert y['dag_bod']<p['day']==y['dag_overgang']
        cases.append(dict(dag_bod=y['dag_bod'],dag_contract=p['day'],naam=p['name'],vorige=p['from'],
            koopsom=p['fee'],wekelijks=p['weekly'],jaarloon=52*p['weekly'],looptijd=p['years'],
            geraamde_duels=y['geschatte_duels'],duels=p['games'],minuten=p['minutes'],goals=p['goals'],
            onder_contract_S2=int(p['next'])))
    with (source/'transacties44.csv').open(encoding='utf-8-sig',newline='')as f:
        for row in csv.DictReader(f,delimiter=';'):
            if row['id']=='c271' and row['S']=='1':sales.append(row)
    write(out/'verkoop.csv',sales)
    write(out/'biedingen.csv',movements)
    write(out/'vergelijking.csv',versions)
    write(out/'inzet.csv',sorted(cases,key=lambda r:r['dag_bod']))

if __name__=='__main__':calculate(*map(Path,sys.argv[1:]))
