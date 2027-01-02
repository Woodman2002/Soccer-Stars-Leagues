# Wanneer belooft de huurclub meer speeltijd?

De huurder kende zijn selectie. De oude prognose hield de vermoeidheid van gisteren aan voor alle toekomstige duels. De nieuwe berekening verwerkt het verwachte herstel tot iedere speeldag. Een toezegging blijft een keuze.

| Eerste seizoen, startwaarde 23901 | Auxerre, Carlos Suárez | Coventry City, Adrián Morales |
|---|---|---|
| Waarschuwing van de verhuurder | Girona op dag 52 | Villarreal op dag 133 |
| Inzet bij antwoord | 251,375 van 450 minuten op dag 56 | 375,696875 van 1.260 minuten op dag 140 |
| Toen verwacht en opnieuw toegezegd | 68,02% verwacht, 81% toegezegd | 49,07% verwacht, 65% toegezegd |
| Werkelijk na antwoord | 813,66875 van 1.260 minuten (64,58%) | 25,365625 van 90 minuten (28,18%) |

**Auxerre.** Er waren elf duels bekend. Later kwamen er drie bekerronden bij. Met dezelfde gegevens van dag 56 stijgt de verwachting naar 71,03%. De huurder doet opnieuw de riskante toezegging van 81%. De oorspronkelijke afspraak blijft staan.

**Coventry.** Met één duel over was 63% over alle duels al onhaalbaar. De nieuwe afspraak gold alleen voor het laatste duel. De werkelijk geregistreerde beslissing vroeg bij de toenmalige voorkeuren en het vertrouwen een verwachting boven 40,1825%. Alle acht spelers waren bij aftrap volledig fit.

De volledige wereld van dag 140 ontbreekt. De vergelijking gebruikt de acht werkelijke spelers, hun profielen van dag 56 en het tekort van dag 140. De ratings zijn gecontroleerd tegen de aftrap. Met de eerdere vermoeidheid geeft de oude code 42,33% en een toezegging. De nieuwe geeft 30,50% en wijst op de concurrentie. Bij de gemeten fitheid komen beide op 30,50%. De bovengrens bij volledig herstel is 38,82% voor deze groep, ook bij een andere speelstijl of roulatie. Het script toetst alle vier voorkeurskenmerken en begrenst elk interval in het volledige roulatiebereik. Dat onderbouwt het verschil zonder een exacte nieuwe dag-140-uitkomst te claimen.

**Opstelling.** De tweede afspraak verkleinde het nadeel voor Morales bij de keuze van de vijf spelers. Hij bleef reserve. Bij Suárez gaf op dag 79 juist een persoonlijke toezegging de doorslag voor zijn basisplaats. In geen van de 33 gecontroleerde opstellingen kantelde de keuze door uitsluitend de tweede clubafspraak. Dit vergelijkt telkens dezelfde wedstrijdinformatie. Het meet geen doorwerking in latere duels.

**Breder.** De gemiddelde absolute afwijking ten opzichte van de latere inzet uit de oude reeks daalde bij 93 interne huurperiodes op dag 56 van 5,74 naar 4,96 procentpunt. Bij 15 veranderde de verwachting meer dan vijf punten. Dit ene meetmoment bewijst geen langetermijneffect.

## Herhalen

Zet de drie bestanden naast elkaar. Voer vanuit de projectmap het volgende uit met het juiste pad naar het script.

```sh
SSL_SITE=dist/site node pad/naar/huurprognose341.mjs
```

Getest met Node 24.22.3 op de oude rekenkern `51f4e554` en de nieuwe `6a32d8df`. Het script berekent beide voorbeelden via de spelcode en toetst de vastgelegde opstellingsscores en 93 meetparen uit het gegevensbestand. Dat bevat ook de eerdere antwoorden en de controlepunten van de afzonderlijke herhaling. Tot dag 139 kwamen alle 1.914 uitslagen en op elk meetpunt de actieve huurders, eigenaars, spelers, vervolgafspraken en minutentellers overeen. De opstellingscontrole loopt tot en met dag 146. Het script start geen seizoen.
