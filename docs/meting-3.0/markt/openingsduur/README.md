# Welke contracten liepen al vóór de start?

Bij de aanmaak van de selectie kent het spel het aantal verstreken contractjaren. De openingsrekening leidde dat opnieuw af uit het weekloon. Nadat lonen op gangbare bedragen zijn gezet, kan hetzelfde bedrag bij verschillende ingangsdata passen. De schatting liet soms een andere salarisgeschiedenis meetellen dan de gegenereerde.

Nieuwe starts bewaren daarom de verstreken jaren van elk openingscontract. Voor oude of gewijzigde gegevens blijft de eerdere reconstructie beschikbaar als het bekende gegeven ontbreekt of niet past bij leeftijd, looptijd en loon. De bestaande kas, contracten en boekingen van een lopende carrière blijven staan. Ook het aantal toevalstrekkingen blijft gelijk. De correctie garandeert geen positief saldo.

## Twintig gekoppelde starts

| Bij aanvang | Eerder | Met vastgelegde duur |
|---|---:|---:|
| Clubs | 5.440 | 5.440 |
| Spelers | 47.990 | 47.990 |
| Afwijkende verstreken duur | 8.984 | 0 |
| Beginkas samen | € 7.848.572.489 | € 7.787.470.126 |
| Negatieve beginkas | 566 | 535 |
| Onvoldoende voor licentie of eerste loon volgens de opening | 588 | 577 |
| Negatieve voorzichtige jaarprognose | 2.357 | 2.352 |

Bij 15.974 contracten pasten meerdere ingangsdata bij het loon. De nieuwe rekening geeft bij 2.268 clubs meer geld en bij 2.353 minder. Van de clubs met een negatieve opening komen 134 op nul of hoger. Tegelijk zakken er 103 onder nul. Van het verschil van −€ 61.102.363 komt −€ 47.868.548 uit de gereconstrueerde laatste loonlijst en −€ 13.233.815 uit de reserve van eerdere jaren. In zeven van de twintig starts stijgt de gezamenlijke kas.

Spelers, leeftijden, profielen, rollen, kwaliteit, beschikbare vijf, looptijden, actuele weeklonen en spelerslasten op dag 3 zijn in elk paar gelijk. Iedere club heeft ten minste vijf inzetbare spelers. Het aanvangscontract van de trainer hangt mede af van de beschikbare kas. Bij dezelfde trainerskwaliteit verandert het overeengekomen jaarbedrag 1.164 keer, 543 keer omlaag en 621 keer omhoog. De dekking van de eerste loonbetaling verandert 47 keer. In 1.297 gevallen verandert de jaarprognose met meer of minder dan het kasverschil.

De eerste betaaltoets houdt de volledige licentie van € 2.000 vrij. De zekere ontvangsten tot de eerste loondag mogen alleen het loon voor die dag dekken. Toekomstige recettes, onderhandelingen, nieuw krediet en eventuele besparingen zijn buiten beschouwing gelaten. Een tekort is een reden om de keuzes van het bestuur te onderzoeken. De meting omvat geen zitting of uitspraak over faillissement.

## Start 23901

| Club | Eerder | Nu | Door laatste loonlijst | Door eerdere reserve |
|---|---:|---:|---:|---:|
| FC Volendam | € 348.108 | € 348.108 | € 0 | € 0 |
| Willem II | −€ 11.243 | −€ 18.985 | € 520 | −€ 8.262 |
| Vitesse | € 18.178 | € 21.818 | € 3.640 | € 0 |
| Virton | € 76.118 | € 76.898 | € 260 | € 520 |
| Heist | −€ 51.760 | −€ 56.113 | −€ 4.524 | € 171 |
| Boavista | −€ 43.917 | −€ 43.917 | € 0 | € 0 |

Dit zijn twee nieuwe starts op dezelfde bron, uitsluitend met de genoemde wijziging. De eerder gespeelde jaren van proef 121 liepen op een andere bron en blijven afzonderlijk bewaard.

## Opnieuw toetsen

Gebruik twee gebouwde sites van dezelfde spelbron met alleen de wijziging in de verstreken openingsduur ertussen. De meetmodule controleert de gekozen duur ook afzonderlijk door in een tweede berekening uitsluitend de werkelijk gegenereerde ingangsdatum toe te laten. Beide starts zijn per versie twee keer opgebouwd en per volledige wereld gecontroleerd op een identieke SHA-256. De oorspronkelijke hashes staan in [standen.csv](standen.csv).

```sh
waarden='23901 4711 90210 123 42 17 987 3014 17777 2026 1234567 6767 411 10001 7909 349295 71 91827 4004 27182'
node tools/openingspad49.mjs /pad/naar/eerder/dist/site basis uit/start $waarden
node tools/openingspad49.mjs /pad/naar/nieuw/dist/site na uit/start $waarden
python3 tools/openingskasduur49.py uit/start uit/vergelijking
python3 tests/openingskasduur49.py
node --test tests/openingsduur49.test.mjs
```

[Paren](paren.csv) bevat aantallen en totalen per start. [Omslagen](omslagen.csv) bevat alle overgangen door de nulgrens en alle clubs van 23901, inclusief de eerste facturen en dekking. [De nieuwe rekening](start23901.csv) specificeert voor diezelfde 272 clubs de reserve, omzet, lasten en lonen die de kas verklaren. Bedragen zijn in hele euro’s. Een positief loonverschil in de vergelijking betekent dat er meer kas overblijft door een lagere historische loonsom.
