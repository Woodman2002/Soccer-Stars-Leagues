"""Controleer vrije periodes van de eerste jaargang tegen twee inschrijfregisters.
Gebruik uitsluitend vertrouwde uitvoer van simulate.mjs en bijbehorende markt43.py.
"""
import csv, gzip, json, statistics, subprocess, sys
from collections import Counter
from pathlib import Path
from vrijeopening49 import measure

def group(source, markt, target):
    start, _, _ = measure(source)
    def table(key):
        with (markt/f'markt43-{key}.csv').open(encoding='utf-8-sig') as f:
            return list(csv.DictReader(f, delimiter=';'))
    journeys=[row for row in table('vrijgave') if row['seizoen']=='1']
    transactions=table('transacties')
    with gzip.open(source/'season-2-opening.json.gz') as f:
        end=json.load(f)
    assert end['build']==start['build'] and end['seed']==start['seed']
    pool={p['id']:p for p in start['freeRegistration42']}
    left={p['id']:p for p in end['freeRegistration42']}
    assert set(pool)=={row['speler'] for row in journeys if row['bron']=='Startvoorraad'}
    # Do not silently classify a refusal, a retirement or a precontract as a free spell.
    after=set()
    for row in journeys:
        if row['status']=='nog vrij':
            assert row['speler'] not in after
            after.add(row['speler'])
    assert after==set(left), (after-set(left),set(left)-after)
    med=json.loads(subprocess.check_output(['node','-e',"""
const {deserialize}=require('v8'),{readFileSync:read}=require('fs'),{gunzipSync:gz}=require('zlib');
const w=deserialize(read(process.argv[1]+'/after-1.v8')).w;
const old=deserialize(gz(read(process.argv[1]+'/before-1-172-close.v8.gz'))).w;
function get(w) {
 return Object.fromEntries(w.free.concat(...Object.values(w.teams).map(t=>t.roster)).map(p=>[p.id,
   {age:p.age,clear:p.injuredUntil,case:p.med12?.injuries?.[0],job:p.prior20}]));
}
console.log(JSON.stringify({final:get(w),closing:get(old)}))
""",str(source)]))
    assert all(pid in med['final'] for pid in left)
    rows=[]
    for row in journeys:
        pid=row['speler']
        start_group=row['bron']=='Startvoorraad'
        pre=row['bron']=='Voorcontract'
        old=med['closing'].get(pid,{})
        player=pool[pid] if start_group else left.get(pid,{})
        previous=player.get('previous') or old.get('job') or {}
        date=int(row['dag'])
        days=None
        if row['tekent_dag']:
            days=(int(row['tekent_seizoen'])-1)*172+int(row['tekent_dag'])-date
            assert days>=0
        elif row['status']=='nog vrij':days=172-date
        if pre:
            assert days==0
            days=None
        paid=[x for x in transactions if x['speler']==pid and x['seizoen']==row['tekent_seizoen'] and
              x['dag']==row['tekent_dag'] and x['naar']==row['naar']]
        # At launch there is no history of injuries. A medical event later in the year
        # can never explain an earlier departure.
        injury=old.get('case',{}) if not start_group else {}
        observed=injury.get('year')==1 and injury['day']<=date
        known=previous.get('exit42') if previous.get('club')==row['van'] else None
        cause=known or row['aanleiding']
        if pre:cause='Voorcontract'
        role=previous.get('share42',previous.get('openingRole42'))
        age=player.get('age',old.get('age'))
        rating=player.get('rating',paid[0]['rating'] if paid else None)
        rows.append(dict(speler=pid,naam=row['naam'],bron=row['bron'],dag=date,reden=cause,vorige=row['vorige_werkgever'],
                         leeftijd=age,niveau=rating,aandeel_eerder=round(role,4) if role is not None else None,
                         laatste_blessure_dag=injury['day'] if observed else None,
                         hersteld_op=injury['day']+injury['days'] if observed else None,
                         vrij_dagen=days,begrensd=int(row['status']=='nog vrij'),uitkomst=row['status'],
                         nieuwe_club=row['nieuwe_werkgever'],weekloon=row['weekloon'],tekengeld=row['tekengeld'],
                         minuten_bij_nieuwe_club=row['minuten_seizoen']))
    with target.open('w',encoding='utf-8-sig') as f:
        out=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        out.writeheader()
        out.writerows(rows)
    print(target.name,len(rows),len(left),Counter((x['bron'],x['uitkomst']) for x in rows))
    for phase in ('Startvoorraad','Later'):
        parts=[x for x in rows if (x['bron']=='Startvoorraad')==(phase=='Startvoorraad') and x['bron']!='Voorcontract']
        values=lambda k:[float(x[k]) for x in parts if x[k] is not None]
        print(phase,Counter(x['reden'] for x in parts),[(k,len(values(k)),statistics.median(values(k))) for k in ('niveau','leeftijd','vrij_dagen') if values(k)],
              'hersteld',sum(x['hersteld_op'] is not None and x['hersteld_op']<=x['dag'] for x in parts))
if __name__=='__main__':
    group(*map(Path,sys.argv[1:]))
