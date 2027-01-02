# Wat vertelt een scoutingrapport over de echte rating?

Een interval is het oordeel van de scout. De echte rating kan ook buiten de bandbreedte liggen. De club kent wel haar eigen spelers. De spelersmarkt, de zoekfilters en de computerclubs gebruiken het oordeel van hun eigen waarnemer.

## Dezelfde speler voor en na het bezoek

Bij PSV met startgetal 23901 en een minimaal scoutingnetwerk ziet de staf Rafael Nascimento eerst als een veelzijdige speler met een rating van 63–70. Na het bezoek herkent de scout een afmaker en wordt het 66–68. Zijn werkelijke rating is 67. Bij de gewone PSV-start is al meer informatie bekend en begint het rapport op 65–69. Het hogere informatieniveau is geen kans op een geslaagde transfer.

Bij 92% informatie kregen nog 46 spelers uit de andere speelbare clubs dezelfde bandbreedte van 66–68. Daarvan hadden er 15 werkelijk rating 67, 17 hadden 66, 13 hadden 68 en één had 65. Het midden is dus mogelijk en biedt geen zekerheid.

## Drie beginwerelden en zes informatieniveaus

De meting omvat alle 7.154 spelers van de overige speelbare clubs bij PSV, verdeeld over drie aparte starts met 23901, 23903 en 123. De buitenlandse speler in het voorbeeld telt niet mee in de groepen hieronder. De proef beoordeelt iedere speler bij dezelfde zes informatieniveaus, zonder zijn spelkwaliteiten te wijzigen. Het gaat om herhaalde waarnemingen van dezelfde spelers. Geen van de aantallen bepaalt een speluitkomst.

| Informatie | Juist voorspeld, voorheen | Juist voorspeld, nu | Gemiddelde absolute fout nu | Onder het interval | Boven het interval |
|---|---:|---:|---:|---:|---:|
| 40% | 1.467 | 1.147 | 1,89 | 328 | 307 |
| 70% | 2.374 | 1.736 | 1,19 | 211 | 194 |
| 92% | 4.958 | 2.615 | 0,71 | 109 | 102 |
| 97% | 4.958 | 3.112 | 0,56 | 0 | 0 |

‘Juist voorspeld’ vergelijkt het afgeronde gemiddelde van vier waargenomen eigenschappen met de werkelijke rating. Alleen een exact midden tellen zou misleidend zijn. Bij 63–70 ligt het midden op 66,5 en geen speler heeft zo’n officiële rating. Bij 97% viel in deze drie starts niemand buiten het interval. Dat is geen garantie voor ieder rapport en betekent evenmin dat de getoonde grenzen de echte rating prijsgeven.

## Werking en tweede controle

Voorheen vielen de laatste informatieniveaus samen door afronding. Afzonderlijke meetfouten per eigenschap vielen bovendien tegen elkaar weg. Nu kan één verkeerde indruk meerdere kwaliteiten beïnvloeden. Een langer openbaar wedstrijdverleden beperkt die invloed. Een deel van het verschil tussen waarnemers blijft bestaan. Heropenen van hetzelfde dossier levert geen nieuw toevalsgetal op.

De eerste nieuwe berekening gebruikte een onafgeronde marge rond een gemiddelde van vier gehele getallen. Bij 97% informatie vielen daardoor 363 werkelijke ratings boven het interval en geen enkele eronder. De marge wordt nu op de resolutie van het gemiddelde gebracht, een kwart punt. Daarna worden de grenzen volgens dezelfde regel als de rating afgerond. De waarnemingen zelf bleven bij die correctie gelijk.

De bijlagen voor.json, tussen.json en na.json vermelden elk de SHA-256 van de gemeten spelmotor. Herhaal de actuele proef met `node tools/scoutmarges49.mjs` na de bouw. Controleer de opgeslagen tellingen met `python3 tests/scoutmarges49.py`. De spelproeven staan in tests/scoutmarge49.test.mjs en tests/scouting49.test.mjs. De offline schermproef staat in tests/scoutkaart49.py.
