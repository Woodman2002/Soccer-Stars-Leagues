# Welke verlengingen kunnen de 1.148 uit 26-18 zijn?

**De aangeleverde [bron van 2.41](overgang241.md) identificeert de jaarovergangen van seizoen 4 tot en met 10.** De volgende zoekproeven zijn uitgevoerd vóór die bron beschikbaar was. De opdracht noemt € 460,11 miljoen vóór en € 415,12 miljoen na verlenging. De alinea in het oorspronkelijke document vermeldt geen spelversie, seizoen, startgetal, spelerslijst of peilmoment. De onderstaande controles sluiten een aantal concrete verklaringen uit. Ze veronderstellen dat het vaste totaal de som van de weeklonen maal 52 is, in euro’s, zonder tekengeld of voorwaardelijke premies.

## Hoe groot moet de daling zijn?

Beide bedragen zijn afgerond op € 10.000. Zelfs wanneer we € 5.000 van het oude bedrag aftrekken en € 5.000 bij het nieuwe optellen, blijft een daling van **€ 44.980.000** nodig.

Per bestand tellen we alle dalingen op en laten we alle stijgingen weg. Daarmee krijgen we een bovengrens. Geen enkele selectie uit dat bestand kan een sterkere daling opleveren zolang elke ondertekening hoogstens eenmaal meetelt. Ook het weglaten van spelers die tweemaal tekenden kan die grens niet verhogen.

| Herhaling | Ondertekeningen | Bovengrens voor de daling |
| --- | ---: | ---: |
| 2.43, seizoen 1 en 2 samen, inclusief externe clubs | 2.676 | € 39.868.504 |
| 2.43, dezelfde twee jaren, acht speelbare landen | 2.314 | € 38.290.564 |
| 2.43, dezelfde werkgever bij de opening, gerekend vanaf dat openingsloon | 2.229 | € 35.632.844 |
| 2.48, seizoen 1, inclusief externe clubs | 1.399 | € 35.390.004 |
| Proef 35, seizoen 1, inclusief externe clubs | 1.408 | € 34.514.480 |
| Proef 68, seizoen 1 en 2 samen | 2.099 | € 41.647.476 |
| Proef 68, seizoen 3 en 4 samen | 2.121 | € 42.209.232 |
| Proef 121, seizoen 1 en 2 samen | 2.118 | € 41.048.644 |

Behalve in de uitdrukkelijk genoemde variant gaat het telkens om het loon vlak vóór en vlak na het tekenen. Bij [2.43](verlengingen243.md) komt één telling opvallend dichtbij. Neem alleen het eerste seizoen, dezelfde juridische werkgever als bij de opening en de laatste verlenging bij die club. Dan blijven 1.146 spelers over. Hun jaarloon gaat van € 389.229.568 bij de opening naar € 378.718.080. De beide bedragen wijken sterk af.

## Wat als de telling midden op een dag begon of eindigde?

De [tien seizoenen van 2.40](../kas240/README.md) bevatten samen 8.320 ondertekeningen en per jaar hoogstens 989. De 17 perioden van precies 1.148 over hele ondertekeningsdagen waren al nagegaan. Nu is ook elke reeks van 1.148 opeenvolgende registraties onderzocht, eerst in de vastgelegde volgorde. Daarna mochten alle afspraken op de eerste en laatste dag in elke denkbare volgorde staan. Alle tussenliggende dagen tellen volledig mee.

| Welke afspraken tellen mee? | Reeksen in bestandsvolgorde | Sterkste daling | Mogelijke paren van eerste en laatste dag | Sterkste daling bij vrije volgorde binnen de dag |
| --- | ---: | ---: | ---: | ---: |
| Alle verlengingen | 7.173 | € 37.119.732 | 822 | € 39.420.888 |
| Alleen tussentijds | 5.582 | € 26.785.044 | 769 | € 27.551.784 |
| Alleen bij de jaarwisseling | 444 | € 32.963.164 | 5 | € 39.446.628 |

Ook met die vrijheid komt geen aaneengesloten reeks in aanmerking. Dit sluit een andere selectie over meerdere jaren, een andere wereld of een andere rekeneenheid niet uit. De proeven hebben afzonderlijke populaties. Bij elkaar optellen zou nieuwe groepen zonder aanwijsbare bron opleveren.

## Hoe werd eerder geteld?

* In 2.40 (`dccdc31`) legde `tools/season-audit.mjs` onder meer loon, contract en werkgever vast bij de selectiemeting. In 2.41 (`363bb09`) bewaarde `tools/transfer-window-audit.mjs` ook het loon bij de opening van een marktperiode. Tussen twee metingen kunnen meerdere veranderingen liggen.
* In 2.42 (`6ec28b8`) registreerde `tools/decision-audit.mjs` het vorige loon bij een plan voor verlenging. De aanduiding `accepted` betekende dat `renewPlan20` een voorstel opleverde. De betaling en inschrijving konden nog mislukken. Het [verslag van 2.42A en B](../../../archief/zeggenschap-2.42.md) beschrijft selecties, loopbaanregels en jaarboeken. In A waren er 7.200 getekende verlengingen en 7.198 vergelijkbare lonen. In B waren er 1.603 aanvaardbare pakketten bij de jaarwisseling en 1.566 ondertekeningen.
* Vanaf 2.42S (`a1358c3`) legde die waarnemer ook het loon direct vóór en na `sign17` vast. In 2.43 (`cf67acc`) koppelt `tools/markt43.py` de loopbaanregel ‘Verlenging’ aan de handtekening van dezelfde speler bij dezelfde club, op dezelfde datum en met hetzelfde nieuwe loon. De vergelijking met het openingsloon van die werkgever staat apart. Alleen de totalen van 2.42A waren toen nog beschikbaar voor die eerdere vergelijking.
* In 2.516 onderzochte tekstversies van `docs`, `tools`, `tests`, `src` en `README.md` uit de Git-geschiedenis tot en met `b4d956a` leverde de zoekopdracht naar 1.148 en schrijfwijzen van de twee bedragen geen treffer. Deze zoekproef omvat de bestandstypen en patronen van `bronnen` in het script. Losse uitvoer buiten de opgeslagen geschiedenis kan andere gegevens bevatten.

## Wat veroorzaakt nu een lager aanbod?

In 2.40 kon een bestuur onder druk in `renewPlan20` meteen het minimum van de speler bieden. De club in 3.0 maakt een eigen openingsbod. De speler toetst dat bod aan zijn ondergrens. Trouw aan de eigen club kan de looneis nog steeds matigen. Ook eerdere beloning, zekerheid, de rol en andere kansen wegen mee. We hebben de actuele spelmotor op de eerste ochtend met startgetal 23901 als volgt beproefd.

* **Looptijd.** PSV betaalt Nicolas Diomandé € 18.100 per week. In dezelfde rol van sterspeler, zonder tekengeld of premie, vraagt hij € 15.900 voor twee jaar, € 14.800 voor drie en € 14.000 voor vier. De vaste waarde bij twee jaar is € 1.653.600, tegenover € 941.200 voor zijn ene resterende jaar. Dat veronderstelt dat beide contracten volledig worden nagekomen.
* **Andere rol of premie.** Bij drie jaar en alleen een wijziging naar sleutelspeler vraagt hij € 14.700. Bij zijn oorspronkelijke rol en een premie van € 5.500 per optreden van minstens twintig minuten vraagt hij € 14.300. Er is nog geen wedstrijd gespeeld. Bij twee jaar en € 46.000 tekengeld vraagt hij € 15.500.
* **Ruimte om af te wijken.** In drie afzonderlijke kopieën tekent hij voor twee jaar zonder premie of tekengeld tegen € 15.900, € 18.100 of € 18.101. Het afgesproken loon staat precies zo op het contract. Bij de acht haalbare voorstellen voor één extra jaar in de eigen rol bij PSV daalt de vraag driemaal, blijft ze tweemaal gelijk en stijgt ze driemaal.
* **Bezuiniging of weigering.** Bij De Graafschap stemt Niels Blom in met behoud van zijn € 890 per week voor twee jaar. Het bestuur verlangt meer reserve voor seizoen 2. Bij uitsluitend € 1 miljoen extra in kas kan hetzelfde aanbod wel worden getekend. In de oorspronkelijke toestand is € 736 betaalbaar en weigert de speler. Na beide afwijzingen blijven zijn loon, looptijd en de kas ongewijzigd. Hij tekent voor € 800 zonder tekengeld. De AI komt in dezelfde uitgangspositie tot een ander uitvoerbaar voorstel van € 770 per week en € 2.000 tekengeld.

De voorbeelden laten zien waar de club en speler elk een lager of hoger bedrag kunnen aanvaarden. De [eerdere uitsplitsing](README.md) bevat ook geweigerde alternatieven en werkelijk gespeelde minuten. De oorzaken kunnen samenvallen. Uit deze proeven valt geen individuele reden voor de oorspronkelijke 1.148 af te leiden.

## Herhalen

In de projectmap controleert het eerste commando de meegeleverde tabellen. Voor de tweede aanroep zijn de [2.40-herhaling](../kas240/README.md) en de [26 blokken en het hervatpunt van 2.43](verlengingen243.md) nodig. De controle van de dagbedragen stopt bij een verschil met `tekendagen.csv`. De spelproef gebruikt de lokaal gebouwde versie.

```sh
python3 tools/loonherkomst49.py --bronnen
HIST=METING243 python3 tools/loonherkomst49.py --archief243 --kas240 METING/rekeningen/handtekeningen.csv
python3 tests/loonherkomst49.py
node --test tests/loonruimte49.test.mjs
```

De SHA-256 van het oorspronkelijke opdrachtbestand is `44de5670c8a953afd87c7a7e8ab8813cec0552e7dcffa5baf066f5a3f522fd74`. De onderzochte 2.40-tabel met afzonderlijke verlengingen heeft `b7682bc89e3b3a970c33cd9dd0b6df9027f748b6848de23512e0e3cb22492938`. De spelproef gebruikte `world/game-worker.js` met `25ef5df5b8c35042eb8d07722aeb8c00ef84b6832f04a171c5cfb69a8e4dae7a`.
