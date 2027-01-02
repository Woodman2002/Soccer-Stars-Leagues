# Waarom kwamen laag en hoog dichter bij elkaar?

**Controle 40-31. De historische 14,83 is reproduceerbaar voor dezelfde 255 clubs.** Bij 2.41 hangt ruim 13 punten van het verschil samen met de samenstelling van de eindselecties. Dat blijft zo bij twee manieren om spelersgroei toe te rekenen. In proef 257 bedraagt het totale verschil 6,22 punten. Vooral de keuze welke clubs met uitval meetellen maakt daar veel uit.

## De juiste noemer voor 14,83

De overdracht `SSL-2.42AE-Overdracht.md` noemt de beginwaarden onder 55 en vanaf 85. We nemen op de openingsdag van seizoen 1 en 11 het gemiddelde van de vijf hoogste ratings per club. Iedere club telt één keer. Een onvolledig vijftal heeft geen score. De laatste kolom is de verandering van de lage groep min die van de hoge groep. De tussenliggende groepen staan in [groepen.csv](groepen.csv).

| Reeks | Meetbare clubs | Alle clubs gemiddeld | Onder 55 | Vanaf 85 | Verschil in groei |
|---|---:|---:|---:|---:|---:|
| 2.40, gedeeld | 255 | +5,938 | +12,450 (32) | −2,380 (10) | **14,83000** |
| 2.41, gedeeld | 255 | +3,930 | +10,06875 (32) | −4,760 (10) | **14,82875** |
| 2.40, eigen reeks | 266 | +6,006 | +12,294 (34) | −2,380 (10) | 14,67412 |
| 2.41, eigen reeks | 261 | +4,003 | +9,757 (37) | −4,760 (10) | 14,51676 |
| 257, eigen reeks | 268 | +1,539 | +5,114 (37) | −1,109 (11) | 6,22260 |

De 272 beginwaarden van 2.40 en 2.41 zijn per club identiek. De gemiddelde ontwikkeling van de 32 laag gestarte clubs wordt in 2.41 precies 2,38125 punten kleiner. Bij de tien sterkste starters valt de verandering 2,38 punten lager uit. **Daardoor blijft het verschil vrijwel gelijk** terwijl de totale stijging afneemt. Dit vergt geen constante in het spel. De tabel gebruikt de ongeronde verschillen.

## Andere spelers of betere spelers?

We houden elk eindrooster op zijn werkelijke bestemming en rangschikken alle spelers opnieuw op hun eerste geregistreerde rating. Voor oorspronkelijke profs is dat de eerste opening, voor nieuwe jeugd de instroom in de opleiding. Voor 257 nemen we ook de bestaande externe spelers op de eerste dag mee. Bij de semiprofs na een doorstart is de eerste waargenomen profopening de referentie. De verandering ten opzichte van het startvijftal heet hier **samenstelling**. Bij de stap naar de werkelijke eindratings kunnen andere spelers in de beste vijf schuiven. De tweede berekening houdt daarom precies de vijf uiteindelijke personen vast en volgt per speler zijn eigen ratingverschil.

| Groep | Samenstelling, opnieuw gerangschikt | Groei incl. rangwisseling | Samenstelling, vaste vijf | Groei van die vijf |
|---|---:|---:|---:|---:|
| 2.41, gedeeld onder 55 | +7,300 | +2,769 | +7,181 | +2,888 |
| 2.41, gedeeld vanaf 85 | −5,920 | +1,160 | −5,920 | +1,160 |
| **Verschil** | **13,220** | **1,609** | **13,101** | **1,728** |
| 257, eigen reeks onder 55 | +4,070 | +1,043 | +3,243 | +1,870 |
| 257, eigen reeks vanaf 85 | −1,600 | +0,491 | −2,236 | +1,127 |
| **Verschil** | **5,670** | **0,552** | **5,480** | **0,743** |

Per rekenwijze tellen de twee kolommen op tot de waargenomen verandering, op afronding na. Ze beschrijven achteraf geselecteerde spelers. Hoe de markt had gereageerd op andere groei volgt hier niet uit. [Vijftallen](vijftallen.csv) bevat ook de tussenstap op de eerste opening als prof bij een speelbare club of als vrije speler. Bij de 255 gedeelde clubs van 2.41 levert dat +1,578 op door samenstelling en vervolgens +2,352 door verdere ontwikkeling inclusief herschikking. De HTML noemt voor 2.40 +3,07 en +2,86. Het veld `old` bevat alleen clubcijfers. De toerekening aan individuele spelers in 2.40 is dus uitsluitend historisch gerapporteerd.

**Wie vullen de 160 eindplaatsen bij de 32 lage starters van 2.41?** Uit de [herkomst](herkomst.csv) blijken 91 elders opgeleide jongeren, tien eigen jongeren, 28 oorspronkelijke reserves van andere clubs, twintig spelers uit de oorspronkelijke beste vijf van andere clubs en elf uit de eigen beste vijf. De 91 jongeren begonnen gemiddeld op 55,77 en eindigden op 59,23. Tegen het beginniveau van hun uiteindelijke club dragen zij +4,44 via samenstelling en +1,97 via eigen groei bij aan de hele groep. De twintig oorspronkelijke basisspelers van elders dragen +1,12 bij via samenstelling terwijl hun eigen rating gemiddeld 0,10 daalt. Herkomst zegt niets over de laatste verkoper of de transfersom.

**Waar bleven de 160 oorspronkelijke spelers?** De [bestemmingen](bestemming.csv) sluiten met 60 pensioenen, 53 keer ander werk, 18 vrije spelers, elf in de eigen vijf, acht op de eigen bank en tien elders onder contract. Bij de tien sterkste starters zijn 27 van de 50 oorspronkelijke spelers met pensioen, 18 nog in de oorspronkelijke vijf en vijf in de vijf van een andere club. In 257 gaan 103 van de 190 oorspronkelijke spelers onder 55 met pensioen en vijftien naar ander werk. Vijf zitten daarna bij een externe werkgever. De bestemmingstabel volgt alle oorspronkelijke vijf, ook als het eindvijftal van hun oude club ontbreekt.

## Uitstroom en het gemiddelde van alle profs

Hier telt iedere speler, ook een reserve of vrije speler. Bij elke jaarovergang vergelijken we de ID's. Een blijver draagt zijn verschil bij, een instromer zijn rating min het oude gemiddelde en een uitstromer het oude gemiddelde min zijn rating. Delen door het nieuwe aantal en optellen over tien jaar geeft de verandering van het profgemiddelde. De [jaartelling](jaarstromen.csv) sluit ook op de ongewogen puntensom. Een speler kan in meerdere jaren voorkomen.

| Bijdrage in punten | 2.41 clubs en vrij | 257 clubs en vrij | 257 incl. externe profs |
|---|---:|---:|---:|
| Verandering van dezelfde spelers | +0,788 | +0,366 | +0,195 |
| Pensioen | +0,750 | +0,824 | +0,628 |
| Ander werk | +3,054 | +0,759 | +0,638 |
| Nieuwe profs bij een speelbare club | +0,642 | +0,441 | +0,262 |
| Nieuwe vrije spelers | −2,439 | −1,568 | −1,587 |
| Nieuwe spelers bij doorstart | — | −1,593 | −1,315 |
| Verkeer met externe registraties, netto | — | −0,529 | binnen de populatie |
| Nieuwe profs bij externe clubs | — | — | −0,270 |
| **Totale verandering** | **+2,796** | **−1,300** | **−1,449** |

In 2.41 verdwijnen 547 spelers met gemiddeld 49,41 naar ander werk en gaan 1.124 spelers met gemiddeld 62,56 met pensioen. Het verdwijnen van lage ratings verhoogt het gemiddelde van de resterende groep zonder dat één van hen beter hoeft te worden. De HTML meldt voor 2.40 +4,64 in totaal en +2,09 door blijvers. Ook hier ontbreken de individuele gegevens van 2.40.

Bij 257 is het onderscheid tussen de laatste twee kolommen belangrijk. In de middelste kolom komen 1.227 keer spelers uit een externe registratie, inclusief externe jeugd, en gaan 841 spelers naar een externe registratie. De laatste kolom neemt externe profs op en telt leerlingen pas mee zodra ze prof zijn. De [stromen](stromen.csv) onderscheiden de stijgers, gelijken en dalers. Dit is een afzonderlijke telling naast die van de beste vijf. De bijdragen mogen niet bij de clubcijfers worden opgeteld.

## Uitval van clubs

De [clubtabel](clubs.csv) vermeldt alle openingen met minder dan vijf spelers. In 2.40 ontbreken op het eind vijf van de 39 lage starters, namelijk Caen, Knokke, Portimonense, Belenenses en MVV Maastricht. In 2.41 ontbreken Mafra en Helmond Sport. Samen verklaren zij waarom de gedeelde groep uit 32 clubs bestaat. De tien hoog gestarte clubs zijn op alle elf openingen compleet.

In 257 mist aan het einde alleen Tubize bij de 38 lage starters. Tussendoor of op het einde missen zestien clubs minstens één opening. Van de 37 volledig meetbare eindpunten stijgen er 29 en dalen er acht. Na uitsluiting van alle elf clubplaatsen met faillissement blijven 26 meetbare over. Hun stijging is gemiddeld +7,78 en het [verschil met de top](afstand.csv) wordt 8,89. Bij de 22 clubs met vijf spelers op iedere opening wordt het 8,37. Dit zijn selecties achteraf. Een doorstart houdt hetzelfde club-ID en kan een geheel andere spelersgroep opleveren. Weglaten van die clubs geeft geen voorspelling van een carrière zonder faillissementen.

**Advies.** Volg contractbehoud, herkomst van vervangers, uitstroom uit de vrije markt en doorstarts apart. De 14,83 onderbouwt geen algemene rem op spelersontwikkeling. De proeven hebben één startwaarde en verschillen in beginselecties, externe markt en regels. Het zijn geen onafhankelijke herhalingen van één ingreep.

## Bronnen en herhaling

Gebruik vanuit de projectmap Python 3 en Node met ondersteuning voor de opgeslagen V8-bestanden. Het [script](../../../../tools/herverdeling241.py) draait geen speldag. Het leest de oorspronkelijke ZIP, elf openingen en tien spelersarchieven per proef en de laatste stand voor pensioen, ander werk en faillissementen.

```sh
python3 tools/herverdeling241.py /pad/naar/SSL-originele-bronnen.zip \
  ../scratch/trainer241/dist/sim-23901-20 \
  ../scratch/controle257/dist/sim-23901-20 --uit /tmp/herverdeling241
diff -u docs/meting-3.0/duur241/herverdeling/afstand.csv /tmp/herverdeling241/afstand.csv
```

[Broncontrole](bronnen.csv) bevat de SHA-256 van de HTML, overdracht, worker en laatste stand. De reekscontrole loopt chronologisch per jaar over de naam en binaire SHA-256 van het gecomprimeerde openingsbestand en daarna het spelersbestand, tot en met de opening van seizoen 11. De oudere spelersbestanden van 2.41 hebben geen eigen workerkenmerk. De openingswaarden worden per club en jaar tegen de HTML gecontroleerd. De slotroosters en vrije spelers sluiten op de laatste stand aan. Bij gelijke ratings bepaalt het ID de volgorde.
