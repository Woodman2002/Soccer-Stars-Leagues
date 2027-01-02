# Instellingen en spelregels in 3.0

|Waar|Voor wie en hoelang|Wat je er kunt kiezen|
|---|---|---|
|Speelkamer → Geluid en bediening, vraagteken, pauze|Voor alle partijen in dit browserprofiel|Geluid, effecten, publiek, clubgeluid indien beschikbaar, bewegen, gevoeligheid en trillingen op geschikte apparaten. Tijdens kijken blijven de aanraakopties achterwege.|
|Startscherm → Clubliederen|Voor de geïnstalleerde versie|Optionele bestanden, grootte en opnieuw proberen bij een onderbreking. De wedstrijd kan zonder die bestanden door.|
|Los duel|In de partij en de hervatte partij|Teams, opstelling, duur, speelsterkte, regels, rustig richten voor beide teams. Bij alleen strafschoppen verdwijnen niet-toepasselijke opties.|
|Samen spelen|Voor de twee deelnemers op hetzelfde toestel|Eigen teams en plannen, regels en tijd. De rustige stand geeft ook hier beide teams de helft extra bedenktijd.|
|Vriendenbeker via Samen spelen|Eén beker met een eigen wedstrijdslot|Twee tot zes namen en teams, loten of zelf de volgorde kiezen, één, twee of vier minuten. Bij het doorgeven van het toestel bevestigt de nieuwe speler dat hij klaar is.|
|Landentoernooi|Eén toernooi en zijn lopende wedstrijd|Toernooi, land, alleen of op hetzelfde scherm, duur per helft. De tweede speler krijgt telkens de tegenstander.|
|Eigen competitie|Eigen opslag bij de carrières|Vier, zes of acht verschillende teams. Je begint bij de eerste club die je kiest. Tik in de lijst op een andere club als je die wilt besturen. Het programma en de stand horen bij deze competitie.|
|Oefenveld|Eigen oefenslot|Twee speelbare teams, scenario's, opnieuw proberen. Geen beurtlimiet. Bij rustig richten stopt ook de wedstrijdklok tijdens het richten.|
|Richtproef en eerste uitleg|Dit browserprofiel|De reeks richtpogingen staat los van de carrière. De lessen gebruiken hun eigen oefensituatie. Je kunt een les opnieuw kiezen.|
|Herhaling → oefenen|Een kopie vanaf het gekozen beeld|Zonder tijdsdruk een alternatief schot proberen. Alleen bij opgeslagen actiegegevens.|
|Carrière|Per opgeslagen spel|Rol, ploeg, eigen plannen en reglementen. De rustige stand uit een los duel gaat niet mee. De back-upherinnering is apart gekoppeld aan de carrière op het apparaat.|

De duur in het menu betreft bij de Vriendenbeker de **hele wedstrijd**. Bij het landentoernooi is het de tijd **per helft**. Bij een los duel staat het aantal helften erbij. De interne waarden 10 en 12 voor de klok verwijzen beide naar twee minuten totaal. De werkelijke duur volgt uit `durationFor` in `src/core/clock.js`. Deze interne waarden verschijnen niet in het keuzemenu.

### Wie speelt het duel uit?

De achtste rubriek in Spelbeheer beschrijft de keuzes. Op de wedstrijddag zie je de gevolgen ook bij de knoppen. De opgeslagen stand is bepalend voor de vervolgstap.

|Wat je doet|Wat daarna mogelijk is|
|---|---|
|Zelf spelen als trainer of in een eigen competitie|Via de pauze terug naar de club. Kies **Duel hervatten** voor de resterende beurten of **Simuleren** om de wedstrijd te laten uitspelen. De begonnen partij houdt de gemaakte keuzes en de gespeelde zetten.|
|Kijken als eigenaar met een andere trainer|Live volgen op 1×, 2× of 4×. De trainer van de ploeg kiest de spelers en de zetten. Na opslaan kun je verder kijken of het restant laten simuleren.|
|Simuleren|De computer speelt het resterende deel uit. Bij een volgende wedstrijd kies je opnieuw.|
|Landentoernooi|Vóór de aftrap kun je de ronde simuleren. Een begonnen eigen partij speel je zelf uit. Na uitschakeling kun je de volgende ronden volgen.|
|Los duel, twee spelers of Vriendenbeker|Zelf uitspelen. In de lokale beker en bij twee spelers wordt het toestel doorgegeven.|
|Herhaling of oefening|Opnieuw proberen heeft geen invloed op de oorspronkelijke stand. Een uitslag zonder opgeslagen film heeft geen afspeelbare zetten.|

Kaatsvoetbal 17 bundelt onder Uitleg de spelregels, instellingen, standaardwaarden en back-up. De zeven zichtbare keuzes betreffen onder meer trillingen, doeleffecten, geluid en seizoenskaarten. SSL behoudt de korte route via pauze. De proef in Chromium op 390 × 844 gaf aanleiding voor dezelfde toegang vanuit de speelkamer en een herstelkeuze met de gevolgen vooraf. Back-up en herstel van een carrière blijven apart van de bediening.

Geluid uit bewaart de overige standen. Fluit en botsingen volgen Effecten. Gejuich, de tribune en liederen volgen Publiek. Een geïnstalleerd clubpakket kun je afzonderlijk stilzetten. Systeem volgt de bewegingsvoorkeur van de browser. Altijd beperkt beweging ook bij een onbeperkt systeem. Hoge gevoeligheid verkort de trekbeweging. De maximale kracht en de hoekstappen blijven die van de speler.

## Controles

- In tests/voorkeuren49.py wordt de uitgepakte ZIP geïnstalleerd en het netwerk uitgezet. Vier vensters van 320 tot 1280 pixels, onder meer liggend. Hetzelfde pauzescherm en dezelfde score blijven staan. Oude en ongeldige waarden, dempen, herstel, opnieuw laden, systeemvoorkeur, geweigerde schrijfactie en ontbrekende audio- en tril-API zijn afzonderlijk beproefd. De backupkeuze en lespositie blijven gelijk.
- tests/audio.test.mjs gebruikt de geluidspaden en meet de versterking en gestarte bronnen. Het onderscheid tussen geen bron en een zachte bron is getoetst. tests/browser.py opent de distributie en decodeert de zes Roda-fragmenten offline. tests/richting42.py controleert fijn richten en annuleren.
- tests/speelveld.py meet beide teams met en zonder rustige stand en isoleert de carrière. De proef omvat vier telefoonformaten en een bureaublad. Een echte telefoon kan trillingen en audio daarnaast via apparaatbeleid beperken.

## Bij een bestaande partij

De cijfers van oefenzetten en herhalingen tonen de geschatte scoringskans ook in procenten. Een xG van 0,10 staat voor een schatting van 10% bij de gekozen zet. De oorspronkelijke kans blijft bewaard. Een kleine positieve kans blijft herkenbaar en een zeer grote kans wordt als boven 99% weergegeven. Bij de teamtotalen is 0,995 apart van 1,00 leesbaar. Middenwaarden zoals 0,145 ronden op honderdsten af naar 0,15. Dat gebeurt op basis van de opgeslagen duizendsten.

In tests/oefenslot.py stonden de teams bij het openen eerst op willekeurig getrokken clubs. Alleen de spelstart kreeg een vaste seed. Daardoor kon een herhaalde vingergreep met een andere speler tot een andere prognose leiden. De vergelijking gebruikt nu dezelfde twee teams. De waarde bij loslaten moet overeenkomen met de waarde na afloop. Daarna zijn het originele schot, de klok, de losse wedstrijd met tegenstanderniveau 80 en acht situaties gecontroleerd. De extra grensgevallen voor film, verslag, ontbrekende waarden en totalen boven één staan in tests/weergave06.py en tests/schotkeuze.test.mjs. De echte aanraakproef in tests/vooraf06.py controleert de gespeelde actie en de herhaling.

De offline-updateproef in tests/update_recovery.py gebruikt de distributie van 2.48. Ontbrekende, onderbroken en beschadigde downloads en een vol opslagquotum laten de oude installatie bruikbaar. De herstart in versie 3.0 behoudt de geluidskeuze en beide logo's. Na gericht herstel zijn 31 fragmenten gedecodeerd en de thuisreactie en de uitreactie afzonderlijk gecontroleerd.

## Mijn favorieten

Open **Menu → Mijn favorieten**. Bij een club gebruik je de bestaande knop *Volg club in Nieuws*. Op de loopbaankaart van een speler kun je die persoon bewaren. Bij een divisie, beker of wachtkamer staat de knop naast de competitiegegevens. Verwijderen kan in het overzicht of op de oorspronkelijke kaart. Bewaren bij favorieten geeft geen scoutingsrapport. Een club die je volgt, blijft in de nieuwsselectie *Gevolgd* staan totdat je het volgen stopt.

De selectie staat bij de lokale voorkeuren van deze carrière. Een afzonderlijk geïmporteerde kopie begint met een eigen lijst. De import neemt de persoonlijke voorkeuren van het apparaat niet mee. Bij geblokkeerde lokale voorkeuren meldt het spel dat de keuze alleen in het open venster geldt.

In `tests/favorieten49.py` zijn speldata voor en na de drie keuzes volledig gelijk. Bij een echte transfer naar PSV verhuist Rafael Nascimento in de lijst mee vanuit Brazilië. Een nieuwe kopie van de startwereld telt nul favorieten. Terug in de eerste carrière kan ook het laatste item verwijderd worden. Zie de [telefoon](meting-3.0/beelden/favorieten-390.png), [smalle weergave](meting-3.0/beelden/favorieten-320.png) en [dubbele tekst](meting-3.0/beelden/favorieten-200.png).

## Bij een lopende carrière

Tik bovenaan naast het vraagteken op **Spelbeheer**, ook bij een eigen competitie of als vrije trainer. Vanuit het menu kun je daarnaast op ‘uitleg’, ‘geluid’, ‘versie’ of ‘back-up’ zoeken. Spelbeheer opent boven het huidige dossier. De acht hoofdstukken onder **Spelregels en uitleg** en de knoppen onder **Geluid en bediening** komen uit dezelfde bron als de hulp op het startscherm. De kruis-knop sluit het venster. Een apparaatkeuze werkt meteen. Speelduur en verslaglegging voor de carrière veranderen pas na **Bewaren**.

- In `tests/beheer49.py` is de carrière op 320 px tweemaal geëxporteerd. De twee uitgepakte spelwerelden zijn gelijk. Het zoekwoord bleef bewaard en na wisselen van schermformaat bleef de open buitenlandse competitie op dezelfde plek staan.
- In `tests/voorkeuren49.py` wordt de systeemvoorkeur gewijzigd tijdens een pauze. Chromium kon de verandering tussentijds al uitlezen tijdens het tekenen, waarna de tweede melding uitbleef. De actuele voorkeur wordt apart uitgelezen zodat het spel tegelijk op de melding kan blijven reageren. Ook bij direct openen van een herhaling is de nieuwe stand beschikbaar. Drie afwisselende herhalingen van de pauzeproef en `tests/replay.py` slaagden. De uitleg en de animatie-instelling volgen dezelfde wijziging, ook na een herstel van de standaardwaarden.
- In `tests/eerste-stappen.py` zijn op twee schermmaten de korte uitleg overgeslagen en de jaarlijkse herinnering uitgezet. De melding over een tekort bij betaling bleef exact gelijk. De uitleg kon opnieuw starten, de voorkeur bleef na herladen staan en de volledige export bleef ook na herstel van de herinnering gelijk.

## Meldingen en tempo

In **Spelbeheer → Meldingen** kies je wat het cijfer bij de Inbox betekent. De standaard is het aantal ongelezen berichten van dit seizoen. **Actie nodig** telt dezelfde open beslissingen als het gelijknamige postfilter. Lezen sluit een opdracht niet. Twee brieven over één bod blijven twee brieven, met één open beslissing. Bij afhandeling of na de deadline vervalt die beslissing. Het filter wijzigt geen post, financiële waarschuwingen of automatische kalenderstops. De keuze wordt voor deze carrière op dit apparaat bewaard. Ook een vrije trainer en een eigenaar zonder trainersbaan zien de keuze voor hun teller in Menu → Inbox. De eigen competitie heeft geen inbox.

De clubnaam boven de kas en de spelreputatie in **Spelbeheer** volgt de clubkop. Combineer je een trainersbaan met het eigendom van een andere club, dan zie je bij Eigendom de gegevens van die andere club. Een vrije trainer zonder club krijgt geen clubkas te zien.

Met **Verder** loopt de carrière door tot een gebeurtenis of de volgende ochtend. De klok is ook een knop waarmee je een tijd kiest. Via **Kalender → Maand** kun je na bevestiging naar een toekomstige datum gaan en extra stops kiezen voor transfers, rapporten, oefenduels en verjaardagen. Dit staat los van de klok in een wedstrijd.

Met **Live kijken** kun je versnellen naar 2× of 4×. Bij **Zelf spelen** is deze tijdknop afwezig. Bij videobeelden kun je bovendien vertragen naar 0,5×. Het speeltempo verandert hoeveel vaste rekenstappen je per beeld ziet. Het spel slaat geen balcontacten of bedenktijd over om een afgesproken eindtijd te halen. Bij vooruitgaan op de kalender kun je stoppen en later doorgaan. Deze keuze staat los van de speelduur en de hoeveelheid bewaarde verslaginformatie.

## Controle van de klok en het tenue

Tijdens de videobeelden staat de wedstrijd stil. In `tests/vooraf06.py` zijn voor drie schoten de velden van de wedstrijd, inclusief de klok, vóór en na een oefenpoging vergeleken terwijl het venster nog openstond. Na het sluiten lopen alleen de klok en de richttijd verder. Een apart nagebootst oponthoud van 180 ms bij het sluiten van een pauze rekende eerst 24 tijdstappen mee. Met de nieuwe tijdmeting bij sluiten verbruikte dezelfde handeling geen stap. De venstertest in `tests/tempo.py` houdt rekening met de werkelijke tijd die na sluiten verloopt.

De opgeslagen beelden van een eigen club gebruikten de kleuren van het embleem. Bij de livewedstrijd stonden ook het afgesproken thuis- of uittenue en het patroon op de schijf. Het korte clubrecord voor opgenomen beelden bevat nu de gegevens van beide tenues. Zodra je een andere carrière opent worden de plaatselijke clubs opnieuw opgezocht.

De twee testclubs Olympia en Vesta hebben in verschillende carrières hetzelfde nummer. In `tests/tenue49.py` waren de beelden voor en na wisselen aanvankelijk verschillend voor alle zes combinaties. Na herstel zijn bij Olympia, Vesta en opnieuw Olympia de twee shirtkleuren gelijk aan de eigen keuze en is de hele getekende schijf gelijk aan die met het oorspronkelijke clubrecord. Een vierde opening zonder eigen club laat geen verwijzing achter. `tests/oprichting30.py` vergelijkt het eigen clubwapen met de voorvertoning. In `tests/oprichting30.test.mjs` behoudt een afgewerkt duel na opheffing de oude club en krijgt een volgende oprichting een eigen nummer.

## Minuten, bedragen en taal

In een nieuw spel met startwaarde 23901 verwacht PSV voor Boaz Kuipers 1.255,1466 minuten in veertien duels. Afgerond naar hele procenten werd zijn aandeel van 99,61% als 100% gepresenteerd. Bij Feyenoord staat Giorgian Cabrera op 0,0927 minuut in evenveel duels. De oude kaart toonde 0% en 0 minuten. De vergelijker gebruikte al een aparte notatie voor zeer kleine aandelen. Hetzelfde voorstel kreeg daardoor twee verschillende omschrijvingen.

Op de nieuwe kaarten staat voor Kuipers ‘>99% · 1.255 min’ en voor Cabrera ‘<1% · <1 min’. Precies nul en volledige inzet blijven afzonderlijk herkenbaar. Een prognose staat los van gemeten minuten en van ondertekende afspraken. Een PSV-scout ziet voor Dirk Jansen 219 minuten. De speler gebruikt eigen informatie bij de persoonlijke contractafweging. De onderliggende schattingen en rekenregels blijven onaangetast.

In de offline ZIP van proef 124 zijn beide dossiers op 320 en 390 pixels geopend met gewone en dubbele lettergrootte. De eerder afwijkende tekstcontrole op de oude kaarten is opnieuw uitgevoerd. Alle 40 tests in taal49, minutenraming44, bankminuten44, minutes, tactiekminuten en rolgesprek11 slaagden, evenals de schermproeven minutengrens49, selectieproef, inschrijving27 en rolgesprek11. De geldcontrole omvatte 38 tests met onder andere exacte bedragen, afkoopsommen, weeklonen, overnames, afrondingsgrenzen en de zichtbaarheid van schattingen. De kasproef controleerde ook negatieve bedragen met centen en dubbele tekstgrootte.
