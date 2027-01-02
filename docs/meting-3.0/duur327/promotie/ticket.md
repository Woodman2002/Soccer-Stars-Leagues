# Wat verandert op de transfermarkt door één Europees ticket?

**Real Sociedad huurde Reece Palmer van Brighton voor € 2.997.000 toen het laatste Spaanse ticket doorschoof.** In de oorspronkelijke situatie volgde op dezelfde ochtend geen transfer voor Real Sociedad. De club kon in beide situaties een ander, gelijk gehouden koopvoorstel financieel dragen. Dat gesprek liep in de twee versies op verschillende punten vast.

## Eén plaats tegelijk

De kopieën begonnen vóór de marktvoorbereiding op dag 0 van seizoen 2, startwaarde 23901, rekenkern `d4e6bda7`. In elk van de acht proeven veranderde precies één land. We namen de laatst geplaatste deelnemer aan de Conference League uit de verdeling en bepaalden met de bestaande toelatings- en ticketfuncties de eerstvolgende gerechtigde. Alle acht reserves stonden op de vorige ranglijst één plaats lager in dezelfde klasse.

De reserve nam de plaats in het deelnemersveld, dezelfde groep en drie nog te spelen wedstrijden over. Het omkeren van die wijziging geeft de volledige begintoestand terug. Geld, eerdere uitslagen, licenties, spelers, contracten, tv-verdeling en de binnenlandse kalender bleven bij aanvang gelijk. De proef legt geen licentiestraf op. Hij onderzoekt de gevolgen van het toegewezen ticket **inclusief** het bijbehorende programma. Er is geen extra geld gestort. Na de toewijzing volgde uitsluitend de gewone voorbereiding van dag 0, zonder gespeelde wedstrijden.

| Land | Oorspronkelijk geplaatst | Verschil loonruimte | Eerste reserve | Verschil loonruimte | Kooptoetsen reserve eerst → na wijziging |
|---|---|---:|---|---:|---:|
| Engeland | Aston Villa | −131.734 | Newcastle United | +124.944 | 0 → 0 |
| Italië | Roma | −154.633 | Inter | +113.685 | 11 → 9 |
| Spanje | FC Barcelona | −276.642 | Real Sociedad | +60.900 | 3 → 4 |
| Duitsland | Borussia Dortmund | −224.005 | Eintracht Frankfurt | +150.437 | 0 → 0 |
| Frankrijk | Marseille | −189.646 | Lyon | +170.361 | 0 → 0 |
| Nederland | FC Utrecht | −60.377 | sc Heerenveen | +177.506 | 0 → 2 |
| Portugal | Benfica | −187.074 | Porto | +313.765 | 0 → 0 |
| België | Club Brugge | −288.936 | Sint-Truiden | +186.662 | 1 → 0 |

De jaarlijkse loonruimte in euro's komt uit de prognose vóór de marktronde. Het geraamde startgeld veranderde steeds met € 817.000. De loonruimte volgt mede uit de beoordeling van terugkerende inkomsten. Noch de aanvangskas noch de oude rechten zijn omgewisseld. De laatste kolom telt beoordelingen van persoonlijke voorwaarden bij koop en transfervrije komst. Eén speler kan bij twee betalingsvormen tweemaal voorkomen. Heerenveen onderzocht bijvoorbeeld tweemaal Jonas Mertens. Een toets is nog geen bod of ondertekening.

Alleen in Spanje veranderde bij de twee betrokken clubs een op die ochtend afgeronde transactie. Ook de andere varianten kunnen later verschillen. Bij de beoordeling zijn registraties die al vóór de marktvoorbereiding op dag 0 bestonden buiten beschouwing gelaten.

## Waarom Real Sociedad geen Carlos Gómez kocht

De AI onderzocht in beide situaties dezelfde speler van Atlético Madrid, met een onmiddellijke transfersom van € 8.257.000, dezelfde contractopties, een tekenpremie van € 21.000 en twee seizoenen looptijd. De kas bedroeg beide keren € 10.408.731. De geraamde jaarinkomsten gingen van € 11.222.067 naar € 12.213.653 en de loonruimte van € 7.035.010 naar € 7.095.910.

| Onderdeel persoonlijk gesprek | Zonder ticket | Met ticket |
|---|---:|---:|
| Berekende rol | Basisspeler | Belangrijke rotatiespeler |
| Eerste weekbod | € 15.200 | € 14.800 |
| Tegenbod speler | € 19.900 | € 19.200 |
| Interne weekgrens bij deze rol | € 19.717 | € 19.319 |
| Persoonlijke toets | Afgewezen | Door naar clubafweging |

Zonder ticket kwam het tegenbod € 183 per week boven de afweging van de koper uit. Met ticket lag het € 119 eronder. Daarna gaf de AI de sportieve aansluiting een positieve score van 2,03406 en de transactie als geheel −4,70802. Daardoor bleef deze aankoop buiten de eindkeuze. Daar lag alleen de huur van Palmer voor, gewaardeerd op 1,62859. De kas daalde naar € 7.411.731. Het verschil is precies de huurvergoeding. De huur is geen rechtstreekse overwinning op een koopbod dat nog op tafel lag.

**Was dezelfde aankoop zonder ticket onbetaalbaar?** Voor een aparte rekentoets namen we het werkelijk besproken pakket van € 19.200 per week en dezelfde rol mee naar de oorspronkelijke kopie, op hetzelfde moment in het gesprek. De toestemming voor de betaling en de houdbaarheidstoets slaagden beide keren. Na transfersom en tekenpremie resteerde in beide berekeningen € 2.130.731. Deze toets deed geen voorstel aan de speler en veranderde niets aan de echte keuze. Hij bewijst geen toestemming van de speler voor de andere rol in de oorspronkelijke situatie.

## Controle en grenzen

De [waarnemingen per land](ticket.json) en de [toets van hetzelfde aanbod](aanbod.json) bevatten de controlesommen van de bron, rekenkern en eindtoestanden. Voor de oorspronkelijke en Spaanse situatie leverden de ongemeten ochtend, de gemeten ochtend en de afzonderlijke financiële controle per situatie dezelfde SHA-256 van de volledige JSON-wereld op. De prijs bij de persoonlijke toets staat in euro's. Alleen de oorspronkelijke transferregels in `bedragen` gebruiken duizenden euro's.

De Spaanse speler werd geselecteerd na een verkennende vergelijking. Dit is bewijs van een mogelijk gevolg. Het zegt niets over de frequentie in onafhankelijke carrières, de rest van de zomer of het uiteindelijke rendement. De proef verschuift het recht op deelname bij de marktopening. Een werkelijk andere einduitslag kan al eerder clubwaardering, contracten en tegenstanders hebben veranderd. De eerdere [controle van de uitbetalingen](../overgang.md) en de [historische marktuitkomsten](README.md) beantwoorden die vragen gedeeltelijk.

Het [programma](../../../../tools/inkomsten331.mjs) leest de bewaarde uitgangssituatie en toetst beide invoerbestanden aan hun controlesom. Uitvoeren vanuit de projectmap met de overeenkomstige bronindeling bij de gebundelde rekenkern geeft dezelfde twee kleine bestanden.

```sh
export SSL_SITE=../scratch/controle327/sterk/dist/site
wereld=../scratch/controle327/hervatting/d4e6bda7/2-0.v8.gz
node tools/inkomsten331.mjs "$wereld" > /tmp/ticket.json
node tools/inkomsten331.mjs "$wereld" --aanbod /tmp/ticket.json > /tmp/aanbod.json
cmp /tmp/ticket.json docs/meting-3.0/duur327/promotie/ticket.json
cmp /tmp/aanbod.json docs/meting-3.0/duur327/promotie/aanbod.json
```
