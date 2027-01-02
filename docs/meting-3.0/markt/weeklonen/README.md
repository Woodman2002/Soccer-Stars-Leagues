# Welke bedragen worden echt afgesproken?

Het weekloon van een nieuwe speler ontstaat bij het voorstel. Dat loon gaat naar de speler, de toets van de kas en het contract. De club kan een lager bod doen dan de speler vraagt. Bestaande contracten en eigen biedingen tot op één euro behouden hun bedrag.

| Weekloon vanaf | Gebruikelijke stap |
|---:|---:|
| € 1 | € 1 |
| € 100 | € 5 |
| € 250 | € 10 |
| € 1.000 | € 25 |
| € 2.500 | € 50 |
| € 5.000 | € 100 |
| € 20.000 | € 500 |
| € 100.000 | € 1.000 |

Als binnen de onderhandelingsruimte geen gewone stap past, blijft het dichtstbijzijnde toegestane hele eurobedrag beschikbaar. De grens van de speler, de grens van de koper en de betaalbaarheid blijven afzonderlijke afwegingen. Een premie, aandeel in een huursalaris, promotieclausule of eerdere afspraak wordt volgens de vastgelegde voorwaarden betaald. Daardoor kan een werkelijk geboekt bedrag nog steeds afwijken van de tabel.

## Waarom deze stappen?

Kaatsvoetbal 18 berekent het gebruikelijke spelersloon veelal op € 10 en werkt voor een gevraagde beloning met oplopende stappen. Bij € 15 per week zou de laagste stap van € 10 het loon in één keer naar € 20 kunnen brengen. In Soccer Stars Leagues zijn zulke lage contracten mogelijk. Daarom houden de kleinste bedragen stappen van € 1 en € 5. Bij € 1.000 begint hier een stap van € 25.

De afgesproken transferprijs en het loon staan los van elkaar. In de eerste vier seizoenen van de twee eerdere reeksen 68 en 121 vonden we 2.495 reguliere transfers, 2.681 huurovereenkomsten, 24 gelichte koopopties en 2.297 transfervrije overgangen. Alle vastgelegde transfersommen, inclusief nul, waren gehele veelvouden van € 1.000. Een transfervrije speler kan wel tekengeld ontvangen. De cijfers betreffen de overgangen, niet de afzonderlijke betalingen van termijnen, percentages of tekengeld.

De vergelijking met Kaatsvoetbal gebruikt de meegeleverde versie 18.0 b2. De relevante afwegingen staan in `game-core.js` bij `k80Wage`, `k80Demand`, `k17Rond` en `k17Vraagloon`, en in `k13transfer.js` bij `aiLoanFor`. Het bronarchief heeft SHA-256 `239728f41b2695570a53e410e7514c331853b497cd9e79fe0654a3e80c7aa14a`.

## Vijf paren oorspronkelijke en gewijzigde starts

| Groep | Identieke spelers | Eerder per week | Nieuw per week |
|---|---:|---:|---:|
| Klasse 1 | 2.887 | € 49.057.957 | € 49.055.560 |
| Klasse 2 | 2.838 | € 16.596.473 | € 16.594.175 |
| Klasse 3 | 2.793 | € 8.282.584 | € 8.280.385 |
| Klasse 4 | 2.777 | € 4.112.188 | € 4.111.907 |
| Wachtkamer | 668 | € 501.232 | € 501.063 |
| **Speelbare clubs samen** | **11.963** | **€ 78.550.434** | **€ 78.543.090** |
| Buiten de speelbare competities | 5.197 | € 29.233.493 | € 29.232.965 |

Dit zijn de werkelijk vastgelegde weeklonen bij de start van de werelden 23901 tot en met 23905. Bij de speelbare clubs veranderden 11.310 lonen, met samen € 7.344 minder per week. De grootste individuele verandering bij dezelfde speler was kleiner dan 2%. Een grens voor toekomstige onderhandelingen volgt hier niet uit. De beginlonen, persoonlijke vragen en nieuwe voorstellen kunnen ook andere keuzes op de arbeidsmarkt uitlokken.

In de twee gevallen hieronder accepteerde de buitenlandse werkgever nu een extra contract bij dezelfde speler, rolverdeling en afweging. De loonlast woog minder zwaar. Beide extra spelers staan buiten de vergelijking van dezelfde contracten in de tabel.

* Yeferson Borges in Costa Rica kreeg in wereld 23903 een contract voor € 2.175 per week. De werkgever zag eerder af van € 2.186.
* Ardian Hasani in Albanië kreeg in wereld 23905 een contract voor € 2.650 per week. De werkgever zag eerder af van € 2.664.

## Onderhandeling en controle

* In de proef met 600 contractvarianten bleven alle openingen binnen de waardering van de club. Er volgden 574 persoonlijke akkoorden. De club kan daarna nog afzien van een te dure overeenkomst.
* Bij zowel een nieuwe aanwinst als een verlenging bleef een door de manager ingevoerd weekloon van één euro boven de vraag bij ondertekening ongewijzigd.
* Bij 42 voorstellen aan eigen jeugdspelers deed de club een eigen openingsbod. Kortrijk kreeg bij Louis Michiels op dag 5 een afwijzing voor drie jaar tegen € 700 per week. Het volgende aanbod voor twee jaar tegen € 690 werd op dag 10 aangenomen.
* Voor de reeds begonnen carrière van wereld 23901 zijn de vier oorspronkelijke starts en de twee aanstellingen uit de [huurproef bij ADO](../../../markt-vergelijking-3.0.md) bewaard in `tests/beginstanden/startloon49.json.gz`. De controles op bestaande afspraken gebruiken deze echte beginstand. De controles op nieuwe afspraken starten ook nieuwe carrières.

De twee rekenversies zijn als afzonderlijke proeven bewaard. De gedeelde spelersmodule zit ook in de bundel voor de wedstrijdberekening. De controlewaarden van die bundel verschillen daardoor. Deze meting vergelijkt begincontracten en heeft geen wedstrijduitslagen onderzocht.

[Bronnen](bron.csv) · [Lonen per groep](groepen.csv) · [Stappen per wereld](stappen.csv) · [Gewijzigde keuzes](keuzes.csv) · [Overgangen](overgangen.csv)

## Herhalen

Gebruik de twee gebouwde sites uit de bronvermelding en de ongewijzigde reeksen 68 en 121. In de controles op de spelcode volstaat de actuele gebouwde versie.

```sh
mkdir -p meting/voor meting/na
node tools/weeklonen49.mjs "$VOOR" meting/voor 23901 23902 23903 23904 23905
node tools/weeklonen49.mjs "$NA" meting/na 23901 23902 23903 23904 23905
python3 tools/weeklonen49.py meting docs/meting-3.0/markt/weeklonen
node tools/transferbedragen49.mjs "$BRON" docs/meting-3.0/markt/weeklonen/overgangen.csv
python3 tests/weeklonen49.py
node --test tests/weekloonstap49.test.mjs tests/loonvorming49.test.mjs
```
