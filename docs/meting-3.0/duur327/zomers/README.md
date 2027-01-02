# Wat verandert een aanbeveling van de partnerclub?

[Volg ook de clubs twee hele seizoenen vanaf dezelfde opening](duur717/README.md).

In twaalf zomers met de tussenversie huurden **881 van 3.264 clubs** minstens één speler. Zonder aanbevelingen van partnerclubs waren dat er 886. Een aanbeveling bracht vaak een andere naam op tafel. Sommige clubs huurden daardoor meer spelers en andere minder. Een samenwerking blijft ook in de controle bestaan.

## Op de ochtend na de zomermarkt

| Versie en gesprek | Gehuurd | Geen huur | 1 tot 3 | Minstens 4 | Huur van partner | Daarvan ook getipt | Minder dan 7 inzetbaar | Minder dan 5 inzetbaar |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| a8fadd22 met tips | 1.862 | 1.977 | 1.267 | 20 | 48 | 28 | 62 | 28 |
| a8fadd22 zonder tips | 1.833 | 2.009 | 1.233 | 22 | 22 | 0 | 68 | 29 |
| 8ad180ca met tips | 1.139 | 2.383 | 872 | 9 | 33 | 14 | 62 | 29 |
| 8ad180ca zonder tips | 1.158 | 2.378 | 875 | 11 | 12 | 0 | 65 | 29 |

Per rij zijn er twaalf zomerstarts van 272 clubs. Drie zijn nieuw met startwaarde 23901, 717 en 64113. De andere negen zijn de openingen van seizoen 2 tot en met 10 van een eerdere carrière met startwaarde 23901 en een gereconstrueerd partnerbestand. Dit zijn afzonderlijk herhaalde zomers. Ze vormen geen doorlopende loopbaan en geen twaalf onafhankelijke werelden.

Bij de recentere versie varieerde het verschil met en zonder tips van 15 minder tot 23 meer huurspelers. Het ging zeven keer omlaag, drie keer omhoog en twee keer bleef het aantal gelijk. Van de negen [clubs met vier huurlingen](contacten/veel_huur.csv) kwam slechts één van de 36 spelers van een partner. De tip garandeert geen deal en een deal met een eerder genoemde speler bewijst niet dat de tip nodig was. Bij 717 tekenden met tips 88 huurlingen, van wie vier bij hun partner en drie na een tip. Zonder tips tekenden er eveneens 88. Geen van hen kwam toen van de partner.

## Wat deze uitkomst niet verklaart

De grotere verandering zit tussen de twee versies. De [rechtstreekse gesprekken](../huurlijst/README.md) gebruiken ook tijd voor een bekende speler die niet openbaar is aangeboden. De club kan die speler vaak niet krijgen. Dat verlaagt in deze proef het aantal getekende huurcontracten in alle twaalf zomers. Een eerdere andere beslissing verandert ook latere aanbiedingen, transfers en samenwerkingen. Er is geen vast aantal huurlingen als uitkomst gekozen. Een volledige selectie en voldoende inzetbare spelers blijven afzonderlijke vragen. De 29 gevallen met minder dan vijf inzetbare spelers vragen nadrukkelijk aandacht, ook waar het aantal huurlingen lager ligt.

## Bronnen en herhaling

Gebruik [het zomerprogramma](../../../../tools/partnermarkt49.mjs) met dezelfde opgeslagen beginstand voor beide helften van elk paar. Alleen de naam die de partner in die zoekronde zou aandragen valt weg. De gewone zoekronde en de competitie om een speler blijven bestaan. [De controle](../../../../tools/partnermarkt49.py) leest de zes meetdagen per helft en toetst onder andere de twee herkomsten van huur.

* [Eerdere afwegingen](eerder/meetdagen.csv) van dc394cfc tot a8fadd22 en [verschillen binnen paren](eerder/verschillen.csv). De [ruwe waarnemingen](eerder/waarnemingen.jsonl.gz) bewaren de rekenkern.
* [Rechtstreekse gesprekken](contacten/meetdagen.csv) van a8fadd22 tot 8ad180ca met [verschillen](contacten/verschillen.csv), [kleine selecties](contacten/krap.csv) en [ruwe waarnemingen](contacten/waarnemingen.jsonl.gz).
