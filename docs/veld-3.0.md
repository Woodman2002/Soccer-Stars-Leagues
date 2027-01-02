# Bal, schijven en bediening in 3.0

De veldmotor gebruikt in alle drie de spelbundels dezelfde bron. De proeven hieronder veranderen geen bereik, nauwkeurigheid of uitslag. Voor de normale clubduels staan daarnaast de [vier veldverslagen](meting-3.0/veld/README.md) en [gekoppelde reeksen](meting-3.0/niveau.md) klaar.

## Afmetingen en grenzen

De actuele regels hebben nummer 10. Het speelvlak is 840 × 480. Tien schijven met straal 27 staan los van de bal met straal 10 en massa 0,68. Het doel is 172 breed en 62 diep, met palen van straal 4. Bij de bovenste paal van het linkerdoel ligt het middelpunt op (−4, 154). De binnenrand van het zijnet begint op y = 158. De onderkant is gespiegeld. De getekende positie van de vier palen, twee netten en vier hoeken is gecontroleerd in de aanroepen van de echte veldtekenaar. De ronde hoek van 44 is fysisch benaderd met raakvlakken om de vijf graden. Zelfs voor de buitenste lijn is de maximale afwijking tussen de rechte raakvlakken en de getekende boog minder dan 0,043 veldeenheid. De aanraking krijgt tot tien eenheden extra ruimte aan de rand van een schijf. Bij twee schijven krijgt het dichtstbijzijnde oppervlak voorrang. Een tik in de bal geeft geen nieuwe selectie.

Op de doellijn geldt de volledige bal. Met snelheid 120 in één stap precies één eenheid richting doel leverde een bal met nog 0,0001 eenheid te gaan geen goal op. Bij de exacte grens en 0,0001 verder was het wel een goal. De proef liep voor beide doelen. Het spel beëindigt de lopende actie bij een treffer. Dezelfde registratie nogmaals verwerken is ook in de klokproef uitgesloten.

Een terug te plaatsen schijf heeft een andere grens. Het middelpunt exact op de eigen doellijn blijft staan. Op 0,00001 erachter komt hij terug. Per zijde zijn 64 bezette borden getest met twee gelijktijdige terugzettingen, een derde schijf exact op de lijn, zeven andere schijven en de bal. Na opslag stonden dezelfde twee schijven vrij op de eigen helft. Opnieuw herstellen verplaatste niets. Elke andere positie en snelheid bleef gelijk.

## Impuls, inzet en massa

`tests/fysica49.test.mjs` vergelijkt een rechte en een schampende treffer in beide richtingen met kracht 1 en 99, massa 1 en 99, en 3,5%, 50% en 100% inzet. In die 48 situaties klopten de versnelling van de bal, het contactpunt, de impuls van beide lichamen en de gespiegeld gelijke eindposities. Massa verandert de startsnelheid niet. De lichtere schijf verliest bij contact meer snelheid, de zwaardere brengt de bal sneller op gang. De krachtkaart en de eerste snelheidsvector zijn los getoetst in `lancering46`.

| Rijdende schijf tegen stilstaande schijf bij snelheid 200 | Verplaatsing frontaal | Verplaatsing bij 41 eenheden dwarsafstand |
|---|---:|---:|
| Licht tegen zwaar | 17,37 | 7,81 |
| Zwaar tegen licht | 143,33 | 69,20 |

De twee richtingen gaven dezelfde afstanden. Voor een lichtgewicht is een lijn langs de verdediger voordeliger dan er dwars doorheen. Met kracht 1 kwam ook een korte actie van 3,5%, 4% en 5% tot stilstand binnen drie eenheden. Via de band kon dezelfde schijf een bal vanaf (282, 45) in beweging brengen.

## Wat gebeurt er bij een kettingbotsing?

Schijven op x = 220, 300 en 365. Bal op x = 410, alle vier op y = 380. De eerste schijf begon op snelheid 450. Waarden per seconde langs de horizontale as. In de eerste drie regels stond de geraakte schijf of bal bij het eerste contact stil. De snelheden na het contact zijn de waarden direct na de impuls, vóór de volgende wrijvingsstap.

| Stap | Contact | Binnenkomend | Uitgaand | Geraakt lichaam |
|---:|---|---:|---:|---:|
| 8 | Eerste tegen tweede | 427,43 | 59,84 | 367,59 |
| 11 | Tweede tegen derde | 358,90 | 115,72 | 374,12 |
| 14 | Derde tegen bal | 365,35 | 133,22 | 443,77 |
| 164 | Bal tegen rechterband | 241,60 | −118,38 | — |

De schijf verliest per stap (158 + 0,52 × snelheid) / 120, de bal (108 + 0,00046 × snelheid²) / 120, begrensd door de resterende snelheid. De laatste gemeten balsnelheid vóór stilstand was −0,8811. Na 293 stappen inclusief de bevestiging van stilstand stond de bal stil op x = 766,59. Geen enkele stap liet een energietoename of overlap zien. De eerste proef op y = 300 eindigde al bij een doelpunt. Beide varianten zijn nu afzonderlijk vastgelegd. De ingeklemde bal is in acht varianten onderzocht, inclusief bijna gelijktijdige treffers, omgekeerde objectvolgorde en exact gelijke begintijden.

## Tijdstappen en tekenen

| Situatie | Vaste stappen | Gebeurtenis | Tekenmomenten bij 30 / 60 / 90 / 144 Hz en trage frames |
|---|---:|---|---|
| Trage bal net langs de paal | 34 | Doel | 9 / 17 / 26 / 41 / 4 |
| Trage bal op de paal | 96 | Paal bij 14, daarna stil | 24 / 48 / 72 / 116 / 8 |
| Harde hoekkaats | 427 | Band bij 15 en 85, daarna stil | 107 / 214 / 321 / 513 / 38 |
| Bijna evenwijdig aan de band | 476 | Uitgerold | 119 / 238 / 357 / 572 / 44 |
| Tweemaal via de band | 216 | Band bij 28 en 117 en een doelpunt | 54 / 108 / 162 / 260 / 20 |

De proef levert synthetische tijdreeksen, waaronder een vastloper van 426 ms en één van 194 ms, aan een teller die de vaste stappen van het spel volgt. Op elk tekenmoment gebruikt de werkelijke veldtekenaar de balpositie van de laatste stap. De test vangt de canvasopdrachten af, ook bij rotatie, afwijkende pixeldichtheid en niet-gehele maten. De terugprojectie naar het veld verschilde minder dan 0,00000001 eenheid. Alle verplaatsingen en contacten per rekenstap, de doelbeslissing en de laatste snelheid kwamen overeen. Een beeld mag meerdere stappen omvatten. Dit meet geen werkelijk behaalde beeldsnelheid van een telefoon.

Oude opnamen en massa’s zijn gecontroleerd met `engine`, `goal-mouth`, `disc-mass`, `corners` en `rolling`. Daarbij zijn onder meer de oorspronkelijke openingsacties vanaf 32.24, een oudere tweede paal en twee volledige partijen plus strafserie uit 2.47 nagelopen. De mobiele proeven `oud_duel.py` en `hervat49.py` controleren de bijbehorende opslag en afspeelroutes.

## Met twee vingers richten

Eén probleem had twee oorzaken. Na het bijsturen naast een schijf of het trekken vanuit vrije ruimte verwerkte de invoer de kleine beweging van de duim bij het optillen als een nieuwe richting. De fijne instelling op de schijf had al een bescherming. Alle drie de manieren gebruiken nu dezelfde overdracht. Tot drie veldeenheden blijft de instelling behouden. Tussen drie en zes gaat deze geleidelijk over in bewust sturen. De gewone uithaal met één vinger houdt zijn directe besturing.

In Chromium ging op 320 × 568 een bedoelde hoek van 90,0° bij die overdracht naar 88,7°. Na de wijziging bleven 90,0° bij 76% en 180,0° bij 25% staan op 320 × 568, 390 × 844 en de twee omgekeerde afmetingen. Muis en aanraking gaven bij dezelfde horizontale beweging 53,59% inzet. Het zelfstandig loslaten van het tweede contact is in `overdracht49.py` één synthetisch pointerup-signaal tussen de via Chromium aangeboden bewegingen. Ook de gemeten actie na de overdracht is gecontroleerd. De aparte proeven `shot-input` controleren de andere loslaatvolgorde, derde aanraking, per ongeluk verloren registratie en annulering.

De proef in `schotmeting.py` rondde vijftig doelen af met 25 aanraak- en 25 muisbewegingen, inclusief een herstart, gecontroleerde afwijkingen en twee downloads. De fysieke Galaxy A36 en vijf mensen die elk vijftig keer richten zijn niet beschikbaar. De invoerproeven zijn geen schatting van menselijke vaardigheid.

## Doelpunten, tijd en reglement

In `speeltijd49.test.mjs` komen 80 combinaties voor. Van beide kanten schieten we in het eigen of het andere doel, rechtstreeks of via een andere speler, bij de aftrap of tijdens gewoon spel. Naast de gewone situatie testen we de laatste tik op 45, 90, 105 en 120 minuten. Een kopie na de eerste beweging speelt exact hetzelfde uit. Een aftrapgoal telt aan geen van beide kanten, ook niet via een tegenstander. Bij 36 klokproeven wordt een actie vóór de grens uitgespeeld, op of na de grens geweigerd. Als de beurt en de periode tegelijk eindigen, gaat de periode voor.

De heenwedstrijd en de return in `world/career` zijn in twaalf combinaties getest, waaronder 3–1 en 2–0 voor de andere thuisploeg. Het tweede duel gaat dan bij dezelfde totaalscore de verlenging in, ook als het ene team meer uitgoals heeft. De expliciet gekozen losse spelvariant met een beslissend doelpunt in de verlenging is apart gecontroleerd.

Het minimum bij aanvang is vijf. Bij vier volgt in de bekertest een reglementaire beslissing. Met een lege bank of na het gebruiken van beide wissels kan een ploeg na uitval nog doorspelen met vier of zelfs één speler. Een uitgevallen schijf kan niet meer bewegen. Bij nul eindigt het duel. De proeven `end-injury` en `substitution` testen onder meer of een medische registratie bij het eindsignaal ten onrechte een invalbeurt oplevert.

## Strafschoppen

Het spel bepaalt de volgende nemer en de uitleg op het scherm uit dezelfde volgorde van gerechtigde spelers. De nemer kan op de eigen beurt de resterende namen bekijken. De keeper ziet de lijst niet. De teller begint na de laatste speler opnieuw. De beslissende proef in de spelmotor vervangt eerst de oorspronkelijke speler. Na tien mislukte pogingen schiet de invaller raak, waarna de andere ploeg haar eigen poging krijgt. Bij 2–2 blijft de wedstrijdscore 2–2. De 1–0 in de serie staat apart. Beide aftraprichtingen en een tegenstander met slechts vier gerechtigde spelers zijn getest. De omgekeerde proef eindigt al na zes pogingen bij 3–0.

Met 198 combinaties van richting en duik en twee korte aanlopen bij uitputting zijn doelpunt, paal, redding, naast en gemist waargenomen. Tijdens iedere bewegende poging is een kopie volledig uitgespeeld. In de aparte aanraakproef `nemers49.py` in Chromium op 320 pixels bleven de keeperinstellingen verborgen na bevestiging. Na vijf rondes kreeg de eerste nemer opnieuw de beurt. Arsenal won in de eerste extra ronde met 1–0 na een 0–0. De uitslag is ontstaan uit invoer op het veld.

## Dezelfde invoer

In een eerste vergelijking week de fitheid na afloop af. Bij een gelijke stand na 90 minuten volgt een rustpauze voor de verlenging, bij een besliste wedstrijd eindigt het duel. Die pauze herstelt een deel van de fitheid. De herhaling in `niveau49.test.mjs` vergelijkt daardoor ook binnen dezelfde spelfase en halverwege een periode. De lancering, alle eindposities, inspanning en klok blijven gelijk wanneer verwachtingen of de stand veranderen. Bij dezelfde vervolgfase is ook de fitheid gelijk. Een wijziging van de echte kracht van de schutter levert wel een andere beginsnelheid op.

## Bal, vrije ruimte of speler

Na aantikken van schijf vijf werd in de mobiele proef een sleepbeweging vanaf de bal abusievelijk geïnterpreteerd als trekken vanuit vrije ruimte. De meter op 320 pixels ging naar 91%. Nu stopt die selectie op de bal. Een tegenstander kan voor informatie worden aangeraakt, maar krijgt geen ring voor een speelbare schijf. In `schijf49.py` is dat in twee richtingen op 320 × 568 en 390 × 844 getest, met de werkelijke oefening Vrije doelpoging. In elke opstelling volgden korte en volledige uithalen en terugschuiven naar nul. Bij verlaten waren de beurtenteller en beide rijen actiegegevens nul. Na offline opnieuw openen kwam één bewuste uithaal op 100% in beweging. Bij de eerste uitlezing was de oude opslagnaam voor een los duel gebruikt. De herhaling leest de aparte oefenwedstrijd.

`nemers49.py` opent de installatie twee keer offline, bij de eerste en de elfde poging tussen het kiezen van een duik en het doorgeven van het toestel. De hele seriestand, inclusief de vastgelegde duik en het aantal pogingen, bleef gelijk. De ontvanger zag de instellingen van de keeper niet.

## Veelbelovende uitkomsten die niet als bewijs tellen

De eerste controle met 960 losse duels vond 52 afwijkingen bij 128 herhaalde wedstrijden. De namen van de formaties bleven soms gelijk, de precieze coördinaten waren anders. `T.fixture` kent ieder duel een ander nummer toe. Dat gaat in de uitgangswaarde voor de voorbereiding van `C.matchFor`. Op alle 32 viertallen vielen de dertien afwijkende viertallen precies samen met andere coördinaten. In 59 van 80 startwerelden was de voorbereiding tussen ten minste twee varianten anders. De eerste losse reeks staat daarom in [spiegel-los.jsonl](meting-3.0/voor-tegenzet/spiegel-los.jsonl) als onderzoek naar de oorzaak. Zij telt niet als geïsoleerde vergelijking van spelersterkte. De eerdere vergelijking 2.48 met 3.0 gebruikte dezelfde duelnummers in beide versies. Daar blijft de vergelijking van dezelfde variant over versies heen bruikbaar.

In de nieuwe proef `node tools/niveaureeks.mjs 23901 80 gekoppeld` wordt per startwereld een duel voorbereid. Voor elke variant is dat hele paar gekopieerd. Alleen de controlewaarden worden gewijzigd. Voordat een uitkomst naar het bestand gaat, moet het ongedaan maken van die wijzigingen een identieke invoer opleveren. De trainers mogen op werkelijke verschillen reageren.

## Herhaling na de aangepaste verdediging

Op rondeworker `9f1c13a1` zijn tweemaal 960 duels van Roda tegen TOP herhaald met startwaarden 23901–23980. Bij [gelijke beginposities](meting-3.0/vast.md) veranderde het saldo per duel met gemiddeld +1,27 doelpunt bij de wisseling van 67 tegen 73 naar 73 tegen 67. Het 95%-interval op basis van hele startwerelden loopt van +0,85 tot +1,70. In 18 van de 80 werelden was het saldo slechter met het sterkere vijftal en in drie gelijk. Bij [vrije opstelling](meting-3.0/spiegel.md) was het gemiddelde verschil +1,17 met een interval van +0,75 tot +1,58. In 19 werelden was het saldo slechter en in één gelijk.

De [losse controle](meting-3.0/spiegel-los.jsonl) is hier herhaald op 16 startwerelden, dus 192 duels. Alleen de eerste combinatie in elke wereld gebruikt dezelfde voorbereiding als de gekoppelde proef. Bij die 64 duels kwamen ook de tussenstanden van het bord overeen. De andere 128 zijn geen extra onafhankelijke vergelijkingen. Zie ook de eerdere [vaste](meting-3.0/voor-tegenzet/vast.md) en [vrije](meting-3.0/voor-tegenzet/spiegel.md) opstellingen en de [afzonderlijke trainerproef](meting-3.0/trainer.md).

## Spelen, onderbreken en hervatten

De proef in `lijn49.py` meet de eerste en laatste aanraakcoördinaten die de browser aan het spel doorgeeft. De bedoelde trekbeweging van 8,5° en 72% inzet is in het veld teruggerekend uit de schermstand. Voor deze speler liggen de stappen 0,538922° uit elkaar. Alle zestien lanceringen kwamen uit op 8,622754°. De aanwijzing was 8,6° staand en 98,6° liggend, steeds gemeten vanaf de bovenkant van het scherm. Ook de absolute snelheid kwam overeen met de combinatie van fitheid, kracht en inzet. De controle gebruikt gesimuleerde aanraakpunten en muisbewegingen, zonder deelnemers.

Bij het terughalen van de vinger verdwijnen de pijl en het getal. Hetzelfde geldt bij focusverlies en een kwartslag draaien. De bedenktijd loopt tijdens het richten door. Het verschil tussen de verstreken speeltijd en de gebruikte richttijd is nul. De vergelijking na de drie onderbrekingen omvat de posities en snelheden, betrokken schijven, fitheid, tellingen, beurt en extra tijd. Na een pauze en offline laden volgde één geldige zet. In `schijf49.py` gaf ook een tik in de bal na een selectie geen schotgeluid. Het geluid kwam precies eenmaal bij het loslaten van een nieuwe geldige uithaal.

## De return met een tekort van twee doelpunten

`speeltijd49.test.mjs` begint bij een gecontroleerde stand van 1–0 in een return na 3–1 verlies. Beide trainers zien nog een tekort van één voor de thuisclub. Zonder extra goal valt de ploeg af. Een recht schot vlak voor het einde maakt 2–0 en dwingt de twee verlengingshelften af. De proef laat vervolgens de motor de hele strafschoppenserie spelen. Bij verwisselen van de clubs en aftrap eindigden de vier series in 4–2 na negen pogingen, 2–1 na negen, 3–4 na zestien en 2–3 na tien. Het aantal nog mogelijke pogingen is per beurt onafhankelijk bijgehouden.

## Opstellingen op het veld en in de film

Bij een uitwedstrijd tegen FC Twente in een kopie na 23 van 38 gespeelde bandzetten test `uitduel49.py` slepen, onmiddellijk terugdraaien, bewaren en laden, een aanpassing tijdens het duel, een gericht gespeelde treffer, aftrap en rust. De vijf paren coördinaten kwamen na teruglezen exact overeen. `vanbord49` controleert ook alle veertien uitgangsvormen en een asymmetrische invoer. In de film onder Schoten toont ‘Opstellingen bij zet’ voor beide clubs het daadwerkelijk ingegane plan en een eerder ingegaan plan als dat bekend is. Een privéconcept is geen gespeelde opstelling. De oude opname van een doorgeduwde verdediger wordt in `tactics` met en zonder de nieuwe opstellingsgegevens getoetst aan het oorspronkelijke archief. Beide houden dezelfde statistieken, maker en filminhoud.

De aparte proef `applijn49.py` installeert de uitgepakte ZIP in vier schone Chromium-profielen en sluit de netwerkverbinding vóór het openen van het zelfstandige venster. Op 320 × 568 en 844 × 390 leverden muis en aanraakemulatie na afbreken, draaien, pauze en herstart opnieuw dezelfde 8,622754° op met 72% inzet. Het geïnstalleerde venster is gecontroleerd met de weergavemodus van de browser. Voor toetsenbordbediening is ook de toets Enter op de terugdraaiknop beproefd in `snel44.py`. Dit is geen meting van een echte duim of van gebaren van Android.

## Laatste schot, geluid en uitslag

`tests/slotbal49.py` zet een wedstrijdkopie weg na de eerste stap van een echte uithaal. De zet kwam één tijdstap voor het verstrijken van de tweede helft los. De bal beweegt nog, de stand is 0–0 en voor deze keuze zijn al 40 van 40 kansvarianten raak. Het totaal wordt pas na de gespeelde actie geboekt. In de rechtstreekse afwikkeling en na offline laden wint Feyenoord van AZ met 1–0. De door Endri Kastrati geduwde tegenstander raakt de bal, Kastrati krijgt de goal op 90+1′. In beide staan de maker, de ene boeking van 1,000 xG, de periode, het schot en de film gelijk.

Bij de eerste installatie startte alleen het achtergrondgeluid. Het eindsignaal en de doelreactie waren nog niet gedecodeerd toen de laatste bal binnenviel. In de afzonderlijke reproductie ontbraken beide starts ook met een kunstmatig vertraagd audiobestand. De verwerking wacht nu alleen voor het betreffende geluid op het bestand en zo nodig het hervatten van de audiocontext. Het spel loopt door. Dezelfde geldigheidsduur als voor de eerste fluit geldt. Drie nieuwe installaties startten elk precies één slotfluit en één doelreactie. `audio.test.mjs` omvat ook uitdoelpunt, onderbreken, verborgen venster, te late media, tribune uit, geluid uit, ontoegankelijk bestand en een geschorste audiocontext. De meting telt gestarte buffers. Een luisteroordeel op een telefoon vraagt een apart toestel.

## Roda, Helmond en het verschil tussen positie en identiteit

De [Helmond-reeks](meting-3.0/helmond.md) bevat 192 duels plus de 192 naamswissels. In de afzonderlijke veldproef `tests/rodakaats49.mjs` staat Roda tegen TOP na tien zetten 0–1 achter. Bij zet elf raakt Maxime Durand de bal rond (504, 410). Na het bandcontact bij (540, 470) wordt het 1–1. Verplaats alleen de eerste verdediger van TOP van (553,23, 32) naar (784, 240). Dezelfde richting, kracht en spelers geven nu geen doelpunt. Opnieuw laten kiezen geeft bij dezelfde richting 61,29% in plaats van 73,03% inzet. Na de nieuwe zet is de stand nog 0–1.

De originele wedstrijd gaat zonder ingreep verder. `rodakaats49.py` opent de twee rollende acties met een onderbreking in de uitgepakte installatie. Via Pauze en Herhaling springt Vorig contact precies naar stap 53, de tweede aanraking met de bal, na 0,44 seconde. De uitgoal van Lars van der Heijden resulteert op de zestiende zet in 2–2. De bediening van de herhaling verandert geen stand, opstelling, klokverloop, volgende beurt of herkomst van de twee goals. Elke goal startte eenmaal de passende reactie. Deze proef draait zonder het extra geluidspakket.

## Wel of geen vrije lijn

Bij `ruimtekiezen49` blokkeert een verdediger op (400, 240) vanuit (300, 240) het hele directe schotvlak. Voor de tweede eigen schijf zijn in de slotkeuze zowel afschermen als terugspelen beschikbaar. Afschermen eindigt bij (60,66, 238,29) en laat de bal liggen. De gekozen snijbal gaat naar (74,68, 25,90) bij een eigen speler. Met dezelfde stukken en dezelfde klok kiest de trainer met vaardigheid 15 de vierde schijf en laat de bal liggen. Met 85 gebruikt hij de derde en schuift het spel naar de overzijde. Bij exact dezelfde eerste schotopdracht zijn richting, snelheid en eindstand van alle drie gelijk.

Bij alleen de massa van schijf twee op 20 of 90 gaat exact dezelfde uithaal bij gelijke beginsnelheid naar (151,30, 43,46) of (10,76, 60,35). Bij vrij kiezen past de trainer de beslissing ook daarop aan. Een afzonderlijk bord met de bal op (425, 240) geeft een dekkingsactie, hoewel de trainer een poging heeft bekeken. De proef verbiedt het lezen van toekomstige uitkomst, privéaanwijzingen, biedingen, spelerspotentie en eindstand met foutgevende getters. De beslisgegevens blijven buiten de carrière.

## Lezen, zoeken en uitvoeren

De 354 beslissingen in [de proef met vijf borden](meting-3.0/keuzes.jsonl) zijn herhaalbaar via `node tools/veldkeuzes49.mjs`. Hierbij is het bord steeds gelijk voor alle gehele leesniveaus 36 tot en met 96 en voor de eigen clubtrainer. De aanvullende controles veranderen trainersvaardigheden, fysieke massa of de verdeling over de spelers. Bij de massaproef wordt ook de werkelijke massa van het lichaam in de fysica ingesteld.

| Niveau | Begrote zoekruimte op de aftrap | Werkelijk bekeken varianten | Vervolglijnen na het antwoord | Eerste keuze |
|---|---:|---:|---:|---|
| Lerend | 17 | 23 | 0 | Hoek opzoeken |
| Gevorderd | 24 | 58 | 0 | Hoek opzoeken |
| Ervaren | 33 | 76 | 1 | Plaatsen |
| Sterk | 43 | 101 | 2 | Snijden |
| Expert | 52 | 118 | 3 | Snijden |

De zoekruimte bepaalt de eerste lijst. Uit kansrijke lijnen ontstaan extra uitvoeringsvarianten. Bij 52 komt de eerste zoekruimte op dit bord op 24 en wordt een extra groep snijhoeken onderzocht. Op dezelfde aftrap is het verschil van 51 naar 52 daarom 21 bekeken varianten. Bij 57, 69, 81 en 93 krijgt een extra vervolgzet aandacht. Dat zijn geen extra beurten. Een direct scorend schot kan de zoekactie eerder beëindigen. Op het bord met druk vóór de eigen achterhoede veranderde het aantal bekeken opties tussen 74 en 75 met 51. Het gaat om vertakkingen bij die stelling. De fijne waarneming zelf verloopt geleidelijk. De tijd op de klok en het belang van de wedstrijd beïnvloeden de beschikbare zoekruimte. Het verschil tussen de oefenniveaus wordt naast de keuzelijst uitgelegd en is getoetst op de uitgepakte site met `speelveld.py`. Een carrière gebruikt de eigen trainer en actuele spelers.

Een gelijkmatig vijftal van 70 of één speler van 98 met vier van 63 geeft dezelfde gemiddelde waarde. Op het open bord kiest de trainer in beide situaties de vrije tweede speler. De sterkere eerste speler is afgeschermd. Voor de tweede is de gekozen inzet 51,95% of 57,03%. In de gevoeligheidsproef blijven beide richtingen raak bij een verschuiving tot en met 1,5° naar beide zijden. Bij de scherpe kaats van Expert op het drukkere bord zijn alleen de centrale richting en de afwijkingen van 0,5° raak. Dat zegt hoe krap de lijn is. Het zegt niets over het richtvermogen van echte deelnemers. De [256 gelijkwaardige duels](meting-3.0/dekking.md) splitsen gelegenheid, inzet en afwerking.

## De kaats van de computer op het aanraakscherm

Met `tests/rodakaats49.mjs` is de situatie vóór de beurt van Maxime Durand uit Roda–TOP vastgelegd. De computer koos de vijfde schijf. In `tests/naspelen49.py` is dezelfde positie uit de Pages-ZIP offline geopend. Het script vertaalt de voorgenomen richting en inzet naar een aanraakpunt en beweging op het veld. De invoer gaat daarna via normale touch, zonder de uitvoer door een schot te vervangen.

| Scherm | Hoek op scherm | Werkelijke veldhoek | Inzet | Snelheid |
|---|---:|---:|---:|---:|
| 320 × 568 | 51,0° | 51,044776° | 73,02651% | 563,73174 |
| 390 × 844 | 51,0° | 51,044776° | 73,02650% | 563,73166 |
| 844 × 390 | 141,0° | 51,044776° | 73,02650% | 563,73163 |

Alle drie de keren raakte de bal de band, viel de gelijkmaker en volgde een aftrap. De hoek, de inzet en de snelheid bleven binnen de toleranties van respectievelijk 0,00000001 radiaal, 0,000001 en 0,001 vergeleken met de computerzet. Dit bewijst technische invoerbaarheid van de zet. Hoe vaak een mens hem zelf vindt en nadoet vergt een andere proef.

### Hoe gevoelig was de kaats?

In `tools/hoek49.mjs` zijn rond de uitgevoerde richting de afwijkingen −1,5°, −1°, −0,5°, 0°, +0,5°, +1° en +1,5° onderzocht zonder de speler of de echte wedstrijd te veranderen. De eigen richtstap van Durand was 1,343284°. De eerste twee pogingen kwamen uit op 49,701493° en misten. De middelste drie kwamen uit op 51,044776° en de laatste twee op 52,388060°. Alle vijf gingen erin. Met één verdediger op de schotlijn bleef dezelfde kaats bij 51,044776° steken op 0–1. De bijdragen van de schijf, band en tweede schijf zijn in de echte afwikkeling geregistreerd.

Wie dit zelf wil proberen kan in een herhaling de positie vóór het schot openen en de voorste schijf nog eens richten. Probeer daarna hetzelfde via de oefenstand met één verdediger voor het doel. De getoonde richting is afgerond op een tiende van een graad. Zoals ook in de rechte proef van 8,5° en op het veld bij 390 pixels ging er geen extra afronding naar die schermwaarde. De afstanden van 0,5–1,5° zijn uitsluitend een gevoeligheidsproef, geen schatting van menselijke vaardigheid. De werkelijke invoerproef op 390 was 51,0447761194°. De computer beschikt niet over extra stappen tussen de richtpunten.

Bij zes overwogen keuzes op dit bord leverden dezelfde zeven verschuivingen rond de voorgenomen richting respectievelijk 7, 7, 7, 5, 2 en 0 treffers op. Het spel houdt bij de keuze al rekening met de robuustheid van kansrijke schoten. De motor voert de eenmaal gekozen zet uit en kent geen tweede correctie op basis van de uitslag. De gegevens staan in [hoek.json](meting-3.0/hoek.json).

## Dubbele tik, afbreken en de beurtgrens

Bij de proef in `tests/gebaar49.py` is de wedstrijd met twee spelers op één toestel na opslaan en hervatten in een vaste vrije positie geopend. Twee tikken op dezelfde schijf werden gevolgd door twee sleepacties tot op één pixel van respectievelijk de linker- en rechterrand. Beide bereikten volle inzet en werden geannuleerd. Een derde uithaal bleef vastgehouden tot de beurt voorbij was. Op 320 × 568 was de rust inmiddels aangebroken, op 390 × 844 kon de uitploeg zelf richten. In beide gevallen bleef de score 0–0, bleven alle elf middelpunten staan, bleef de pagina op haar plaats en waren er geen schot, profiel of richtpijl meer actief.

Voor het tweede geval kwam de eerste beurt na aftrek van de reeds verbruikte tijd van de uitploeg op precies 1.162 stappen van 1/120 seconde. De grens is apart uit de oorspronkelijke spelers en rollen berekend met de echte klok. De eerste controleversie ging er ten onrechte van uit dat de optionele bevroren klokgrens in ieder opgeslagen duel staat. Een volgende proef probeerde het hele duel met oneindige afstanden als JSON door te geven. De uiteindelijke koppeling stuurt uitsluitend de geldige invoer van de klok door.

De aanvullende camera- en draaiproef in `tests/camera49.py` gebruikt een andere tab en bevriest de pagina terwijl de eerste aanraking nog loopt. Loslaten bij terugkeer triggert geen bal. De daaropvolgende bewuste uithaal telt precies eenmaal. Een scherm dat niet zichtbaar is, een echte pauze en een oefenvorm met onbeperkte richttijd zijn te onderscheiden van een lopende wedstrijdbeurt. De tests gebruiken een geëmuleerd aanraakscherm. Er is geen test met fysieke vingers of deelnemers in deze meting opgenomen.

## Korte tikken, precieze kaatsen en herhaling

De [controle van de afgifte](meting-3.0/veld/richten/README.md) volgt de keuze van een speler tot in de opgeslagen film. De tabellen splitsen waarneming, gekozen lijn en beweging bij loslaten uit. Er is ook een [nieuwe partij Real tegen Helmond](meting-3.0/veld/richten/README.md#opnieuw-zelf-gekozen-tegen-helmond) met zelf gekozen invoer en alternatieven die pas na afloop zijn berekend.
