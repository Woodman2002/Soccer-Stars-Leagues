"""Vergelijk de voorwaarden van iedere unieke huur in de waargenomen carrières."""
from collections import Counter
import gzip
import json
from pathlib import Path
import sys
import os

SERIES=os.environ.get('SSL_KOOP_REEKS','slot343')
if SERIES not in ('slot339','slot341','slot342','slot343'):
    raise ValueError('Deze controle is opgezet voor de reeksen 339, 341, 342 en 343.')
MAIN_YEARS=10 if SERIES=='slot343' else (2 if SERIES=='slot339' else 1)
LABEL={SERIES:'Vrij 23901','zonder'+SERIES[4:]:'Zonder partners 23901'}
if MAIN_YEARS==10:
    LABEL.update(vrij717='Vrij 717',vrij8921='Vrij 8921')
DAYS=[0,17,19,27,41,55,69,83,97,111,125,139,153,164,172]
FORM=('zonder','optie','voorwaardelijk','vast','onbekend')


def controle(rows,final):
    groups={}
    for row in rows:
        key=row['reeks'],row['jaar']
        assert key[0] in LABEL and key not in groups
        days=row['dagstanden']+row['alleen_registratie']
        assert sorted(days)==DAYS[:len(days)] and max(days)==row['dag']
        if final:assert row['dag']==172
        a=row['aantallen']
        total,clubs=a['alle']
        assert all(0<=people<=num<=total and people<=clubs<=272 for num,people in a.values())
        assert total==sum(a[k][0] for k in FORM) and total>=row['registraties']
        observed=row['contracten']
        ids={(o['id'],o['club'],o['owner'],o['start']) for o in observed}
        assert len(ids)==len(observed)==total-a['zonder'][0]
        for k in FORM[1:]:
            detail=[o['club'] for o in observed if o['vorm']==k]
            assert a[k]==[len(detail),len(set(detail))]
        for k in ('depot','vooruit','later'):
            detail=[o['club'] for o in observed if o.get(k,0)>0]
            assert a[k]==[len(detail),len(set(detail))]
        groups[key]=row
    if final:
        assert set(groups)=={(k,i) for k in LABEL for i in range(1,MAIN_YEARS+1 if k==SERIES else 3)}
    return groups


def schrijf(rows,kern,final):
    grouped=controle(rows,final)
    body=['# Welke koopafspraken ontstaan uit huur?',
          'Een club kan huren zonder later te kopen. Bij een optie kiest de huurder. Bij een voorwaarde hangt de koop bijvoorbeeld af van de gespeelde wedstrijden of promotie. Bij een vaste koopdatum ligt de verplichting al vast.',
          'Deze '+('eindmeting' if final else 'tussenstand')+' gebruikt rekenkern `'+kern[:8]+'`. Per seizoen telt een contract één keer, ook als het op veel meetdagen voorkomt. De twee reeksen met startwaarde 23901 beginnen met dezelfde spelers en clubs. Alleen in de tegenproef kunnen geen officiële partnerschappen ontstaan. ' + ('De andere startwaarden zijn afzonderlijke loopbanen. ' if MAIN_YEARS==10 else '') + 'De clubs kiezen zelf.',
          '## Contracten per seizoen',
          '| Reeks | Jaar | Dag | Huur | Huurders | Zonder koop | Optie | Voorwaarde | Vaste koop | Onbekend |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
    for (name,y),r in grouped.items():
        a=r['aantallen']
        body[-1]+='\n| '+' | '.join(map(str,[LABEL[name],y,r['dag'],*a['alle'],*[a[k][0] for k in FORM]]))+' |'
    totals=Counter()
    for (name,y),r in grouped.items():
        if name==SERIES:
            totals.update({k:v[0] for k,v in r['aantallen'].items()})
    body.extend(['## Betaling en zekerheid',
       f"In de vrije reeks met startwaarde 23901 is bij {totals['depot']} van {totals['alle']} contracten een depot waargenomen. Bij {totals['vooruit']} werd een voorschot afgesproken en bij {totals['later']} een latere termijn. Deze kenmerken kunnen bij dezelfde overeenkomst horen. Bij een depot staat het geld apart. Een voorschot is al aan de verkoper betaald.",
       'De telling omvat huur bij de 272 clubs, ook van spelers die buiten de speelbare competities werkten. Dezelfde speler kan na terugkeer opnieuw verhuurd worden. Een aanbod is nog geen ondertekening. De afgesproken koopsom zegt niet of de koop ook doorging.',
       '## Hoe is er geteld?',
       'Elke afspraak is herkenbaar aan het seizoen, de speler, de twee clubs en de begindag. Eenzelfde aankoopbedrag kan een optie of een verplichting betekenen. De vorm is daarom alleen afgeleid uit de ondertekende afspraken. Een al afgelopen huur die alleen in het transactielog is gezien, telt bij onbekend.',
       f"Er waren {sum(len(r['dagstanden']) for r in rows)} rechtstreekse controles en {sum(len(r['alleen_registratie']) for r in rows)} meetdagen met alleen de registratie. Een huur die tussen twee waarnemingen uit zowel de selectie als de lijst met transacties verdween, is niet zichtbaar."])
    return '\n\n'.join(body)+'\n'


if __name__=='__main__':
    if not __debug__:raise SystemExit('Voer de controle zonder -O uit.')
    base=Path('docs/meting-3.0/duur327')
    kern=json.loads((base/('eind'+SERIES[4:])/'bron.json').read_text())['build']
    folder=base/'koopmeting'/SERIES
    if len(sys.argv)>1:
        records=[json.loads(line) for line in Path(sys.argv[1]).read_text().splitlines()]
        print(schrijf(records,kern,False))
    else:
        source=json.load(gzip.open(folder/'jaargangen.json.gz'))
        assert source['engine']==kern
        (folder/'README.md').write_text(schrijf(source['result'],kern,True))
