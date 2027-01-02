# Welke wedstrijden en inkomsten bleven over?

Deze tabellen horen bij de eerdere reeks `actueel` met rekenkern `28a89cf1`. De herneming na de bijstelling van het kooprisico heeft een [eigen map met uitleesinstructies](definitief/README.md). De nieuwe standen beginnen opnieuw bij S1. Beide reeksen gebruiken startwaarde 23901.

**00-09.** In de eerste twee afgesloten jaargangen van 28a89cf1 sluiten de agenda, de uitslagen, de opstellingen en de boekhouding voor alle 272 clubs. De controle gaat door tot en met het openen en teruglezen van de volgende jaargang. De [jaartabel](jaren.csv) vermeldt welke seizoenen al volledig zijn verwerkt. Hieronder staan ook een eerder leeg clubjaar en afzonderlijke proeven met faillissement en herstel na laden.

**H-K04.** De [oude telling](../../../archief/44/nulmeting.json) noemt voor zowel S7 als S9 17.770 reguliere basisplaatsen. Een latere herhaling met 2.43 bevestigt in S7 de oorzaak van een verschil van 140 plaatsen in het *geplande* programma. Van de laatste tien ontbreken de uitkomst en de afrekening. Voor S9 ontbreekt ook het oorspronkelijke rooster. Ik zou de historische verificatie open laten.

## Wat de herhaling van 2.43 wel vastlegt

Het [bewaarde meetpunt](../../markt/belangstelling49/bron/slot243.json) met startwaarde 23901 loopt tot S7 dag 28. Het [uittreksel](rooster243.json.gz) bevat alle reguliere paren voor dat seizoen, de vrije ronden zijn daaruit opnieuw af te leiden. De bron is dezelfde als bij het [onderzoek van de gemiste inschrijvingen](../../markt/belangstelling49/README.md). De volgorde in een herhaling kan afwijken van de oorspronkelijke carrière.

* Alle zes eerdere jaren bevatten 1.792 competitie-uitslagen. De 3–0 van FC Volendam tegen FC Dordrecht op dag 51 van S6 was een **bekerduel**. De uitslag vermeldt elf en vier inzetbaren, geen poortopbrengst en € 120.000 premie voor de winnaar. Deze uitval telt dus niet bij de ontbrekende reguliere starters.
* Van de zes gemiste inschrijvingen van S7 was alleen Antwerp Belgisch. Antwerp begon met twee spelers en had er op dag 17 één. Bij de twee toegelaten Belgische wachtclubs ontbrak een eerdere eindstand met tegenstand. Oostende had de vorige keer geen tegenstander, Tubize was net doorgestart. De Belgische vierde klasse bevatte zeven clubs. Alle overige 31 divisies telden er acht.
* Iedere club in het zevental trof elke andere club één keer thuis en één keer uit. Zes thuisduels plus zes uitduels en twee vrije ronden per club leveren 42 duels op. De veertien vrije clubronden zijn een kenmerk van dat schema. Ze vormen geen tweede aftrekpost bovenop het verschil van 56 − 42 = 14 wedstrijden. Samen zijn er 31 × 56 + 42 = 1.778 duels ingeroosterd. De eerste 127 hadden een uitslag, allemaal zonder verstek.
* Roeselare verloor op dag 27 met 1–0 bij Virton, had vrij in ronde 6 en 13 en zou thuis tegen Lokeren spelen in ronde 11 op dag 118, nummer `f2413`. De club had 821 passen van € 20 verkocht. De totale € 16.420 was al ontvangen en stond nog geheel open voor zes thuiswedstrijden, inclusief deze. De ontbrekende 150 starters volgen rekenkundig als er bij dit rooster precies één aftrap uitvalt en de andere 1.777 duels tien starters hebben. De [oude notitie K05](../../../archief/44/nulmeting.json) noemt vier inzetbaren bij Roeselare op die dag. De tussenstand bewijst geen toekomstig verstek, late wijziging of terugbetaling.
* Voor S9 zijn er de [eerdere meldingen](../../../archief/financiele-voorgeschiedenis-2.44.md) van PEC Zwolle met drie fitte spelers in de vierde klasse en van Knokke met drie in de wachtcompetitie. K05 noemt vier bij Lommel op dag 27. Deze aantallen verraden niet wie bij de herindeling een plaats innam, in welke klasse Lommel daadwerkelijk speelde of wat er aan de poort gebeurde.

### Wat zou er met de passen van Roeselare gebeuren?

Een gerichte tegenproef gebruikt de bij dit meetpunt horende historische rekenkern `f8562ac4`. Haar toelatingsregel `completeField11` eist in de vorige eindstand een klassering met tegenstand. Oostende en Tubize voldeden daar niet aan. Dezelfde rekenkern levert op twee kopieën de volgende uitkomsten voor de zes gedekte thuisduels.

| Aangenomen verloop vanaf S7 dag 28 | Toerekening uit passen | Terugbetaald |
|---|---:|---:|
| Kaartverkoop bij alle zes | € 16.420 | € 0 |
| Kaartverkoop bij de eerste vijf, verstek tegen Lokeren | € 13.684 | € 2.736 |

De proef roept op de ingeroosterde dagen de oude verkooproutine aan. Op de tweede kopie beperken schorsingen de thuisploeg bij het laatste duel tot vier inzetbaren. De oude wedstrijdafhandeling geeft bij vier tegen acht een reglementaire 0–3 zonder verkoop. Bij de afsluiting gaan de laatste € 2.736 van de kas en entree af. Opnieuw afrekenen verandert dat niet. De eerdere vijf bedragen zijn achtereenvolgens € 2.737, € 2.737, € 2.737, € 2.736 en € 2.737. Het terug te betalen bedrag volgt uit de resterende verplichting na elke afronding. Tussenliggende weken, markt, tegenstanders en wijzigingen in beschikbaarheid zijn niet doorgespeeld. Dit is een voorwaardelijke uitkomst.

## Wat andere loopbanen toevoegen

| Reeks | Minder basisplaatsen S7 | Minder basisplaatsen S9 | Controle |
|---|---:|---:|---|
| [121](../../duur121/README.md) | 140 | 270 | Alle divisies uit [Aftrap.csv](../../duur121/Aftrap.csv) opgeteld |
| [257](../../duur257/roosters/README.md) | 260 | 430 | In S7 één zestal. In S9 drie zeventallen en eenmaal verstek. |

Bij de [proef met zeven clubs](../../../../tests/zevenclubs49.test.mjs) op 28a89cf1 is de divisie op beide kopieën even klein. De schorsing ná inschrijving brengt AZ bij de eerste aftrap naar vier inzetbaren. De 420 gemeten starters worden 410. Tegenover 560 in een volle divisie is dat 140 door het rooster en tien extra door het verstek. De kaartopbrengst daalt van € 8.208.359 naar € 7.990.003 en voor € 44.550 aan ongebruikte passen gaat eenmaal geld terug. De herhaalde jaarafrekening boekt niets dubbel. De verloren losse verkoop en het terugbetaalde deel van de passen zijn verschillende posten.

In 257 is per club opnieuw de [hele uitslagenlijst](../../duur257/roosters/duels.csv.gz) aangesloten op de [jaaropbrengsten](../../duur257/roosters/clubs.csv.gz). Bij Famalicão tegen Nacional in S8 op dag 132 en Lommel tegen Heist in S9 op dag 62 bleef de afrekening respectievelijk € 8.053 en € 4.380 onder de poortopbrengst vóór afsluiting. Beide reglementaire thuisverliezen leverden nul starters, bezoekers, losse verkoop en vrijval op. Het tweede duel vond 35 dagen later in het seizoen plaats dan het oude voorbeeld van Lommel. Het is een ander geval.

### Een leeg clubjaar vanaf de aanloop

De 28 clubjaren zonder wedstrijd in 257 hadden alle minder dan vijf inzetbaren bij de waarneming op dag 17 en geen toelating. Bij 21 was het de eerste lege jaargang na een seizoen met wedstrijden. Zeven volgden op een ander leeg jaar. Na achttien van de 28 speelde dezelfde clubcode in de volgende jaargang weer, na zeven nog steeds niet. Drie gevallen eindigen bij de meetgrens van S10. Een doorstart kan de rechtspersoon achter de code veranderen.

Bij **FC Volendam** is de aanloop al te zien op de eerste dag van S4. De club huurde met vier contractspelers Nuno Barbosa als vijfde. Hij speelde 1.350 van 1.350 beschikbare minuten en keerde terug naar Leiria. Ponomarenko en Van den Heuvel wilden vertrekken en bleven dat bij heroverweging willen. De latere promotie lag bij die gesprekken nog niet vast. De club eindigde met een tekort van € 71.543 uit de gewone exploitatie inclusief opgebouwd spelersloon. De [eerdere keuze en verlengingen](../../duur257/inschrijfdruk5/README.md) maken het risico zichtbaar. Dat er een beter haalbaar contract was is niet aangetoond.

In S5 bleven er twee inzetbaren over. Tot en met de markt op dag 14 stond het toezicht geen versterking toe. Op dag 15–17 mocht huur zonder huursom of extra loon. De [beoordeelde alternatieven](../../duur257/huurstart/README.md) leverden geen haalbare eerste handtekening van de drie vereiste aanvullingen op. De afwijzing bij de inschrijving verklaart het uitblijven van alle duels. Er verdween geen reeks reeds gespeelde wedstrijden.

| FC Volendam in 257 | S4 | S5 | S6 | S7 |
|---|---:|---:|---:|---:|
| Alle gespeelde clubduels | 15 | 0 | 4 | 16 |
| Entree na verrekening | € 110.570 | € 0 | € 10.425 | € 157.370 |

De code keerde na het faillissement via de wachtcompetitie terug. S6 is dus geen bewijs dat de oude werkgever zijn achterstand had ingelopen.

## Eerste twee jaren van 28a89cf1

De [hoofdproef](../rapport/02-proeven.md) gebruikt de gewone loopbaan met startwaarde 23901, een werkloze trainer en rekenkern `28a89cf1`. Bij de opening waren 1.824 clubduels bekend, waaronder 1.792 competitieduels. Op dag 27 stonden er na de inschrijving 1.952. De 128 toegevoegde bekerduels verklaren het verschil. Daarna kwamen nog 152 uitslagen voor latere ronden en play-offs. Alle 2.104 clubduels hadden een aftrap. Er waren 148 interlands buiten deze telling. Geen club miste de inschrijving en er was geen verstek, afgelasting of intrekking. In alle 32 divisies begonnen telkens tien verschillende spelers. Samen zijn dat 17.920 basisplaatsen.

| Wedstrijd | Eerste dag | Gespeeld | Uitslag | Losse verkoop | Verrekende passen |
|---|---:|---:|---:|---:|---:|
| Leeds United – Bournemouth | 41 | 46 | 2–2 | € 278.380 | € 75.916 |
| Fulham – Bournemouth | 70 | 75 | 3–4 | € 229.625 | € 65.143 |
| Everton – Leeds United | 70 | 75 | 3–6 | € 281.050 | € 78.251 |
| Hamburger SV – Werder Bremen | 41 | 46 | 3–2 | € 161.541 | € 38.294 |
| 1. FC Köln – Werder Bremen | 70 | 75 | 5–3 | € 95.120 | € 39.812 |

Deze vijf verplaatsingen hadden elk één uitslag. Geen club had twee officiële duels op dezelfde dag. De 31.117.036 bezoeken in de gewone competitie leverden € 221.127.525 losse verkoop en € 74.044.800 uit seizoenkaarten op. Inclusief horeca en winkelmarge, na organisatiekosten, bleef € 307.541.090 over. De plaatsgelden van € 94.555.000 staan daar los van. Alle clubtoernooien samen leverden € 354.897.198 aan entree en € 69.120.000 aan premies op. Vrijval van vooruitbetaalde passen is één toerekening aan het gespeelde duel.

**S2.** De startagenda bevatte 1.872 clubduels. De 128 bekerduels en acht supercups brachten de teller op dag 27 op 2.008. Na verdere lotingen volgden in totaal 2.175 clubuitslagen met evenveel aftrappen. Er waren dertien verplaatste competitieduels. Opnieuw begonnen 17.920 spelers aan een reguliere wedstrijd, met herhaalde deelnames. Alle 544 clubjaren van S1 en S2 bevatten officiële wedstrijden. Geen van deze gevallen kende uitval na inschrijving. In S2 leverden 32.046.514 competitiebezoeken € 232.048.422 uit losse verkoop en € 76.480.811 uit passen op. Het nettoresultaat was € 320.899.711. Alle toernooien samen brachten € 413.689.215 entree op. Op dag 172 resteerde in geen enkele clubkas een ongebruikt pasbedrag. Ook de kalender bij de opening van S3 is teruggelezen en vergeleken.

Vijf gerichte controles op dezelfde rekenkern slaagden, waaronder de hierboven genoemde AZ-proef. [Twee gelijktijdige uitspraken](../../../../tests/afwikkeling27.test.mjs) halen gespeelde resultaten uit de stand, behouden ze als ingetrokken en laten een volgend duel één keer vervallen. Een al verdiende bekerpremie blijft staan. Het ongebruikte pasgeld staat bij de boedel. [Import na intrekking](../../../../tests/veilige-import.test.mjs) accepteert de gewettigde uitzondering na herladen en weigert een ander ontbrekend of dubbel duel. [Hervatten](../../../../tests/kalenderdagen.test.mjs) levert na vier stille dagen dezelfde wereld als ineens doorgaan. De [laatste bieding bij Oostende](../../../../tests/kampioen27.test.mjs) laat met een vrijgegeven verbod weer inschrijving en wedstrijden toe. Deze takken zijn doelbewust aangebracht en zeggen niets over hun kans in een gewone loopbaan.

## Zo is de aansluiting gecontroleerd

Het [meetprogramma](../../../../tools/kalender334.py) leest op dag 0 de agenda uit precies de wereld van [herlaad327](../../../../tools/herlaad327.mjs). Die controle gebruikt de echte spelroutines voor lokale opslagcompressie en teruglezen, export, import en geldigheid. Zij vergelijkt de hele geserialiseerde wereld telkens met het origineel. Het meetprogramma koppelt de SHA-256 van het gecomprimeerde bronbestand én die van de JSON-wereld. Daarmee zijn de agenda van de volgende opening en de teruggelezen historische uitslagen gedekt. De tussenstanden op speeldagen ondergingen geen aparte browserimport.

* Per seizoen zijn vijftien meetmomenten tussen dag 0 en 172 aangesloten op de definitieve uitslagen, inclusief interlands. De vergelijking gebruikt de opgeslagen aantallen en SHA-256 over nummer, thuisclub, uitclub, score en winnaar in de oorspronkelijke volgorde. Voor het jaarboek zijn tevens dag, toernooi, ronde, beide premies, losse entree en de markering voor verstek vergeleken. [Bronnen](bronnen.csv) vermeldt voor dit veranderende bestand een digest per afgesloten jaar.
* De [dueltabel](duels.csv.gz) bevat uitsluitend clubwedstrijden. Elke aftrap is in het archief gekoppeld aan de waargenomen opstelling, vijf unieke starters met positieve minuten per ploeg. Een reglementaire uitslag moet zonder opstelling, wedstrijdstatistieken, bezoek en verkoop blijven. In `verstek` staan dan de aantallen inzetbaren thuis en uit. `ingetrokken` is een afzonderlijk kenmerk van een al vastgelegde uitslag. Een eerdere aftrap wordt daarmee geen fictief verstek. In de competitiestand vervallen wel de punten.
* In de [clubtabel](clubs.csv.gz) zijn `fit0`, `fit17`, `fit19` en `fit27` ochtendstanden. Op dag 17 volgt nog de laatste marktbehandeling. De werkelijke deelname volgt uit de registratie op dag 27. Het niveau loopt van 1 tot 4 met 5 voor de wachtcompetitie. `vrij` noemt de vrije groepsronden, geteld vanaf 1. De oorspronkelijke agenda en die op dag 27 staan in `schema-JAAR-DAG.json.gz`. Een regel bevat wedstrijdnummer, thuis, uit, soort, code, ronde vanaf 0, dag en intrekking. De kaartregels vermelden club, klasse vanaf 0, geen toelating, leden, pasprijs en gedekte nummers.
* Van de eerste agenda tot dag 27 vergelijkt de controle de thuis- en uitparen per toernooi en competitiecode. `vervallen` en `nieuw` meten verdwenen en bijkomende paren, ook bij een nieuwe indeling. Hetzelfde paar met een nieuw nummer of verschoven dag staat afzonderlijk in `andere_id` of `andere_dag`. Vanaf dag 27 blijft het wedstrijdnummer behouden. `verplaatst` vergelijkt die agenda met de uitslagdag. `later` telt pas daarna toegevoegde duels met een uitslag. `afgelast` telt duels uit de agenda van dag 27 die op grond van een intrekking geen uitslag kregen. Een duel dat tussen twee bewaarde standen ontstond en verdween is niet op basis van alleen die standen per club te reconstrueren. Bij een faillissement zijn hiervoor ook de nummers in `exits` van de slotmeting van belang.
* Het programma vergelijkt per club het kaartgeld, de toerekening van ieder pasbedrag in de gespeelde volgorde, horeca, winkel, inkoop en organisatie met het jaarboek. `groepnetto` is de opbrengst van de reguliere thuiswedstrijden of de wachtcompetitie. `poortjaar` omvat alle eigen thuisduels. Bedragen zijn in euro’s. Als `slotmeting` gelijk is aan 1 sluit ook de openstaande terugbetaling vóór de jaarovergang aan. Die aanvullende stand ontbreekt bij S1. Daar is de volledige vooruitbetaling al op de gespeelde duels verantwoord. De controle gebruikt de gezamenlijke kas van de club en bevat geen individuele betaalbewijzen per supporter.
* De behaalde punten volgen uit geldige competitieuitslagen, met nul punten bij dubbel verstek. Na de in het jaarboek gemelde aftrek moeten de clubs op aflopende punten eindigen. De exacte rang bij gelijke punten komt uit het jaarboek. Per land en klasse is het plaatsgeld opnieuw berekend met de sterkte van de openingsmarkt en de geregistreerde eindplaats volgens [rights41 en prize45](../../../../src/world/finance.js). De som van de wedstrijdpremies wordt apart vergeleken met de jaarrekening.

## Herhalen

In de projectmap controleert de eerste opdracht de meegeleverde tabellen en de uittreksels zonder externe spelstanden. Voor het terugzoeken van individuele starters, de oorspronkelijke hashes per meetmoment en de jaarboeken is het meetarchief nodig. De tweede opdracht voert alleen de vijf genoemde spelproeven uit.

```sh
python3 -B tools/kalender334.py
SSL_SITE=dist/site node --test --test-concurrency=1 \
  --test-name-pattern='^H-K04|^Ontbrekend of dubbel competitieduel|^27-16, 26|^27-31|^Eén keer vooruit' \
  tests/{zevenclubs49,veilige-import,afwikkeling27,kampioen27,kalenderdagen}.test.mjs
```

Een apart proces las de gepubliceerde opslaggegevens. Van de actuele wereld bewaarde het op dag 0 en dag 27 de benodigde kalender-, klasse- en kaartgegevens en op dag 172 de nog af te rekenen bedragen en intrekkingsbesluiten zodra die stand beschikbaar was. De kleine tijdvensters voor de laatste dag maken de aanvullende slotmeting afhankelijk van het moment waarop de stand is vervangen. De toenmalige aanroep `python3 -u -B /tmp/wacht334.py` importeerde de functie `listen`. De waarnemer voor deze versie is na S3 dag 27 gestopt. De twee standen van S3 tonen de planning zonder een afgesloten jaarboek.

De openingen van S1 en S2 kwamen uit de bewaarde openingsbestanden. Dag 27 van S1 komt uit de afzonderlijke [controle zonder extra dagmeting](../rapport/02-proeven.md). De volledige spelwereld had daar dezelfde SHA-256 als die van de hoofdproef. S2 dag 27 is direct uit de toenmalige opslag van de hoofdproef uitgelezen met bronhash, omvang van de wereld en uitslagenhash. Vanaf S3 bewaart de waarnemer ook op dag 27 de hash van de gehele JSON-wereld. De oude 2.43-herhaling is optioneel opnieuw uit te lezen via `--oud PAD/NAAR/checkpoint.v8.pack` met de bronhash van het genoemde meetpunt.

De gerichte tegenproef vereist daarnaast de oude worker. Het programma controleert beide bronhashes en voert de vergelijking alleen op kopieën in het geheugen uit.

```sh
python3 -B tools/kalender334.py \
  --oud ../scratch/balie49/controle121/bod214/bod215/vervolg73/a02/herhaald/checkpoint.v8.pack \
  --motor243 ../scratch/agent12/meet12/oud/world/game-worker.js
```

Deze opdracht leest uitsluitend de eerste twee afgesloten jaargangen van 28a89cf1 en vergelijkt die met de bewaarde tabellen.

```sh
python3 -B tools/kalender334.py --archief ../scratch/controle327/actueel --tot 2
python3 -B tools/kalender334.py --reeks actueel
```
