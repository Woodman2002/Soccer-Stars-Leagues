# Waarom koos Arsenal een andere reserve?

De toets X-07 zet vier spelers op 88 en één op 80 of 88. Op de bank zit een speler van 64. Arsenal zoekt naast een lege selectie van PSV in de groep vrije spelers tot en met 84. Het spel kiest zelf wie het benadert, welke rol het biedt en wie tekent.

## Aanmaak bij start 123

De vergelijking gebruikt twee versies die alleen verschillen in [de vastgelegde duur van de openingscontracten](../openingsduur/README.md). De professionals met een contract zijn dezelfde. De clubs krijgen elk hun eigen berekende kas. Arsenal begint met € 3.425.297 en na de correctie met € 5.958.797.

Vóór de toets de wereld verkleint, onderzoekt het spel bij alle 272 clubs welke aanstellingen een voorgaand contract kunnen hebben verdrongen. De ruimte om te verlengen weegt daarbij mee. Een eerdere baan kan door iemand bezet zijn geweest die in de huidige selectie van een andere club voorkomt. Zo'n koppeling wordt eenmaal gebruikt. Een verandering bij één club kan de lijst van beschikbare eerdere werkgevers voor andere spelers veranderen.

| Vrije spelers | Eerder | Nieuw |
|---|---:|---:|
| Hele groep | 91 | 93 |
| Aan beide kanten aanwezig | 60 | 60 |
| Alleen in deze groep | 31 | 33 |
| Van wie in de andere berekening aan een bestaande speler gekoppeld | 29 | 32 |
| Na het oorspronkelijke filter van de toets | 85 | 86 |

Bij vier gedeelde spelers verandert alleen de omschrijving van hun vorige baan. De eerdere opmerking in de toets over 88 kandidaten was achterhaald.

## Alleen de lijst wisselen

| Invoer koper | Vrije lijst | Vijfde | Aanwinst | Gesprek | Weekloon | Plaats | Sterkte vijf |
|---|---|---:|---|---:|---:|---|---:|
| Eerder | Eerder | 80 | Sékou Sissoko | 12 | € 22.500 | Basis | 87,2 |
| Eerder | Nieuw | 80 | Yassine El Amrani | 1 | € 7.800 | Eerste wissel | 86,4 |
| Nieuw | Eerder | 80 | Sékou Sissoko | 12 | € 22.500 | Basis | 87,2 |
| Nieuw | Nieuw | 80 | Yassine El Amrani | 1 | € 7.800 | Eerste wissel | 86,4 |

Bij een vijfde van 88 wordt de aanwinst in alle vier combinaties eerste wissel. De twee trekkingen voor de volgorde van de kopers zijn identiek. De schaarse gesprekstijd gaat naar andere kandidaten. Sissoko komt op de nieuwe lijst van vijftien gesprekken niet voor. Het stabiliseren van alleen de kas, alle openingssaldi met trainer, of de andere koper verandert de aanwinst niet. Ook zonder PSV blijft dezelfde speler tekenen. In die variant is er maar één trekking voor de kopersvolgorde.

De [28 doorlopen varianten](vergelijking.csv) bevatten ook de volledige gespreksvolgorde. Bij ‘namen’ wisselen alleen de leden en de volgorde van de markt. De eigen gegevens van de gedeelde spelers blijven staan. Bij ‘markt’ wisselt de volledige lijst. De [controlegetallen](aanmaak.csv) van de oorspronkelijke en geobserveerde volledige wereld stemmen per bron overeen. Elke handtekening is een echte vrije overgang. De uitkomst beschrijft deze start en deze afgebakende markt.

## Blijvende proeven

Met de bestaande volledige 2.48-start uit `fondsenBeginstand()` blijven beide oorspronkelijke eisen toetsbaar. Na hetzelfde filter zijn er 90 kandidaten. De actuele onderhandeling levert Ollie Johnson als basisspeler bij een vijfde van 80 op en El Amrani als eerste wissel bij een vijfde van 88. De extra proef bouwt een nieuwe carrière op en volgt beide aankopen voor de bank. Geen van de proeven legt een voorkeursnaam of een getekende overeenkomst op aan het spel.

```sh
node tools/bankvergelijk49.mjs /pad/naar/eerder/dist/site /pad/naar/nieuw/dist/site uit/bank
python3 tests/bankvergelijk49.py
node --test tests/bankkeuze.test.mjs
```
