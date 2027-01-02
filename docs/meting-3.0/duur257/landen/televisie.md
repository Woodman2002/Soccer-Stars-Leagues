# Wat verandert de afronding van het tv-geld?

**Advies bij 26-01, 23-11 en 40-11.** Laat de huidige rechten voor deze versie staan. De afronding maakt de prijs soms ongevoelig voor meerdere goede seizoenen en veroorzaakt dan een sprong. Een wijziging kan ook de laagste kassen raken. De [groei van de marktindex](README.md) ontstaat eerder in de berekening. Er is geen bewijs dat een ander tarief de verschillen in gespeelde kwaliteit zou verhelpen.

## Eén verandering op de eerste dag

In [de berekening van het nationale pakket](../../../../src/world/finance.js) vertaalt `levelSalary` een niveau via vier gelijke vaardigheden naar de loonschaal. De [algemene rating](../../../../src/core/players/aanleg.js) rondt hun gemiddelde op een geheel getal af. Dit gebeurt zowel voor de competitie als voor het eigen clubprestige, voordat de schaal met factor 2,95 per tien punten wordt toegepast. Voor het eerste niveau draagt de nationale markt 41% bij aan de grondslag en het eigen bereik 59%. Op andere niveaus geldt een beperktere zichtbaarheid. Bij het vaststellen van de vaste rechten worden onder andere het deel voor de plaatsingspremie en een raming van de apart verdiende kaartopbrengst afgesplitst.

In dezelfde Nederlandse hoogste divisie van de startwereld 23901 heb ik uitsluitend de marktindex gevarieerd. De bedragen zijn gemiddelde jaarlijkse vaste brutorechten per club. Ook de tweede kolom met bedragen gebruikt de gewone afronding van het eindbedrag.

| Marktindex | Huidige prijs | Zonder vroege afronding van de marktindex |
| ---: | ---: | ---: |
| 71,125 | € 2.157.875 | € 2.166.000 |
| 71,499 | € 2.157.875 | € 2.192.250 |
| 71,500 | € 2.229.000 | € 2.192.500 |
| 71,501 | € 2.229.000 | € 2.192.500 |
| 72,37286 | € 2.229.000 | € 2.258.000 |

De stap van 0,001 rond de grens levert ineens € 71.125 per club op. De prijs zonder vroege afronding verschilt daar € 250. In proef 257 bereikt Nederland die grens bij de opening van S5. In 121 gebeurt dat één jaar later.

## Controle van 2.720 clubjaren

De [tegenberekening](../../../../tools/landentv257.mjs) reproduceert in beide getoetste motoren alle bruto vaste rechten, contractuele afdrachten en plaatsingspremies tot op de euro uit de jaarboeken van 257. De drie varianten gebruiken afzonderlijk voor het marktniveau, het clubprestige of beide de [bestaande loonschaal](../../../../src/core/players/vaardigheden.js) met het oorspronkelijke decimale getal. De rest van de prijsberekening, waaronder de afronding van de betalingen, blijft staan. Er is geen spelbestand gewijzigd.

De geboekte vaste rechten na afdracht zijn € 6.515.884.014. De geboekte plaatsingspremies zijn € 987.599.000. De volgende vergelijking neemt die twee geldstromen samen. De [volledige tabel](gevoeligheid.csv) splitst beide ook apart per land, seizoen, niveau en startgroep.

| Vroege afronding weggelaten bij | Meer / gelijk / minder ontvangsten | Som verschillen | Som zonder wegstrepen | Mediaan absoluut verschil |
| --- | ---: | ---: | ---: | ---: |
| Markt | 1.250 / 111 / 1.359 | −€ 18.626.226 | € 95.456.838 | € 16.882 |
| Club | 1.156 / 389 / 1.175 | −€ 2.117.690 | € 102.489.190 | € 10.000 |
| Beide | 1.229 / 94 / 1.397 | −€ 20.157.266 | € 144.518.904 | € 18.989,50 |

De verschillen van de eerste twee varianten zijn niet zonder meer optelbaar. Beide niveaus beïnvloeden de grondslag en soms elkaars effect. In de marktvariant is de som van alle verschillen −0,25% van de bestaande ontvangsten. De absolute verschillen tellen op tot 1,27%. Voor beide samen gaat het om −0,27% en 1,93%.

**Richting van de jaarlijkse verandering.** Er zijn 2.448 vergelijkingen van hetzelfde clubnummer met het voorafgaande jaar, ook bij promotie en doorstart. Zonder de vroege afronding van de marktindex verandert voor de vaste netto rechten 230 keer een daling in een stijging en 35 keer een stijging in een daling. Met de plaatsingspremie erbij gebeurt dat 84 en 39 keer. Overgangen van en naar gelijke bedragen blijven buiten deze twee aantallen. Bij PSV dalen de twee ontvangsten samen van € 3.449.081 in S3 naar € 3.443.209 in S4. In de marktvariant stijgen ze van € 3.472.028 naar € 3.479.869.

**Kas bij hetzelfde overige verloop.** Tel alleen het verschil van dit ene clubjaar op bij de geboekte slotkas. In de marktvariant worden 30 positieve saldi negatief, 9 negatieve positief en 18 nulstanden negatief. Bij 20 van de 30 positieve saldi die negatief worden gaat het om divisie 4. In divisie 1 blijft elke positieve slotkas positief. Van de 110 clubjaren in de hoogste startgroep krijgen 77 minder en 32 meer. Geen van hun slotkassen wisselt van teken. Het bedrag van een verschil en de draagkracht van een club zijn twee afzonderlijke vragen.

Een nulstand kan het resultaat van een eerdere afwikkeling zijn. Deze lokale toets voorspelt geen nieuwe faillissementen. Geld dat in een bepaalde week ontbreekt kan eerder een transfer, kredietbesluit of licentie veranderen. Ook exploitatiekosten, een promotiebetaling en de prijs van een eerder verkochte vordering zouden anders kunnen uitvallen. De proef laat al die andere besluiten en betalingen staan. Ze telt het verschil niet opnieuw bij de volgende openingskas op.

## Europese prestaties en rangorde

[De prijstabel](landen.csv) rekent bovendien op elke opening de bruto vaste rechten van de hoogste divisie opnieuw uit met alleen de marktindices van S1, en apart met alleen de Europese tv-factor uitgeschakeld. Bij opening 11 in 257 krijgt Nederland gemiddeld € 2.530.552. Dezelfde deelnemers en hun dan geldende prestige zouden met de startindices € 2.460.095 opleveren. Zonder Europese tv-factor en met de actuele markt is het € 2.539.500. Nederland kan dus in Europa zakken en tegelijk in eigen land hogere rechten verdienen. In België stijgt de marktindex van 71,875 naar 72,451. Beide ronden af op 72. De vaste rechten van de actuele deelnemers dalen van gemiddeld € 2.504.500 naar € 1.954.651.

De Europese factor volgt in `tvFactor44` de uitzendresultaten van vijf seizoenen. De plaats op de coëfficiëntenlijst levert geen rechtstreekse verhoging op. [De gebruikelijke berekening](../../../archief/grenzen-2.44.md) beschrijft de onderliggende wedstrijden en verdeling.

Bij een wens voor gelijkmatiger tarieven is een nieuwe vergelijking zinvol. Voer die op dezelfde standen uit met één wijziging tegelijk en volg de eerste gewijzigde echte beslissingen tot aan de inschrijving en volgende loonrondes. Controleer vóór toepassing op bestaande carrières ook reeds getekende voorschotten en het moment waarop een nieuw contract ingaat.
