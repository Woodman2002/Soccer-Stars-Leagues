# Bankgrens bij een exact half duizendtal

## Oorzaak en gevolg

Burnley tekent bij start 23901 voor € 28.375 per week. De jaarlijkse loonafspraak is € 1.475.500. De bank beoordeelt een heel loonjaar in duizenden euro's. Het optellen van de tien lonen in de oorspronkelijke volgorde leverde 1475,4999999999998 op, tegen 1475,5 in omgekeerde volgorde. Daardoor nam de bank respectievelijk € 1.475.000 en € 1.476.000 mee. Alleen het tweede bedrag volgt de bestaande regel voor een half duizendtal.

Bij de echte openingskas van € 635.671 begrenst de vaste inkomensnorm beide gevallen op € 262.000. Om het verschil te isoleren, is de kas vervolgens in een kopie op € 248.026 gezet. De bank moet dan € 30.500 aan eerste rente en aflossing kunnen bedienen. Dat past precies bij € 100.000 krediet. De tweede afwijking ontstond wanneer de kasdekking in duizenden 30,499999999999943 werd. De bank weigerde dan een passend bedrag. Dezelfde selectie kreeg zo door de volgorde een grens van € 102.000 of € 99.000.

Zonder andere ontvangsten is de meerjarige toets bij die lagere kas ongunstig. In een aparte tegenproef dekt een invorderbare factuur van € 400.000 de latere tekorten. De lening kan dan werkelijk worden verstrekt, uitsluitend binnen de kredietgrens. Een cent te weinig voor die grens blijft een weigering. De eigenaarscontrole gebruikt een afzonderlijke kopie met aandeelhouders en een werkelijke aandelentransactie. Burnley is in de oorspronkelijke stand een ledenclub.

## Correctie

- De bank telt contracten in centen op. Een oud loon met een echte fractie van een cent blijft intact. De jaarlijkse raming wordt één keer op dezelfde duizenden als voorheen afgerond.
- Een terugkerende huurling, een verplichte koop, een gereserveerde komst en een voorcontract tellen onder hun reeds bestaande voorwaarden mee. De berekening verandert geen getekend contract, eerdere boeking of salarisfactuur.
- De grens voor de eerste rente en aflossing gebruikt hele betaalbare euro's. De correctie voor rekenruis volgt de grootte van de samenstellende bedragen. Een grote kas minus een groot loonjaar kan immers een kleine resterende ruimte geven. De bank blijft afzonderlijk de hele looptijd beoordelen.

## Controle

In de oorspronkelijke clubuitgave mislukten alle acht proeven van `tests/bankafronding49.test.mjs`. Dezelfde proeven slagen na de aanpassing. De gecontroleerde starts omvatten ook een voorcontract, verplichte koop, verhuur, uitgestelde overdracht, eigenaar en bestuur.

De aanvullende berekening in `node tests/bankcent49.mjs` vergelijkt 262 mogelijke kredieten bij twee spelersvolgorden en vijf kasstanden rond elke grens. Daarna volgen 20.000 synthetische combinaties van lonen, bezetting en kas. De grote selecties zijn rekenproeven. Ze doen geen uitspraak over normale selectiegroottes.

Een afzonderlijke vergelijking op acht bewaarde spelstanden telde 2.176 clubmomenten. Bij zeven clubs veranderde de kostenraming in totaal twaalf keer. De werkelijke kredietgrens, kas, balans, weekfactuur en gewone begroting bleven daar gelijk. Het gecontroleerde voorbeeld van Burnley hierboven laat zien wanneer het verschil wel tot een andere kredietbeslissing kan leiden.
