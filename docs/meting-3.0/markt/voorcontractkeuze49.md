# Waarom er op de eerste dag soms geen extern voorcontract wordt aangeboden

Proef met PSV en startgetal 23901. De oude toets verwachtte op dag 86 gelijktijdig voorstellen in vier richtingen. De twee markten werken met dezelfde openingsdatum, waarna de clubs zelf hun kandidaten kiezen. De peiling bekijkt telkens dezelfde ochtend in een nieuwe kopie. Er is geen overstap gegarandeerd. Een voorcontract vereist ook nog instemming van de speler.

## Buiten de acht speelbare landen

De tabel gaat uitsluitend over een externe club die een prof bij een andere externe club benadert. Een positieve beoordeling betekent dat deze mogelijkheid kan meedoen aan de uiteindelijke afweging.

| Worker en beginstand | Beoordeeld | Positief | Voorcontract aangeboden |
|---|---:|---:|---:|
| 121, eigen beginstand | 29 | 15 | 2 |
| 161, eigen beginstand | 20 | 6 | 1 |
| 236, beginstand van vóór de nieuwe loonstappen | 29 | 13 | 2 |
| 236, alleen de oude bepaling van het openingssaldo | 26 | 14 | 0 |
| 236, eigen beginstand | 22 | 13 | 0 |

De eerdere beginsituatie van 23901 brengt bij de huidige regels precies dezelfde twee combinaties terug als de worker van proef 121. José Gutiérrez krijgt een voorstel van de Algerijnse werkgever en Kevin André van de Schotse. De voorwaarden verschillen. Alleen het herstel van de oude berekening van de openingskas blijkt onvoldoende. Welke spelers vrij zijn, wie nog onder contract staat en wie de scout spreekt, kan bij een gewijzigde beginstand verschillen. Het experiment wijst geen afzonderlijk loon of bedrag aan als enige oorzaak.

Bij de eigen beginstand van 236 kwamen de dertien positieve beoordelingen uit zeven zoekrondes. Vier werkgevers gaven voorrang aan een prof in de acht landen. De Panamese werkgever koos voor een vrije speler. Bij Julian Walter en Olivier Kakuta kreeg afwachten tot het contract afloopt een hogere beoordeling dan een direct aanbod voor de zomer. De buitenlandse clubs registreerden in die twee gevallen hun belangstelling. Een bindend aanbod voor dezelfde speler van diezelfde club ontbrak terecht.

## Grens, tegenproef en herhaling

Op dag 85 doet geen van beide markten een voorcontractvoorstel. Op dag 86 doet de actuele wereld van 23901 er 65 tussen de acht landen, 3 voor een prof van buiten de acht en 10 van een externe club voor een prof in de acht. De contacten wisselen dagelijks. In zeven afzonderlijke kopieën met dezelfde selecties, middelen en werkgevers doen de externe clubs onderling op dag 86 tot en met 92 respectievelijk 0, 0, 1, 2, 1, 3 en 2 voorcontractvoorstellen. De proef vergelijkt uitsluitend het effect van de zoekdag.

De toets behoudt de oorspronkelijke grenscontrole en alle vier de werkelijk ingediende richtingen op de openingsdag voor de eerdere wereld van 23901 en een nieuwe wereld met het gebruikelijke testgetal 123. De actuele 23901 krijgt daarnaast eigen controles op beide zijden van de grens, op het beter gewaardeerde uitstel en op de ingediende voorstellen tijdens de eerste zeven zoekdagen. Elke offerte ondergaat dezelfde controle op speler, bevoegdheid, loon, datum, duur, eventuele dubbele aanbieding en concurrerende dossiers.

Herhaal met de gebundelde bron vanuit de spelmap.

```sh
node --test --test-concurrency=1 tests/precontract-search42.test.mjs
node tools/voorcontractkeuze49.mjs --openingen
```

De tweede opdracht leest de rangorde van de werkgevers op dag 86 uit een tijdelijke testmodule. Na die stap moet de volledige JSON van de carrière overeenkomen met de uitvoer van de ongewijzigde worker op dezelfde invoer. Voor eerdere versies kan `SSL_SITE` naar de overeenkomstige map `dist/site` verwijzen. Gebruik dan de tweede opdracht zonder `--openingen`. De uitvoer bevat de volledige SHA-256 van de worker. De drie gecontroleerde versies beginnen met `99e825dc`, `cbf47390` en `f642dc0f`.
