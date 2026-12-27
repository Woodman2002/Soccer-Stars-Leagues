# Spelers, opleiding, ontwikkeling en interlands

De uitgangscontrole staat in `docs/44/spelers-voor.md`. De gerichte proeven gebruiken de gebouwde bundel. Na de heropening van de beoordeling slaagden 91 gerichte proeven in `controles/hercontrole-spelers-totaal.log`. De onderbouwing per punt staat in `docs/44/hercontrole-spelers.md`. Twee offline browserproeven staan in `hercontrole-verhuur.log` en `hercontrole-scout.log` (telefoonemulatie). De spelerswaarnemer in `tools/players44-audit.mjs` leest werkelijke beoordelingen en beslissingen. De uitvoer verandert de opgeslagen spelwereld niet. Het vergelijkingslog toont gelijke toestanden op geïsoleerde marktdagen 0 en 17 en na de jaarwisseling.

De metingen in de tabellen hieronder verwijzen naar bestanden in `data`. De volledige daganalyse komt uit `tools/spelers44.mjs`. De controle van mogelijke historische dossiers gebruikt `tools/spelers44-archief.mjs` met de uitgepakte 2.43. De aparte leerproef is `tools/spelers44-ontwikkeling.mjs`. De laatste twee proeven veranderen geen gespeelde carrière.

| Punt | Eindoordeel | Behouden of aangepast en waarom | Bewijs | Wat nog ontbreekt |
|---|---|---|---|---|
| P01 | [meting] | Een basisplaats bij een vroegere club bleef in het buitenland ten onrechte meetellen in het volgende seizoen. Na correctie werden drie starts gevolgd door nul en bleven de 270 eerdere minuten bewaard. De meting onderscheidt nu rang op sterkte, werkelijke basisbeurt, invalbeurt, debuut en uitstroom per leeftijdsvak. | `spelers44-leeftijd.csv`, `spelers44-uitstroom.csv`. [meting] | Van beginprofs ontbreekt de aanloop tot de eerste opening. |
| P02 | Deels verifieerbaar | `stop12` onderscheidde regulier pensioen en de extra uitstroomkans na werkloosheid. De voorheen ontbrekende buitenlandse pensioenen tellen nu mee. Het archief bewaart ook de werkgever en dag. H6 geeft 27 registraties en nu ook 27 op de teller. | [meting] Zie `spelers44-uitstroom.csv`. | De zeven oude persoonsdossiers uit 2.43 zijn niet meegeleverd. |
| P03 | [meting] | Het opleidingsdossier bewaarde eerste waarden. De waarnemer vangt nu ook aanbiedingen op die binnen dezelfde dag verdwijnen, plus de vrije route en behoud van een betaalde baan. | `spelers44-lichtingen.csv` en `spelers44-opleiding.csv` tonen elke lichting bij gelijke volgduur en de ontbrekende datums. [meting] | — |
| P04 | Deels verifieerbaar | De eigen opleiding mocht al besluiten. Een afwijzing blokkeerde ook andere werkgevers. Afwijzingen zijn nu per werkgever en pakket onthouden. Een zaakwaarnemer kan op tijd bekende clubs benaderen. | `spelers44-archief.json` bevat de historische mogelijkheden. `spelers44-beslissers.csv` geeft alle nieuwe dossiers vanaf 70. [meting] | Historische deadlines, individuele tegenbiedingen en de overige oude 70+-dossiers ontbreken. |
| P05 | Hersteld | De vaste wachttijd van zeven dagen verviel. Andere geldige looptijden zijn mogelijk. Budget, deadline en afwijzing door de speler blijven gelden. | `spelers44.test.mjs` laat Zimmermann na weigering op dag 25 en in een tweede proef op dag 171 de volgende dag kiezen uit twee andere clubs. Dag 27 sluit, nul kasgeld blokkeert. `youth-replies42` verifieert de gemiste antwoordtermijn na herladen. | — |
| P06 | [meting] | De onbegrensde individuele instroom en de eigenschappenschaal 1–99 bleven intact. H12 toont bij 320 spelers op 99 nul directe winst, 228 mogelijke dalingen op 37 jaar en 83 daarna opnieuw gestegen vaardigheden. De nieuwe analyse controleert het ongeronde niveau, de afwijking per eigenschap, normale afronding en begrenzing afzonderlijk. | `spelers44-instroom.csv` en `spelers44-grenzen.csv`. [meting] | Jaaropeningen kunnen kortere pieken missen. |
| P07 | Behouden en verdiept | Leren uit oefening, ervaring en verlies was per eigenschap gescheiden. Een nieuwe proef houdt alle vier beginwaarden en leeftijd gelijk en wisselt minuten en eerdere tegenstand. | `spelers44-ontwikkeling.json` vergelijkt 32 combinaties. Oyarzabals extra precisiewinst uit 900 minuten is 0,414 bij herhaling en 0,857 bij een late doorbraak. | De proef meet mechanismen, geen frequentie van deze loopbanen. |
| P08 | [meting] | Techniek kende tragere veroudering. H12 mat bij specialisten van 35 jaar en 900 minuten gemiddeld −0,053 precisie, −1,016 kracht en −1,013 conditie. De vergelijking gebruikt nu gelijke leeftijd en gelijke vakken voor activiteit, beginkenmerk en rating. Specialisten zijn apart geteld. | `spelers44-vergelijking.csv` vermeldt aantallen en gewichten per vak. [meting] | Verschillen in coaching en aanleg blijven mogelijk. |
| P09 | Behouden en verdiept | Dezelfde speler wordt nu gekoppeld gevolgd met gewone en extra oefening, huur, interland, blessure en jaarafrekening. Startschattingen blijven buiten officiële minuten en tactiek. | `dagen44.test.mjs` gebruikt negen spelers en 72 gekoppelde invoeren. Bij tien gemiste dagen en één interland blijven 161 van 172 oefendagen en vier van zeven extra sessies over. `leerervaring43` controleert identieke zetten. | — |
| P10 | [meting] | Eén registratie per persoon werkte al. De werkplek ontbreekt niet langer in de jaarbeoordeling van een buitenlandse prof. De nieuwe aansluiting scheidt werkgever, paspoort, opleiding, overdrachten, vrije perioden en tussenliggende huur. | `spelers44-extern.csv`, `spelers44-paspoort.csv`, `spelers44-bewegingen.csv` en `spelers44-grensverkeer.csv`. [meting] | Uit AE ontbreken de onderliggende dossiers van de eerdere stand 651. |
| P11 | [meting] | Reële inkomsten en opleiding veranderden al. Ook de herkomst van nieuwe leerlingen gebruikt nu het actuele lokale bereik. De beginsterkte blijft een startschatting. | `spelers44.test.mjs` toetst dezelfde 300 trekkingen bij bereik 0,5 en 2. `external-desks42` controleert verlenging tot op één euro. [meting] | — |
| P12 | Hersteld | Koop, inkomende huur, voorcontract en vrije route bestonden. Externe werkgevers mogen nu ook een speler uit de acht landen huren. Beide kanten kunnen het initiatief nemen. | `verhuur44.py`, `spelers44.test.mjs`, `international42`, `precontract-search42` en `external-desks42` controleren toestemming, betaling, terugkeer, vrije keuze en één registratie. [meting] | De externe competitie gebruikt geschatte activiteit. |
| P13 | [meting] | De oproep volgde de bestaande speelgerechtigden. De waarnemer koppelt nu per land de loting, de dag van plaatsing in de volgende ronde, elke kampdag, de daadwerkelijke minuten, de afvallers en de uitslag. | `spelers44-landen.csv` en `spelers44-interlands.csv`. [meting] | — |
| P14 | Deels verifieerbaar | De spelerspool en de vervanging bij uitval werkten. De schorsingsdatum ging bij de jaarwisseling niet mee. H1 controleert 60 combinaties met onder meer de oude kalender. H8 bevestigt de stand met 0 punten en −12. De nieuwe proef controleert gelijktijdige uitval door een schorsing en een blessure én uitval zonder beschikbare reserve. | `spelers44.test.mjs` geeft Nederland twee vervangers uit bestaande registraties en Nieuw-Caledonië bij vijf min één een reglementair tekort. [meting] | De oude lijsten op lotings- en oproepdagen en namen van de tegenstanders ontbreken. |
| P15 | [meting] | Schaarste, opvolging, toegang en speelbaarheid worden afzonderlijk beoordeeld. | `spelers44.md` in de meetgegevens en de vier conclusies hieronder. [meting] | Eén wereldverloop is geen verdeling van toekomstige uitkomsten. |
| 059 | Behouden | De beperkte delegatie aan een benoemde trainer vervalt bij rolwisseling. Een buitenlandse sollicitatie verleent geen nieuw mandaat. De eigenaar beslist over niet-gedelegeerde voorstellen. | `owner-authority42.test.mjs` controleert aanstelling, oude voorstellen, intrekking en rolwissel. `youth-replies42` controleert tijdige en ontbrekende antwoorden na opslag en parallel simuleren. | — |
| 064 | Behouden | Extra training levert meteen resultaat op en vervangt gewone oefentijd op hetzelfde kenmerk. Dubbel afrekenen is uitgesloten. | In `doorbraak.test.mjs` geven 512 gekoppelde trajecten gemiddeld +0,574 direct en +0,541 netto. `dagen44` toont herstel tot 100 en een gelijk resultaat bij herhaald afsluiten. | — |
| 065 | Behouden | De ervaringsrem vertraagt herhaling. Een andere uitdaging vermindert de vertrouwdheid zonder de volledige loopbaan te wissen. | Bij 25 jaar en niveau 85 geeft `doorbraak` per eigenschap +0,132 voor 450 minuten zonder eerdere ervaring, +0,058 bij herhaling en +0,084 bij nieuwe tegenstand. | — |
| 066 | Behouden | De beginschatting wordt eenmalig bepaald. Alleen eerdere vertrouwdheid gebruikt `exposure42`. Slijtage en officiële statistieken blijven afzonderlijk. | `development`, `doorbraak`, `leerervaring43` en `dagen44` toetsen gelijke leeftijd en rol, herladen, clubwissel, nul minuten en identieke wedstrijdzetten. | — |
| 067 | [meting] | De variabele eerste selectie bleef behouden. Jongeren uit latere opleidingen worden nu naar instroomdatum, eerste betaalde baan, debuut en leeftijd gevolgd. | `spelers44-leeftijd.csv` en `spelers44-opleiding.csv`. [meting] | De jongste lichtingen zijn slechts kort gevolgd. |
| 068 | Hersteld | Alle opleidingen hadden dezelfde basisverdeling. Buitenlandse nieuwe leerlingen volgen nu ook de actuele lokale omstandigheden bij `originSpec42`. Dit wijzigt geen eigenschap of bestaand paspoort. | `landen42` trekt bij gelijke bronnen en Elo 900 en 3200 identieke vaardigheden. `spelers44` varieert alleen het netwerk. | — |
| 069 | Behouden en verdiept | De eerste jeugdwaarde, eerste contractwaarde, eerste waarneming en debuutwaarde zijn afzonderlijk vastgelegd. De bovengrens blijft 99. | `spelers44-opleiding.csv`, `spelers44-instroom.csv` en de gecontroleerde route 60 naar 92 in `doorbraak`. [meting] | Vóór de start gegenereerde profs hebben geen bewezen jeugdwaarde. |
| 075 | Behouden | Tijdelijk verzuim vermindert oefentijd. Alleen een diagnose vanaf twintig dagen geeft in datzelfde jaar extra risico op vaardigheidsverlies. | `doorbraak` vergelijkt gelijke gemiste dagen met en zonder diagnose van 120 dagen. Bij 137 van 256 was er extra verlies, bij 119 niet. Acht dagen of een oudere diagnose gaven geen extra aftrek. | — |
| 081 | Behouden en verdiept | Aanleg, oefening, uitdaging, inzet en leeftijd blijven afzonderlijk. De waarnemer legt per kenmerk de stappen vóór de jaarafrekening en de uitkomst vast. | `spelers44-ontwikkeling.csv` en `spelers44-ontwikkeling.json`. [meting] | — |
| 082 | Behouden en verdiept | De vergelijking is herhaald met identieke zichtbare kenmerken en andere persoonlijke aanleg. | Marchetti en Oyarzabal, 25 jaar en rating 75, hebben voor precisie aanleg 0,024 en 0,798. Bij dezelfde eerdere doorbraak is de nettoverwachting +0,023 en +1,053. | — |
| 083 | [meting] | Opleidingsinvesteringen telden al naar werkelijke dagen. De nieuwe route maakt ook eerder contact en een ander passend contract mogelijk, zonder voorrangsrecht. | `doorbraak` vergelijkt een verbetering halverwege het jaar met de twee halve perioden. `spelers44-lichtingen.csv` toont behoud en debuut bij de opleider. [meting] | — |
| 084 | Hersteld | Na een weigering kon een andere club ten onrechte zeven dagen niets doen. `enquiry44` geeft bekende werkgevers vóór sluiting ruimte om zelf te beslissen. `route42` behoudt opleiding, vrije status en ander werk. | Zimmermann wees € 1 per week af en kreeg op dag 26 driejarige voorstellen van € 6.527 en € 5.319 per week. Hij koos c98. [meting] | Oude individuele motieven zijn slechts gedeeltelijk te reconstrueren. |
| 092 | Behouden en uitgebreid | Buitenlandse profs hielden al hun identiteit. Bij uitgaande huur blijft nu de speelregistratie in het buitenland en het rugnummer bij de eigenaar gereserveerd. | `spelers44.test.mjs` controleert toestemming, één eigenaar, één inschrijving, laden, nationale keuze, terugkeer en voortijdige afwikkeling. `landen42` toetst alle landen. | — |
| 093 | [meting] | Het externe bestand wordt aangesloten op feitelijke toegangen en uitgangen. Nieuw zijn de terugweg via verhuur en gebruik van actueel bereik voor nieuwe leerlingen. | De opgegeven 2.43-cijfers sluiten met 1.002 + 1.214 − 285 − 916 − 374 = 641. [meting] | De eerdere AE-stand 651 heeft een afzonderlijke, niet meegeleverde historie. |
| 094 | [meting] | Bestaande nationale selecties bleven aan de persoon gekoppeld. Bij de jaarwisseling schuift een schorsingsdatum nu mee en eindigt een verstreken termijn. De meting toetst nu alle wedstrijddagen naast de opening. | `landen42`, `international42` en `spelers44-interlands.csv`. [meting] | — |
| 097 | [meting] | Nieuwe carrières behouden het oorspronkelijke basisvijftal en variabele bank. Oude carrières krijgen bij herladen geen nieuwe voorgeschiedenis. | `development` controleert bij 272 clubs de eerste vijf, variatie op de bank en contracten van één tot vier jaar. `leerervaring43` sluit tactische invloed uit. [meting] | — |

## Wat de oude dossiers toelaten

De meegeleverde opdracht noemt zeven vroege pensioneringen onder 1.888 pensioneringen. Hun codes, leeftijden, datums en diagnoses ontbreken. Een naam of oorzaak hieraan toekennen zou een niet-waargenomen geschiedenis creëren. Bij de nieuwe meting staat iedere waargenomen uitgang afzonderlijk vermeld. Een leerling die vrijwillig ander werk kiest telt bij de opleidingsuitgangen, een contractloze werkzoekende blijft in de vrije groep. Een medische voorgeschiedenis alleen verklaart geen pensioen.

Voor vijf genoemde talenten kon ik de zoekruimte wel terugbrengen tot één passende instroommogelijkheid per naam. Ik doorliep met de 2.43-bundel de vaste trekkingen van de gespeelde opleidingen in de eerste elf lichtingen. De selectie gebruikt de opgegeven naam en school indien bekend, een bij de naam passende nationaliteit en het opgegeven niveau. Kandidaten die zelfs bij de hoogste opleidingswaarde buiten bereik liggen vallen af. Deze koppeling blijft voorwaardelijk. Een naambotsing, een afwijkend paspoort of een achtervoegsel bij een dubbele code is zonder het oude dossier niet uit te sluiten.

| Naam | Mogelijke instroom | Leeftijd | Niveau | School | ID |
|---|---|---|---|---|---|
| Giacomo Bianco | S3 | 18 | 93 | Lazio | pr6u1rv-2 |
| Iker Domínguez | S9 | 18 | 91 | Real Betis | p1mx35g-2 |
| Lennart Schmidt | S10 | 19 | 90 | Eintracht Frankfurt | p14yibvi-2 |
| Freddie Cooper | S8 | 17 | 99 | Arsenal | p1scagr-2 |
| Désiré Bonnet | S10 | 18 | 99 | Paris Saint-Germain | p12mazjs-3 |

De 474 gemeten trainingsdagen van Bianco vereisen minstens drie seizoenen bij 172 dagen per jaar. De 166 dagen van Domínguez passen in één seizoen. De opdracht meldt dat beiden ander werk kozen en dat Schmidt bij opening 11 nog in opleiding was. De 18-jarige Bonnet biedt een vergelijking met een leeftijdsgenoot die volgens de opdracht wel tekende. De twee waarden van 99 zijn bij de generatie bereikbaar vanaf ongeveer 0,902 en 0,963 opleidingskwaliteit op schaal 0–1. Voor Nicolò Bianchi passen meerdere kandidaten, waaronder AC Milan. Zijn opgegeven 79 naar 94 blijft een tegenvoorbeeld bij de aanname dat een kampioen al als jongere zo hoog moet beginnen. De andere vier oorspronkelijke 95-plussers aan het slot begonnen volgens de opdracht op 95, 94, 94 en 85. De identiteit per beginscore is zonder bronbestand niet controleerbaar.

Voor een afzonderlijke haalbaarheidsproef gebruikte ik de oorspronkelijke openingsselecties, met per kandidaat de laagste opleidingsinvoer die de opgegeven rating verklaart. De beoordeling is steeds een driejarig voorstel tegen het gevraagde loon. De tabel toont op dag 0 en dag 172 hoeveel werkgevers de speler kennen en hoeveel van hen positief oordelen, juridisch en financieel mogen bieden en bij deze voorwaarden een positieve reactie krijgen. Dat beschrijft de proef, geen geregistreerd bod uit de oude carrière.

| Speler | D0 bekend / haalbaar | D172 bekend / haalbaar | Opleider in deze proef |
|---|---|---|---|
| Bianco | 2 / 1 | 9 / 0 | Eerst onvoldoende dekking, later onzekerheid over de Champions League. |
| Domínguez | 8 / 1 | 13 / 0 | Eerst onvoldoende sportief perspectief, later onzekerheid over de Champions League. |
| Schmidt | 3 / 1 | 8 / 2 | De eigen opleiding kan onder deze voorwaarden meedoen. |
| Cooper | 4 / 1 | 10 / 1 | De eigen opleiding kan onder deze voorwaarden meedoen. |
| Bonnet | 1 / 0 | 12 / 1 | De gewenste financiële reserve verhindert eerst een overeenkomst. |

De dagproef bij 2.43 verklaart waarom tijd telt. De zesde speler beïnvloedt de verwachte speeltijd en de waarde van blijven. De keuze om na vertrek werk te zoeken gebruikt de lagere competities en de persoonlijke bereidheid van de jongere. Geen van beide afwegingen verplicht tot een aanbod. In 2.44 kan de zaakwaarnemer na een afwijzing of in de laatste periode contact zoeken met werkgevers die de speler al kennen. Iedere benaderde club weegt haar eigen waarneming, vacatures en ruimte voor salaris. Het contract blijft afhankelijk van toestemming en een akkoord van de speler.

## Ontwikkeling en medische gevolgen

Een gemeenschappelijk aanlegdeel en een persoonlijk deel per kenmerk bepalen de leersnelheid. De ruimtefactor is `√(1 − (huidige waarde / 99)²)`. Bij 75 bedraagt de factor 0,653 en bij 99 is hij nul. Een verlies kan later opnieuw ruimte openen. De extra sessies tellen direct en verminderen bij dat kenmerk de reguliere oefentijd. Wedstrijdervaring telt naar speeltijd, passende tegenstand en eerdere vertrouwdheid. Slijtage telt naar leeftijd en daadwerkelijk opgebouwde belasting. Eerdere geschatte startminuten vallen daarbuiten.

De proef in `spelers44-ontwikkeling.json` gebruikt 512 gelijkmatig verdeelde afrondingswaarden. De overige eigenschappen staan eveneens op 75. Beide proefpersonen zijn 25 jaar. Een vroege doorbraak betekent hier al 9.000 minuten ervaring en 900 nieuwe minuten, een late doorbraak 900 eerste minuten. De nieuwe uitdaging verschuift de vorige tegenstand met twintig punten. Een langdurige reserve heeft in beide jaren nul minuten. De gerapporteerde verwachting kan afwijken van de werkelijke gehele uitkomst.

| Precisie | Oefening | Extra door minuten | Verwacht verlies | Netto |
|---|---|---|---|---|
| Marchetti, vroege doorbraak | 0,025 | 0,018 | 0,020 | 0,023 |
| Marchetti, late doorbraak | 0,025 | 0,035 | 0,020 | 0,041 |
| Marchetti, nieuwe uitdaging | 0,025 | 0,025 | 0,020 | 0,031 |
| Marchetti, reserve | 0,025 | 0 | 0,113 | −0,088 |
| Oyarzabal, vroege doorbraak | 0,666 | 0,414 | 0,027 | 1,053 |
| Oyarzabal, late doorbraak | 0,666 | 0,857 | 0,027 | 1,496 |
| Oyarzabal, nieuwe uitdaging | 0,666 | 0,598 | 0,027 | 1,236 |
| Oyarzabal, reserve | 0,666 | 0 | 0,117 | 0,549 |

Herstel en het hervatten van training zijn aparte stappen. Rust, zorg en belasting bepalen de fitheid. Na vrijgave kan een speler nog revalideren. In het jaar van een diagnose vanaf twintig dagen kan daar blijvend verlies bij komen. De diagnose weegt bij kracht en conditie zwaarder dan bij precisie en massa. Een gemiste trainingsdag leidt op zichzelf niet tot een tweede vaste aftrek. De controles met dezelfde speler bestrijken alle 172 observatiedagen, één uitgeleende periode en één interland. Alaoui won bij zeven extra sessies drie punten precisie. Na verzuim en interland bleven vier sessies en twee punten over. Voor een ploeggenoot leverden zeven sessies nul op. Beiden herstelden tot 100.

## Verwachting van de scout

Het eerdere scherm presenteerde de mogelijke piek als toekomstige rating. De nieuwe weergave onderscheidt deze schattingen. De scout schat de rating en vier vaardigheden over een jaar, inclusief mogelijke afname, onzekerheidsmarge en toelichting. De marges zijn geen gekalibreerde kansen. De schatting gebruikt leeftijd, geschat of bekend niveau, activiteit, zichtbaar ernstig letsel en waar beschikbaar eigen jaarmetingen. De uitkomst wordt nergens gebruikt om groei toe te kennen.

Dezelfde waarnemer kon voorheen een vertrouwen van 64 of 95 tonen naargelang de rol waarin de club werd bekeken. H2 controleert de correctie van die fout tot in de inschattingen voor de transfermarkt. H3 legt op 2.448 afzonderlijke jaarbeoordelingen bij de opening 96 dalende, 1.614 stabiele en 738 stijgende prognoses naast 292 dalende, 1.574 stabiele en 582 stijgende beoordelingen. De richting verschilde bij 927 personen. Dit is een proef zonder tussenliggende kalender. H4 controleert dat een andere club het interne trainingsverloop niet gebruikt.

## Buitenlandse verhuur en speelgerechtigdheid

De eerste transferperiode tot en met dag 26 en een contract dat na de zomer doorloopt waren al voorwaarden bij huur uit een buitenlandse competitie. De omgekeerde route was technisch uitgesloten. Nu kan de externe werkgever bij de eigen zoektocht ook huur afwegen. De verhuurder kan zelf een voorstel voorleggen aan geïnteresseerde werkgevers. De contractduur, vrije ruimte, keuze van de speler, de toestemming van een menselijke verhuurder en het loonpercentage worden bij afwikkeling opnieuw gecontroleerd. De externe competitie heeft geen afzonderlijke clubwedstrijdkalender. De activiteit wordt geraamd en blijft buiten de officiële statistiek. De overeenkomst eindigt bij de jaarafrekening, zonder koopoptie of opzegrecht tussendoor.

De gerichte proef verhuurt Amine Alaoui van PSV aan de Belgische externe werkgever op dag 26. De vergoeding is € 540.000 en de huurclub betaalt 75% van € 8.645 per week gedurende 44 resterende loonweken, dus € 285.285. De voorspelde slotkas van de externe werkgever daalt van € 4.071.765 naar € 3.246.480. Bij voortijdige afwikkeling op dag 86 is het overgenomen loon € 116.707,50 vóór afronding. De nationale keuze blijft na export en import dezelfde speler aanwijzen. Herhaling van de afwikkeling verandert salaris noch registratie. De offline route via het spelersprofiel is bediend op telefoonbreedtes 320, 390 en 568 pixels.

De afzonderlijke loon- en inzetproef H7 telt op de veertien competitiedatums één interlanddag en één schorsing mee. Voor de buitenlandse werkgever resteert een raming van 976,94 minuten. De officiële clubminuten blijven nul. De speler krijgt één beoordeling in het buitenland. H10 volgt in beide richtingen een voorcontract tot aankomst, met behoud van de nationale keuze. H11 controleert de ondertekening door een externe werkgever na een tijdelijke vrije registratie.

## Acht eerdere reglementaire WK-duels

Bij de WK-loting van `setupInternational` worden alle aangesloten landen over de voorrondegroepen verdeeld. Deze deelname volgt uit de loting. Een volledig vijftal is geen toelatingseis. Bij de oproep en opnieuw op de speeldag doorzoekt `prepareDuty` de beschikbare registraties met het juiste paspoort, ook vrije spelers en leerlingen. Een geblesseerde of geschorste speler telt op de betreffende datum niet mee. De selectie telt maximaal negen en de spelregel vereist vijf voor deelname aan een duel.

| Seizoen | Dag | Beschikbaar Nieuw-Caledonië / tegenstander | Reglementair voor Nieuw-Caledonië |
|---|---|---|---|
| S4 | 40 | 3 / 9 | 0–3 |
| S4 | 43 | 3 / 9 | 0–3 |
| S4 | 69 | 3 / 9 | 0–3 |
| S4 | 97 | 3 / 9 | 0–3 |
| S8 | 40 | 3 / 9 | 0–3 |
| S8 | 43 | 3 / 9 | 0–3 |
| S8 | 69 | 3 / 9 | 0–3 |
| S8 | 97 | 3 / 9 | 0–3 |

De wedstrijdgegevens komen uit de opdracht. Per toernooi kreeg Nieuw-Caledonië nul punten en een doelsaldo van −12. Vier tegenstanders kregen ieder drie punten en drie doelpunten voor. Dit beïnvloedt ook de vergelijking van gelijke groepsposities voor kwalificatie. Een eerdere structurele onderbezetting staat niet vast op basis van alleen die uitslagen. De vier personen bij opening 11 behoren tot een later meetmoment. De nieuwe registraties leggen ook de momenten vóór de speeldag vast.

## Vier conclusies uit de gezamenlijke test

[meting]
