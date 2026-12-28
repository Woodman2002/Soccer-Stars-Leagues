# Soccer Stars Leagues 2.37.2 · De laatste stadionuitbreiding

Bij 140.000 plaatsen wees 2.37.1 zowel een vak van 14.500 als een tribune van 47.500 plaatsen af. Nu kan elke club precies tot 150.000 plaatsen bouwen. Of de club dat doet, hangt af van de vraag, het budget en de beslissing van de eigenaar of het bestuur.

## Wat kost de laatste stap?

Voorbeelden uit dezelfde PSV-testwereld bij comfort 8 en een technische staat van 98%. Alleen de stadioncapaciteit is aangepast.

| Bestaande plaatsen | Extra plaatsen tot de grens | Bouwsom | Bouwtijd | Tijdelijk dicht, maximaal |
|---:|---:|---:|---:|---:|
| 120.000 | 30.000 | € 15.097.000 | 855 dagen | 12.600 |
| 135.500 | 14.500 | € 7.244.000 | 399 dagen | 7.000 |
| 140.000 | 10.000 | € 5.073.000 | 301 dagen | 4.800 |
| 149.500 | 500 | € 322.000 | 102 dagen | 200 |

De gebruikelijke stappen blijven ongeveer 10,5% en 34%, afgerond op 500 plaatsen. Bij 120.000 kun je ook kiezen voor 12.500 extra plaatsen. Als de opties even groot worden, blijft alleen het goedkopere vak over. Dit geldt ook voor de kleine startstadions van Mafra en Oliveirense.

De club betaalt de inrichting en bouw voor het werkelijke aantal plaatsen. De vaste voorbereiding blijft meetellen. Bij een ingekorte tribune hangt de extra complexiteit af van de omvang boven een normaal vak. Als zelfs een vak te groot is, hoeft er ook minder van het stadion dicht. Verkochte seizoenkaarten behouden voorrang. De nieuwe plaatsen zijn pas bij oplevering beschikbaar. Een uitbreiding verandert het comfortniveau niet.

## Uitgevoerde controles

- De twee nieuwe grensproeven reproduceerden de fout op 2.37.1. Na aanpassing slaagden de 255 speltests, 18 Python-tests en de browsercontrole van de uitgepakte ZIP. De 40 gerichte faciliteitenproeven zijn bovendien herhaald met controles op prijs en duur bij iedere stap van 500 plaatsen.
- Met ruim testbudget doorliepen alle 272 clubs vanuit hun eigen startcapaciteit drie routes. Via de kleinste optie waren in totaal 5.715 opdrachten nodig, via de grootste 2.047 en afwisselend 2.929. De echte bouwfuncties verwerkten elk contract, de betaling en de oplevering. Alle 816 routes eindigden precies op 150.000. Deze proef meet technische bereikbaarheid.
- In een afzonderlijke vergelijking met 2.37.1 zijn de offertes doorgerekend bij tien comfortniveaus, vier technische staten en alle stappen van 500 tot 149.500. Van de vergeleken opties bleven 19.640 offertes gelijk en werden 3.000 te grote plannen goedkoper en korter. In 1.280 gevallen verdween een dubbele keuze. De kosten en duur van de laatste stap daalden steeds bij minder resterende ruimte.
- De trainer kon een uitbreiding aanvragen. Bij voldoende vraag en middelen kozen ook zelfstandige bestuurders voor de laatste plaatsen. Bij lage vraag kwam er in de vergelijkingsproef geen extra vak. Bij 150.000 bleven comfort en renovatie bereikbaar.
- Op 320 × 568, 568 × 320 en 390 × 844 is de offline bediening getest in Chromium met aanraakemulatie. De test opende de offerte, startte de bouw en hervatte een export zonder dubbele betaling. Een bestaande carrière uit 2.37.1 bleef na de update op hetzelfde browseradres intact. Ook de import uit 2.36 is getest. Er is geen fysieke telefoon gebruikt.

## Ontwikkeling zonder opgelegde uitbreiding

| Startwaarde | Clubs op 150.000 na 50 seizoenen | Gemiddelde capaciteit | Gemiddeld faciliteitsniveau |
|---|---:|---:|---:|
| 23721 | 1 | 31.145 | 5,85 |
| 23722 | 4 | 31.934 | 5,85 |
| 23723 met 45% startkas | 1 | 30.631 | 5,74 |

De drie proeven met `tools/ground-audit.mjs` volgden elk 272 clubs en zijn herhaald. Alle kascontroles sloten en geen stadion overschreed de grens. Deze proeven gebruiken vaste selecties, divisies en een herhaald competitieprogramma. Ze isoleren het faciliteitenbeleid en de clubkas. De volledige wedstrijdsimulatie, transfers en bekers zijn hierin niet meegenomen. De ontwikkeling van de vraag bij uitzonderlijk grote stadions blijft onzeker.

## Distributie

De ZIP bevat 535 sitebestanden, inclusief `index.html` in de hoofdmap. Het grootste bestand telt 2.304.746 bytes. Het pakket valt binnen de [limieten van Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).

SHA-256 `c968fab7481fd940d33cc7517da8b445d2e4fef162da901276be67e684d2eeeb`
