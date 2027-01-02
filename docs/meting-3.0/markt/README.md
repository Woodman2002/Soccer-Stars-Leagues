# Welke vrije speler tekent echt?

De uitgangssituatie telt per wereld iedereen die op dag 0 vrij is. Per persoon volgen we de eerste inschrijving tot en met dag 26. De lijst van wie dan nog vrij is, komt uit het register op dag 27. Iemand die pas later beschikbaar komt, hoort bij een volgende groep. De eerdere werkgever en reden komen bij aanvang uit de berekening van het arbeidsverleden. Dit zijn geen tijdens de carrière gespeelde wedstrijden.

| Bouw en startwereld | Vrij | Getekend | Met een andere volger dan de winnaar | Dezelfde dag als eerste vastgelegd bod, één bieder | Meer dan één geldige bieder bij vergelijking | Middelste tekendag |
|---|---:|---:|---:|---:|---:|---:|
| 2.48, 23901 | 86 | 85 | 84 | 6 | 61 | 2 |
| 3.0 proef 35, 23901 | 86 | 84 | 83 | 6 | 56 | 2 |
| 3.0 proef 37, 23904 | 101 | 101 | 100 | 9 | 64 | 3 |

Een **volger** heeft de speler met een niet-negatieve beoordeling bekeken. Een **bieder** heeft een voorstel ingebracht dat in behandeling kwam of heeft direct getekend. Bij een directe ondertekening is de beslisdag de eerste waargenomen dag van een concreet voorstel. **Geldig** is getoetst op het moment van vergelijken. Dezelfde club op een andere dag telt voor één speler maar één keer. Een onbekende tweede bieder is niet toegevoegd. Deze tabel ziet uitsluitend wat de administratie en de meetpunten konden registreren.

Van de 86 vrije spelers bij startwaarde 23901 hadden 67 een financiële reden, 16 een geprefereerde vervanger, twee waren overbodig en één wilde wachten. Rami Zerrouki was na 26 dagen in beide versies nog vrij. In de tweede versie bleef ook Arnór Skúlason vrij, ondanks veertien verschillende volgers. De individuele rijen bevatten per persoon alle beschikbare namen en redenen. Een weigering kan op meerdere dagen bij dezelfde club voorkomen. Het eerdere dossier met 69 van 76 en 58 handtekeningen op dezelfde dag is niet individueel herleid uit deze drie andere proefwerelden.

## Rond € 81.000 per week

Voor 12-28 zijn de eerste zestien opeenvolgende startwaarden vanaf 23901 bekeken. De vierde had drie beschikbare spelers van 93 tot 95. De zoekproef vroeg eerst in een gescheiden wereld bij alle 272 speelbare clubs naar de voorwaarden. Daarna is de reguliere spelmotor zonder vooraf ingevoerde biedingen gebruikt.

| Speler | Eerdere werkgever | Leeftijd | Niveau | Volgers | Bieders | Eerste bod | Getekend | Nieuwe club |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Alexandre Morin | Paris Saint-Germain | 20 | 95 | 20 | 1 | Dag 2 | Dag 4 | Real Madrid |
| Danny Thompson | Arsenal | 33 | 95 | 30 | 4 | Dag 5 | Dag 6 | Arsenal |
| Jamal Lange | Bayern München | 30 | 93 | 116 | 1 | Dag 10 | Dag 12 | Inter |

| Getekend | Loon per week | Tekengeld | Seizoenen | Vast loon en tekengeld |
|---|---:|---:|---:|---:|
| Morin | € 82.464 | € 111.000 | 3 | € 12.975.384 |
| Thompson | € 81.700 | € 192.000 | 2 | € 8.688.800 |
| Lange | € 80.177 | € 1.027.000 | 3 | € 13.534.612 |

Bij Morin was de eerdere verlenging financieel afgewezen. Bij Thompson en Lange kreeg een vervanger de voorkeur. Thompson keert via een vrije onderhandeling naar Arsenal terug. Hij had geldige voorstellen van Arsenal, Chelsea, Manchester City en Roma. Het hoogste ingediende weekloon van € 91.009 won niet. Bij Lange wees de speler gesprekken onder meer wegens het competitieniveau af. Er ging geen vaste wachttijd in nadat een bepaald aantal clubs hem had bekeken.

**Wat kon op dag 0?** Onder de aangeboden driejarige voorwaarden voldeden voor Morin veertien clubs aan bereidheid, directe betaling, eigenaarsgrens en de begrotingscontrole. Voor Thompson waren dat er zestien en voor Lange dertien. Manchester United kon voor Morin € 80.615 per week en € 1.037.000 tekengeld dragen. Dat is € 13.612.940 voor drie seizoenen. Bij AC Milan voor Thompson en Hoffenheim voor Lange was de directe betaling mogelijk, terwijl de lasten over de looptijd niet door de begrotingscontrole kwamen. De proef gaat per speler en club uit van één voorstel tegelijk. Het aantal bieders kan lager uitvallen door andere uitgaven, de behoefte op het veld, de keuze van de club en de persoonlijke reactie.

## Bronnen en herhaling

- [Openingsgroep 2.48](basis48.csv), [3.0 bij dezelfde start](proef35.csv), [3.0 bij 23904](proef37.csv). Alle geldkolommen in euro’s, lege uitkomstvelden bij een niet getekend contract.
- [272 clubs per topspeler](top.jsonl). Ruwe geldvelden in duizenden euro’s behalve `full` in euro’s. `immediate` toetst de directe dekking, `owner` de eigenaarsgrens en `safe` de begroting.
- `node tools/vrijetop49.mjs 23904 1` reproduceert de afzonderlijke prijsopvraag. De wereldproeven gebruiken `node tools/simulate.mjs --seed 23904 --seasons 1 --half 20 --workers 1 --audit --observer --decisions`. Voor 23901 waren er twee workers. Analyse met `python3 tools/vrijeopening49.py docs/meting-3.0/markt proef37=dist/sim-23904-20`.
- De workers van 2.48, proef 35 en proef 37 begonnen respectievelijk met `d0fbdf6ee06e`, `64a47649a469` en `d951172f72a3`. De derde regel is een afzonderlijk voorbeeld en verschilt zowel qua startwaarde als qua tussenversie. Aan die vergelijking is geen effect van een individuele wijziging toegekend.

## Wie had tijd om te reageren?

We tellen alleen de eerste ondertekening uiterlijk op dag 26. De registraties vóór het bod en vóór de keuze gebruiken **strikt eerdere dagen**. Een andere club kan op de beslisdag zelf nog handelen. Zonder eerdere waarneming schrijven we haar geen eerdere gelegenheid toe. Een beoordeling van een salarisvoorstel telt nog niet als ingediend bod. Een ingediend bod kan bij de eindcontrole alsnog ongeldig zijn, bijvoorbeeld als de middelen intussen zijn uitgegeven.

| Werker | Getekend | Andere volger vóór eerste bod | Andere volger vóór beslissing | Bedenktijd in dagen groter dan nul | Andere club diende ook in | Direct getekend zonder andere indiener |
|---|---:|---:|---:|---:|---:|---:|
| [2.48, 23901](mededinging-48.csv) | 85 | 44 | 77 | 75 | 64 | 6 |
| [3.0 proef 35, 23901](mededinging-35.csv) | 84 | 42 | 77 | 75 | 60 | 6 |
| [3.0 proef 37, 23904](mededinging-37.csv) | 101 | 59 | 95 | 90 | 67 | 9 |

De eerdere opdracht noemt 69 van 76 met belangstelling en 58 snelle ondertekeningen zonder tweede bod. Individuele historische regels daarvoor ontbreken. Met de actuele meetdefinitie is 83 van 84 met belangstelling in proef 35 iets anders dan 77 van 84 met minstens één andere volger vóór de beslisdag. Uiteindelijk waren er voor 56 spelers meerdere **geldige** bieders bij vergelijking. De Europese, buitenlandse en persoonlijke routes gebruiken dezelfde beslisdatum. De proeven in `free-clock42` vergelijken de trainer, beide eigenaarsrollen en de computer bij gelijke omstandigheden, inclusief verlopen belangstelling, tweemaal volgen en wisselende verwerkingsvolgorde.

## Wie kon op de beslisdag echt meedingen?

Het eerste contract tot en met dag 26 blijft het eindpunt. Per ondertekenaar telt een andere club eenmaal, ook als zij meerdere keren aanklopt. De laatste drie kolommen beperken de vergelijking tot de ronde waarin de speler tekent. Een vervallen eerder bod telt alleen mee onder ‘ooit’. Een op de beslisdag ontvangen en nog geldig bod heet hier ‘laat’. De telling zegt niets over het uur van binnenkomst.

| Reeks | Getekend | Opnieuw beoordeeld na eerste bod | Andere indiener ooit | Nog een bod in laatste ronde | Ook geldig | Waarvan laat |
|---|---:|---:|---:|---:|---:|---:|
| [2.48, 23901](beslisdag/48.json.gz) | 85 | 75 | 64 | 64 | 61 | 33 |
| [35, 23901](beslisdag/35.json.gz) | 84 | 73 | 60 | 60 | 56 | 34 |
| [37, 23904](beslisdag/37.json.gz) | 101 | 90 | 67 | 66 | 64 | 35 |
| [68, 23901](beslisdag/68.json.gz) | 84 | 73 | 60 | 60 | 56 | 34 |
| [121, 23901](beslisdag/121.json.gz) | 85 | 74 | 62 | 62 | 58 | 33 |

Een herbeoordeling telt alleen als de andere club uiterlijk op de eerste bieddag al volgde en op een latere dag tot en met de tekendag voorwaarden bekeek. Dezelfde startwaarde levert overlappende carrières op. Tel de rijen dus niet op als onafhankelijke waarnemingen.

In 121 bereikten 84 van de 85 ondertekenaars een andere volger. Voor 43 was die volger er strikt vóór het eerste bod, voor 78 vóór de keuze. Bij zes snelle overeenkomsten was er geen tweede indiener. Alleen Ben Williams en Bram Koster hadden toen al op een eerdere dag andere volgers. Zij tekenden bij Rodez en Telstar. Elf andere clubs bekeken Toni Kovačić op dag 0. Ook zijn eerste inschrijving viel op dag 0. Een extra reactiedag is in deze situaties geen gegeven.

Drie spelers kwamen na een mislukte ronde terug. Voor Adrián Álvarez was het enige bod van dag 0 op dag 1 ongeldig. Een nieuwe partij meldde zich op dag 2, nog een partij op dag 3. Beide biedingen waren bij de keuze geldig. Hij tekende bij Eintracht Frankfurt, dat als eerste van die twee had geboden. De bieding van dag 0 was toen geen alternatief meer. De [aparte proef met Cádiz en PSG](loonantwoord.md) begint op kopieën met dezelfde speler. Zij herschrijft dit carrièreverloop niet.

De vijf bestanden bevatten per persoon de ingediende biedingen, de opeenvolgende vergelijkingen en de uitkomst. Overdoen met `python3 tools/mededinging49.py SIMULATIEMAP UIT.json.gz`. De invoer is telkens de oorspronkelijke meting met de in het bestand genoemde versie. `python3 tests/mededinging49.py` controleert de rondes, geldigheid en vroege volgers en vergelijkt alle personen uit de drie eerdere tabellen afzonderlijk. Dit zijn eerdere seizoensmetingen. De afzonderlijke tests met de gewijzigde markt staan in het verslag over Cádiz.

## Hoe de prijs tot stand kwam

De geschatte voorgeschiedenis van Alexandre Morin bij PSG komt uit dezelfde berekening die zijn openingsstatus bepaalde. Het is geen waargenomen seizoen in de carrière. De proef [met de oorspronkelijke voorstellen](voorgeschiedenis.jsonl) leest de interne berekening mee en verlangt daarna een volledig gelijke opening zonder meetcode. De bedragen hieronder zijn in euro’s, de ruwe geldvelden in het bestand in duizenden euro’s.

* PSG betaalde in de schatting € 77.219 per week. Alle 18 varianten strandden op de financiële toets. Bij de eerste variant van € 76.607 per week en € 295.000 tekengeld zou de club voor het volgende jaar € 2.935.447 overhouden. Het bestuur wilde meer reserve. Een kopie met € 4.015.388 extra, exact 52 oude weeklonen, kon diezelfde voorwaarden wel dragen. Dat maakt een aanbieding mogelijk, nog geen verlenging.
* Bij dezelfde driejarige vraag op de openingsdag met Real Madrid kwam de berekening uit op € 76.250 per week en € 713.000 tekengeld. Zonder de eerdere loonreferentie in de geïsoleerde vergelijking werd dat € 76.515 en € 715.000. Het verschil in totaal is € 43.340. Bij Jamal Lange en Inter gaat het de andere kant op. Met eerdere loonreferentie € 74.079 en € 945.000, zonder € 73.120 en € 933.000. De herkomst werkt via de voorwaarden. De tekst bij een vertrek legt geen extra prijsopslag op.
* Morin wees op dag 0 een benadering af op sportieve ambitie. Bij het ingediende voorstel van Real op dag 2 gaf hij tot dag 4 bedenktijd. Van de negentien andere volgers waren er zes vóór het bod en vijftien vóór de beslisdag bekend. Acht clubs die uiterlijk op dag 2 al volgden beoordeelden hem daarna nogmaals. Eén voorstel was geldig. Hij tekende bij Real voor het hierboven genoemde pakket. Dit verschilt van de losse prijsopvraag op dag 0.
* Bij Bayern was verlenging van Lange financieel mogelijk. De club gaf de beschikbare vervanger de voorkeur. Milan van Vliet kon in de voorgeschiedenis bij Helmond Sport door voor € 241 per week en € 1.000 tekengeld. Hij hield zijn opties open en tekende in proef 35 op dag 11 voor € 191 per week en € 2.000 bij Sampdoria. In de eerste jaargang zijn daar nul minuten voor hem geregistreerd.

## Na de eerste periode

| Werker | Vrij op dag 0 | Daarvan getekend t/m de jaarwisseling | Afzonderlijke ontbindingen | Uit opleiding bij jaarwisseling | Aflopend zonder aansluiting, binnenland en extern | Voorcontracten apart | Vrij bij opening S2 |
|---|---:|---:|---:|---:|---:|---:|---:|
| [2.48](vrijjaar-48.csv) | 86 | 85 | 0 | 49 | 5 en 16 | 126 | 71 |
| [Proef 35](vrijjaar-35.csv) | 86 | 86 | 8 | 52 | 8 en 20 | 132 | 82 |
| [Proef 37](vrijjaar-37.csv) | 101 | 101 | 3 | 41 | 6 en 16 | 138 | 64 |

In proef 35 tekent Arnór Skúlason op dag 28 voor Boavista en Rami Zerrouki op dag 31 voor FC Den Bosch. Van de acht ontbindingen krijgen er zes een nieuwe werkgever. Bij de opening van S2 zoeken Tomás Teixeira en Robbe Lemmens al ten minste 140 en 68 kalenderdagen. De 80 spelers die pas bij de jaarwisseling vrijkwamen hebben op dat meetmoment nul dagen kunnen zoeken. Bij een begrensde meting is de uiteindelijke wachttijd nog onbekend. Een voorcontract telt nergens mee als wachttijd.

De middelste leeftijd en kwaliteit waren in proef 35 bij de start 26,5 en 60. Bij de 88 latere vrijgaven waren ze 20 en 55,5. De opleidingen verklaren een groot deel van het leeftijdsverschil. In proef 37 vertrok David Gómez (36, niveau 44) na nul aandeel in de speeltijd bij Paris FC. Hij wilde onder de aangeboden omstandigheden niet verlengen. Het is onjuist om iedere oudere reserve dezelfde reden toe te kennen. In deze drie eerste seizoenen is bij de latere vrijgaven geen gedocumenteerde eerdere blessure met herstel vóór de vrijgave teruggevonden. Een ontbrekend medisch dossier bewijst geen blessurevrij seizoen.

Per wereld koppelt `tools/vrijejaar49.py <simulatiemap> <map met markt43-tabellen> <csv>` de personen aan beide inschrijfregisters. `tools/vrijebieders49.py <simulatiemap> <csv>` leest de beslisvolgorde. `SSL_SITE=<bijbehorende dist/site> node tools/vrijesporen49.mjs 23904 "Alexandre Morin" "Jamal Lange"` en dezelfde opdracht met `23901 "Milan van Vliet"` herhalen de berekening van het verleden. De meetproeven maakten geen wijzigingen in de drie opgeslagen werelden.

Voor **herstel** is aanvullend op dag 17 van zeven latere seizoenen gezocht. In [de medische herleiding](herstel.jsonl) zijn werkgever, vertrekdatum en laatste voorafgaande blessure uit hetzelfde seizoen vereist. Rúben Gonçalves liep in proef 7 bij Boavista in S3 op dag 157 enkelbandletsel op voor 75 dagen. Bij het faillissement op dag 172 resteerden 60 kalenderdagen. Op dag 17 van S4 was hij nog vrij, met nul resterende ziektedagen en geen lopende hervattingsfase. De zomer telt mee. Zijn vertrekreden blijft faillissement. In proef 28 was Boubacar Diatta bij zijn contracteinde al hersteld van een blessure op dag 51 van S2. Alleen de gebeurtenis en bekende vertrekreden worden getoond. De proef `eerste-stappen` controleert de weergave van onbekende herkomst, opleidingen, faillissement en ontbinding zonder uit een blessure een oorzaak te verzinnen. `ontbinding.py` zoekt Milan Hoekstra na herladen op naam en controleert de echte datum op de kaart. Herhalen met `node tools/vrijherstel49.mjs <before-2-17.v8.gz> ...`.
