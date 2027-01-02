# Sponsoronderhandelingen en onbetaald loon

## Virton

In reeks 121 op dag 18 van jaar 4 stond Virton € 26.137 rood. Er was € 48.276 loon achterstallig. Werf Krediet, Plein Sport en Aero Reizen boden elk € 4.000 als basis. Bij Plein Sport hing een deel van het bedrag af van de stadionbezetting. De andere twee garandeerden € 4.000. Het bestuur vroeg drie keer 1% opslag. Alle drie trokken zich terug. Een akkoord zou na afronding hetzelfde contractbedrag hebben gegeven.

Het bestuur berekent nu eerst hoeveel een geslaagde tegenvraag werkelijk kan opleveren. Het onderhandelt eerst over de minder aantrekkelijke voorstellen en kan een eerdere weigering of lager tegenbod meewegen. Per keuze bekijkt het welke andere geldige offerte nog beschikbaar is. De verwachte belangstelling voor een thuiswedstrijd is bruikbaar bij de commerciële waardering. Voor achterstallige betaling telt van een alternatief alleen de gegarandeerde ondergrens. Hetzelfde bedrag kan in beide overwegingen terugkomen. Daarom telt alleen het grotere verlies bij een eventuele weigering.

Virton houdt in de herhaling Werf Krediet voor € 4.000 over. Dat jaarbedrag wordt via de betaalweken verdiend. Het is te klein om het eerder gevonden verschil van € 53.561 tussen openstaande vorderingen en onderbouwde contractwaarde zelfstandig te dichten. Of andere beslissingen na dat extra contract het faillissement zouden veranderen, volgt hier niet uit.

## Dezelfde voorstellen bij een andere kas

Bij Famalicão in jaar 1 verkiest het bestuur met voldoende kas Gras Sport. Dat geeft € 233.280 zekerheid en bij volledige bezetting € 501.120. Met de oorspronkelijke krappe kas en € 203.534 loonachterstand kiest hetzelfde bestuur voor € 398.000 vast. Bij de historische bezetting leverde Gras Sport uiteindelijk € 493.835 op. In deze vergelijking kost de grotere zekerheid dus € 95.835 aan uiteindelijke inkomsten. In een aparte proef vraagt een zeer risicobereid bestuur ook bij de laatste beschikbare offerte meer en verliest alle drie de sponsors. Een terughoudender bestuur met dezelfde offertes houdt zijn laatste garantie.

Een advies van de trainer en een eerder uitonderhandeld eigenaarsbod blijven afzonderlijk gecontroleerd. De trainer kan geen handtekening afdwingen. De eigenaar behoudt de mogelijkheid om zelf te onderhandelen. Een bestaande handtekening blijft staan. Opnieuw openen of dezelfde termijn twee keer afrekenen verandert de betaling niet.

## Acht historische seizoenen

De historische code is in 68 en 121 elk voor vier jaren van ochtend 17 tot ochtend 19 herhaald. Na elk van de acht herhalingen was de wereld volledig gelijk aan de onafhankelijke opname van ochtend 19. Per onderhandeling zijn de drie oorspronkelijke voorstellen en alle oorspronkelijke antwoorden opnieuw gereconstrueerd en gecontroleerd voordat de nieuwe keuze werd doorgerekend. Boavista in jaar 4 van reeks 68 ontbrak terecht wegens de gemiste inschrijving.

| Controle | Oorspronkelijk | Nieuwe afweging |
| --- | ---: | ---: |
| Clubjaren met voorstellen | 2.175 | 2.175 |
| Vragen om opslag | 5.349 | 4.863 |
| Waarvan geen extra euro mogelijk was | 469 | 0 |
| Ingetrokken voorstellen | 46 | 22 |
| Zonder overgebleven contract | 7 | 0 |
| Gegarandeerde jaarbedragen | € 798.913.000 | € 801.084.600 |
| Geramd bij het tekenen | € 1.023.644.513 | € 1.023.532.079 |
| Afrekening bij dezelfde werkelijke bezetting | € 1.047.368.884 | € 1.047.311.503 |

Bij 2.127 onderhandelingen blijven de financiële voorwaarden gelijk. In 37 gevallen stijgt de garantie en in 11 daalt ze. Het verschil tussen de afrekening en de raming volgt uit de werkelijke bezetting en de werkelijk gespeelde Europese thuisduels. De oorspronkelijke afrekening sluit voor alle 2.175 clubjaren op de kasboeken. De nieuwe bedragen gebruiken diezelfde bezoekers en Europese thuisduels. Het doorspelen van een hele loopbaan met andere sponsorafspraken kan andere ontwikkelingen opleveren.

## Herhalen

De wereldbestanden moeten uit een vertrouwd lokaal archief komen. Gebruik de bijbehorende site en voer de eerste regel per reeks en per seizoen uit met een aparte bestandsnaam. De tweede regel leest alle acht uitkomsten. De jaarboeken worden gemaakt met `tools/jaarboeken49.sh`. Voor een exacte herhaling van de contractkeuze zijn de versiecodes van de oorspronkelijke en de nieuwe code in de bronnentabel opgenomen.

```sh
node tools/sponsorbron49.mjs ARCHIEF SITE BESTAND.json.gz REEKS JAAR
node tools/sponsorkeuze49.mjs NIEUWE_SITE KEUZES.json.gz BRONMAP/*.json.gz
python3 tools/sponsorbedragen49.py KEUZES.json.gz RESULTAAT 68 BRONNEN68 121 BRONNEN121
python3 tests/sponsorafweging49.py
node --test tests/sponsorafweging49.test.mjs tests/sponsoradvies49.test.mjs tests/sponsortaak.test.mjs
```

## Herhaling na de clubwissels

De meetcode zocht de drie vervangen clubs ten onrechte in de huidige startlijst. Ze haalt Oxford United, Plymouth Argyle en Mirandés nu onder hun eigen oorspronkelijke ID uit de historische clublijst. De landcode, de naam, alle offertes en alle oorspronkelijke tegenreacties moeten overeenkomen. Beide versies van de afweging leverden per clubjaar dezelfde gegevens als bij de oorspronkelijke vergelijking, in alle 2.175 gevallen. Dit is een herhaling van de keuzes met de vastgelegde voorstellen en bezetting, geen nieuwe simulatie van acht seizoenen.
