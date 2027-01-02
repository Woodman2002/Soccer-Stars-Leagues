# Welke clubs en spelers blijven aan de top?

De top tien kan als groep sterk blijven terwijl meerdere oorspronkelijke topclubs terugvallen. In proef 121 zakten bijvoorbeeld Barcelona van 94 naar 86,8 en Chelsea van 86,6 naar 80,2. Napoli steeg van 80,8 naar 90,6. In de tweede proef zat Napoli bij de laatste opening niet bij de beste tien. Daar kwam onder meer Crystal Palace binnen, van 80,2 naar 88,8.

## Dezelfde clubs tegenover de tien sterkste van dat moment

Elke opening vergelijken we de vijf hoogste basisratings van aanwezige spelers, los van fitheid en de gekozen opstelling. Een club met minder dan vijf spelers krijgt geen cijfer. In de oorspronkelijke top tien zijn beide standen volledig. In de laatste opening ontbreken buiten die groep zeven clubs in 121 en vier in 257. Die tellen niet als nul. Een gelijkspel op plaats tien en elf staat apart in de bestanden. Bij de begin- en eindstand van beide proeven was er geen gelijke grens.

| Meting | Eerste tien bij de start | Dezelfde tien na tien jaar | Daarvan gedaald | Actuele tien na tien jaar | In beide groepen |
|---|---:|---:|---:|---:|---:|
| [Verslag 2.43](../../../archief/uitkomsten-2.43.md) | 90,94 | 88,28 | zie toelichting | 90,78 | 6 |
| [121](121/topclubs.csv) | 91,20 | 89,48 | 6 | 91,18 | 6 |
| [257](257/topclubs.csv) | 91,20 | 90,04 | 7 | 91,44 | 7 |

De opdracht noemt negen terugvallers. De gepubliceerde gemiddelden en de overlap in 2.43 zijn onvoldoende om dat aantal of de identiteit van de negen clubs rechtstreeks uit af te leiden. PSV vervulde daar een passieve gebruikersrol. De beide latere proeven hadden dezelfde startwaarde 23901 en een volledig door de computer beheerde markt. Het zijn verschillende spelversies. Het verschil tussen de reeksen bewijst op zichzelf geen effect van een specifieke wijziging.

## Wie vervangt de hoogste spelers?

De wereld omvat alle profs bij speelbare en externe werkgevers en zonder club. Opleidingsspelers tellen pas mee als prof. Een opvolger uit de eerste lichting begon als prof onder de grens. Een andere opvolger had op de eerste peildatum geen profcontract. Deze telling omvat alleen de openingen en mist kortstondige pieken gedurende een seizoen.

| Meting | Minstens 90 bij start | Nog steeds minstens 90 | Andere startprofs op 90 | Nieuwe profs op 90 | Eindtotaal | Minstens 95, begin → einde |
|---|---:|---:|---:|---:|---:|---:|
| 2.43 | 46 | 18 | onbekend | onbekend | 45 | 13 → 6 |
| [121](121/generaties.csv) | 49 | 17 | 14 | 15 | 46 | 13 → 9 |
| [257](257/generaties.csv) | 50 | 18 | 14 | 11 | 43 | 13 → 9 |

De aanvoer vult in deze twee proeven niet alle vertrekkers en terugvallers aan. Bij 95 of hoger blijven er in elk geval drie van de oorspronkelijke dertien op dit niveau. Aan het einde van 257 zitten ook twee spelers met 90 of meer nog in opleiding. Deze aantallen geven geen aanleiding om toekomstige spelers een rating of bestemming op te leggen.

## Wat verandert er aan de basis?

In de vaste startgroep onder 55 kwam de gemiddelde jaarverandering in de twee oude proeven vooral door andere spelers bij de beste vijf. Van de stijging met 1,08 punt in 121 kwam 0,15 van dezelfde spelers en 0,93 van wisselingen. In 257 was de uitsplitsing 0,18 en 1,01 bij een totaal van 1,19. Er waren 74 en 86 jaarlijkse dalingen. Er ontbraken respectievelijk 43 en 35 bruikbare paren van twee opeenvolgende openingen. Vooral bij kleine selecties vertekent het weglaten daarvan het beeld van de rest van de competitie. De herkomst van de instroom is per speler op de eerste dag van het meetjaar vastgesteld. Een wisseling kan ook van de eigen bank komen.

[121 per groep](121/groepen.csv) · [257 per groep](257/groepen.csv) · [121 per club](121/clubontwikkeling.csv) · [257 per club](257/clubontwikkeling.csv) · [121 per speler](121/topspelers.csv) · [257 per speler](257/topspelers.csv)

De [berekening](../../../../tools/sterkte331.py) telt de verandering van de blijvers gedeeld door vijf op bij het verschil tussen de som van de nieuwkomers en de som van de vertrekkers gedeeld door vijf. Dit moet exact op de verandering van het vijftal aansluiten. De [controle](../../../../tests/sterkte331.py) sluit de generaties bij 90 en 95 onafhankelijk aan op de [eerdere balans](../../duur257/topgeneraties/balans.csv) en toetst onvolledige ploegen, dubbele registraties, gelijke grenzen en beide uitsplitsingen. Bronnen zijn de jaarlijkse openingen, individuele registraties, zomerstanden, clubboeken en afgesloten competities. Voor een oorzakelijke beoordeling van een aankoop of investering zijn ook alternatieven nodig. Zie de [losse beslisproeven](../promotie/README.md).

## Wat is in de oude bestanden zelf te controleren?

De [nulmeting bij C06](../../../archief/44/nulmeting.json) noemt de negen in de opdrachtzin. De toelichting geeft de twee eindgemiddelden. Van een herhaling met PSV zijn de eerste drie openingen bewaard. De [herleiding](../../../../tools/top243_332.mjs) leest de eerste regel van de twee oorspronkelijke dagboeken en het derde hervatbestand. De [uitvoer met hashes, clubnamen en vijftallen](openingen243.json) houdt de precieze startgroep vast.

| Opening | Oorspronkelijke tien | Actuele tien | Overlap | Gedaald t.o.v. S1 | Nog bij dezelfde beste vijf |
|---|---:|---:|---:|---:|---:|
| S1 | 90,94 | 90,94 | 10 | 0 | 50 |
| S2 | 90,94 | 90,96 | 9 | 3 | 45 |
| S3 | 90,62 | 90,64 | 9 | 5 | 42 |

Bij de derde opening verloren de 42 blijvers samen zeven ratingpunten. De acht wisselingen brachten samen negen punten minder op. De daling was daarmee 16 gedeeld door 50, ofwel 0,32 punt gemiddeld. Bij gelijke rating bepaalt het spelersnummer de volgorde. Bij Bayern was de vijfde plek gedeeld. Dat kan de verdeling tussen blijvers en wisselingen beïnvloeden. Het verandert het totaal niet. De 3.698 unieke profs bij de derde opening omvatten 38 spelers van minstens 90 bij speelbare clubs, geen vrije speler op dat niveau en acht externe profs. Onder hen zaten dertien spelers van minstens 95.

Als alle tien oorspronkelijke clubs bij S11 nog een volledig vijftal hadden, betekent het verschil van 2,50 punt tussen beide gemiddelden en de overlap van zes dat de vier binnenkomers toen gemiddeld 6,25 punt sterker waren dan de vier verdrongen clubs. De individuele S11-gegevens zijn niet teruggevonden. Met de metingen tot S3 kunnen we de negen voor S11 dus niet bevestigen.
