"""Maak een losse Nederlandstalige schermgids van de gecontroleerde mobiele opnamen.
python3 -B tools/schermgids334.py MAP_MET_PNG UITVOER.html
Het beeldmateriaal komt uit videos49.py, clubpartners49.py en clubpost49.py,
eventueel aangevuld met partneragenda49.py, huurwaarborg49.py en aanvulling334.py.
De bestandsnamen vormen een vaste lijst. Controleer bij nieuwe opnamen ook de voorbeeldtekst.
"""
import argparse
from base64 import b64encode
from html import escape
from pathlib import Path
from struct import unpack


# Sleutel van de opname, titel, pad in het spel, handeling, voorbeeld en korte beeldtekst.
ROUTES = [
    ('Eerste stappen', [
        ('gidsStart', 'Kies hoe je wilt spelen', 'Startscherm',
         'Kies Nieuwe carrière om een club te leiden. Wil je de bediening eerst leren? Tik dan op Zo speel je.',
         'Via Los duel speel je tegen de computer. Met Samen spelen kun je met z’n tweeën aan een wedstrijd beginnen.',
         'Startscherm met een nieuwe carrière, uitleg en losse spelmodi.'),
        ('gidsClubintro', 'De opdracht bekijken', 'Nieuwe carrière / Land en divisie / Club',
         'Vergelijk de opdracht van het bestuur met het geld in kas en de beschikbare spelers. Open Hoe staat de club ervoor? voor meer uitleg.',
         'Roda JC moet zich handhaven. Er is € 80.199 in kas. Van de acht inzetbare spelers zitten er drie op de bank.',
         'Roda JC Kerkrade in divisie 3 met twee opties om je carrière te beginnen.'),
        ('gidsOndertekening', 'Je trainerscontract nakijken', 'Nieuwe carrière / Carrière starten / Contract ondertekenen',
         'Lees de looptijd en het salaris per seizoen. Kies Naar mijn club om verder te gaan.',
         'Bij Roda JC is het contract voor twee seizoenen getekend. Je verdient € 19.000 per seizoen. De handtekeningen zijn hier zichtbaar.',
         'Ondertekend contract van de hoofdtrainer en voorzitter Mees Blom.'),
        ('gidsMenu', 'Snel een scherm vinden', 'Menu / Zoekveld',
         'Typ een actie in het carrièremenu. Tik op het resultaat om direct naar dat scherm te gaan.',
         'Met “trainen” vind je Selectie · Extra training. Onder de zoekbalk staan ook je favorieten en de knoppen per onderwerp.',
         'Het carrièremenu toont één zoekresultaat voor trainen.'),
    ]),
    ('Trainer en bestuur', [
        ('gidsTrainer', 'Je beoordeling lezen', 'Menu / Trainer / Kwaliteit',
         'Kijk per onderdeel welke resultaten meetellen. Let op het aantal duels, spelers of beoordelingen waarop je cijfer berust.',
         'Deze trainer is pas begonnen. Bij Tactisch inzicht staan nog nul duels. Het cijfer is voorlopig.',
         'Uitleg van de trainerskwaliteiten en de metingen die daarvoor al beschikbaar zijn.'),
        ('gidsDoel', 'De clubdoelen begrijpen', 'Menu / Bestuur / Waarom deze doelen?',
         'Bekijk de onderbouwing van je opdracht. Vind je de opdracht te zwaar, bespreek die dan met de voorzitter.',
         'Het bestuur kijkt onder meer naar de beste vijf spelers, het clubprestige en de kas. Thuis negen punten halen is hier een nevendoel.',
         'Het bestuur legt uit waarop de opdracht en de nevendoelen berusten.'),
        ('gidsVacature', 'Een vacature openen', 'Zonder club beginnen / Trainer / Vacatures',
         'Tik op een clubnaam om de vacature uit te klappen. Lees de prioriteiten van het bestuur voordat je solliciteert.',
         'Laval heeft een interim-trainer en zoekt direct een opvolger. Je kunt solliciteren of alleen interesse tonen.',
         'Openstaande vacatures met de opties voor Laval in de Franse divisie 4.'),
        ('gidsSollicitatie', 'Je aanpak voorstellen', 'Trainer / Vacatures / Kies een club / Solliciteren',
         'Kies hoeveel zeggenschap je wilt en hoe je met het geld omgaat. Geef ook aan hoe je wilt spelen en op wie je bouwt.',
         'Bij Laval staat het voorstel op een gedeeld mandaat en een mix van spelers. De voorzitter noemt een passend diploma een voordeel als je weinig ervaring hebt.',
         'De sollicitatie bij Laval met keuzes over bestuur, begroting, speelwijze en selectie.'),
    ]),
    ('Oefenduels', [
        ('gidsOefendag', 'Een vrije dag kiezen', 'Kalender / Maand / Kies een dag',
         'Kijk onder de kalender of je een oefenduel kunt plannen. Kies de knop met de speeldatum om een club uit te nodigen.',
         'Donderdag 9 juli is vrij. Oefenduel op 9 jul plannen opent de planner. Verder brengt je naar een later moment op dezelfde dag of naar morgen. Met Doorspoelen tot 9 jul kun je meerdere dagen vooruit.',
         'De kalender toont een vrije donderdag met een aparte knop voor een oefenduel.'),
        ('gidsOefenclub', 'Een club uitnodigen', 'Kalender / Maand / Oefenduel plannen / Kies een club',
         'Controleer de datum en de locatie. Kies wanneer je een antwoord wilt vragen. De tegenstander kan een andere datum voorstellen.',
         'Feirense is geselecteerd voor een thuisduel op 9 juli. Vraag meteen, later vandaag op het aangegeven tijdstip of op 6 juli om antwoord. Voor dit duel is de vergoeding € 0.',
         'Oefenduel met Feirense met twee momenten voor het antwoord.'),
        ('overzicht', 'Een uitnodiging beantwoorden', 'Overzicht / Jij bent aan zet',
         'Bekijk eerst de speeldatum. Kies Inplannen, doe een Tegenvoorstel of kies Afwijzen.',
         'Gil Vicente wil op 20 juli bij PSV spelen. Je kunt tot en met 16 juli reageren. Er is geen vergoeding of kaartverkoop.',
         'Uitnodiging voor een oefenduel met drie antwoordknoppen.'),
    ]),
    ('Je elftal', [
        ('inschrijving', 'De inschrijving nakijken', 'Selectie / Spelers',
         'Lees boven de spelerslijst hoeveel spelers de bond op de controledag verwacht. Bekijk ook het minimum.',
         'Op 22 juli verwacht PSV negen inzetbare spelers. Vijf zijn nodig. De bond controleert de selectie en voorzieningen automatisch.',
         'De selectiekaart toont de verwachte bezetting op de inschrijfdatum.'),
        ('planning', 'De bank op peil houden', 'Selectie / Planning',
         'Vergelijk de bezetting van vandaag met de contracten voor volgend seizoen. Kies Contracten om te zien wie je kunt behouden.',
         'Vijf spelers staan in de basis en vier zitten op de bank. Voor volgend seizoen liggen zeven spelers vast. De staf adviseert er acht.',
         'Planning met de basis, de bank, het stafadvies en de contracten.'),
        ('train', 'Extra training kiezen', 'Selectie / Spelers / Extra training / Kies een speler',
         'Kies een vaardigheid en vink de gewenste dagen aan. Bekijk de kosten en de geschatte groei voordat je boekt.',
         'Voor Boaz Kuipers staan zeven sessies Precisie gepland. Vier weken kosten € 30.000. De staf schat de groei op 0,35 punt. Zijn score kan gelijk blijven.',
         'Training voor Boaz Kuipers met zeven aangevinkte datums.'),
        ('prestaties', 'Speelminuten opzoeken', 'Selectie / Prestaties / Tabel',
         'Zoek een speler op naam of rugnummer. Tik op Min. om op minuten te sorteren.',
         'De tabel telt officiële wedstrijden voor PSV in seizoen 1. Vóór het eerste duel staat de teller op nul. Een streepje bij Gem. betekent dat er nog geen cijfer is.',
         'Een lege seizoenstabel met de kolom Minuten geselecteerd.'),
        ('cijfers', 'Op cijfer sorteren', 'Selectie / Prestaties / Tabel / Gem.',
         'Tik op Gem. om op gemiddeld cijfer te sorteren. Tik nogmaals om de volgorde om te keren.',
         'Boaz Kuipers staat bovenaan met 7,00. Hij maakte twee doelpunten in twee duels. Kies de opname van 360 px om meer spelers te zien.',
         'De tabel is op gemiddeld cijfer gesorteerd. De hoogste twee cijfers zijn 7,00 en 6,90.'),
    ]),
    ('Jeugdopleiding', [
        ('gidsJeugd', 'De eerste lichting afwachten', 'Menu / Scouting / Jeugd',
         'Kijk bij Eigen jeugd wanneer de eerste lichting bekend wordt. Bekijk daaronder het niveau van de opleiding en de jeugdstaf.',
         'Op 5 juli is de lijst bij Roda JC nog leeg. Pas op 6 juli weet je of er spelers in de eerste lichting zitten.',
         'Het jeugdscherm op 5 juli met de datum van de eerste lichting.'),
        ('gidsLichting', 'Een jeugdspeler bekijken', 'Menu / Scouting / Jeugd / Eigen jeugd',
         'Tik op een speler om zijn gegevens te bekijken. Open de vraag onder de lijst om te zien wanneer je een profcontract kunt aanbieden.',
         'Op 6 juli verschijnt bij Roda JC één speler. Mees de Bruijn is 19 jaar, heeft rating 56 en een geschat perspectief van 50–66.',
         'Mees de Bruijn staat als enige speler in de eerste lichting bij Roda JC.'),
        ('gidsProf', 'Een eerste profcontract afwegen', 'Scouting / Jeugd / Kies een jeugdspeler',
         'Bekijk Kwaliteiten en ontwikkeling. Vergelijk daarna de rol en de looneis met de ruimte in je selectie en je begroting.',
         'Mees wil spelen. Voor vier jaar als sleutelspeler staat € 1.125 per week ingevuld. Dat is € 58.500 loon per volledig seizoen. Het tekengeld is € 6.000.',
         'Profiel van Mees met de voorwaarden voor een eerste profcontract.'),
    ]),
    ('Spelers en speeltijd', [
        ('gidsKaart', 'Je speler leren kennen', 'Selectie / Spelers / Kies een speler / Kwaliteit',
         'Vergelijk de vier eigenschappen en controleer de fitheid. Tik op Wedstrijden om te zien wat de speler op het veld heeft laten zien.',
         'Boaz Kuipers is volledig fit. Zijn conditie van 87 is zijn hoogste eigenschap. De 79 bovenaan is zijn basisrating.',
         'Spelerskaart van Boaz Kuipers met profiel, fitheid en vier eigenschappen.'),
        ('gidsGlijden', 'Het bereik inschatten', 'Selectie / Spelers / Kwaliteit / Hoe ver glijdt zijn schijf?',
         'Vergelijk volle en halve kracht. Het witte streepje stelt één veldlengte voor. De afstanden gelden als de schijf onderweg niets raakt.',
         'Boaz haalt op volle kracht 107% van het veld en op halve kracht 39%. Zolang hij meespeelt, draagt hij 1,99 seconde bij aan de bedenktijd per beurt.',
         'Twee balken voor de glijafstand met daaronder de bijdrage aan de ploegklok.'),
        ('gidsBelofte', 'Minuten bespreken', 'Selectie / Kleedkamer / Gesprek / Speeltijd',
         'Vraag hoeveel minuten de speler wil afspreken. Bespreek eventueel een tegenvoorstel. Kies Ik beloof het alleen als je de afspraak wilt maken.',
         'Het concept voor Boaz is 197 minuten in drie beschikbare duels. Je kunt ook zeggen dat je geen basisplaats kunt garanderen of het gesprek uitstellen.',
         'Drie mogelijke antwoorden in het gesprek over speeltijd met Boaz.'),
    ]),
    ('Contract verlengen', [
        ('gidsRol', 'Ruimte voor een rol bepalen', 'Selectie / Contracten / Verlengen / Hoeveel kan hij spelen?',
         'Vergelijk de minuten voor de gekozen rol met de afspraken die al gelden. Per speler telt de hoogste afspraak. Oefenduels tellen hier niet mee.',
         'De rol van sterspeler vraagt voor Boaz gemiddeld 71 minuten per wedstrijd. Voor het vijftal zijn dan gemiddeld 367 van de 450 minuten toegezegd.',
         'De rol van sterspeler met het verwachte aandeel en de totale toegezegde speeltijd.'),
        ('gidsTegenbod', 'Het tegenbod vergelijken', 'Selectie / Contracten / Verlengen / Gesprek',
         'Lees welke voorwaarden de zaakwaarnemer aanpast. Kies Ik neem dit over om het tegenbod als nieuw concept in te vullen.',
         'Het weekloon gaat van € 10.500 naar € 12.800. Het tekengeld van € 7.000 en de premie van € 12.000 per doelpunt blijven gelijk.',
         'Je bod en het tegenbod naast elkaar met het gewijzigde weekloon gemarkeerd.'),
        ('gidsVerlenging', 'De verlenging bevestigen', 'Selectie / Contracten / Verlengen / Akkoord',
         'Controleer het afgesproken pakket en de einddatum. Ik verleng dit contract is bindend. Je kunt ook meer bedenktijd vragen.',
         'Boaz gaat akkoord met één extra jaar tot en met 24 december 2028. Het nieuwe weekloon van € 12.800 gaat bij ondertekening in.',
         'De zaakwaarnemer bevestigt het akkoord. Onder de voorwaarden staan vier keuzes.'),
    ]),
    ('Spelers zoeken', [
        ('speler', 'Een kandidaat bekijken', 'Transfers / Markt / Kopen / Kies een speler',
         'Bekijk zijn contract, de geschatte rating en de vraagprijs. Open Kwaliteiten of Scoutadvies voor je een bod overweegt.',
         'Boubacar Soumah heeft nog één seizoen bij Lille. De scout schat hem op 73–78. De club vraagt € 7.991.000.',
         'Profiel van Soumah met opties voor kopen, huren en scouting.'),
        ('quality', 'De schatting lezen', 'Transfers / Markt / Spelersprofiel / Kwaliteiten',
         'Bekijk het geschatte potentieel en het vertrouwen in de raming. Open Over een jaar voor de verwachting op kortere termijn.',
         'Voor Soumah ligt de mogelijke piek tussen 70 en 82. Het vertrouwen in de raming is 59%. Zijn werkelijke ontwikkeling kan buiten die marge vallen.',
         'Potentieel, vertrouwen en verwachte ontwikkeling over een jaar.'),
        ('compare', 'Met je selectie vergelijken', 'Transfers / Markt / Spelersprofiel / Vergelijken',
         'Kies bij Vergelijk met een speler uit je eigen selectie. Let behalve op de rating ook op het profiel.',
         'Soumah is een regisseur met een geschatte rating van 73–78. Kuipers is een loper met rating 79. Welk profiel ontbreekt in je elftal?',
         'Twee kolommen vergelijken Soumah met Boaz Kuipers.'),
        ('gidsProefveld', 'Een proefschot nemen', 'Transfers / Markt / Vergelijken / Vergelijk proefschot',
         'Kies een schot en trek de gemarkeerde schijf terug. Met Terug naar vergelijking bekijk je de spelers weer naast elkaar.',
         'Bij het vrije schot starten beide spelers volledig fit. Voor de kandidaat gebruikt het spel de schatting van je scout.',
         'Het proefveld markeert een schijf met een gele ring. Bovenaan kun je het type schot kiezen.'),
    ]),
    ('Scouting en loopbaan', [
        ('scouting', 'Het scoutadvies wegen', 'Transfers / Markt / Spelersprofiel / Scoutadvies',
         'Open Past hij in onze basis? en Hoe zeker ben je? om de verwachting van de scout te beoordelen.',
         'De scout beschikt over 70% informatie en verwacht een basisrol. De 952 minuten in veertien duels zijn een raming. Je hebt nog geen speeltijd beloofd.',
         'Scoutingrapport met rol, minutenraming en uitklapbare vragen.'),
        ('stats', 'Wedstrijden terugvinden', 'Transfers / Markt / Spelersprofiel / Wedstrijden / Cijfers',
         'Kies de periode. Bekijk de clubstatistieken en de officiële interlands apart.',
         'Voor Soumah zijn in de getoonde periode nog geen clubduels geregistreerd. De nullen gelden voor de gekozen periode.',
         'De periodekeuze staat boven aparte cijfers voor club en land.'),
        ('clubs', 'Eerdere clubs bekijken', 'Transfers / Markt / Spelersprofiel / Transfers / Clubs',
         'Bekijk Transfers en huur voor eerdere overstappen. Kijk bij Clubgeschiedenis waar de speler nu onder contract staat.',
         'Bij Soumah staat Lille als huidige club. In deze carrière zijn nog geen overstappen of clubduels voor hem geregistreerd.',
         'Clubgeschiedenis van Soumah met Lille als huidige club.'),
    ]),
    ('Huren en verhuren', [
        ('loan', 'Een korte huur afwegen', 'Transfers / Markt / Spelersprofiel / Huren',
         'Controleer de terugkeerdatum en je aandeel in het weekloon. Bekijk ook wie de huur tussentijds mag stoppen.',
         'Soumah keert op 29 september terug. PSV zou € 505.000 huursom en bij 100% van het loon € 11.600 per week betalen. Er is geen koopoptie.',
         'Huur van Lille met terugkeerdatum, loonaandeel en huursom.'),
        ('gidsHuurvoorwaarden', 'Afspraken bij huur kiezen', 'Transfers / Markt / Huren / Speelbelofte',
         'Vul een percentage in voor officiële duels of kies 0 voor huur zonder speelbelofte. Lees ook de voorwaarden voor opzeggen en terugbetalen.',
         'Bij Gustavo Oliveira staat 76% van de inzetbare minuten ingevuld. Hier kan de verhuurder hem bij eigen blessures terughalen. De afgesproken vergoeding is € 0.',
         'Huurvoorwaarden voor Gustavo met speelbelofte, teruggave en extra voorwaarde.'),
        ('gidsWachten', 'Een huurverzoek volgen', 'Transfers / Huur / Kies je openstaande voorstel',
         'Lees wat je bij akkoord zou betalen. Wil je het voorstel niet langer laten staan, kies dan Huurvoorstel intrekken.',
         'Dit voorstel voor Gustavo kost bij akkoord € 170.000 plus € 6.050 per week. Beide clubs kunnen onder de getoonde voorwaarden opzeggen. Er is nog geen geld gereserveerd.',
         'Het uitgaande huurvoorstel met de keuzes Sluiten en Huurvoorstel intrekken.'),
        ('gidsOntvangen', 'Een verzoek om uitleen beoordelen', 'Inbox / Actie nodig / Huurvoorstel',
         'Bekijk vanuit de uitlenende club de huursom, je resterende loonkosten, de speelbelofte en het opzegrecht. Controleer de reactiedatum.',
         'In dit andere voorstel wil PSV Gustavo van Sporting CP huren voor € 303.000. PSV betaalt de helft van zijn loon. Alleen Sporting kan hier bij te weinig speeltijd opzeggen.',
         'Sporting CP krijgt van PSV een voorstel voor Gustavo met een reactietermijn tot 12 juli.'),
        ('huurTerug', 'Een speler terughalen', 'Transfers / Huur / Huurcontract / Terughalen',
         'Controleer eerst de terugbetaling, de opzegvergoeding en de kas die overblijft. Na bevestiging stopt de huur meteen.',
         'PSV wil Wout de Vries terughalen voordat hij inzetbaar was in een officieel duel van Mainz 05. Hier betaalt PSV € 426.000 huursom terug, plus € 2.000 vergoeding. Samen € 428.000.',
         'Terughalen van Wout de Vries met de kosten voor PSV.'),
    ]),
    ('Bod en contract', [
        ('bod', 'De club een bod doen', 'Transfers / Markt / Spelersprofiel / Transferbod / Bod',
         'Vul Jouw bod in stappen van € 1.000 in. Beslis of je de club een aandeel in de doorverkoopwinst biedt.',
         'Het voorbeeldbod van € 780.000 ligt ver onder de vraagprijs van € 7.991.000. Lille heeft dit bedrag nog niet geaccepteerd.',
         'Bod aan Lille met de vraagprijs, invoer voor het bedrag en doorverkoopwinst.'),
        ('contract', 'Het contract invullen', 'Transfers / Markt / Spelersprofiel / Transferbod / Voorwaarden',
         'Vul het weekloon en het tekengeld in. Laat Geen extra belofte staan als je niets extra wilt toezeggen.',
         'In dit voorstel krijgt Soumah € 9.052 per week en € 67.000 tekengeld. Open Kosten van het voorstel om je aanbod na te lopen.',
         'De persoonlijke voorwaarden met weekloon en tekengeld.'),
        ('gidsAfspraak', 'Een belofte overwegen', 'Transfers / Markt / Transferbod / Voorwaarden / Belofte bij ondertekening',
         'Bekijk wat de afspraak inhoudt en of er ruimte is voor die minuten. Laat Geen extra belofte staan als je niets wilt toezeggen.',
         'Bij Wout Kuipers zou Speeltijd bij deze rol een afspraak van 52 minuten in drie beschikbare duels betekenen. Jij kiest wie speelt. Een gemiste afspraak kan het vertrouwen schaden.',
         'Een optionele speelbelofte voor Wout bij de rol van reserve.'),
        ('gesprek', 'Het voorstel bespreken', 'Transfers / Markt / Spelersprofiel / Transferbod / Gesprek',
         'Controleer de rol en de looptijd. Kies bij Wat wil je benadrukken? hoe je het voorstel wilt toelichten.',
         'In het concept staat een basisrol voor drie seizoenen. Het gesprek legt nog niets vast.',
         'Gesprek met de speler over de voorwaarden van het concept.'),
        ('controle', 'De kosten narekenen', 'Transfers / Markt / Spelersprofiel / Transferbod / Controle',
         'Tel het clubbod en tekengeld op. Vergelijk Direct te betalen met de kas na betaling. Houd ook rekening met het loon.',
         '€ 780.000 voor Lille plus € 67.000 tekengeld is € 847.000 direct. Dan blijft € 5.803.838 in kas. Het weekloon komt daar nog bij.',
         'Kostenoverzicht bij akkoord met de twee directe betalingen en de resterende kas.'),
    ]),
    ('Akkoord en betaling', [
        ('gidsAkkoord', 'Na een persoonlijk akkoord', 'Transfers / Markt / Transferbod / Gesprek',
         'Bekijk de geldigheidsduur en het pakket. Kies Ik controleer de betaling voordat je het bod aan de club verstuurt.',
         'Wout is akkoord met € 727 per week, € 3.000 tekengeld en € 1.234 per doelpunt. De transfer is nog open. Hij kan nog voor een ander bod kiezen.',
         'Persoonlijk akkoord met Wout Kuipers tot en met 11 juli met opties voor de volgende stap.'),
        ('gidsTermijnen', 'De betaling in termijnen controleren', 'Transferbod / Controle / Bij akkoord',
         'Tel het tekengeld op bij de eerste termijn. Kijk wanneer de volgende termijn vervalt en welk aandeel in de doorverkoopwinst is aangeboden.',
         'PSV betaalt bij akkoord € 131.000 plus € 3.000 tekengeld, dus € 134.000 direct. Op 6 juli 2027 volgt € 130.000. De transfersom zelf is € 261.000.',
         'De controle vermeldt de termijnbedragen, het tekengeld en de resterende kas.'),
        ('gidsBinden', 'Een bindend bod uitbrengen', 'Transferbod / Controle / Vandaag antwoord vragen',
         'Wil je direct een beoordeling, vink dan Vandaag antwoord vragen aan. Lees de bestaande lasten voordat je op Ik breng dit bod uit tikt.',
         'Het bod voor Wout is bindend voor drie seizoenen tegen € 727 per week. Een afwijzing, tegenbod of uitstel blijft mogelijk.',
         'De aangevinkte antwoordkeuze, de bindende biedknop en de bestaande lasten.'),
        ('gidsVoorbehoud', 'Een koper moet eerst verkopen', 'Transfers / Ontvangen / Bod onder voorbehoud',
         'Kijk of de koper al kan betalen. Zolang Verkoop controleren uitstaat kun je wachten, het bod afwijzen of een ander bod kiezen.',
         'Feyenoord biedt PSV € 2.200.000 voor Richard Muñoz. De koper moet eerst verkopen. Het bod is geldig tot en met 12 juli.',
         'Ontvangen bod met de melding dat de koper nog niet kan betalen.'),
    ]),
    ('Kalender en geld', [
        ('gidsOverboeking', 'Controleren wie betaalt', 'Kalender / Maand / Kies een betaaldag',
         'Volg de pijl van de betaler naar de ontvanger. Kies Bekijk de clubkas voor je financiële overzicht.',
         'Op 6 juli ontvangt Feyenoord € 800.000 van PSV voor Jens de Groot. De club betaalt zelf € 2.000 licentiekosten aan de bond.',
         'Agenda met licentiekosten en een automatisch te betalen transfertermijn.'),
        ('gidsBankdag', 'De banklasten inschatten', 'Kalender / Maand / Laatste dag van het seizoen',
         'Bekijk de raming voor de bank. Controleer welk deel aflossing is en welk deel rente. De stand van de lening en de roodstand kunnen nog veranderen.',
         'Op 24 december verwacht Feyenoord € 25.000 af te lossen en € 5.500 rente te betalen. Samen is dat € 30.500.',
         'De laatste kalenderdag toont de bankraming, de seizoensafsluiting en de laatste transferdag.'),
        ('gidsBetalen', 'Verder kijken dan deze maand', 'Bekijk de clubkas / Jaarplan, sponsors en publiek / Betaalkalender',
         'Lees welke bedragen binnenkomen en welke nog van je kas afgaan. Kijk ook naar de datums van volgend seizoen.',
         'Tussen 5 en 6 juli 2026 betaalt Feyenoord € 400.000 en ontvangt het € 800.000. Op 6 juli 2027 moet de club nog € 470.000 betalen aan PSV.',
         'Vier posten in de betaalkalender met plussen en minnen per datum.'),
    ]),
    ('Clubrelaties', [
        ('partnerZoek', 'Een partner zoeken', 'Transfers / Clubrelaties',
         'Vul de clubnaam in bij Talentontwikkeling. Controleer land en divisie voor je een club opent.',
         'Zoeken op AZ toont ook Lazio. Kies AZ uit Nederland als je de relatie tussen PSV en AZ wilt bekijken.',
         'Zoekresultaten voor AZ met clubs uit Nederland en Italië.'),
        ('partnerWacht', 'Een voorstel volgen', 'Transfers / Clubrelaties / AZ / Samenwerking voorstellen',
         'Bekijk na het versturen de antwoordtermijn. Je kunt een openstaand voorstel ook intrekken.',
         'PSV stelt een samenwerking tot en met seizoen 2 voor. AZ kan tot en met 12 juli antwoorden. De samenwerking is nog niet begonnen.',
         'PSV heeft een voorstel verstuurd en kan het nog intrekken.'),
        ('partnerUitnodiging', 'Een uitnodiging beoordelen', 'Transfers / Clubrelaties / AZ',
         'Bekijk bij een ontvangen voorstel de looptijd en open Wat telt mee? Kies daarna Akkoord gaan of Afwijzen.',
         'In dit aparte voorbeeld heeft AZ het initiatief genomen. PSV kan tot en met 12 juli reageren op samenwerking tot en met seizoen 2.',
         'Ontvangen voorstel van AZ met de keuzes Akkoord gaan en Afwijzen.'),
        ('partnerSamen', 'Een spelerstip openen', 'Transfers / Clubrelaties / AZ / Akkoord gaan',
         'Bekijk bij een actieve samenwerking de voorgestelde speler. Tik op Bekijk speler om zijn profiel te openen.',
         'AZ tipt de 19-jarige Dirk Hendriks bij PSV. Over elke huur beslissen beide clubs en de speler opnieuw. Verlengen kan in het laatste seizoen van de afspraak.',
         'De samenwerking met AZ loopt tot en met seizoen 2. Dirk Hendriks wordt voorgesteld.'),
    ]),
    ('Inbox en termijnen', [
        ('gidsInbox', 'Berichten met een deadline vinden', 'Menu / Inbox / Actie nodig',
         'Kies Actie nodig en bekijk de reactiedatum bij elk bericht. Tik op de uitnodiging die je wilt beantwoorden.',
         'Heracles heeft twee uitnodigingen. De Graafschap wil samenwerken en ADO Den Haag stelt een oefenduel voor. Voor beide is 12 juli de laatste dag.',
         'De inbox met twee openstaande acties, gesorteerd op urgentie.'),
        ('gidsBrief', 'Van bericht naar voorstel', 'Inbox / Actie nodig / Clubpartners',
         'Bekijk de afzender en de uiterste reactiedatum. Kies Bekijk clubrelaties om het voorstel te openen.',
         'Op 5 juli vraagt De Graafschap of Heracles wil samenwerken aan talentontwikkeling. De knop brengt je naar de clubrelaties. Je hebt dan nog geen antwoord gegeven.',
         'De uitnodiging van De Graafschap met een knop naar Clubrelaties.'),
        ('partnerBrief', 'Na een bericht reageren', 'Transfers / Clubrelaties / De Graafschap',
         'Open de club bij Clubrelaties en controleer wie het voorstel doet. Via Clubprofiel kun je de andere club bekijken.',
         'Hier speelt de trainer bij Heracles Almelo. De Graafschap vraagt om samenwerking tot en met seizoen 2. Heracles kan tot en met 12 juli reageren.',
         'Bij Heracles Almelo staat het ontvangen voorstel van De Graafschap open.'),
        ('partnerTermijn', 'De reactiedatum vinden', 'Kalender / Acties / Samenwerking met AZ',
         'Zoek de uitnodiging tussen je acties. Tik op Samenwerking bekijken om naar het voorstel te gaan.',
         'Voor de samenwerking met AZ is 12 juli de laatste dag. De datum van 18 juli hoort bij het oefenduel met FC Twente.',
         'Twee openstaande acties in de kalender, elk met een eigen vervaldatum.'),
        ('partnerVandaag', 'Op de laatste dag reageren', 'Overzicht / Verder',
         'Krijg je een herinnering? Kies Samenwerking bekijken om nog te reageren. Met Laten verlopen gaat de termijn voorbij.',
         'PSV kan op 12 juli nog antwoorden op het voorstel van AZ. Zonder antwoord vervalt de uitnodiging.',
         'Herinnering met de keuzes Samenwerking bekijken en Laten verlopen.'),
    ]),
    ('Samen verder of stoppen', [
        ('gidsDoor', 'Een samenwerking verlengen', 'Transfers / Clubrelaties / Kies je partner',
         'Open de clubrelatie in het laatste seizoen van de afspraak. Kies Verlenging voorstellen als je wilt doorgaan.',
         'PSV en Liverpool werken tot en met seizoen 2 samen. Liverpool tipt Fábio Cruz. Zijn verhuur blijft een aparte beslissing.',
         'De actieve samenwerking van PSV en Liverpool met knoppen voor verlengen en beëindigen.'),
        ('gidsVervolg', 'Een verlenging volgen', 'Transfers / Clubrelaties / Verlenging voorstellen',
         'Vergelijk de lopende afspraak met de gevraagde verlenging. Kies Voorstel intrekken als je alleen het verzoek wilt terugnemen.',
         'PSV wil doorgaan tot en met seizoen 3. Liverpool kan tot en met 12 juli reageren. De afspraak voor seizoen 2 blijft intussen geldig.',
         'De verlenging is verstuurd. Voorstel intrekken en Samenwerking beëindigen zijn aparte keuzes.'),
        ('gidsStop', 'De samenwerking beëindigen', 'Transfers / Clubrelaties / Kies je partner / Samenwerking beëindigen',
         'Lees wat er verandert. Bevestig met Samenwerking beëindigen of kies Terug als je de afspraak wilt houden.',
         'Na bevestiging delen Heracles en De Graafschap geen nieuwe kandidaten meer. Lopende huurcontracten blijven geldig.',
         'Het bevestigingsvenster voor het einde van een samenwerking.'),
        ('gidsHerstel', 'Opnieuw overleggen', 'Transfers / Clubrelaties / Kies de andere club',
         'Bekijk na het beëindigen de status en de eerdere ervaringen. Open Wat telt mee? voor meer uitleg.',
         'Bij Heracles en De Graafschap staat nu Geen samenwerking. Een andere selectie, nieuwe huurervaring of bestuurswissel kan aanleiding geven tot nieuw overleg.',
         'De clubrelatie na beëindiging met uitleg waarom er nu geen nieuw voorstel mogelijk is.'),
    ]),
    ('Op het veld', [
        ('gidsWedstrijd', 'De aftrap herkennen', 'Startscherm / Samen spelen / Naar de aftrap',
         'De gele pijl geeft aan wie aan zet is. Elke pijl wijst naar het doel van de tegenstander. Je herkent de uitploeg aan de lichte, effen ring.',
         'De stand is 0–0. Kijk bovenaan wie aftrapt. Onderaan vind je Tactiek en Pauze. Naast de wisselknop staan de resterende wissels van beide ploegen.',
         'Het veld bij de aftrap met vijf spelers per team en de bal op de middenstip.'),
        ('gidsTactiek', 'De ploegen vergelijken', 'Wedstrijd / Pauze / Wedstrijdanalyse',
         'Vergelijk de spelers die nu op het veld staan. Kijk naar fitheid, vrij bereik en de ploegklok.',
         'Beide vijftallen zijn hier volledig fit. De ploegklok geeft aan hoeveel tijd de spelers samen per nieuwe beurt hebben bij deze fitheid.',
         'De wedstrijdanalyse zet beide teams naast elkaar met daaronder de opstelling.'),
        ('gidsOpstelling', 'Je volgende aftrap voorbereiden', 'Wedstrijd / Tactiek',
         'Kies een formatie voor de volgende aftrap na een doelpunt of de rust. Controleer de gekozen ploeg en let op de klok. Die loopt door.',
         'Bij Actief staat Eigen vorm. Er staat nog geen wijziging klaar. Je kunt bijvoorbeeld Laag blok of Verdedigend kiezen.',
         'Opstelling voor de volgende aftrap met een keuze uit formaties en een knop Klaarzetten.'),
    ]),
]


STYLE = """
:root{color-scheme:dark;--bg:#081625;--deep:#06111e;--edge:#284056;--text:#f2f7ff;
 --dim:#afc3d6;--mint:#69f1d2;--active:#133b40;--panel:#112337;--gold:#ffda90}
*{box-sizing:border-box}
body{margin:0;color:var(--text);background:var(--bg);font:1rem/1.5 system-ui,sans-serif}
a{color:inherit;text-decoration:none}
button,input{color:inherit;font:inherit;min-width:0}
button,summary{cursor:pointer}
a,button,summary,input{touch-action:manipulation}
button,.button{border:1px solid var(--edge);background:#193149;border-radius:.72rem;
 display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.55rem .95rem;
 font-size:.94rem;font-weight:650;gap:.45rem}
button:hover,.button:hover{border-color:var(--mint)}
a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{
 outline:3px solid var(--gold);outline-offset:3px}
h1,h2,h3,p,ol,ul,figure{margin:0}
button:disabled{opacity:.55;cursor:default}
[hidden],.js-only{display:none!important}
.js .js-only:not([hidden]){display:flex!important}
.skip{position:absolute;top:-8rem;left:.6rem;z-index:10}
.skip:focus{top:.6rem}
header{background:#0d2032;border-bottom:1px solid var(--edge)}
.wrap{max-width:81rem;padding:0 clamp(.8rem,3vw,2.4rem);margin:auto}
.brand,.row,.keys,.shot,.pair,.route,.name,.title{display:flex;align-items:center}
.brand,.title,.shot,.keys{justify-content:space-between;gap:.72rem;flex-wrap:wrap}
.brand{padding-block:1rem}
.brand small,.flag,.kicker,nav h3,.note strong{font-weight:750;font-size:.73rem;letter-spacing:.11em;text-transform:uppercase}
.brand small,.kicker,.note strong{color:var(--mint)}
.name{gap:.9rem}
h1{font-size:clamp(1.2rem,2.5vw,1.56rem);letter-spacing:-.03em;line-height:1.16}
.pitch{display:block;width:2.9rem;aspect-ratio:1.32;border:2px solid currentColor;border-radius:.38rem;
 color:var(--mint);background:linear-gradient(90deg,transparent 48%,currentColor 48% 52%,transparent 52%);
 display:grid;place-items:center;transform:rotate(-8deg)}
.pitch:before{content:"";width:.83rem;height:.83rem;border:2px solid currentColor;border-radius:50%}
.flag{color:var(--dim);letter-spacing:.05em}
.guide{display:grid;grid-template-columns:16.5rem minmax(0,1fr);gap:clamp(1rem,3vw,3rem)}
details{align-self:start;position:sticky;top:.7rem;max-height:calc(100dvh - 1.4rem);margin-block:1rem;
 background:#0d1e30;border:1px solid var(--edge);border-radius:1rem;overflow:auto;scrollbar-color:#466276 #0d1e30}
summary{display:none}
.menu{padding:.8rem}
.filter{position:sticky;top:0;background:#0d1e30;padding:.5rem 0 .45rem;flex-direction:column;z-index:1}
.filter label{font-size:.875rem;font-weight:650}
.row{margin:.5rem 0 .4rem;gap:.6rem}
#zoek{width:100%;height:44px;background:var(--deep);border:1px solid #496883;border-radius:.65rem;
 padding:.5rem .7rem}
#zoek::placeholder{color:var(--dim)}
#wis{min-width:44px;padding:0}
#hits,.sub{color:var(--dim);font-size:.84rem}
nav h3{margin:.78rem .45rem .32rem;color:var(--dim)}
nav a{min-height:44px;display:grid;grid-template-columns:1.65rem 1fr;align-items:center;
 font-size:.905rem;line-height:1.32;padding:.53rem .5rem;border-radius:.62rem;font-weight:530;scroll-margin-top:8.6rem}
nav a span{color:var(--dim);font-variant-numeric:tabular-nums;font-size:.8rem}
nav a:hover{background:#18344c}
nav a[aria-current],nav a[aria-current] span{color:var(--mint)}
nav a[aria-current]{background:var(--active);font-weight:710;box-shadow:inset 3px 0 var(--mint)}
main{min-width:0}
article{display:grid;grid-template-columns:minmax(0,1fr) minmax(18rem,43%);gap:1.3rem clamp(1.3rem,3vw,3rem);
 grid-template-areas:'copy screen' 'keys screen';align-content:center;
 padding:1.65rem 0 2.4rem;min-height:calc(100dvh - 6rem);scroll-margin-top:1rem}
article+article{border-top:1px solid var(--edge)}
.js article{border:0}
.copy{grid-area:copy;align-self:end}
.title{padding-bottom:.9rem;color:var(--dim);font-size:.88rem;font-variant-numeric:tabular-nums}
.line{height:3px;background:var(--edge);border-radius:4px;overflow:hidden}
.line i{display:block;background:var(--mint);height:100%}
h2{font-size:clamp(1.8rem,3.35vw,3.05rem);line-height:1.09;letter-spacing:-.038em;
 margin:1.1rem 0 1.15rem;overflow-wrap:anywhere;outline:none}
.route{flex-wrap:wrap;list-style:none;padding:0;gap:.36rem .45rem;font-weight:640;line-height:1.36;
 font-size:.91rem;color:var(--mint)}
.route li+li:before{content:"›";display:inline-block;color:var(--dim);margin-right:.45rem}
.task{font-size:clamp(1rem,1.38vw,1.125rem);margin-block:1.25rem 1.5rem;line-height:1.58}
.note{background:var(--panel);border:1px solid var(--edge);border-radius:1rem;padding:1.1rem 1.2rem;
 font-size:.97rem;color:#deebf6}
.note strong{display:block;color:var(--gold);margin-block-end:.34rem}
figure{grid-area:screen;min-width:0;align-self:center;display:grid;justify-items:center;gap:.9rem}
figure img{display:block;width:auto;height:auto;max-height:min(780px,calc(100dvh - 11.6rem));
 max-width:100%;border-radius:.9rem;outline:1px solid #324c65;box-shadow:0 12px 35px #02070f88}
.shot{gap:.55rem;justify-content:center}
.shot button,.width{font-size:.83rem;padding:.4rem .67rem}
.width{color:var(--dim)}
.pair{gap:.25rem}
.pair button[aria-pressed=true]{color:var(--mint);background:var(--active);border-color:#3c897c}
.keys{grid-area:keys;align-self:start}
.primary{background:var(--mint);color:#082331;border-color:transparent}
.primary:hover{background:#a2ffe4}
.sub{margin:.1rem 0 1.4rem}
dialog{background:var(--bg);color:var(--text);border:1px solid var(--edge);padding:.6rem;border-radius:1rem;
 width:min(38rem,98vw);max-width:98vw;max-height:94dvh;overflow:auto}
dialog::backdrop{background:#000c}
dialog .row{justify-content:space-between;position:sticky;top:-.6rem;margin:0;
 background:var(--bg);padding:.45rem 0;line-height:1.2}
dialog img{width:100%;height:auto;display:block}
@media(min-width:951px) and (max-height:650px){figure img{max-height:650px}}
@media(max-width:950px){
 .guide{display:block;max-width:52rem}
 details{position:relative;top:auto;max-height:none;overflow:visible;margin:1rem 0 .3rem}
 summary{display:list-item;padding:.73rem 1rem;min-height:48px;color:var(--mint);font-weight:650}
 .filter{top:0}
 .menu{padding-top:0}
 article{min-height:auto}
 figure img{max-height:780px}
}
@media(max-width:660px){
 .brand{padding-block:.8rem}
 .flag{display:none}
 .name{gap:.7rem}
 .pitch{width:2.25rem}
 .pitch:before{width:.65rem;height:.65rem}
 .brand small,.kicker,.note strong{font-size:.68rem}
 article{display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:'copy' 'screen' 'keys';gap:1.05rem;
 padding:1rem 0 1.4rem}
 h2{margin:.8rem 0;font-size:1.79rem}
 .title{padding-bottom:.6rem}
 .task{margin:.9rem 0;line-height:1.48}
 .note{padding:.85rem 1rem;font-size:.93rem}
 .keys{width:100%}
 .button{padding:.55rem .7rem}
 .shot button{padding:.35rem .65rem}
 .sub{font-size:.8rem}
}
@media(forced-colors:active){
 nav a[aria-current],.pair button[aria-pressed=true]{outline:2px solid LinkText}
}
"""


SCRIPT = r"""
const one = (q, root=document) => root.querySelector(q);
const all = (q, root=document) => Array.from(root.querySelectorAll(q));
const toc=one('#toc'), mobile=matchMedia('(max-width:950px)'), zoek=one('#zoek');
const articles=all('article'), links=all('nav a'), zoom=one('dialog');
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const index=articles.map(item=>normal(one('.copy',item).innerText+' '+
 all('.route li',item).map(li=>li.textContent).join(' ')));
document.documentElement.classList.add('js');
function resize(){toc.open=!mobile.matches}
resize();
mobile.addEventListener('change',resize);
function filter(){
 const words=normal(zoek.value.trim()).split(/\s+/);
 let n=0;
 links.forEach((a,i)=>{
   const parts=index[i].split(/[^\p{L}\d]+/u);
   a.hidden=!words.every(word=>word.length===2?parts.some(k=>k.startsWith(word)):index[i].includes(word));
   if(!a.hidden)n++;
 });
 all('nav section').forEach(group=>group.hidden=!one('a:not([hidden])',group));
 one('#hits').textContent=n?(n===1?'1 route':n+' routes'):'Geen resultaat. Probeer een clubnaam of actie.';
 one('#wis').hidden=!zoek.value;
}
zoek.oninput=filter;
one('#wis').onclick=()=>{zoek.value='';filter();zoek.focus()};
zoek.onkeydown=e=>{
 if(e.key==='Enter')one('nav a:not([hidden])')?.click();
 if(e.key==='Escape'){
   if(zoek.value){e.preventDefault();one('#wis').click()}
   else if(mobile.matches){toc.open=false;one('summary').focus()}
 }
};
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!zoom.open&&e.target!==zoek&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();toc.open=true;zoek.focus();
 }
});
filter();
function size(figure,width){
 all('img',figure).forEach(img=>img.hidden=img.getAttribute('width')!==width);
 all('[data-width]',figure).forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.width===width)));
}
all('figure').forEach(figure=>{
 size(figure,one('img',figure).getAttribute('width'));
 all('[data-width]',figure).forEach(btn=>btn.onclick=()=>size(figure,btn.dataset.width));
 one('.zoom',figure).onclick=()=>{
   const img=one('img:not([hidden])',figure), target=one('img',zoom);
   target.src=img.src;target.alt=img.alt;
   one('#zoomheading').textContent=one('h2',figure.closest('article')).textContent;
   zoom.showModal();zoom.scrollTop=0;
 };
});
one('#close').onclick=()=>zoom.close();
function show(move){
 const current=articles.find(el=>el.id===location.hash.slice(1))||articles[0];
 articles.forEach((el,i)=>{
   el.hidden=el!==current;
   if(el===current)links[i].setAttribute('aria-current','page');
   else links[i].removeAttribute('aria-current');
 });
 if(mobile.matches)toc.open=false;
 const title=one('h2',current);
 document.title=title.textContent+' · Schermgids · Soccer Stars Leagues';
 if(move){
   window.scrollTo(0,0);
   title.focus({preventScroll:true});
 }
 const chosen=one('nav [aria-current]');
 if(chosen.hidden){zoek.value='';filter()}
 if(!chosen.hidden&&toc.open){
   const y=chosen.getBoundingClientRect().top;
   if(y<one('.filter').getBoundingClientRect().bottom||y+chosen.offsetHeight>toc.getBoundingClientRect().bottom)
     toc.scrollTop+=y-toc.getBoundingClientRect().top-toc.clientHeight*.55;
 }
}
addEventListener('hashchange',()=>show(true));
one('.skip').onclick=e=>{
 e.preventDefault();one('article:not([hidden]) h2').focus();
};
links.forEach(link=>link.addEventListener('click',e=>{
 if(link.hash===location.hash){e.preventDefault();show(true)}
}));
show(!!location.hash);
"""

HEADER = """<!doctype html>
<html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>Schermgids · Soccer Stars Leagues</title>
<style>""" + STYLE + """</style></head><body>
<a class="button skip" href="#inhoud">Naar de uitleg</a>
<header><div class="wrap brand">
<div class="name"><span class="pitch" aria-hidden="true"></span>
<div><small>Soccer Stars Leagues</small><h1>Schermgids</h1></div></div>
<span class="flag">Offline · mobiel</span></div></header>
<div class="wrap guide"><details id="toc" open>
<summary>Alle routes en zoeken</summary><div class="menu">
<div class="filter js-only" role="search">
<label for="zoek">Zoek in de gids</label><div class="row">
<input id="zoek" type="search" placeholder="Speler, club of actie" autocomplete="off" aria-controls="lijst">
<button id="wis" aria-label="Zoekopdracht wissen" hidden>×</button></div>
<span id="hits" role="status" aria-live="polite"></span></div>
<nav id="lijst" aria-label="Schermen per onderwerp">"""

FOOTER = """<p class="sub">Je ziet schermen uit het spel met verschillende voorbeeldsituaties.
Bedragen, namen en datums kunnen in jouw spel anders zijn.</p></main></div>
<dialog aria-labelledby="zoomheading"><div class="row"><strong id="zoomheading"></strong>
<button id="close" autofocus>Sluiten</button></div><img alt=""></dialog>
<script>""" + SCRIPT + """</script></body></html>"""

# Elke afbeelding wordt rechtstreeks in base64 ingesloten, zonder bewerking of andere spelgegevens.
SINGLE = {'partnerZoek':360, 'partnerWacht':360, 'partnerUitnodiging':360,
          'partnerSamen':360, 'partnerBrief':360, 'partnerTermijn':360,
          'partnerVandaag':360, 'huurTerug':320}
SUPPLEMENT = {row[0] for _, items in ROUTES for row in items if row[0].startswith('gids')}
SINGLE.update(dict.fromkeys(SUPPLEMENT,360))
EXTRA = {'partnerTermijn','partnerVandaag','huurTerug'} | SUPPLEMENT


def photo(folder, key, alt):
    pictures, controls = [], []
    for pixels in ([SINGLE[key]] if key in SINGLE else [360, 320]):
        file = folder / (key + ('' if key in SINGLE else str(pixels)) + '.png')
        png = file.read_bytes()
        if png[:8] != b'\x89PNG\r\n\x1a\n' or png[12:16] != b'IHDR':
            raise ValueError(f'{file} is geen PNG.')
        w,h = unpack('>II', png[16:24])
        if w!=pixels or h<w:
            raise ValueError(f'Controleer de schermafmetingen van {file} ({w} × {h}).')
        if key in SINGLE:
            controls.append(f'<span class="width">{w} px</span>')
        else:
            controls.append(f'<button data-width="{w}">{w} px</button>')
        source = b64encode(png).decode('ascii')
        pictures.append(f'<img width="{w}" height="{h}" alt="{escape(alt)} Beeld van {w} pixels breed." '
                        f'src="data:image/png;base64,{source}">')
    return ('<figure><figcaption class="shot js-only"><div class="pair" role="group" '
            'aria-label="Breedte van de opname">' + ''.join(controls) +
            '</div><button class="zoom" aria-haspopup="dialog">Vergroten</button></figcaption>' +
            ''.join(pictures)+'</figure>')


def make(folder, output):
    if output.suffix.lower() not in ('.html', '.htm'):
        raise ValueError('Kies een apart HTML-bestand voor de gids.')
    entries = [(group, *row) for group, items in ROUTES for row in items
               if row[0] not in EXTRA or (folder / (row[0]+'.png')).is_file()]
    n = len(entries)
    sections, pages = [], []
    for group,_ in ROUTES:
        items = ''.join(f'<a href="#{key}"><span>{j:02}</span>{escape(title)}</a>'
                        for j,(g,key,title,*_) in enumerate(entries,1) if g==group)
        if items:
            sections.append(f'<section><h3>{escape(group)}</h3>{items}</section>')
    for i,(group,key,title,path,task,example,alt) in enumerate(entries):
        route = ''.join(f'<li>{escape(k)}</li>' for k in path.split(' / '))
        prev = f'<a class="button" rel="prev" href="#{entries[i-1][1]}">‹ Vorige</a>' if i else '<span></span>'
        after = entries[(i+1)%n][1]
        next_label = 'Volgende ›' if i+1<n else 'Naar begin'
        pages.append(f"""<article id="{key}" aria-labelledby="kop-{key}">
<div class="copy">
<div class="title"><span class="kicker">{escape(group)}</span><span>{i+1:02} / {n}</span></div>
<div class="line" aria-hidden="true"><i style="width:{100*(i+1)/n:.2f}%"></i></div>
<h2 tabindex="-1" id="kop-{key}">{escape(title)}</h2>
<ol class="route" aria-label="Route in het spel">{route}</ol>
<p class="task">{escape(task)}</p>
<p class="note"><strong>In dit voorbeeld</strong>{escape(example)}</p>
</div>{photo(folder,key,alt)}
<div class="keys">{prev}<a class="button primary" rel="next" href="#{after}">{next_label}</a></div>
</article>""")
    body = '</nav></div></details><main id="inhoud" tabindex="-1">'
    html = HEADER + ''.join(sections) + body + ''.join(pages) + FOOTER
    output.write_text(html, encoding='utf-8')
    print(output, n, 'routes,', html.count('data:image/png;base64,'), 'opnamen')


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('map', type=Path)
    args.add_argument('uitvoer', type=Path)
    opt = args.parse_args()
    make(opt.map, opt.uitvoer)

