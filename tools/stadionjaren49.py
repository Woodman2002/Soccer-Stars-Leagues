"""Koppel de stadioncontracten aan de gespeelde jaren en werkelijke uitspraken."""
from collections import Counter
import csv
import gzip
import json
from pathlib import Path
import sys

def data(f):
    with gzip.open(f)as source:return json.load(source)

def save(folder,name,rows):
    folder.mkdir(exist_ok=True,parents=True)
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
        out=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        out.writeheader();out.writerows(rows)

def published(folder):
    with (folder/'clubs.csv').open(encoding='utf-8-sig')as source:
        return {(int(x['jaar']),x['id']):x for x in csv.DictReader(source,delimiter=';')}

def balances(entry,observed):
    # stadionlast49.mjs haalt 'closing' uit t.cash op de volgende ochtend.
    # Het boekslot blijft de basis van de volgende boekopening.
    slot=int(entry['kas_slot'])
    if 'kas_dag0' in entry:
        for period,total in [('',int(entry['kas_open'])),('volgende_',slot)]:
            assert total==sum(int(entry[period+k])for k in ('kas_dag0','trainer_dag0','aflossing_dag0'))
        assert observed==int(entry['volgende_kas_dag0'])
    else:
        assert observed==slot
    return slot

def collect(source,old,prior,current,output):
    opening=[];years=[];contracts=[];leases=[];cases=[]
    for run,n,ref in [('240',7,None),('68',4,published(prior)),('121',6,published(current))]:
        annual={}
        moved={}
        for y in range(1,n+1):
            trial=data(source/(run+'-'+str(y)+'.json.gz'))
            assert trial['mode']==run and trial['y']==y
            store=trial['clubs']
            assert len(store)==272
            if run=='240':
                born=data(old/('opening-'+str(y)+'.json.gz'))
                end=data(old/('slot-'+str(y)+'.json.gz'))
                assert born['meta']==end['meta'] and born['meta']['build']==trial['build']
                assert trial['round']==born['meta']['roundBuild']
                assert trial['results']==end['rows'][0]
                first={r['id']:r for r in born['groups']}
            estates={t['id']:t for t in trial['estates']}
            assert len(estates)==len(trial['estates'])
            totals=Counter()
            for k,t in store.items():
                label=dict(proef=run,jaar=y,id=k,club=t['name'])
                prev=annual.get(k)
                court=estates.get(k)
                missing=not t['entered']
                exit_day=t['withdrawn']
                if run=='240':
                    slot=t['closing']
                    a=first[k];b=end['books'][k];position=b.get('position')
                    assert a['name']==t['name'] and bool(position)==t['entered']
                    assert round(b['actual'][0]*1000)==t['closing']
                    if position:
                        assert position['division']+1==t['previous']
                        assert bool(position.get('uncontested22'))==t['uncontested']
                        assert (position.get('withdrawn11')or 0)==exit_day
                    cash,level,size,eligible,ban=a['cash'],a['level'],len(a['players']),None,None
                    missed=int(missing)
                else:
                    entry=ref[y,k]
                    assert entry['club']==t['name']
                    cash,level,size,eligible,ban=[int(entry[f]) for f in ('kas_open','opening_klasse','selectie','fit17','verbod17')]
                    assert int(entry['gespeeld'])==t['played']
                    assert int(entry['volgend'])==t['division']
                    slot=balances(entry,t['closing'])
                    if prev:assert int(entry.get('kas_dag0',cash))==prev['closing']
                    assert int(entry['boedel'])==int(bool(court))
                    assert int(entry['klasse'])==(t['previous']or 5)
                    assert int(entry['service_afkoop'])==sum(e['price'] for e in t['events']if not e['previous'])
                    missed=int(entry['gemist'])
                    # A mid-year withdrawal creates an exit record even for a
                    # club that already missed day 17. Check admission separately.
                    assert int(entry['inschrijving'])==1-missed
                    assert missed==int(missing or (exit_day and eligible<5)or 0)
                    assert bool(exit_day)==(entry['toestand']=='teruggetrokken')
                    assert missing==(entry['toestand']=='niet ingeschreven')
                if prev:assert cash==prev['boekslot']
                t['boekslot']=slot
                if y==1:
                    opening.append(dict(proef=run,id=k,club=t['name'],land=t['country'],klasse=level,spelers=size,kas=cash))
                sold_before=moved.get(k)
                old_charge=prev['rent']if prev else 0
                for event in t['events']:
                    sale=bool(event['previous'])
                    if sale:moved[k]=(y,event['day'],event['price'])
                    else:assert k in moved
                    assert event['day']<=172
                    totals['verkopen'if sale else 'afkopen']+=1
                    totals['opbrengst'if sale else 'afkoopsom']+=event['price']
                    contracts.append(dict(**label,dag=event['day'],handeling='verkoop'if sale else 'afkoop',
                        bedrag=event['price'],plaatsen_eerder=event['previous']if sale else None,plaatsen=event['seats'],
                        einde_recht=t['right'],einde_huur=t['rent'],einde_service=t['exit']))
                totals.update(dict(clubs=1,open_rood=int(cash<0),gemist=missed,
                    zonder_klasse=int(missing),teruggetrokken=int(bool(exit_day)),geen_tegenstander=int(t['uncontested']),
                    zonder_duel=int(not t['played']),boedels=int(bool(court)),na_verkoop=int(bool(court and sold_before)),
                    na_gemist=int(bool(court and missed)),saldo_open=cash,saldo_volgend=slot,
                    huurcontracten=int(bool(t['rent'])),jaarhuur=t['rent'],dienst=t['exit']))
                if t['rent']:
                    assert t['rent']==round(t['right']*.055)+t['exit']
                if court or missed or exit_day or t['uncontested']or not t['played']:
                    cases.append(dict(**label,opening=level,klasse=t['previous'],volgend=t['division'],
                        spelers=size,fit17=eligible,verbod17=ban,gemist=missed,teruggetrokken=exit_day or None,
                        geen_tegenstander=int(t['uncontested']),duels=t['played'],competitie=t['league'],
                        kas_open=cash,huur_open=old_charge,service_open=prev['exit']if prev else 0,
                        verkoopjaar=moved.get(k,(None,))[0],verkoopdag=moved.get(k,(None,None))[1],
                        uitspraak=court['day']if court else None,open_bij_boedel=court['owed']if court else None,kas_volgend=slot))
                # Whole, played, unaffected tenancy only. A court on the last
                # day closes the season after charging the contractual term.
                if old_charge and t['played']and not missing and not exit_day and not t['events'] and (not court or court['day']==172):
                    assert t['rent']==old_charge or court
                    assert int(entry['onderhoud'])>=old_charge
                    ordinary,regular=int(entry['gewone_opbouw']),int(entry['regulier'])
                    service=prev['exit']
                    assert service==old_charge-round(prev['right']*.055)
                    totals['volle_huurjaren']+=1
                    leases.append(dict(**label,klasse=t['previous'],verkoopjaar=sold_before[0],huur=old_charge,service=service,
                        kale_huur=old_charge-service,rechten=int(entry['rechten']),locatie=int(entry['locatie']),
                        baten=int(entry['baten']),spelersloon=int(entry['spelersloon']),lasten=int(entry['lasten']),
                        onderhoud=int(entry['onderhoud']),regulier=regular,opbouw=ordinary,zonder_service=ordinary+service,
                        zonder_huur=ordinary+old_charge,kas_open=cash,kas_volgend=slot))
            annual=store
            row=dict(proef=run,jaar=y,uitslagen=trial['results'],**totals)
            # Zero event counts must be present in the published file.
            for field in ('verkopen','opbrengst','afkopen','afkoopsom','volle_huurjaren'):row[field]=totals[field]
            row.update(wereld=trial['build'],duel=trial['round'])
            years.append(row)
        group=[x for x in leases if x['proef']==run]
        print(run,len(group),{k:sum(t[k]for t in group)for k in ('huur','service','opbouw')},
            [sum(t[k]<0 for t in group)for k in ('opbouw','zonder_service','zonder_huur')])
    for key,table in [('start',opening),('jaren',years),('contracten',contracts),('huurjaren',leases),('uitspraken',cases)]:
        save(output,key,table)

if __name__=='__main__':collect(*(Path(x)for x in sys.argv[1:]))
