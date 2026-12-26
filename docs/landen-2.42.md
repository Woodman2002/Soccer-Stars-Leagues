# Landen, opleidingen en nationale selecties in 2.42

## Herkomst en doorstroming

De voormalige startgroep telde overal twaalf spelers, met een vaste afslag per volgnummer. Een nieuwe carrière trekt nu per land eerdere lichtingen uit de verwachte instroom van de lokale opleiding. De omvang varieert per lichting met twee onafhankelijke trekkingen en een Poissonproces. Eerdere instromers begonnen op 17–19 jaar. De kans dat zij bij de start nog actief zijn neemt met hun leeftijd af volgens `exp(-exp((leeftijd-35)/2,3))`. Dit is een schatting van een populatie op de eerste dag. Latere uitstroom volgt de individuele loopbaan. De beginvaardigheid komt uit de gedeelde jeugdverdeling met een naar ervaring variërend aandeel van het historische marktniveau voor gevestigde spelers. De volgorde van de profs wordt geloot.

Land van opleiding en nationaliteit worden apart bijgehouden. Het bereik van de school, de scouting, de aanwezige buitenlandse contacten, de bevolkingsomvang en de regio dragen bij aan de kans op een ander paspoort. Bij de acht speelbare competities telt ook het bestaande migratiepatroon mee. De nationaliteit heeft een eigen toevalsbron en verandert het ontwikkelingsvermogen van de speler niet. Een transfer verandert de werkgever. De speler behoudt zijn ID en nationaliteit.

De openingsgroep wordt uitsluitend bij wereldcreatie getrokken. Ook bij ontbrekende oude gegevens en na volledige leegloop volgt alleen de reguliere jaarlijkse instroom. Een land mag een lichting zonder nieuw talent hebben. Beschikbare plaatsen voor interlands en de actuele Elo komen niet voor in deze trekking. Een opleidingsland kan langdurig van emigranten afhankelijk zijn. De buitenlandse werkgever vertegenwoordigt een lokale spelersmarkt. Elke speler heeft één sportnationaliteit. Er zijn geen volledig gesimuleerde buitenlandse clubcompetities of dubbele nationaliteiten.

## De eerste profplaats beoordelen

Buiten de acht speelbare competities delen leerlingen en profs één spelerslijst. Voorheen telde een werkgever in de behoefteanalyse zijn eigen leerling al mee, ook wanneer hij diens eerste contract overwoog. Zo kon een ongetekende aanvaller zijn eigen specialisme afdekken of een plaats in het berekende vijftal bezetten.

De beoordeling van de basis, de bank en ontbrekende profielen gebruikt nu dezelfde groep profs. Een leerling telt vanaf de ondertekening één keer mee. De bestaande waardering van specialismen, de voorwaarden voor een contract en de instroom zijn ongewijzigd.

De proef in `tests/landen42.test.mjs` vergelijkt een gedeelde lijst met afzonderlijke opslag van dezelfde spelers. Eerst telde de werkgever 17 spelers voor 15 profcontracten. De herstelde beoordeling telt 15 en levert in beide opslagvormen dezelfde score op. Na ondertekening en herladen staat de speler één keer bij de profs. Hieruit volgt geen voorspelling van het aantal toekomstige contracten.

## Interlands

Eén registratie per spelers-ID verbindt senioren, opleidingen, vrije spelers en buitenlandse werkgevers. De oproep volgt het paspoort, ook voor een binnenlandse jeugdspeler met buitenlandse nationaliteit. Tijdens een interlandperiode blijft dezelfde registratie na verhuur, overstap en herladen geldig. Een blessure of schorsing kan een plaats vrijmaken. Vervanging gebruikt uitsluitend beschikbare bestaande spelers. Met vijf spelers kan een land aantreden, bij minder volgt de gewone afhandeling van onderbezetting. De medische herstelberekening gebruikt de eigen werkgever of opleiding voor zover aanwezig. Een leerling herstelt op een interlanddag eenmaal. De kalender bepaalt welke bonden daadwerkelijk een wedstrijd hebben.

## Gerichte controle

Draai na het bouwen `node --test tests/landen42.test.mjs`. De vier proeven gebruiken het echte spelprogramma. Voor seed 23901 vonden ze alle profs van de 79 niet-speelbare landen via de spelersmarkt. De precieze aantallen hangen af van de startwereld. Buitenlandse leerlingen waren als leerling te vinden. De registratie na een wisseling van werkgever is afzonderlijk opgezet om de nationale oproep over een opslagronde te isoleren. Het commerciële traject wordt apart gecontroleerd in `tests/international42.test.mjs`.

| Startseed | Externe profs in alle 87 landen | Per werkgever | Leeftijd | Ander paspoort dan werkland | Nationale selecties onder negen |
|---|---:|---:|---:|---:|---:|
| 23901 | 1.699 | 5–41 | 17–38 | 332 | 3 |
| 24211 | 1.735 | 3–40 | 17–38 | 324 | 3 |
| 24223 | 1.810 | 8–49 | 17–38 | 349 | 1 |
| 123 | 1.868 | 6–52 | 17–39 | 324 | 0 |

Dit zijn afzonderlijke momentopnamen bij de ontwikkelcontrole. De proef met een kleine selectie ging door schorsing en herstel van vijf naar vier en terug naar vijf spelers zonder dat het aantal spelers in de wereld veranderde. Tien losse Braziliaanse instroomtrekkingen bij gelijke middelen gaven 2, 1, 0, 1, 1, 0, 1, 2, 0 en 1 spelers. Dezelfde trekkingen bij een lege en een bezette groep met verschillende Elo gaven dezelfde personen en vaardigheden. Deze proef draait geen kalenderjaren. Voor uitspraken over generatiewisseling na tientallen seizoenen zijn langdurige wereldmetingen nodig, met per bond de beschikbare spelers, leeftijden, eigen instroom, elders opgeleide internationals en feitelijke uitval.
