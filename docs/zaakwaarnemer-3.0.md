# Zaakwaarnemers en marktinformatie

Controle van 12-09, H-077, H-A02 en S-043 in de werkversie van 3.0. De telefoontjes zijn afspraken over verder praten. De oorspronkelijke toetsen op contract, geld, beschikbare plaatsen, bereidheid en handtekening blijven van kracht.

## Wat er misging

* Bij een bod van Feyenoord op Pedro zag zijn huidige werkgever in het gesprek zijn voorgestelde rol en het loon van € 4.702 per week. In de nieuwe proef vertelt Pedro dat hij de rol en het loon heeft besproken en wat hij zelf wil. De transfersom voor de verkoper blijft zichtbaar.
* Na verkoop van 51% naar 50% kon een eerder geopend kantoor een gesprek nog onderbreken. Nu vervalt de toegang bij verlies van het mandaat. Wie trainer van diezelfde club blijft, behoudt het trainerskantoor.
* De agenda verwerkte alleen gesprekken bij de werkgever. De tweede club kreeg geen eigen herinnering op de afgesproken dag en geen stop op de laatste reactiedag. De agenda en de lijst met besluiten lezen nu dezelfde afspraak. De knop gaat naar de juiste club en speler. Als een concurrent wegvalt, wordt diens oude bod niet meer als actueel voorgesteld.
* Bij Boaz Kuipers in start 23901 schoof het beloofde antwoord op dag 1 met hetzelfde voorstel door naar dag 2 en dag 3. Nu geeft hij op de afgesproken dag aan dat hij de andere mogelijkheid verkiest. De oude voorwaarden opnieuw voorleggen zet de klok niet terug.
* In de dagelijkse werving kon een club een terugbelafspraak krijgen die direct weer verloren ging. De club onthoudt nu de spelersregistratie, de verantwoordelijke, het seizoen, de reden om te wachten en de datum. Een verkenning legt niets vast. Bij een terugbelafspraak beoordeelt de club de speler opnieuw. Bij een afgebroken gesprek mag ze pas vanaf de afgesproken dag opnieuw beginnen.

## Metingen

Start 23901, dag 2. PSV benadert de vrije speler Hugo Romero. Ik heb de waarnemingen van PSV en Nottingham Forest afzonderlijk verwisseld met hun eerdere rapport uit dezelfde start. De speler, zijn situatie en de beslisregels bleven gelijk. De tabel toont het aanbod van PSV en de reactie in het gesprek met Nottingham. De bedragen zijn weeklonen. Een akkoord over loon geeft nog geen recht op inschrijving.

| Eigen schatting Nottingham | PSV schat 57 en biedt € 920 | PSV schat 56 en biedt € 890 |
|---|---|---|
| 55, eerder beeld | Terugbellen op dag 3 | Terugbellen op dag 3 |
| 56, nieuw beeld | Openingsbod € 970 aanvaard | Openingsbod € 970 aanvaard |

Met het eerdere rapport bood Nottingham eerst € 920. Na laden en terugbellen kon de club op dag 3 € 950 overwegen. Er was geen tekengeld. Zelfs met een lege rekening kon die afspraak doorgaan. Een opeisbare, ongedekte schuld of ontbrekend loonmandaat blokkeerde het voorstel. Bij vertrek van speler of verantwoordelijke verviel de afspraak. De controle bewaart ook de twee eerder gemeten waarnemingen. De test berekent de biedingen en de reacties steeds opnieuw.

Onder de nieuwe waarnemingen kreeg Genk bij dezelfde speler een terugbelafspraak. Na laden kon die club op dag 3 € 940 bieden. Bij een lege kas paste dat voorstel ondanks nul tekengeld niet in het loonplan van Genk. Een andere club kan dus zelfstandig besluiten verder te onderhandelen, ook wanneer Nottingham al een persoonlijk akkoord kon bereiken.

In een tweede proef op dezelfde start staan voorstellen voor twee vrije spelers open, Hugo Romero en Song Min-kyu. De gewone zoekronde leverde bij de eerdere loonregels één terugbelafspraak op de beslisdag en negen afkoelperioden op. Met de nieuwe loonstappen vroegen Atlético Madrid en AC Milan allebei om een reactie van Song op dag 3. Er waren tien afkoelperioden. Na laden kwamen beide afspraken op de beslisdag opnieuw ter beoordeling. De proef verbindt de reactie aan het juiste gesprek zonder een aantal afspraken of winnaar op te leggen.

In de eerdere proef met drie voorstellen was ook Toni Kovačić beschikbaar. De reconstructie van de bezetting bij Sporting CP onderzoekt vóór de start of een bestaande werknemer de vroegere functie kan verklaren. Eerder sloot de mogelijke aanstelling bij Pisa niet aan bij het gevraagde loon (€ 5.383 tegen minimaal € 6.364). Nu past de bestaande aanstelling van Milan Hoekstra bij PSV wel (€ 9.800 tegen minimaal € 9.269). De wereld maakt dus geen extra vrije speler aan voor die vroegere functie. Voor de vergelijking gebruiken we twee spelers die bij beide starts beschikbaar waren.

Start 123. De bestaande werkgeversgesprekken en de aparte club van de eigenaar zijn getest. Na hervatten op de laatste reactiedag kon de eigenaar nog onderhandelen en verlengen, zowel tijdens een andere baan als na ontslag. Na ondertekening verdween de vervaldag. De aftelling van een persoonlijk gesprek over een vrije speler is ook gecontroleerd met een later bod van een andere club.

## Vier lijsten op het scherm

Per situatie zijn achtereenvolgens Kopen, Huren, Vrij en Internationaal geopend met de kwaliteiten in beeld. Op iedere eerste pagina werden zes spelers gecontroleerd. Dezelfde speler uit Brazilië is daarna op naam opgezocht. De breedtes hieronder zijn de zichtbare schattingen voor Rafael Nascimento, start 23901, PSV. Het gerichte rapport is via de scout in de game verkregen. Een volledig rapport geeft nog steeds onzekerheid.

| Dossier | Informatie | Rating | Piek | Kracht | Precisie | Massa | Conditie |
|---|---:|---|---|---|---|---|---|
| Voor het bezoek | 40% | 63–70 | 65–85 | 67–79 | 68–80 | 45–57 | 63–75 |
| Gericht rapport | 92% | 66–68 | 67–79 | 75–77 | 69–71 | 55–57 | 64–66 |

De schermproef vergelijkt de intervallen met de berekening in de bijbehorende worker. Daarnaast zijn de onderbroken en hervatte gesprekken en de afscherming van het andere aanbod bekeken. De controles op overloop gebruiken 320×568, 390×844, 844×390, 820×1180 en 1440×900 in Chromium. Het gaat om de offline Pages-ZIP in een browser met aanraakbediening.

## Opnieuw uitvoeren

```sh
python3 tools/build.py --release
python3 tools/build.py --check-release
node --test --test-concurrency=1 tests/zaakwaarnemer49.test.mjs tests/player-dialogue.test.mjs tests/kalenderdagen.test.mjs
python3 -B tests/marktgesprekken49.py
```

De gesprekken met een vrije speler en bij een andere speelbare club gebruiken dezelfde spelerbeoordeling voor manager en AI. De afgeschermde agenda van de AI is alleen nodig als zij werkelijk een terugbelafspraak krijgt. De schermproef van Internationaal controleert de spelerslijst en de scoutinformatie. De aparte afwikkeling van grensoverschrijdende contracten valt onder de internationale marktproeven.
