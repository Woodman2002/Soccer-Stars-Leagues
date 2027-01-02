# Waarom een huuraankoop en een verlenging elkaar kunnen verdringen

Vervolg op de [tien jaar](README.md) met twee verschillende bewijsbronnen. De [voorcontracten](voorcontracten.csv) zijn werkelijk beoordeeld in proef 257. De [gecontroleerde herbeoordelingen](../../../../tests/aanvoer257.mjs) gebruiken de spelmotor met hash `cf25d2c726b3659bf437028e3c33c8b2e20ca217bf16430a453c8545469cc5a9` en bewaarde standen uit die eerdere proef.

## Een werkgever kan zijn speler behouden

Het register bevat 4.486 beoordelingen waarvoor minstens één geldig voorcontract resteerde. Een speler kan na uitstel opnieuw beslissen. Bij externe werkgevers gaat het om de volgende aantallen.

| Rating bij beslissing | Verlengen | Andere werkgever | Wachten |
|---|---:|---:|---:|
| Alle | 948 | 824 | 272 |
| 80+ | 185 | 96 | 19 |
| 90+ | 9 | 7 | 0 |

Alle zeven overstappers op 90+ gaan naar een speelbare club. Vier externe werkgevers hebben onvoldoende ruimte voor een eigen voorstel, tweemaal wint een ander aanbod ondanks een geldig tegenbod en eenmaal ontbreekt bereidheid tot verlenging. De vier gevallen met geldgebrek betreffen Ermir Gjasula, Renan Dias, Rafael Marques en Sékou Diomandé. Van die vier hadden de laatste twee al eerder met succes verlengd. De 1.006 verlengingen uit [de jaarafsluiting](werkgevers.csv) volgen uit een andere beslissing.

## Ermir Gjasula en de kosten van twee versterkingen

Bij de externe Duitse werkgever is er in seizoen 1 op dag 22 een geraamd eindsaldo van € 1.743.148. De actuele motor ziet een risico van 0,453 op vertrek voor Gjasula, 30 jaar en 90. De sportieve behoefte houdt dus al rekening met mogelijk verlies van deze speler. Er vinden vervolgens twee inschrijvingen plaats.

| Dag | Besluit in de oude proef | Extra kosten tot jaarafsluiting |
|---|---|---:|
| 25 | Bradley Diallo, 19 jaar en 83, huur van c170 zonder loonaandeel | € 884.000 |
| 26 | Jamal Schulz, 18 jaar en 80, eerste contract voor drie seizoenen | € 77.000 tekengeld en 44 weken van € 17.000 |
| 27 | Resterende ruimte | € 34.148 |

We houden de groep en de verplichtingen van dag 27 vast en zetten voor de beslissing de kalender op dag 86. De huidige motor heeft voor een eigen bod € 151.000 tekengeld en 26 weken loonverschil tussen € 60.000 en € 39.000 nodig. Bij € 696.999 ruimte volgt een financiële weigering. Met € 697.000 kan de club wel een tegenbod uitbrengen. Beide keren gelden ook de grens voor het volgende jaar en de kascontrole.

Als alleen de ruimte stijgt met de kosten van één van de twee versterkingen, lukt het bod in beide gevallen. Als alleen Diallo teruggaat en de kosten bij de huurder blijven, is er nog steeds te weinig ruimte. In het werkelijke logboek kiest Gjasula op dag 86 voor c69 zonder geldig bod van zijn werkgever wegens geldgebrek. Dit bewijst dat de combinatie van uitgaven een verlengbod kan verhinderen. Bij een ander aankoopbesluit zouden ook het elftal, de gesprekken en zijn eigen voorkeur nog kunnen veranderen. De toets voorspelt dus geen handtekening van Gjasula.

## Waar telt een mogelijk vertrek mee?

- [externalFuture42, recruitmentNeed en continuityRisk42](../../../../src/world/recruitment.js) kijken naar vastgelegde terugkeer, aflopende contracten, leeftijd en vertrekintentie. [marketPlan42](../../../../src/world/abroad.js) gebruikt die inschatting voor sportieve behoefte en zoekgedrag.
- In [payroll42, room42, preRoom42 en canHire42](../../../../src/world/abroad.js) wegen huidige lonen, leskosten, huurdelen, doorlopende contracten, terugkerende lonen en toegezegde zomerlonen mee. De zoekroute houdt ook ruimte voor uitstaande voorcontracten. De huurwaardering in `rental44` vergelijkt sportieve waarde met de huursom en de resterende loonkosten. Ze prijst de kans om een verlenging van een andere speler mis te lopen niet apart.
- Een werkelijk verlengbod komt financieel aan bod bij [preRetention42](../../../../src/world/market.js) tijdens de keuze over een voorcontract, en bij [close42](../../../../src/world/abroad.js) bij afloop. Het eerste vergelijkt de extra loonkosten vanaf nu en de kosten in het volgende jaar. De tweede beoordeelt het nieuwe contract na de jaarafrekening. Bij speelbare huurders vergelijkt [foregone42](../../../../src/world/loans.js) bekende alternatieve aanwinsten. Die vergelijking geeft evenmin een reservering voor elke mogelijke verlenging.

Een zinvolle vervolgproef is de eerdere transferkeuze ook te wegen met de verwachte waarde van een haalbare verlenging. Gebruik daarvoor uitsluitend de bekende eigen lonen, vervangingsmogelijkheden en het belang van de speler. Laat de verwachte kosten meewegen in de voorkeur van de club. Boek pas bij een werkelijke verplichting. Een club kan daarmee nog steeds bewust voor de huurder of de jonge aanwinst kiezen. Vergelijk bij meerdere startwaarden waarvoor clubs geld overhouden, hoe vaak een verlenging tot stand komt en hoe de speeltijd en het niveau van beide partijen zich ontwikkelen.

## Toegang tot huur

Een gerichte controle op dag 0 van seizoen 1 en 5 doorloopt de twee zoekrondes op de opgeslagen stand. De externe kant bekijkt 135 mogelijke huurgevallen uit speelbare competities met doorlopend contract, vindt er negentien aantrekkelijk en dient tien biedingen in. De speelbare kant bereikt de beoordeling van 431 externe spelers met doorlopend contract, kiest één koop en geen huur. Het gaat om voorstellen en beoordelingen van een combinatie van club en speler. De voorselectie en waardering verschillen tussen de twee zoekroutes.

Van de 1.724 toetsen van een loonaandeel bij de speelbare huurder stranden 1.032 op de reactie van de externe werkgever en 643 op de speler. Dertien stranden op de prijs of een andere voorwaarde en 36 op het oordeel van de huurder. De vier loonaandelen per geval delen dezelfde uitgangssituatie. Deze twee momenten bewijzen dus geen universele verhouding. De [vijftien gerealiseerde huurcontracten naar speelbare clubs](internationaal.csv) bevestigen dat die route wel open is.

## Bryan Wan-Bissaka

Bij opening 8 is Bryan 19 en 86, leerling van extCOD zonder profcontract. Hij staat niet op de vrije lijst. De actuele motor komt voor één jaar op een aanbod van € 40.500 en een indicatie van € 42.000. Die indicatie zou de speler aanvaarden, maar de contractruimte is te klein.

Bij de laatste keuze in seizoen 9 op dag 172 is hij 20 en 87. In alle vier herbeoordelingen blijft het bod van c137 staan. Alleen het weekloon van extCOD varieert. De duur van één jaar en € 129.000 tekengeld blijven gelijk. De club kan alle varianten dragen. Bij € 51.000 en € 51.500 weigert Bryan, bij € 52.000 en € 55.000 tekent hij. Alleen bij ondertekening betaalt de club het tekengeld. Het feitelijke voorstel bedroeg € 51.000. Na de afwijzing stijgt hij in de oude proef naar 88 en verlaat hij de opleiding zonder professionele inschrijving.

[term44 en reconsider44](../../../../src/world/career.js) schatten een bod op basis van loonpeil, rol, beleid, eerdere weigeringen en eventueel gedeelde voorstellen. Een afwijzing levert geen kennis op van de persoonlijke ondergrens. Hier bleef er op de laatste dag ruimte voor een beter bod. Dat geeft reden om de bereidheid tot een nieuw voorstel te onderzoeken. Het biedt geen grond om afgewezen bedragen automatisch aan te vullen of een leerling te laten tekenen.

## Herhalen

```sh
bron=../scratch/controle257/dist/sim-23901-20
python3 -B tools/aanvoer257.py "$bron" docs/meting-3.0/duur257/aanvoer \
  ../scratch/trainer241/dist/sim-23901-20 --voorcontracten
node tests/aanvoer257.mjs "$bron" --markt
```

De extra Python-optie leest de tien besluitlogboeken en toetst keuze, verlengbod en winnaar onderling. De optionele Node-toets gebruikt de actuele worker en leest de benodigde oude standen opnieuw. Zonder `--markt` blijven de twee brede zoekrondes achterwege. Het testhulpmiddel maakt alleen in zijn tijdelijke kopie interne functies zichtbaar en houdt de afwijzingen per stap bij. Geen enkele opgeslagen stand wordt gewijzigd.
