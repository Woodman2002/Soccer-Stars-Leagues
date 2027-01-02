# Aanvallen en verdedigen bij gelijk niveau

05-28. Per niveau zijn 64 duels gespeeld, opgeteld over beide ploegen. In elke startwereld zijn de spelers en trainers gekopieerd. Kracht, massa, precisie en uithoudingsvermogen van de spelers zijn per proef gelijkgezet. Beide aftrappen en beide oriëntaties zijn gebruikt. Dezelfde elf posities zijn vóór elk van de eerste zetten vergeleken. Alle tellingen zijn diagnoses achteraf. De trainers krijgen de uitkomsten van de controle niet te zien.

| Niveau | Zetten | Aftrappen | Pogingen | Vrije lijn | Daaruit raak | Na balverlies | Daaruit raak | Blokkade gemist¹ | Goals | Per 100 zetten | Zacht² | Hard³ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 45–45 | 2830 | 298 | 479 | 128 | 66 | 0 uit 1 | 0 | 129 uit 134 | 153 | 5,41 | 416 | 1323 |
| 60–60 | 2577 | 413 | 670 | 205 | 116 | 1 uit 3 | 0 | 208 uit 211 | 267 | 10,36 | 220 | 1251 |
| 75–75 | 2419 | 554 | 807 | 230 | 157 | 3 uit 5 | 1 | 233 uit 236 | 384 | 15,87 | 242 | 1153 |
| 90–90 | 2362 | 701 | 958 | 249 | 190 | 4 uit 8 | 3 | 255 uit 255 | 540 | 22,86 | 496 | 1020 |

Een vrije lijn vereist een werkelijk uitvoerbare, scorende poging op een kopie van het bord. De proef zoekt de centrale lijn en vier andere richtpunten, toetst de doorgang voor schijf en bal en gebruikt de werkelijke richtstap. Dat telt een situatie hooguit één keer, ook als meerdere richtingen open zijn. ‘Daaruit raak’ is een treffer op die beurt, ongeacht de gekozen route. De kolom na balverlies telt direct opeenvolgende pogingen na het onbeschermd terugspelen tot in het eigen derde volgens de officiële definitie van het spel. Een reguliere beurtwisseling is op zichzelf geen balverlies.

¹ Gevallen waar de tegenstander direct zo’n vrije lijn kreeg terwijl de trainer een alternatief had overwogen dat die lijn wegnam. Daarvoor is een tweede afwikkeling gedaan met dezelfde uitvoeringsafwijking. Als het alternatief een doelpunt of einde van de helft opleverde, telt dat niet als blokkade. De noemer is het aantal keren dat een vrije lijn werd weggegeven. De meting omvat alleen de werkelijk overwogen slotkeuzes. Een alternatief kan andere nadelen hebben.

² Gekozen inzet onder 50%. ³ Werkelijke inzet vanaf 90%. Het verschil tussen voornemen en uitvoering blijft bestaan.

Startwaarden 23901–23916, rondeworker `9f1c13a1e6077636f4cc4280899e8bb8cceef94e11d8c72eefa02475a6773f42`. Draai `node tools/niveaureeks.mjs 23901 16 dekking` en bewaar de uitvoer. Draai daarna `python3 tools/dekking49.py docs/meting-3.0/dekking.jsonl`.

## Wat was vóór de beurt te zien?

Dezelfde duels zijn opnieuw afgewerkt met een extra proef op een kopie na elke daadwerkelijk weggegeven vrije schotlijn. De tweede afwikkeling gebruikt de voorgenomen richting en kracht van de gekozen zet, inclusief de richtstap van die speler. De enige verandering is het weglaten van de uitvoeringsvariatie. Alle oorspronkelijke borden, acties, meettellingen en scores bleven gelijk.

| Niveau | Vrij weggegeven | Ook vrij bij voorgenomen zet | Alleen vrij na uitvoeringsverschil | Voorgenomen zet scoort zelf | Antwoord onderzocht bij al vrije lijn | Daarvan scorend antwoord gevonden |
|---|---:|---:|---:|---:|---:|---:|
| 45–45 | 134 | 57 | 77 | 1 | 55 | 4 |
| 60–60 | 211 | 65 | 146 | 5 | 56 | 5 |
| 75–75 | 236 | 70 | 166 | 17 | 51 | 4 |
| 90–90 | 255 | 66 | 189 | 43 | 35 | 8 |

Van 45–45 naar 90–90 verandert het aantal weggegeven vrije lijnen van 134 naar 255. Binnen de groep die pas na het uitvoeringsverschil vrij is, verandert dit van 77 naar 189 (+112 op een totaalverschil van +121). De voorgenomen zet zelf zou bij 45–45 in 1 van de gecontroleerde situaties een doelpunt opleveren, bij 90–90 in 43. Bij 90–90 is bij 35 van de 66 al vrije lijnen een antwoord onderzocht. Een beurt die tegen het rust- of eindsignaal eindigt kan de volgende reactie uitsluiten. De controle achteraf zoekt vijf scorende richtingen. Een gevonden antwoord bij het plannen kan ook een andere route nemen.

Een vermijdbare lijn is geen bewijs dat een alternatief de hele wedstrijd beter zou maken. De meting omvat alleen de vijf bemonsterde richtingen en het onderzochte speltempo. Er is geen extra straf of opgelegde score toegepast. Reproduceren door de nieuwe uitvoer op te slaan als zicht.jsonl naast dekking.jsonl en dit script met zicht.jsonl uit te voeren.
