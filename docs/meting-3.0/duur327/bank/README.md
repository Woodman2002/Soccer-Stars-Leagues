# Wat verliest de verhuurder op de bank?

Een club met acht spelers kan na een verhuur zeven namen overhouden, maar een zwakke eerste of tweede vervanger krijgen. Eerder keek de verhuurder voor de bezetting naar aantallen. De kwaliteit van de resterende wissels krijgt nu afzonderlijk gewicht. Ook wie een speler voor de zevende plek aanbiedt, kan nog tot een akkoord komen.

## Het besluit vóór de overdracht

Voor elke bekende wedstrijd tijdens de huur telt wie dan inzetbaar is. Daarbij horen verwachte terugkeer na een blessure, schorsing of interland, vastgelegde transfers en het einde van andere huurperiodes. Een vrijblijvende bestelling op de markt telt niet als vervanging. Een koopbod voor dezelfde vertrekkende speler laat geen tweede gat vallen.

Een tekort voor de basisvijf en een lege bankplek wegen via de bestaande bezettingsbeoordeling. Voor de **bezette** wisselplaatsen vergelijkt de club de kwaliteit met en zonder de kandidaat. Dezelfde berekening als bij de werving zet het verschil met nummer vijf om in bruikbaarheid. Voor deze berekening telt hoogstens het niveau van die vijfde speler, omdat het verlies van een basisspeler al apart meeweegt. Een gelijkwaardige derde wissel kost op die dag geen extra kwaliteit. De prioriteiten van het bestuur blijven van invloed.

## Twee nieuwe zomers

Het [meetprogramma](../../../../tools/huurbank330.mjs) draait op `d4e6bda7`. Het herhaalt ieder beschikbaar voorstel van twee computerclubs waarbij alleen het extra kwaliteitsverlies wegvalt. Per combinatie van dag, speler, verhuurder en huurder telt maximaal één verschil. De voorkeur van de speler en de beoordeling door de huurder bleven bij elk vergeleken voorstel exact gelijk. De tegenproef komt nooit in de echte onderhandeling terecht.

| Startwaarde | Besprekingen | Andere waarde voor verhuurder | Minstens één andere beslissing | Toch gehuurd op die dag | Gehuurd op dag 27 |
|---|---:|---:|---:|---:|---:|
| [23901](markt23901.json.gz) | 1.294 | 1.115 | 12 | 1 | 94 |
| [717](markt717.json.gz) | 1.036 | 950 | 14 | 4 | 88 |

Een andere beslissing over één pakket is geen misgelopen huur. Zo tekende Lars van der Veen op dag 22 alsnog bij FC Utrecht. Bij sluiting had alleen Aston Villa in de eerste zomer minstens vier huurlingen. In beide loopbanen hadden alle 272 clubs minimaal zeven contractspelers op dag 27. Hun inzetbaarheid voor de volgende wedstrijd kan lager liggen.

## Dezelfde vier beslissingen in Barcelona

Bij de [eerdere zomer](../krap/barcelona.md) bleef het na vier uitgaande verhuringen bij één reserve. We hebben de [vier oorspronkelijke voorstellen opnieuw voorgelegd](afweging.json) met de toenmalige spelers, voorwaarden en rapporten. De nieuwe beoordeling stemt bij alle vier in. Voor Sergio Blanco daalt de afweging vóór vergoeding van 0,331 naar 0,278. De € 991.000 maakt de uitkomst inclusief vergoeding 1,269. Dezelfde som zonder terughaalrecht geeft 0,741. Zonder beide resteert −0,250 en houdt Barcelona hem. Dit zijn interne afwegingen, geen kansen of grenswaarden voor het aantal spelers.

De tegenproef verandert het voorstel vóór het tekenen. Later kan een verhuurder alleen handelen binnen de afgesproken voorwaarden. De AI bekijkt voor een officiële wedstrijd ook of de eigen ploeg haar uitgeleende speler werkelijk nodig heeft en kan betalen. Bij twee mogelijke terugkeren rekent de club het geheel door voordat zij geld uitgeeft. Een bestaande contractuele bevoegdheid blijft geldig bij een krappe kas.

De [vijf bankproeven](../../../../tests/huurbank49.test.mjs) en [zes proeven over terughalen](../../../../tests/huurnood49.test.mjs) behandelen ook weigering, een herstelde ploeg, volledige speeltijd, dubbele boekingen en ontbrekende dekking. De twee nieuwe zomers meten de gevoeligheid voor een voorstel. Voor de uitwerking op resultaten en bezetting over meerdere jaren gebruiken we de afzonderlijke duurmeting.

```sh
node tools/huurbank330.mjs 23901
node tools/huurbank330.mjs 717
node tools/huurafweging330.mjs ../scratch/controle327/bewaking/barcelona717
node --test tests/huurbank49.test.mjs tests/huurnood49.test.mjs
```
