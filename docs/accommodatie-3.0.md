# Accommodatie en stadion · Soccer Stars Leagues 3.0

## Wat zie ik vóór ik beslis?

Bij **Clubbeheer → Accommodatie** houd je zes voorzieningen uit elkaar. De staat telt op de achtergrond zonder afronding mee. Wie net onder de grens zit ziet bijvoorbeeld “<82%” en “Werking verminderd”. Vanaf 82% werkt het huidige niveau volledig. De voortgang van een opdracht staat apart. Op het detailblad zie je onder andere het aantal geblesseerde spelers van vandaag, de omvang van de opleiding of het aantal gelijktijdige scoutingsopdrachten.

Een eigenaar kan zelf bestellen. Een trainer kan een plan voorleggen. Een actueel voorstel toont de duur, eventuele tijdelijke sluiting, verwachte derving, jaarlast en beschikbare middelen. Een eerdere bevestigingsknop geldt niet voor een nieuw aanbod. De aannemer krijgt bij aanvang 25% en daarna naar voortgang. De hele som gaat direct uit de vrije kas. Een eventueel bedrag voor bouwrechten staat apart in het depot.

- **Hoe is dit berekend?** vergelijkt één competitiejaar met en zonder project. Bekijk de prijzen, bezoekers per duel en bezetting, kaartverkoop, winkelmarge, horeca, sponsor bij verlenging, zaalhuur, organisatie en vaste lasten. De raming gebruikt maximaal veertien recente competitieduels. Bij weinig gegevens staat een waarschuwing. De proef met 15% minder vraag verandert geen verkoop of supportersbestand. Bij volle tribunes kunnen minder gereserveerde stoelen en meer losse verkoop juist méér aanwezigen opleveren.
- **Bouwdepot en alternatieven** geeft de raming bij uitstel, de eerste betaling, een vergelijking met een jaarsalaris en zo mogelijk een extra aflossing. Die laatste houdt rekening met direct opeisbare termijnen, achterstallig loon en reeds opgebouwde rente. Het salarisvoorbeeld is een rekenequivalent, geen belofte dat de begroting een contract toelaat.
- **Noodverkoop** noemt ook de reden als verkoop is uitgesloten. Voor de winkel tellen misgelopen marge en sponsorverschil mee in de toelichting. Bij een stadion vervallen het oude gebruik en onderpand. De club speelt op een sportpark van hoogstens 3.000 plaatsen, niveau 1 en 88% staat. De bouwrechten gaan naar de koper. Je betaalt die pas terug bij de eerste uitbreiding of comfortverbetering.

## Vergelijking met eerdere versies

[2.37](archief/verslag-2.37.md), [2.37.1](archief/verslag-2.37.1.md) en [2.37.2](archief/verslag-2.37.2.md) beschrijven respectievelijk beheer, comfort en de laatste uitbreiding. Niveau, bestaande staat, afgesloten bouwcontracten en eigen uitbreidingen blijven behouden. Een gemeten bezoekersrecord bewaart één datum en de toen beschikbare capaciteit, ook bij verbouwing en na verhuizing. Een oud record zonder bijbehorende thuiswedstrijd houdt zijn eigen aantal. De oude capaciteit blijft onbekend.

De oude PSV-offerte geeft € 69.309 − € 18.666 = € 50.643 per jaar. € 1.037.000 gedeeld door € 50.643 is circa **20,5 jaar** na opening, vóór eventuele bouwderving. De oude kaart toonde 21 hele jaren. In 3.0 delen we de bouwsom plus gederfde inkomsten door het jaarlijkse nettovoordeel en tonen we de uitkomst op één decimaal. Bij nul of verlies is er geen terugverdientijd. Rente, slijtage en latere renovaties zijn hierin buiten beschouwing gelaten. Een vervallen contract voor verhuur van het trainingsveld verdwijnt nu onmiddellijk uit de seizoensraming. Onzekere toekomstige losse verkoop ontbreekt al in de basisbegroting.

Onderstaande onafhankelijke rekenproef gebruikt PSV, 35.000 plaatsen, comfort 8, vijf competitieduels, een ingestelde achterban van 70.000 en startwaarde 23718. De begroting telt tegenwoordig ook onder meer zaalhuur. De bedragen zijn scenario's in euro's bij hoge vraag.

| Keuze | Bouwsom | Dagen | Tijdelijk dicht, maximaal | Extra bezoek per duel | Extra horecamarge | Extra organisatiekosten | Netto per jaar |
|---|---:|---:|---:|---:|---:|---:|---:|
| Comfort 9 | 1.037.000 | 349 | 1.400 | 0 | 44.820 | −14.854 | 113.948 |
| Vak erbij | 1.293.000 | 165 | 1.800 | 3.500 | 72.629 | 88.073 | 341.243 |
| Tribune erbij | 4.838.000 | 561 | 4.900 | 11.608 | 241.167 | 304.464 | 1.098.282 |

Zitkwaliteit, toegang en verlichting vormen samen het comfortniveau. Dat beïnvloedt vraag, horeca en efficiëntie van de organisatie. Toezicht en vervoer blijven afhangen van bezoekers en drukte. In deze proef was er al veel vraag, zodat beter comfort geen extra stoelen verkoopt. Een aparte verbetering van de commerciële voorzieningen gaf € 4.147 extra winkelmarge, € 85.907 extra horeca en € 11.000 verschil bij sponsorverlenging. De getekende sponsorovereenkomst bleef gelijk.

Een tweede proef met drie duels en 60.000 ingestelde fans kwam op circa 33.372 aanwezigen bij PSV en 18.530 bij AZ. Bij die vraag waren de ramingen voor een extra vak respectievelijk 4,2 en 3,8 jaar inclusief derving. De uitkomst bij een vrijwel lege vierdeklasser was negatief. Dezelfde € 1.293.000 op dag 34 inzetten voor aflossing van een grotere lening bespaarde in het afzonderlijke aflossingsvoorbeeld € 57.057 rente dit seizoen. De salarisvariant met één bankspeler verplichtte de club voor het resterende jaar tot € 1.036.042 extra loon. Geen van deze alternatieven wordt vanzelf uitgevoerd.

## Controle per deelopdracht

| Onderdelen | Reproduceerbaar bewijs in tests/ |
|---|---|
| 20-01 t/m 08, 16 t/m 19 en S-080 | `stadionplan.py` opent alle zes schermen als eigenaar en trainer. `stadionraming`, `facilities`, `support`, `bouwrij45` en `ground-returns` controleren o.a. 81,999%, 82%, 82,001%, volledige staat, staf, gebruik, oplevering en degradatie. |
| 20-09, 10, 20 en 32 t/m 36 | `stadionraming`, `ground-returns`, `ground-income42` en `facilities` vergelijken verkoop, niet opgekomen kaarthouders, prijs, terugbetaling, onzekerheid, sponsor en investeringsalternatieven. De afzonderlijke uitvakverdeling hoort ook bij 26-16 en is met deze proeven niet bewezen. |
| 20-11, 37 en 38 | `stadionraming` en `facilities` volgen slijtage, onderhoud en incidenteel herstel. In vijftig versnelde jaarcontroles met zuinig onderhoud waren 41 jaren zonder defect en 10 defecten in de overige 9 jaren. Herhaalde verwerking kostte niets extra. Het bestaande automatische herstel geeft een melding bij grote uitgaven. Er is geen verplichte jaarlijkse schade. |
| 20-12 t/m 15, 41 t/m 43 en H-046/047 | `stand-plan42`, `stand-right42`, `stand-sale42`, `ground-income42`, `board-sale42`, `herstel44`, `weekherstel44`, `prioriteit-fin44`, `risicos46` en `stadionraming` toetsen weigering, loondekking, verhuizing, huur, rechten, herbouw, boekwaarde, onderpand en record. Herbouw is getoetst aan de werkelijke reeks investeringen. De waarschuwing houdt rekening met onzekerheid over de tussenliggende jaren. |
| 20-21 t/m 25 en X-22 | `stadium_limit.py`, `stadionplan.py`, `stadionraming` en `facilities` dekken de laatste stappen, een vervangen bevestigingsknop, alle startclubs en een eigen club. Bij 135.500 zijn 14.000 en 14.500 verschillende keuzes. Bij 149.500 resteert één vak van 500 plaatsen. |
| 20-26 t/m 31, 39 en 40 | `ground-dialogue`, `comfort`, `facilities`, `bouwrij45` en `stadionraming` toetsen bevoegdheid, geld, vraag, reacties, bestuur, tegenvoorstel, uitstel en bouwdepot. Dag 50, 51 en 52 van een project van 102 dagen leveren precies één toegestane annulering op. De eerste betaling telt mee in het uitgevoerde werk. De vergoeding is 7,5% van de bouwsom zonder de terugbetaalbare rechten. |

De genoemde JavaScript-proeven draaien met `node --test` op de overeenkomstige bestanden met achtervoegsel `.test.mjs`, na `python3 tools/build.py --release`. Voor oude carrières zijn `facilities.py` met de 2.36-ZIP en `facilities_upgrade.py` met de 2.36- en 2.37.1-ZIP gebruikt. De laatste route gebruikt ook `--from-version 2.37.1`. De aanraakproeven gebruiken een lokaal uitgepakte Pages-ZIP in offline Chromium. Het nieuwe accommodatieoverzicht en de uitklapbare offerte zijn bij zeven schermformaten en met dubbele tekstgrootte gemeten. Dit zijn nagebootste schermen.
