# Techniek, prestaties en offline spel

## Afbakening en meetwijze

Dit zijn vergelijkingen van twee geïsoleerde tussenversies van 3.0 uit hetzelfde werk, rond de technische ingreep. Ze voegen geen metingen toe aan echte carrières. De drukte varieerde. De waarden voorspellen geen snelheid op een telefoon of op de uiteindelijke combinatie van alle spelwijzigingen.

De machine gebruikte Linux op AMD EPYC 9V45, Node 24.22.3 en Chromium 156.0.8078.79. Voor elke vergelijking kreeg de proef inclusief browserprocessen één processorkern. De hele gedeelde omgeving had vier kernen aan CPU-quotum. Tijdens de zestig metingen van dagverwerking lag de éénminuutbelasting tussen 8,41 en 14,97 met mediaan 11,87. De twee versies draaiden afwisselend eerst. Tijden zijn in seconden, afstanden tussen frames in milliseconden en MB in miljoenen bytes.

Meetserie met `tests/wachttijd38.py` en bewaarde 2.48-beginstanden uit de volledige loopbaan 23901, 272 clubs, 20 per helft, normale fysica en alle AI-beslissingen. De bronbestanden zijn snapshots van de simulator op de genoemde dagen. In een tijdelijke kopie van elke ZIP maakt de proef dezelfde interne handeling bereikbaar en zet meetpunten rond het werkproces en de echte opslag. Elke meting start met een nieuw browserprofiel van 412 × 915, aanraakbediening en uitgeschakelde serviceworker. Daardoor meten we de carrière onafhankelijk van de installatie. De carrière wordt eerst opgeslagen, herlezen en geopend. De proef gaat door tot de aangegeven dag, met de automatische onderbreking voor gewone meldingen uit. Er is geen wijziging aan duur, beslismomenten of wedstrijdmodel. De verwerking is pas klaar na definitief opslaan, weergave én twee animatieframes.

| Meetreeks | Voor | Na |
| --- | --- | --- |
| SHA-256 van de gemeten Pages-ZIP voor de 60 vergelijkingen | `2530c1d5ee947b2f97d90a6f18ad3916ff23f4bc21382a5b9db55c1291435bfc` | `6d3507765b525a3396f67d8d4f59b85511ec661390053edf85bd6211577697cd` |
| Versie voor extra controle van overdracht vanaf S2 en inschrijving | dezelfde | `7463b5c80546c6e2348b6914d09c86aad04edd4354ec294192d56c9a143b5e49` |

## Waar de tijd naartoe gaat

Elke datum is tweemaal per versie gemeten. Bij reeksen zijn de cijfers medianen van twaalf waarnemingen per versie. Bij de drie losse situaties gaat het om twee metingen per versie. Heen omvat laden en ontvangen door de worker, terug omvat het antwoord bij de interface. Rekenen omvat ook de taken van de rondeworkers en eventuele overdracht daarvan. De kolommen geven afzonderlijke medianen. Door afronding, verzamelen van een taak en verschillen tussen proeven vormen ze samen niet precies de laatste kolom.

| Geval | Versie | Heen | Rekenen | Terug | Opslaan | Weergave | Twee frames | Bedienbaar | Traagste |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Transferdag 2, 3, 4, 5, 7, 11 | voor | 0,251 | 4,063 | 0,094 | 0,107 | 0,009 | 0,021 | 4,501 | 7,761 |
| Dezelfde dagen | na | 0,195 | 3,385 | 0,078 | 0,100 | 0,010 | 0,018 | 4,041 | 6,578 |
| Rustige dag 28, 42, 49, 56, 63, 77 | voor | 0,589 | 1,783 | 0,437 | 0,282 | 0,014 | 0,013 | 3,531 | 6,298 |
| Dezelfde dagen | na | 0,502 | 1,783 | 0,422 | 0,288 | 0,012 | 0,017 | 3,536 | 5,662 |
| Dag 18 met 16 duels | voor | 0,296 | 12,436 | 0,115 | 0,093 | 0,007 | 0,040 | 12,994 | 16,557 |
| Dezelfde ronde | na | 0,228 | 10,906 | 0,096 | 0,113 | 0,007 | 0,024 | 11,382 | 13,351 |
| Tien marktdagen vanaf dag 2 | voor | 0,187 | 22,688 | 0,132 | 0,094 | 0,008 | 0,045 | 23,163 | 24,535 |
| Dezelfde tien dagen | na | 0,232 | 23,248 | 0,122 | 0,132 | 0,020 | 0,025 | 23,788 | 25,128 |
| Afsluiting S1 en opening S2 | voor | 0,992 | 1,527 | 0,523 | 0,470 | 0,055 | 0,013 | 3,588 | 4,013 |
| Dezelfde jaarwisseling | na | 0,849 | 1,845 | 0,665 | 0,583 | 0,012 | 0,013 | 3,972 | 4,325 |

Per drukke dag was de mediane winst 0,678 s rekentijd en 0,460 s tot bediening. De twaalf metingen samen duurden 58,044 s vóór en 50,144 s na. Bij de rustige dagen blijft de mediaan praktisch gelijk. De ene ronde kwam 1,612 s eerder klaar. Er is geen bewijs voor een algemene tijdwinst. De tien dagen duurden in deze serie juist 0,625 s langer en de jaarwisseling 0,384 s langer. De eerdere referentie van 2,0 s voor een transferdag komt uit een andere meting. Hetzelfde fysieke apparaat was hier niet beschikbaar.

Op dag 2 van de langere reeks bedroeg de eerste schrijftijd in de nieuwe versie 0,073 s, het herlezen 0,081 s en het openen 0,052 s. Voor de grote stand onmiddellijk voor de jaarwisseling waren dit 1,418 s, 0,779 s en 0,111 s. De eerdere cijfers bij die jaarwisseling waren 1,540 s, 0,628 s en 0,047 s. De inhoud van dat lokale slot ging bij de overgang van 30,938 MB naar 17,152 MB. De verklaring en controle van de archiefcompressie staan in [de opslagproeven](opslag-bewijs-3.0.md).

De grootste waargenomen JavaScript-heap in het hoofdvenster bij die overgang ging van 473,88 naar 305,77 MB. Dit zijn steekproeven om de 50 ms, inclusief laden, controle en afvalinzameling. Ze missen onder andere de losse heap van iedere worker en kunnen pieken tussen de meetmomenten missen. Er bleef een frameonderbreking van 1.433 ms in de zwaarste jaarwisseling en van 1.300 ms op een rustige dag met veel bestaande gegevens. De proef bewijst geen gegarandeerde bovengrens voor het geheugen of de reactietijd.

## Dubbel werk op de markt

Een CPU-profiel van een echte dag wees op de werving bij de seizoensopening. Van 14.782 profielmonsters vielen 13.940 binnen de dagverwerking, 9.337 binnen werving, 8.440 bij onderzoek en 5.240 bij afwegen. Deze gebieden overlappen. Voor de controle telt `tests/marktmeting38.mjs` tijdelijke functieaanroepen, zonder dubbel uitvoeren van standaardargumenten. Een tweede uitvoering zonder telcode moet precies dezelfde wereld geven.

| Dag | Dubbele waarnemingen met dezelfde invoer | Clubs | Kandidaten | Herbruikbare openingsprijzen | Nieuwe prijs na controle | Prijsberekeningen voor → na |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 22.560 | 132 | 2.135 | 4.743 | 47 | 18.180 → 11.941 |
| 16 | 16.435 | 99 | 2.110 | 4.817 | 27 | 18.030 → 11.785 |
| 28 | 2.030 | 65 | 400 | 0 | 624 | 3.227 → 3.227 |

Een terugkerende uitkomst kan toeval zijn. Er is geen bewaarplaats voor afgewezen biedingen of voor eerdere schattingen tussen clubs, spelers of dagen. De openingsprijs wordt alleen in dezelfde onderhandeling gebruikt als nog dezelfde selectie en bezetting, positie, groei en dekkingswaarde gelden. Het extra loon, een doorverkoopbeding en elke verdere offerte blijven afzonderlijke afwegingen. De raming van vier kwaliteiten vermijdt het maken van vier reeksen wanneer alleen de puntschattingen nodig zijn. De herkenning van een profiel sorteert de kenmerken niet meer. Tekens in willekeurssleutels blijven dezelfde code-eenheid gebruiken als voorheen, ook buiten de gewone lettertekens.

In zestien Node-metingen zonder beslislog (dag 2, 3, 4, 5, 7, 11, 13 en 16 in beide volgordes) daalde de mediane CPU-tijd van 1,580 naar 1,472 s en de opgetelde CPU-tijd van 27,950 naar 25,816 s. Vijf afzonderlijke metingen waren trager. De mediane verstreken tijd ging van 2,060 naar 2,092 s. Bij herbeoordeling zijn 65.536 tekenwaarden, 14.641 combinaties van kenmerken, alle 101 betrouwbaarheidsniveaus en de werkelijk gedeelde prijzen tegen een vers berekende prijs gecontroleerd. De proeven omvatten gewijzigde kas en krediet, verhoging en intrekking, loon, eerder afgekeurd bod, gesloten overeenkomst met een concurrent, reserve, blessure, schorsing, terugkeer en nieuwe scoutingkennis.

De twee Node-bundels gaven met `BESLUITEN=1` op dag 3, 16, 17, 18 en 28 en bij 7431 zonder club en 23914 bij c0 dezelfde wereld, alle velden en alle 83.971 logregels in dezelfde volgorde. Bij de laatste twee varianten ging het om nieuwe werelden en waren er die dag geen wedstrijden. De vijf controlepunten hadden de volledige simulatie aan en bevatten onder meer 16 duels. Met de meetcode aan kwamen de zeven CPU-tijden samen op 27,241 en 27,906 s. Dat is een afzonderlijke controle van gelijkheid en geen bewijs van tijdwinst.

## Bundels, bediening en onderbrekingen

De gebruikte bronvolgorde staat in `src/bundles.json`. De posities hieronder tellen vanaf nul in de meetversie. Bij de bouw delen de drie doelen ook de coach- en kalenderhulpen. De historische hulpmiddelen gaan alleen mee naar de interface en de carrièreworker.

| Doel | Unieke modules | Posities in de meetversie |
| --- | ---: | --- |
| Interface | 115 | spelers 3, fysica 11, wedstrijd 25, trainersmarkt 38, AI 39, carrière 53, taak 57 en carrièrebediening 111 |
| Carrièreworker | 51 | fysica 1, spelers 3, wedstrijd 13, AI 14, trainersmarkt 32, carrière 47, taak 49 en worker 50 |
| Rondeworker | 16 | fysica 1, spelers 3, wedstrijd 13, AI 14 en worker 15 |

De historische groeiraming `estimate12` in de rondeworker heeft geen rol in het nemen van een schot. De trainersmarkt gebruikt in oude correspondentie het woord redding, op de actuele kaart doelreddend blok. `tests/test_release.py` controleert de rest van de uitgeklapte varianten. Er zijn geen nieuwe externe diensten of productielogs met wedstrijdgegevens nodig.

Bij de inspectie is één definitie en zijn elf aanroepen van `careerAction` gevonden. Drie komen uit de centrale bediening, inclusief terugnavigatie. De andere acht behandelen voorbereiding, bevestiging, tabkeuze, opstelling, filter, doorgaan en beëindiging van een contract. Het bestaande slot voor acties en het venster waarin de handeling plaatsvindt blijven leidend. De versies 2.33.7, 2.42, 2.45.1 en 2.48 in broncommentaar verwijzen onder meer naar oude herkomstgegevens, een bewegende bal, bouwprojecten en de voormalige gedeelde sleutel van oefening en los duel. Die compatibiliteit blijft behouden.

De foutproef liet bij een dubbel antwoord uitslagen van duels 0 en 1 ten onrechte terugkomen bij duels 2 en 3. Een nummer per opdracht voorkomt dat een laat bericht voor een nieuwe wedstrijd geldt. Eenzelfde dag krijgt één bevestiging. Een gestopte rekenbaan blijft uit voor de rest van die opdracht en de timers worden opgeruimd. Een echte inhoudelijke fout komt terug als onderbreking met terugkeer en noodkopie. Een transportfout kan lokaal verder vanaf de ongewijzigde invoer. In de test met 272 clubs, een vertraagde reactie, dubbele tik en terug naar hoofdmenu ging één opdracht weg. De noodkopie was volledig gelijk aan de beginstand. Na herladen midden in een nieuwe marktdag was dat nog steeds zo. De volgende poging verwerkte precies één dag. Alle saldi en mutaties waren ook na opnieuw openen gelijk.

De combinatie van `werkverkeer49.test.mjs`, `dagpauze.test.mjs`, `dagmelding.test.mjs` en `round-pool.test.mjs` toetst een beschadigd antwoord, dubbele berichten, een onbeantwoord bericht, zeven trage dagen, stoppen tijdens een ronde, hervatten, verplichte eigen wedstrijden, herordenen van opgeslagen verslagen en het parallel verwerken van echte partijen. Ook een al rollende bal en een reglementaire uitslag zijn volledig vergeleken. `onderbreking38.py` controleert de herstelactie en foutmelding in de offline browser op 320 pixels breed.

## Overdracht en onafhankelijke vergelijking

De opdracht voor een nieuwe dag houdt oude films, uitvoerige analysetabellen en historische informatie die de simulatie niet gebruikt in het hoofdvenster. Verwijzingen naar vorige seizoenen voor onder meer speelstijl, rangschikking, training en transferprijzen blijven beschikbaar. Alle oude spelers blijven met hun sleutel, naam en land bekend. Bij de vroegere overdracht vanaf vier afgesloten jaren ontbraken die sleutels. De registratie kon dan een vroegere naamgenoot zonder vermelding in de eregalerij missen. De eerste nieuwe groep proefspelers met een bezette sleutel levert nu dezelfde uitwijkcode op als bij de volledige wereld.

De optelling van bytes gebruikt V8-serialisatie en meet de omvang van het verzonden object vóór de aanvullende scheiding van lopende wedstrijdverslagen. Het zijn geen netwerkbytes. `tests/archieftransport38.mjs` vergelijkt een volledige workerberekening met een lokale vervolgactie na het uitvallen van de worker. Voor S2 dag 0 en 17 waren de objecten 883.442 bytes kleiner. In S3 op dag 17 was dit 3.061.044 bytes en op dag 22 3.061.028 bytes. Alle velden en veldtypen van de uitkomst bleven daarbij exact hetzelfde, ook bij de aangepaste indeling van het vorige seizoen na inschrijving. De proeven met twee werelden en controles in één Node-proces kwamen maximaal op 998.788 KiB RSS. Dat is het volledige testproces inclusief beide kopieën.

Twee browservergelijkingen per dag met archief uit S3, onder een belasting van 11,92 tot 16,56, leverden deze tijden op.

| Geval | Versie | Eerste opslag | Herlezen | Openen | Heen | Terug | Rekenen | Definitief bewaren | Bedienbaar | Traagste |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Inschrijving S3 dag 17 | voor | 0,632 | 1,104 | 0,177 | 1,553 | 1,957 | 8,018 | 1,322 | 12,892 | 14,319 |
| Dezelfde inschrijving | na | 0,591 | 0,877 | 0,076 | 1,589 | 1,459 | 8,799 | 0,867 | 12,753 | 14,735 |
| Verwerking S3 dag 22 | voor | 0,845 | 0,974 | 0,149 | 1,278 | 1,346 | 8,105 | 0,880 | 11,680 | 12,147 |
| Dezelfde verwerking | na | 0,649 | 1,006 | 0,094 | 1,148 | 0,879 | 7,884 | 0,443 | 10,486 | 11,714 |

De overdracht tijdens inschrijving duurde opgeteld 0,463 s korter. Inclusief de tragere berekening bleef 0,139 s over tot bediening. Op dag 22 was de winst respectievelijk 0,596 s en 1,194 s. Twee paren zijn een beperkte steekproef. Ook in een rustige periode kan overdracht zwaar wegen.

Bij elke browservergelijking moesten het beginbestand, de geïnitialiseerde stand, de uitkomst en de uit IndexedDB herlezen wereld per datum dezelfde controlesom geven voor beide versies. Daarbovenop zijn dag 3, 17, 18 en de jaarwisseling opnieuw uitgevoerd met `--uitkomsten` en is de echte worker door `tests/gelijkheid38.mjs` onafhankelijk in Node afgespeeld met registreren van beslissingen. De vier opdrachten gaven 12.621, 11.460, 12.041 en 5.852 logregels. Vóór en na waren de uitkomsten en de volgorde binnen elke omgeving exact gelijk.

Tussen de twee JavaScript-omgevingen waren de gehele getallen, datums, acties, tekst, structuur en volgorde ook gelijk. Bij elf breuken waren de laatste cijfers anders. Twee bij dag 3, vier bij dag 17, drie bij dag 18 en twee bij de jaarwisseling. Het betrof speeltijdverwachtingen, een financiële reputatie en een getal in het veld jobs. Het grootste absolute verschil was 7,11 × 10⁻¹⁵. Deze verschillen bestonden al vóór de aanpassing. De test noemt de velden en stopt bij een afwijking groter dan 32 keer de machinenauwkeurigheid maal het maximum van 1 en de absolute waarden. De vergelijking tussen versies kent geen marge.

## Installatie, offline hervatten en geluid

De meting van de laatste lokale proef gebruikte ZIP `ce7946009769c015e08c17b4f7039f1ccfe800a308964da43081695257f82bf8`. `tests/app38.py` installeerde het spel echt in een schoon Chromiumprofiel op een lokaal subpad. Het manifest van 2.48 werd daar geïdentificeerd met de hoofdmap. In de nieuwe versie bepaalt het startadres de identiteit. Zo opent de app onder `/ssl/` en houdt een tweede spel zijn eigen adres. Een oude installatie op een subpad kan daardoor een nieuw pictogram nodig hebben. De hoofdmap blijft hetzelfde adres. Bewaar vóór verhuizing altijd een export.

De proef opende de oude carrière eerst als zelfstandige SSL-app zonder Kaatsvoetbal. Vier iconen, elk 192 × 192 of 512 × 512 pixels, zijn gecontroleerd. Daarna zijn beide spellen geïnstalleerd en naast elkaar gebruikt. Bij de update van SSL bleven de 460 bestanden van Kaatsvoetbal en de vier databases van beide spellen beschikbaar. De twee zelfstandige apps startten na beëindigen van de server en van het browserproces weer met de oude carrières. Deze controle betreft twee lokale subpaden, geen plaatsing bij een externe host. De lokale verderknop en de melding over een mislukte update passen bij de aanpak van Kaatsvoetbal. SSL houdt de bestaande beslisketen en afzonderlijke taken voor de eigen competitie.

`tests/offline38.py` telt ongecomprimeerde antwoorden van de lokale server. Voor het eerste gebruik kwam dezelfde nieuwe spelkern zonder hergebruik van de HTTP-cache op 13.924.263 bytes en 430 verzoeken. De browser haalde daarbij dertien bestanden tweemaal op. Hergebruik op de eerste poging, altijd na controle tegen de verwachte bestandsinhoud, leverde 10.246.835 bytes en 417 verzoeken aan 417 verschillende bestanden op. Dat scheelde 3.677.428 bytes. Een vooraf ingevulde browsercache met een oude worker van gelijke lengte is gecontroleerd en de worker precies één keer vernieuwd. Alle volgende pogingen om een verkeerd bestand op te halen omzeilen de HTTP-cache.

| Fase | Ontvangen bytes | Aantal blijvend bereikbare bestanden | Bytes binnen de actieve SSL-cache | Totaal volgens browserquotum op meetmoment |
| --- | ---: | ---: | ---: | ---: |
| Eerste installatie | 10.246.835 | 416 | 10.165.580 | 10.877.982 |
| Eén foutief kernbestand, drie pogingen | 5.261.865 | 416 | 10.165.580 | 19.873.735 |
| Werkende kleine update van de worker | 1.808.131 | 416 | 10.165.594 | 31.237.973 |
| Offline herstart | 0 | 416 | 10.165.594 | 31.237.973 |
| Twee gelijktijdige verzoeken om het optionele geluid | 24.354.900 | 534 | 34.520.494 | 55.638.877 |

De browser mag zelfstandig op wijzigingen in `sw.js` controleren. In een herhaling viel zo'n controle van 81.264 bytes in de laatste meting. In beide gevallen werden exact 118 opnamen eenmaal opgehaald. Er was telkens één eigen actieve cache na de update. Het quotum kan nog eerdere tijdelijke opslag en browserkosten bevatten. De tabel is geen meting van fysieke schijfsectoren of van het moment waarop Chromium de laatste tijdelijke bytes vrijgeeft.

Tijdens een echte overgang van 2.48 naar de meetversie is een download van de clubgeluiden onderbroken. 79 al binnengehaalde bestanden bleven bruikbaar en alleen de resterende 39 werden opgehaald. Een tweede venster veroorzaakte geen download. De daaropvolgende spelupdate vroeg 5.662.670 bytes en nul MP3-bestanden. De proef op één doelbewust beschadigd clublied haalde bij de herstelactie alleen dat lied opnieuw op. Een onleesbaar hoofdscript van ongewijzigde lengte gaf offline een zichtbare herstartpagina. Na opnieuw verbinden werd alleen het vereiste script hersteld naast de gewone versiecontrole.

Bij een ontbrekende worker, afgebroken antwoord, veranderde byte en een opgelegd quotum van één byte bleven de twee oude vensters bruikbaar. De vorige versie kon een export maken, de herstelde versie kon dezelfde carrière zonder clubliederen offline openen. Een los duel bleef bij een update vanuit het tweede venster gepauzeerd tot terugkeer naar het hoofdmenu. De downloadknop en de melding bij een mislukte update zijn nu bereikbaar zonder de werkende versie te verwijderen. De Roda-goaltune is in de audiomodule van de ZIP met de echte Web Audio-bron gestart bij een thuisgoal. Een tegengoal startte alleen het uitgeluid. Beide clublogo's zijn gedecodeerd, de keuze geluid uit bleef na herladen gelden. Er waren 31 gedecodeerde geluidsbuffers in de gerichte audioproef. Dit controleert het signaal en de keuze van de bestanden, geen luisteroordeel. Zie ook de controle van alle 149 opnamen in [opslag](opslag-3.0.md).

## Mobiele emulatie

`tests/opstart38.py` draaide met 360 × 780 CSS-pixels, pixelfactor 3, aanraakbediening en een éénminuutbelasting tussen 9,03 en 12,79. Drie afwisselende metingen per versie, met telkens een schoon profiel en vervolgens een warme offline herstart, gaven deze medianen.

| Versie en start | Menu zichtbaar | Eerste actie | Bedienbaar | Traagste tot bediening | Offline gereed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Voor, koud | 1,087 | 0,550 | 1,675 | 2,083 | 3,820 |
| Na, koud | 1,252 | 0,606 | 1,890 | 1,907 | 4,658 |
| Voor, warm | 0,389 | 0,172 | 0,561 | 0,850 | 0,614 |
| Na, warm | 0,682 | 0,173 | 0,908 | 0,948 | 0,999 |

De eerste actie is een tik op de losse wedstrijd tot de lengtekeuze verschijnt. De meting omvat browserautomatisering en geeft geen zuivere invoervertraging. Minder downloaden betekende hier geen snellere eerste bediening. Bij een eerdere meetserie met bootcontrole en zonder HTTP-hergebruik waren de medianen voor de nieuwe versie 1,523 s koud en 0,631 s warm. Dat onderstreept de spreiding onder gelijktijdige belasting.

In een volledig offline duel van twee maal dertig seconden met de echte wedstrijdklok en een computergestuurde tegenstander werden acht sleepbewegingen en 81 gestarte geluidsbuffers geregistreerd. De uitslag was 0–4. Er waren 3.125 intervallen in 73,98 s, gemiddeld 42,44 frames per seconde, mediaan 16,7 ms, 95e percentiel 50 ms en maximaal 316,6 ms. 106 intervallen duurden meer dan 50 ms. Bij het oefenen bleef de kracht 76% terwijl twee vingers van positie wisselden. Na annuleren, sluiten en offline herladen kon de oefening worden hervat. Er was geen echte Samsung Galaxy A36 5G beschikbaar. Temperatuur, accuverbruik, echte invoerlatentie, hoorbare kwaliteit en gedrag van het geïnstalleerde spel op Android zijn niet gemeten.

## Herhalen

Gebruik uitsluitend eigen lokale V8-controlepunten. De testwerelden, logs, het CPU-profiel en de tijdelijke meetcode komen niet in de Pages-ZIP. De vergelijking gaat alleen over technische wijzigingen. Gebruik als vóór- en na-versie kopieën met dezelfde spelregels en bundelvolgorde.

```sh
python3 tools/build.py
python3 tests/wachttijd38.py voor.zip meetmap 2 3 4 5 7 11 28 42 49 56 63 77 18 2+10 172-close --herhaal 2
python3 tests/wachttijd38.py voor.zip meetmap 3 17 18 172-close --herhaal 1 --uitkomsten dist/vergelijking > dist/meting.jsonl
node tests/gelijkheid38.mjs dist/meting.jsonl meetmap site-voor dist/site dist/vergelijking 3 17 18 172-close
BESLUITEN=1 node tools/dagmeting.mjs site-voor dist/site meetmap 3 16 17 18 28 vrij:7431 c0:23914
node tests/marktmeting38.mjs meetmap/before-1-{3,16,28}.v8.gz
node tests/archieftransport38.mjs meetmap/after-1.v8 meetmap/before-{2,3}-17.v8.gz
node --test --test-concurrency=1 tests/werkverkeer49.test.mjs tests/herbeoordeling38.test.mjs tests/dag*.test.mjs tests/round-pool.test.mjs
python3 tests/opstart38.py voor.zip --herhaal 3 --duel 6
python3 tests/offline38.py
python3 tests/app38.py oud-2.48.zip uitgepakte-kaatsvoetbalmap
python3 tests/upgrade.py oud-2.48.zip
python3 tests/update_recovery.py oud-2.48.zip
python3 tests/downloads.py oud-2.48.zip --fail
python3 tests/onderbreking38.py
```

## Aanvullende controle op de warme offline herstart

Na de eerste serie met drie koude en drie warme starts is de offline start apart onderzocht. Het script `tests/herstart38.py` installeert iedere ZIP op een eigen lokaal adres in een apart profiel, schakelt het netwerk uit en wisselt de volgorde per ronde. Chromium 156.0.8078.79, 360 × 780 CSS-pixels, aanraakbediening, één toegewezen CPU en gedeelde serverbelasting. De eerste actie opent de lengtekeuze voor een los duel. Iedere regel hieronder is de mediaan over twaalf herstarts. Het maximum betreft de traagste afzonderlijke start tot de eerste bediening.

| Vergelijking | Begin antwoord | Laden game.js gereed | DOM gereed | Menu zichtbaar | Eerste actie | Gereed na | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2.48 | 30,5 | 233 | 438,5 | 631,5 | 189,5 | 872 | 1.173 |
| 3.0 vóór de offlinewijzigingen | 18 | 221 | 392 | 544 | 252 | 837 | 1.085 |
| 3.0 met controle bij opstarten | 57 | 251 | 436 | 678 | 166,5 | 876,5 | 1.214 |
| Experimenteel, eerste scriptcontrole zonder kopie van de leesstroom | 69,5 | 297,5 | 487,5 | 692,5 | 205 | 1.023 | 1.406 |

Alle tijden zijn milliseconden. De navigatiegegevens komen uit de browser, menu en eerste bediening uit de testbesturing. Medianen van losse tijden tellen niet noodzakelijk op tot de mediaan van de som. De middelste éénminuutbelasting lag rond 18,9. Een eerder gemeten grote vertraging herhaalde zich niet consistent. De extra controle op de cache vóór het openen kost wel tijd. De eerste bediening van de versie met die controle lag 4,5 ms boven 2.48 en 39,5 ms boven de eerdere proefversie. De versies verschillen ook in omvang en overige functionaliteit.

Een tweede proef wisselde veertien keer per versie dezelfde bron af met een wijziging die het laden van de hoofdmodule eerder opstart. De mediane éénminuutbelasting lag toen rond 12. De browser begon na 116 in plaats van 198,5 ms aan de hoofdmodule. De eerste bediening duurde 782 in plaats van 729,5 ms met respectievelijk 1.137 en 1.032 ms als traagste geval. Er is geen betrouwbare winst voor de speler aangetoond. Beide experimentele wijzigingen zijn daarom achterwege gelaten. De controle op ontbrekende of onleesbare startbestanden blijft actief.

```sh
python3 tests/herstart38.py --herhaal 12 versie-voor.zip versie-na.zip
```

## Aanvullende controle met vier afgesloten seizoenen

De test `tests/archieftransport38.mjs` vergeleek drie volledige dagen uit dezelfde duurproef met 272 clubs. Eerst draaide een normale werkertaak met het volledige archief. Daarna kreeg de browserbundel dezelfde wereld met de kleinere overdracht en een opzettelijk ontbrekende werker. Na terugplaatsen van het archief waren alle velden exact gelijk, ook bij het inschrijfmoment op dag 17. De invoer en de unieke sleutels van oud-spelers bleven intact.

| Meetpunt | Volledig in bytes | Kleinere overdracht in bytes | Besparing |
| --- | ---: | ---: | ---: |
| S4 dag 17 | 41.751.176 | 35.236.812 | 6.514.364 |
| S5 dag 0 | 49.323.787 | 38.843.491 | 10.480.296 |
| S5 dag 17 | 50.762.812 | 40.282.518 | 10.480.294 |

De bytes betreffen de objecten in de V8-proef. De resultaten meten geen netwerkverkeer of vrijgekomen opslagruimte. De afzonderlijke metingen in Chromium staan bij 39-02 in `opslag-bewijs-3.0.md`.

## Geluid bij een hervat doelpunt

De 149 lokale bronbestanden voor geluid zijn byte voor byte vergeleken met de vrijgegeven 2.48. De toewijzingen aan clubs en de clips zijn ongewijzigd. In `audio.test.mjs` zijn onder meer de afwisseling bij Roda en Twente, kleine en grote stadions, de opeenvolging van thuis- en uitdoelpunten, de volumevoorkeur en de clubwissel gecontroleerd. De opname van Roda stopt zodra de tegenstander scoort. Een laat gedecodeerde doelreactie mag een recentere reactie niet onderbreken. De test met twee vertraagde buffers speelde eerst nog drie reacties. Na aanpassing startte alleen de reactie op het tegendoelpunt.

Bij een echte laatste bal in Feyenoord–AZ met de ZIP offline kwam na hervatten aanvankelijk alleen het publiek door. De korte signalen worden nu los van de langere tribuneopnames ingelezen. De herhaling via `slotbal49.py` gaf ook na herladen eenmaal de goal en het eindsignaal met 1–0 in de eindstand. De beveiliging tegen te late reacties blijft gelden. Deze tests meten geladen bronmateriaal, aantallen en volumeregeling. Een muziekluisterproef op een echte telefoon is niet uitgevoerd.
