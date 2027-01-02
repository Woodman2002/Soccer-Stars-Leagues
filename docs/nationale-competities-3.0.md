# Nationale competities, inschrijving en beker in 3.0

## Wat de speler ziet

In Competities → Beker zie je de plaatsing, de gelote thuisclub, vrije plaatsen en geschrapte duels. Cijfers vermeldt per club winst, gelijk, verlies, voor, tegen, saldo en punten. Reglementaire uitslagen tellen in de stand. Het gemiddelde per gespeeld duel houdt ze erbuiten. Een ingetrokken resultaat telt in geen van beide.

Bij de play-offs staan beide clubs uit de laatste jaargang met hun tegenstander, uitslag, verdiend recht en voorlopige of definitieve indeling. Soms lopen recht en uitkomst uiteen. Een vrijgekomen plaats of financiële uitspraak staat apart in Licenties en indeling. De kleuren en de uitleg volgen de bezetting boven en onder de getoonde divisie. Als de wachtkamer zo groot is dat er één onderlinge wedstrijd per paar past, vermeldt het scherm dat.

Kaatsvoetbal 17.0 b1 bewaart de wachtperiode in de carrière en vat de plaatsingsregels direct bij de loting samen. SSL houdt de eigen beslisregels. Het korte wachtprogramma telt twee wedstrijden en de plaatsingskleur voor de play-off verschijnt alleen als er aan de overkant een tegenstander is.

## Nieuwe controles en herstelde fouten

* **E22-1** Bij twee voorronden kon één vrije doorgang door terugtrekking tweemaal meetellen. Na uitval van een geplaatste club konden ook 63 overblijvers verkeerd over de volgende ronde worden verdeeld. De voorronden zijn nu van elkaar gescheiden op speeldag. De loting houdt per ronde de geldige winnaars en vrijgestelden bij. 63 clubs leveren 31 wedstrijden en één vrije plaats op. Eén club zonder tegenstander krijgt geen ongespeelde beker.
* **E22-2** Een lege agenda van Helmond Sport is in drie kopieën gevolgd. Een gemiste inschrijving verwijdert de officiële duels. Bij een inschrijving gevolgd door uitval van de vijfde speler gaat de voorronde met 3–0 naar FC Dordrecht en blijft het tweeluik staan. Na verlies in de voorronde, het tweeluik en de play-off zijn er geen volgende wedstrijden. Een weggenomen loting in de foutproef krijgt een aparte melding. Bij de volgende seizoensopbouw ontvangen beide nog ingeschreven clubs op basis van hun nieuwe toelating weer het dan geldige programma. De foutproef schrijft geen verzonnen historische uitslag.
* **E22-3** Boavista ging na S3 failliet, herstartte en stond in S4 met elf spelers in de voorronde en het tweeluik. Het jaarboek hield de afwijzing vast. De definitieve deelname blijkt nu uit het programma of de eindstand van het direct daaropvolgende seizoen. Het oorspronkelijke faillissement blijft terug te vinden. In S4 op dag 22 en S5 op dag 17 gecontroleerd. De latere promotie naar D4 verandert de inschrijving voor S4 niet.
* **E22-4** De opdracht noemt nationale en Europese Supercups zonder eigen reglement. In de aangeleverde referentie en de uitgangsversie ontbraken die. SSL plant na de inschrijving de vorige landskampioen tegen de bekerwinnaar. Bij de dubbel komt de nummer twee uit de toenmalige hoogste divisie. De Europese Supercup gaat tussen de winnaars van de Champions League en Europa League. Geen invaller bij ontbrekende rechten en geen verzonnen titelhouder voor de eerste carrièrejaren. De thuisclub wordt geloot. De wedstrijd vraagt twee vrije dagen aan beide kanten en verschijnt alleen op een beschikbare datum. Er zijn losse kaarten en er is geen extra toernooipremie of coëfficiënt. Bij verstek geldt het gewone knock-outreglement. De uitslag is terug te vinden in het jaarboek.

## Nederland onafhankelijk herberekend

De speelproef met startwaarde 23901 leverde de uitslagen voor deze controle. Het hulpmiddel `tools/indeling49.mjs` leest de lange verslagen én de compact bewaarde uitslagen. Het telt per ploeg vanaf nul, controleert ieder paar, vergelijkt de punten met het jaarboek en toetst de onderlinge stand bij volledige gelijkheid. In S1 en S2 waren er per jaar 32 divisies met elk 56 duels, 256 clubs met zeven thuis en zeven uit, plus de 16 wachtclubs. Geen ontbrekend paar in de 3.584 competitieduels. In de kolom daarna staat het niveau na de indeling, met W voor de wachtkamer.

| D | # | Club | W | G | V | Voor | Tegen | Saldo | Behaald | Aftrek | Punten | Daarna |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | FC Twente | 8 | 2 | 4 | 47 | 33 | 14 | 26 | 0 | 26 | 1 |
| 1 | 2 | Ajax | 7 | 2 | 5 | 41 | 34 | 7 | 23 | 0 | 23 | 1 |
| 1 | 3 | Feyenoord | 6 | 4 | 4 | 48 | 31 | 17 | 22 | 0 | 22 | 1 |
| 1 | 4 | AZ | 6 | 2 | 6 | 41 | 42 | -1 | 20 | 0 | 20 | 1 |
| 1 | 5 | PSV | 6 | 1 | 7 | 37 | 45 | -8 | 19 | 0 | 19 | 1 |
| 1 | 6 | N.E.C. | 5 | 3 | 6 | 40 | 46 | -6 | 18 | 0 | 18 | 1 |
| 1 | 7 | FC Utrecht | 5 | 1 | 8 | 34 | 38 | -4 | 16 | 0 | 16 | 1 |
| 1 | 8 | sc Heerenveen | 4 | 3 | 7 | 33 | 52 | -19 | 15 | 0 | 15 | 2 |
| 2 | 1 | FC Groningen | 8 | 0 | 6 | 36 | 28 | 8 | 24 | 0 | 24 | 1 |
| 2 | 2 | Sparta Rotterdam | 8 | 0 | 6 | 36 | 38 | -2 | 24 | 0 | 24 | 2 |
| 2 | 3 | Excelsior | 7 | 1 | 6 | 36 | 28 | 8 | 22 | 0 | 22 | 2 |
| 2 | 4 | Fortuna Sittard | 7 | 1 | 6 | 34 | 32 | 2 | 22 | 0 | 22 | 2 |
| 2 | 5 | SC Cambuur | 7 | 1 | 6 | 28 | 31 | -3 | 22 | 0 | 22 | 2 |
| 2 | 6 | PEC Zwolle | 7 | 0 | 7 | 49 | 38 | 11 | 21 | 0 | 21 | 2 |
| 2 | 7 | Go Ahead Eagles | 5 | 1 | 8 | 35 | 35 | 0 | 16 | 0 | 16 | 3 |
| 2 | 8 | Heracles Almelo | 5 | 0 | 9 | 21 | 45 | -24 | 15 | 0 | 15 | 3 |
| 3 | 1 | RKC Waalwijk | 12 | 0 | 2 | 33 | 16 | 17 | 36 | 0 | 36 | 2 |
| 3 | 2 | ADO Den Haag | 8 | 2 | 4 | 39 | 27 | 12 | 26 | 0 | 26 | 2 |
| 3 | 3 | Roda JC Kerkrade | 7 | 1 | 6 | 24 | 29 | -5 | 22 | 0 | 22 | 3 |
| 3 | 4 | NAC Breda | 6 | 3 | 5 | 24 | 24 | 0 | 21 | 0 | 21 | 3 |
| 3 | 5 | Telstar | 6 | 1 | 7 | 25 | 20 | 5 | 19 | 0 | 19 | 3 |
| 3 | 6 | FC Volendam | 4 | 2 | 8 | 19 | 29 | -10 | 14 | 0 | 14 | 3 |
| 3 | 7 | Almere City | 4 | 0 | 10 | 11 | 18 | -7 | 12 | 0 | 12 | 3 |
| 3 | 8 | Willem II | 3 | 3 | 8 | 18 | 30 | -12 | 12 | 0 | 12 | 4 |
| 4 | 1 | FC Dordrecht | 9 | 1 | 4 | 28 | 17 | 11 | 28 | 0 | 28 | 3 |
| 4 | 2 | De Graafschap | 7 | 1 | 6 | 31 | 25 | 6 | 22 | 0 | 22 | 4 |
| 4 | 3 | VVV-Venlo | 7 | 1 | 6 | 13 | 13 | 0 | 22 | 0 | 22 | 4 |
| 4 | 4 | FC Emmen | 6 | 3 | 5 | 20 | 22 | -2 | 21 | 0 | 21 | 4 |
| 4 | 5 | TOP Oss | 6 | 1 | 7 | 18 | 21 | -3 | 19 | 0 | 19 | 4 |
| 4 | 6 | Vitesse | 6 | 1 | 7 | 15 | 18 | -3 | 19 | 0 | 19 | 4 |
| 4 | 7 | FC Den Bosch | 5 | 2 | 7 | 25 | 27 | -2 | 17 | 0 | 17 | 4 |
| 4 | 8 | FC Eindhoven | 3 | 4 | 7 | 13 | 20 | -7 | 13 | 0 | 13 | W |

De gehele Nederlandse uitkomst van S1 controleert ook de rekenstappen. Bij FC Twente geven acht zeges, twee gelijke spelen en vier nederlagen 26 punten en 47–33 geeft +14. In D2 eindigden Excelsior en Fortuna Sittard met 22 punten. Hun saldi waren +8 en +2. De gedeelde grens op alle criteria is daarnaast afzonderlijk uitgespeeld in de gecontroleerde proef met 32 gelijktijdige gelijkstanden.

## Volledige Nederlandse herindeling op een aparte kopie

Hier zijn de sportieve plaatsen, licentieoordelen en de 0–2 bij FC Utrecht tegen Sparta vooraf opgegeven om de verwerking tweemaal te testen. Het gaat om andere invoer dan in de tabel hierboven. Ajax moet omlaag, Go Ahead Eagles krijgt geen promotie en FC Eindhoven gaat failliet. De tweede uitvoering draait club- en besluitvolgorde om. In beide uitvoeringen zijn de 33 toegelaten clubs uniek. De volgorde in de rechterkolom geeft alleen de deelnemers.

| Niveau | Voor de uitspraak | Na de uitspraak |
|---|---|---|
| D1 | PSV, Feyenoord, Ajax, AZ, FC Twente, N.E.C., FC Utrecht, sc Heerenveen | PSV, Feyenoord, AZ, FC Twente, N.E.C., FC Utrecht, sc Heerenveen, Sparta Rotterdam |
| D2 | Go Ahead Eagles, Sparta Rotterdam, FC Groningen, Fortuna Sittard, PEC Zwolle, Heracles Almelo, Excelsior, SC Cambuur | FC Groningen, Fortuna Sittard, PEC Zwolle, Heracles Almelo, Excelsior, ADO Den Haag, Ajax, Go Ahead Eagles |
| D3 | ADO Den Haag, NAC Breda, Telstar, FC Volendam, Almere City, RKC Waalwijk, Willem II, Roda JC Kerkrade | SC Cambuur, NAC Breda, Telstar, FC Volendam, Almere City, RKC Waalwijk, Willem II, De Graafschap |
| D4 | De Graafschap, FC Emmen, Vitesse, FC Den Bosch, VVV-Venlo, FC Dordrecht, TOP Oss, FC Eindhoven | Roda JC Kerkrade, FC Emmen, Vitesse, FC Den Bosch, VVV-Venlo, FC Dordrecht, TOP Oss, MVV Maastricht |
| Wachtkamer | MVV Maastricht, Helmond Sport | Helmond Sport |

De vrijgekomen ruimte houdt FC Utrecht en sc Heerenveen in D1. Roda JC Kerkrade daalt op sportieve gronden af naar D4. PSV en Feyenoord krijgen CL, AZ krijgt EL en FC Twente Conference League. De aparte Engelse controle `tools/indeling43.mjs` doorloopt ook de financiële beoordeling, contracten, vervanging, nieuwe opening en puntenstraf. De overgangsbetaling aan Arsenal bedraagt € 1.322.000. Het weekloon van Reece Hill verandert van € 74.822 naar € 65.843. De sportieve promotie van Bournemouth en de geweigerde promotie van Brighton hebben elk hun eigen uitkomst.

## Supercups op twee bestaande inschrijfdata

Op kopieën van de echte inschrijfdagen van S2 en S3 zijn uitsluitend de nieuwe wedstrijden uitgespeeld met de volledige wedstrijdmotor. De uitslag van deze zijproef loopt niet door in de carrière van de standentabel. De bestaande deelnemers en data van de behouden wedstrijden zijn vergeleken. De nationale Supercup van Nederland ging in S2 tussen N.E.C. en FC Twente (3–6) en in S3 tussen Ajax en Feyenoord (2–1). Sporting CP – Napoli eindigde op dag 31 van S3 in 2–6 met 50.000 bezoekers en € 600.000 entree. Alle zeventien finales hadden een winnaar en kwamen zonder extra Europese punten of premie in de administratie.

## Van wachtkamer naar D1 en terug

`tools/clubroute49.py` heeft voor startwaarde 23901 de eindstanden van vier jaargangen gekoppeld aan de volgende inschrijving. Deze waarneming gebruikt de eerdere controleversie met worker d082b05b. Voor de gezamenlijke duurcontrole telt de uiteindelijk gekozen spelversie.

| Sportieve grens | Omhoog | Omlaag |
|---|---|---|
| Wachtkamer en D4 | 44 | 44 |
| D4 en D3 | 49 | 49 |
| D3 en D2 | 47 | 47 |
| D2 en D1 | 46 | 46 |

Hier tellen ook de sportief gerealiseerde overgangen mee waarvoor een uitspraak bestond. De ene later toegelaten doorstarter staat apart. Alleen bij meetbare paren zonder uitspraak zijn 126 stijgers en 158 dalers over. De kwaliteitsmaat is de gemiddelde sterkte van de vijf sterkste spelers. Meteen bij de jaaropening veranderde die voor beide groepen gemiddeld met −0,29 en −0,23. Na de zomer was dat +1,34 en +0,33 tegenover de vorige afsluiting. De spreiding is groot. 22 stijgers gingen achteruit en 90 dalers vooruit. Bij Cagliari kwamen alle vijf de sterkste spelers uit de nieuwe selectie erbij tussen opening en het einde van de zomer en steeg de maat met 9,8. Bij Wolves waren drie van de vijf nieuw en daalde die met 6,8. Daarmee zijn de richting en omvang van een eerdere meting geen regel voor een volgend seizoen.

Een onafhankelijke veldproef met MVV Maastricht en PSV (`tools/veldpad44.mjs`) verplaatst elke club op aparte kopieën naar elk niveau en speelt één eigen thuiswedstrijd. Bij MVV blijven de sterkte van 43,2 en de jaarlonen van € 108.316 gelijk. De rechten variëren van € 102.000 in de wachtkamer tot € 748.000 in D1. Bij PSV blijven de sterkte van 77 en de jaarlonen van € 4.491.448 gelijk, met rechten van € 287.000 tot € 3.535.000. Vier beschikbare spelers betekenen op elk niveau afwijzing. Beide ingeschreven selecties kunnen op elk niveau echt spelen. Het is geen bewijs dat een afzonderlijke club een volledige opmars zal maken.

## Testbasis en resterende historische vragen

* De gerichte proeven staan in `tests/competitie49.test.mjs`, `tests/indeling49.test.mjs` en `tests/supercup49.test.mjs`. De drie bekerfouten zijn vóór de ingreep gereproduceerd. Na herstel zijn 23 verschillende bezettingen van nul tot 128 deelnemers gecontroleerd, met aanvullende terugtrekkingen. De sportieve beslisproef gebruikt gecontroleerde standen en één finale op het veld. Manchester City – Portsmouth is op het veld gespeeld en in twee aparte takken met beide mogelijke winnaars door de volgende loting gevolgd.
* `tests/indeling49.py` gebruikt Chromium met aanraking vanuit de lokaal geïnstalleerde ZIP zonder netwerk. De schermen zijn getest op 320×568, 390×844, 844×390, 820×1180 en 1440×900. `tests/bekertickets44.py` controleert de Belgische bekerwinnaar uit D1 en D2 op drie aanraakformaten. Dit zijn nagebootste schermen.
* In de vijf beschikbare inschrijfmomenten uit de eerdere reeks hadden alle 80 wachtclubseizoenen bij de controle minstens vijf geschikte contractspelers en daarna twee geplande wedstrijden. Eén daarvan begon met een verbod. De vergelijking met afvallers en de controle op eerdere S6, S7 en S9 blijven apart staan zolang die volledige bronnen ontbreken. Een kunstmatig verkleinde selectie is geen reconstructie van die jaargangen.
