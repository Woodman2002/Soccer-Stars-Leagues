# Wat kan de club op de eerste betaaldag dragen?

De [proef met vijf verschillende clubs](../tests/standplaatsen27.test.mjs) gebruikt de spelregels voor contracten, inschrijving, loon en krediet. Alle bedragen in deze tabellen zijn euro’s. Rechten en spelersloon zijn jaarbedragen op dag 0. Het recht kan nog vervallen bij de inschrijving. De twee laatste kolommen zijn de werkelijke betalingen van de eerste loonronde op dag 3. De licentie kost iedere club € 2.000. Bij de oprichting is dit bedrag al in de kosten van dag 0 verwerkt.

| Situatie | Kas | Schuld | Spelers | Rechten | Spelersloon | Spelers op dag 3 | Trainer op dag 3 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Oostende, bestaande wachtclub | 26.309 | 0 | 8 | 34.000 | 40.976 | 788 | 38 |
| Deinze, gedegradeerd | 180.075 | 0 | 8 | 33.000 | 71.708 | 1.379 | 77 |
| Knokke, gebleven in vierde divisie | 72.562 | 0 | 10 | 99.000 | 109.512 | 2.106 | 135 |
| Olympia uit Leiden, zelf opgericht | 2.494.000 | 0 | 0 | 0 | 0 | 0 | 58 |
| Tubize, na intrekking en doorstart | 5.000 | 5.000 | 7 | 34.000 | 32.344 | 622 | 58 |

Deinze had op de vierde trede € 69.000 aan rechten. Na degradatie daalt dat naar € 33.000. Alle acht doorlopende spelerscontracten zijn per persoonsnummer en per weekloon gecontroleerd. De kosten blijven € 71.708 per jaar. De raming van de exploitatie bedraagt bij de opening € 2.736 en het onderhoud € 46.999. Bij Knokke gaat het om € 27.164 en € 4.000. Het verschil in kosten is dus breder dan alleen de plek in de piramide.

Voor de oprichting is een gecontroleerd privétegoed gebruikt. De oprichter betaalt € 2.700.000, waarvan bij de opening € 206.000 aan oprichtingskosten is besteed. De club begint in een gekozen opbouwjaar zonder spelers. Alleen Tubize krijgt na de uitspraak en de afwikkeling zeven betaalde jaarcontracten. Het nieuwe krediet vraagt € 2.000 aflossing en € 275 rente. De onbetaalde vorderingen op de oude boedel blijven apart bestaan. Zie ook [de gevolgen van intrekking](afwikkeling-3.0.md).

Op dag 20 van dezelfde Belgische overgang heeft Knokke 14 duels op de kalender en € 12.636 spelersloon betaald. Bij Deinze gaat het om 15 duels en € 8.274. Oostende laat vier contracten doorlopen, mist de controle en betaalt toch € 1.356 zonder kalender. De proef laat de zesde loonronde nogmaals verwerken en vergelijkt bij alle drie de clubkas en de twee loonposten. Geen bedrag wordt dubbel geboekt.

De sportieve invoer houdt buiten de twee Belgische wachtkamerduels de volgorde van de groepen vast. Dit toetst het gevolg van degradatie onder dezelfde omstandigheden. De proef voorspelt niet wie in een volledig uitgespeeld seizoen zou degraderen. Startwaarde 23901, bij de oprichting 24211.

## Dezelfde regels voor PSV en Oostende

Eerst lopen de echte betaaldata tot en met dag 20, met inschrijving op dag 17. Daarna veranderen alleen de in deze proef genoemde posten op afzonderlijke kopieën. Het bestuur beheert in beide gevallen de financiering. De trainer doet de spelerszaken.

| Proef | PSV | Oostende |
|---|---:|---:|
| Dag 21, tijdelijk rood | 1.000 | 1.000 |
| Opeisbare ontvangst op dag 22 | 1.761.000 | 23.000 |
| Kas na die ontvangst | 1.760.000 | 22.000 |
| Aparte kopie op dag 23, zevende spelersloon open | 86.374 | 788 |
| Opgenomen door het bestuur op dag 24 | 87.000 | 0 |
| Zonder de transfertermijn, loon nog open | 0 | 788 |
| Met de transfertermijn, loon nog open | 0 | 0 |
| Afzonderlijke toets op dag 21, verhaalbare waarde | 67.129.053 | 406.032 |
| Tekort dat de laatste hersteltermijn start | 67.129.054 | 406.033 |

**Tijdelijke minstand.** De ontvangst is een gecontroleerde termijn bij een tegenpartij met voldoende eigen geld. De omvang volgt uit de grootste van twee gaten, tot de eerstvolgende loonronde en tot de jaargrens, naar boven afgerond met € 1.000 marge. Zonder de termijn ontbreekt dekking. Met de termijn kan het bestuur wachten. Na ontvangst staat de club positief. Er volgt geen laatste hersteltermijn.

**Verlopen loon.** De zevende spelersloonpost wordt afzonderlijk opeisbaar gemaakt bij een lege kas. Een toekomstig bedrag voldoet die post nog niet. Bij PSV leent het bestuur op dag 24 al vóór de transferafrekening. Zonder die afrekening resteert € 626. Bij ontvangst van precies € 86.374 resteert € 87.000, met een even grote nieuwe schuld. Bij Oostende blijft zonder betaling € 788 open. Met de werkelijke betaling is het loon voldaan en resteert geen kas. Een gemist loon is dus onmiddellijk opeisbaar. Het is op deze dag geen uitspraak tot intrekking.

**Structurele ongedekte schuld.** De proef vraagt de motor hoeveel op deze dag verhaalbaar is. Dit omvat onder meer de verkoopbare bezittingen en de resterende getekende ontvangsten. De waarde is geen direct besteedbaar geld. Bij een tekort dat exact die waarde bedraagt, komt er geen laatste hersteltermijn. Bij één euro meer krijgen beide clubs op dag 21 een transferverbod en tot dag 35 om de dekking te herstellen. Zelfs de volledige al meegetelde mogelijkheden dekken het tekort dan niet. De proef laat verdere transacties achterwege. Op dag 34 is de club nog actief. Op dag 35 volgt de intrekking. Dit zijn opgezochte grensgevallen. Gebruik voor de werkelijke frequentie de [afgesloten jaarrekeningen](financiele-ontwikkeling-3.0.md).

## Herhalen

Voer na `python3 tools/build.py --release` de opdracht `node --test --test-concurrency=1 tests/standplaatsen27.test.mjs` uit. De proef drukt ook de eerste betalingen per club en de uitkomsten met en zonder termijn af.
