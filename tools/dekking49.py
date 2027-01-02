"""Toets en groepeer per gelijke spelerssterkte. Alleen duels met dezelfde beginposities."""
import sys,json
from collections import Counter
from pathlib import Path
from niveauverslag import read,line
source=Path(sys.argv[1])
head,sets,times=read(source)
assert head['mode']=='dekking' and head['amount']==16
assert len(sets)==4
seen={}
for v in list(map(json.loads,source.read_text().splitlines()))[1:]:
    assert v['control']==seen.setdefault(v['seed'],v['control'])
out=['# Aanvallen en verdedigen bij gelijk niveau','',
     '05-28. Per niveau zijn 64 duels gespeeld, opgeteld over beide ploegen. In elke startwereld zijn de spelers en trainers gekopieerd. Kracht, massa, precisie en uithoudingsvermogen van de spelers zijn per proef gelijkgezet. Beide aftrappen en beide oriëntaties zijn gebruikt. Dezelfde elf posities zijn vóór elk van de eerste zetten vergeleken. Alle tellingen zijn diagnoses achteraf. De trainers krijgen de uitkomsten van de controle niet te zien.','',
     line(['Niveau','Zetten','Aftrappen','Pogingen','Vrije lijn','Daaruit raak','Na balverlies','Daaruit raak','Blokkade gemist¹','Goals','Per 100 zetten','Zacht²','Hard³']),line(['---']+['---:']*12)]
for key,d in sets.items():
    c=Counter()
    for seed,rows in d.items():
        for m in rows:
            field=(seed,m['side'],m['first'])
            assert seen.setdefault(field,m['board49'])==m['board49']
            for row in m['rows']:
                c.update(row)
    turns=c['shots']+c['waste']
    assert c['used']<=c['free']<=c['field']<=c['shots']
    assert c['alternative']<=c['allow']
    assert c['lossGoal']<=c['afterLoss']<=c['loss']
    goals=c['goal']+c['own']
    out.append(line([key,turns,c['shots']-c['field'],c['attack'],c['free'],c['used'],f"{c['afterLoss']} uit {c['loss']}",c['lossGoal'],f"{c['alternative']} uit {c['allow']}",goals,f'{100*goals/turns:.2f}'.replace('.',','),c['soft'],c['full']]))
out+=['','Een vrije lijn vereist een werkelijk uitvoerbare, scorende poging op een kopie van het bord. De proef zoekt de centrale lijn en vier andere richtpunten, toetst de doorgang voor schijf en bal en gebruikt de werkelijke richtstap. Dat telt een situatie hooguit één keer, ook als meerdere richtingen open zijn. ‘Daaruit raak’ is een treffer op die beurt, ongeacht de gekozen route. De kolom na balverlies telt direct opeenvolgende pogingen na het onbeschermd terugspelen tot in het eigen derde volgens de officiële definitie van het spel. Een reguliere beurtwisseling is op zichzelf geen balverlies.','',
    '¹ Gevallen waar de tegenstander direct zo’n vrije lijn kreeg terwijl de trainer een alternatief had overwogen dat die lijn wegnam. Daarvoor is een tweede afwikkeling gedaan met dezelfde uitvoeringsafwijking. Als het alternatief een doelpunt of einde van de helft opleverde, telt dat niet als blokkade. De noemer is het aantal keren dat een vrije lijn werd weggegeven. De meting omvat alleen de werkelijk overwogen slotkeuzes. Een alternatief kan andere nadelen hebben.','',
    '² Gekozen inzet onder 50%. ³ Werkelijke inzet vanaf 90%. Het verschil tussen voornemen en uitvoering blijft bestaan.','',
    f"Startwaarden {head['first']}–{head['first']+head['amount']-1}, rondeworker `{head['game']}`. Draai `node tools/niveaureeks.mjs 23901 16 dekking` en bewaar de uitvoer. Draai daarna `python3 tools/dekking49.py docs/meting-3.0/dekking.jsonl`."]
if any('intentOpen' in r for d in sets.values() for rows in d.values() for m in rows for r in m['rows']):
    reference=source.with_name('dekking.jsonl')
    if reference!=source:
        h,base,_=read(reference)
        assert head==h
        for key,d in sets.items():
            for seed,rows in d.items():
                for m,prior in zip(rows,base[key][seed]):
                    assert all(v==m[k] for k,v in prior.items() if k!='rows')
                    for row,old in zip(m['rows'],prior['rows']):
                        assert all(row[k]==v for k,v in old.items())
    out+=['','## Wat was vóór de beurt te zien?','',
          'Dezelfde duels zijn opnieuw afgewerkt met een extra proef op een kopie na elke daadwerkelijk weggegeven vrije schotlijn. De tweede afwikkeling gebruikt de voorgenomen richting en kracht van de gekozen zet, inclusief de richtstap van die speler. De enige verandering is het weglaten van de uitvoeringsvariatie. Alle oorspronkelijke borden, acties, meettellingen en scores bleven gelijk.','',
          '| Niveau | Vrij weggegeven | Ook vrij bij voorgenomen zet | Alleen vrij na uitvoeringsverschil | Voorgenomen zet scoort zelf | Antwoord onderzocht bij al vrije lijn | Daarvan scorend antwoord gevonden |',
          '|---|---:|---:|---:|---:|---:|---:|']
    levels={}
    for key,d in sets.items():
        c=Counter()
        for rows in d.values():
            for m in rows:
                for r in m['rows']:c.update(r)
        levels[key]=c
        assert c['notListed']==0 and c['pointed']<=c['looked']<=c['intentOpen']<=c['allow']
        assert c['intentGoal']<=c['allow']-c['intentOpen']
        out.append(line([key,c['allow'],c['intentOpen'],c['allow']-c['intentOpen'],c['intentGoal'],c['looked'],c['pointed']]))
    low,high=head["cases"][0][0],head["cases"][-1][0]
    start,end=levels[low],levels[high]
    gaps=[v['allow']-v['intentOpen'] for v in (start,end)]
    out+=['',f"Van {low} naar {high} verandert het aantal weggegeven vrije lijnen van {start['allow']} naar {end['allow']}. "
          f"Binnen de groep die pas na het uitvoeringsverschil vrij is, verandert dit van {gaps[0]} naar {gaps[1]} "
          f"({gaps[1]-gaps[0]:+d} op een totaalverschil van {end['allow']-start['allow']:+d}). "
          f"De voorgenomen zet zelf zou bij {low} in {start['intentGoal']} van de gecontroleerde situaties een doelpunt opleveren, "
          f"bij {high} in {end['intentGoal']}. Bij {high} is bij {end['looked']} van de {end['intentOpen']} al vrije lijnen een antwoord onderzocht. "
          "Een beurt die tegen het rust- of eindsignaal eindigt kan de volgende reactie uitsluiten. De controle achteraf zoekt vijf scorende richtingen. "
          "Een gevonden antwoord bij het plannen kan ook een andere route nemen.",'',
          'Een vermijdbare lijn is geen bewijs dat een alternatief de hele wedstrijd beter zou maken. De meting omvat alleen de vijf bemonsterde richtingen en het onderzochte speltempo. Er is geen extra straf of opgelegde score toegepast. Reproduceren door de nieuwe uitvoer op te slaan als zicht.jsonl naast dekking.jsonl en dit script met zicht.jsonl uit te voeren.']
source.with_suffix('.md').write_text('\n'.join(out)+'\n')
