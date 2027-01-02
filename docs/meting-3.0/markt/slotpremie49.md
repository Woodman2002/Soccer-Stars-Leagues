# Contractpremies bij de seizoenafsluiting

## Wie kreeg welke premie?

De start voor deze controle is de bewaarde ochtend van dag 172 van seizoen 1 uit proef 121. In een aparte kopie verwerkt de latere versie de laatste dag en de jaarovergang. Elke club wordt gecontroleerd met de afspraken die gelden op het moment van afrekenen, na de terugkeer of overname van huurlingen. Een nieuwe overeenkomst na de laatste wedstrijd geeft geen recht op een bonus over de voorbije periode.

De [meting](slotpremie49.json) toont per betalende club de reeds geboekte premies en de bedragen per speler in euro. In volgorde staan bij de speler zijn nummer, naam, titelbedrag, plaatsing voor Europees voetbal en promotie. Van de 272 gecontroleerde clubs boekten er 26 een of meer van die bedragen.

| Aanleiding | Afspraken met betaling | Totale last |
|---|---:|---:|
| Divisietitel | 27 | € 1.469.000 |
| Europees ticket | 62 | € 4.562.000 |
| Promotie na licentiebesluit | 44 | € 1.166.000 |
| Totaal | 133 | € 7.197.000 |

De lasten betreffen 110 spelers. Telstar boekte voor Mitchell Wilson € 15.000 vanwege de titel en € 18.000 vanwege de promotie. Bij Aston Villa kwam voor George Thompson € 171.000 voor de titel en € 102.000 voor het Europese ticket op de rekening. Aston Villa had al € 234.000 aan eerdere bonussen geboekt. Met € 213.000 aan titelbedragen en € 127.000 aan Europees geld voor twee spelers moest de jaarrekening op € 574.000 aan spelerspremies uitkomen. De berekening kwam bij iedere club uit op de geboekte last. Daarna is de jaarwisseling opnieuw opgevraagd. De kas en de afgesloten rekening van alle gecontroleerde clubs bleven gelijk. Deze vergelijking volgt de clubboeken, zonder afzonderlijke privébankrekening per voetballer.

## Premie per wedstrijd

In het [eerdere dossier van Vitesse](spelerspremies/README.md) staan 88 verschillende spelersregels uit 15 duels van seizoen 4. De [betalingen](spelerspremies/per-wedstrijd.csv) zijn opnieuw opgeteld. Onder twintig minuten was de verschijningspremie nul. Een doelpremie kwam alleen voor bij doelpunten. De twee reeksen van € 80.000 en € 28.000 sluiten samen aan op € 108.000.

Een gerichte proef gebruikt € 500 voor de opkomst en € 250 per doelpunt. Na twee doelpunten bij een volledig gespeeld competitieduel kwam er precies € 1.000 bij de spelerspremies. Het opnieuw verwerken van dezelfde wedstrijd met een losse kopie van de eerdere wedstrijdgegevens werd geweigerd, ook na herladen. De oorspronkelijke premie en de clubkas bleven gelijk. De controles in `premiepad` en `premiewaarnemer49` behandelen daarnaast 19,999 en 20 minuten, oefenvoetbal, beker, interland en de werkgever van een huurling.

## Dezelfde afspraken bij wanbetaling

De [gecombineerde verkoop](looptijdbod49.md#de-eerdere-500-en-een-volgend-recht) van € 301.000 is ook beproefd bij faillissement van een van de twee partijen. De beginsituatie is een ingediend en geaccepteerd tegenbod. De gekozen ingreep is een ongedekt tekort op dag 56, waarna de bond de normale hersteltermijn van veertien dagen toepast. De stand is daarna als bestand opgeslagen en teruggelezen.

* Bij uitval van Go Ahead Eagles als koper bleef € 150.000 als vaste vordering van FC Twente in de boedel staan. De voorwaardelijke € 11.000 was nog niet verdiend. De speler werd vrij. De uitgave werd niet nogmaals aan een opvolger toegerekend.
* Bij uitval van FC Twente als verkoper stond de curator als ontvanger van de twee facturen geregistreerd. Bij de vergelijking van de twee mogelijke promotie-uitkomsten ontving de boedel op dag 1 van het nieuwe seizoen € 150.000 of € 161.000. Een tweede verwerking leverde geen extra inkomsten op.

In beide proeven bleef het al betaalde recht van Boavista van € 500 precies eenmaal geboekt. De destijds afgesproken aanspraak van FC Twente op een volgende verkoop verviel bij de opheffing. Dit blijft een gecontroleerde proef met een opgelegde beginschuld. De uitslag zegt niets over het aantal faillissementen in een gespeelde carrière.

## Herhaalbaarheid

De meting gebruikt de worker `0a3e09a6b9545222e0577eacda07c0761d5d7efcd40ab848915c8d9c27db9191` uit de Pages-ZIP `50df658f9fcb4997d12e9d73831c52e3fae63f44f64a3efd93c981bd2449c220`. De controle van de [terugkoop door PSV](raming-terugkoop.md) is in diezelfde ZIP offline herhaald met `tests/terugkoopstand.py`. Bij 320 en 390 pixels breed en normale en dubbele letters hadden de twee onderzochte blokken geen horizontale overloop. Dag, kas en beide downloads klopten.

De eerste regel telt de bijgevoegde uitkomsten op. Voor het nameten in de spelwereld zijn ook de oorspronkelijke stand uit proef 121 en de juiste spelversie vereist.

```sh
python3 -B tests/slotpremie49.py
node --test --test-concurrency=1 tests/{premieherladen49,claimvolgorde49}.test.mjs
SSL_SITE="$SITE" node tools/slotpremie49.mjs "$PROEF121" 1 >uitkomst.json
python3 -B tests/slotpremie49.py uitkomst.json
```
