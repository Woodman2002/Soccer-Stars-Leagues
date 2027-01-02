"""Vergelijk de loonvraag met één wijziging per keer en koppel aan de feitelijke handtekening."""
import csv
import gzip
import json
from pathlib import Path
import sys
from contractuitleg49 import save


def need(x,key):
    if key=='weekly':
        return x['weekly']
    return x.get(key,x['durations'].get(key,{})).get('ask')


def process(out,dirs):
    rows=[]
    for src in dirs:
        with (src/'uit'/'verlengingen.csv').open(encoding='utf-8-sig')as f:
            signs=list(csv.DictReader(f,delimiter=';'))
        files=sorted(src.glob('loonkeuze-*.json.gz'))
        assert files,src
        for file in files:
            with gzip.open(file)as f:
                data=json.load(f)
            s=data['summary']
            players=data['results']
            key=(s['year'],s['day'])
            actual={(x['speler'],x['club']):x for x in signs if(int(x['jaar']),int(x['dag']))==key}
            assert len(actual)==s['n']+len(s['missing'])
            for x in players:
                a=actual[x['id'],x['team']]
                assert [x['sign'],x['accepted']*52,x['offered'],x['years'],x['weekly']*52]==[int(a[k])for k in
                    ('tekengeld','nieuw_jaar','rol_nieuw','looptijd_nieuw','oud_jaar')]
            for label,a,b in [('oud_versus_voorstel','weekly','same'),('rol','same','role'),('tekengeld','role','signed'),
                              ('inzetpremie','signed','incentive'),('optie','signed','option'),
                              ('twee_of_drie_jaar','2','3'),('drie_of_vier_jaar','3','4')]:
                usable=[(x,need(x,a),need(x,b))for x in players if need(x,a)!=None and need(x,b)!=None]
                amount=sum(b-a for x,a,b in usable)*52
                higher=sum(b>a for x,a,b in usable)
                lower=sum(b<a for x,a,b in usable)
                equal=sum(a==b for x,a,b in usable)
                assert [len(usable),higher,lower,equal,amount]==[s['sums'][label][k]for k in ('both','higher','lower','equal','annual')]
                rows.append(dict(reeks=src.name,jaar=s['year'],dag=s['day'],vergelijking=label,
                    ondertekend=len(actual),beschikbaar=len(players),beide=len(usable),lager=lower,hoger=higher,gelijk=equal,
                    verschil_jaar=amount,waarvan_lager_bij_acceptatie=sum(x['accepted']<x['weekly']for x,a,b in usable),
                    berekening=s['build'],bron=s['snapshot']))
    out.mkdir(parents=True,exist_ok=True)
    save(out,'loonkeuzes',rows)
    print(len(dirs),'reeksen',len(rows),'vergelijkingen')


if __name__=='__main__':
    process(Path(sys.argv[1]),list(map(Path,sys.argv[2:])))
