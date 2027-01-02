# Wie neemt de plaatsen van vertrekkende toppers over?

De [vervolgtoets van behoud, huur en eerste contracten](behoud.md) herleidt de beslissing van de werkgevers en toetst de financiële grens bij één verlengbod tot op een euro.

Onderzoek bij 40-12, 40-34 en 40-35. In [proef 257](../README.md) heeft de wereld na tien seizoenen **vijf spelers minder op 90+**, terwijl de speelbare clubs er **vier meer** hebben. Het belangrijkste risico zit bij de externe werkgevers. Hun spelersbestand krimpt eerst en herstelt daarna gedeeltelijk. De top van dat bestand blijft vervolgens uitdunnen. Dat raakt de markt waarop alle speelbare clubs zoeken.

Dit is één loopbaan met startwaarde 23901. De cijfers stellen geen streefwaarden voor. Ze geven geen uitsluitsel over de richting waarin een individuele club of competitie zich hoort te ontwikkelen.

## Dezelfde telling als bij de terugval van 36 naar 18

De [oude telling](vergelijking.csv) is exact terug te vinden bij de selecties van de 272 speelbare clubs op dag 0 van seizoen 1 en 11. Zo kunnen we beide proeven op dezelfde manier tellen. De beginsituatie en regels verschillen.

| Proef | 90+ bij begin | Nog 90+ in die competities | Daar onder 90 gezakt | Buiten die selecties | Uit die selecties opgeklommen | Buiten de beginselecties gevonden | 90+ bij slot |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2.41 | 36 | 11 | 3 | 22 | 6 | 1 | 18 |
| 257 | 38 | 14 | 4 | 20 | 13 | 15 | 42 |

De grote verandering zit in de opvolging. Van de 15 toevoegingen van buiten de beginselecties in proef 257 zijn er al vijf bekend bij de eerste opening. Drie zitten dan bij externe werkgevers en twee zijn vrij. De andere tien komen van opleidingen van speelbare clubs. De terugval van 2.41 herhaalt zich hier dus niet. De splitsing laat ook zien waarom je een speler die de eerste keer in een selectie verschijnt, niet meteen als nieuw talent mag tellen.

## Wereld inclusief vrije spelers en leerlingen

Elk spelersnummer telt per opening één keer. In de [wereldwijde telling](opvolging.csv) vallen 50 spelers op de eerste peildag in de groep 90+. De hele reeks is **50, 51, 53, 50, 46, 49, 50, 52, 45, 47, 45**. De beginstand bevat 38 profs bij speelbare clubs, 9 externe profs en 3 vrije spelers. Bij de slotstand zijn er 42, 1 en 0, plus twee leerlingen zonder profcontract. De openingsstand van seizoen 1 ligt vóór de eerste lichting bij de speelbare clubs.

| Grens | Begin | Nog boven de grens | Gestopt | Lager | Gestegen uit de begingroep onder de grens | Later in het register | Slot |
|---|---:|---:|---:|---:|---:|---:|---:|
| 70+ | 1.175 | 502 | 609 | 64 | 98 | 590 | 1.190 |
| 80+ | 334 | 139 | 172 | 23 | 66 | 147 | 352 |
| 85+ | 131 | 51 | 63 | 17 | 36 | 61 | 148 |
| 90+ | 50 | 18 | 27 | 5 | 14 | 13 | 45 |
| 93+ | 24 | 9 | 11 | 4 | 7 | 6 | 22 |
| 95+ | 13 | 3 | 8 | 2 | 3 | 4 | 10 |

Een grens is inclusief. ‘Nog boven’ gaat over de twee peildagen en omvat ook spelers die tussentijds zijn teruggezakt. Een vertrek uit het register is gecontroleerd tegen het loopbaanarchief. De [85 spelers die ooit een opening op 90+ haalden](top.csv) zijn individueel te volgen. C en E staan voor een prof bij een speelbare of externe club, F voor vrij en A en X voor een leerling aan de speelbare of externe kant. Het getal geeft de rating. Sandro Ferrari gaat in de tien jaar van C77 naar C93, Wilfried Robert van F80 naar C92. Van de dertien later geregistreerde spelers op 90+ komen alle dertien uit een speelbare opleiding. Tien staan bij een speelbare club, twee in opleiding en Alex Payne bij een externe werkgever.

De [verdeling naar geboortejaar](generaties.csv) en het [behoud per begingroep](behoud.csv) laten een leeftijdseffect zien. Van de negen externe profs op 90+ zijn de vijf die uiteindelijk stoppen gemiddeld 31,8 jaar bij aanvang. De vier die aan het eind nog spelen beginnen op 21,5 jaar. Wereldwijd gaat de gemiddelde leeftijd op 90+ van 26,76 naar 27,89 en het mediane contractloon van € 64.500 naar € 82.500 per week. Alleen spelers met een contract tellen mee voor dat loon.

De [vaardigheden van de wereldtop](profiel.csv) bewegen verschillend. Gemiddelde kracht gaat van 92,78 naar 92,51, precisie van 92,58 naar 94,20, massa van 92,76 naar 92,13 en conditie van 92,86 naar 92,20. De samenstelling van de groep verandert. Bij de individuele ontwikkeling wegen onder meer ervaring, tegenstand, belasting en blessures mee in [grow20](../../../../src/world/deals/spelersontwikkeling.js).

### Waar komt de extra kwaliteit terecht?

| Groep bij de [openingen](opening.csv) | Spelers S1 → S11 | 80+ | 85+ | 90+ |
|---|---:|---:|---:|---:|
| Hele wereld | 3.584 → 4.388 | 334 → 352 | 131 → 148 | 50 → 45 |
| Speelbare contracten | 2.399 → 2.570 | 242 → 310 | 105 → 139 | 38 → 42 |
| Sterkste vijf per speelbare club | 1.360 → 1.354 | 200 → 246 | 84 → 118 | 35 → 39 |
| Daarvan plaats vier en vijf | 544 → 539 | 61 → 75 | 19 → 29 | 9 → 9 |
| Externe contracten | 1.002 → 675 | 78 → 34 | 21 → 6 | 9 → 1 |
| Daarvan in de 79 overige landen | 910 → 603 | 55 → 27 | 14 → 5 | 7 → 1 |

Wereldwijd komen er achttien spelers op 80+ bij. De sterkste vijf van de speelbare clubs tellen er 46 meer. Dat wijst op een verschuiving in de verdeling. We rangschikken per selectie op rating, met het spelersnummer als beslisser bij gelijke stand. Die keuze heeft geen invloed op de aantallen boven een grens. De werkelijk opgestelde vijf kunnen afwijken. Open plaatsen krijgen geen invaller in de telling.

Voor de vierde en vijfde plaats stijgt de gemiddelde rating van 64,60 naar 66,02, de leeftijd van 26,56 naar 29,35 en het mediane weekloon van € 3.125 naar € 4.928. De opvolging houdt in deze proef de kwaliteit op peil, terwijl de bezetting ouder en duurder wordt. Dat vraagt om vervolgonderzoek zodra die oudere groep uitstroomt.

## Twee verschillende routes naar de top

### Bestaande profs en hun werkgevers

Acht van de [negen externe toppers bij aanvang](buitentop.csv) komen bij een speelbare club terecht. Alle acht staan daar als transfervrij geboekt. Zeven op dag 0, Lucas Méndez op dag 2 nadat hij bij de opening vrij stond. De negende, Kevin Angulo, is op zijn laatste externe peildag 89 en stopt. De acht overstappers verdienen bij de eerste speelbare opening zes keer meer en twee keer minder dan op hun laatste externe peildag. Nahuel Martínez gaat van € 69.000 naar € 61.000 per week, Rafael Marques van € 132.000 naar € 123.000. Een hoger loon verklaart dus niet alle overstappen. Een transfervrije boeking vertelt op zichzelf ook niet wanneer het akkoord tot stand kwam.

De [externe jaarrekeningen](werkgevers.csv) melden samen 1.006 verlengingen. Bij 339 contracten ontbreekt financiële ruimte, 254 keer ontbreekt behoefte aan de speler, 178 keer komt er geen akkoord en nul keer wordt perspectief apart als reden geboekt. [close42](../../../../src/world/abroad.js) houdt een pensionering en een reeds gesloten zomerakkoord buiten die redenen. Een tekort aan ruimte in het contractbudget kan ook bij een positieve kas optreden. We kunnen de reden bij een individuele topper niet uit deze jaartotalen afleiden.

De [betaalde grensoverschrijdende bewegingen](internationaal.csv) tonen ook de omgekeerde richting. De tabel gebruikt het moment van de transactie. Bij huur geeft het weekbedrag het overeengekomen loondeel van de huurder.

| Richting | Contracten | Gem. leeftijd | Gem. rating | Gem. weekbedrag | Koopsom of huursom samen |
|---|---:|---:|---:|---:|---:|
| Koop door externe club | 86 | 26,20 | 69,48 | € 11.042 | € 386.899.000 |
| Koop door speelbare club | 38 | 27,00 | 75,26 | € 17.418 | € 387.071.000 |
| Huur door externe club | 527 | 23,18 | 69,69 | € 4.084 | € 153.790.000 |
| Huur door speelbare club | 15 | 28,80 | 74,60 | € 13.395 | € 12.283.000 |

De totale koopsommen liggen dicht bij elkaar, de aantallen en kwaliteit verschillen. Daarnaast zijn er 19 aankopen en 97 huurcontracten tussen externe clubs. Samen zijn dit [782 transacties per seizoen uitgesplitst](grensverkeer.csv). Een huur kan binnen het seizoen eindigen. De jaarlijkse selectieverschillen omvatten ook andere routes zoals transfervrije overstappen.

### Opleiding en bereidheid

| [Eerste registratie in een lichting](lichting.csv), S1–S10 | Leerlingen | 70+ | 80+ | 85+ | 90+ | 93+ | 95+ |
|---|---:|---:|---:|---:|---:|---:|---:|
| Speelbare opleidingen | 5.384 | 365 | 70 | 30 | 7 | 3 | 2 |
| Externe opleidingen | 1.036 | 51 | 5 | 0 | 0 | 0 | 0 |

Van de [75 leerlingen met 80+](talenten.csv) krijgen er 74 een bod, 23 wijzen minstens één voorstel af en 71 tekenen uiteindelijk. De vier overige spelers verlaten de opleiding zonder eerste profcontract. Thomas Petersen wijst vier voorstellen af en Boubacar Dieng zes. Bryan Wan-Bissaka van extCOD stijgt van 84 naar 88, wijst 29 voorstellen af en krijgt daarna geen vrije proefperiode. Ibrahima Dieng begint op 85, is op een peildag bij zeven clubs bekend en krijgt geen bod. ‘Bekend’ is het maximum aantal gelijktijdig geïnformeerde clubs inclusief de eigen school op waarnemingen op dag 0, 1, 26, 164 en 172. Dit bewijst geen zeven scoutingbezoeken. De toets van een voorstel en het tekenen van een definitief contract zijn afzonderlijk gevolgd.

In [route42](../../../../src/world/career.js) tellen onder andere leeftijd, ruimte in de selectie, vooruitgang, eerder contact en de persoonlijke wens om door te gaan. Zelfs bij goede sportieve kansen kan iemand zonder akkoord het profvoetbal verlaten. De vier gevallen maken onderscheid tussen gemiste belangstelling, geweigerde voorwaarden en de laatste beslissing over doorzoeken noodzakelijk.

De [opleidingsfactoren bij instroom](instroom.csv) helpen verklaren waarom de top vooral bij de speelbare opleidingen ontstaat. Voor een gelijk meetvenster gebruiken we S2–S10. De eerste externe lichting bestond al toen het logboek begon. In [staff en education42](../../../../src/world/career.js) dragen bij speelbare clubs onder andere opleiding, begeleiding, trainingsvoorzieningen en mentor bij aan het niveau. [foundation42, open42 en close42](../../../../src/world/abroad.js) geven de externe school een start op basis van voetbaltraditie, lokale variatie en trainingsniveau. Daarna kunnen financiële ruimte en jeugdbeleid het niveau in beide richtingen veranderen.

Beide routes gebruiken in `entryLevel42` een basis van `27 + 53 × opleiding^1,35` plus individuele variatie en een lichtingseffect van maximaal 1,2 omhoog of omlaag. De hoge waarden van de opleidingsfactor tellen zwaar. Slechts 97 van de 4.827 speelbare trekkingen hebben een factor van minstens 0,90. Die 97 leveren 17 van de 27 ruwe waarden van minstens 84,5. Geen van de 932 externe trekkingen bereikt een factor van 0,90. Geen van hun ruwe waarden bereikt 84,5.

Als controle op de orde van grootte volgt uit de gemeten opleidingsfactoren een [verwacht aantal ruwe waarden](kansen.csv) vanaf 84,5 van circa **0,59–1,24 extern** en **11,62–22,30 speelbaar**. Vanaf 89,5 is dat 0,13–0,27 en 2,80–5,78. Nul externe uitschieters is bij deze kleine aantallen heel goed mogelijk. Een individuele loopbaan kan boven of onder deze verwachtingen liggen. De berekening veronderstelt onafhankelijke uniforme trekkingen. De kans op de logistische term is per interval van de som van drie uniforme variabelen berekend, met hun exacte kansmassa in 192 intervallen en beide uitersten van het lichtingseffect. Dit begrenst de berekende verwachtingswaarde. De uiteindelijke rating wordt apart bepaald na generatie en afronding van de vier vaardigheden.

## Vrije spelers en externe bezetting

Het aantal externe profs zakt in vier jaar van 1.002 naar 669 en eindigt na een gedeeltelijk herstel op 675. Het aantal externe profs op 80+ bereikt bij opening 2 een piek van 82 en zakt daarna ieder jaar tot 34. De [wisselingen tussen twee openingen](wissels.csv) verklaren de hele verandering in aantal.

| Naar externe profgroep | Aantal | Uit externe profgroep | Aantal |
|---|---:|---|---:|
| Uit speelbare contracten | 473 | Naar speelbare contracten | 348 |
| Uit vrije markt | 368 | Naar vrije markt | 743 |
| Uit externe opleiding | 173 | Uit het register | 371 |
| Uit speelbare opleiding | 111 | | |
| Nog niet bij eerste opening aanwezig | 10 | | |
| **Totaal** | **1.135** | **Totaal** | **1.462** |

Dit zijn overgangen tussen peildagen. Dezelfde speler kan in verschillende jaren meetellen. Bij 80+ zijn er 57 overgangen van extern naar speelbaar, 5 naar vrij en 26 uit het register, gemeten vóór de overgang. Er zijn 48 toevoegingen van 80+ op de nieuwe peildag. Onder de spelers die bij beide openingen extern staan gaan er per saldo vier onder de grens. Zo sluiten ook de aantallen 78 en 34 op elkaar aan.

Bij de [vrije spelers](vrij.csv) is de beweging eerst omgekeerd. De groep gaat van 79 naar 548 bij opening 5 en daarna naar 324 bij opening 11. Van die laatste 324 komen er 186 van een speelbare club, 74 van een externe werkgever en 64 hebben geen voorgaande werkgever in het register. Hun gemiddelde leeftijden zijn 30,15, 31,22 en 19,44 jaar. De gemiddelde ratings zijn 49,26, 61,96 en 55,78. Eén van de 324 haalt 80.

| Vrij op openingsdag | Aantal | Speelbaar een jaar later | Extern | Vrij | Gestopt | Mediaan vorig weekloon | Mediaan nieuw weekloon |
|---|---:|---:|---:|---:|---:|---:|---:|
| S5 | 548 | 212 | 69 | 190 | 77 | € 1.450 | € 1.988 |
| S10 | 391 | 246 | 47 | 53 | 45 | € 1.200 | € 1.350 |

Bij beide overgangen zijn 32 spelers opnieuw vrij geworden na een tussentijdse verandering van begindatum. Alle 17 waarnemingen van vrije spelers op 90+ bij de openingen S1–S10 leiden een opening later naar een speelbaar contract. Van 57 waarnemingen op 80+ leiden 51 naar een speelbaar en vier naar een extern contract. Eén speler is op de volgende peildag vrij en één is gestopt. Hier is geen aanhoudende ophoping van vrije toppers zichtbaar.

Het vorige weekloon betreft iedereen met een vastgelegd eerder loon. Het nieuwe geldt alleen voor wie een jaar later onder contract staat. De gemiddelde wachttijd bij opening 5 is 0,16 seizoen en bij opening 10 is dat 0,23. We tellen vanaf de vrijgave tot de peildag, vóór weging met [persoonlijke voorkeuren](../../../../src/world/deals/baanperspectief.js). Voor wederzijdse beëindiging gebruiken we de vastgelegde dag binnen het seizoen van 172 dagen. De ongewijzigde telling uit het marktlog staat ernaast in `audit_wacht`. De slotmeting heeft geen vervolgjaar.

Een speler die voor het eerst bij een opening op de vrije lijst of bij een speelbare club staat, kan al jaren bestaan. Van 2.547 zulke eerste waarnemingen na de start komen er 708 van oorspronkelijke externe profs, onder wie 42 spelers op 80+ en acht op 90+. De overige 1.839 zijn 1.504 spelers uit speelbare opleidingen, 181 uit externe opleidingen en 154 bij een doorstart. Deze zichtbaarheid op jaarbasis staat los van de dag waarop een scout iemand leerde kennen.

## Wat dit betekent voor de spelbalans

De aanwijzing voor een structureel verschil zit in de combinatie van de opleidingskansen, de uitstroom zonder transfersom en de terugstroom via tijdelijke huur. Deze drie routes kunnen de kwaliteit bij externe werkgevers langdurig verlagen, ook als het totale aantal contracten zich herstelt. Een gerichte vervolgproef kan bij meerdere onafhankelijke startwaarden de best opgeleide lichtingen, het eerste concrete contractvoorstel en de beslissing bij afloop volgen. Volg ook de opvolgers van de ouder wordende vierde en vijfde spelers. Daarmee is te toetsen of de scheve richting terugkeert zonder vaste aantallen toppers, gegarandeerde contracten of voorrang voor bepaalde landen in te voeren.

## Controle en herhaling

Voer vanaf de projectmap met Python 3 en Node 24 de [analyse](../../../../tools/aanvoer257.py) uit met de twee bewaarde mappen van de loopbanen. De middelste parameter is de uitvoermap.

```sh
python3 -B tools/aanvoer257.py ../scratch/controle257/dist/sim-23901-20 \
  docs/meting-3.0/duur257/aanvoer ../scratch/trainer241/dist/sim-23901-20
```

Het programma controleert de bouwnummers via de volledige hashes en gebruikt de elf openingsbestanden van beide proeven. Voor proef 257 vergelijkt het iedere speler met de bewaarde spelstand, leest het de markt- en opleidingslogboeken en koppelt het alle externe betaalde transacties aan de [jaartelling](../jaartelling.csv). De simulaties zijn ongewijzigd. De opgeslagen standen en ruwe logboeken staan buiten het project. Een tweede uitvoering naar een aparte map gaf 17 byte voor byte gelijke tabellen. Een afzonderlijke hertelling vanuit de openingsbestanden bevestigde de zes grenzen voor de hele wereld, de sterkste vijf en de vierde en vijfde plaats op alle elf peildagen.

De bronverwijzingen lichten de huidige regels toe. De cijfers horen bij de bewaarde proef met bouwhash `b361f12f…`. Nieuwe wijzigingen in de markt of contractafhandeling vragen een eigen vervolgmeting.
