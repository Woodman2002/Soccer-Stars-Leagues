# Krediet, betaling en financieel toezicht

## Wat een speler kan nagaan

| Vraag | Plaats in het spel |
|---|---|
| Wat moet ik als eerste betalen? | Financiën → Toezicht toont datum en bedrag. Bij gelijktijdige verplichtingen staat er een totaal. Open ‘Wat moet wanneer betaald zijn?’ voor lonen, openstaande termijnen en de namen van de tegenpartijen. |
| Welke ontvangsten kan ik vóór de loonronde gebruiken? | Op dezelfde plek staan de tijdig gedekte vorderingen, het niet gedekte deel en de termijnen die later komen. De begroting zonder nog te innen transfertermijnen en de toets van de bank geven antwoord op verschillende vragen. |
| Welke beslissing geldt vandaag? | Wereld → Toezicht toont de beslisdatum en een opvolgend besluit of opheffing. Ook bij filtering blijven de datum van opheffing en het onderscheid met een sportieve sanctie zichtbaar. Bij een formele zitting staat de datum erbij. |
| Wie kan lenen? | De houder van de zeggenschap kan de club binden. De trainer ziet het rapport. De lening wordt in hele euro’s ingevoerd, in stappen van € 1.000. Bedrag, eerste termijn, rente, aflossingen en resterende hoofdsom zijn vóór het tekenen controleerbaar. |

De bank berekent de offerte opnieuw bij bevestiging. Een gewijzigde invoer, andere club, nieuwe speldag of gewijzigd aanbod vereist een nieuwe beoordeling. Annulering en een ongeldige invoer laten kas en schuld ongemoeid. De jaarrekening bewaart de werkelijke kosten. Het register gebruikt bestaande besluiten. Er wordt geen extra kopie van een carrière bijgehouden.

## Eén termijn op drie verschillende data

De proef in `tests/krediet27.test.mjs` vertrekt bij FC Twente in wereld 23901. Na de eerste zes loonweken heeft de club op dag 21 een bankstand van −€ 200.000. Een andere club kan een overeengekomen € 1.000.000 betalen. De eerstvolgende loonronde is op dag 23. De proef isoleert de boekingen, salarissen en het toezicht, zonder wedstrijdinkomsten in die periode. Er verandert tussen de eerste drie kopieën alleen iets aan de vervaldag.

| Ontvangst | Besluit en loon | Uitkomst |
|---|---|---|
| Dag 22 | De bank rekent de vordering mee. De jaarbegroting geeft nog aanleiding tot een waarschuwing op dag 21. Het geld komt op dag 22 binnen en de waarschuwing vervalt. | € 800.000 op de bank. Op dag 23 is € 2.788 aan trainersloon bijgeschreven. Eén dag roodstand kost afgerond € 47. |
| Dag 24 | De ontvangst is te laat voor die loonronde. Het bestuur sluit op dag 21 een uitvoerbare lening van € 201.000. | Op dag 23 hetzelfde trainersloon. Op dag 24 staat er € 1.000.582 tegenover € 201.000 schuld. De lening brengt rente en aflossing mee. |
| Dag 31 | Dezelfde lening overbrugt de eerste loonronde. Later resteert op dag 30 € 253 achterstallig trainersloon. | De werkelijke ontvangst op dag 31 voldoet de achterstand. De lening blijft lopen. De bankstand is € 999.747. |
| Dag 24, gebruiker met zeggenschap | Het bestuur tekent geen lening namens de gebruiker. De club staat op dag 23 € 150.776 rood en is € 49.642 loon verschuldigd. | Op dag 24 is de achterstand voldaan. De kas bedraagt € 799.582, de opgebouwde roodstandsrente € 128. De waarschuwing is opgeheven. |

Alle varianten controleren per dag de werkelijk uitstaande euro’s, 4% rente op roodstand en 5,5% op opgenomen krediet, naar het aantal dagen in dat seizoen. De eerste aflossing en de verschuldigde rente worden los gecontroleerd. De variant met zeggenschap gebruikt een gespecificeerd privébeginsaldo voor de aankoop van 51%. De club ontvangt geen geld uit die aandelentransactie.

De jaarlijkse draagkracht doet ertoe. Bij een structureel sluitende variant van dezelfde betalingsvraag geeft de gedekte minstand geen straf. Een ander voorbeeld met een **positief** saldo van € 500.000 en een termijn van € 10.000.000 op dag 22 laat juist een tekort zien. Ook een ongedekte euro loon houdt de vrijgave tegen. Zie `krediet44`, `bankdekking44` en `opheffing27`.

## Vergelijking van lening en mediarechten

Bij La Louvière toont de offline ZIP een geboden € 10.408 voor 3% van de toepasselijke rechten. Een lening in dezelfde orde is € 11.000 met in dit geval € 1.364 totale rente. De eerste vervaldag en alle volgende termijnen zijn gecontroleerd. Een lening verbruikt het gereserveerde mediabod niet. Bij een andere kasbehoefte van € 12.757 met een piek van € 21.262 bleef het mogelijk een eigen aanvraag van € 22.000 te doen.

De geteste versie maakte het aanbod vanaf dag 2 beschikbaar, met dag 10 als laatste reactiedag. Het aanbod zelf levert de einddatum. De proeven volgen een ondertekening door de eigenaar en het bestuur, weigering, verval en herladen. Na promotie kan de afdracht toenemen, na degradatie ontvangt de belegger minder. Bij uitval loopt de aanspraak alleen over de reeds verdiende rechten. De opvolger begint zonder die oude afdracht. Kas en gereserveerde bedragen bij beide partijen zijn afzonderlijk gecontroleerd in `media44` en `mediakans44`.

## Herstel en beperkingen

Een financieel risico, een ontoereikend budget van de eigenaar, een opeisbare rekening en een formeel verbod worden apart getoetst. De tests bestrijken verlenging zonder betaling bij roodstand, een huur die nog net kan en een kleine loonvraag die door de overige voorwaarden toch te duur is. De procedures voor huur, transfer en verlenging toetsen de volledige verplichting opnieuw wanneer de voorwaarden veranderen.

Het bestuur kan wachten op aantoonbaar beschikbare ontvangsten, krediet opnemen, afspraken over lasten maken, goedkoper verlengen, jeugd of een huurspeler overwegen, verkoop onderzoeken, een bouwproject tijdig opzeggen of voorzieningen afstoten. Gevraagde bedragen worden pas kasgeld bij afrekening. Bij de keuze tussen meerdere voorzieningen tellen gezamenlijke opbrengst, verlies van dienstverlening, huurlasten en benodigde dekking mee. Een bestuur kan buiten de bouwvergadering ingrijpen bij aanhoudende wanbetaling. Een daadwerkelijk aanwezige eigenaar houdt het besluit, tenzij deze het bestuur voor de afsluiting machtigt. De proeven controleren ook uitstel zonder ingreep, weigeringen, uitgesloten verkoop, een tweede verkoop en de gevolgen van een mislukte aanpak.

Drie lezers van oude maatregelen waren fout. Na een formele vrijgave bleef een bankofferte geblokkeerd, een dividend uitgesloten en een speler de oude sanctie meewegen. In een gecontroleerd geval bleef daardoor € 896.000 kredietruimte en € 200.000 uitkeerbare winst onbereikbaar. Na herstel lezen alle drie de actuele maatregel. De twee strafpunten en het jaarlijkse risicodossier blijven staan. Dezelfde zaak is vóór en na betaling via een echte reservekopie geladen. Een oudere carrière zonder toezichtveld bewaart het actuele jaarverbod totdat de bond oordeelt.

De sanctieproeven omvatten waarschuwing, plan, toezicht, loon- en uitgavenbeperking, verbod, puntenaftrek, beperking van promotie en Europees voetbal en verplichte degradatie. Een eerder opgelegde licentieboete van € 145 blijft in de jaarrekening eenmaal als last zichtbaar. Het reglement kent geen aparte nieuwe geldboete voor een tekort op zichzelf. Drie feitelijke verliesjaren met reserves leiden evenmin automatisch tot een boete. Duur, opeisbaarheid, eerdere maatregelen en het haalbare herstel zijn van belang.

De offline schermproef `tests/register27.py` opent de gepubliceerde uitspraak en het bijbehorende clubrapport. De stap van dag 21 naar 22 verwerkt het echte geld. In het opnieuw uitgevoerde bestand stonden exact de waarschuwing en de opheffing. De aparte proef `licenties46.py` controleert een formele zitting op dag 105 en een daarvan onderscheiden streefdatum op dag 112. De lijst van besluiten is ook gecontroleerd bij twee uitspraken op dezelfde dag en bij een oude augustuskalender.

## Inschrijving en een seizoen zonder duels

De [historische reconstructie](archief/financiele-voorgeschiedenis-2.44.md) kent negen weigeringen van een hoger niveau. Van de acht met meetbaar vervolg hadden alle acht een openingsverbod en op dag 17 minder dan vijf fitte spelers. Zeven eindigden in een uitspraak en Bordeaux kreeg eerst een tweede weigering. Spezia eindigde met een open situatie. Het historische vervolg is niet bekend.

In de nieuwe afzonderlijke proeven met Bordeaux en Spezia blijft het verbod van kracht. Vijf beschikbare spelers laten wedstrijden toe. Een blessure die nummer vijf op de sluitingsdag onbeschikbaar maakt kost de inschrijving. Herstel een dag later boekt geen kalender terug. Bij de volgende controle geeft dezelfde kern met vijf beschikbare spelers weer toegang. Met opnieuw vier blijft de club buiten de kalender. Dit is een vergelijking van toelatingsbesluiten zonder een nagebootst seizoen aan inkomsten of nieuwe spelers.

In `tests/vijfde27.test.mjs` hadden beide clubs in afzonderlijke kopieën nog maar vier contracten, € 1.000 roodstand, € 1.000 loonachterstand, een verbod en een geweigerde hogere licentie. Precies dezelfde opeisbare € 10.000 kwam binnen op dag 17 of een dag later. Bij tijdige afrekening ging het verbod na betaling van het loon van tafel. De weigering van een hoger niveau bleef staan. De goedkoopste bereidwillige vrije speler werd gekozen op basis van een heel jaar loon en de tekensom, zonder de uitkomst van het bod te kennen.

| Club in de nieuwe proef | Met de op dag 17 beschikbare informatie | Betaling op dag 18 |
|---|---|---|
| Bordeaux | Rami Zerrouki tekende die dag voor € 35 per week zonder tekensom. Vijf spelers en een kalender. | Hetzelfde bod stuitte op het verbod. De € 8.000 resterende kas en de vrijgave kwamen na de inschrijving. |
| Spezia | Dezelfde speler tekende in een afzonderlijke wereld. Er stonden na de betaling vijf spelers onder contract en wedstrijden op de kalender. | Vier spelers bij de controle. Na opheffing lag de volgende mogelijkheid in het volgende seizoen. |

De clubs hebben in deze proef elk een eigen versie van dezelfde markt. De uitkomst doet geen uitspraak over de ontbrekende historische elfde jaargang van Spezia.

De [vier gemeten seizoenen](meting-3.0/duur/wachtclubs.csv) tonen ook het omgekeerde. Greuther Fürth werd viermaal ingeschreven zonder te promoveren. De club speelde per seizoen twee wachtkamerduels en daarnaast bekervoetbal. De vier eindsaldi waren € 367.892, € 69.393, −€ 8.622 en € 16.089. Het aantal geregistreerde contracten kromp van negen naar zeven bij de inschrijfcontrole.

Een afzonderlijke proef met Knokke vergelijkt vier bestaande contracten zonder kalender. Over 52 loonweken resteert € 13.677 aan zelfstandige opbrengsten uit het terrein. Rechten, sponsor, kaartverkoop en loonsteun zijn nul. Het spelersloon is € 70.772, het onderhoud € 4.000. Bij € 100.000 reserve resteert € 23.905 en is alles betaald. Zonder beginreserve wordt € 11.139 aan spelers betaald, resteert in totaal € 66.095 loonachterstand en staat de club na de vaste lasten € 10.000 rood. Deze proef sluit nieuwe aankopen en noodverkoop uit om de kosten van dezelfde kern te isoleren.

Voor het oude Knokke-geval is ook `tools/restart-probe.mjs` opnieuw uitgevoerd. Bij −€ 12.370 bankstand en € 3.000 schuld vertegenwoordigen vijf doorlopende rechten in de geïsoleerde proef € 91.000. De oorspronkelijke spelersontwikkeling was anders. Met de rechten volgt toezicht, zonder de rechten volgt faillissement. Een toegelaten concurrent houdt Knokke met dezelfde rechten in de wachtkamer. Het eventuele overgangsgeld van € 8.000 telt pas na toelating. De proef met verscherpt toezicht laat een gedekte verlenging tegen gelijk loon toe, maar geen extra euro per week, extra lening, nieuwe huur met loonkosten of project. Een speler verkopen kan de laatste complete bezetting verbreken. De rechten zijn geen gegarandeerde opbrengst.

## Dossier buiten de spelopslag · Boavista

Bronnen zijn de [vier jaarrekeningen, dagmetingen en uitspraak](meting-3.0/boavista-27.json) van wereld 23901, werkversie `d082b05b`. De uitkomsten zijn versiegebonden. De [oude AE-casus](meting-3.0/AE.md) viel al vóór het eerste duel uit. In deze meting speelde de club in S3 wél. Hier begon de betalingsnood met de verhouding tussen de vaste lasten en het structurele inkomen.

| Moment | Kas | Beslissing of toen bekende verplichting |
|---|---:|---|
| S1 dag 0 | −€ 43.985 | Acht spelers. Het begrote einde was −€ 103.851 en de onderhoudslast was € 95.224. |
| S1 dag 17 | −€ 34.164 | € 1.533 loonachterstand, uitgavenbeperking. De club bezat nog een stadion voor 28.500 toeschouwers. |
| S1 dag 22 vóór de markt | € 1.151.133 | De club had haar grote stadion afgestoten. De jaarrekening bevat € 1.296.000 verkoop van voorzieningen en € 109.644 voor afkoop van de dienstverlening. Jaarlijkse huur voor het kleinere onderkomen bleef verschuldigd. |
| S1 dag 22 en 24 | € 480.133 na de eerste aankoop | Levi Blom kostte € 670.000 en € 1.000 bij ondertekening. Daarna kostte Elseid Muçi € 124.000, waarvan € 62.000 pas op dag 1 van S2. Acht contracten vóór deze twee aankopen. |
| S1 einde | € 311.010 | € 354.995 verbetering, met de eenmalige opbrengst van de grond en gebouwen. |
| S2 einde | € 13.247 | € 297.763 achteruit. De tweede termijn, € 110.107 spelersloon en € 77.118 onderhoud drukten op de kas. Twee wachtkamerduels, geen promotie. |
| S3 dag 17 | € 12.509 | Vijf contracten. Geraamd einde −€ 45.142. Eén recht liep na dit seizoen door. Geen loonachterstand of verbod. |
| S3 dag 172 vóór afrekening | € 37.579 | De vaste eindlasten moesten nog van de rekening. |
| S3 dag 172 na afrekening en eerste verkopen | −€ 36.971 | De jaarcontrole vond geen openstaand loon, krediet of direct inbare vordering. De resterende gebouwen waren € 9.000 waard en één doorlopend contract naar schatting € 17.000. |
| S4 opening en einde | € 9.000 → € 19.981 | De nieuwe start berustte op € 9.000 krediet. In S4 werd € 3.000 afgelost. De club kreeg een kalender en promoveerde. |

### Aansluiting van de beslissing

De vaste jaarlijkse huur van € 70.895 zat in de € 76.905 onderhoud. De begroting was al zuinig. De actuele herbeoordeling van het externe herstelpunt op dag 17 biedt geen nieuwe afkoop, goedkopere onderhoudsstand of bankkrediet. De netto-opbrengst uit één verhandelbaar contract was toen op € 16.000 geschat. Alle andere rechten liepen bij de jaarcontrole af. Het verkopen van één van vijf spelers vereiste bovendien een vervanger voor de inschrijving. Geen verkoop of promotiepremie was gegarandeerd.

Op dag 172 sluit € 37.579 − € 2.645 exploitatie − € 76.905 onderhoud − € 1.000 staf + € 6.000 eerste opbrengst aan op −€ 36.971. De resterende € 26.000 aan mogelijke dekking was te weinig, zelfs als de speler voor de schatting verkocht kon worden. Bij de afwikkeling kwam € 9.000 uit voorzieningen beschikbaar, samen € 15.000 in het jaarboek. In de boedel bleef € 27.971 ongedekt. Het spelersrecht bracht geen geld meer op. De afboeking en het nieuwe krediet zijn twee afzonderlijke posten. De jaarkas sluit precies op € 9.000. De oude boedel, spelersvrijgave, besluitgegevens en opvolger blijven in het spel terug te vinden.

### Herhaling vóór de eerste grote uitgave

De originele spelmotor is op S1 dag 22 vanaf de ochtend vóór het bod nog eens één dag vooruitgezet. Dezelfde club kocht dezelfde speler. Het gezamenlijke weekloon ging van € 364 naar € 954. De eindejaarsraming verschoof van € 1.103.454 naar € 405.707. Het besluit was op dat moment betaalbaar. De club werd kwetsbaar voor meerdere seizoenen met hoge uitgaven en gemiste promotie.

Voor een keuze die de gebruiker zelf kan maken is in twee extra kopieën van precies die ochtend de zeggenschap gekocht. Het afgebakende testbeginsaldo van € 1.244.000 ging geheel naar de verkoper van 51%. De clubkas bleef onaangeroerd. Dezelfde eigenaar kon nu afzien van het bod of € 670.000 bieden. Bij acceptatie van het bod bedroeg de tekensom € 1.000. De speler vroeg € 643 per week, iets meer dan bij het autonome bestuur. Met de aankoop bleven € 480.133, negen spelers en een raming van € 403.305 over. Bij afzien van het bod bleven € 1.151.133, acht spelers en een raming van € 1.103.454 over. De twee keuzes en de herbeoordeling van S3 dag 17 zijn ook met motor `75e04fb6` uitgevoerd. Alle bedragen sloten op beide versies aan. Het verschil op het beslismoment is controleerbaar. Dit voorspelt niet hoe de club over de volgende seizoenen zou hebben gepresteerd.

### Herhalen

- Bouw de Pages-ZIP met `python3 tools/build.py --release`.
- In de gerichte hercontrole slaagden 257 tests uit 34 bestanden. De twee aanvullende marktroutes in `tests/vijfde27.test.mjs` slaagden bij € 10.000 en in een aparte controle bij € 1.000.000. De andere nieuwe zelfstandige proeven staan in `tests/krediet27.test.mjs`, `tests/inschrijving27.test.mjs`, `tests/opheffing27.test.mjs` en `tests/register27.test.mjs`. Gebruik `node --test --test-concurrency=1` met die bestanden.
- De offline schermproeven staan in `tests/register27.py`, `tests/krediet44.py`, `tests/media44.py`, `tests/licenties46.py` en `tests/toezicht44.py`.
- De [externe reconstructie](../tools/krediet27.mjs) leest uitsluitend de oorspronkelijke lokale meetmap met de vier jaarboeken, wachtkamerwaarnemingen en herstelpunten. Voer `node tools/krediet27.mjs PAD_NAAR_MEETMAP` uit bij beschikbaarheid van die vertrouwde oorspronkelijke bestanden. Voor de autonome herhaling is tevens de oorspronkelijke gebouwde site nodig via `SSL_SITE`. Het script controleert de versie van de meting. In de actuele versie rekent het de beide keuzes en de latere mogelijkheden opnieuw door. De ruwe V8-kopieën horen niet in de spelopslag of de Pages-ZIP.
