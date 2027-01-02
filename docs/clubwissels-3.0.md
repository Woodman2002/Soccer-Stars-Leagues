# Clubwissels in Soccer Stars Leagues 3.0

De oude startlijst telde precies één Oxford United, Plymouth Argyle en Mirandés. Geen van de drie vervangers kwam erin voor. De nieuwe lijst telt 272 clubs. Engeland en Spanje houden elk vier divisies van acht clubs en twee wachtkamerclubs, net als de zes overige landen.

| Nieuwe club | Oude club in bestaande spellen | Nummer nieuw / oud | Rating en beginreputatie | Stadion | Plaatsen in het spel |
| --- | --- | --- | ---: | --- | ---: |
| Ipswich Town | Oxford United | c900066 / c66 | 69 | Portman Road | 30.500 |
| Hull City | Plymouth Argyle | c900067 / c67 | 69 | MKM Stadium | 25.500 |
| Deportivo La Coruña | Mirandés | c900133 / c133 | 70 | ABANCA-Riazor | 32.500 |

## Startniveau en identiteit

Een SSL-divisie telt acht clubs. De derde divisie omvat daardoor de plaatsen 17 tot en met 24. De drie promovendi beginnen daar. Hun plaats sluit aan bij de [Engelse promoties](https://www.premierleague.com/en/news/4673099/the-202627-premier-league-season-officially-starts), de [Spaanse promoties](https://www.laliga.com/noticias/laliga-da-la-bienvenida-a-los-siete-clubes-ascendidos-para-la-temporada-2026-27) en de onderlinge kracht in [Engeland](https://clubelo.com/ENG) en [Spanje](https://clubelo.com/ESP). De ratings zijn redactionele keuzes binnen de schaal van het spel. Alleen de drie nieuwe clubs hebben een nieuwe sterkte gekregen.

* Engeland heeft in divisie 3 achtereenvolgens West Ham 75, Wolves 74, Sunderland 74, Coventry City 71, Southampton 70, Ipswich Town 69, Hull City 69 en Middlesbrough 67. Burnley en West Brom schuiven naar divisie 4. Derby County en Watford gaan naar de wachtkamer. Bij de gelijke rating van Burnley en Middlesbrough blijft Middlesbrough in divisie 3.
* Spanje heeft in divisie 3 Levante 72, Elche 72, Getafe 71, Almería 71, Racing Santander 70, Deportivo La Coruña 70, Las Palmas 69 en Eibar 67. Real Oviedo schuift naar divisie 4.

De keuzelijsten sorteren een kopie per land en divisie op aflopende rating. Gelijke ratings behouden hun onderlinge volgorde. De volgorde waarin de motor zelf clubs aanmaakt blijft intact. Promotie, degradatie, inschrijving en kwalificatie blijven volgens de bestaande regels verlopen.

Ipswich en Norwich delen de East Anglian derby. Deportivo en Celta spelen [O Noso Derbi](https://www.laliga.com/en-GB/news/far-more-than-just-three-points-at-stake-in-onosoderbi). Hull en Leeds zijn streekgenoten in Yorkshire. Leeds behoudt de bestaande hoofdrivalen. De verbindingen werken in beide richtingen. De Derbi del Ebro van Mirandés en Zaragoza blijft beschikbaar wanneer die clubs daadwerkelijk in de carrière voorkomen.

De historische clubpunten hebben hetzelfde ijkjaar als die van de overige 269 clubs. De [berekening](archief/clubwereld.md) gebruikt de eindstanden van 2023/24 en 2024/25. Ipswich eindigde tweede op niveau twee en daarna negentiende op het hoogste niveau. Hull werd zevende en eenentwintigste op niveau twee. Deportivo won zijn groep op niveau drie en werd vervolgens [vijftiende op niveau twee](https://deportivo-la-coruna.com/season/season-2024-25). Ipswich telt een landstitel en de UEFA Cup, Deportivo één landstitel. De latere promoties zijn meegewogen bij de keuze van het beginniveau. De historische gegevens geven geen wedstrijdvoordeel.

## Stadions en clubkas

De broncapaciteiten zijn [30.311](https://stadiumdb.com/stadiums/eng/portman_road), [25.586](https://stadiumdb.com/stadiums/eng/kc_stadium) en [32.490](https://www.rcdeportivo.es/es/estadio-abanca-riazor). Ook voor deze clubs werkt het spel bij de start met vakken van 500 plaatsen. Onderhoud, verhuur, bezetting en kaartverkoop gebruiken de werkelijke spelcapaciteit. Een bestaande carrière houdt haar eigen gebouwen, uitbreidingen en bedragen.

De algemene berekening van inkomsten, verplichtingen en de stand van het vorige seizoen bepaalt de openingskas. Voorbeelden in euro uit twee verschillende nieuwe carrières zijn hieronder opgenomen. Het zijn geboekte bedragen. Andere startwerelden kunnen andere bedragen hebben.

| Club | Wereld 23901 | Wereld 23902 |
| --- | ---: | ---: |
| Ipswich Town | € 46.661 | € 715.612 |
| Hull City | −€ 293.200 | € 927.981 |
| Deportivo La Coruña | € 1.011.174 | € 1.358.490 |

In wereld 23901 stond bij Hull op dag 18 nog loon open. De club ontving € 217.008 aan seizoenkaarten en verkocht op dag 20 de trainingsvoorziening voor € 95.000 en de scoutingvoorziening voor € 63.000. De verkoop kost de club ook de bijbehorende faciliteiten. Er is geen specifieke aanvulling van de clubkas.

## Clubwapens en oude wedstrijden

De aangeleverde ontwerpen zijn vergeleken met de vectorversies voor [Ipswich](https://icosix.com/svg/1092/ipswich-town), [Hull](https://icosix.com/svg/1091/hull-city) en [Deportivo](https://icosix.com/svg/1061/deportivo-de-la-coruna), met bronvermelding [Football Logos](https://football-logos.cc/). Deze zijn met behoud van verhoudingen en transparantie op 128 bij 128 pixels opgeslagen als WebP, in het formaat van de andere clubwapens. De emblemen behoren aan hun respectieve rechthebbenden. Het spel haalt tijdens gebruik geen beelden van deze websites op.

De nieuwe nummers zijn apart gekozen. De drie oorspronkelijke nummers blijven bekend bij het lezen van een oude carrière, eigen competitie, vriendenbeker of onderbroken wedstrijd. Zo blijft ook de identiteit van een in die carrière zelf opgerichte club onafhankelijk van een gelijknamige nieuwe club. De speler hoeft niets om te zetten.

## Controles

De [financiële controle](meting-3.0/clubwissels/README.md) beschrijft de twee startwerelden tot en met dag 35 en bevat de bedragen per club. De 544 wedstrijden zijn gespeeld vóór de korte scorebordnamen zijn toegevoegd. De wedstrijdcode bleef gelijk. De twee nieuwe openingen en de kascontroles zijn herhaald met de bijgewerkte versie. De afrondingsafwijking bij de krediettoets van Burnley staat apart in de meting.

* `tests/clubwissels49.py` controleert alle 40 lijsten en start, bewaart en hervat een carrière bij elk van de drie clubs. De controle bekijkt het clubwapen, de stadionnaam, het aantal plaatsen, de zoekfunctie en beide richtingen van elke derby.
* `tests/clubwissels49.test.mjs` vergelijkt de twee clublijsten, speelt voorronde en bekerduels en controleert registratie en de verdeling van competitieplaatsen. Aparte proeven met opgegeven eindstanden toetsen promotie, degradatie en Europese toewijzing. De ingeschreven bekerwinnaars spelen een echt Europees duel. De proef met een te kleine selectie toetst of het ticket doorschuift. Bij elke nieuwe club wordt een ontvangen aankoopbod na herladen eenmaal afgewikkeld.
* `tests/clubmodi49.py` controleert de nieuwe keuzes buiten carrières met de uitgepakte ZIP. Het scorebord kiest waar nodig voor Ipswich, Hull en Deportivo. De volledige namen blijven beschikbaar. Het landentoernooi gebruikt uitsluitend nationale teams. De uitleg en het tactieklab hebben geen vrije clubkeuze.
* `tests/clubbehoud49.py` opent oudere spelstanden op hetzelfde webadres en importeert een afzonderlijke kopie. `tests/oprichterlogo49.py` controleert het opslaan van eigen ontwerpen en het teruglezen van twee oudere tegels met hetzelfde oprichtingsnummer in verschillende carrières.

De beoordeelde clubuitgave heeft SHA-256 `7d3d7cd41e6a2ec5ad461e0e0e8c465ae84661755c6be42d8f7164fa191bbb79`. Alle 19 pakketcontroles en 74 gerichte motortests slaagden. De 10 tests voor de clubwissels vallen binnen deze 74. Daarnaast slaagden de offline browserproeven, de 9 afzonderlijke proeven met aankoop en voorcontract en de scorebordcontrole op negen schermformaten. De browserproeven gebruiken aanraakbediening in Chromium. Een fysieke telefoon is hiermee niet getest. De brede regressietest van 3.0 wordt afzonderlijk bijgehouden.
