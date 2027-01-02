# Wat kost terugkeer naar de vierde divisie?

In seizoen 3 van proef 68 kon Juve Stabia dezelfde speler van club c213 huren voor € 67.000 en het volledige loon. Het verschil zat in de terugkeer naar de vierde divisie. Eén voorstel maakte dan aankoop voor € 1.565.000 verplicht. Een tweede voorstel liet de speler terugkeren bij zijn werkgever.

Op dag 3 stond € 2.122.742 in kas. Bij huur met de koopclausule verwachtte het contractplan € 1.194.838 bij de jaarafrekening en € 1.192.838 op de eerste dag daarna, vóór eventuele koop. Zelfs bij de geraamde inkomsten zou de club op die betaaldagen € 370.162 en € 372.162 tekortkomen als de voorwaarde werd bereikt. In de historische proef promoveerde Juve Stabia inderdaad. Na betaling en overige boekingen bedroeg de eindkas −€ 928.815.

## Waar de keuze veranderde

De huurder gebruikte zijn vertrouwen in de speler ook als inschatting van de kans dat aankoop verplicht werd. De prijs telde mee in verhouding tot de beschikbare middelen op dat moment. Een gat op de werkelijke betaaldag kon een waarschuwing geven, maar woog niet afzonderlijk mee in de onderlinge waardering van huuropties.

Bij een promotieclausule gebruikt de club nu dezelfde schatting uit de sportieve gegevens als bij een promotiepremie. Bij voorwaardelijke aankoop bekijkt de huurder het verwachte extra tekort bij afrekening en na de volgende opening. Een voorschot en een depot zijn al betaald. Het uitgestelde deel wordt pas op dag één verschuldigd. Het hoogste extra tekort telt eenmaal, gewogen naar risico en de kans dat de voorwaarde wordt bereikt. Voor andere prestatieclausules blijft de bestaande benadering van die kans gelden. Een eerder tekort blijft voor rekening van de al afgesloten contracten. Bij voldoende dekking vervalt het extra risico.

De club mag nog steeds bewust een koopverplichting aangaan. De toestemming, spelregels, huurprijs, loonafspraken, betaling en licentiecontrole zijn gelijk gebleven. Een vrije koopoptie kan de club laten verlopen.

## Dezelfde ochtend opnieuw

De oorspronkelijke proef is herhaald van dag 0 tot de opening van dag 17. Alle gegevens van die wereld bleken gelijk aan het bewaarde controlepunt. De tweede uitvoering gebruikt alleen voor de onderzochte onderhandeling de nieuwe kostenvergelijking. Ook speler en verhuurder moesten het alternatief zelf accepteren. De sportieve promotiekans was op die ochtend circa 61%. Bij de nieuwe weging kwam de gewone huur boven de voorwaardelijke koop uit. Beide routes lieten op dag 17 twaalf spelers en € 1.542.641 kas over. Bij de tweede ontbrak de verplichting en dus ook de zekerheid om de speler na promotie te houden. Er zijn in deze vergelijking geen latere wedstrijduitslagen of kasstanden verondersteld.

De bron en de gebruikte functieversie staan in [de twee metingen](clausule.json). Voor de tegenproef neemt het script uitsluitend de huurweging uit de nieuwe bron. De overige modules komen uit de oorspronkelijke proef. Bij latere spelwijzigingen kan dezelfde toets andere biedingen laten zien.

```sh
node tools/koopclausule49.mjs "$PROEF68" "$SITE68" dist/site "$UIT/clausule.json"
node --test --test-concurrency=1 tests/{*loan*,*huur*,marktbetalingen44,financial-response42,player-dialogue,finance-plan}.test.mjs
```

De vier gerichte tests controleren de openbare sportieve kans, de vrije optie, het depot en voorschot, gespreide betaling, een bestaande schuld en een ruim gedekte koop. De volledige groep van 113 tests slaagde op proefmotor `b36c0389263fdf1c3ce570fe7065733975415160c7315bc94b8e4d21abc90476`.
