# Wanneer kiest Álvarez voor Cádiz?

## Twee echte werkgevers, een gecontroleerde proef

In de [gevolgde carrière](README.md#wie-kon-op-de-beslisdag-echt-meedingen) tekende hij bij Eintracht Frankfurt. De proef hieronder gebruikt kopieën van een nieuwe wereld met startwaarde 23901. De clubs en de 33-jarige transfervrije Adrián Álvarez komen uit het spel. We leggen de voorstellen voor om te meten hoe de speler daarop reageert. De proef voorspelt niet hoe vaak die clubs uit zichzelf zo zouden bieden.

Op dag 2 is zijn speelsterkte 91. Hij hecht veel waarde aan speelminuten. Bij Cádiz, vierde klasse en ploegsterkte 63, heeft hij uitzicht op vrijwel alle minuten. Bij Paris Saint-Germain, hoogste klasse en 93,6, is dat ongeveer een derde. Een hogere belofte verandert daar zijn werkelijke concurrentie niet. Zijn waardering van de sportieve kansen zit al in de waardering van het contract. Bij de vergelijking van pakketten wordt speeltijd geen tweede keer bijgeteld.

Cádiz krijgt in de proef € 22 miljoen in kas. Het biedt € 75.000 per week, drie seizoenen en € 1.310.000 tekengeld. PSG biedt € 55.000 per week, drie seizoenen en € 317.000 tekengeld. Het tekengeld staat vooraf vast, ook wanneer een andere rol of duur normaal tot een nieuwe offerte zou leiden. Elke rij begint opnieuw bij deze basis.

| Enige wijziging | Resultaat met twee zelfstandig reagerende clubs |
|---|---|
| Geen | Cádiz voor € 75.000 per week op dag 2 |
| Cádiz heeft zijn echte € 369.670 | De aanbetaling past niet. PSG voor € 55.000 |
| Cádiz heeft € 40 miljoen | Cádiz voor € 75.000 |
| Cádiz biedt € 50.000 | Cádiz gaat akkoord met de vraag van € 69.520 |
| Cádiz biedt € 65.000 | Dezelfde tegenvraag en uitkomst |
| Cádiz wil € 90.000 bieden | Dit plan komt niet door de financiële toets. PSG voor € 55.000 |
| Cádiz biedt één seizoen | Cádiz voor € 75.765 |
| Cádiz biedt geen tekengeld | Cádiz voor € 77.917 |
| PSG belooft de grootste rol | Cádiz voor € 75.000 |
| PSG biedt € 44.000 | Cádiz voor € 75.000 |
| PSG biedt € 70.000 | PSG voor € 70.000 |
| Twee extra geïnteresseerde clubs | De speler wacht tot dag 3 en kiest Cádiz voor € 75.000 |

De salarisvraag hangt ook af van het andere voorstel. Dat maakt het precieze privébod niet openbaar. Bij € 70.000 van PSG vraagt Álvarez aan Cádiz € 90.012. Instemmen garandeert geen ondertekening. Het geheel is opnieuw aan de financiële voorwaarden gebonden.

## Wat de dubbele controle aan het licht bracht

In de eerste versie kon een bespreekbaar voorstel bij een computerclub afvallen zonder loonvraag. Een mens kon zelfs na een onbespreekbaar openingsloon nog een tegenvraag krijgen. Bij twee door de gebruiker bestuurde clubs kon bovendien de volgorde beslissen wie als eerste verbeterde of tekende. De vergelijking leest nu eerst de pakketten voordat reacties de uitkomst veranderen. Een club kan een eigen loonvraag krijgen, een te laag voorstel kan ook meteen afvallen. Er is geen vaste wachtdag toegevoegd.

Bij € 50.000 en € 65.000 kiest de speler ook bij gelijk gehouden clubs en trainers onder menselijk beheer voor Cádiz als het kantoor de gevraagde € 69.520 aanvaardt. Bij geen antwoord wint PSG. Omkeren van de volgorde van indiening gaf per variant dezelfde uitkomst. In een apart nieuw spel waarin de trainer van Cádiz al bij het aanmaken wordt aangesteld, bedraagt de concurrerende vraag € 69.526. Na aanvaarding in de offline ZIP resteert € 20.682.000 in kas. Tweemaal exporteren toont één inschrijving, één premie en geen afschrijving bij PSG.

Ook bij een al verstuurde gewone loonvraag moet een later bindend bod het juiste einde op de kaart zetten. In de dubbele rol stond eerst dag 9 op de kaart en besliste de speler op dag 2. Na herstel verscheen in beide rollen op 7 juli de waarschuwing en verwees deze naar de kaart met 7 juli als uiterste dag. De oorspronkelijke loonvraag bleef staan. Een voorstel van één euro per week vervroegt de beslissing niet. Bij een besluit op een latere ochtend kan de andere club reageren tot en met de voorafgaande dag. De test controleert na herladen ook geen antwoord, onvoldoende kasgeld en verlies van de meerderheid.

## Drie seizoenen later

Dezelfde eenjarige offerte is op de werkelijke openingsstanden van jaar 1 en 4 uit reeks 121 doorgerekend met hetzelfde vrije spelersprofiel en dezelfde tijd zonder club. Dit is een afzonderlijke beoordeling. De werkelijke speler blijft bij zijn werkgever. De kwaliteiten hieronder zijn gemiddelden van de teams.

| Club | Klasse | Sterkte | Speler wil praten | Geld bij de gevraagde voorwaarden |
|---|---|---|---|---|
| Burnley | 3 → 2 | 68,6 → 74,6 | nee → ja | ja → ja |
| Beveren | 2 → 1 | 61 → 68,2 | nee → nee | nee → ja |
| RKC Waalwijk | 3 → 1 | 56,4 → 62,6 | nee → nee | nee → nee |
| Bristol City | 4 → 4 | 61,6 → 69,2 | nee → nee | nee → ja |
| Cádiz | 4 → 4 | 63 → 67,8 | ja → ja | nee → nee |
| PSG | 1 → 1 | 93,6 → 93,2 | ja → ja | ja → ja |

De bereidheid veranderde bij Burnley. Bij Beveren verbeterden klasse, selectie en kas, maar wilde Álvarez nog wachten op een sportief passender club. De laatste kolom is de eerste financiële toets. Deze offertes zijn geen ondertekende contracten.

## Herhalen

- `node tools/vrijeafweging49.mjs SIMULATIEMAP_121` schrijft de [proefgegevens](loonantwoord.jsonl). De invoer bevat de openingsdag en het afgesloten derde seizoen. In de proef betekent `bestAiBefore` de voorlopige koploper onder de zelfstandig reagerende bieders. Het menselijke kantoor zit daar niet bij.
- `python3 tests/vrijeafweging49.py` vergelijkt elke ingevoerde voorwaarde, herleidt de betalingen en controleert de jaren afzonderlijk. `python3 tests/mededinging49.py` vergelijkt de echte beslisrondes.
- `node --test tests/{loonantwoord49,laatsteloon49,loonkalender49,volgtijd49,free-clock42,free-deadline42}.test.mjs` controleert onder meer de volgorde van beide kantoren, de buitenlandse concurrent, de uiterste dag en het verval. `python3 tests/loonantwoord49.py` en `python3 tests/volgtijd49.py` proberen de schermen in de offline ZIP.
