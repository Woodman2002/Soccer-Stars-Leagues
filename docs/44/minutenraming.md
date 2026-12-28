# Wat zegt een verwachte speelminuut?

## Aanleiding uit de onderbroken zevende poging

Op 804c5a1 kwamen in het eerste seizoen 115 eerste profcontracten vóór dag 164 bij clubs uit de acht competities tot stand. Van die leerlingen waren er 108 bij alle daaropvolgende wedstrijden van hun nieuwe werkgever beschikbaar. De raming van de club bij het tekenen lag bij **alle 44 spelers met rol 0, 1 of 3** boven hun uiteindelijke speeltijd. De club voorzag samen 11.474 minuten. Ze speelden er 1.760 en 23 speelden helemaal niet. Bij de 28 van wie de ploeg en de trainer in de latere wedstrijdregistraties gelijk bleven, lag de raming ook telkens te hoog. Ze speelden samen 1.234 van de geraamde 7.254 minuten.

De uitkomst verschilt per positie in de selectie. Nacho Ortiz bleef zestien keer op de bank bij een verwachting van 416 minuten. Kobbie Thompson kwam met twee invalbeurten op 43 minuten bij een verwachting van 378. Voor Mamadou Keïta lag de raming juist laag. Hij speelde 1.156 minuten bij een verwachting van 909. Nieuwe bekerwedstrijden, uitstel en de timing van een contract kunnen van invloed zijn op die vergelijking. Daarom is een afzonderlijke controle uitgevoerd met één bekend wedstrijdprogramma.

## Waarom de oude raming afweek

De planner verdeelt beschikbare tijd over vijf plaatsen. In het veld kiest de trainer vijf concrete taken. Een kleinere achterstand op de vijfde speler kan daar al veel uitmaken. Een fitte basisspeler houdt bij de wisselbeslissing bovendien voordeel door de continuïteit van zijn inzet. De oude spreiding in `allocation42` gaf ook zwakkere reserves regelmatig een groot aandeel.

In 2.45 weegt een punt verschil rond de vijfde plek daarom zwaarder bij een werkgever die zijn wedstrijden daadwerkelijk speelt. De spreiding varieert van een halve tot een hele waarderingspunt naargelang de roulatie. Het bestaande effect van wedstrijdbelasting komt daarbij. De beoordeling houdt ook rekening met beschikbaarheid en terugkeer na huur. Een andere beschikbaarheid kan dus ook een reserve veel speeltijd opleveren. De keuze van de trainer en de wisselregels zijn intact. Er is geen norm voor minuten, het aantal jongeren of contracten.

Bij buitenlandse werkgevers komen geschatte minuten rechtstreeks uit een verdeelsleutel. Zij behouden de eerdere spreiding. Ook voor een vroegere baan bij de wereldopbouw zijn er geen wedstrijdformulieren. Alleen de tijdelijke reconstructies in `openingExit42` en `openingJob42` dragen daarom het kenmerk `historical44`. De wijziging van de raming afzonderlijk liet de complete openingswereld voor 23901, 630 en 85 byte voor byte gelijk bij omzetting naar JSON. De aantallen vrije spelers waren respectievelijk 100, 67 en 90. Dit is een vergelijking van deze ene wijziging.

## Herberekening tegen vastgelegde wedstrijden

`tools/minutenraming44.mjs` leest de ochtend van dag 26 in poging 7 en de wedstrijdformulieren van hetzelfde seizoen. Beide spelmotoren beoordelen per speler dezelfde club, trainer en concurrentie op die ochtend. De proef gaat per club uit van de toen al bekende wedstrijden met een vaste identificatie. Voor de 23 kort gehuurde spelers eindigt de periode bij de overeengekomen terugkeer. De waargenomen fractie van één plaats is de gespeelde tijd gedeeld door een vijfde van alle spelersminuten van die club in die wedstrijden. Daardoor tellen verlengingen en ondertal werkelijk mee. De gemiddelde absolute fout staat hieronder in procentpunten van één plaats.

| Groep | Clubs | Spelers | 2.44 | 2.45 |
|---|---:|---:|---:|---:|
| Alle contracten op dag 26 | 272 | 2.558 | 17,34 | 7,14 |
| Korte huur | 23 | 23 | 14,22 | 7,96 |
| Overige spelers | 272 | 2.535 | 17,37 | 7,14 |
| Daarvan dezelfde trainer en spelers bij alle latere wedstrijden | 140 | 1.330 | 17,29 | 6,66 |
| Daarvan geen enkel geregistreerd verzuim in de ploeg | 99 | 944 | 17,89 | 6,68 |
| Eerste contracten in de stabiele groep | 36 | 42 | 17,92 | 8,95 |

Bij 2.205 spelers komt de raming dichterbij en bij 353 valt de fout groter uit. In elk van de acht landen daalt de gemiddelde absolute fout voor de stabiele groep. Wie zes hoger gewaardeerde ploeggenoten had, speelde in die groep gemiddeld 9,33% van een plaats. De oude raming was 31,07%, de nieuwe 9,95%. Bij zeven sterkere ploeggenoten zijn dat 1,77% werkelijk, 19,97% voorheen en 3,21% na herstel. Gelijk gewaardeerde spelers kunnen op dezelfde plaats staan.

De 42 eerste contracten in de stabiele groep tonen een beperking. De gemiddelde persoonlijke fout halveert, maar de groep speelde samen méér dan verwacht. Hun gemiddelde was 57,99% van een plaats tegenover 54,79% geraamd in 2.44 en 51,72% in 2.45. Een gemiddelde van alle voorspellingen zegt dus iets anders dan de gemiddelde fout per persoon. De raming blijft onzeker. De bewaarde wedstrijden vormen één diagnose uit dezelfde wereld als de oorspronkelijke bevinding. Nieuwe biedingen, trainerwissels en feitelijke inzet onder 2.45 moeten afzonderlijk blijken uit de carrière.

## Herhalen

Voer na een gewone bouw vanuit de projectmap de volgende opdrachten uit. De historische registratie staat in de onderzoekskopie. De eerste opdracht leest de oude spelmotor uit de ZIP op 804c5a1. Zonder die Git-geschiedenis kan als tweede argument de map met de uitgepakte oude site worden opgegeven. De broncontrole weigert een andere spelmotor. De proef verwerkt geen nieuwe speeldag.

```sh
node tools/minutenraming44.mjs ../Onderzoek-2.44/poging7/sim-23901-20
node --test tests/minutenraming44.test.mjs tests/jeugdherhaling44.test.mjs tests/jeugdbetaling44.test.mjs tests/youth-replies42.test.mjs tests/krediet-herweging44.test.mjs tests/prioriteit-spelers44.test.mjs
```

De technische proeven toetsen onder meer gelijke spelers en krappe selecties, gelijke totale speeltijd, afwezigheid, extra belasting, roulatie, scouting en het privé-oordeel van een speler. Bij Dirk Jansen zag de club 553 minuten op basis van haar rapport terwijl de contractreactie 757 minuten gebruikte. [De hercontrole van de eerste profbaan](hercontrole-spelers.md#speeltijd-en-eerste-profcontract-in-245) bespreekt de afzonderlijke vervolgkeuzes.
