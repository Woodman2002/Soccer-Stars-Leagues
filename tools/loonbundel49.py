"""Verzamel de getoetste doorsneden zonder de ruwe spelstanden te kopiëren."""
import csv
from pathlib import Path
import sys
from contractuitleg49 import save


def load(root,name):
    with (root/'uit'/(name+'.csv')).open(encoding='utf-8-sig')as f:
        return list(csv.DictReader(f,delimiter=';'))


def pack(out,paths):
    out.mkdir(parents=True,exist_ok=True)
    for name in ['loonoverzicht','beginlonen','loonverschil','loonloop','loongeneraties','looncontrole']:
        records=[]
        for src in paths:
            if not (src/'uit'/(name+'.csv')).exists():
                continue
            for x in load(src,name):
                if name=='loonverschil'and x['maatstaf']!='totaal'and src.name in ('basis48','controle35'):
                    continue
                records.append(dict(reeks=src.name,**x))
        if records:
            save(out,name,records)
    records=[]
    for src in paths:
        if src.name in ('basis48','controle35'):continue
        for x in load(src,'verlengingen'):
            if x['loon_herzien']=='lager'and x['verschil_geweigerd_jaarloon']:
                fields='jaar dag speler naam club naam_club leeftijd niveau oud_jaar nieuw_jaar looptijd_oud looptijd_nieuw rol_oud rol_nieuw tekengeld afgewezen_vooruit verschil_geweigerd_jaarloon afgewezen_reden voorheen contractwaarde minuten_daarna'
                records.append(dict(reeks=src.name,**{k:x[k]for k in fields.split()}))
    if records:
        save(out,'afgewezen',records)


if __name__=='__main__':
    pack(Path(sys.argv[1]),list(map(Path,sys.argv[2:])))
