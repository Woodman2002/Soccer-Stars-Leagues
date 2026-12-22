# Soccer Stars Leagues 2.35 · Personeel en staf

Gebouwd op de goedgekeurde versie 2.34, commit `c82b004`.

## Wat er al was

Het medisch centrum bepaalde al mede de blessurekans, hersteltijd, fitheidsopbouw, gevoeligheid na terugkeer en nauwkeurigheid van de prognose. De opleiding betaalde al jaarlijks voor begeleiding. Het opleidingsniveau, de trainer en het trainingsveld droegen samen bij aan instroom en training. Scouting had al netwerkuitgaven, opdrachten, bereik, een tijdelijke assistent en eigen onzekerheid. Die functies zijn behouden.

## De clubkeuze

Onder Clubbeheer → Accommodatie, Selectie → Fitheid en Scouting → Jeugd staat de afdeling bij de spelers of de voorziening. Een eigenaar vindt de keuzes ook bij Organisatie. Basis, Regulier en Intensief gelden totdat de club de keuze wijzigt. Eén wijziging per afdeling per seizoen voorkomt wisselen rondom losse wedstrijden. De staf werkt automatisch.

- Bij **Regulier** blijven de oude zorg, opleiding en totale lasten gelijk. Een oude carrière zonder stafgegevens krijgt dit niveau. Wie nog geen jeugdopleiding heeft, betaalt daar niets voor.
- Bij **Basis** kost de afdeling 60% van het reguliere bedrag. De begeleiding is beperkter. Bij **Intensief** komt er jaarlijks € 2.000 plus € 1.000 maal het kwadraat van het voorzieningenniveau bij. De hoogste inzet kost dus vooral bij grote afdelingen meer.
- De reguliere medische basisdienst van € 2.000 is een uitsplitsing van de bestaande exploitatie. Het bedrag gaat eerst van de algemene kosten af. De opleiding gebruikt de bestaande jaarlijkse opleidingspost. De post voor overig personeel, de hoofdtrainer, bouw, onderhoud en scouting blijven afzonderlijk staan.
- Bij TOP Oss op de geteste beginstand kost medische zorg jaarlijks € 1.200, € 2.000 of € 5.000 en de opleiding € 1.800, € 3.000 of € 9.000. Bij PSV kost intensieve medische begeleiding € 68.000. Het scherm toont ook de wijziging voor het lopende seizoen en de verwachte eindkas.
- De bestaande jaarafrekening boekt de exploitatie eenmaal. Een wissel volgt de verstreken en resterende delen van de loonkalender. Een lopend bouwproject telt zoals voorheen mee in de begroting. De nieuwe voorziening werkt sportief vanaf oplevering. Bij voortijdige sluiting wordt alleen de verstreken periode afgerekend.

## Sportieve werking

De medische staf en het centrum vormen één zorgniveau. De begeleiding weegt bij nieuw contactletsel minder zwaar in de hersteltijd dan bij overbelasting. Diagnose, resterende afwezigheid en opgebouwde fitheid blijven bij een wissel behouden. De verdere fitheidsopbouw tijdens herstel, de prognosemarge en het risico bij de rentree kunnen veranderen. Rust na gewone vermoeidheid volgt het bestaande tempo van de voorzieningen. Er is geen wijziging in schotkracht, precisie of andere wedstrijdkwaliteiten. Het medische overzicht toont de klacht, de geschatte periode en het bestaande advies over inzetbaarheid. De manager bepaalt de inzet na vrijgave.

De jeugdstaf verandert één onderdeel van de bestaande opleidingskwaliteit. Trainingen volgen de actuele begeleiding. Bij de volgende lichting telt de duur van de gekozen begeleiding mee. Bestaande ratings en potentie blijven bij een wissel intact. Het spel legt geen talentquota of eindratings vast.

## Controle

- De 18 Python-controles, 207 Node-tests en reguliere Chromium-proeven slaagden. De laatste omvatten offline installatie, voortzetten, worker, export en import, wedstrijd en subpad. De ZIP bevat 535 bestanden met index.html in de hoofdmap. Het grootste bestand is ongeveer 2,07 MiB, ruim binnen de [grenzen voor Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).
- Bij vergelijking met de 2.34-worker voor wereld 23518 waren de bestaande begrotingsposten en opleidingskwaliteit van 272 clubs en de medische uitgangswaarden van 2.448 spelers gelijk bij Regulier.
- De aanvullende proef importeerde een offline PSV-carrière van 2.34 op dag 3. Clubkassen, voorzieningen, jeugd en spelerswaarden bleven behouden. De bestaande laadfunctie vulde bij 53 spelers ontbrekende relatiegegevens aan. De proef koos Intensief voor medische zorg en Basis voor jeugd, controleerde de begroting, speelde een dag verder en herlaadde beide keuzes. Getest in Chromium met gesimuleerde aanraking, onder meer op 320 × 568, 568 × 320 en 412 × 915. De eigenaarroute is niet afzonderlijk in de browser doorlopen.
- De volledige wereldproef met seed 23518 omvatte 2.253 wedstrijden van vijf minuten per helft in één seizoen. Alle 272 clubboeken waren aanwezig. De 544 bedragen voor zorg en opleiding kwamen overeen met de berekende kosten. Geen verschil tussen totale transferontvangsten en uitgaven. De opslag was geldig voor en na de seizoenswissel.
- Inclusief de gebruikersclub kozen 28 clubs Basis voor jeugd, 201 Regulier en 43 Intensief. Voor medische zorg waren dat 35, 237 en 0. De AI beoordeelt de situatie op dag 20. In een afzonderlijke belastingsproef met drie gelijktijdige blessures per AI-club kozen 225 van 271 clubs Intensief. Bij een negatieve kas en achterstallige lonen kozen alle 271 Basis. De vroege beoordelingsdag kan latere blessuregolven missen.

### Jeugd over tien seizoenen

Dezelfde 35 clubs speelden elk tien opleidingsseizoenen in drie onafhankelijke werelden met seeds 23518, 23519 en 23520. Per niveau zijn dit 1.050 clubseizoenen. De proef gebruikte echte instroom, verjaardagen, dagelijkse jeugdbeoordeling, training en seizoensontwikkeling. De eerste elftallen en voorzieningen bleven gelijk. Groei is de gemiddelde ratingverandering per gevolgd jeugdspelerseizoen, inclusief spelers die daarna vertrokken.

| Ondersteuning | Nieuwe spelers | Lichtingen zonder nieuwkomer | Gem. instroomrating | Spelerseizoenen | Gem. groei |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2.34 | 2.014 | 150 | 53,36 | 3.055 | +0,628 |
| Basis | 1.982 | 155 | 53,05 | 2.952 | +0,593 |
| Regulier | 2.014 | 150 | 53,36 | 3.055 | +0,628 |
| Intensief | 2.045 | 146 | 53,75 | 3.157 | +0,656 |

Ook bij Intensief kwamen lege en zwakke lichtingen voor. Bij Basis bereikte een nieuwkomer rating 87. De gemiddelde ontwikkeling steeg bij Intensief beperkt. Deze geïsoleerde vergelijking meet geen langetermijnbalans van volledige competities. Voor een volgende evaluatie zijn vooral de medische keuzes later in het seizoen en de doorstroom naar eerste elftallen relevant.

### Herhalen vanuit de projectmap

    bash tools/install.sh --test
    python3 tests/support.py pad/naar/Soccer-Stars-Leagues-2.34-Pages.zip
    node tools/support-audit.mjs 23518
    SSL_SITE=pad/naar/uitgepakte-2.34 node tools/support-audit.mjs 23518
    node tools/simulate.mjs --seed 23518 --seasons 1 --half 5 --audit

Herhaal beide jeugdproeven met 23519 en 23520. De controles gebruiken browseremulatie en de gebouwde spelmotor. Een fysieke telefoon en de openbare website zijn niet getest.
