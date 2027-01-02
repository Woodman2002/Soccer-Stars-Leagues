# Wanneer kan een club haar speler missen?

Voor twee seizoensopeningen zijn de eerste 27 dagen met dezelfde startwereld herhaald. De proef gaat over huur tussen de 272 clubs. Een speler die van buiten binnenkomt telt wél in de aantallen van de hele competitie. In deze vergelijking ontbreekt zo'n speler omdat de werkgever buiten het onderzochte stelsel valt. De waarnemer legt de inschattingen vast bij de ondertekening. Het partnerschap is apart gemeten op dag 27.

| Seizoen en proef | Huur tussen deze clubs | Bij partner | Thuis minstens 90% verwacht | Hiervan voorzichtig saldo onder nul | Meeste bij één club |
|---|---:|---:|---:|---:|---:|
| [1 voor](huurbesluit1-oud.json.gz) | 82 | 1 | 6 | 5 | 3 |
| [1 na](huurbesluit1-nieuw.json.gz) | 89 | 2 | 1 | 1 | 4 |
| [2 voor](huurbesluit2-oud.json.gz) | 164 | 9 | 19 | 5 | 5 |
| [2 na](huurbesluit2-nieuw.json.gz) | 131 | 8 | 8 | 3 | 4 |

In seizoen 2 hield geen van de negentien verhuurders een noodverkoop. Alle negentien oordeelden vóór de huursom negatief over het vertrek. De vergoeding gaf dus de doorslag. Real Sociedad huurde vijf spelers, Toulouse vier. Bij geen van die negen contracten waren de clubs op dag 27 partners. Het beperken van samenwerkingen zou deze oorzaak ongemoeid laten.

De oude inschatting van de vervanger keek naar de vijf van vandaag. Een achterstand van zes punten telde voor 6/7 en een van zeventien voor 17/18. De nieuwe beoordeling gebruikt de wedstrijden waarop de speler er zou zijn en er ook zonder hem vijf inzetbare spelers zijn. Zes punten verschil bij één speler verlaagt het gemiddelde van de beste vijf met 1,2. Bij zeventien punten is dat 3,4. Een dag met minder dan vijf overblijvers valt al onder het bestaande tekort. Schorsingen, herstel, vastgelegde wissels van werkgever en de einddatum van een huur tellen per speeldag. Er is geen bovengrens aan de huursom of het aantal verhuurde spelers toegevoegd.

In de tweede proef huurde Real Sociedad één en Toulouse geen speler tussen deze clubs. Andere besturen gingen tot vier huurspelers. In de eerste zomer steeg het totale aantal juist. Het gaat om twee afzonderlijke herhalingen vanaf de oude openingen. Zodra een club anders kiest, veranderen ook de markt en de volgorde van toevalsaanroepen. De resultaten vormen geen doorlopende nieuwe carrière. De grens van 90% is alleen gebruikt om de waarnemingen te groeperen.

## Controle

[Waarnemer](../../../../tools/huurbesluiten335.mjs) met de seizoensopening van dc51b0a8 en dezelfde wedstrijdcode. De oorspronkelijke herhalingen vergelijken op dag 17, 19 en 27 de grootte van de opgeslagen wereld en de hash van de uitslagen. De twee nieuwe herhalingen gebruiken alleen de aangepaste beoordeling van de vervanger, versie 23aa3fde. In alle vier bestanden is ieder geteld huurcontract op speler, beide clubs, startdag, loon en vergoeding aan de waarneming gekoppeld. In het oudste bestand van seizoen 2 staat de versie in source.build. Met [drie afzonderlijke proeven](../../../../tests/verhuursterkte335.test.mjs) worden ook de sterkte van de wissel, terugkeer, schorsing, volgorde en een aanvaardbaar tegenbod onderzocht. Instemmen met de huurvoorwaarden alleen zegt nog niets over de betaalbaarheid of het uiteindelijk tekenen.
