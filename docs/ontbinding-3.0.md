# Contract beëindigen met wederzijds goedvinden

Onderdeel 241 en 13-10, met controles voor 13-07, 13-12 en 13-13. Een trainer of actieve eigenaar opent **Selectie → Contracten → speler → Ontbinding bespreken**. Na de eerste bespreking kan de speler weigeren of eenmalig een bedrag vragen. De club kan het voorstel aanpassen, de gevolgen bekijken en alsnog besluiten het contract te behouden. Alleen de laatste bevestiging beëindigt een contract.

## De afweging

Een transferverzoek is geen toestemming om werkloos te worden. De speler vergelijkt de afgesproken rol, zijn feitelijke inzet en zijn uitzicht op minuten wanneer hij fit is. Binding, vertrouwen, geduld, zekerheid, ambitie en loon tellen mee. Een lege wedstrijdkalender geldt niet als bewijs dat een trainer hem passeert. Bij een relatief hoog loon of tijdens revalidatie kan een groter deel van het resterende salaris nodig zijn voor een akkoord. Een schatting van een vervangend loon levert geen toezegging of kasopbrengst op.

De AI beoordeelt een eerder aangeboden speler bij een bestaande contractronde. De beoordeling houdt rekening met de duur van het aanbod, belangstelling, de mogelijke verkoopopbrengst, loonbesparing, betalingsruimte, de rol in het team, concrete biedingen, komende duels en de volgende inschrijving. Een scout die komt kijken is geen koper. Voor de menselijke beslisser zijn gevolgen voor inschrijving en wedstrijdgroep waarschuwingen. De club kan vrijwillig een risico nemen. Een bindend voorcontract, reeds afgesproken overstap, lopende huur of faillissement verhindert een afzonderlijke ontbinding.

## Geld en rechten

- De vertrekvergoeding komt één keer ten laste van de clubkas en verschijnt bij de contractkosten. De club mag in hele euro’s bieden, ook nul. Openstaande salarissen, bindende termijnen en toezicht blijven meetellen. Onder een transferverbod kan een kosteloos vertrek nog mogelijk zijn. Dat geeft de club geen toestemming om een vervanger te contracteren.
- Via de bestaande loonverrekening blijft het salaris tot de dag van het akkoord onderdeel van de normale betaaldag. Eerdere betalingen, trainingskosten en bestaande termijnen blijven staan. Er is geen verkoopwinst. Eerder aangekochte doorverkooprechten op een verkoop door deze werkgever eindigen zonder uitkering. Er ontstaat geen transfersom of nieuwe kopende club.
- Voortaan staat de speler één keer op de vrije markt. De historie bevat de oude club, datum en het wederzijdse akkoord. De publieke melding noemt geen privévergoeding. De zoekduur begint op de echte vertrekdag. Een open verkoopdossier en niet-bindende aanvragen voor die speler worden opgeruimd. De eerdere werkgever blijft bekend.
- De bestaande cluboptie blijft een apart recht op één verlenging volgens het gesloten contract. Een afkoopsom of geactiveerd degradatiebedrag regelt de verkoopvoorwaarden. Geen van beide maakt de speler bij een verzoek automatisch vrij.

## Gerichte proeven

De tien gevallen in `tests/ontbinding.test.mjs` controleren een weigering ondanks een transferverzoek, een tegenvoorstel van één euro, wijziging van de rol tussen voorstel en akkoord, bevoegdheden van de trainer en eigenaar en de grens van één euro aan vrije kas. De proeven omvatten ook eerder betaald loon, verdiend loon op een tussenliggende dag, een bestaande termijn en voorwaardelijke post, een oud doorverkooprecht, achterstallig loon, toezicht, blessure, open bod, getekend voorcontract, dubbele bevestiging en herladen via de gewone back-up. Iván Ortiz krijgt in afzonderlijke kopieën bij een eigen besluit en bij een bestuursbesluit dezelfde afrekening. Een lopend bod of onvoldoende dekking voor het vijftal verandert de afweging.

`tests/ontbinding.py` test offline in Chromium vanuit de Pages-ZIP. In de bewaarde uitgangsstand van PSV weigert Bradley Dupont. Milan Hoekstra vraagt € 191.547. Een lager bod met één euro verschil voldoet niet. Een hogere betaling van € 191.548 kan de club annuleren. Na bevestiging en een dubbele klik resteert € 4.944.758. De controle na offline hervatten telt één speler op de vrije markt en één vergoeding.

`tests/uitschrijving49.py` behandelt een uitgesloten club met vier aflopende contracten. Trainer en eigenaar kunnen een speler aanbieden en met wederzijds goedvinden laten vertrekken. Het scherm waarschuwt voor de volgende inschrijving en voorspelt geen reglementaire nederlaag in een seizoen zonder programma. Beide scripts meten de schermen op zeven formaten en met dubbele tekst op 320 pixels. Deze opgestelde gevallen vervangen geen historische herhaling van Antonio De Santis. Het externe bestand `before-5-19.v8.gz` uit onderzoek 2.44 ontbreekt in deze checkout.

## Onafhankelijke controle op bewaarde ochtenden

`node tools/ontbinding.mjs PAD/before-{1,2,3}-{17,22}.v8.gz` gebruikt wegwerpkopieën van de autonome reeks 23901 met speelduur 20. De bewaarde standen waren van vóór de nieuwe contractroute. De gerichte hertoets gebruikte worker `49670e303107bee5bdf9f82a56229467946fb39b0ab5abf4d08beb0d664f317f`. Elke keer zijn alle 272 clubs onderzocht, zonder tijd te laten verstrijken.

| Seizoen en dag | Eerder aangeboden | Minstens één actieve volger | Speler wil praten | Voorstel uitvoerbaar | Ook bestuur kiest vertrek |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 · 17 | 139 | 133 | 27 | 5 | 0 |
| 1 · 22 | 132 | 130 | 28 | 14 | 0 |
| 2 · 17 | 154 | 153 | 82 | 80 | 1 |
| 2 · 22 | 139 | 139 | 69 | 68 | 1 |
| 3 · 17 | 266 | 262 | 163 | 156 | 1 |
| 3 · 22 | 250 | 249 | 151 | 149 | 2 |

De twee ochtenden in seizoen 2 betreffen dezelfde speler, Geovany Lopes bij Mafra. In seizoen 3 konden Lander Dumont, Alexandre Morel en Cédric Goossens vertrekken. De proef beoordeelt ook clubs die die dag zelf geen contractronde plannen. De uitkomsten zijn gevoeligheidsmetingen, geen waargenomen uitgaande spelersstroom in een nieuw seizoen. De proeven veranderen geen historische uitkomsten.
