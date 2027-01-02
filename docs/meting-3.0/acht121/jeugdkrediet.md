# Welke voorstellen mag Portsmouth bij de bankafweging kennen?

Portsmouth had bij de controle op dag 7 van seizoen 8 twee inzetbare spelers. Na betaling van 53 openstaande salarisposten voor trainers van samen € 63.124 zou van de aangeboden € 64.000 nog € 876 overblijven. Op dag 10 verwachtte de club € 17.790 vaste ontvangsten, € 6.415 spelersloon en € 250 trainersloon. Zonder andere transacties resteerde dan € 12.001. Pas dan leek er op tijd geld te zijn voor drie jeugdspelers.

We gebruikten drie kopieën van die ochtend in [proef 121](README.md). In twee kopieën dienden we via de gewone spelregels twee voorstellen in. Brighton bood Marcus Ellis € 125 per week, Tottenham bood Kevon Bell € 50. Beide aanbiedingen waren voor één seizoen zonder tekengeld. De beslisdata waren dag 9 en 10. De opleider kreeg in het spel geen bericht. In de derde variant hebben we de opleider alleen gemeld dat de twee voorstellen bestonden. De hoogte van de biedingen bleef privé.

| Informatie bij het bestuur | Lening in controle 248 | Lening in controle 249 | Kas na de beslissing in 249 | Open loon in 249 |
| --- | ---: | ---: | ---: | ---: |
| Geen andere voorstellen | € 64.000 | € 64.000 | € 876 | € 0 |
| Twee onbekende voorstellen | € 0 | € 64.000 | € 876 | € 0 |
| Dezelfde voorstellen gemeld | € 0 | € 0 | € 0 | € 63.124 |

In 248 viel het plan weg doordat het bestuur de geheime deadlines al kende. In 249 rekende het zonder bericht in beide gevallen op dezelfde mogelijkheid met Hill, Ellis en Bell. Het raamde € 1.000 tekengeld en € 22.436 loon over het resterende seizoen bij een aanstelling op dag 11. Bij gemelde deadlines hield het bestuur rekening met de kans dat het dan te laat zou zijn. De bankofferte bleef in alle drie de gevallen € 64.000. De beslissing van het bestuur legde geen jeugdcontract vast en wijzigde de twee andere voorstellen niet. De proef eindigt bij de kredietbeslissing. De daadwerkelijke inschrijving staat dan nog open.

De kleine regressietest in `tests/credit-alternative42.test.mjs` vergelijkt een geheim bod, een bericht aan de opleider en een uitnodiging met een eerdere of latere deadline. Hij faalde op 248 en slaagde op 249.

Voor de uitgebreidere herhaling gebruikten we de originele motor van 121 vanaf `before-8-0.v8.gz`. Bewaar de wereld vlak vóór de aanroep van `distress22` op dag 7 met `gzipSync(serialize(w),{level:1})` uit Node. Voer `node tools/jeugdkrediet49.mjs voor7.gz` uit vanuit de projectmap. Het script toetst de geldigheid van de spelstanden vóór en na elke beslissing. De SHA-256 van het meetbestand was `ba5f37640d51301d9173239453add755b4dea55ee9fc367dce55ac466ef7e9bf`, van de worker in 248 `ffc0cce926a6c06aff9689616240a5f96b0d567595d0cf087bf496c437279a39` en van de worker in 249 `fc374bb87858e5232a98b34dfa7f1f8116859deefd5c9a1441ce527293e63a3b`.
