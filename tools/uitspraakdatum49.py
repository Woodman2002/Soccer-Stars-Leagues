"""Verbind de jaarwisselingen met betalings- en uitspraakgegevens van dezelfde proef."""
import csv
import json
from pathlib import Path
import sys

def combineer(jaren,uitspraken,dossiers,register):
    per_jaar={}
    for jaar in jaren:
        sleutel=jaar['year']
        assert sleutel not in per_jaar and jaar['hash']==jaar['source'] and not jaar['replay']
        per_jaar[sleutel]=jaar
    assert len({j['source'] for j in jaren})==1
    uit={(j['year'],x['id']):x for j in jaren for x in j['exceptions'] if x.get('bankrupt') is not None}
    zaken={(int(r['jaar']),r['id']):r for r in dossiers}
    alle={(int(r['jaar']),r['id']):r for r in register}
    assert len(alle)==len(register)==sum(j['clubs'] for j in jaren)
    assert len(zaken)==len(dossiers) and set(zaken)<=set(alle)
    assert set(uit)=={key for key,v in alle.items() if v['jaarbesluit']=='failliet'}
    assert len(uit)==len(uitspraken) and set(uit)=={key for key,v in zaken.items() if v['jaarbesluit']=='failliet'}
    regels=[]
    for b in uitspraken:
        key=int(b['jaar']),b['id']
        status=uit.pop(key)
        zaak=zaken[key]
        assert int(b['dag'])==status['bankrupt'],key
        assert status['name']==b['club']==zaak['club']
        assert b['duels']==zaak['duels'] and b['kas_begin']==zaak['kas_begin']
        assert int(b['betaald'])+int(b['open'])==int(b['vorderingen'])
        assert b['vorderingen']==zaak['boedel']
        regels.append(dict(jaar=b['jaar'],club=b['club'],dag=b['dag'],fit_op_17=zaak['fit17'],
            archief=status['status'],duels=b['duels'],kas_begin=b['kas_begin'],loon_begin=b['loon_begin'],
            loon_vanaf=zaak['loon_vanaf'],vastgesteld=b['vorderingen'],voldaan=b['betaald'],
            open=b['open'],doorstart=b['herstart']))
    assert not uit
    return regels

def lees(pad):
    with pad.open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))

if __name__=='__main__':
    data,mapnaam,doel=map(Path,sys.argv[1:])
    jaren=[json.loads(line) for line in data.read_text().splitlines()]
    uit=combineer(jaren,lees(mapnaam/'boedels.csv'),lees(mapnaam/'dossiers.csv'),lees(mapnaam.parent/'register'/'clubjaren.csv'))
    with doel.open('w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=uit[0],delimiter=';',lineterminator='\n')
        w.writeheader()
        w.writerows(uit)
