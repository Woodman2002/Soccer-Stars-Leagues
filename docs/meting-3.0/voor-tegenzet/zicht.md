# Aanvallen en verdedigen bij gelijk niveau

05-28. Per niveau zijn 64 duels gespeeld, opgeteld over beide ploegen. In elke startwereld zijn de spelers en trainers gekopieerd. Kracht, massa, precisie en uithoudingsvermogen van de spelers zijn per proef gelijkgezet. Beide aftrappen en beide oriëntaties zijn gebruikt. Dezelfde elf posities zijn vóór elk van de eerste zetten vergeleken. Alle tellingen zijn diagnoses achteraf. De trainers krijgen de uitkomsten van de controle niet te zien.

| Niveau | Zetten | Aftrappen | Pogingen | Vrije lijn | Daaruit raak | Na balverlies | Daaruit raak | Blokkade gemist¹ | Goals | Per 100 zetten | Zacht² | Hard³ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 45–45 | 2829 | 295 | 478 | 126 | 66 | 0 uit 1 | 0 | 126 uit 131 | 151 | 5,34 | 417 | 1326 |
| 60–60 | 2577 | 405 | 670 | 206 | 113 | 1 uit 2 | 0 | 209 uit 212 | 260 | 10,09 | 224 | 1257 |
| 75–75 | 2423 | 556 | 805 | 229 | 156 | 4 uit 6 | 1 | 232 uit 235 | 385 | 15,89 | 249 | 1150 |
| 90–90 | 2364 | 704 | 957 | 253 | 192 | 5 uit 9 | 4 | 259 uit 259 | 539 | 22,80 | 498 | 1022 |

Een vrije lijn vereist een werkelijk uitvoerbare, scorende poging op een kopie van het bord. De proef zoekt de centrale lijn en vier andere richtpunten, toetst de doorgang voor schijf en bal en gebruikt de werkelijke richtstap. Dat telt een situatie hooguit één keer, ook als meerdere richtingen open zijn. ‘Daaruit raak’ is een treffer op die beurt, ongeacht de gekozen route. De kolom na balverlies telt direct opeenvolgende pogingen na het onbeschermd terugspelen tot in het eigen derde volgens de officiële definitie van het spel. Een reguliere beurtwisseling is op zichzelf geen balverlies.

¹ Gevallen waar de tegenstander direct zo’n vrije lijn kreeg terwijl de trainer een alternatief had overwogen dat die lijn wegnam. Daarvoor is een tweede afwikkeling gedaan met dezelfde uitvoeringsafwijking. Als het alternatief een doelpunt of einde van de helft opleverde, telt dat niet als blokkade. De noemer is het aantal keren dat een vrije lijn werd weggegeven. De meting omvat alleen de werkelijk overwogen slotkeuzes. Een alternatief kan andere nadelen hebben.

² Gekozen inzet onder 50%. ³ Werkelijke inzet vanaf 90%. Het verschil tussen voornemen en uitvoering blijft bestaan.

Startwaarden 23901–23916, rondeworker `61dcb3302d77487f1e97fe138dcae2228ea26b344b904dfe1c08e8e382d9759c`. Draai `node tools/niveaureeks.mjs 23901 16 dekking` en bewaar de uitvoer. Draai daarna `python3 tools/dekking49.py docs/meting-3.0/dekking.jsonl`.

## Wat was vóór de beurt te zien?

Dezelfde duels zijn opnieuw afgewerkt met een extra proef op een kopie na elke daadwerkelijk weggegeven vrije schotlijn. De tweede afwikkeling gebruikt de voorgenomen richting en kracht van de gekozen zet, inclusief de richtstap van die speler. De enige verandering is het weglaten van de uitvoeringsvariatie. Alle oorspronkelijke borden, acties, meettellingen en scores bleven gelijk.

| Niveau | Vrij weggegeven | Ook vrij bij voorgenomen zet | Alleen vrij na uitvoeringsverschil | Voorgenomen zet scoort zelf | Antwoord onderzocht bij al vrije lijn | Daarvan scorend antwoord gevonden |
|---|---:|---:|---:|---:|---:|---:|
| 45–45 | 131 | 52 | 79 | 1 | 49 | 4 |
| 60–60 | 212 | 64 | 148 | 5 | 55 | 4 |
| 75–75 | 235 | 68 | 167 | 17 | 50 | 4 |
| 90–90 | 259 | 66 | 193 | 44 | 34 | 8 |

Van 45–45 naar 90–90 verandert het aantal weggegeven vrije lijnen van 131 naar 259. Binnen de groep die pas na het uitvoeringsverschil vrij is, verandert dit van 79 naar 193 (+114 op een totaalverschil van +128). De voorgenomen zet zelf zou bij 45–45 in 1 van de gecontroleerde situaties een doelpunt opleveren, bij 90–90 in 44. Bij 90–90 is bij 34 van de 66 al vrije lijnen een antwoord onderzocht. Een beurt die tegen het rust- of eindsignaal eindigt kan de volgende reactie uitsluiten. De controle achteraf zoekt vijf scorende richtingen. Een gevonden antwoord bij het plannen kan ook een andere route nemen.

Een vermijdbare lijn is geen bewijs dat een alternatief de hele wedstrijd beter zou maken. De meting omvat alleen de vijf bemonsterde richtingen en het onderzochte speltempo. Er is geen extra straf of opgelegde score toegepast. Reproduceren door de nieuwe uitvoer op te slaan als zicht.jsonl naast dekking.jsonl en dit script met zicht.jsonl uit te voeren.
