# Een andere rol uitleggen

In Kleedkamer kan de trainer bij Speeltijd de verwachting voor de rest van het seizoen met de speler bespreken. Wie door een aankoop plek verliest, kan nu rechtstreeks vragen hoe zijn beoogde rol bij zijn contract past. De speler kan het met de trainer oneens blijven. Een open verzoek verdwijnt niet door alleen de raming voor te lezen. De keuze legt geen contract vast, verhoogt geen vertrouwen en lost geen bestaand conflict op. De eerste uitleg blijft te lezen in de gesprekshistorie. Herhalen van dezelfde toelichting op dezelfde dag voegt geen tweede regel toe.

## Wat de trainer ziet

De staf rekent met de huidige selectie en het bestaande programma. Een extra concurrent kan de verwachte minuten drukken. De trainer kan daar een andere voorkeur tegenover zetten via Selectie, Groep en Beoogde rol. Die voorkeur weegt al mee in het advies voor de opstelling. Er ontstaat geen tweede contractrol of extra speelplaats.

De raming noemt het seizoen, de minuten, het aantal inzetbare duels en het aandeel van die inzetbare tijd. Het gesprek noemt het gemiddelde per inzetbaar duel. Bij vijf spelers en schorsing tot dag 45 vallen de gemiste wedstrijden buiten deze noemer. In de duels daarna resteerde in de proef 90 minuten per inzetbaar duel. Bij een schorsing voor de hele resterende kalender en op dag 172 vervalt de keuze voor deze uitleg. Een raming voor volgend seizoen komt hier niet in de plaats van een resterende kans bij de huidige werkgever.

## Tegenproeven

- Bij PSV gaf de trainer Boaz Kuipers de beoogde rol van reserve. Zijn contract vermeldde sterspeler. De staf zag genoeg ruimte om gemiddeld 90 minuten per beschikbaar duel te spelen. Een eerste uitvoering liet hem ten onrechte vragen hoe hij vaker kon spelen. Nu vraagt hij waarom de trainer hem een kleinere rol geeft terwijl de staf nog vaak op hem rekent.
- Op hetzelfde scherm is een voorstel voor 227 minuten besproken en expliciet bevestigd. Na offline hervatten en opnieuw bespreken bleef die afspraak ongewijzigd. De tekst onderscheidt een concept, een voornemen en overeengekomen minuten. In een aparte proef bleven na 22,5 gespeelde minuten nog twee beschikbare duels over. Die twee duels begonnen na het gesprek niet opnieuw.
- Bij een huurspeler bleef het oorspronkelijke doel van 55% bewaard. Na een afzonderlijke toezegging aan de verhuurder noemde de speler de nieuwe toezegging vanaf het overleg. In beide gevallen bleef de volledige overeenkomst gelijk.
- Een open bod van een andere club met een afwijkende rol bleef met dezelfde voorwaarden open. Een voorcontract van een ploeggenoot veranderde de huidige kalender niet. Bij een eigen vastgelegde overstap beperkte de trainer de uitleg tot de overstap. Na ontslag was dit gesprek niet meer beschikbaar.
- De aanvoerdersvolgorde maakt ook het onderscheid duidelijk tussen een vervanger bij uitval en de keuze van een leider wanneer geen vaste aanvoerder is benoemd.

## Reproductie

Na `python3 tools/build.py --release` werken `node --test --test-concurrency=1 tests/kleedkamer11.test.mjs tests/rolgesprek11.test.mjs tests/loopbaan49.test.mjs tests/redactie32.test.mjs`, `python3 tests/rolgesprek11.py`, `python3 tests/afspraken49.py` en `python3 tests/selectieproef.py`. De browserproef gebruikt de offline geïnstalleerde Pages-ZIP, toetst de inhoud en de breedte van het gesprek en vergelijkt de geëxporteerde afspraken, rollen en vertrouwensscore vóór en na het gesprek. Deze proeven controleren de gesprekskeuze van 11-20. De loopbanen en werkelijke speelminuten van versterkingen vereisen daarnaast de meting uit gespeelde seizoenen.
