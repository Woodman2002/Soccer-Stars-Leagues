# Koopafspraken in de gewone huurmarkt

De [waarnemer](../../../../tools/koopmeting335.mjs) volgt inkomende huur bij de 272 clubs van de speelbare competities. Een huur van een externe werkgever telt mee als een van die 272 clubs de speler huurt. De meting omvat geen contracten met een externe huurder. De [gerichte proeven](../../../../tests/koopkans49.test.mjs) laten zien wat de regels bij bepaalde omstandigheden doen. Zulke proefgevallen komen niet in de telling.

## Werkwijze

De bestaande marktbestanden bevatten de koopvoorwaarden niet. De bestanden per meetdag van [huurloop49](../../../../tools/huurloop49.mjs) bevatten eigenaar, huurder, speler, begindag en koopbedrag. Ook een plicht gebruikt het veld `option`. Daarom leest de waarnemer van iedere nieuw gepubliceerde stand de eigen lokale `laatste.v8.gz` en vergelijkt die vijf velden voor alle actieve huurspelers met de gewone dagmeting. Hij bewaart alleen het aantal, de herkomst en de koopgegevens van wie een koopbedrag heeft. Hij simuleert geen dagen en schrijft niets naar het spel of de lopende meetarchieven.

Per reeks en seizoen is de sleutel de combinatie van speler, huurder, verhuurder en eerste huurdag. Herhaalde waarnemingen tellen eenmaal. Bij een dubbele registratie van dezelfde sleutel op dezelfde dag stopt de controle. Een ondertekend contract zonder koopbedrag kan volgens [de huurregels](../../../../src/world/loans.js) geen koopplicht zijn. Een bedrag zonder direct gecontroleerde contractvorm blijft onbekend. Dat geldt ook voor een geregistreerde huur die vóór de eerste waarneming alweer eindigde.

* `optie` is de vrije keuze van de huurder. `vast` geldt bij een vaste koopdatum. De oudere onvoorwaardelijke vorm zonder aparte betalingsregel gebruikt een volledig depot.
* `voorwaardelijk` omvat het afgesproken aantal duels, promotie, een Europees ticket en de titel. Zodra de voorwaarde is gehaald blijft de oorspronkelijke contractvorm herkenbaar. `gehaald` is de eerste zichtbare meetdag met bevestiging. Sommige voorwaarden worden pas bij de jaarovergang beoordeeld en meteen afgehandeld.
* `depot`, `vooruit` en `later` zijn aanvullende kenmerken van dezelfde afspraak. De bedragen bij de contracten zijn in euro’s. Depot en betaling aan de verhuurder zijn afzonderlijke posten. Een afspraak bewijst geen latere overname of eindbetaling.
* Onder `aantallen` geeft elk paar achtereenvolgens het aantal verschillende contracten en het aantal verschillende hurende clubs. Eén club kan meer vormen gebruiken. `actief` beschrijft alleen de laatste meetdag. `dagstanden` geeft de dagen met een rechtstreeks gecontroleerde wereld. `alleen_registratie` noemt de overige ochtenden met een dagbestand. De meting ziet geen handelingen die vóór zo’n stand alweer zijn verdwenen uit zowel selectie als transferlijst.

## Eerste tussenstand

In de hoofdreeks met startwaarde 23901, rekenkern `dc51b0a8`, zijn tot en met S1 dag 153 **83 huurcontracten bij 70 clubs** zichtbaar. Op de laatste meetdag liepen er nog 67. Er waren 81 contracten zonder koopbedrag en twee vrije opties. Op dag 97, 111, 125, 139 en 153 wezen de daadwerkelijke huurcontracten telkens op dezelfde twee opties. Dit betrof Allan Correia van Gil Vicente bij Estoril vanaf dag 7 voor € 1.313.000 en Malick Krause van 1. FC Köln bij Southampton vanaf dag 17 voor € 2.898.000. Deze contracten verklaren ook alle in eerdere dagbestanden voorkomende koopbedragen. Tot deze grens was er geen vaste of voorwaardelijke koopplicht, depot of vooruitbetaling. De andere reeksen en latere seizoenen vallen buiten deze eerste stand.

## Lezen en afsluiten

Voer de opdrachten uit vanuit de projectmap. De eerste controleert de indeling en eurobedragen los van het spel. De tweede leest alle beschikbare jaren of uitsluitend de daarna genoemde reeksnamen. De derde vervangt de [compacte jaarsamenvatting](jaargangen.json.gz) voor alle reeksen en schrijft ook de JSON-regels naar het scherm.

```sh
node tools/koopmeting335.mjs --controle
node tools/koopmeting335.mjs --lees
node tools/koopmeting335.mjs --bewaar
```

De eerdere proef volgde binnen `../scratch/controle327/` de mappen `definitief` (twee volledige jaren), `zondercontact` (twee jaar zonder nieuwe partnerschappen). De tussenversie `slot336` omvat één zomer. De nieuwe meting gebruikt `slot337`, `zonder337`, `vrij717` en `vrij8921` en bewaart de uitkomst in de submap `slot337`. Hij wacht op nog ontbrekende mappen. Voor iedere nieuwe stand leest een kort proces alleen die wereld en geeft het geheugen na afloop vrij. Een al bewaard meetpunt wordt overgeslagen. Gebruik uitsluitend eigen vertrouwde meetmappen. Start bij een onderbreking één waarnemer met `node tools/koopmeting335.mjs --waak`. Indien slechts enkele reeksen lopen kunnen de namen achter die opdracht staan.

De waarnemer stopt als alle gevolgde reeksen hun volgende opening hebben bereikt. Eerder stoppen kan met `touch docs/meting-3.0/duur327/koopmeting/stop`. Verwijder dan voor een eventuele hervatting alleen dat zelf aangemaakte stopbestand. Controleer aan het eind de laatste dag, ontbrekende meetpunten en het aantal onbekende contracten per jaar voordat je de aantallen vergelijkt.

Voor de nieuwe reeks stel je vóór het meten en uitlezen de versie in. De oude gegevens blijven in de hoofdmap behouden. Ook het stopbestand hoort bij de gekozen submap.

```sh
export SSL_KOOP_REEKS=slot337
export SSL_KOOP_BUILD=c94c9ab7e9327dd9ba96972a47acc43473f6e643d2e7c1d1e9f8ab144fd0f3be
node tools/koopmeting335.mjs --lees
```
