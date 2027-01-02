# Wat kost een dag doorspelen?

Alle metingen zijn gedaan met Chromium 156.0.8078.79 op dezelfde Linuxcomputer met een scherm van 390 bij 850 CSS-pixels voor het doordraaien. Het gaat om drie herhalingen per beginsituatie, met de echte wedstrijd- en marktberekeningen. De eerste reeks liep tegelijk met meerdere andere zware taken. Bij de tweede zijn twee testreeksen en de lange huidige carrière tijdelijk gepauzeerd. Er draaiden nog twee historische berekeningen op de achtergrond. De tweede ZIP bevat ook de correctie voor verouderde scoutingsrapporten. De beginsituatie en de bewaarde eindtoestand waren op alle drie dagen in beide versies exact gelijk. Dit is geen snelheidsvergelijking tussen twee apparaten of een meting op een Galaxy A36.

## Werkelijk verstreken seconden

| Handeling | Eerste mediaan | Eerste traagste | Tweede mediaan | Tweede traagste |
|---|---:|---:|---:|---:|
| Installeren en klaar voor gebruik | 8,75 | 11,89 | 1,10 | 1,28 |
| Elf zetten van een oude film controleren | 3,31 | 3,43 | 0,66 | 0,67 |
| Dag 22 met 15 overgangen | 11,96 | 12,92 | 2,13 | 3,02 |
| Dag 27 met 128 wedstrijden | 90,02 | 115,18 | 26,69 | 27,50 |
| Jaarwisseling naar seizoen 2 | 9,49 | 10,46 | 2,48 | 2,87 |

De tijd van een speeldag loopt tot na de schermopbouw. Afzonderlijke medianen hoeven niet op te tellen tot de mediaan van het geheel. Het laden van 2.48, de overdracht van een echte carrière en het opnieuw openen van de oude partij zijn per versie op schone opslag gecontroleerd. De twee eerder gespeelde duels, de elf bewaarde zetten en de drie al gespeelde zetten van het lopende duel gaan mee. De filmmeting meet de bediening van de herhaling en de controle van de elf zetten. Een wedstrijd op normale snelheid duurt langer.

## Wegschrijven en heropenen in de tweede reeks

| Dag | Eerste opslag | Lezen | Openen na lezen | Vervolgopslag | Herlezen |
|---|---:|---:|---:|---:|---:|
| 22 | 65 ms | 85 ms | 28 ms | 60 ms | 52 ms |
| 27 | 48 ms | 67 ms | 24 ms | 189 ms | 109 ms |
| Laatste dag | 806 ms | 374 ms | 56 ms | 331 ms | 187 ms |

Bij de volle speelronde kostte alleen het rekenwerk in de tweede reeks mediaan 26,07 seconden. De grootste afstand tussen twee beeldverversingen in die drie ronden was 283 ms. Bij de jaarwisseling kwam één interval op 1.283 ms. Snelheid en vloeiendheid blijven dus aandachtspunten. De drie metingen onder zware belasting zijn bewaard.

## Omvang

De ZIP van de tweede reeks is 30.491.980 bytes. Uitgepakt zijn het 35.758.404 bytes. In een schone offline installatie stonden na de start 419 unieke cachebestanden met samen 11.321.620 bytes. Daarvan is 2.125.540 bytes geluid. Optionele downloads kunnen dit later verhogen. Bij de [afzonderlijke opslagproef](opslag.jsonl) op de eerste versie was de spelwereld als JSON op de eerste dag 2.891.322 bytes en op de openingsdag van seizoen vier 37.561.044 bytes. De exportbestanden maten 382.778 en 9.424.265 bytes. Een export, een uitgepakte wereld en een cache hebben verschillende functies en groottes.

## Herhalen

De [eerste reeks](tijden.jsonl) en de [tweede reeks](herhaling.jsonl) bewaren de versie, de computerbelasting per proef, alle tijden en de controlesommen. De [controle](samenvatting.py) vergelijkt de beginstanden en rapporten, berekent de medianen en meldt ook de uitersten.

```sh
python3 -B tests/speeltempo49.py "$ZIP248" "$PROEF257" --archive "$ZIP3" --herhaal 3
python3 -B tests/omvang49.py "$PROEF257/before-1-0.v8.gz" "$PROEF257/before-4-0.v8.gz" --zip "$ZIP3"
python3 -B docs/meting-3.0/speeltempo/samenvatting.py
```

## De uitrol van een vrije schijf

Bij een vrije baan kan de motor een deel van de controles overslaan zolang de schijf geen rand of andere schijf kan bereiken. De positie, botsingen en draaitijd komen nog steeds uit de gewone simulatie. De regressieproef in `tests/uitrol49.test.mjs` vergelijkt die berekening met de volledige route. De aparte prestatietest gaat over de overgang van de eerdere 3.0 naar bouw 286. Latere veranderingen aan de wedstrijdkeuze vallen buiten deze vergelijking.

De [browserproef](speeldag27.jsonl) gebruikt dag 27 van het eerste seizoen met 128 wedstrijden en startwaarde 23901. Alle zes runs hebben dezelfde beginstand en exact dezelfde eindstand na het opslaan en teruglezen. Tijd in seconden tot het scherm weer bedienbaar was.

| Paar | Eerder | Met kortere controle | Eerst uitgevoerd |
|---|---:|---:|---|
| 1 | 30,37 | 30,69 | Eerder |
| 2 | 37,11 | 35,32 | Nieuwe berekening |
| 3 | 37,25 | 31,24 | Eerder |

Over drie proeven samen daalde de tijd van 104,73 naar 97,26 seconden. Eén paar was iets trager. Deze tijden zijn inclusief voorbereiding, opslaan en tonen. Er draaiden andere onderzoeken op dezelfde computer.

De [andere meting](duels27.tsv) speelt elke opdracht afzonderlijk door beide versies van de wedstrijdmotor en wisselt de volgorde per paar. Het volledige wedstrijdobject was bij alle 128 paren gelijk. Ook de JSON-controlegetallen komen overeen. Bij opdracht 38 verschilde de interne binaire V8-weergave ondanks gelijke gegevens. Per regel staan het volgnummer van het duel, de versie, de controle van het wedstrijdobject, de stand en drie tijden in milliseconden. De laatste drie kolommen zijn verstreken tijd, processortijd van het proces en processortijd van de uitvoerende draad. Die laatste daalde in totaal van 55,16 naar 49,69 seconden.

`python3 -B docs/meting-3.0/speeltempo/dag27.py` controleert de paren en telt de tijden opnieuw. Het resultaat is geen snelheidsbelofte voor een telefoon.
