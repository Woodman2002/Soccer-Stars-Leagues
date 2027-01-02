"""Vergelijk de geobserveerde tekenmomenten in proef 121 met de periode van 26-18."""
from fractions import Fraction
from pathlib import Path
import csv
import sys
from contractuitleg49 import load,rows_for

BUILD='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'


def review(rows,transfers,period):
    cheaper=[e for e in rows if e['verschil']<0]
    variants=[e for e in cheaper if e['varianten_bewaard']]
    assert all(e['termijn']>0 and e['premie_aanwezig'] is not None for e in rows)
    return dict(periode=period,verlengingen=len(rows),koop_na_huur_uitgesloten=len(transfers),
                personen=len({x['speler'] for x in rows}),
                oud_jaar=sum(x['oud_jaar'] for x in rows),nieuw_jaar=sum(x['nieuw_jaar'] for x in rows),
                tekengeld=sum(x['tekengeld'] for x in rows),
                tekengeld_jaar=round(sum(x['tekengeld']/x['termijn'] for x in rows)),
                lager=len(cheaper),gelijk=sum(e['verschil']==0 for e in rows),hoger=sum(e['verschil']>0 for e in rows),
                lager_langere_duur=sum(e['looptijd_nieuw']>e['looptijd_oud'] for e in cheaper),
                lager_andere_rol=sum(e['rol_nieuw']!=e['rol_oud'] for e in cheaper),
                lager_met_premie=sum(e['premie_aanwezig'] for e in cheaper),
                lager_bij_financieel_signaal=sum(e['financiele_druk'] for e in cheaper),
                lager_met_varianten=len(variants),
                hoger_geweigerd_bij_gelijke_rol_en_duur=sum(e['hoger_geweigerd_bij_dezelfde_rol_en_duur'] for e in variants),
                waarvan_onvoldoende_dekking=sum(e['verschil_geweigerd_jaarloon'] is not None for e in variants),
                tekengeld_dekt_daling_gehele_duur=sum(e['tekengeld']>=-e['verschil']*e['termijn'] for e in cheaper),
                tekengeld_dekt_daling_een_jaar=sum(e['tekengeld']>=-e['verschil'] for e in cheaper))


def main(folder,dest):
    rows=[];transfers=[]
    for year in range(4,11):
        data=load(folder/f'contractbasis-{year}.json.gz')
        source=load(folder/f'contractenbron-{year}.json.gz')
        assert data['year']==year and data['build']==BUILD
        signed,other=rows_for(data,source)
        assert len(signed)+len(other)==len(source['deals'])
        for e in signed:
            # One season has 52 pay weeks. Use the actual 121 paid fraction.
            paid=Fraction(data['parts'][e['dag']]).limit_denominator(52*4)
            assert abs(float(paid)-data['parts'][e['dag']])<1e-10
            e['termijn']=e['looptijd_nieuw']-paid
        rows.extend(signed)
        transfers.extend(other)
    summary=[]
    for day in [164,172,None]:
        def include(e):
            return e['dag']==day if day else e['dag'] not in (164,172)
        summary.append(review(list(filter(include,rows)),list(filter(include,transfers)),str(day or 'overige dagen')))
    assert sum(x['verlengingen'] for x in summary)==len(rows)
    summary.append(review(rows,transfers,'alle dagen'))
    with dest.open('w',encoding='utf-8-sig',newline='') as stream:
        table=csv.DictWriter(stream,fieldnames=summary[0].keys(),delimiter=';',lineterminator='\n')
        table.writeheader()
        table.writerows(summary)


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
