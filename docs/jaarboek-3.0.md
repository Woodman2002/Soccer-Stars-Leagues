# Jaarboek, prijzen en statistieken in 3.0

## Zoeken en vergelijken

In Wereld → Archief opent een seizoen met doorklikbare finales, kampioenen, bekerwinnaars, degradanten en de grootste aankoopsom. De jaarrekening hoort bij het afgesloten seizoen. De clubkas en het eigen vermogen in Clubranglijst zijn actueel. De ranglijst van jaarlonen toont de laatste afgesloten loonlast per club. Alleen het eigen kantoor heeft daarnaast toegang tot de persoonlijke weeklonen van de huidige vaste spelers. De publieke talentenlijst gebruikt inschattingen voor spelers tot en met 21 jaar. De talentprijs gebruikt de afzonderlijke leeftijdsgrens van 20 jaar bij seizoensstart. Wie zonder club zit krijgt geen toegang tot de scoutingkennis van de club die het spel voor de kalender aanhoudt.

In Historie → Seizoenen kiest de speler de club of het land, het jaar en eventueel de tegenstander. De sportieve reputatie gebruikt in alle jaren de schaal 0–100. Als een meting ontbreekt blijft de staaf weg en staat er een streepje. De selectie bij de jaarafsluiting staat er alleen voor zover die oorspronkelijk is opgeslagen. Een uitslag, een teamrapport en een film zijn drie afzonderlijke bronnen. Wisselingen van trainer of investeringen vallen soms samen met een betere klassering. Deze schermen doen geen uitspraak over de oorzaak.

De prijzentabel gebruikt bij nieuwe nominaties dezelfde meetperiode, prestatiemaatstaf, minimaal 45 speelminuten en ten minste één beoordeling als de bestaande verkiezing. De wereldprijs omvat officiële clubduels en interlands. Competities tellen uitsluitend hun eigen wedstrijden. De wereldvijf combineert verschillende spelers en biedt ruimte aan verdedigende en aanvallende bijdragen. De trainersprijs weegt prestaties, tegenstand en echte titels. Historische nominaties en prijzen zijn niet opnieuw uitgereikt. De opslag van gedeelde records legt per houder de eerste gekoppelde club en het jaar vast. De aparte spelersrecords kunnen ook gedeelde prestaties uit oudere loopbaantotalen afleiden.

## Reproduceerbare controles

Na de bouw zijn de volgende proeven uitgevoerd in een bronkopie van 3.0. De browserproeven gebruiken de uitgepakte Pages-ZIP via een lokale server en herladen vanuit de serviceworker.

- `node --test --test-concurrency=1 tests/{prijzen33,beoordelingsgrens33,archiefgrens33,minutes,coach-record,coach-dismissal,coach-retirement}.test.mjs` gaf 39 geslaagde controles. Daarbij zijn onder meer gelijke namen, gedeelde en verbeterde records, pensioen, ontslag, interimwerk en een overstap onderzocht. Een speler met 82 scoorde beter in de beoordeling dan een speler met 97. De kampioen bleef in een andere proef gelijk terwijl een hogere prestatie tegen sterke tegenstand de individuele trainersprijs liet wisselen. De coach kreeg geen extra prijs.
- `tests/beoordelingsgrens33.test.mjs` liep ook op de uitgepakte 2.47-worker met de oorspronkelijke modulevolgorde. Per versie waren er vijf kloklengtes, reguliere tijd en verlenging, één tick onder, op en boven 30 minuten, rechtstreeks en na JSON-hervatting. Alle 60 combinaties per versie kwamen tevens overeen met het compacte verslag. Alleen onder de grens ontbrak een cijfer.
- `python3 tests/jaargrenzen33.py` controleerde op 360 × 768 een afgebakende proefwereld, inclusief herladen. Een oude, inmiddels hernoemde club behield haar beoordeling 62/100, één gehaald en één gemist doel. Eén landstitel stond op beide erelijsten. Beide recordhouders openden hun eigen loopbaan. Drie gespeelde duels leverden twee clean sheets, twee gelijke spelen (66,7%) en één werkelijke 0–0 op. Oefenspel en dubbel verstek telden niet mee. Bij de actuele speler stonden 30 van 90 minuten, 33% en cijfer 6. Bij de oudere speler bleven 90 minuten bewaard zonder een verzonnen aantal beschikbare minuten of een verzonnen aandeel. De proef gebruikt expliciet ingevoerde uitslagen en controlewaarden naast de echte verwerking van de spelklok.
- `python3 tests/jaarboek33.py <export.json.gz>` controleerde twee volledige, eerder gesimuleerde jaren. Arsenal – Lille (8–2) stond in het jaarboek en bij Europese winnaars. Het Nederlandse kampioenschap en de bekerfinale (3–6) gingen in seizoen 2 naar Ajax. Nominatie Milan van der Heijden en winnaar George Thompson openden de juiste persoon. De twee landen, twee jaren en vier filters gaven 16 zoekcombinaties, gecontroleerd tegen het transferregister. Ook buitenlandse werkgevers tellen mee voor het ontvangende land. Een werkloze gebruiker kreeg schattingen en geen filter voor eigen salarissen. De grafiek werkte met tikken, klikken en Enter. De onderlinge wedstrijden en de historische trainer klopten.
- `node tests/jaarcijfers33.mjs <export.json.gz>` kan ook lokaal vertrouwde V8-checkpoints lezen. Op een oude export uit 2.48 zijn 2.252 duels, 256 divisiepuntentotalen, 8 kampioenen, 8 finales, 122 speler- en talentprijzen en 259 betaalde aankopen gecontroleerd. De eerste drie jaren van de duurproef 23901 gaven 6.836 duels, 768 divisiepuntentotalen, 24 landskampioenen, 30 finales en 378 gekoppelde winnaars. In deze oude simulatie voldeden 3 van 564 nominale plaatsen niet aan de bewijseis. De uitslagen en toegekende prijzen bleven staan. In de eerste drie jaren waren geen strafpunten. Het afzonderlijke proefarchief bevat 35 verdiende punten, 2 strafpunten, een totaal van 33 en een gestopte club. In de duurproef won Arsenal drie Engelse titels op rij. Union SG werd na twee Belgische titels zevende. Dit zijn observaties uit de gespeelde reeks.
- Zie ook `opslag-bewijs-3.0.md` en de controles `historie49.py`, `meerjarig49.py` en `archieftransport38.mjs`. De laatste controle behield op de eerste dag van seizoen vier na normale verwerking en bij terugval zonder worker de volledige wereld, inclusief 1.399 gestopte spelers. De overdracht omvatte 6.514.380 bytes minder bij serialisatie met V8.

De controlekopieën, ruwe exports en proefborden zijn geen onderdeel van een spelerscarrière.

## Vier gespeelde jaren, terug bij de opening van S5

De invoer komt uit de exacte duurproef met startwaarde 23901, 272 clubs en twintig minuten per helft. De gebruikte tussenversie van de simulatiewerker begon met `d082b05b`. De invoer is dus uit een eerdere ronde van 3.0, vóór de aanscherping van de nominaties. De bestandsimport, archieflezers en schermen zijn getest met een latere bouw van 3.0. Het origineel bleef ongewijzigd.

- `tests/jaarcijfers33.mjs` vergeleek 9.202 uitslagen, 1.024 clubstanden met vastgelegde punten, 32 kampioenen, 41 eindwedstrijden en vier jaarboeken. In totaal 1.517 betaalde aankopen, zonder huur. In dit voorbeeld waren er geen puntenstraffen. Het afzonderlijke proefgeval voor aftrek blijft nodig.
- Bij 497 speler- en talentprijzen bleven de personen gelijk. Eén oude jaarlijst schreef de club van Samuel Yeboah aan Coventry City toe terwijl de talentprijs van S4 bij Burnley was vastgelegd. Beide clubs komen in het spelersarchief van dat jaar voor. Bij oude standen leest het prijsoverzicht nu de club van de vastgelegde prijs voor exact die speler. De club in de eerder bewaarde lijst wordt niet overschreven. De controle blijft standaard strikt. Alleen voor eerdere standen staat `--oude-prijsclubs` deze afwijking toe en vermeldt die apart. Ook de drie van 744 oude nominatierijen met beperkte meetdekking zijn bewust niet opnieuw verkozen.
- `tests/jaarboek33.py` liep op een aanraakscherm van 360 × 768 in offline Chromium. Getoetst zijn onder meer de finale Napoli–Manchester United 1–0 in S2 via drie routes, Ajax als kampioen en bekerwinnaar, de overgangen van S1 en S4 in Engeland en Nederland en de actuele weergave van de oude prijs bij Burnley.
- `tests/jaargrenzen33.py` bevestigde bij Spelers en bij Prestaties dezelfde waarden, ook na herladen. Bram van Beek speelde 30 van 90 beschikbare minuten. Boaz Visser speelde 90 minuten volgens de vroegere registratie. Zijn beschikbare minuten en aandeel zijn onbekend. Beiden behielden hun gemeten cijfer.

### Twee verschillende clubreeksen

In Historie → Seizoenen volgt dezelfde club de gekozen jaargang. De cijfers hieronder komen uit die schermproef. De uitgaven staan in duizenden euro's. De spelerslijst omvat de geregistreerde deelnemers aan de competitietitel. Buiten een titeljaar zijn alleen de toenmalige doelpuntenmakers uit deze competitie gegarandeerd. Een complete afsluitende selectie wordt alleen getoond als die daadwerkelijk is bewaard.

| Club | S | Plaats | Trainer bij afsluiting | Aankopen | Getoonde spelers | Goals van deze spelers |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Arsenal | 1 | 1 | Josh Hall | 0 | 6 | 67 |
| Arsenal | 2 | 1 | Josh Hall | 0 | 7 | 72 |
| Arsenal | 3 | 1 | Josh Hall | 23.120 | 6 | 74 |
| Arsenal | 4 | 1 | Josh Hall | 32.112 | 7 | 63 |
| Union SG | 1 | 1 | Maxime Wouters | 3.206 | 7 | 59 |
| Union SG | 2 | 1 | Andrija Radovanović | 17.567 | 7 | 59 |
| Union SG | 3 | 7 | Lirim Hoxha | 14.061 | 6 doelpuntenmakers | 43 |
| Union SG | 4 | 1 | Lirim Hoxha | 2.888 | 6 | 63 |

Alle 52 spelerverwijzingen en hun doelpunten zijn op de desbetreffende jaargang gecontroleerd. De eerste speler van elk van beide clubs is in S1 en S3 geopend. De rang en ploeg wisselen naast de investeringen en de trainer. Dit bewijst geen oorzakelijk verband.

De reproduceerbare controle gebruikt de uitvoer van `python3 tests/archive.py after-4.v8 --export s5.json.gz`. Voer op diezelfde export `python3 tests/jaarboek33.py s5.json.gz`, `node tests/jaarcijfers33.mjs s5.json.gz --oude-prijsclubs` en `python3 tests/meerjarig49.py s5.json.gz` uit. Voor de opslagproef, transfer, jeugd, voorbereiding en het oudere duel zonder film zie `opslag-bewijs-3.0.md`.
