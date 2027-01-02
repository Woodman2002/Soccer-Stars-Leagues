# Spelmodi en Vriendenbeker

## Spelen

Kies **Samen spelen** voor een los duel of open **Vriendenbeker**. De rechtstreekse tegel blijft beschikbaar. Kies twee tot zes namen, een eigen club of land per speler en de duur. Gebruik **Zelf bepalen** om spelers en teams samen te verplaatsen. Bij **Loting** kun je opnieuw loten. De voorvertoning laat zien wie zonder duel doorgaat en op welke eerdere winnaar iemand wacht. In de handmatige variant ontmoeten de winnaars eerst de wachtende spelers in de gekozen volgorde.

Bij het doorgeven staat de klok stil tot **Ik ben klaar**. Een gelijke stand gaat via twee helften verlenging zo nodig naar strafschoppen. De volgorde van de andere ploeg en de duik van de keeper blijven afgeschermd op het scherm. Rust en het gezamenlijke overleg na een doelpunt blijven gedeeld. Iedereen met toegang tot dit toestel kan de beker openen. De overdracht is geen toegangsbeveiliging.

De beker blijft op dit webadres in deze browser staan. Met **Beker wissen** verwijder je de deelnemers, uitslagen en het lopende bekerduel. De opslag van de oefensituatie, het vrije duel, de landenwedstrijd en de carrières staat hier los van. Het oefenveld neemt bij openen van het hoofdmenu ook een oude oefenstand uit het vrije wedstrijdslot over.

## Wijzigingen en controle

Het bestaande spel uit 2.48 is als basis gebruikt. De meegestuurde Kaatsvoetbalversie 17.0 is in een afzonderlijk lokaal Chromium-profiel bekeken met drie deelnemers, tot de voorbereiding met geheime tactieken. De naam- en teamkeuze en het doorgeven bieden daar nuttige voorbeelden. SSL gebruikt zijn eigen knock-outregels, veld, teams en wedstrijdmotor.

In de oude versie zette een verouderd venster de beurt van 1 terug op 0. Ook bleven de oude deelnemers bij een nieuwe beker onder `match/friends` staan. Het speelschema en het actieve duel worden nu onder `friends-cup` en `match/friends` in dezelfde IndexedDB-transactie gelezen en bijgewerkt. Een revisiecontrole weigert een verouderde schrijfactie. Onderbroken schrijfacties behouden de vorige complete stand. Een afgerond duel verdwijnt uit de actieve opslag zodra de uitslag in het schema staat.

De vrije wedstrijd en het oefenveld overschreven elkaar via `match/free`. Het oefenveld gebruikt nu `match/training`, ook bij hervatten, wissen en revanche. De oude oefenstand wordt alleen verplaatst als dat slot nog leeg is. Na een teamwissel in de strafschopvariant verschenen ten onrechte twee formatievelden. De teamkiezer herstelt nu alleen de velden die hij zelf verborg.

| Werkpunt | Bewijs in deze deelcontrole |
| --- | --- |
| 37-01, 657–659 | `clubstart.test.mjs` test tekenen en afwijzen na een kopie van de beginstand met PSV, FC Twente, sc Heerenveen en MVV Maastricht, plus de vrije start. Samen met `coach-talk.test.mjs`, `owner-authority42.test.mjs` en `herstart42.test.mjs` zijn 30 tests geslaagd. Daarin zitten ook seizoenswissel, aanstelling, eigen club, eigenaar en doorstart. `owner_office.py` controleert oprichting, offline hervatting, kijken en zelf spelen. |
| 37-02, 660 | `modusroutes.py --route quick` wisselt beide teams bij het strafschopmenu, controleert verborgen formatievelden en behoud van niveau 52, speelt een regulier duel met rustige stand tot het einde en controleert cijfers en revanche met behoud van niveau. `oefenslot.py` controleert daarnaast niveau 80. |
| 37-03, 663 | `modusroutes.py --route swaps` gebruikt twee wissels per team op één scherm, controleert de uitgeputte budgetten bij de rust, wisselt van oriëntatie en hervat offline tot de uitslag. `series.py` slaagt voor directe strafschoppen, knock-out en Golden Goal. De drie proeven gebruiken zes echte aanraakschoten en één tik op de uitslagknop. |
| 37-04 en 37-07, 661 | `oefenslot.py` oefent met beide teams, alle acht beginsituaties, rustige stand, een alternatieve zet vanuit een herhaling, opnieuw proberen en wissen. Het oorspronkelijke schot en de opgeslagen losse wedstrijd worden vergeleken. Ook de overgang van de oude opslagsleutel wordt getest met een echte oefensituatie in de oude indeling. |
| 37-05, 662 | `eigen-competitie.test.mjs` controleert vier, zes en acht teams, alle thuis- en uitparen, tussenstand, hervatting via een kopie, einde, doelpunten, punten en beslissingsduels. Voor de beslisroute is de uitgangsstand een opzettelijk volledig gelijk klassement. De wedstrijdmotor beslist de extra duels. `browser.py` controleert echte opslag, export en import. |
| 37-06, 662 | `modusroutes.py --route nations` doorloopt Copa América met Bolivia en laadt elke ronde offline opnieuw. Na uitschakeling is verder gesimuleerd tot de winnaar, in deze proef Brazilië. Daarna is een WK met Nederland en twee lokale spelers gestart en is een onderbroken duel teruggevonden. |
| 37-08 en 37-09, 665–667 | Het vrije duel gebruikt de computer of twee spelers. In de vriendenbeker besturen beide deelnemers zelf hun team. In het landentoernooi kun je zelf spelen of een ronde simuleren. De eigen competitie ondersteunt spelen en simuleren. De eigenaar kan bij een eigenaarsduel kijken met snelheidskeuze. Deze rollen en de terugweg zijn getoetst met `browser.py`, `owner_office.py`, `bekervensters.py` en `modusroutes.py`. Geen nieuwe overnameknop. |
| 37-10 en 37-11, 663–664 | `browser.py` controleert de acht bestaande ingangen. `bekervensters.py` opent de beker vanuit Samen spelen en kiest onder meer een nationaal team. De spelroutes zijn lokaal en na installatie zonder netwerk getest. Online multiplayer is buiten de opdracht. |
| 37-12 | `vriendenbeker.test.mjs` controleert 2.560 schema’s en alle 124 binaire winnaarpaden voor twee tot zes spelers met en zonder loting. De padtest gebruikt synthetische eindrecords om beide takken af te dekken. `lab-en-beker.test.mjs` gebruikt daarnaast de echte motor voor elke grootte. |
| 37-13 t/m 37-15 | `lab_en_beker.py` opent en hervat alle vijf groottes en test verlopen bedenktijd met een geopend tactiekscherm. `aftrap-lab.test.mjs` controleert onder meer een verouderde editor. `bekervensters.py` test twee vensters, mislukte opslag tijdens starten en vervangen, wissen, terugkeer naar de carrière bij PSV, een eigen competitie met zes clubs en Pass & play. Het vergelijkt de opgeslagen inhoud per sleutel vóór en na het bekergebruik. |
| Terugkoppeling 37 | `vriendenbeker.py` speelt met drie personen en één vrijgelote deelnemer tot de winnaar. In beide duels verstreek de werkelijke klok zonder veldschoten. Na de verlenging volgden aanraakschoten. De proef hervatte bij rust, na de eerste en de beslissende strafschop en vóór de finale. De series eindigden in 0–3 en 3–0. De uitslag staat eenmaal in het schema en de kampioen blijft na herladen zichtbaar. |

## Grenzen van het bewijs

De mobiele bediening is getoetst in Chromium 156 met geëmuleerde aanraking, onder meer op 320 × 568, 390 × 844 en 844 × 390. Geen fysieke telefoons. De geïsoleerde browserproeven gebruikten een lokaal uitgepakte test-ZIP en een serviceworker. Ze zijn geen bewijs dat een publiek adres of een fysiek toestel de uiteindelijke release heeft gedownload. De numerieke vergelijking van AI, fysica, spelsterkte en vrije overname tussen alle rollen valt buiten de hier gemeten routes. De vijf clubstarts zijn steekproeven, geen vijf volledige loopbanen. De landentoernooiproef volgde de winnaar via simulatie na uitschakeling. Het oefenslot is gecontroleerd met een nagebootste oude sleutel, zonder volledige browserupgrade met twee oudere tabbladen.

## Onderbreken om tussendoor een andere partij te spelen

In `tests/moduswissel49.py` is een wedstrijd in een eigen competitie na drie zetten opgeslagen. Een eerder duel had al een afspeelbare film. Vervolgens is een los duel op niveau 52 met rustig richten geopend. Na offline herladen waren alle gegevens van de eerdere competitie en de gespeelde zetten identiek aan de export van vóór de onderbreking. De los opgeslagen wedstrijd behield de eigen duur, stand en instellingen.

De maandweergave van de kalender bleef geselecteerd bij terugkeer uit het overzicht. De proef controleert de status op beide kalenderknoppen en opent daarna de agenda met de gespeelde wedstrijden. De eerdere film wordt nogmaals vergeleken. Ook na het uitspelen van het competitieduel is de eigen opslag van het losse duel gelijk.

Verschillende aanraakproeven met dezelfde loting gaven na simulatie 0–2, 1–1 en 2–2. De klok loopt tijdens het richten. Daarom vergelijkt de controle de exacte invoer van **dezelfde onderbreking** met een afzonderlijke aanroep van de wedstrijdmotor. Bij die vergelijking kwam het hele wedstrijdrecord overeen, inclusief de zetten na de hervatting, de film en de uitslag.

## Twee wedstrijden op dezelfde dag

Bij de combinatie Magdeburg als eigendom en PSV als werkgever stond er na de wedstrijd van Magdeburg nog een actie bij dat kantoor. De knop **Naar wedstrijddag** startte de wedstrijd van PSV. **Simuleren** speelde dat andere duel direct uit. De eigenaarskaart toont nu de namen van de twee teams van de openstaande partij. Je gaat eerst naar het wedstrijdoverzicht. Als de eigen club zelf speelt, blijven de toepasselijke keuzes op de kaart staan.

`tests/owner_office.py` maakt de rolverdeling met testkapitaal en een echte aandelenkoop. De proef speelt eerst het eigenaarsduel uit als dat het eerste openstaande duel is. Op 320 pixels is geverifieerd dat geen van beide oude directe acties op de kaart staat, dat PSV genoemd wordt en dat de keuze tussen zelf spelen en simuleren daarna nog open is. Bij een eigen club met een andere trainer bleek een tweede aanpassing van de knoptekst **Verder kijken** te overschrijven. De proef verlaat de livepartij, controleert de knop en de uitleg, hervat en controleert achtereenvolgens 1×, 2×, 4× en 1×. De trainerskeuzes zijn alleen in te zien.
