# Welke grenzen sturen een club of een interland?

**Een historische landensterkte stuurde nog de voorbereiding van een interland.** Bij dezelfde opgeroepenen leverde een actuele openbare inschatting in 7 van 34 affiches een andere naam voor de gekozen aftrapformatie op. In de nieuwe proef gebruikt de voorbereiding die openbare gegevens. De historische score veranderen heeft dan geen effect meer.

Bij de clubs hebben we **geen verplicht groeipercentage of blijvend sportief plafond per naam, beginrating of divisie** aangetroffen. De startmiddelen verschillen wel. Ook lokale vraag, het mediapakket, de aantrekkelijkheid van een divisie en de beschikbare zoektijd blijven meetbaar. De [tabel met beslisregels](regels.md) onderscheidt wat een keuze beïnvloedt en wat haar daadwerkelijk uitsluit.

Deze toets voor V-3.14 en V-6.03 vult [de eerdere controles op naam en reputatie](../clubsignalen.md) aan. Voor 40-01 omvat hij de hier gevolgde keten van aanvang, markt, inkomsten, selectie en aftrap. De tabel dekt niet iedere beslissing in het hele spel. De eerdere [berekeningen van 2.43](../../../archief/berekeningen-2.43.md) en [grenzen van 2.44](../../../archief/grenzen-2.44.md) zijn historische bronnen.

## Wat de computerclubs op dezelfde ochtend deden

Startwaarde 23901, zonder werkgever, seizoen 1, dag 0. We maakten twee kopieën **na** het aanmaken van de carrière. De eerste bleef intact. Bij de tweede kreeg iedere bestaande club een ander opgeslagen begincijfer `t.rating`. De groepen onder 55, 55–69, 70–84 en 85 of hoger bestonden hier uit 39, 133, 90 en 10 clubs. Hun vervangende cijfers waren respectievelijk 85, 70, 69 en 54. Dit zijn groepen op het opgeslagen basisgegeven. De werkelijke beste vijf kunnen daarvan afwijken.

De actuele spelers, trainers, reputaties, kassen, voorzieningen, divisies en competitieniveaus bleven gelijk. Dit is een controle op hergebruik van de beginwaarde. Een andere clubsterkte vanaf de wereldopbouw verandert de startvoorwaarden en valt buiten deze vergelijking.

| Gemeten in de gewone afhandeling tot de volgende ochtend | Beide kopieën |
|---|---:|
| Beoordeelde combinaties van club en speler na de eerste filters in de binnenlandse zoekronde | 11.763 |
| Daarvan zonder werkgever | 1.094 |
| Besprekingen over huur inclusief herbeoordelingen | 200 |
| Vergelijkingen na samenstellen van de huurlijst | 58 |
| Daarvan met een haalbare huur én een kandidaat zonder werkgever | 8 |
| Werkelijke registraties, wereldwijd | 6 |

De [proef](../../../../tests/marktgroepen49.test.mjs) vergelijkt de afzonderlijke namen via hun ID, volgorde van de gesprekken, concurrenten, scores, prijzen, loon en afhandeling. Ook de binnenlandse selecties, kassen, ingeschreven huurvoorwaarden, werkgevers buiten de acht landen, vrije lijst en geselecteerde open biedingen kwamen overeen. De 200 gesprekken omvatten herhalingen. De 58 vergelijkingen kunnen ook leeg eindigen.

Bij **Nottingham Forest** stond huur van Callum Murray op 7,808 tegenover 5,775 voor de transfervrije Sergio Castro. Murray kwam daadwerkelijk voor € 551.000 huur. Bij **FC Dordrecht** stond de transfervrije Enzo Richard op 10,888 tegenover 4,431 voor huur van Maximilian Fischer. Dordrecht schreef die ochtend geen van beiden in. Van de acht vergelijkingen viel de eerste score zeven keer hoger uit voor een vrije speler en één keer voor huur. Dit zijn de eerste keuzes van die clubs in deze stap. De speler en andere clubs hebben daarna nog een eigen beslissing. Wereldwijd tekenden die ochtend vier vrije spelers, van wie één bij een buitenlandse werkgever. Er was één huur en één betaalde transfer.

## Wat een gebruiker werkelijk kan tekenen

De [zes aanvullende controles](../../../../tests/clubgrenzen49.test.mjs) gebruiken dezelfde startwaarde met Fulham als werkgever. Bij zes herhalingen kreeg Fulham een beginrating van 54, 55, 69, 70, 84 of 85. De verhuurder van Jonas Dahl kreeg respectievelijk 85, 84, 70, 69, 55 of 54. In een aparte herhaling heetten de clubs VVV-Venlo en Real Madrid. De onderliggende club-ID's bleven gelijk. In iedere variant bleven de 79 persoonlijke beoordelingen van de vrije spelers, de huurvoorwaarden en de vijf inschrijvingen gelijk.

| Aankomst op dag 0 | Betaling bij inschrijving | Weekloon voor rekening van Fulham |
|---|---:|---:|
| Song Min-kyu, transfervrij | € 184.000 tekengeld | € 19.400 |
| Jonas Dahl, huur met verplichte koop | € 26.000 huur en € 532.000 depot | 75% van € 850 |
| Wout van der Linden, korte huur | € 0 | € 125 |
| Hugo Durand, korte huur | € 3.000 | € 130 |
| Seppe Lemmens, huur | € 5.000 | € 190 |

De kas daalde van € 3.589.789 naar € 2.839.789 en de vrije plaatsen van 89 naar 84. De gewone opgeslagen stand met de vijf afspraken is geldig. Het depot is gereserveerd voor de aankoop. De weeklonen komen later. Met een actief transferverbod strandden dezelfde eerste twee voorstellen. De vier huren zijn bewust aangevraagd om een mogelijk maximum te testen. Hun sportieve wenselijkheid en de frequentie van zoveel huren in een vrije loopbaan volgen hier niet uit. De AI kan in één reguliere beslisronde één nieuwe huur voor de huurder kiezen. Dat is een beperking van haar werkwijze. De vergelijking bewijst geen gelijke dagcapaciteit voor gebruiker en AI.

## Waarom een lagere club wel kan stuiten op weigering

Bij wachtclub MVV hebben drie echte vrije spelers een rating van 61 en hetzelfde verschil van 16,5 met het huidige lokale niveau. Tunde Nwosu staat open voor een gesprek. Tajon Campbell en Rodrigo Gómez stellen een harde sportieve eis. Hun berekende voorkeuren voor een hoger niveau zijn 0,436, 0,951 en 1,000. De persoonlijke grens is boven 0,79. In een afzonderlijke rekenproef met uitsluitend de zoekduur op één jaar worden de waarden 0,288, 0,555 en 0,911. Campbell laat de harde eis dan vallen. Dat bewijst geen ondertekening of betaalbaarheid.

Twee andere gecontroleerde ingrepen laten zien hoe een verschil blijft bestaan.

* **Publiek.** Bij verder identieke vraag is de vaste factor voor de identiteit van MVV 1,029 en voor PSV 0,897. Alleen de naam veranderen doet niets. De ID of de gekozen plaats van een opgerichte club werkt via het lokale publiek wel door. Bij de 272 bestaande clubs lag de factor tussen 0,85 en 1,15. Dat is een blijvend verschil met gevolgen voor de exploitatie. Er is geen daardoor afgedwongen rang of maximumaantal supporters.
* **Mediabasis.** Tien herhalingen van uitsluitend de niveauberekening met speelsterkte 32 in de hoogste Nederlandse divisie en 96 in de wachtcompetitie brengen de referenties van 71,125 en 44,5 naar 51,979 en 56,019. De drie niveaus zonder waarnemingen blijven staan. Ook na die kruising levert voor dezelfde club het hoogste mediapakket het meest op. De vijf basisbedragen lopen van € 468.908 tot € 134.499. Het zijn rekenreferenties vóór verdere verdeling. We speelden hiervoor geen tien kunstmatige seizoenen.

Bij de jeugd van MVV, PSV, Ajax en Real Madrid is ook de rand van de generator getoetst. Vier gelijke trekkingen dicht bij nul of één kunnen voor **elk** van deze clubs een rating onder 55 of boven 95 opleveren. Deze extreme invoer bewijst bereikbaarheid in de formule. Voor de werkelijke aanvoer zijn de [gevolgde generaties](../../duur257/topgeneraties/README.md) en [clubs met en zonder uitval](../routes.md) informatiever. In twee oudere tienjaarsreeksen gingen de aantallen 90+ bij de speelbare clubs van 38 naar 44 en van 38 naar 42. Dat is geen voorspelling voor de huidige versie.

## Welke historische gegevens nog meespeelden bij interlands

De bron van het verschil was de openbare vergelijking aan het begin van de wedstrijd. De oude carrière gaf bij interlands geen waarden door. Daardoor gebruikte `core/match.js` de standaardcijfers van een losse wedstrijd. Die kwamen uit het historische landenprofiel `a5`. De trainer verwerkte het verschil bij de aftrap in de bereidheid om druk te zetten.

De [interlandproef](../../../../tests/interlandstart49.test.mjs) vergelijkt alle 34 interlandaffiches van dag 40 met de beschikbare spelers **op dag 0** bij een carrière met MVV. De opgeroepenen en basiskeuze zijn gelijk gehouden. De voorbereiding is uitgevoerd zonder tussenliggende weken of gespeelde uitslagen.

| Waarde in de voorbereiding | Andere aftrapcoördinaten t.o.v. historisch | Andere formatienaam |
|---|---:|---:|
| Exacte kwaliteit van de beste vijf, uitsluitend als diagnose | 34 | 6 |
| Gedeelde openbare inschatting van de vijf hoogst ingeschatte opgeroepenen | 34 | 7 |

Bij Jamaica tegen Panama was de oude vergelijking 68 tegen 74. De openbare inschatting is 72,8 tegen 64,4. Panama ging van ‘Counter · compact’ naar ‘Laag blok · compact’. De exacte waarden 75,4 en 64,8 zijn geen benodigde invoer voor die keuze. In negen van de 34 paren wisselde de kant met het hoogste openbare cijfer. In een tegenproef gaven we alleen de nieuwe cijfers aan de voorbereide ploegen in de oude versie. Dat leverde precies dezelfde plannen en aftrappen op als in de nieuwe versie.

De nieuwe meting verschilde bij 62 van de 68 selecties van de exacte kwaliteit en bij 47 van de eerste vijf opgeroepenen. De volgorde binnen de oproep, de menselijke werkgever en diens privérapporten veranderden het openbare cijfer niet. In een extra kopie met tien wedstrijden aan openbare minuten per speler veranderden 50 cijfers. De voorbereiding gebruikt ook daar de waarde vóór het verkleinen van het wedstrijddossier. Bij minder dan vijf spelers ontbreekt de waarde. Twee uiterste omkeringen van de historische cijfers per affiche lieten de nieuwe plannen, opgestelde spelers en aftrappen gelijk. De oefening laat zien waar de invloed zat. Er is geen uitspraak over gewonnen wedstrijden.

## Hoe de bron is gecontroleerd

[De vindplaatsen](vindplaatsen.csv) komen uit 102 JavaScript-bestanden in `core`, `shared` en `world`. Voor specifieke voorbeeldcodes en verwijzingen zijn ook de 106 bestanden uit `data` en `ui` doorzocht. De zoekopdracht werkt op brontekst inclusief commentaar. Het is geen bewijs tegen indirect opgebouwde waarden. Per zoekterm is een regel eenmaal opgenomen.

* Geen van de 272 letterlijke clubnamen als afzonderlijke tekenreeks in de kern. Vier regels met vaste clubcodes wijzen naar de standaardclub, voorbeelden voor gebouwen en opleidingen en de startcapaciteit van drie stadions. De gegevensbestanden bevatten daarnaast doelbewust de clubs, onderlinge historie en begintabellen.
* De zes gezochte oude verhoudingen, waaronder 248/272, 127/135 en 2.643/3.473, kwamen niet als delingen voor. De 29 regels met 82 of 0,82 gaan bijvoorbeeld over afname van persoonlijke effecten, onderhoud, coachgedrag of spel op het veld. Geen ervan schrijft een aandeel groei van buiten voor. De 122 regels met de onderzochte gehele meetwaarden 55, 70, 80, 85, 90, 93 en 95 bevatten onder meer speelminuten, kalender, fitheid en beoordelingen. De oorspronkelijke 272 bepaalt wel de eerste nieuwe clubcode en de opslagcontrole.
* De zes verwijzingen naar onderzoekspaden waren commentaar. Startwaarde 23901 stond bij de uitleg van de bediening. Nationaliteiten uit `data/nations.js` en eerdere rivaliteiten zijn apart nagegaan. Hun effecten staan in de tabel.

## Herhalen

In de projectmap met de tests in `tests/` en het zoekprogramma in `tools/` volstaan de volgende opdrachten. Gebruik voor de broncontrole de bijbehorende map `src`. Geef als optioneel argument een andere bronmap mee.

```sh
python3 -B tools/grenscontrole49.py > vindplaatsen.csv
node --test --test-concurrency=1 tests/clubgrenzen49.test.mjs tests/marktgroepen49.test.mjs tests/interlandstart49.test.mjs
```

Stel `SSL_SITE` in voor een andere uitgepakte spelversie. Met daarnaast `SSL_LAND_BEFORE` op de ongewijzigde oudere site komt de vierde, historische interlandproef erbij. De [vastgelegde uitvoer](controle.txt) betreft 11 geslaagde controles met rekenkern `883c5570`, inclusief vergelijking met `6d958e6f`. Dit zijn tussenversies. In de drie proeven zijn geen uitkomsten afgedwongen door de spelcode te veranderen. De tijdelijke meetmodule maakt één financiële functie leesbaar en registreert drie plaatsen in de zoekronde.

## Nieuwe controle bij 6a32d8df

De [nieuwe vindplaatsen](vindplaatsen341.csv) bestrijken 103 kernbestanden en 106 aanvullende bestanden. Ook nu leverden de 272 letterlijke namen en de zes onderzochte verhoudingen in de spelkern geen treffer op. Van de vier vaste clubcodes staat er één bij de standaardkeuze voor een nieuwe carrière en zijn de overige drie starttabellen voor voorzieningen, opleidingen en stadions. De voorbeeldwaarde 23901 staat in de uitleg bij het oefenen. De verwijzingen naar onderzoek staan in commentaar. Een zoekopdracht kan indirecte invloeden missen. De [controle van de samenloop](samenloop340.md) beschrijft onder meer de herstelde wisselwerking tussen een oefendag, een huurbelofte en de voorgestelde rol.
