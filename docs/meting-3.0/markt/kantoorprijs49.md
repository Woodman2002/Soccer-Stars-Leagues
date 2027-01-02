# H-A07 · Welke informatie verandert een vraagprijs?

## Twee kantoren, dezelfde verkoop

Bij startwaarde 23901 vroeg Ajax voor Finn Janssen € 1.468.000 via het ene kantoor en € 1.477.000 via het andere. De verkoper, de speler en de beoogde koper Feyenoord waren identiek. Jovan Simić van FC Twente stond via het ene kantoor te koop voor een openingsvraag van € 1.708.000. Via het andere verdween hij van de verkooplijst en werd de openingsvraag € 1.738.000.

De verkoper telde mogelijke vertrekkers aan de hand van biedingen op beide kantoren. Bij het beoordelen van één verkoop corrigeerde hij vervolgens alleen een deel van de berekening en alleen voor het zichtbare kantoor. Zo kon de speler waarvoor hij een prijs moest noemen zelf een tweede tekort veroorzaken. Bij FC Groningen liep de vraag voor Mees de Boer zelfs zonder wissel van kantoor op van € 2.321.000 naar € 2.322.000.

De verkoper berekent de bezetting nu zonder de open voorstellen voor de betrokken speler. Biedingen op andere spelers blijven meetellen. De algemene personeelsplanning blijft rekening houden met alle aanstaande vertrekken. Een uitvoerbaar concurrerend bod kan de verkoper nog steeds tot een tegenbod bewegen. Een zaakwaarnemer kan een eerdere belangstellende bellen zonder het voorstel door te geven.

De [vergelijking](../../../tools/kantoorprijs49.mjs) gebruikt voor elke speler afzonderlijk een opening van PSV van € 0 transfersom en € 1 per week. Alleen verzonden voorstellen zonder aanvaardbaar bod tellen mee. De proef vergelijkt de openingsvraag, de verkooplijst en de vervangingseis bij achttien andere clubs. Iedere rij komt uit een apart proces. De drie soorten verschillen kunnen overlappen.

| Startwaarde | Verzonden | Verschil tussen kantoren vóór | Verschil binnen één kantoor vóór | Verkoopstatus gewijzigd vóór | Verschillen na herstel |
|---|---:|---:|---:|---:|---:|
| 23901 | 130 | 79 | 3 | 1 | 0 |
| 23903 | 154 | 115 | 4 | 1 | 0 |
| 123 | 148 | 114 | 5 | 6 | 0 |

Dit zijn proeven van de biedroute. Er is geen transfersom betaald en er zijn geen wedstrijden gespeeld. De aantallen geven geen frequentie van prijsverschillen in gewone carrières.

## Wie mag een speler nog volgen?

Een club met een actief transferverbod telde bij de wekelijkse waardering van Boaz Kuipers nog mee. De zaakwaarnemer meldde geen belangstelling. Toch steeg de marktwaarde van € 8.229.000 naar € 8.302.000 en verscheen de speler op de transferpagina met een lege regel voor interesse. De waardering en de lijst volgen nu dezelfde bereikbare contacten als de zaakwaarnemer. Zolang de belangstelling zelf nog geldig is, kan de club na opheffing van het verbod terugkomen. Bij Kuipers verschijnen dan de clubnaam, de waarde van € 8.302.000 en een nieuwe loonvraag van € 15.000 per week in plaats van € 14.800.

De [zes controles](../../../tests/kantoorprijs49.test.mjs) toetsen ook een hervatte wereld, twee geldige biedingen op ploeggenoten en de transferpagina met afgeschermde onderhandelingen. De eerdere pagina raadpleegde daarvoor dossiers van derden. De proef vond geen rechtstreeks getoond privéloon. De bestaande [marktproeven](../../../tests/privemarkt44.test.mjs) controleren onder meer de anonimiteit van het openingsbod, belangstelling per werkgever en het vervallen van een uitnodiging zodra de dekking wegvalt.

## Herhalen vanuit de projectmap

```sh
python3 tools/build.py
node --test --test-concurrency=1 tests/{kantoorprijs49,privemarkt44,biedruimte42,sealed-offers42,redactie32,markt-hercontrole44,verkoopbod49,verkoopprijs45,free-agent42,krediet-markt44}.test.mjs
for seed in 23901 23903 123; do node tools/kantoorprijs49.mjs "$seed"; done
```
