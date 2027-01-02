"""Herbereken alle uitkomsten uit de volledige meetreeks, met omgewisselde clubnamen."""
from pathlib import Path
from niveauverslag import read,result,range95,line
import sys
src=Path(sys.argv[1])
header,groups,_=read(src)
assert header.get('mode','helmond')=='helmond' and list(groups)==['Bayern–Helmond','Barcelona–Helmond','Roda–Helmond'] and header['amount']>=16 and len(groups)==3
report=['# Helmond Sport als tegenstander','',
        '05-30 en 05-31. De eerste ploeg staat steeds vooraan. Alle drie de vergelijkingen gebruiken dezelfde zestien startwerelden en de eerste beschikbare competitieploegen. Een rij telt beide aftrappen en beide veldkanten. De vier varianten binnen één wereld zijn afhankelijk. Het interval rond het gemiddelde doelsaldo is daarom per startwereld berekend, met 5.000 herhaalde steekproeven.','',
        line(['Duel','W–G–V','Goals','Saldo per duel','Interval 95%','Links','Rechts','Eigen aftrap','Andere aftrap']),line(['---']+['---:']*8)]
for name,byseed in groups.items():
    data=sum(byseed.values(),[])
    assert all(v['swapped']==v['motion'] for v in data)
    def summary(data):return '–'.join(map(str,result(data)[:3]))
    w,d,l,total=result(data)
    scores='–'.join(str(sum(m['score'][s] for m in data)) for s in (0,1))
    bystart=[result(d)[3]/4 for d in byseed.values()]
    report.append(line([name,summary(data),scores,f'{total/len(data):+.2f}'.replace('.',','),range95(bystart)]+
                       [summary([m for m in data if m[key]==s]) for key in ('side','first') for s in (0,1)]))
report+=['','Elk duel is een tweede keer volledig gespeeld met alleen de zichtbare namen omgedraaid. De schijven, keuzes inclusief uitvoeringsafwijking, klok en stand hadden in alle 192 paren hetzelfde controlegetal. Voor de eerste aftrap vanaf links is ook de volledige eindtoestand vergeleken met de gewone wedstrijdfunctie. Een aparte naamswissel verandert geen contracten, trainer, sterkte of clubidentiteit in de carrière. De proef gaat over startselecties. Een latere transfer of nieuwe coach kan de verhouding wijzigen.','',f"Startwaarden {header['first']}–{header['first']+header['amount']-1}. Rondeworker `{header['game']}`. Herhaal met `node tools/niveaureeks.mjs 23901 16 helmond` en `python3 tools/helmond.py docs/meting-3.0/helmond.jsonl`."]
src.with_suffix('.md').write_text('\n'.join(report)+'\n')
