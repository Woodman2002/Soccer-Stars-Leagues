# Soccer Stars Leagues 2.34 · Trainersprofiel en loopbaan

De update bouwt voort op de gecontroleerde versie 2.33.7 van GitHub `main` (basiscommit `b80e693572c736b7020c474a7adf1d362e44d006`). De ZIP is bedoeld voor Pages. Deze oplevering wijzigt de productieomgeving en de centrale tak niet.

## Beginnen en verder spelen

**Nieuwe carrière → Zonder club beginnen** maakt een vrije trainer aan. Je hebt geen werkgever, loon of verzonnen dienstverband. Open **Vacatures** om zelf te reageren of laat met **Verder** maximaal zeven speldagen verstrijken. Een belangrijke reactie kan het doorspelen eerder onderbreken. De functie van bondscoach blijft beschikbaar via de bestaande route.

Je kunt ook eerst een club kiezen. Bekijk het voorstel, klap **Premies en afspraken** open en kies **Aanpassen**, **Contract ondertekenen** of **Afwijzen en vrij blijven**. De eerste keuze voor een grote club levert na afwijzing geen hogere startersbeoordeling op. Een eigen naam en nationaliteit kun je in het profiel instellen.

Onder **Menu → Trainer** vind je de volgende schermen.

| Scherm | Wat je ermee kunt doen |
| --- | --- |
| Profiel en Cijfers | Bekijk je eigenschappen en onderbouwing. Filter de uitslagen op club, dienstverband en seizoen. |
| Loopbaan | Volg aanstellingen, vertrekredenen, klasseringen, prijzen en transferrecords. Een terugkeer telt als nieuwe periode. |
| Ranglijst | Vergelijk trainers, filter, zoek op naam of club en open het profiel. |
| Vacatures | Bekijk wie je volgt, toon interesse, maak je beschikbaarheid openbaar of solliciteer met een plan. |
| Gesprekken en Aanbod | Bespreek voorwaarden, vraag tijd, pauzeer of beëindig het gesprek en vergelijk voorstellen. |
| Contract | Bekijk de lopende en volgende overeenkomst. Vraag verlenging, zeg op per seizoenseinde of stap direct op. |
| Vermogen en Investeringen | Controleer loon, premies, schuldvorderingen, schikkingen, aandelen en kasmutaties. |

## Onderzoek en aanpassingen

### Trainerswereld

In drie starts van 2.33.7 met PSV (seeds 123, 555 en 91834) was de gemelde wereldwijde Nederlandse meerderheid niet reproduceerbaar. Wel stond bij alle 272 clubtrainers het land van de werkgever als herkomst. Daardoor waren ook alle trainers in Nederland Nederlands. Aan 87 bondscoaches ontbrak een herkomst. Bij de instroom kopieerden verschillende routes het clubland. De oude naamfunctie kon bij een ontbrekende landcode ongemerkt een Nederlandse naam geven.

De generatie trekt nu een achtergrond uit de bestaande landen- en migratiegegevens. Daarna kiest ze voor- en achternaam uit de bijbehorende naamgegevens. De trekking staat los van niveau, karakter en speelwijze. De club kan binnenlandse en buitenlandse trainers hebben. Een Nederlandse trainer kan dus ook een club in het buitenland leiden.

De bestaande acht kwaliteiten, de wedstrijdhistorie, de onderscheidingen en de dossiers per persoon blijven bestaan. Bij de eigen trainer worden onder meer tegenstand, beschikbare spelers, verwachtingen, groei van jonge spelers, gemaakte afspraken en de kosten en opbrengsten van aanwinsten gewogen. Bij weinig gegevens staat de beoordeling op voorlopig. Voor de onderbouwing tellen maximaal vier afgesloten seizoenen, met meer gewicht voor recent werk. Een dure aankoop op zichzelf levert geen hogere waardering op.

De persoonlijke cijfers tonen thuis en uit, competitie, winstpercentage met aantallen, goals, saldo, punten, reeksen en uitschieters. Oefenduels staan apart. Een stand na eventuele verlenging is de uitslag voor de balans. Een strafschoppenserie wordt apart bijgehouden. De hoogste koop- en verkoopsommen worden per seizoen en dienstverband bewaard als transacties tijdens die periode. Historische gegevens zonder herleidbare trainer of speelzijde worden niet alsnog aan iemand toegekend.

Voor het klassement tellen reputatie en vorm in een verhouding van 70/30. De ranglijst is tijdelijk in het geheugen beschikbaar. Een gewijzigde prestatie, prijs of aanstelling kan de weergave vernieuwen. De vacatureselectie vraagt de ranglijstpositie niet op. Clubs kijken onder meer naar prestaties in context, ervaring, stijl, relevante kwaliteiten, eerdere samenwerking en kosten. Reputatie en algemene kwaliteit kunnen nog invloed hebben op de loonindicatie. De bewegings-, schot- en botsingsberekeningen zijn ongewijzigd.

### Gesprekken en contracten

Een club kan een trainer volgen, informeel benaderen, uitnodigen, onderhandelen en een concreet voorstel doen. De bestaande sollicitaties houden ook de voortgang van het gesprek bij. Gelijktijdige voorstellen blijven afzonderlijk beschikbaar tot de uiterste reactiedag. Een persoonlijke sollicitatie is vertrouwelijk. Openbaar aangeven dat je wilt vertrekken kan de huidige relatie met het bestuur schaden.

Je kunt bedragen, contractduur, ingangsperiode, clubbeleid, mandaat, salarisaanpassingen, vertrekvoorwaarden en bonussen combineren. De invoer voor trainersbedragen is in duizenden euro's. Het pakket moet passen bij de plannen, het vertrouwen en de betaalruimte van de club. Een aantoonbaar ander bod is iets anders dan een onbevestigde uitspraak. Herhaling en een gewijzigd ‘uiterste bod’ kunnen de geloofwaardigheid verminderen. Een aanbod kan worden aangepast of afgewezen. Een voorlopig akkoord kan na herladen nog worden besproken. Pas **Contract ondertekenen** maakt de keuze definitief.

Het bestuur kan verlenging voorstellen. Je kunt zelf ook het gesprek openen. Een jaaroptie werkt één keer bij voldoende vertrouwen, met de toepasselijke grens in het contract. Bij vrijwillig vertrek stopt het loon na het verdiende deel en volgt geen ontslagvergoeding. Bij ontslag geldt de vaste vergoeding of het resterende vaste loon. Een lagere schikking werkt alleen na instemming. Onbetaalde bedragen blijven afzonderlijke vorderingen. Bij een overstap op termijn blijft het huidige contract van kracht tot het afgesproken vertrek. Wordt de nieuwe club na de vrijgave failliet verklaard, dan vervalt de aanstelling en komt de trainer beschikbaar.

Interim-trainers hebben een betaalde tijdelijke opdracht. Ook andere kandidaten kunnen worden aangesteld. De AI gebruikt dezelfde clubadministratie, context en markt, met eigen afwegingen over zekerheid, ambitie, loyaliteit, werk in het buitenland en zeggenschap. De jaarlijkse beoordeling, terugkeer, trainerontwikkeling en pensionering bouwen voort op de bestaande wereldsimulatie.

### Spelers

Een speler of zaakwaarnemer kan terugkomen op rol, kansen op speeltijd, ambities, ontwikkeling, loon, duur, tekengeld, opties en prestatiepremies. Persoonlijk akkoord, overeenstemming met de club en inschrijving blijven aparte stappen. Een aanpassing na het akkoord vereist een nieuwe inhoudelijke beoordeling. De bestaande transferregels en verplichtingen voor later ingaande transfers blijven gelden.

De persoonlijke afspraken bewaren de toezegger, periode en omstandigheden. Blessures, schorsingen en andere gedwongen afwezigheid tellen mee bij het beoordelen van minuten. Een gemiste afspraak kan tot vervolgcontact leiden. Ontevredenheid, transferwensen, belangstelling, verhuur en terugkeer sluiten aan op de bestaande spelersrelaties. Een vertrekkende trainer neemt zijn persoonlijke gesprekken niet mee naar de nieuwe selectie. De laatste twaalf persoonlijke afspraken blijven bij de speler raadpleegbaar.

### Persoonlijke financiën

De bestaande privé- en clubadministratie verwerken de twee kanten van een betaling. Een seizoen telt 52 loonweken op de verkorte spelkalender. Bij indiensttreding of vertrek tussen twee betaaldagen telt het verdiende deel tot op de euro. Tekengeld hoort bij de ingangsdatum. Loon voor latere weken, mogelijke premies, vorderingen en de geschatte aandelenwaarde zijn afzonderlijk zichtbaar.

De werkgever betaalt de behaalde seizoenspremies samen bij de jaarafsluiting na vaststelling van divisies en Europese tickets. Beschikbaar zijn het primaire bestuursdoel, kampioenschap, promotie, behoud van dezelfde divisie (1–4), nationale bekerwinst en Europese kwalificatie. Bij eerder vertrek vervallen de bijbehorende premies. Een contract kan voor het volgende seizoen een loonwijziging bij promotie of degradatie bevatten.

Aandelen gebruiken de bestaande portefeuille, clubwaardering en eigendomsregels. Een externe aandeelhouder ontvangt de koopsom. De beschikbare verkoopruimte hangt ook af van het geld van de tegenpartij. De geschatte waarde weegt onder meer spelersrechten, bezittingen, kas, inkomsten, verplichtingen, sportief niveau en aantrekkelijkheid. Een koper kan minder bieden dan de schatting. Voor normale verkoop geldt de bestaande houdperiode van één seizoen. Een faillissement kan de inleg volledig uitwissen. Dividend komt uit de middelen van de club volgens de bestaande regels. Er is geen automatisch aandeel in prijzengeld.

De eerste prijsproef liet zien dat de combinatie van aankoopopslag en verkoopkorting bij kleine belangen vaak circa 37% waardestijging vereiste om quitte te spelen. De opslag is voor minderheidsbelangen kleiner geworden. Een bieding houdt nu ook rekening met de prijs van een klein pakket ten opzichte van de normale inkomsten. De overnamepremie bij zeggenschap blijft bestaan.

## Bestaande carrières

Gebruik bij voorkeur hetzelfde websiteadres en browserprofiel. Exporteer vóór een domeinwissel via **Spelbeheer** een back-up. Geïmporteerde oude carrières houden hun lopende contract, financiën, resultaten, spelers, perioden en relaties. De eerste onderhandeling verschijnt alleen bij een nieuwe clubstart. Een ouder voorstel zonder dialoog krijgt bij het openen een gespreksrecord met de oorspronkelijke termijn. Vastgelegde toekomstige afspraken blijven staan.

De migratie gebruikt gegevens uit de oude generator, geregistreerde spelersachtergronden en landcodes. Ze herstelt alleen aantoonbare fouten of ontbrekende gegevens. Een Nederlandse naam in Portugal bewijst geen fout. Bestaande geloofwaardige nationaliteiten worden niet willekeurig herverdeeld. Daardoor kan een oudere competitie aanvankelijk homogener zijn dan een nieuwe. Ontbrekende wedstrijdcontext wordt niet verzonnen.

## Verificatie

De definitieve ZIP bevat 535 bestanden met `index.html` in de hoofdmap. De browser maakte 533 offlinebestanden beschikbaar. De twee overige bestanden zijn distributiebestanden. De ZIP is 29.459.370 bytes. Het grootste afzonderlijke bestand is 2.160.598 bytes. Daarmee valt deze export binnen de [Cloudflare Pages-limieten voor slepen en neerzetten](https://developers.cloudflare.com/pages/get-started/direct-upload/) van 1.000 bestanden en 25 MiB per bestand. De ZIP is lokaal uitgepakt en getest. Er is geen upload uitgevoerd.

SHA-256 van de geteste speelversie

```text
8af2a9b40db2cf2452f2892a296517682d588a4206393d55e3c1fc45db8bd37b
```

### Uitgevoerde controles op de release

| Controle | Uitkomst |
| --- | --- |
| Bouw, distributie, installatie | 18 Python-tests geslaagd. Bestandsnamen, inhoud, CRC, versielabel, modulevarianten, offlinebestand en herhaalde hashcontrole geslaagd. |
| Spel en regressies | 202 Node-tests geslaagd, inclusief 15 voor de trainersroute, 10 voor profielen en statistiek, 10 voor financiën en 11 voor spelersgesprekken. |
| Trainerscontracten | Eerste bod wijzigen, afwijzen, ondertekenen, dubbele ondertekening blokkeren, tegenbod, twee gelijktijdige aanbiedingen, bewijs, bluf, bedenktijd, pauze, herstel, verval en nieuw contact. |
| Wissels en bestuur | Verlenging op beider initiatief, laag vertrouwen bij lager loon, gedwongen en vrijwillig vertrek, afloop, terugkeer, directe en uitgestelde wissel, faillissement van de nieuwe werkgever en betaalde interim. |
| Loon en bezit | 52 loonweken, een onderbroken betaling, tekengeld, samenvallende premies, vertrek vóór de afsluiting, ontslag, aanvaarding, weigering en verstrijken van een schikkingsvoorstel, koop, verkoop, liquiditeit, dividend, verlies en herladen. |
| Spelers | Rolbezwaar ondanks hoog loon, uitruil, gewijzigde voorwaarden na akkoord, vrije speler, bestaande club, afspraken over minuten, uitval, verhuren, terugkeer en doorlopende contracten na trainerswissel. |
| Offline Chromium | Installatie, herstart, subpad, bediening, wedstrijd, toernooi, geluid, loopbaan, analysecentrum, profiel en filters, sollicitatie tot aanstelling, spelersgesprekken, persoonlijke rekening en aandelen. |
| Upgrade 2.33.7 → 2.34 | Twee tabbladen, hervatten van een duel, bestaande eigen competitie en import als extra carrière. Ook een reguliere PSV-save na vijf dagen met € 5.173 loon offline geëxporteerd en geïmporteerd. De 272 clubs, kassen, trainers, contracten, perioden, namen, relaties en het programma zijn vergeleken. Daarna zijn tijdsverloop en opnieuw laden gecontroleerd. |

De contracttests combineren gecontroleerde randgevallen met echte spelacties. Voor de geïsoleerde eindeseizoenstests zijn uitslagen en financiële omstandigheden doelbewust ingesteld. De hieronder vermelde langere proeven speelden hun wedstrijden met de spelmotor.

### Namen, vacatures en reacties

- Alle 87 naambronnen leverden elk 80 namen, samen 6.960 trekkingen. De proef controleerde volledigheid, variatie, accenten, samengestelde namen en een foutmelding voor een ongeldige code.
- In drie nieuwe PSV-werelden werkten bij de overige 33 Nederlandse clubs respectievelijk 9, 5 en 9 buitenlandse trainers. Er werkten 4, 0 en 4 Nederlanders buiten Nederland. Bij nog eens 4.065 kandidaten voor latere instroom waren er 131 buitenlanders voor Nederlandse clubs en 37 Nederlanders voor buitenlandse clubs. Kandidaten zijn geen benoemingen.
- In 20 vrije starts (23420–23439) hadden 1.636 van de 5.440 clubtrainers een andere nationaliteit dan het clubland. Van 680 aanstellingen in Nederland waren er 172 buitenlands. In de overige landen werkten 34 Nederlanders.
- In diezelfde starts waren er samen 99 open interimfuncties. De test solliciteerde op alle 99. Na vier dagen waren er 19 afwijzingen en 80 uitnodigingen. Een identieke onbevestigde claim over alternatieven, met een looneis van 125% van het openingsbedrag naar boven afgerond, gaf 16 aanbiedingen en 64 tegenvoorstellen. Er werd niets automatisch ondertekend.
- Bij twintig spelers in drie starts gaf een vergelijkbare onbevestigde claim met 90% van de loonondergrens 15 tegenvoorstellen en 5 afgebroken gesprekken. De proeven meten deze pakketten en bewijzen geen causaal voordeel van bluffen.

### Prijsproef

Bij 816 clubstarts over drie werelden bedroeg de mediaan van het vaste trainersloon € 88.000 per seizoen, circa 6,07% van de reguliere inkomstenbasis als mediaan van de afzonderlijke verhoudingen. Er waren 397 aanbiedingen voor 1%, van € 8.000 tot € 7.708.000 met een mediaan van € 203.000. Geen ervan bood direct een hogere verkoopprijs dan de aankoopprijs.

De definitieve waarderingsregels zijn ook toegepast op opgeslagen prijs- en clubgegevens uit de ontwikkelproeven. Elk belang van 1% is onafhankelijk doorgerekend vanaf de openingsvraagprijs. Dit zijn hypothetische verkoopbiedingen, zonder dividend en zonder effect van bezit op clubbesluiten.

| Wereld | Verstreken seizoenen | Belangen | Bod hoger dan inleg | Mediaan bodresultaat |
| --- | ---: | ---: | ---: | ---: |
| 23411 | 1 | 136 | 41 | −5,85% |
| 23412 | 2 | 122 | 51 | −3,92% |
| 23411 | 3 | 136 | 54 | −4,42% |

In wereld 23412 steeg de schatting bij 89 belangen. In 68 gevallen lag de schatting boven de aankoopprijs en slechts bij 51 ook het concrete bod. De uitersten liepen van −30,97% tot +116,00%. Bij stijgers in divisieniveau lag 18 van de 30 biedingen boven de inleg en bij dalers 8 van de 26. De gerealiseerde winst ontstaat pas als een verkoop daadwerkelijk wordt uitgevoerd.

### Mobiel en offline

De trainersproef doorliep de eerste onderhandeling, tegenvoorstel, voorlopig akkoord, herladen, ondertekening, direct vertrek, afwijzing, vrije start en een sollicitatie bij Laval. Daarna volgden bedenktijd, een pauze, hervatten, uitklappen van de eerdere berichten en daadwerkelijk aan de slag gaan. De proef liep op 412 × 915, 384 × 854 en 320 × 640 CSS-pixels, en daarna opnieuw op 412 × 891 met een pixelschaal van 2,625 als benadering van de Galaxy A36. De hoogte is bij de looninvoer ook tot 480 pixels verkleind.

Bij 18 metingen in elk van beide trainersproeven, 9 bij het profiel, 11 bij financiën en 55 in de algemene mobiele controle registreerde de test geen horizontale paginaoverloop, afgekapte gecontroleerde tekst of zichtbaar bedieningsvlak kleiner dan 24 pixels. De spelersproef controleerde ook de liggende stand. Een fysieke Galaxy A36, het Android-schermtoetsenbord en langdurig gebruik op een toestel met weinig geheugen zijn niet getest.

### Gesimuleerde loopbanen

De proeven gebruikten vijf afzonderlijke processen, 272 clubs per start en zes spelminuten per helft. De datums in de tabel zijn speldagen. De sollicitatieproef reageert automatisch op vacatures en accepteert een passend pakket. De clubs nemen hun eigen besluiten. Bij de wachtproef laat de trainer aanbiedingen liggen. De spelwereld kreeg geen opgelegde reeks overwinningen, benoemingen of koersen.

| Seed | Worker, begin van SHA-256 | Seizoenen en wedstrijden | Waargenomen loopbaan |
| --- | --- | --- | --- |
| 23411 | `ce4e1634` | 3 · 6.838 | PSV, 51 officiële duels. Het contract liep na seizoen 3 af. Het saldo bleef € 1.091.000. |
| 23412 | `bfbde519` | 2 · 4.524 | Eerste aanbod in Portugal geweigerd. Twee seizoenen vrij gebleven, geen loon, geen clubduels en geen fictief dienstverband. |
| 23413 | `b4e0d037` | 2 · 4.522 | Op dag 65 getekend voor Felgueiras. In het eerste seizoen € 0 ontvangen, in het tweede € 24.000 loon en € 1.000 doelpremie. |
| 23414 | `4736334d` | 2 · 4.524 | TOP Oss vanaf dag 62. In seizoen 1 samen € 12.051 uit loon, doel-, titel- en promotiepremie. Na 29 duels en contractafloop € 23.051 behouden. |
| 23415 | `930eed67` | 2 · 4.522 | Vrij begonnen, bij De Graafschap gestart op dag 6. Na afloop van het jaarcontract op dag 3 van seizoen 2 bij Saint-Étienne getekend. Na 32 officiële wedstrijden bedroeg het saldo € 92.971. |

**Alleen de laatste rij is volledig op de definitieve worker gespeeld.** De vier eerdere proeven gebruikten opeenvolgende ontwikkelversies van 2.34. De eerste ging vooraf aan de definitieve startersbeoordeling en contractinterface. Tijdens de reeks zijn ook de interimmarkt, weging van relevante ervaring, reactie op verlopen gesprekken en biedprijzen aangepast. Deze werelden zijn geen herhalingen onder identieke voorwaarden.

In de eerste proef sloot de controle na ieder seizoen voor alle 272 clubs, zonder gevonden boekingsverschillen bij transfers. De PSV-trainer ontving in het eerste seizoen € 305.000 loon en € 127.000 premies, samen € 432.000 aan clubkosten. In de definitieve proef gaf De Graafschap € 13.630 aan trainers uit. De persoonlijke rekening ontving € 13.529 van het jaarbedrag van € 14.000. De overige € 101 aan clubkosten horen bij de interim vóór de aanstelling.

De werkloze proef begon het tweede seizoen met 205 trainers die bij hun club bleven en 67 gewijzigde bezettingen. Bij de volgende overgang waren dit er 176 en 96. Tien trainers uit de vrije groep van het eerdere meetmoment waren weer in dienst. In de proef met TOP Oss waren bij de tweede overgang 13 eerder vrije trainers weer aangesteld. De telling vergelijkt de bezetting op twee meetmomenten en omvat interims. Ze is geen telling van uitsluitend ontslagen.

De vijf proeven omvatten samen 11 seizoenen en 24.930 wedstrijden. Na de laatste overgang per proef is de wereld naar JSON omgezet, opnieuw ingelezen en met de definitieve opslagcontrole gevalideerd. Voor alle 47.046 herleidbare clubregels in de trainersstatistieken viel de wedstrijddag binnen een geregistreerd dienstverband van de betreffende trainer. Dit aantal telt per clubzijde en sluit interlands uit.

De gespeelde werelden zijn ook als gecomprimeerde back-ups teruggelezen in de offline ZIP. De persoonlijke aantallen duels per seizoen, werkgevers en beschikbare saldi zijn vergeleken met de brondossiers. Bij PSV ging het bijvoorbeeld om 15, 18 en 18 officiële duels. De volledig werkloze carrière toonde geen verzonnen wedstrijden.

Voor wereld 23415 groeide de binaire Node-momentopname van circa 2,0 MB bij aanvang naar 15,2 MB na het eerste en 22,2 MB na het tweede seizoen. De overeenkomstige JSON na twee seizoenen was 21,8 MB en met gzip 4,6 MB. De drie seizoenen van wereld 23411 gaven 28,0 MB JSON en 5,8 MB met gzip. Dit zijn afzonderlijke werelden. De exacte ruimte die een browser in IndexedDB gebruikt kan afwijken.

Twee volledige seizoenen met de definitieve worker kostten hier ongeveer 683 seconden, deels naast andere tests. In het tweede seizoen bleven 157 clubs bij dezelfde trainer en veranderde de bezetting bij 115 clubs. Er keerden 15 trainers terug uit de eerder vrije groep. De eerste driejarige ontwikkelproef bereikte als hoogste gemeten procesgeheugen op de meetmomenten 814 MB in Node. Dit is geen geheugenmeting van een telefoon.

### Beoordeling van punt 16 en 17

- [x] **Punt 16 · Trainersprofiel** is functioneel gecontroleerd op nieuwe en gemigreerde gegevens, kwaliteiten, statistieken, relaties, onderscheidingen, ranglijst en wissels van club.
- [x] **Punt 17 · Trainersloopbaan** is functioneel gecontroleerd op de beide startroutes, sollicitaties en gesprekken, continuïteit van de wereld, contracten, ontslag, persoonlijke financiën en investeringen.

De controle geldt voor de hierboven beschreven werking. De bredere checklistonderwerpen spelers, personeel, clubeigendom en economie blijven afzonderlijk te beoordelen. In de repository stond geen aparte centrale afvinklijst.

### Grenzen en aandachtspunten

- De langste afzonderlijke proef duurde drie seizoenen. Er is geen bewijs voor balans of opslagprestaties over tientallen jaren. Met name de omvang van de vrije trainersgroep, de omloopsnelheid van interims, het loon van starters en de verhandelbaarheid van kleine aandelen verdienen vervolgmetingen.
- De spelkalender biedt een directe start waar de vacature dat toelaat, of een start bij de volgende seizoenswisseling. Je kunt geen willekeurige latere kalenderdatum invoeren.
- Een trainer kan vrij onderhandelen binnen de bestaande looptijden van één tot vier seizoenen. De release gebruikt meetbare seizoenspremies. Er zijn geen losse premies per Europese ronde of voor aantallen korte jeugdinvalbeurten toegevoegd.
- De offlinegesprekken gebruiken lokale spelregels en tekstvarianten. Bij de trainer blijven maximaal tien recente berichten per lopend gesprek bewaard. Oudere gesprekken worden samengevat. Ondertekende contracten, financiële boekingen en de persoonlijke historie blijven apart beschikbaar.
- De simulaties vervangen menselijke speeltests en de metingen op een echte telefoon niet. De ZIP is lokaal getest op de hoofdroute en op een subpad. De werking op een bestaande openbare installatie kan pas na publicatie daar worden gecontroleerd.
