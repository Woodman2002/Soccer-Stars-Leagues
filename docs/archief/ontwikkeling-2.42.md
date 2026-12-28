# Startselecties en spelersontwikkeling in 2.42

## Wat de club en speler merken

Een nieuwe carrière begint met dezelfde vijf basisspelers en hun oorspronkelijke vier eigenschappen. Het bestuur, de opleiding en de beschikbare middelen spelen nu al bij de invulling van de bank en de contractduur een rol. Ervaren reserves, jonge basiskrachten en bijna gelijkwaardige vervangers kunnen naast elkaar voorkomen. Het spel genereert bestaande carrières bij het laden nooit opnieuw.

De aantrekkingskracht van een jeugdopleiding beïnvloedt hoeveel jongeren zich melden. Hun vaardigheden hangen samen met de opleidingsomstandigheden en met variatie binnen en tussen lichtingen. Een nieuwe topspeler of huurling in de profselectie verandert de vaardigheden van een lichting niet rechtstreeks. Dezelfde berekening geldt in elk land.

Iedere speler heeft een eigen aanleg voor schotkracht, precisie, massa en conditie. Iemand kan op veel onderdelen snel leren of vooral op één onderdeel. Het scoutsoordeel kan de werkelijke ontwikkeling missen. Het legt geen eindniveau vast.

- Elke afgeronde kalenderdag telt de toegang tot training en begeleiding bij de feitelijke club mee, ook tijdens huur. De speler bewaart totalen over de hele periode. Blessuredagen, ontbrekende trainingsruimte en afwezigheid door interlandverplichtingen beperken de beschikbare clubtraining. Bij een oudere save zonder zulke waarnemingen reconstrueert het spel de ontbrekende periode uit de bewaarde absentie en begeleiding.
- Gewone training kan ook zonder speelminuten resultaat opleveren. Extra training verwerkt het spel meteen. Deze vervangt een deel van de gebruikelijke oefening van dezelfde vaardigheid. De resterende leerruimte volgt per eigenschap uit de huidige beheersing en de grens van 99. Bij bijvoorbeeld 0,15 punt leerkans geeft de afronding gemiddeld 0,15 punt.
- Competitieve minuten bij alle clubs en bij het nationale team bieden één kans om geoefende vaardigheden toe te passen. De tegenstand volgt uit de gespeelde minuten en eigenschappen van de daadwerkelijke tegenstanders. Dezelfde uitdaging levert na veel carrièreminuten minder nieuwe ervaring op. Hogere, passende eisen kunnen een ervaren speler opnieuw uitdagen. Schoten, divisielabel en tijdelijke vorm bepalen de leerkans niet.
- Een tijdelijke ritmedaling kan herstellen. Slijtage hangt samen met leeftijd, cumulatieve belasting en persoonlijke belastbaarheid. Ook langdurige inactiviteit of ernstig letsel kan gevolgen hebben. Een gemiste trainingsdag brengt op zichzelf geen tweede blijvende aftrek mee.

## Ervaring vóór de start

Bij een nieuwe carrière krijgen ook de vrije profs een schatting van hun eerdere speelervaring. Het spel gebruikt de lengte van een gewone competitie, de leeftijd en per speler een mogelijke doorbraakleeftijd en inzet. Bij contractspelers telt de huidige rol mee als aanwijzing. De schatting blijft bij de speler en beïnvloedt uitsluitend hoeveel hij nog leert van vergelijkbare wedstrijdminuten. Wedstrijdstatistieken, slijtage en loopbaanhistorie gebruiken de werkelijk gespeelde minuten. Bestaande carrières krijgen bij laden geen schatting erbij. Nieuwe jeugdspelers bouwen hun ervaring zelf op.

In de afzonderlijke controle met startwaarde 23901 kregen dezelfde 1.487 contractspelers van minstens 25 jaar bij hun eerste beoordeling nul of 900 minuten. Zonder minuten bleef iedere eigenschap gelijk aan de uitkomst van de eerdere berekening. De extra opbrengst van de 900 minuten ging gemiddeld per eigenschap van +0,171 naar +0,049. Deze proef meet één beoordeling. De eerdere meerjarige metingen bevatten deze wijziging nog niet.

## Afzonderlijke controles

`tools/development-probe.mjs` gebruikt de gebouwde carrièreworker en een werkloze trainer met startwaarde 23901. De vergelijking omvat 272 clubs en 2.448 contractspelers. Het aantal bankpatronen telt de verschillende reeksen van vier afwijkingen ten opzichte van de clubrating.

| Maatstaf bij opening | 2.41 | 2.42 |
| --- | ---: | ---: |
| Contractspelers van hoogstens twintig jaar | 590 | 338 |
| Negende spelers van hoogstens twintig jaar | 272 | 64 |
| Verschillende bankpatronen | 2 | 220 |
| Gemiddelde beste vijf | 66,031 | 66,031 |
| Gemiddelde reserves | 59,036 | 59,308 |

In een kopie kregen alle profspelers met een contract 99 voor iedere eigenschap, terwijl opleiding en reputatie gelijk bleven. De gemiddelde waarde van dezelfde 548 jongeren veranderde in 2.41 van 53,128 naar 63,772. In 2.42 kwam de uitkomst beide keren op 53,319. De regressietest vergelijkt bovendien alle afzonderlijke eigenschappen per ID bij gewijzigde landsterktes en een uitleen.

Bij de volgende controle kregen dezelfde 2.448 spelers-ID’s de leeftijd 21 en telkens vier gelijke eigenschappen. De tabel toont de **extra** gemiddelde verandering per eigenschap bij 450 in plaats van nul nieuwe minuten. Training en leeftijd bleven binnen elke vergelijking gelijk. Dit is een geïsoleerde gevoeligheidsmeting met de gebruikelijke terugval op clubbegeleiding als daggegevens ontbreken. De 13.500 eerdere minuten zijn een proefwaarde om herhaling zichtbaar te maken.

| Niveau | Eerdere minuten | 2.41 | 2.42 |
| --- | ---: | ---: | ---: |
| 60 | 0 | +0,305 | +0,274 |
| 60 | 13.500 | +0,379 | +0,033 |
| 85 | 0 | +0,178 | +0,177 |
| 85 | 13.500 | +0,212 | +0,021 |
| 93 | 0 | +0,112 | +0,119 |
| 93 | 13.500 | +0,127 | +0,014 |

## Instroom en ontwikkeling afzonderlijk bekeken

Met startwaarden 23902 tot en met 23906 zijn 2.758 jeugdspelers per variant doorgerekend. Voor elke speler zijn tien jaarlijkse beoordelingen uitgevoerd met telkens 900 minuten bij de oorspronkelijke club en met één jaar veroudering per stap. De bron van de lichtingen levert ook de clubcontext. Het wisselen van de ontwikkelfunctie houdt die context gelijk. Deze proef bevat geen transfermarkt, wedstrijdverloop, dagelijkse trainingen of uitval door beëindigde loopbanen. De volledige seizoensproeven moeten uitwijzen wie deze kansen daadwerkelijk krijgt.

| Lichtingen en context | Ontwikkeling | Gem. verandering | Start 90+ | Ooit 90+ | Einde 90+ | Ooit 93+ | Ooit 95+ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2.41 | 2.41 | +6,51 | 0 | 1 | 0 | 0 | 0 |
| 2.41 | 2.42 | +4,94 | 0 | 2 | 2 | 0 | 0 |
| 2.42 | 2.41 | +6,46 | 3 | 8 | 7 | 1 | 0 |
| 2.42 | 2.42 | +4,90 | 3 | 12 | 12 | 1 | 0 |

Zowel instroom als latere ontwikkeling maken in deze proef verschil. Bij de combinatie van beide wijzigingen begonnen drie spelers al op 90 of hoger. Negen anderen passeerden die grens later. Onder meer een speler van 79 bereikte 92 en een van 77 bereikte 90. De lichting bij 23906 bleef volledig onder 90. De proef onderbouwt de mogelijkheid om later de grens te passeren. Met deze looptijd en aantallen blijft onzeker hoeveel complete carrières uiteindelijk de hoogste niveaus bereiken.

## Herhalen en controleren

Gebruik voor `SSL_SITE` en `SSL_REFERENCE` elk een map met de gebouwde worker van de betreffende versie. Onderstaande paden zijn voorbeelden.

```sh
SSL_SITE=../ref241/dist/site SSL_REFERENCE=dist/site node tools/development-probe.mjs
SSL_SITE=dist/site SSL_REFERENCE=../ref241/dist/site node tools/development-probe.mjs
node --test tests/development.test.mjs tests/generation-audit.test.mjs
node tools/generation-audit.mjs --out dist/meting dist/sim-23901-20
```

De laatste opdracht leest de bestanden van `tools/simulate.mjs --audit --decisions`. Per startwaarde en build verschijnt een JSON-overzicht en een gecomprimeerd bestand met details. De carrière en haar toevalsreeks blijven onaangeroerd.

- De profpopulatie omvat contractspelers en clublozen. Jaaropeningen tonen de beste 10, 50 en 100 en de aantallen vanaf 70, 80, 85, 90, 93 en 95. De verandering sluit per ID door nieuwe instroom en opwaartse passages bij te tellen en uitstroom en neerwaartse passages af te trekken. Een clubwissel op zich verandert de telling niet. De tussenstanden geven ook de beschikbare metingen bij de deadline, na de markt en vóór de jaarafrekening.
- De waargenomen piek gebruikt jaaropeningen. De leeftijd geldt bij de eerste hoogste meting en de duur is de langste aaneengesloten reeks gelijke hoogste metingen. Bij de laatste opening kan een loopbaan nog doorlopen. Tussen twee metingen kan een hogere waarde zijn bereikt.
- Elke jeugdlichting blijft in de telling na één, drie, vijf en tien volledige jaren zodra die waarnemingen bestaan. Het rapport bevat ook niet-doorbrekers en onderscheidt spelers bij een club, clublozen, opleiding, pensioen, ander werk en onduidelijke bestemmingen. `firstPool` is de eerste waarneming onder de profs inclusief clublozen. `firstPro` is de eerste waargenomen clubregistratie. Bij ontbrekende gebeurtenisregels geldt het eerst beschikbare meetmoment. De mutaties in `moves` bewaren de bij de club waargenomen aankomst- en vertrekwaarden. Bij meerdere handelingen tussen twee groepsmetingen kan de exacte volgorde ontbreken.
