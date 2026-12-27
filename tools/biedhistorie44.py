"""Combine the independent yearly proposal checks, keeping original proposal dates."""
from pathlib import Path
from collections import Counter
import csv, json, sys

def combine(folder,n=10):
    data=folder/'data'
    records=[]
    totals=Counter()
    source=folder/'controles'
    headers=['S','club','speler','werkgever','aanleiding']
    rows=['| Jaar | Voorcontracten ingediend | Besluiten om te wachten | Nieuw bod na wachten | Onverklaard of onvolledig |',
          '|---|---:|---:|---:|---:|']
    for kind in ['eerder','nieuw']:
        headers.extend(kind+' '+k for k in ['dag','beslisdag','weekloon','tekengeld','duur','rol','minuten','looneis'])
    for season in range(1,n+1):
        a=json.loads((source/f'herhalingen-S{season}.json').read_text())
        d=a['voorcontract']
        assert season==d['jaar']==a['S'] and a['tot']==172
        reasons=Counter(x[1] for x in d['heropeningen'])
        assert reasons==d['na_wachten']
        count=reasons['controleer deze herhaling']+reasons['minuten of vraag ontbreken']
        rows.append('| '+' | '.join(str(v) for v in [season,d['ingediend'],d['uitspraak'].get('wait',0),len(d['heropeningen']),count])+' |')
        totals.update(d['uitzonderingen'])
        for key,label,old,new in d['heropeningen']:
            cols=[season,*key,label]
            for day,due,pay,fee,years,role,known in (old,new):
                minutes,request=known or (None,None)
                cols.extend([day,due,round(pay*1000),round(fee*1000),years,role,minutes,round(request*1000) if request else None])
            assert len(cols)==len(headers)
            records.append(cols)
    with (data/'biedhistorie44.csv').open('w',encoding='utf-8-sig',newline='') as h:
        write=csv.writer(h,delimiter=';')
        write.writerow(headers)
        write.writerows(records)
    text=['## Voorcontracten na de beslissing om te wachten',
        'Een speler kan meerdere aanbiedingen afwijzen in één gesprek. Daarom kunnen meer clubs opnieuw bieden dan er beslissingen om te wachten zijn. Een voorstel dat wordt vervangen vóór het antwoord geldt niet als een afwijzing.',
        '\n'.join(rows),
        'Bij iedere volgende poging staan het eerdere bod en het nieuwe naast elkaar in biedhistorie44. De eerste kolommen identificeren bieder, speler en oorspronkelijke werkgever. Bedragen zijn in euro, de duur in seizoenen. De geschatte minuten gelden voor het seizoen waarin de speler zou aansluiten. De vraag is de destijds afgegeven loonindicatie. '
        'Een advies of vergelijking heeft geen invloed op een al getekend contract.',
        f"De afzonderlijke controle registreerde {totals['niet ingediend']} pogingen die bij indiening afvielen en {totals['niet koppelbaar']} aanbiedingen zonder eenduidige koppeling. Bij {totals['wachtgeldigheid per bieder onbekend']} regels uit een gesprek met meerdere aanbiedingen ontbrak een afzonderlijke geldigheidsbevestiging. Deze zijn buiten de vergelijking gehouden."]
    (data/'biedhistorie44.md').write_text('\n\n'.join(text)+'\n')
    print(n,len(records),dict(totals))
if __name__=='__main__':
    combine(Path(sys.argv[1]) if len(sys.argv)>1 else Path('../Onderzoek-2.44'),int(sys.argv[2]) if len(sys.argv)>2 else 10)
