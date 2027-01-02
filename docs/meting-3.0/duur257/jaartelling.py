"""Vergelijk twee onafhankelijke boekoverzichten per seizoen. Geef de map bronnen op."""
import csv
import gzip
import json
from collections import Counter
from pathlib import Path
import sys

base=Path(sys.argv[1])
def read(name):
    with (base/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        yield from csv.DictReader(f,delimiter=';')

def clubs(name,year):
    result={}
    for entry in read(name):
        key=int(entry[year]),entry['id']
        assert key not in result,(name,key)
        result[key]=entry
    return result

book=clubs('clubkas49','seizoen')
field=clubs('clubs49','jaar')
licence=clubs('toezicht/clubjaren','jaar')
assert book.keys()==field.keys()==licence.keys()
pairs=list(read('totalen49'))
assert len(book)==272*len(pairs)
out=csv.writer(sys.stdout,lineterminator='\n')
out.writerow(['jaar','clubs','toegelaten','geen_duel','regulier_incl_wacht','overige_clubduels',
              'verstek','failliet','overdrachten','extern','verkocht','gekocht',
              'loon_open','loonlast','betaald','naar_boedel','loon_slot'])
for y,pair in enumerate(pairs,1):
    assert y==int(pair['seizoen'])
    assert pair['worker']=='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
    keys=[key for key in book if key[0]==y]
    assert len(keys)==272
    for key in keys:
        b,f,v=book[key],field[key],licence[key]
        assert b['club']==f['club']==v['club']
        assert int(b['slot'])==int(b['nieuw'])==int(f['kas_slot'])
        assert int(b['slot'])==int(b['opening'])+int(b['ontvangsten'])-int(b['uitgaven'])
        assert int(b['slot'])==int(b['voor_afrekening'])+int(b['afrekening'])
        if y>1:
            assert b['opening']==book[y-1,key[1]]['nieuw']
        for left,right in [('last','loonlast'),('betaald','loonbetaald'),('achterstand_slot','loon_achter_slot'),
                           ('loon_boedel','loon_boedel'),('toegelaten','toegelaten')]:
            assert int(f[left])==int(b[right]),(key,left,f[left],b[right])
        assert int(f['achterstand_open'])+int(f['last'])==sum(int(f[k]) for k in ('betaald','loon_boedel','achterstand_slot'))
        assert int(f['gespeeld'])+int(f['reglementair'])==int(f['ingeroosterd'])
        if not int(f['toegelaten']):
            assert all(int(f[k])==0 for k in ('ingeroosterd','aanwezig','los','bezoek','thuis'))
    def total(k):return sum(int(field[key][k]) for key in keys)
    # De stand telt een reglementaire uitslag mee. De kaartverkoop telt
    # alleen de duels die daadwerkelijk in een stadion werden gespeeld.
    regular=int(pair['paren'])
    assert regular==int(pair['verwacht']) and total('competitie')==2*regular
    assert total('gespeeld')==2*total('thuis')
    assert total('reglementair')==2*int(pair['reglementair'])
    assert total('ingeroosterd')==total('gespeeld')+total('reglementair')
    missed=0
    if int(pair['reglementair']):
        if len(sys.argv)<3:raise ValueError('Geef de map met duels-JAAR.json.gz als tweede parameter')
        with gzip.open(Path(sys.argv[2])/f'duels-{y}.json.gz') as stream:
            raw=json.load(stream)
        assert raw['year']==y and raw['build']==pair['worker']
        awards=Counter()
        for event in raw['results']:
            ruling=event.get('forfeit') or event.get('forfeit14')
            if not ruling:continue
            assert event['sc']==ruling['score'] and not event.get('gate') and not event.get('sales')
            assert ruling['absent']==[n<5 for n in ruling['available']] and any(ruling['absent'])
            missed+=event['type'] in ('league','wait')
            for club,absent in zip((event['h'],event['a']),ruling['absent'],strict=True):
                if absent:awards[club]+=1
        assert awards==Counter({i:int(field[y,i]['eigen_verstek']) for _,i in keys})
    assert total('regulier_thuis')+missed==regular
    assert int(pair['verkocht'])-int(pair['gekocht'])==int(pair['boeknetto'])==int(pair['netto'])
    assert int(pair['afwijkingen'])==0
    out.writerow([y,len(keys),total('toegelaten'),sum(int(field[k]['gespeeld'])==0 for k in keys),
                  total('regulier_thuis'),total('thuis')-total('regulier_thuis'),total('eigen_verstek'),
                  sum(licence[k]['jaarbesluit']=='failliet' for k in keys),
                  *[pair[k] for k in ('transfers','buitenlands','verkocht','gekocht')],
                  *[total(k) for k in ('achterstand_open','last','betaald','loon_boedel','achterstand_slot')]])
