# H-A03 · Wie beslist over een huurcontract?

## De laatste antwoorddag

In de oorspronkelijke proef begint dag 85 onvoorbereid. De korte huur van Daan Prins eindigt op dag 86. In de eerste ochtendronde komt bij PSV als verhuurder of Feyenoord als huurder een voorstel binnen om de huur vandaag in overleg te beëindigen. De knop om één dag verder te gaan liet diezelfde dag verstrijken. In beide richtingen kwam de test uit op dag 86, toen er niets meer te beslissen was.

De kalender stopt nu bij een nieuw, nog geldig huurvoorstel dat vandaag afloopt. Na de eerste stop mag de gebruiker de termijn gewoon laten verstrijken. Het contract eindigt dan op dag 86. In de afzonderlijke proef met instemming op dag 85 betaalt PSV de afgesproken halve huursom van € 4.000 terug aan Feyenoord. Weigeren verplaatst geen speler en geen geld. Een tweede antwoord lukt niet. Na verkoop van de meerderheid van 51% naar 50% verdwijnen de actie in de brief en de kalendertermijn. Het oude kantoor kan het voorstel ook niet meer namens de club afwijzen.

## Twee functies, twee clubkassen

De spelmotor registreerde de uitnodiging al bij de juiste club. De bevestiging, de terugkeer en de uitvoering van een koopplicht konden bij de andere werkgever terechtkomen. Die berichten volgen nu het clubnummer van de betrokken partij. Bij gelijktijdige terugkeer krijgt elk kantoor de eigen speler te zien. Als een oude afspraak door zeggenschap over beide clubs vervalt, krijgen beide clubs eenmaal bericht. Op het overzicht en in de maandkalender staat bij elk bericht om welke club het gaat. Het depot wordt één keer teruggeboekt. Bij het al dan niet halen van een Europees ticket volgt ook een bericht over de uitvoering of de terugbetaling.

| Getoetste afspraak | Bij ondertekening | Bij overname | Volgend seizoen op dag 1 |
|---|---:|---:|---:|
| PSV koopt voor € 3.592.000 | € 1.796.000 voorschot | € 898.000 | € 898.000 |
| PSV koopt voor € 3.592.000 bij een Europees ticket | € 1.796.000 in depot | € 898.000 | € 898.000 |
| PSV koopt in een andere proef voor € 3.000.000 | € 1.500.000 in depot | € 750.000 | € 750.000 |
| Feyenoord ontvangt voor die laatste verkoop | € 0 | € 1.950.000 netto | € 750.000 |

De huursom van € 48.000 staat in deze proeven los van de koop. Bij levering van de laatste speler ontvangt Feyenoord het depot en de eerste betaling. Van die € 2.250.000 gaat € 300.000 naar de vorige club. De koper ziet de eigen betalingen. De verkoper ziet de afdracht en de eigen netto-ontvangst. De offerte aan de verkoper toont geen toekomstig loon of rol bij de koper. Wordt het Europese ticket gemist, dan komt het depot of voorschot terug en ontstaat geen latere termijn. Bij een geladen overeenkomst met beide zekerheden vermeldt de terugbetaling ook beide bronnen.

Bij een vrije koopoptie van € 3.000.000 kan de computerkoper op de laatste dag wel kopen met voldoende ruimte. Bij een negatieve kas van € 2.000.000 laat dezelfde koper die optie verlopen. De speler keert dan terug naar zijn werkgever.

## Herhalen en begrenzen

- `python3 tests/huurbrief49.py` haalt de spelmotor en interface uit de gebouwde Pages-ZIP, voert elf gerichte tests uit en opent zeven opgeslagen situaties offline in Chromium. De controles gebruiken 320 en 390 pixels. Het scherm van de verhuurder begint ook vóór ondertekening bij de offerte.
- `tests/huur44.test.mjs`, `tests/marktrecht31.test.mjs` en `tests/inbox45.test.mjs` controleren onder meer opzegrecht, een ontoereikende kas, geweigerde toestemming en de bevoegdheid na een clubwissel.
- `tests/marktkeuze49.test.mjs`, `tests/eindbesluit31.test.mjs`, `tests/termijnaankoop49.test.mjs` en `tests/clausulebedragen42.test.mjs` bestrijken de koopkeuze bij de gebruiker, de betaalplicht na overdracht, afkoopsommen, tegenbiedingen, degradatie en promotie.
- `tests/finance-freedom.test.mjs`, `tests/huurpremie45.test.mjs` en `tests/huurterug49.test.mjs` controleren de betaalvormen, deelnames, promotie, Europees ticket, titel, doorverkoop en vrijgave.

De nieuwe gerichte gevallen gebruiken start 123. De proef legt onder meer het aantal resterende spelers, een loon en de gemiste minuten vast. De verkoop van de meerderheid gebruikt een verstreken bezitstermijn. De jaaruitkomst en de sluiting van een club worden rechtstreeks aan de afrekening aangeboden. Het zijn controles van de uitvoering bij gegeven omstandigheden. Ze meten geen aantallen faillissementen of contractkeuzes in vrije seizoenen.
