# H-022 · Een betaald jeugdrapport na de doorstart

Bij Tubize veranderde in één gerichte proef de tweede reis het licentiebesluit. Met één rapport hield de club € 42 over. Met twee rapporten kwam ze € 400 tekort. De commissie vond geen dekking en verklaarde de club failliet. De proef houdt alle overige keuzes gelijk. Ze verklaart daarmee het effect van de uitgave in deze opstelling. Of betere informatie in de oorspronkelijke tien seizoenen ook tot andere contracten of inkomsten had geleid, blijft onbekend.

## Wat de oorspronkelijke code toelaat

In 2.42AE (`e653bd9`) behield de herstartende club de oude actie `bankrupt`. In `src/world/career.js` sloeg de hele jeugdronde `talent29.review` zo'n club over. Ook de gewone ontdekking van leerlingen bij een andere club was afgesloten. De gerichte studie vanuit de reguliere transfermarkt kon intussen wél worden betaald. Bij terugkeer verwierp `reviewAI` de bevindingen. Voor de laatste ronde contracten zie ook `finalReview42` in `src/world/market.js`.

De gerichte onderzoeken gebruiken dezelfde `aiObserve` en dezelfde kasboeking. `missions29` is de uitsplitsing van de reissom binnen `projects`. De historische € 8.840, € 9.637 en € 4.420 voor scouting zijn dus geen bewijs dat de drie clubs dit bedrag aan de externe jeugdronde besteedden. De boekhouding splitst het soort kandidaat niet uit. De afzonderlijke spelerslijsten bij die uitgaven ontbreken.

In de bewaarde versie 2.43 (`cf67acc`) opent `openRestarts43` de nieuwe licentie en houdt de afweging voor een reis rekening met de eerstvolgende loonbetaling en de jaarafrekening. In 3.0 telt ook de grootste extra druk op komende betaaldata mee. Uit deze bronvergelijking volgt geen identificatie van de twee losse, onafgemaakte voorstellen na AE.

## De gewone jeugdronde kiest zelf

De openingswereld heeft startwaarde 23901. De proef opent de jeugdopleiding en verwerkt de eerste dagen met de echte jeugdronde tot de eerste betaalde onderzoeken. In een kopie vóór die ronde blijft bij één club precies de reissom in kas. Een tijdelijk meetpunt bevestigt dat de AI dezelfde speler overweegt en voor een andere aanbieding in die afweging € 0 opzij houdt. Alleen het geld van die club verandert.

| Versie en club | Leerling | Vertrek → rapport | Gewone kas, betaald | Kas precies gelijk aan de prijs, betaald | Zekerheid van de waarneming |
|---|---|---:|---:|---:|---:|
| AE · West Brom | Lewis Johnson, Wolves, 17 | 3 → 8 | € 465 | € 465 | 67 → 97 |
| 3.0 · Almere City | Anton Hansson, Tottenham, 18 | 1 → 7 | € 375 | € 0 | 51 → 97 |
| 3.0 · Montpellier | Maxime Coulibaly, Lens, 19 | 1 → 6 | € 465 | € 0 | 66 → 97 |

De laatste kolom hoort bij de betaalde reis. De club krijgt 52 punten dossierkennis. De zekerheid in het waarnemingsmodel stopt bij 97. Geen van beide getallen verhoogt de werkelijke kwaliteit. De proef slaat de tussenliggende transfermarkt over, verwerkt de terugkeer tweemaal en controleert één betaling. In 3.0 controleert ze ook het opgeslagen rapport.

## Kas en licentie in dezelfde opstelling

De tweede proef volgt de opzet van `tools/restart-probe.mjs`. De beginwereld krijgt voor de uitspraak jaarnummer 9. De drie clubs starten daarna met € 5.000 krediet en zeven eenjarige contracten. Ze krijgen dezelfde teststand bij de zitting. Alle 52 loonweken, sponsorgelden, inschrijving, thuisopbrengsten, afrekening en licentiebeslissing lopen door de eigen spelcode. De proef laat andere marktkeuzes, voortijdige ingrepen, wedstrijduitslagen, optionele projecten en contractverlengingen buiten beschouwing. Dit zijn afzonderlijke kasproeven in een nieuw opgebouwde wereld.

In een open venster krijgt de beslisfunctie steeds het eerste zichtbare dossier van een leerling bij een andere club over wie er nog geen rapport is. Ze kan weigeren. Na één of twee betaalde reizen stopt de aanvoer voor die variant. Een nieuw dossier wordt pas na afhandeling van het vorige aangeboden. De volledige jeugdronde is hierboven zelfstandig gemeten. In AE is eerst de toestand met de oude uitspraak beproefd. Vervolgens is uitsluitend de actuele actie in de testkopie op `ok` gezet. In 3.0 gebeurt het herstel in het spel zelf.

| Versie en club | Zonder reis | Maximaal één | Maximaal twee | Besluit in deze volgorde |
|---|---:|---:|---:|---|
| AE na correctie · Tubize | −€ 245 | −€ 687 | −€ 1.129 | Driemaal failliet |
| AE na correctie · Deinze | € 5.121 | € 4.702 | € 4.283 | Driemaal goedgekeurd |
| AE na correctie · Knokke | € 4.642 | € 4.642 | € 4.642 | Driemaal goedgekeurd |
| 3.0 · Tubize | € 484 | € 42 | −€ 400 | Tweemaal toezicht, daarna failliet |
| 3.0 · Deinze | € 1.306 | € 887 | € 468 | Driemaal toezicht |
| 3.0 · Knokke | € 6.247 | € 6.247 | € 6.247 | Driemaal goedgekeurd |

AE zonder correctie gaf geen van de drie clubs een nieuw jeugddossier. Hun uitkomst bleef gelijk aan de eerste geldkolom. Bij Knokke kwam ook met toegang geen reis tot stand. De proef geeft Knokke geen doorlopende contracten. In de oorspronkelijke tienseizoenenreeks had die club er vijf. De loonbasis verschilt bovendien tussen versies, bijvoorbeeld bij Tubize € 35.776 in AE en € 31.824 in 3.0. Vergelijk daarom de kolommen per club en per versie.

Tubize betaalde op dag 2 voor Ties Huisman en op dag 11 voor Théo Garnier telkens € 442. Deinze betaalde op dag 2 voor Thibaut Laurent en op dag 9 voor Martin Kouamé telkens € 419. Op dag 2 was bij beide clubs € 3.000 beschikbaar. Met uitsluitend de reissom in kas betaalde AE na correctie diezelfde eerste reis nog steeds. In 3.0 zou na de volgende loonbetaling respectievelijk € 16 en € 59 ontbreken. Beide clubs stelden uit. Bij gewone kas namen ze het risico wel, ondanks de ongunstige raming van de jaarafsluiting. Alle betaalde bezoeken leverden dossierkennis op.

Overige inkomsten, spelersloon, trainersloon, exploitatie, schuldendienst en de resterende € 3.000 schuld zijn per variant vergeleken. Bij de tweede reis van Tubize in 3.0 stonden geen lonen meer open. Het tekort van € 400 stond al bij de zitting vast. Krediet, liquide vorderingen, verkoopbare rechten en totale herstelruimte waren daar elk nul. Het omslagpunt is ook gemeten vóór de hierna beschreven wijziging aan reserveringen.

## Een reservering heeft een betaaldag

Een aparte grensproef met startwaarde 123 gebruikt een getekende huurkoop bij PSV. Op € 3.592.000 is € 1.796.000 gedeponeerd. Van het restant vervalt € 898.000 op dag 164 en € 898.000 bij de volgende opening. Een jeugdreis voor Ryan van der Heijden van FC Twente kost € 500.

- Bij € 1.796.000 in kas is nu € 0 vrij. Toch resteert op de tweede betaaldag volgens de agenda zonder reis € 491.761. De reis blijft mogelijk. Het venster meldt het gebruik van gereserveerd geld.
- Bij € 1.000.000 voorspelt de afsluiting na vertrek nog € 595.261 positief. De volgende opening laat een tekort van € 304.739 zien. Daarvan komt € 500 door de reis. De speler kan dit risico aanvaarden. De AI weegt de extra druk naast de komende loonronde. Dezelfde euro telt daarbij één keer. Bij € 500.000 kas en € 804.739 verwacht tekort op de volgende openingsdag ging de AI op dag 2 in 288 op reis en in 289 niet meer. Met € 1.796.000 ging ze in beide versies.
- Op de koopdag zelf kon de speler in 288 nog een reis beginnen met precies € 898.000 in kas. In 289 heeft de opeisbare € 898.000 voorrang. Het latere deel wordt dan niet al afgeschreven. Ook een voldaan depot en een voorwaardelijke aankoop leveren geen tweede harde blokkade op.

De controlegroep omvat ook een afzonderlijke bindende factuur, de grens van één euro, een toekomstige trainerswissel en vijf toestanden van het offertevenster met een nagebootst document. Als de reis zelf voor € 1 tekort zorgt, verschijnt dat bedrag één keer. Bij een bestaand tekort vermeldt het venster ook apart hoeveel de reis eraan toevoegt.

## Van offerte tot afschrijving op een smal scherm

De twee kassituaties zijn offline in Chromium met mobiele aanraakbediening herhaald. Eerst is de geteste ZIP van 289 gebruikt. Daarna zijn uitsluitend de tekst van het venster en de bijbehorende offlinecache bijgewerkt. Bij verwachte dekking verdween de suggestie om de reis uit te stellen. Bij een tekort toont het venster de betaaldatum van 6 juli in seizoen 2, het totale verwachte tekort en de extra kosten.

Op 320 × 568 en 360 × 740 pixels zijn de offerte, het uitgeklapte kasoverzicht en de bevestigde opdracht gemeten. In de twaalf controles liepen de vensters niet horizontaal over en bleven de gecontroleerde bedragen op één regel. De gemeten knoppen en uitklapregels hadden minstens 40 pixels per zijde. De twee geëxporteerde carrières bevatten de juiste leerling en rapportdatum. De clubkas daalde één keer met € 500 en de openstaande huurkoop bleef € 1.796.000. Dit is browseremulatie. De proef omvat geen fysiek toestel.

## Herhalen

Het bestand [meting.jsonl](meting.jsonl) bevat de ruwe meetregels in euro's en de volledige SHA-256 van de gebruikte workers. De volgorde is AE, 3.0 vóór de aanpassing aan reserveringen (288) en 3.0 erna (289). Binnen elke versie staat de gewone ronde voor de herstartproef. Beide 3.0-metingen zijn per meetregel identiek afgezien van de bronhash. De eerdere tests van de gewone transfermarkt en laatste contractronde staan in [onderzoek-3.0.md](../../onderzoek-3.0.md).

Maak vanuit de projectmap de AE-testmap met de oorspronkelijke bundelvolgorde. Gebruik voor de tweede meting een gebouwde 3.0 in `dist/site`. De vorige 3.0-variant is op dezelfde manier te toetsen met de bijbehorende worker en bronvolgorde.

```bash
oude=$(mktemp -d)
mkdir -p "$oude/src" "$oude/dist/site"
git show e653bd9:src/bundles.json > "$oude/src/bundles.json"
git show e653bd9:Soccer-Stars-Leagues-2.42-Pages.zip > "$oude/ae.zip"
unzip -q "$oude/ae.zip" world/game-worker.js -d "$oude/dist/site"
SSL_SITE="$oude/dist/site" node tools/jeugdreizen49.mjs --ae --ronde
SSL_SITE="$oude/dist/site" node tools/jeugdreizen49.mjs --ae
SSL_SITE=dist/site node tools/jeugdreizen49.mjs --ronde
SSL_SITE=dist/site node tools/jeugdreizen49.mjs
SSL_SITE=dist/site node --test tests/scoutkas49.test.mjs
python3 -B tests/scoutkas49.py dist/Soccer-Stars-Leagues-3.0-Pages.zip --beelden dist/scoutkas49
```
