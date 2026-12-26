# Landen, opleidingen en nationale selecties in 2.42

## Herkomst en doorstroming

De voormalige startgroep telde overal twaalf spelers, met een vaste afslag per volgnummer. Een nieuwe carrière trekt nu per land eerdere lichtingen uit de verwachte instroom van de lokale opleiding. De omvang varieert per lichting met twee onafhankelijke trekkingen en een Poissonproces. Eerdere instromers begonnen op 17–19 jaar. De kans dat zij bij de start nog actief zijn neemt met hun leeftijd af volgens `exp(-exp((leeftijd-35)/2,3))`. Dit is een schatting van een populatie op de eerste dag. Latere uitstroom volgt de individuele loopbaan. De beginvaardigheid komt uit de gedeelde jeugdverdeling met een naar ervaring variërend aandeel van het historische marktniveau voor gevestigde spelers. De volgorde van de profs wordt geloot.

Land van opleiding en nationaliteit worden apart bijgehouden. Het bereik van de school, de scouting, de aanwezige buitenlandse contacten, de bevolkingsomvang en de regio dragen bij aan de kans op een ander paspoort. Bij de acht speelbare competities telt ook het bestaande migratiepatroon mee. De nationaliteit heeft een eigen toevalsbron en verandert het ontwikkelingsvermogen van de speler niet. Een transfer verandert de werkgever. De speler behoudt zijn ID en nationaliteit.

De openingsgroep wordt uitsluitend bij wereldcreatie getrokken. Ook bij ontbrekende oude gegevens en na volledige leegloop volgt alleen de reguliere jaarlijkse instroom. Een land mag een lichting zonder nieuw talent hebben. Beschikbare plaatsen voor interlands en de actuele Elo komen niet voor in deze trekking. Een opleidingsland kan langdurig van emigranten afhankelijk zijn. De buitenlandse werkgever vertegenwoordigt een lokale spelersmarkt. Elke speler heeft één sportnationaliteit. Er zijn geen volledig gesimuleerde buitenlandse clubcompetities of dubbele nationaliteiten.

## De eerste profplaats beoordelen

Buiten de acht speelbare competities delen leerlingen en profs één spelerslijst. Voorheen telde een werkgever in de behoefteanalyse zijn eigen leerling al mee, ook wanneer hij diens eerste contract overwoog. Zo kon een ongetekende aanvaller zijn eigen specialisme afdekken of een plaats in het berekende vijftal bezetten.

De beoordeling van de basis, de bank en ontbrekende profielen gebruikt nu dezelfde groep profs. Een leerling telt vanaf de ondertekening één keer mee. De bestaande waardering van specialismen, de voorwaarden voor een contract en de instroom zijn ongewijzigd.

De proef in `tests/landen42.test.mjs` vergelijkt een gedeelde lijst met afzonderlijke opslag van dezelfde spelers. Eerst telde de werkgever 17 spelers voor 15 profcontracten. De herstelde beoordeling telt 15 en levert in beide opslagvormen dezelfde score op. Na ondertekening en herladen staat de speler één keer bij de profs. Hieruit volgt geen voorspelling van het aantal toekomstige contracten.

## Behoud van profs bij een onvolledige selectie

Een club met drie of minder doorlopende profcontracten kan met één verlenging nog geen vijftal opstellen. Het vooruitzicht voor die speler blijft dan nul minuten. Als er ook nu hooguit vijf profs zijn, is er evenmin een vijfde man of reserve om te verdringen. In die combinatie konden spelers vanaf hun 25e de belangenafweging bij verlenging nooit winnen, zelfs als hun club voldoende geld had.

De werkgever vraagt in zo'n onvolledige prognose ook de voorwaarden van aflopende kandidaten op. Voor het bezetten van vacatures tellen alleen individueel betaalbare onderhandelingen mee waarin de speler de eigen voorwaarden ten minste even hoog waardeert als een geldig concurrerend bod. De gewone selectierangorde beoordeelt hen naast de vaste profs. Een leerling telt pas mee na ondertekening.

Voor de best passende kandidaten tot het aantal vacatures telt de waarde van de open plaats mee. De verhouding tussen het referentiejaarloon voor dezelfde kwaliteit en de werkelijke jaarlast inclusief tekengeld weegt via `log1p` mee, zodat een sterke prijsafwijking afnemend doorwerkt. Bij meer kandidaten dan vacatures daalt dat gewicht naar evenredigheid. Dit is een schatting van vervangingskosten. Het jeugdbeleid, de loonlast, een beter aanbod, de keuze van de speler of stoppen kunnen verlenging nog steeds verhinderen. Bij het tekenen gaan de echte kosten eenmalig van de beschikbare ruimte af. Alle kandidaten krijgen dezelfde eerste beoordeling, ook als zij samen te duur blijken. De club herberekent de rangorde niet na elke handtekening.

De vier proeven in `tests/extern-verlengen42.test.mjs` controleren een alleenstaande 27-jarige met nul minuten, kas en beleid, afwijzing, de betaalbaarheid van gelijktijdige aflopers in beide volgordes en een beter bod elders. De proeven op geweigerde en onbetaalbare voorwaarden leggen het onderhandelingsresultaat gericht vast. De overige gebruikten het normale onderhandelingsverloop. Geen enkele proef speelt een wedstrijd of voegt een speler toe bij dreigende onderbezetting.

## Zoeken, onderhandelen en behouden buiten de acht

Een even grote spelerslijst kan een zwakke of sterke bank hebben. De werkgever schat hoe de beschikbare profs vijf plaatsen delen. Bij minstens vijf neemt hij het omgekeerde van de concentratie van de aandelen, dus `25 / som(aandeel²)` voor aandelen die samen vijf zijn. Vijf spelers die alle tijd krijgen tellen als vijf inzetbare krachten. Bij gelijke verdeling over acht telt de club er acht. Onder vijf telt ze de beschikbare personen. Dit is alleen een behoefteberekening. Er komen geen gespeelde minuten bij.

De vergelijking met vijf plaatsen en maximaal twee wissels gebruikt de eigen rotatievoorkeur. Voor elke basisplaats tellen ook ouderdom, contracteinde, vertrekwens en de kwaliteit van de beschikbare opvolger mee. Een uitgeleende prof kan pas bij terugkeer met doorlopend contract een plaats afdekken. Een rijk bestuur met een concrete lacune komt sneller in actie dan bij dezelfde selectie en een krappe kas. De kans op een zoekronde weegt deze behoefte en de eigen ambitie tegen de huidige bezetting. De financiële armslag wordt relatief aan de kosten van een speler rond de vijfde plaats geschat.

Een scout vergelijkt een wisselende groep introducties op openbare informatie en vermoedelijke kosten. Ook een onverwachte introductie blijft mogelijk. De club vergelijkt daarna onzekere rapporten op huidige meerwaarde, versterking van de bank en opvolging. Een kandidaat met een goed rapport kan alsnog te veel vragen, een andere club verkiezen of geen geloofwaardig uitzicht op speeltijd zien. Bij een te laag koopbod kan een verkoopbereide club uit de acht competities haar vraagprijs teruggeven. De biedende club toetst die prijs aan haar eigen waardering, onderhandelingsruimte en resterende kas.

De kostenafweging weegt de transfersom, het tekengeld, een jaarloon en het extra beslag op de reserves in volgende contractjaren. Die raming houdt de huidige ontvangsten gelijk en laat bestaande lonen aflopen op hun einddatum. De raming telt geen geld bij de kas op. Bij een voorwaardelijk extern bod toetst de club op de slotdag ook de vereiste kasdekking voor de eerste jaarlast bij vrijgave. Latere uitgaven of een veranderde vraag kunnen het bod alsnog doen vervallen.

Bij verlenging maakt een geldig alternatief de onderhandeling dringender naarmate de eigen selectie meer zou verliezen en de club de speler beter kan betalen. De onderhandelaar ziet het geheime loon van de concurrent niet. De speler vergelijkt zelf de werkelijke pakketten. De drie controles in `tests/buitenbeleid42.test.mjs` variëren de omstandigheden binnen dezelfde selectie en testen een tegenvraag bij aankoop. De laatste proef in `tests/extern-verlengen42.test.mjs` varieert alleen de kas van de concurrerende werkgever.

## Interlands

Eén registratie per spelers-ID verbindt senioren, opleidingen, vrije spelers en buitenlandse werkgevers. De oproep volgt het paspoort, ook voor een binnenlandse jeugdspeler met buitenlandse nationaliteit. Tijdens een interlandperiode blijft dezelfde registratie na verhuur, overstap en herladen geldig. Een blessure of schorsing kan een plaats vrijmaken. Vervanging gebruikt uitsluitend beschikbare bestaande spelers. Met vijf spelers kan een land aantreden, bij minder volgt de gewone afhandeling van onderbezetting. De medische herstelberekening gebruikt de eigen werkgever of opleiding voor zover aanwezig. Een leerling herstelt op een interlanddag eenmaal. De kalender bepaalt welke bonden daadwerkelijk een wedstrijd hebben.

## Gerichte controle

Draai na het bouwen `node --test tests/landen42.test.mjs`. De vier proeven gebruiken het echte spelprogramma. Voor seed 23901 vonden ze alle profs van de 79 niet-speelbare landen via de spelersmarkt. De precieze aantallen hangen af van de startwereld. Buitenlandse leerlingen waren als leerling te vinden. De registratie na een wisseling van werkgever is afzonderlijk opgezet om de nationale oproep over een opslagronde te isoleren. Het commerciële traject wordt apart gecontroleerd in `tests/international42.test.mjs`.

| Startseed | Externe profs in alle 87 landen | Per werkgever | Leeftijd | Ander paspoort dan werkland | Nationale selecties onder negen |
|---|---:|---:|---:|---:|---:|
| 23901 | 1.002 | 5–19 | 17–38 | 200 | 5 |
| 24211 | 1.059 | 3–23 | 17–38 | 203 | 4 |
| 24223 | 991 | 6–20 | 17–38 | 191 | 2 |
| 123 | 1.093 | 6–25 | 17–39 | 222 | 0 |

Dit zijn de nieuwe carrières na de beoordeling van historische sollicitanten zoals beschreven in [Marktwerking](marktwerking-2.42.md). Bij alle vier de afzonderlijke starts beschikten alle nationale selecties over ten minste vijf spelers. Het aantal profs van een werkgever is niet hetzelfde als het aantal beschikbare spelers met dat paspoort.

Dit zijn afzonderlijke momentopnamen bij de ontwikkelcontrole. De proef met een kleine selectie ging door schorsing en herstel van vijf naar vier en terug naar vijf spelers zonder dat het aantal spelers in de wereld veranderde. Tien losse Braziliaanse instroomtrekkingen bij gelijke middelen gaven 2, 1, 0, 1, 1, 0, 1, 2, 0 en 1 spelers. Dezelfde trekkingen bij een lege en een bezette groep met verschillende Elo gaven dezelfde personen en vaardigheden. Deze proef draait geen kalenderjaren. Voor uitspraken over generatiewisseling na tientallen seizoenen zijn langdurige wereldmetingen nodig, met per bond de beschikbare spelers, leeftijden, eigen instroom, elders opgeleide internationals en feitelijke uitval.
