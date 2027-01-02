# SSL 3.0 · Eindcontrole van de interface

De proef geldt voor de [speelbare Pages-ZIP](../Soccer-Stars-Leagues-3.0-Pages.zip) van de tak `checkpoint/ssl-3.0-558c058e`. De SHA-256 is `558c058ed7ef80c89a4561fd58833164baf95e15a4d60faf54bee2f966b4ee1b`. Deze versie telt 560 bestanden. De [eerdere metingen](interface-controle-3.0.md) horen bij een andere ZIP. De [checklist](voortgang.html) onderscheidt afgevinkte en nog openstaande punten.

## Uitkomst van de herhaling

De releaseproef met `bash tools/install.sh --test` is zonder fouten afgerond. Alle 27 installatie- en distributietests en 3.360 speltests slaagden. De speltests hadden geen overgeslagen of afgebroken tests. De browserproef controleerde onder meer de 558 bestanden voor offlinegebruik, dagverwerking, opslaan, herladen, toernooien, spelregels, geluid, een aanraakschot en installatie onder een subpad. De ZIP was na afloop gelijk aan de gebouwde en in Git opgenomen kopie.

Daarnaast zijn [165 afzonderlijke browserproeven](interface-proeven-3.0.tsv) geslaagd. Bij iedere groep is de SHA-256 van de speelbare ZIP vóór en na de proeven gecontroleerd. De tabel bevat de naam van het script, de uitvoering en de SHA-256 van de bijbehorende testuitvoer. Sommige scripts schrijven uitsluitend bij fouten uitvoer. De extra controles van alle ingangen en de afzonderlijke wedstrijdreeks staan hieronder.

De laatste vijftien proeven bevatten onder andere deze gevallen.

- Bij de test van een bod onder voorbehoud volgde bij te weinig dekking een afwijzing en bij voldoende dekking een akkoord over € 2.200.000. Ook de beide kredietkeuzes, schuldaflossing, inschrijving, drie betalingstermijnen en de weergave van negatieve bedragen op zeven schermmaten zijn doorlopen.
- Een trainerscontract met latere ingangsdatum, een spelersbelofte en een tweede scoutreis zijn tot in de vastgelegde spelgegevens nagelopen. Na opnieuw openen liet de inbox de beantwoorde brief zien. Via de tegenstanderanalyse kwamen beker en competitie bij het juiste duel uit.
- De proef met de vaste menubalk gebruikte drie schermmaten en zes schuifposities. Van de 90 schijfmiddens waren er 78 in beeld en bereikbaar. Zeven zaten achter de balk en vijf buiten beeld. Een tik kon in die gevallen geen verborgen schijf bedienen. Ook na een wissel van spelmodus en offline hervatten bleven de drie gespeelde zetten, de eerdere herhaling en het losse duel intact.

## Wat je ziet en kunt bedienen

In de carrière van PSV zijn 114 bestemmingen uit het menu doorlopen op 320 en 390 CSS-pixels breed. De 228 schermmetingen omvatten 14.436 tekstmetingen. De controle meldde geen horizontale paginaoverloop, afgesneden tekst of te kleine tekst volgens de drempels van `tests/schermen.py`. Geteld per scherm en inclusief terugkerende bediening waren er 5.914 actieve elementen. Het middelste gemeten punt viel bij elk daarvan op de bedoelde bediening. Het veranderen van een invoerveld of uitvoeren van een transactie vergt aparte proeven.

De 24 uitgeschakelde elementen zijn dezelfde twaalf op beide breedtes. Op pagina één ontbreekt een vorige pagina bij vier overzichten. De eerste kalendermaand heeft geen eerdere maand en begint met vier lege vakken. Bij een onveranderde opstelling zijn Herstellen, Ongedaan maken en het toepassen van de al actieve opstelling niet beschikbaar. De vijf schijven per breedte zijn kleiner dan een gebruikelijke aanraakknop. Je kunt ook de grote rugnummerknoppen in de lijst gebruiken of het veld vergroten.

De [meettabel](interface-metingen-3.0.tsv) geeft per bestemming en schermbreedte de uitkomst. Herhaal de meting na de bouw met `python3 tests/bediening346.py dist/bereik`, `python3 tests/schermen.py dist/beelden` en `python3 tests/contrast49.py --all`. De laatste proef bemonstert de geschilderde achtergrond op meerdere punten per zichtbaar tekstfragment. De grens is 4,5 op 1 en voor grote tekst 3 op 1. Op de 228 weergaven van de carrière slaagden 7.222 contrastmetingen. Samen met de andere 14 weergaven waren dat er 7.618. Tekst buiten beeld en alle mogelijke toekomstige nieuwsberichten vallen buiten deze meting.

### Wat een geslaagde tik aantoont

De [tabel per bediening](interface-bediening-3.0.tsv) onderscheidt bereik, invoer, een geopende vervolgstap en afzonderlijk gecontroleerde handelingen. Het veld ‘Na bediening’ geeft de hoofdpagina en eventueel een open venster. Een geopend venster bewijst op zichzelf alleen de toegang. Voor een betaling moeten ook de afspraak, de boeking bij elke partij en de toestand na herladen kloppen.

De inventaris komt uit dezelfde carrière op twee breedtes. Per breedte gaat het om 2.818 combinaties van een scherm en een actie. Op 105 plaatsen komen groepen knoppen met dezelfde actie voor. Ook de 139 extra ingangen krijgen elk een eigen proef. De test gebruikt de gewone bediening en controleert of de browser echt een klik, toets, wijziging of invoer registreert. Een al actief filter kan er na een tik hetzelfde uitzien. De aanvullende proef kiest dan eerst iets anders. Bij een zoekveld zoekt de proef naar een onbekende naam en wist daarna de zoekterm.

Een voorbeeld is het programma van Nederland. Via elk van de drie wedstrijden komt de kop van de eigen landenselectie weer in beeld. De proef controleert de bondscoach en de verwijzing naar de Nederlandse records. Bij de kalender controleert de proef na het bekijken van gisteren zowel het vak van vandaag als de knop Vandaag. In beide gevallen hoort de focus bij de gekozen agenda. De speldatum verandert daarbij niet.

Bij Tactiek → Vergelijken controleert de proef de twee verschillende spelers in het vervolgscherm. Na een wissel verschijnt eerst de vraag of de wijzigingen weg mogen. Annuleren bewaart het concept. Bevestigen opent Vergelijken. Bij terugkeer verschijnt de bewaarde opstelling.

In de 2.969 regels per breedte zijn de actie, waarneming en bestemming in beide formaten gelijk. De tabel vermeldt 946 keer de tabproef als directe bron. Van de 1.018 geteste overgangen staan er 72 ook bij de herhaalde ingangen. Voor die knoppen gebruikt de tabel de individuele proef. Zo telt iedere zichtbare knop eenmaal mee.

Per breedte eindigden 46 bedieningen met dezelfde beginstand. Denk aan een filter dat al aanstond. De tabel verwijst daarvoor naar de aanvullende proef. Drie keuzelijsten hadden slechts één waarde. Eén knop vroeg om bevestiging, één startte een download en één vroeg wat er met de gewijzigde opstelling moest gebeuren. De overige 1.959 bedieningen buiten de directe tabproef veranderden de weergave of invoer.

### Namen en bedragen op de bestemming

- `bestemmingsclub347.py` volgt 389 ingangen per telefoonbreedte. Bij alle 778 controles horen de clubcode, het embleem en het geopende tabblad bij de gekozen club. Na sluiten via het kruis of Escape controleert de proef de terugweg.
- `bestemmingsspeler347.py` volgt 208 ingangen op 21 schermen per breedte. Per breedte gaat het om 133 spelersprofielen, 18 verlengingen, 19 voorstellen aan vrije spelers, 13 koopbiedingen en 25 ingangen via de loopbaan. De 416 controles omvatten de identiteit, club, kleuren waar van toepassing en terugkeer. Een geopend voorstel is nog geen afgesloten contract.
- `bestemmingsland347.py` controleert per breedte 64 landenkeuzes, 16 coëfficiënten en de 16 bijbehorende verwijzingen naar de nationale competitie. Bij de acht landen zijn alle vijf divisiekeuzes doorlopen. De getoonde clubs, volgorde en 272 kasbedragen zijn vergeleken met de geïmporteerde wereld. Ook de acht landtotalen kloppen. Bij de 43 trainersverwijzingen komen naam, persoon, tabblad en terugweg overeen.
- Bij PSV en AZ voert het kruis vanuit de clubrelatie terug naar de eerder geopende club. De eerste test verwachtte direct het overzicht. De aangepaste proef controleert ook de focus op Clubrelatie en de terugpijl. Voorstel, intrekking, akkoord, beëindiging en de bijbehorende herlaadproeven lieten beide kassen ongewijzigd.

### Extra controle na de eerste meting

De 228 telefoonbeelden zijn ook vergeleken met de tussenversie `abfc2d55`. Hiervan zijn er 208 byte voor byte gelijk. Elf verschillen zitten rond de onderste navigatie. Op de overige negen beelden gaat het om maximaal 54 pixels per beeld, onder meer bij randen en de spelbalk. De meting van alle bedieningen leverde vóór en na het herstellen van de terugwegen een identiek bestand op. De herhaling van de tikken en vervolgacties is een afzonderlijke controle.

De tabletproef bekeek dezelfde 114 bestemmingen per venster bij 820 × 1180, 1180 × 820, 768 × 1024, 1024 × 768, 1366 × 1024 en 507 × 1024 pixels. Bij deze 684 weergaven meldde de proef geen ongewenste overloop, afbreking of tekst onder de grens van 12 pixels. Bij 507 pixels breed zijn de vijf schijven 32 bij 32 pixels. De grotere keuzeknoppen naast het veld en de vergrote veldweergave zijn dan ook beschikbaar.

### Clubkleuren en spelers

De eerste massaproef verloor bij hoge geheugenbelasting een browsertab. De herhaling van `clubwereld345.py` laat de browser na elke gesloten club een beeld tekenen. De proef ging in seizoen 1 en in seizoen 2 per carrière langs 272 clubs. Dat zijn per carrière 1.632 clubtabbladen, 272 geopende spelers en 1.088 loopbaanonderdelen. Het aantal gemelde verschillen was nul. Het gaat om de eerste speler per club. De proef vergelijkt wel alle namenlijsten via de spelerscodes.

Per club controleert de proef het embleem, het land, het contrast, de primaire en tweede kleur, de schaduw en de werkelijke kleurverlopen van het venster en van het dossier. Na terugkeer uit de loopbaan moeten de club, de tab Selectie en de spelervolgorde nog kloppen. De proef `allevoorstellen346.py` opent daarnaast de 272 contractvoorstellen en sluit ze zonder een contract aan te gaan.

- De contrastproef gebruikte in een deel van de schermen nog de gewone schermafdrukfunctie. De proef geeft de meetfunctie nu rechtstreeks aan de schermwandeling mee en vergelijkt het aantal bezochte en bemeten schermen. Op de tussenversie `7a6b22c1` haalde de tekst ‘Eigenaar · Magdeburg’ boven de tribune 4,01 op 1 bij 320 pixels en 3,60 op 1 bij 390 pixels. De kop van de wedstrijdvoorbereiding heeft nu een donkere ondergrond, met de clubkleur voor de rol.
- De korte nieuwskop over het meerderheidsbelang van een eigenaar past bij de smalle kolom op het overzicht. Het volledige bericht blijft opvraagbaar. De terugweg naar PSV houdt de kleuren van de trainersbaan aan. De wedstrijd van Magdeburg in die carrière hoort bij de tweede rol als eigenaar.
- Bij dubbele tekstgrootte liep het bedrag van € 397.000 zeven pixels over de rand van de spelerskaart. Contract en prijs kunnen nu onder elkaar komen. Ook het portret, de rating en de acties voor bieden, scouten en volgen kunnen naar een volgende regel. Bij het aanpassen van het bod is het oorspronkelijke bedrag opnieuw te kiezen. Annuleren leidt niet tot een betaling.
- Een oudere test tikte op de ster van de lijst achter een open profiel. De nieuwe proef kiest de zichtbare ster in het dossier en controleert na sluiten ook de lijst. Een andere proef gebruikte een verouderde loonraming. De ontvangsten en opleidingskosten worden nu vergeleken met de gegevens van de geïmporteerde club.

### Opstelling en wedstrijd

- De schijven gebruiken de tekening en de clubkleuren van de wedstrijd. Een donker vlak in het midden houdt het nummer leesbaar. Er staan geen losse naam- en cijferlabels tussen de schijven. De actieve schijf, gemarkeerde rij en kaart boven het veld horen bij dezelfde speler. Tik op de naam of de kaart voor het volledige profiel.
- Een tik op twee verschillende nummers wisselt de spelers. Tik op dezelfde schijf om de keuze los te laten. Je kunt ook naar het gras slepen of eerst een nummer en daarna een vrije plek aantikken. Het veld kan worden vergroot. Lange namen en de gekozen statistiek blijven bij de rij van de speler.
- Bij een kleine onderlinge afstand gaat de aanraking naar de dichtstbijzijnde schijf. De weergave schuift geen spelers uit elkaar. Dicht op elkaar geplaatste nummers 87 en 88, rugnummer 99, een lange tik zonder beweging, een sleepbeweging, een wissel en de terugweg vanuit het profiel hebben afzonderlijke controles.
- De eenmalige wedstrijdeditor erfde een vaste hoogte van 22 pixels voor 29 pixels brede schijven. De hoogte volgt nu de breedte. De meetproef vergelijkt de twee afmetingen ook in het venster. Een compact lettertype houdt onder meer Hendriks leesbaar naast Actietijd.
- `veldkeuzes347.py` controleert vijf basisspelers en vier invallers op 320, 390 en 768 pixels. Bij iedere terugwissel vergelijkt de proef alle negen rugnummers, namen en profielacties met de beginvolgorde. `trainertactiek346.py` start een uit- en thuiswedstrijd, controleert tien coördinaten en de spelers bij de aftrap en hervat offline.

### Een concept bewaren tijdens een spelersgesprek

De eerste proef op `afd2bd67` vond een fout die bij alleen kijken en teruggaan onzichtbaar bleef. Na het wijzigen van een rugnummer werd het hele scherm opnieuw opgebouwd. In Tactiek verdween de wissel. Bij Formatie en Alleen dit duel verdween de editor. Op een liggende telefoon van 568 bij 320 pixels kwam na een wissel met Enter de toetsenbordfocus boven het scherm terecht. Op de tussenversie `9f7cd9e5` bleek nog eenzelfde verlies van de opstelling mogelijk na antwoord van de zaakwaarnemer.

De [regressieproef](../tests/rugnummerconcept347.py) begint bij Roda JC. De proef wisselt de tweede speler met de eerste reserve, kiest Actietijd, spiegelt de opstelling en verandert achtereenvolgens het rugnummer, de rol en de aanvoerder. De speler krijgt nummer 99. Na elke stap vergelijkt de proef de spelers, veldposities, actieve kaart, toetsenbordfocus en scrollstand. Ook na twee keer ongedaan maken blijft nummer 99 bij de speler. De eenmalige opstelling gaat door naar de wedstrijdvoorbereiding.

In de vaste editor wordt ook een training geboekt, een verkoopactie geannuleerd en een contract besproken. De eerste reactie van de zaakwaarnemer wordt opgeslagen zonder de editor te vervangen. In alle drie de routes is een andere vaste selectieplaats geweigerd. De opstelling verandert dan niet. Het bevestigen van de al bestaande plaats laat de editor zonder extra waarschuwing terugkomen.

### Eigen club en gescheiden carrières

In `spaardoel347.py` starten twee PSV-carrières met dezelfde startwaarde en nul euro privévermogen. Zeven ongeldige inleggen en tien ongeldige doelen leveren geen oprichting op. Via de terugknop blijft de invoer in beeld. Na opnieuw openen komt het opgeslagen ontwerp terug. De doelen van € 450.000 en € 730.000 blijven gescheiden. Voor de eerste carrière zijn twee geëxporteerde spelstanden vergeleken. De datum, de 272 clubs, de boekingen, de wedstrijden en de historie bleven gelijk. In de vergeleken gegevens veranderde uitsluitend het gekozen spaardoel.

### Controle van het spelverloop

Voor deze ZIP is de wedstrijdreeks met `node tools/verify-tactics.mjs <nieuwe-map> 4 dist/site matrix 60` opnieuw uitgevoerd. Alle 124 wedstrijden, 452 doelpuntregistraties en de opgeslagen films kwamen byte voor byte overeen met de bewaarde reeks van `ae1f5561` met dezelfde kaatsregels. In de nieuwe meting waren er 21 assists en 11 eigen doelpunten. Niemand kreeg een assist op zijn eigen treffer. Het getal 17 in het [eerdere verslag](interface-controle-3.0.md) betreft uitsluitend assists bij de destijds veranderde doelpuntenmakers.

Als speler 2 de bal via ploeggenoot 1 in het doel speelt, krijgt 1 het doelpunt en 2 de assist. Na alleen een kaats via een tegenstander blijft speler 2 de maker. Bij een schot in eigen doel krijgt de schutter de eigen goal. De spelerslijst en het wedstrijdverslag gebruiken de registratie van het duel. Het resultaat van deze reeks zegt iets over de geteste wedstrijdsituaties. Andere loopbanen en spelkeuzes kunnen andere uitkomsten geven.

### Financiële cijfers

De financiële kaart onderscheidt kas, vrij geld na betalingen, resultaat tot nu toe, geraamd resultaat, geraamde eindkas en eigen vermogen. Een negatieve raming zegt op zichzelf niets over het formele licentiebesluit. Een opgelegde maatregel en het besluit over het seizoen kunnen tegelijkertijd gelden. Detailpagina, clubkaart en uitdraai tonen beide waar van toepassing.

`resultForecast347` begint bij het geboekte resultaat en de resterende kasmutatie uit de begroting. De aansluiting corrigeert voor aflossing, eerder geboekte lonen en vergoedingen, vooruitontvangen seizoenkaarten en mediageld, transfertermijnen, depot en opgeleverd herstelwerk. Een uitbreiding blijft een bezit. Onzekere overnames met vooruitbetaling en een ontbrekende openingsbalans krijgen een toelichting. De berekening verandert geen bod, krediet of boeking.

| Proef | Controle |
| --- | --- |
| `begroting346.py` | Drie nieuwe loopbanen, PSV, Ajax en Excelsior op dagen 0, 1 en 3. De cijfers in het scherm en de achterliggende mutaties sluiten op elkaar aan. |
| `licenties46.py` en `financieelpad346.py` | Roodstand, achterstallig loon, herstelplan, zitting, sponsor, onderhoud, bouw en kasboek. Bevoegdheden van trainer en eigenaar en de toestand na herladen. |
| `kleurbetekenis346.py` | 392 kleurmetingen bij Volendam, ADO Den Haag, Roda JC en Ajax. Dezelfde betekenis houdt dezelfde kleur bij wisseling van club. |
| Extra breedtemeting | Dertien breedtes van 320 tot 820 pixels, inclusief 520 en 521. Laagste gemeten contrast van de teksten op de financiële kaarten bij PSV was 7,33 op 1. Dit is geen uitspraak over elke kleur en achtergrond in het spel. |

Een controlevoorbeeld bij de gekozen startwaarde 23901 is PSV met € 6.650.838 in kas. Na € 2.000 licentiekosten blijft € 6.648.838 over. De begroting zonder nieuwe kaartverkoop komt op € 5.435.426 eindkas. Deze bedragen zijn voorbeelden uit de proef. Iedere loopbaan leest de eigen boekingen en afspraken.

### Aanbiedingen, klok en archief

- Bij vertraagde opslag op `fb9852ee` kon Verstuurd al in beeld komen voordat de schrijfopdracht klaar was. Een snelle tik op Verder ging dan verloren. Het bod, het laatste tegenbod en het aangepaste contractpakket blijven nu tijdens het bewaren in het venster met een uitgeschakelde knop ‘Bod opslaan…’. De volgende stap verschijnt na de bevestiging van de lokale opslag. Een tweede tik wordt niet als extra opdracht in de wachtrij gezet.
- `betalingscontrole49.py` houdt de echte IndexedDB-transactie tijdelijk open. Ook bij Escape blijft het venster tijdens het bewaren staan. Na vrijgave gaat de klok met één tik van 09.00 naar 11.00 uur. Bij gewone en trage opslag ontvangt de verkoper € 131.000. De koper betaalt € 134.000 inclusief € 3.000 tekengeld. Na offline herladen kloppen de resterende termijn van € 130.000, het weekloon van € 727, € 1.234 per goal en 20% van de doorverkoopwinst. Bij de vrije speler volgt het tekengeld van € 1.000 pas op dag twee.
- De proef voor het bodarchief controleerde aanvankelijk een verouderde vraagprijs. De nieuwe proef leest de vraagprijs van de onderhandelende club uit het dossier en rekent het tekengeld apart mee. In het getoetste dossier vraagt de club € 155.576.000. Met € 104.000 tekengeld komt het totaal op € 155.680.000. Het herzien bod van € 110.000.000 blijft ook bij vertraagde opslag gescheiden van het andere bod dat wordt ingetrokken. De meting van het opslaan neemt het begin van de bevestiging door IndexedDB als tijdstip. Een later aangeroepen meetfunctie kan een inmiddels terecht gesloten venster al zien.
- `kasboek49.py` controleert zes bestanden van drie boekjaren en vergelijkt de stand vóór en na downloaden. Na het eindigen van het contract geeft het menu geen toegang tot het kasboek van de voormalige werkgever. `noodmachtiging44.py` controleert het weigeren, toestaan en weer intrekken van de machtiging en de gevolgen daarvan op de jaarafrekening.
- `relatieverlenging347.py` controleert de samenwerking tussen PSV en Liverpool. Intrekken van een eigen voorstel en afwijzen van een ontvangen voorstel laten de oorspronkelijke overeenkomst doorlopen tot en met seizoen 2. Na akkoord loopt die tot en met seizoen 3. De proef vergelijkt na herladen de afspraken, de kassen en de spelers van beide clubs.
- De eerste tik na typen kon verloren gaan bij een huurvoorstel, een trainerscontract of het minimumaantal wedstrijden in de ranglijst. De proef controleert de onmiddellijke actie en de bewaarde invoer. Een ongeldige grens krijgt uitleg. Een buiten werking gestelde ontslagvergoeding telt niet alsnog mee in de beoordeling.
- `tegenbod346.py` beproeft afwijzen, zelf intrekken, een verbeterd salaris, een gewijzigd pakket en direct instemmen. Bij afwijzing en intrekking bleef de uitgave nul. De overeengekomen kosten van € 222.000 en € 234.000 zijn per afgesloten scenario één keer geboekt. Archief, contract, selectie en kas zijn na offline herladen vergeleken.
- De route vanaf de stand van PSV via Sparta Rotterdam naar Wout Kuipers eindigde om 14.00 uur in een transfer na een bod om 12.00 uur. In een ander scenario kwam de afwijzing om 11.00 uur na een bod om 09.00 uur. Op de laatste transferdag slaagde het bod van 22.00 uur om 23.00 uur. Het bod van 23.00 uur in de andere proef verliep om 23.59 uur. De proef controleert beide selecties, beide kassen en het archief. Dit zijn vier concrete speluitkomsten. Het tijdstip alleen bepaalt geen succes.
- Verder stopt bij de volgende gebeurtenis. Zonder tussenkomst gaat het spel naar de volgende ochtend. De proef met een tegenvoorstel om 12.00 uur stopte bij de reactie om 13.00 uur, ook met 23.00 uur als doel. Bij teruggaan om 23.59 uur bleef de uitnodiging geldig. Doorklikken en de kalenderroute zijn vergeleken op post, programma, biedingen en alle clubkassen.
- Berichttijd gaat vóór de uitlichting van ouder nieuws. Een gespeeld duel van een later teruggetrokken club blijft opvraagbaar, met uitleg over uitsluiting uit de stand. Het telt dan niet meer mee voor de competitievorm.
- `archiefkeuzes346.py` controleert de eerste carrière zonder overbodige seizoenspijlen, daarna beide grenzen van de seizoenskeuze. In drie seizoenen waren er 663, 996 en 154 geregistreerde overstappen. Koop, huur en vrije transfers zijn apart nageteld. De uitslagen per trainer zijn voor twee seizoenen teruggelezen bij FC Volendam en Roda JC.
- Op de eerste dag bevatten twee keuzelijsten van de eigen trainer alleen ‘Alle seizoenen’ en ‘Alle officiële duels’. In `trainerkeuze347.py` krijgt de browser via de normale import een samengesteld archief. De proef wisselt 17 keer tussen filterstanden in Cijfers en Loopbaan. Drie officiële duels van Roda JC en twee van FC Volendam tellen mee. De oefenuitslag van 9–0 blijft erbuiten. Bij twee onmogelijke combinaties moet de lijst leeg zijn.

### Terugkeren uit een vervolgscherm

Het spel maakte bij een aantal doorverwijzingen binnen hetzelfde onderdeel geen onderscheid tussen een tabwissel en een vervolgpagina. Een voorbeeld hiervan was Transfers → Huur → Huurmarkt. Terug sloeg de huurafspraken over. De test op `abfc2d55` kwam uit op Overzicht. Ook bij Aandelen, Verlenging bespreken, Vergelijken, een net verzonden bod en de bestuursbeoordeling zijn verkeerde terugwegen gereproduceerd. De navigatie bewaart nu de bronpagina, inclusief de oude filters vóór een snelkoppeling de markt opnieuw instelt. Gewoon van tabblad wisselen blijft op hetzelfde niveau.

| Proef | Verwacht en gecontroleerd |
| --- | --- |
| `huurmarkt347.py` | Op 320, 390 en 768 pixels via Huur naar de lege zoekopdracht met Huren actief. Op pagina twee andere spelers, Clément Blanc openen, sluiten en terugbladeren. Terug naar Huur. De gewone markttab bewaart de eerdere zoektekst bij Vrij. Nog één keer Terug brengt je naar Overzicht. |
| `terugkoppelingen347.py` | Veertien terugstappen, waaronder Mijn club → Aandelen en Contract → Gesprekken, op twee breedtes. Na offline herladen blijft één uitgesteld gesprek over. Contract en eigendom zijn ongewijzigd. |
| `betalingscontrole49.py` | Na het versturen via Terug opnieuw bij de zoekopdracht Wout Kuipers. Naar het bod en opnieuw terug bewaren dezelfde zoektekst. De proef met vertraagde opslag gebruikt Verder direct na het versturen. |
| `bodarchief49.py` | Een herzien bod met een dag bedenktijd laat Tegenbod staan. In een tweede proef met de uiterste antwoorddag op vandaag opent Verstuurd direct. Terug toont Tegenbod zonder het al ingediende voorstel. Het bedrag, het antwoordtijdstip en de ongewijzigde kas zijn gecontroleerd in de export. |
| `scouting49.py` | Terug uit de vergelijking, na het sturen van de scout en na het in de wachtrij zetten vanuit Jeugd en Tegenstander. De oorspronkelijke speler en tegenstander zijn weer te vinden. De wachtvolgorde en de boekingen blijven kloppen. |
| `archiefkeuzes346.py` | Vanuit de bestuursbeoordeling van Feyenoord het juiste seizoen en de juiste club openen nadat in het archief eerst een andere club was gekozen. Terug geeft weer de beoordeling met dezelfde tekst, focus en scrollpositie. Een tweede tik brengt je bij het menu. |

Bij de bestuursdoelen en het vertrouwen controleert `bestuursroutes347.py` zowel de zichtbaarheid als de focus. Vanuit Overzicht, Boekhouding en Prognose gaat de proef via Verslagen naar Contracten en twee stappen terug. Bij 18 routes en 36 terugstappen bleven de tab, het uitgeklapte gedeelte en de positie van de bronknop behouden. De bediening gebeurde met een tik, Enter en de spatiebalk op 320 en 390 pixels.

In `opleiding49.py` volgt de trainer naast Talentontwikkeling ook Scouting in eigen tijd. Op 6 juli betaalt de trainer € 72 voor de les en PSV € 73. De € 2.000 licentiekosten van PSV staan hier los van. Op 7 juli betaalt de trainer zelf de volgende € 150. De proef gaat van de kalender naar beide cursussen, annuleert het stoppen en bevestigt daarna de stop. Na herladen volgt geen nieuwe les, afschrijving of terugbetaling.

De bijbehorende testcarrières gebruiken de plaatselijke proefgegevens van een afgerond seizoen en de drie seizoenen voor het archief. De bestanden met spelstanden zitten niet in de Pages-ZIP.

### De tabel opnieuw opbouwen

Gebruik een kopie met Python, Node, Chromium en Playwright. Voer dit vanuit de projectmap uit. De proeven gebruiken wegwerpcarrières met een vastgelegde beginsituatie. Voor de tweede club is in die testwereld kapitaal toegevoegd. De bedragen daarin zijn geen adviezen of standaardbudgetten voor een nieuwe carrière.

```bash
set -eu
python3 tools/build.py --release
python3 tools/build.py --check-release
map=$(mktemp -d)
sha256sum dist/Soccer-Stars-Leagues-3.0-Pages.zip > "$map/hash"
python3 tests/bediening346.py "$map"
python3 tests/tabparen346.py --width 320 > "$map/tab320.log"
python3 tests/tabparen346.py --width 390 > "$map/tabparen346.log"
for breedte in 320 390; do
  for deel in 1 2 3; do
    python3 tests/bedieningsproef347.py "$map" --parts 3 --part "$deel" --width "$breedte"
  done
done
python3 tests/dubbeleknoppen347.py "$map"
for proef in conceptvergelijk347 standaardkeuzes347 grenzen346 trainerkeuze347 trainer346 nieuws verjaardagen346 noodmachtiging44 kasboek49; do
  python3 "tests/$proef.py" > "$map/$proef.log"
done
for proef in bestemmingsland347 bestemmingsclub347 bestemmingsspeler347; do
  python3 "tests/$proef.py" "$map" > "$map/$proef.log"
done
sha256sum -c "$map/hash"
python3 tools/bedieningsverslag347.py "$map" --parts 3 --output "$map/bediening.tsv"
```

### Geluid bij de aftrap

Bij de eerste geluidsmeting op de tussenversie `abfc2d55` ontbrak de fluit in het gemeten signaal. De oorspronkelijke meting kon een vertraagd geluidsbestand en een gemist meetmoment niet onderscheiden. De herhaling registreert ook het laden, decoderen en starten. Op `558c058e` begon de fluit met de gewone instellingen na 366 milliseconden en kwam het signaal bij 21 meetmomenten boven de drempel van −90 dB. Zonder publiek begon de fluit na 353 milliseconden. Met effecten uit bleef de fluit uit. De herhaling controleerde ook het doelpunt, pauzeren, hervatten en volledig dempen. Het spel slaat een te laat geladen fluitsignaal bewust over. De oorzaak van de eerste misser staat niet vast.

## Reikwijdte

Het [bronregister](interface-acties.tsv) bevat 3.113 vindplaatsen, waaronder 1.683 acties, 219 velden, 741 vensterverwijzingen en 470 lokale gebeurtenissen. Een verwijzing kan meerdere keren worden gebruikt of alleen bestaan bij een specifieke speltoestand. De 5.914 actieve elementen in de schermproef omvatten herhaalde knoppen. De beide tellingen hebben dus een andere betekenis.

Bij de twaalf eerder resterende punten zijn de financiële aansluiting, de gebruikte spelgegevens, het behoud van de spelwerking, het meetverslag en de hertest van de gevonden fouten gecontroleerd. UI-04-01 en UI-26-11 blijven gedeeltelijk open. De twee volledige tikrondes en de afzonderlijke vervolgproeven bewijzen de gemeten routes. Ze laten geen uitspraak toe over elke voorwaardelijke uitkomst van elke knop bij een andere baan, club, spelstand of gelijktijdige beslissing. Ook de luisterproef, de twee fysieke toestelproeven en het eindoordeel over de mobiele ervaring blijven open. De overige ontwikkeling is op verzoek gepauzeerd.

## Praktijkcontrole

De automatische browserproeven gebruiken Chromium. Een gesimuleerde schermmaat levert geen fysieke toestelmeting op. De [toestelproef](toestelproef-3.0.md) beschrijft de Galaxy A36 en iPad, beide in een browser en vanaf het beginscherm. Systeemranden, toetsenbord, volumebeleving, onderbreken door andere apps en echte installatie blijven afzonderlijke controles. Deze uitslagen zijn niet vooraf ingevuld.

Het [invulformulier](toestelproef-3.0.html) onderscheidt 14 stappen per omgeving. De formulierproef doorloopt alle 56 combinaties, inclusief terugladen, tekstexport en gebruik bij geblokkeerde lokale opslag. De uitkomsten blijven in de browser of in de gedownloade tekst. Het formulier verandert de ontwikkelchecklist niet automatisch.
