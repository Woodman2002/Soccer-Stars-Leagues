# Welke clubs eindigen met een smalle bank?

**De sterkste clubs komen vaak op zeven uit.** Een zomer onder zeven is ook bij hen zeldzaam. De archieven laten twee verschillende risico's zien. De [29 onvolledige vijftallen](README.md#de-29-onder-vijf) begonnen met weinig contracten en bijna allemaal met betalingsproblemen. In nieuwe loopbanen verhuurden sterke clubs juist geregeld meerdere eigen spelers uit een brede selectie. Zet die uitkomsten afzonderlijk naast de verwachtingen.

## Wat kunnen we uit de beelden afleiden?

In [120254 rond minuut vier](../../video/README.md#120254--6-minuten-en-39-seconden) vraagt de gebruiker ruimte voor verschillende aantallen bij een club met zeven spelers. De andere opmerkingen betreffen onder meer de uitleg bij de start, inschrijving, rollen en een opvraagbare selectie bij andere clubs. Die bezoeken zijn voorbeelden van bediening. De [startproef](../../../selectie-3.0.md#startwereld-en-opening) en [gerichte keuzes](../../../controle-selectie-3.0.md) toetsen de starts en specifieke risico's. Voor de vraag of de clubs gedurende een loopbaan voldoende bruikbare wissels overhouden is de eigenlijke markt nodig.

## Twee starts, twee seizoenen

De [telling per groep](steekproef.csv) omvat de 272 clubs bij startwaarde 23901 en 717, beide met gewone partnerafspraken en rekenkern `f5e7e4cf`. Een clubjaar valt in de groep van de gemiddelde vijf sterksten **vóór** de zomermarkt van dat jaar. De uitkomst is de bezetting na afloop op dag 27. In alle gevallen tot en met zeven kwamen het aantal spelers en het aantal inzetbaren overeen. De grens van 85 komt uit werkpunt 40-04. Het is een meetgroep.

| Sterkte bij opening | Clubjaren | Onder zeven | Precies zeven | Acht of meer | Hoogstens zeven en minstens één uitgeleend |
|---|---:|---:|---:|---:|---:|
| Onder 55 | 138 | 0 | 1 | 137 | 0 |
| Van 55 tot 70 | 505 | 0 | 9 | 496 | 3 |
| Van 70 tot 85 | 392 | 0 | 20 | 372 | 19 |
| Vanaf 85 | 52 | 1 | 20 | 31 | 21 |
| Onvolledig bij opening | 1 | 0 | 0 | 1 | 0 |
| Totaal | 1.088 | 1 | 50 | 1.037 | 43 |

De [21 smalle groepen bovenaan](smal.csv) horen bij twaalf clubs. Tien keer gingen ten minste drie spelers uit de openingsselectie op huurbasis weg. Het verschil tussen nummer vijf en de laatste speler op dag 27 liep van één tot 21 punten, met zes als mediaan. Vijf keer was het verschil ten minste tien. De twee grootste verschillen komen bij [Bayern München](bayern.md) en [FC Barcelona](barcelona.md). Dat zijn gerichte controles op uitzonderingen.

Vijftien van de 21 begonnen met positieve kas, geen open loon en niet-negatieve ruimte tussen de jaarlijkse looncapaciteit en het geraamde jaarloon. Na de zomer voldeden zeventien aan die beschrijving, veertien op beide datums. De uitgaande huur ontslaat de werkgever soms van een deel van het loon. Zelfs een positief saldo op beide datums bewijst geen betaalbaarheid van een specifiek alternatief tijdens de onderhandelingen.

## Spelen de eigen wissels?

De [clubminuten](wissels.csv) verbinden de volgorde op rating op dag 27 aan het hele seizoen. We nemen alleen de ondubbelzinnige rangnummers van eigen spelers uit de openingsselectie mee die ook bij afsluiting bij dezelfde club hoorden, zonder tussentijdse verhuur of latere werkgeverswissel. Bij gelijke waarden staan alle betrokken spelers met hun mogelijke plaatsen in het bestand. De tactische voorkeur van de trainer kan afwijken van de volgorde op rating.

| Groep vanaf 85 | Spelers met een unieke zesde plaats | Daarvan hele jaar eigen | Geen clubminuut | Unieke zevende plaats | Daarvan hele jaar eigen | Geen clubminuut |
|---|---:|---:|---:|---:|---:|---:|
| Zes of zeven spelers | 12 | 10 | 2 | 20 | 16 | 10 |
| Acht of meer | 22 | 18 | 2 | 22 | 15 | 10 |

Voor de zevende plek kwam de mediaan in beide groepen op nul. Voor de zesde was dat 182 en 532 minuten. De tijd op de bank kan een rationele reden zijn om een speler uit te lenen. Dezelfde cijfers roepen de vraag op of de spelers achter de eerste wissel genoeg perspectief krijgen en hoe de trainer de minuten verdeelt. De meting omvat geen geweigerde rol en geen afwezigheid die de ploeg met een andere aanpak zou hebben vermeden.

## Vergelijking bij dezelfde omvang

Bij een [gelijke startomvang](beginomvang.csv) blijft de bovenste groep vaker op maximaal zeven contracten uitkomen. Bij acht contracten gaat het om 6 van 10 tegenover 5 van 229 bij de overige volledige vijftallen. Bij negen om 8 van 19 tegenover 9 van 312. Bij tien om 5 van 15 tegenover 6 van 269. Bij elf of meer eindigde geen van de vijf sterkste clubjaren op zeven. Ook de brede bank komt bij topclubs voor.

- In het eerste seizoen met startwaarde 23901 beginnen alle 272 clubs in proef 257 en `f5e7e4cf` met dezelfde speler-ID's, ratings, contractduur en weeklonen. Bij de elf sterke clubs gingen 8 gevallen van ten hoogste zeven contracten naar 5. Bij de andere clubs ging het aantal van 23 naar 9. De spelversies verschillen op meer punten.
- In de eerste twee jaren van 257 eindigden 13 van 24 sterke clubjaren op hoogstens zeven tegenover 37 van 519 overige volledige vijftallen bij opening. In de acht latere seizoenen waren dat 14 van 139 en 85 van 1.989. Het verschil was kleiner in de latere jaren. Deze oudere meting volgt contracten. Ze geeft geen voorspelling van de latere jaren van `f5e7e4cf`.
- Bij 717 zonder tips ging Paris Saint-Germain in seizoen 1 via drie verhuringen van negen naar zes, met een zesde speler van 91. Op dag 41 was eigen jeugdspeler Sofiane Jemal (81) erbij. Hij kreeg dat jaar geen clubminuten. In diezelfde tak eindigde in seizoen 2 geen van de vijftien sterke clubs op zeven of minder. De tak zonder tips gebruikt dezelfde start en de gevolgen van eerdere keuzes lopen door.
- Bij `4727f257` gaf de eerste zomer van 23901 dezelfde verdeling als bij `f5e7e4cf`. Dit telt als hercontrole van een start. De [vergelijking van Danso en Stevens](bayern.md#waarom-kreeg-danso-65) laat zien dat het voorgestelde speeltijddoel intussen kan veranderen.

De 272 clubs spelen in dezelfde economie en kunnen elkaars spelers overnemen. De tweede zomer volgt op de eerste. Zelfs het aantal van 1.088 clubjaren levert daarom maar twee gewone loopbanen op. Uit de vergelijking volgt een herhaald patroon van sterke verhuurders met relatief weinig reserves. Hoeveel voor hen geschikte spelers werkelijk wilden blijven, en wat de club op die dag voor een vervanger kon betalen, vraagt een controle op het besluit zelf.

De opdracht onder [Herhalen](README.md#herhalen) maakt de tabellen. In de kolom `proef` verwijst `huidig` naar de map van de hoofdproef met 23901. De kolommen met `krap_` tellen uitsluitend clubs met hooguit zeven spelers. De meetgroep voor de vorige zomer is bij elke opening opnieuw bepaald.
