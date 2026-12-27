# Spelerstoestemming en korte huur in 2.44

Deze twee bevindingen horen bij M14 en 5.07. Aanleiding was de afgebroken controle op e50c9a6. De proeven gebruiken de instellingen en dagkopieën van poging 3. Ze tellen niet mee als seizoenen van de eindtest.

## M-X21 · Een speler kan ook blijven

De speler vergeleek de verwachte minuten, ontwikkeling, rol en veiligheid van de huur al met blijven. De oude bereidheid in `loans.offer27` gaf echter soms groen licht. Pas bij het vergelijken van de bieders rekende `preference42` de volledige onzekerheid van de speelbelofte mee. Bij een negatieve eindafweging kon een club de speler toch huren. Een afgewezen huurder kon ook een andere combinatie van rechten en kosten mislopen doordat de eerste keuze te vroeg vaststond.

In `src/world/loans.js` toetst `playerChoice44` iedere combinatie voordat een club haar favoriete voorwaarden kiest. De speler bepaalt of hij liever blijft. Huurprijs en loonverdeling kunnen het voorstel van de clubs veranderen. De huursom is geen loon van de speler. Een eigenaar of manager kan de weigering van de speler aan geen van beide kanten passeren. Bij het vergelijken van bieders wordt de oorspronkelijke waardering gebruikt, zodat de onzekerheid precies één keer drukt. De berekening gebruikt het actuele gesprek. Het bewaarde huurcontract bevat de afgesproken rechten en doelen. Er is geen nieuw veld in de save nodig.

De eerste 27 dagen van poging 3 leverden 173 huurovereenkomsten tussen clubs van de acht speelbare landen op. Bij herbeoordeling van de getekende voorwaarden tegen de gegevens aan het begin van de betreffende dag waren twee spelers tegen de huur. De oude afhandeling liet beide voorstellen door. Na herstel weigeren beide spelers die voorwaarden op de drie getoetste routes. Dit zegt niets over de bereidheid om onder andere voorwaarden te tekenen.

| Dag en huurder | Speler | Eerdere afweging ten opzichte van blijven | Andere haalbare voorwaarden in de afzonderlijke vergelijking |
|---|---|---|---|
| 11 · Fiorentina | Antonio Lombardo van Juventus | −0,01116 bij € 1.220.000 huursom, volledig loon en een terugstuurrecht | +0,07346 bij € 2.051.000 huursom, loon volledig bij Juventus en geen eenzijdige terugkeer |
| 20 · Real Sociedad | Iván Cruz van Rayo Vallecano | −0,00343 bij volledig loon en twee eenzijdige rechten | +0,13768 bij € 1.114.000 huursom, half loon en uitsluitend terughaalrecht van de verhuurder |

Deze vergelijking gebruikt per club de eerder besproken binnenlandse huurkandidaten op de dagkopie, zonder andere marktverwerking. Bij Sociedad was ook Tom Harris van Leeds beschikbaar. Het bedragenverschil bij Cruz verdient uitleg. De waargenomen boeking bedroeg € 820.000. Op de kopie aan het begin van de dag was de prijs € 819.000. Het script scheidt de feitelijk getekende overeenkomst van het opnieuw berekende aanbod. De nieuwe bedragen zijn uitkomsten van die afzonderlijke vergelijking.

Een tegenproef begint met de gewone openingswereld van seed 23901. Eupen schat voor Renato Pires ruim 72% speeltijd. De speler verwacht minder dan 43%. Bij een doel van 50% weigert hij. Bij 45% en een eenzijdig terughaalrecht accepteert hij de huur voor € 13.000. Beide menselijke rollen doorlopen weigering en akkoord. Bij de automatische zoektocht zonder ander aanvaardbaar voorstel blijft hij bij Felgueiras. In het tweede geval vindt RKC voor Vincent Kouamé een andere afspraak met Excelsior voor € 33.000, de helft van het loon en een koopoptie van € 348.000.

## M-X22 · Alleen wedstrijden binnen de huurperiode

Bij een laatste contractjaar eindigt de huur op dag 86. De speler en zijn werkgever rekenden al met de juiste speelperiode. De huurder verwerkte via `review42` ook de samenstelling van zijn selectie ná die dag. Bij de prijsvergelijking gebruikte `chances27` eveneens het volledige seizoen. Beide beoordelingen gebruiken nu de einddatum en behouden het eigen scoutrapport van de huurder.

Van de 173 onderzochte contracten liepen er 20 tot de winter. Bij twee veranderde de geraamde inzet wanneer de kalender werd begrensd. Bij Raúl Lozano van Getafe rekende Leicester met 15 wedstrijden en 91,494% speeltijd. Alleen acht geraamde wedstrijden vielen binnen het contract. De schatting werd 89,388% en het voorgestelde doel veranderde van 73% naar 72%. Bij Rhys Wood van Liverpool rekende Leeds met 14 in plaats van zeven wedstrijden. Zijn doel bleef 65%. De herhaling vindt in alle twintig gevallen dezelfde raming als bij de losse berekening met afgebakende kalender.

## Verificatie

- `node --test tests/huurweging44.test.mjs` gaf vóór herstel vijf fouten. Daarna slaagden alle vijf proeven. In de bredere herhaling slaagden alle 67 proeven, waaronder speelminuten, alternatieven na een verloren bod, huur tegen gedekte roodstand, wederzijdse beëindiging en spelersgesprekken.
- `node tools/huurweging44.mjs ../Onderzoek-2.44/poging3/sim-23901-20` controleert de bron van de opgeslagen dagkopieën en vermeldt de gebruikte spelbundel. Het script speelt geen kalenderdag. De twee vergelijkingen met andere huurvoorwaarden lezen alleen dezelfde eerder besproken binnenlandse kandidaten. Een uitslag met de volledige daaropvolgende markt valt hieruit niet af te leiden.
- In de onderzoekmap staan de uitkomsten in `controles/markt-herkansing/voor.log`, `na.log`, `breed.log`, `dossiers-voor.json` en `dossiers-na.json`. Een eventuele latere integrale herhaling gebruikt een nieuw bundelkenmerk.
