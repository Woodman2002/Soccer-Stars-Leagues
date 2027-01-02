# Onderzoek 3.0

[Voortgang](voortgang.md) en [volledige opdracht](werkopdracht.md). Na hervatting eerst de kopie vergelijken met Git, de controles per ID nalopen en gewijzigde uitkomsten opnieuw toetsen. Werk de telling bij met `python3 tools/voortgang.py`. Een opdracht krijgt alleen een vinkje met onderbouwing.

## Basis

Woodman2002/Soccer-Stars-Leagues op tak work. Tijdens de eerste controle was de werkmap schoon. De installatie via tools/install.sh, een herhaalde fetch en controle van de takken en tags wezen naar 2.47, f4699b8b0017e4269fb5284478de2e523e8306a8. De 536 bestanden waren gelijk aan de herbouw. De SHA-256 van het oorspronkelijke ZIP-bestand is c913695b06acad60ca40b1d3657cadbf774088eafe429f907a61742906a61cfa. Dit is alleen de eerdere nulmeting. Het huidige GitHub-proces kan bij een wijziging op main publiceren. Er is geen externe publicatie, push of wijziging van toegangsrechten uitgevoerd.

Kaatsvoetbal is als aparte privé-referentie aangeleverd. De ZIP heeft SHA-256 541471efd18dde76ead26cb294c5fff14dcce82d18e23d0f068b366148f20fb4. In version.js staat Voorproef 17.0, build 1. De originele aanleveringen blijven ongewijzigd.

## Beginmeting op 2.47

Linux, Node 24.22.3 en Chromium 156.0.8078.79 met tijdelijke browserprofielen. De controledatum in de werkruimte is 29 december 2026. De eerste carrière gebruikt startwaarde 23901, 272 clubs, een vrije trainer, de exacte wedstrijdmotor en twee rondeworkers. De parameter 20 levert 240 seconden per reguliere wedstrijd. In tools/niveau.mjs zijn de invoer, ploegen en acties herhaalbaar. De linkerkant volgt vaste schotintenties. Deze proef meet techniek en geen menselijke vaardigheid. De tweede ploeg gebruikt de spel-AI. Real Madrid tegen MVV eindigde in 0–5, MVV tegen Real in 0–11, Roda tegen TOP Oss in 0–6 en Roda tegen Ajax in 0–10. De vaste schotkeuze is een zwakke tegenstander en geen maat voor de winkans.

Met tests/save_benchmark.py was op dag 0 de opslaginhoud 2.833.442 bytes en de export 382.195 bytes. Dag 42 had 399 wedstrijden, 12.846.566 bytes in opslag en een export van 3.997.305 bytes. De opslaginhoud schat de spelgegevens, niet alle overhead van IndexedDB. Het testarchief van 2.46.1 komt uit 912b1e1. Er was geen persoonlijke carrière aangeleverd.

## Actuele basis 2.48

Bij hercontrole kwam b4d956afcf1b800042e0b48221356738945f4e1b op main beschikbaar. Werk is via een fast-forward bijgewerkt. Ook in een schone afzonderlijke werkmap is de installatie herhaald. De 536 bestanden zijn gelijk aan de distributie met SHA-256 e9fcf68304bfeded207a97adbd822e9fe3ca0fa96ac6fa0d766d10559562cca1. Zowel de keuzelijst van de computer als de uitvoering, xG, werving en interface verschillen. De oudere nulmeting is uitsluitend vergelijkingsmateriaal. Waar de spelmotor meetelt, geldt vanaf hier de nieuwe basis. De nieuwe werkversie heet 3.0.

## 00-06, 00-12 en 40-16 · Nulmeting en vooraf vastgelegde lange proef

Op 2.48 speelde een onafhankelijke vrije trainer met startwaarde 23901, zonder eigen club of bondsploeg. De schone motor met twee wedstrijdworkers bereikte de start van seizoen twee na 2.252 duels. Zowel de sluiting als de opening waren geldig. Alle 272 kasboeken sloten, zonder onverklaard transferverschil. De vier aparte proeven met vaste schotintenties gebruiken in 2.48 computerShot inclusief uitvoeringsfout. Een eerste verkennende meting met alleen chooseShot is uitgesloten. De herhaalbare reguliere speeltijd is 240 seconden. De scores in de volgorde van tools/niveau.mjs waren 1–9, 0–12, 1–5, 0–8. Er is geen menselijke speelsterkte gemeten.

Vraag vóór de lange proef op de werkbouw van 3.0. Welke clubs halen dag 17, welke kunnen de ingeschreven duels ook spelen, en wanneer ontstaan achterstand en uitval? Hoe verschillen de seizoenen van vergelijkbare vierdeklassers? Start met een nieuwe wereld op 23901 en een vrije trainer, zonder overname en zonder acties. Gebruik de volledige wedstrijdmotor met 2 × 120 seconden, maximaal drie wedstrijdworkers. Reken op circa twee tot vier uur voor tien seizoenen, afhankelijk van de drukte op de machine. De werkelijke voortgang bepaalt de verslaglegging. Meet de kalender tweewekelijks, in het bijzonder dagen 16–18, 22–23, 26–27 en 164. Controleer per jaar de werkgevers, kalender, eindstand, sluiting en heropening, kasboeken en transferstromen. Stop bij een ongeldige wereld, afwijkende klok, onverklaard kasverschil of aangetoonde ernstige fout. Bewaar de laatste geldige stand en herhaal geraakte metingen na herstel. Uitkomsten zelf zijn geen stopcriterium.

## 22-02 · Volgorde van de kalender

In 2.48 leverde de combinatie van wisselen per ronde én per positie in de draaiende paren voor één deelnemer TUUUUUUUTTTTTT op. In een poule met drie teams kreeg één club twee thuisduels. De vaste positie wisselt nu per ronde, de andere per positie. Bij een oneven aantal is de vrije plaats vast. De terugronde verschuift één beurt. Een bestaande kalender wordt niet opnieuw opgebouwd bij laden. In tests/thuis-uit46.test.mjs zijn groepen van 2 t/m 128 gecontroleerd, plus alle 32 divisies van 23901, 4711 en 90210. Per wereld 1.792 unieke competitieduels, per divisie 56, per club 7 thuis en 7 uit. In deze volledige divisies kwam geen reeks van drie thuis- of uitwedstrijden voor. Een latere verplaatsing kan uiteraard een andere volgorde opleveren.

## 00-03, 00-15, H-001–003 · Herkomst en grenzen

De controle omvat de permanente instructies, de lokale startinstructies, README, architectuur, spelregels, overdracht, verslagen van 2.47 en 2.48 en de oude onderzoeksmap. De kaart is bijgewerkt aan de hand van de bundelvolgorde. Er zijn 115, 51 en 16 modules in respectievelijk browser, wereld en ronde. Het betreft 119 unieke modulebestanden. Zie [testkaart](architectuur.md).

De twee commits met 2.42AE in de omschrijving dragen intern de versie 2.42. De ZIP op 4beba8d heeft SHA-256 96f92f41df3b7ed6bb57cf820ff7b1b2952aa7fcaa5abeb7bc4864d4120e9b16. De volgende op 1d09094 heeft 7e4e12b85a9fc9a40f0559647933184443a35d21d01a677c330aeaeced1382ea. De bronwijziging daartussen betreft de bedragen in de interface. De [historische vergelijking](archief/behoud-2.43.md) gebruikt de latere commit e653bd94fbc897fd7470ec72a15bf99ad95e792a. Die bevat ook de doorstartgroep, controles op buitenlandse voorwaarden en de behandeling van een concurrerend aanbod. De bijbehorende ZIP heeft SHA-256 d5f2082905c33ccf249326dd4e197727fff1ffe8ce60e7c914a823c4890830cc. Ik heb dit archief op integriteit gecontroleerd, de oorspronkelijke bundelvolgorde gebruikt en de opening c0 op 23901 opnieuw uitgevoerd. De proef gebruikt tools/ae-opening43.mjs en tools/referentie43.py. De [tabel](meting-3.0/AE.md) scheidt de zeventien eerste uitspraken van twee herhalingen.

De bestaande overdracht in docs/overdracht.md betreft de omzetting van testbouw 32.1. De andere bewaarde bronnen zijn verslagen, code en afgebakende proefstanden. De losse beginstanden van tests/beginstand.mjs komen uit 2.46.1. De oude kalender- en opslagproeven gebruiken die versie en 2.47. De actuele vergelijking gebruikt 2.48. Inmiddels zijn het onderzoek van 2.41 en de oorspronkelijke overdracht van 2.42AE beschikbaar. De oorspronkelijke tussenstanden bij de negentien uitspraken, de beslislogboeken en de losse patch ontbreken. De [broncontrole en oude export](meting-3.0/jeugdreizen/herkomst.md) en de [betaalde jeugdrapporten](meting-3.0/jeugdreizen/README.md) laten zien wat er afzonderlijk en gezamenlijk gebeurt. De nieuwe wereld met dezelfde startwaarde is een eigen proef. Kaatsvoetbal 17.0 b1 is afzonderlijk opgestart in Chromium, vanaf een ander tijdelijk lokaal adres. Een menselijke beoordeling van geluid en speelgevoel op echte telefoons staat los van deze metingen.

## H-016, H-018, H-019 en H-021 · Gevolgen na de uitspraak

Ik heb de test ‘kan na doorstart scouten’ van tests/restart43.test.mjs op de oude e653bd9-bouw uitgevoerd. Feyenoord en Arsenal betaalden een scout, maar kregen kennis 0 en geen van de zeven aflopende contracten werd beoordeeld. Bij alleen het opheffen van de verouderde blokkade kregen beide clubs kennis 52 en zeven beoordelingen. Op 3.0 leverden beide routes bij beide clubs 52 en zeven op. Afzeggen, de reis opnieuw verwerken en herimport veroorzaken geen dubbele afschrijving. Een huidige blokkade bleef na import bestaan, samen met €873 loonachterstand, terwijl het oude faillissement in de geschiedenis bleef staan. Aankoop, huur en betaald onderzoek werden op de nieuwe beperking afgewezen. Bij een tweede echte uitspraak kregen beide boedels hun eigen jaar, de oude selectie keerde niet terug en twee extra verwerkingen veranderden de kas of de nieuwe zeven niet. Vroege gesprekken, een getekende afspraak en de laatste herbeoordeling zijn apart gecontroleerd.

Het aparte tools/restart-probe.mjs is uitgevoerd met en zonder --scouting44 op dezelfde drie clubs en 52 betaalweken. Dit is een gerichte doorstart op basis van de openingswereld, met het seizoensnummer voor de uitspraak op negen, zonder reguliere marktkeuzes. De 156 wekelijkse waarnemingen per variant staan [zonder scouting](meting-3.0/doorstart.csv) en [met scouting](meting-3.0/doorstart-scout.csv) apart. Tubize eindigde op −€3.344 of −€3.786, Deinze op €1.018 of €599, Knokke op €6.172 of €5.730. De kosten van de scouting waren €442, €419 en €442. Alle drie ontvingen kennis 52. De ramingen vlak voor afrekening sloten in beide varianten op de euro aan. In de tweede, afzonderlijke proef met dezelfde hoorzitting leverden vijf contractrechten zekerheid op en nul rechten geen zekerheid. De verkoopwaarde is niet in kas geboekt.

## 11-21 en 27-25 · Afweging bij een dunne selectie

Een gerichte proef met vijf spelers op dag 22, negatieve kas, achterstallig loon en vijftien resterende competitieduels reproduceerde in 2.48 dat €11.000 voldoende kon zijn voor een vrijwillig vertrek. Het is een tegenproef op de beschreven oorzaak. De originele S8-stand van FC Eindhoven en de S6-stand van Chaves ontbreken. De computer beoordeelt nu per bekende datum of juist deze speler het verschil maakt. Een schorsing, terugkerende huurling of al getekende afspraak telt op zijn eigen datum. Het bestuur weegt de direct beschikbare opbrengst na doorverkoop en gespreide betaling, de schulden, tijd en vergunning mee. Het kent geen toekomstige uitslagen. De gekozen bedragen, clubnamen en aantallen komen niet in de spelregels voor. De proef controleert ook dat een afkoopsom, een betaalbaar alternatief of een menselijke keuze mogelijk blijft.

Na de eerste controle van de wachtclubs bleek een deel van de door de bond ingehouden rechten ongebruikt. Een nieuwe afspraak kan na inschrijving basisonderhoud dekken. Alleen daadwerkelijk te leveren diensten op de eigen tribune tellen. De bovengrens volgt uit zuinig onderhoud, draagvlak, het korte programma en de rechten die na exploitatie overblijven. Geen contante storting, salarisaanvulling of dekking voor huur en verbouwing. Bestaande bevestigde afspraken blijven intact. Bij verhuizing stopt de dekking naar rato. Op dag 18 van de nieuwe eerste zomer varieerde de geraamde vermindering van €0 tot €19.804. De 49 gerichte verkoop-, bezettings- en stadiontests en de deels overlappende 63 proeven voor inschrijving, herstel, vergunningen, huur, uitvoering en kalender zijn afzonderlijk uitgevoerd. Ze tellen niet als 112 unieke tests.

## 25 · Dezelfde clubs in twee spellen

Zie [de vergelijking op dag nul](meting-3.0/clubgeld.md) met beide bestanden van 34 Nederlandse clubs. De eerste proef van de vereenvoudigde geldkaart op 320 en 390 pixels maakte zichtbaar dat kleine en grote negatieve bedragen anders werden geschreven. De bedragen gebruiken nu hetzelfde minteken vóór het euroteken. Bij ontbrekende bedragen staat een streep. De uitleg met en zonder resterende thuisduels staat los van de kas en het financiële toezicht.

## 37 · Speelvormen en kalender

Zie [spelvormen en bewijs](vriendenbeker-3.0.md). De oude kalender kon zeven thuiswedstrijden op rij plannen. Na spreiding had PSV bij 42.500 supporters gemiddeld 33.373 bezoekers tegen 33.251 in de bewaarde oude reeks. Een proef die dezelfde stadiongrootte afdwong ongeacht die bezoekersaantallen was daardoor niet meer bruikbaar als enige proef. Met de oorspronkelijke zeven combinaties van speeldag, tegenstander en wedstrijdnummer blijven de netto-ramingen 141.507 en 99.251 voor klein en groot. Met de nieuwe reeks zijn dat 206.802 en 259.339. Het historische geval is behouden en uitgebreid met een klein én een groot besluit bij de nieuwe verdeling. Alle zeven bestuursproeven zijn geslaagd.

## 37 en 39 · Geïntegreerde hertest

De eerste proef-ZIP van 3.0 doorliep alle twaalf browserproeven in `eerste-stappen.py`, `finance_plan.py`, `beslisagenda.py`, `voorzitter.py`, `modusroutes.py`, `bekervensters.py`, `oefenslot.py`, `vriendenbeker.py`, `lab_en_beker.py`, `hervat49.py`, `opslag49.py` en `vensters44.py`. Bij de herhaling van het landentoernooi op het nieuwe programma won Argentinië. Het oorspronkelijke deelonderzoek gebruikte een andere kalender. De finale is gecontroleerd tegen het gespeelde resultaat. De test verwacht geen vast land als winnaar.

De beker werd bij twee tot zes deelnemers hervat. Met drie deelnemers was er één vrije doorgang. Na twee verlengingen kwamen de strafschoppen op 0–3 en 3–0. Stoppen na de eerste en de beslissende poging, offline herladen en de finale openen lieten telkens dezelfde uitslag zien. Een tweede venster kon de beurt niet meer terugzetten. Alle 124 combinaties van uitslagen en lotingskeuze in de schema-test leverden precies één winnaar op.

Na het samenvoegen van de extra controles zijn 72 gerichte Node-proeven geslaagd. Daaronder vallen de eerder mislukte stadionkeuze en het verhuren van een vijfde speler. De laatste werd ten onrechte behandeld als een definitieve verkoop zonder opbrengst. De inschrijving, verhuurder en speler worden opnieuw beoordeeld volgens de echte huurvoorwaarden. De gerichte proeven bevatten ook weigering door de speler, door de club en verlies van wedstrijden als geen vervanger komt.

De tweede controle op de gecombineerde versie met `inspectie49.py` bevestigde de onderbreking op dag 16, de keuze om ondanks het tekort door te gaan en het herstel van een beschadigd verslag met gelijke lengte. In `inspectie_archief49.py` op de echte opening van seizoen 2 uit 2.48 bleven 85 verslagen en 2.167 uitslagen gelijk na import, export, offline herladen en een tweede export. Het andere venster is in `opslag49.py` zonder afsluitgebeurtenis beëindigd. Geen oud duel kon daarna in de verkeerde versie van de wereld worden geopend. Ook de oude verwijderopdracht werd geweigerd in `vensters44.py`.

[Inschrijfcontrole](inschrijfcontrole-3.0.md) · [Opslag](opslag-3.0.md) · [Bediening](bediening-3.0.md)

## Latere integratiecontroles

Bij de wijziging van de kalender bleken zeven oude proeven ongemerkt uit te gaan van de thuisreeks van 2.48. De oudere invoer is reproduceerbaar gemaakt in een aparte testmodule. Ook de nieuwe kalender is getoetst. De gezamenlijke herhaling met 59 proeven slaagde. De achtste fout was inhoudelijk. Een controle op onverantwoorde verkoop blokkeerde onterecht een tijdelijke verhuur. De verhuurbeoordeling kijkt nu naar de werkelijke terugkeer en het eigen benodigde spelersaanbod. Later is een verschil na opnieuw laden bij stoppen op de inschrijfdag weggewerkt. De test vergelijkt voortaan de volledige stand.

Bij de controle van de achtste tussenversie waren 1.708 van 1.711 Node-proeven groen. De drie fouten gingen over het minteken bij eurobedragen. Het probleem kwam door verschillende formatteerders in de wereld en de schermen. Nu gebruiken ze de gedeelde berekening en weergave. Een gerichte herhaling met vijftien proeven slaagde. De twaalfde tussenversie miste bij een bekerwedstrijd de vervolgronde. Die fout werd gevonden door een later toegevoegde test. In de zeventiende versie zijn de tien controles van het wedstrijdreglement inclusief de kwalificatietekst opnieuw geslaagd. Voor een volledige vergelijking worden bron, export en alle proeven nu in dezelfde afzonderlijke werkkopie bevroren.

## Aftrap en vergelijking van plannen

Het Tactieklab kan gespeelde delen van een helft tellen. De opslag volgt vanaf de aftrap de actieve vorm en de beschikbare spelers op het moment van wisselen. De coach kan berichten over twee verschillende opstellingen met dezelfde naam terugzien. Voorbeelden leveren geen tijd op. De eerste actie van een doelpunt hoort bij de oude opstelling. Een keuze die tijdens de viering wordt vervangen telt niet als speelperiode. De eigen ploeg staat in de uitslagen voorop. Bekeken duels van de eigen club als eigenaar zijn apart opvraagbaar. Oude helften zonder tijdmeting staan afzonderlijk. Simulaties op de achtergrond leveren hier geen persoonlijke speeltijd op.

De tests `tactiekminuten`, `aftrap-lab`, `lab-en-beker`, `tactiek49.py` en `lab_en_beker.py` bewaken de routes. In de browser speelde Inter een heel duel tegen Benfica. De opgeslagen 0–2 ging na offline herladen als één duel en twee helften in de vergelijking. De ploeg, de vijf namen, het eerdere openingsveld en de resultaten bleven beschikbaar op 320 pixels. Een onbekende naam toonde geen eerdere opening. Een opstellingscode zonder bedoeling is de bestaande SSL1-code. Wie zelf een bedoeling kiest, kan een SSL2-code delen. De zes mogelijke bedoelingen veranderen de fysica niet. Geen enkele code bevat een spelerslijst, clubnaam, notitie of uitslag.

## Schot, richting en gelijke spelregels

Zie [veldproeven](veld-3.0.md) en [wedstrijdmetingen](meting-3.0/niveau.md). Een gespeelde halve finale eindigde op 1–1. Na twee reddingen en twee missers scoorde PSV tweemaal en miste de tegenstander. De wedstrijd bleef 1–1, de serie was 0–2. De bestemming is nu expliciet de finale. Opnieuw verwerken boekte geen tweede uitslag.

In een extra aanraakproef leverde een tik direct na het terughalen van een schot soms wel een druk- en loslaatsignaal op maar geen klik. Dat gebeurde onder meer op 568 × 320 bij de oefening Bal uit de hoek. Een aparte stilstaande tik op een wedstrijdknop werkt nu zoals bij Pauze. Een sleepbeweging, verandering van knop of meerdere vingers mogen niet als tik worden afgehandeld. De oefensituaties en vrije ruimte rond de bal zijn tweemaal in vier oriëntaties beproefd met `schijf49.py`. Ook `mobile.py`, `richting42.py`, `overdracht49.py` en `nemers49.py` zijn uit dezelfde export opnieuw doorlopen.

## Tweede duurproef voor 40-16

Op werkbouw 28 van 3.0 herhaal ik de hierboven beschreven proef vanaf een nieuwe carrière, met dezelfde invoer, meetdagen en stopvoorwaarden, twee wedstrijdworkers en een raming van vier tot zes uur bij gelijktijdige andere tests. Aanvullende vragen zijn hoeveel rolafspraken elkaar inmiddels overlappen, of de huur buiten de speelbare competities en de afrekening van externe opleidingen de kascontrole doorstaan, en hoe vaak een na de inschrijving versmalde selectie een duel mist. De eerdere tussenbouw blijft een afzonderlijke meting.

## Latere controles van het aanbod en de herhalingen

Op tussenbouw 19 slaagden alle 19 Python-tests en 1.795 van 1.800 Node-tests. Vijf verwachte voorstellen bleken af te hangen van de oude rolverdeling. De controle gebruikt nu beide situaties. Bij Plymouth veranderde de rangorde van huur en koop onder 175 kandidaten. Ook de stappen van Durand bij Roda, Rodrigo bij een prijs van € 431.000, de vrije jeugdspeler bij Liverpool en Inter, de omgekeerde volgorde en het geld van de verliezende club zijn nagelopen. De afzonderlijke herproeven slaagden. Zie ook [roladvies](roladvies-3.0.md).

De integratie van de twee werkelijke opstellingen in de film voegde aan een nieuwe opname één veld met twee plannen toe. Bij de eerste gecombineerde controle van 84 proeven waren er 83 groen. Het onderscheid tussen een nieuwe opname en de exacte oude invoer is nu expliciet beproefd, met de volledige oude film als referentie. De herhaling van 22 tests en de gecombineerde reeks van 93 tests slaagden. Verdere controles op de uitgepakte site waren `vooraf06.py`, `weergave06.py` en `replay.py`. Een snel afgelopen film verplaatste de snelheidsknop tijdens de aanraking. Ook de positie van de knop en de wisseling tussen de vier snelheden worden nu gecontroleerd.

### Trainingscontrole bij het hervatten van de duurproef

De lange meting in controle28 stopte op de eerste jaargrens door een ontbrekende verwijzing naar de trainingsmodule in de inspectie vanuit Node. De opgeslagen stand bevatte voor het eerst een afgesloten zevendaags programma. De browser heeft die module al. Ook de afhankelijkheden voor eigen opstellingen en tegenstand zijn nu expliciet beschikbaar in het meetprogramma. Ontbrekende verwijzingen worden gecontroleerd voordat de simulatie start. Het spel, de standen en de twee workers bleven bij het hervatten ongewijzigd. De jaarcontrole op 2.252 duels slaagde bij het hervatten en de uitslagen bleven gelijk aan dag 168 (0d838bec2b3541fd2aaeed338e4421f8c57778506db4bf1296a2126be9f24767).

## Latere tussencontroles

De volledige controles op de tussenversies zijn geen vervanging van de eindcontrole. In afzonderlijke werkmappen zijn met `bash tools/install.sh --test` vanaf de bevestigde Git-basis de volgende kandidaten gecontroleerd.

| Proef | Resultaat | Vervolg |
| --- | --- | --- |
| 33 | 1.880 speltests, 19 installatie- en distributietests en browser geslaagd | Nieuwe schermen en marktwijzigingen vragen een nieuwe controle. |
| 35 | 1.897 van 1.898 speltests | De nagebootste afbeelding miste de gebeurtenisafhandeling die de echte browser gebruikt. De test gebruikt nu EventTarget. De uitgebreide logoproef controleert mislukte eerste poging en herstel. |
| 47 | 1.974 van 1.974 speltests, 19 van 19 installatie- en distributietests, browser en 534 offlinebestanden geslaagd | Dit was vóór onder meer de Supercups, nieuwe sfeerreacties en wijzigingen in het kantoor. |
| 50–51 | 88 gecombineerde, 91 organisatie- en spelerproeven, 102 contract- en 255 marktproeven geslaagd | Gedeeltelijk overlappende selecties. De historische verkoopproef met een eerdere privéstand kon niet worden gestart. |
| 53 | 36 gecombineerde tests en de offline proeven voor clubprofiel en indeling geslaagd | De losse controle op de verkooplijst van de eigenaar vond een ontbrekende route naar Spelbeheer. |
| 54 | 45 gerichte rol- en geldproeven en drie browserproeven geslaagd | De complete herhaling wordt afzonderlijk geregistreerd. |
| 55 | 49 gerichte markt- en Europaproeven geslaagd | De aanvankelijk zichtbare privébeloning bij een inkomend bod is in het archief en op de kaart afgeschermd. |

### Onderhandelen en archiveren

Bij een kopie van Real Madrid met extra betaalruimte stonden drie voorstellen tegelijkertijd in het spel. Een voorgesteld salaris van € 137.249 per week stond in het overzicht van de verkopende club. Dat salaris hoort bij de koper en de speler. De verkoper ziet de transfersom, clausules die hem raken en de uiterste datum. Nieuwe regels in het archief bewaren het salaris van een andere werkgever niet meer. Oude regels met zo'n bedrag blijven inleesbaar en tonen het andere salaris evenmin.

In `tests/bodarchief49.py` zijn het bod op Karl Batubinsika één keer geweigerd, het bod op Fábio Cruz van € 90 miljoen naar € 110 miljoen herzien en dat op Adam Aouar ingetrokken. De knoppen verwijzen naar de speler, ook na wijzigingen in de lijst. Het oude tegenbod was niet meer te tekenen. De kas bleef gelijk en alleen het herziene aanbod stond na herladen open. De afgewezen prijs voor Rekik gaf de bekende reden over de vervangingskosten. Een andere kopie sloot op dag 51 wel een bindende overeenkomst. Na sluiten van het paneel en offline herladen bleef de aansluiting op dag 164 staan met € 90 miljoen transfersom, € 129.000 tekengeld en de gezamenlijke reservering.

### Schermen en bedragen

Zie [clubprofiel](clubprofiel-3.0.md), [competities](nationale-competities-3.0.md), [trainersloon en spaardoelen](vermogen-3.0.md), [aandelen](aandelen-3.0.md), [prijzen](meting-3.0/markt/prijzen.md), [verlengingen](meting-3.0/markt/winter.md) en [keuzes van spelers](contractkeuzes-3.0.md). De interactieve lijst hoort bij de hele opdracht. Aantallen proeven en afgevinkte punten zijn verschillende tellingen.

### Verkopen en vergelijken in het eigenaarskantoor

* In de oorspronkelijke onderzoeksmap van 2.44 ontbreekt het genoemde bestand over De Santis. Voor een herhaalbare tweede controle gebruikt `SSL_VERKOOP_STAND` in `tests/verkoop45.py` de bewaarde S5-stand van proef 7 van voor inschrijving. Hannover 96 heeft tien contracten. Zes spelers zijn voor de proef geblesseerd. Na de inschrijving is er op dag 19 geen wedstrijd. Voor Safaa Iqbal met een aflopend contract is de vraagprijs van € 832.000 op nul gezet en het aanbod ingetrokken. Ook bij export blijft hij onder contract, met hetzelfde saldo. Beide rollen op 320, 568 en 390 px zijn gecontroleerd. De eigenaar zonder trainersrol kon eerder niet rechtstreeks uit het overzicht naar Spelbeheer. Die route is hersteld.
* Op 320 px miste de vergelijking soms de tweede trainer. De eerste keuze schreef de carrière naar IndexedDB, terwijl de klikafhandeling de tweede invoer weggooide. `tests/eigenaar31.py` bootst dit binnen één taak na. Eerst ontbrak de vergelijkingstabel. De tweede keuze wordt nu op de vernieuwde lijst opgezocht, alleen bij twee verschillende trainers. Een dubbele tik kan geen contract of verkoop herhalen. De aparte aanraakroute, de vastgelegde twee ID’s, een verkoop met eerder negatief advies, afbreken, ondertekenen, de betaling en hervatting zijn opnieuw gecontroleerd in de gebouwde ZIP.
