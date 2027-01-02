# Welke clubs kunnen een vrije speler benaderen?

Rami Zerrouki wilde met alle 272 clubs praten. Hij vroeg € 33 per week en geen tekengeld voor drie jaar. Bij 240 clubs kwam het bod op zijn lijst. Bij de overige 32 hield de bank het tegen. De speler zelf had bij geen enkele club bezwaar.

Deze uitkomst geldt voor een nieuwe carrière met startwaarde 23901, dag nul, versie 3.0 en rekenkern `40ecdd63`. Elke keer bestuurt de gebruiker één andere club. De speler is degene met het laagste loon op de vrije markt bij die start. Het spel kent deze selectie voor het onderzoek niet.

## Waarom de bank een bod van nul euro tegenhoudt

Alle 32 geweigerde clubs stonden bij de start rood. Er gold geen afzonderlijk transferverbod. De bank telt de competitie-inkomsten pas mee na de inschrijving. Zelfs zonder directe betaling zou de kas dus nog onder de toegestane grens blijven. De melding benoemt nu de roodstand en het belang van de inschrijving. De 272 uitkomsten bleven gelijk aan die van de voorafgaande meting met rekenkern `a8fadd22`.

In een afzonderlijke [grensproef](grens.jsonl.gz) is elke weigering vanuit een nieuwe carrière gereproduceerd. Daarna is uitsluitend in die test de kas op precies € 0 gezet. Alle 32 clubs konden nu hetzelfde bod doen. Bij [Excelsior](../../../../tests/roodstandbod49.test.mjs) werd ook de vergelijking met € 1.000 tekengeld getest. Dat bedrag kon de club met een lege kas niet betalen. De test geeft geen geld aan clubs in het spel.

## Waar de speler zelf afhaakt

In dezelfde carrières is ook de vrije speler met het hoogste loon gevraagd naar zijn voorwaarden. Ben Moore wilde bij 132 clubs wachten op betere sportieve vooruitzichten en vond bij 104 het competitieniveau te laag. Van de overige 36 konden vier de directe betaling niet dragen. Bij 32 was er ruimte voor een bod. De proef verstuurde het dure bod uitsluitend bij een bekende weigeringsgrond om te controleren of de normale verzendroute die beslissing respecteert.

Een open bod legt geen speler vast. De [272 dossiers](biedingen.jsonl.gz) bevatten de bedragen, beslissing van de speler, financiële toets en uitkomst van het goedkope bod. Bij ieder open bod zijn een dubbele verzending, de vrije status van de speler, de selectie en het kassaldo gecontroleerd. De [afzonderlijke proef bij topclubs](topclubs.md) loopt door tot de mogelijke ondertekening.

## Herhalen

Gebruik de uitgepakte ZIP als `SSL_SITE` of de identiek gebouwde map `dist/site`. Voer de [proef](../../../../tools/clubtoegang49.mjs) uit vanuit de projectmap.

```sh
node tools/clubtoegang49.mjs 23901 > biedingen.jsonl
node tools/clubtoegang49.mjs 23901 biedingen.jsonl > grens.jsonl
```
