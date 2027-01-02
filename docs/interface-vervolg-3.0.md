# SSL 3.0 | Nieuwe controle van de interface

De [Pages-ZIP](../Soccer-Stars-Leagues-3.0-Pages.zip) is herkenbaar aan SHA-256 `3cad5fe57515b77b7caa9609551c90d62697b9e28c0f3c9c59bc1889420c232a`. De 560 uitgepakte bestanden zijn vergeleken met de uitgave `558c058e` van commit `680bc440`. De verschillen zijn beperkt tot de stijl van de doelpuntviering, de code van de gebruikersinterface en de gegenereerde serviceworker. De wedstrijd- en carrièreworkers zijn bytegelijk. De [eerdere eindcontrole](interface-eindcontrole-3.0.md) beschrijft de eerdere ZIP. Houd de resultaten per uitgave gescheiden.

## Vier heropende controles

| Onderdeel | Wat ging mis? | Wat is opnieuw gecontroleerd? |
| --- | --- | --- |
| UI-24-03, doelpuntkaart | Bij 568 × 320 en 200% tekst viel bijna 9 pixels van de aftrapknop buiten de zichtbare rand van het veld. Op een smal scherm brak Volendam midden in het woord af. | De kaart past haar tekstgebied aan. Bij zes combinaties bereikten de score, de tekst en de beide knoppen de controle zonder afsnijding. |
| UI-05-12, Verder | De eerste tik na een bod kon verloren gaan. De dialoog verdween al terwijl de wereld nog werd opgeslagen. | De bedienbare vervolgpagina verschijnt na de bevestigde opslag. Op 320 en 390 pixels ging de eerste tik na een contractaanbod van 09.00 naar 11.30 uur. Na een tegenvoorstel om 10.30 uur en in de huurproef volgde de volgende ochtend om 09.00 uur. |
| UI-14-05, biedingen | Het tweede clubkantoor had een andere opslagroute dan de normale transfermarkt. | Beproefd met trainer PSV en eigenaar Magdeburg. Bij vertraagde opslag blijven dialoog en voortgang zichtbaar. Escape verbreekt de opslag niet. Offline herladen herstelt het tijdstip. De huurling staat één keer in de selectie van Magdeburg met de juiste verhuurder. |
| UI-21-04, Eigendom | Na het bladeren stonden de eerste nieuwe spelers 606 of 705 pixels boven het scherm. Bij twee vergeleken trainers stond de eerste volgende kandidaat pas op 2.164 pixels. | Spelers en Staf zetten de nieuwe eerste kaart in beeld. De proef liep op 320 × 568, 390 × 844 en 768 × 1024 en met het toetsenbord op 568 × 320. In elk van de drie staande formaten zijn de vrij- en kooplijsten van twaalf spelers en staflijsten van zes kandidaten gecontroleerd. |

De herhaling gebruikte de scripts `doelpuntviering348.py`, `eigenaarsbod348.py`, `eigenaarshuur349.py` en `eigenaarslijst349.py` in tests. Bij Spelers zijn de namen en codes, het geopende profiel en de terugweg naar pagina twee gecontroleerd. Bij Staf zijn een enkele en een dubbele vergelijking, vorige en volgende pagina en een favoriet getest. De bewaarde vergelijking en shortlist kwamen na offline herladen terug. De 272 clubkassen bleven daarbij gelijk.

### Wedstrijd

De proef speelt via aanraakinvoer een doelpunt in een voorbereide testsituatie. Op 320 × 568 en 568 × 320 werd gewone en dubbele tekst gebruikt. Op 768 × 1024 en 1180 × 820 stond minder beweging aan. De proef meet de score, stilstaande wedstrijdklok tijdens het vieren, het getroffen net, de tribunes en het digitale geluid. Ze vergelijkt de film en heropent de wedstrijd offline. De afzonderlijke proef `goal_recovery.py --reopen --goals 8 --seed 731` controleert acht goals en nieuwe aftrappen met afwisselend opnieuw openen of overslaan. Ook de uitslag- en verslagroutes en de mobiele proef zijn herhaald.

De hoorbare balans op echte luidsprekers blijft een aparte controle. De oudere gepaarde reeks van 124 duels met 452 goals, 21 assists en 11 eigen goals hoort bij de [vorige meting](interface-eindcontrole-3.0.md). De spelregels blijven van kracht. Een kaats via een ploeggenoot geeft die speler het doelpunt en de schutter de assist. Na alleen contact met de tegenstander houdt de schutter het doelpunt. Bij een schot in eigen doel krijgt de schutter de eigen goal.

### Bediening en weergave

In de [nieuwe meettabel](interface-metingen-3cad5fe5.tsv) staan 114 bestemmingen op twee telefoonbreedtes. De 14.436 tekstmetingen signaleerden geen afgekapt veld of horizontale paginaoverloop. Van 5.938 bedieningselementen waren er 24 uitgeschakeld. Bij alle 5.914 actieve elementen was het midden bereikbaar. De tien kleine doelen zijn de vijf genummerde wedstrijdschijven op twee breedtes. De lijst en het vergrote veld zijn daarvoor beschikbaar. Er waren 7.222 contrastmetingen op de carrièrepagina’s en 396 op veertien andere weergaven. Geen meting kwam onder de gebruikte grens. Deze uitkomst geldt voor de zichtbare bemonsterde tekst.

De schermafdrukken zijn vergeleken met de overeenkomstige captures van 558c058e. Van de 228 waren er 203 bytegelijk. Verschillen van meer dan drie grijswaarden lagen in de onderste menuknop. De overige verschillen waren gering. Deze vergelijking detecteert wijzigingen ten opzichte van de vorige spelversie. Ze bewijst geen pixelgelijkheid met aangeleverde ontwerpen.

### Bieden en de spelklok

De koopproef voor Wout Kuipers gaf bij gewone en vertraagde opslag met één tik 09.00 → 11.00 uur. De kopende club betaalde € 134.000 en zou € 130.000 later betalen. De voorwaarde van 20% doorverkoopwinst en € 1.234 per goal bleef na herladen behouden. In andere scenario’s zijn afwijzen, zelf intrekken, een herzien loon, een gewijzigd pakket en aanvaarden beproefd. Bij afwijzen en intrekken bleef de uitgave nul. Ook de route via een specifieke kalenderdag, onderhandelen bij een tweede club, wijzigen van een huurvoorstel, clubontwerp, teruggaan, annuleren, offline laden en dubbel bevestigen zijn opnieuw doorlopen.

### Selectie, financiën en kalender

Op de nieuwe ZIP zijn vier afzonderlijke carrières voor contractverlengingen gebruikt. De combinaties waren 320 en 390 pixels, elk via Selectie en via Geld. In iedere proef zijn negen contracten verlengd. De gezamenlijke daling van de kas sloot in iedere afzonderlijke wereld aan op € 279.000 aan kosten. Het saldo van de 271 andere clubs bleef gelijk. Die uitkomst is voor en na herladen vergeleken. Ook de 36 geweigerde verlengingsvoorstellen zijn via de andere ingang gecontroleerd. De jeugdproef controleerde zestien ingangen, 48 ongeldige bedragen en zestien keer volgen en weer verwijderen.

Bij Eigendom veranderde een storting van € 52.351 de kas van Magdeburg van € 166.255 naar € 218.606. Het privévermogen in contanten daalde van € 6.500.000 naar € 6.447.649. Het geld van PSV bleef apart. Op drie breedtes zijn ongeldige stortingen, afbreken, weigeren, toestaan en weer intrekken van de noodmachtiging getest. Op de financiële pagina’s zijn de clubkas, lonen, prognoses en verwerking van geboekte bedragen vergeleken bij PSV, Ajax en Excelsior op dagen 0, 1 en 3. Bij Excelsior stond op dag 3 € 15.220 loon open. De proef nam die schuld mee bij de aansluiting tussen het resultaat en het kasverloop.

In de klokproef waren in de startmaand 25 toekomstige dagen te kiezen. De vier stopopties zijn op elke datum aangezet en de sprong is geannuleerd, op 320, 390 en 820 pixels. De 300 keuzes veranderden de speeldatum niet. Tijdkeuzes liepen via zes ingangen door tot 23.59 uur. Het laatste tijdstip bleef na herladen staan. Bij afzonderlijke transferproeven volgden op een bod van 12.00 uur het akkoord van 14.00 uur en op een bod van 09.00 uur de afwijzing van 11.00 uur. Op de laatste transferdag werd één voorbeeld om 22.00 uur om 23.00 uur afgerond. Een ander voorbeeld van 23.00 uur verliep om 23.59 uur. De tijden en bedragen beschrijven de gebruikte proefwerelden.

### Schermen en tactiek

In Chromium zijn de 114 bestemmingen ook op 820 × 1180, 1180 × 820, 768 × 1024, 1024 × 768, 1366 × 1024 en 507 × 1024 gemeten. Bij die 684 weergaven meldde de tabletproef geen overloop, afkapping of tekst onder de ingestelde grens. Bij het smalste tabletvenster waren de vijf tactiekschijven kleiner dan 44 pixels. De tests koppelden alle basisnummers en invallers aan de spelerskaart. Ook concepten, profielbezoek, terugkeer, schermrotatie, de gekozen vijf, hun tien veldcoördinaten bij de aftrap en de bewaarde formatie na hervatten zijn getoetst. In de proeven voor kleurbetekenis zijn 392 controles verricht bij FC Volendam, ADO Den Haag, Roda JC en Ajax.

In het overdrachtspakket staan de aanvullende scripts bij Proeven en de ruwe uitvoer bij Bewijs. De log extra349 eindigt bij de start van de jeugdproef met een ontbrekende import. De tijdelijke testmap bevatte op dat moment nog geen verleng.py. In extraHerhaling349 is die testmap eerst volledig gevuld. De herhaling bevat ook de doelpuntproef met expliciet opnieuw openen.

### Clubs, profielen en de transfermarkt

De clubproef gebruikte twee werelden, één in het eerste seizoen en één in het tweede. In beide waren 272 clubs. Van ieder clubprofiel zijn zes tabbladen, de achtergrond en een spelersprofiel met vier onderdelen gecontroleerd. De 544 clubbezoeken leverden samen 3.264 tabcontroles en 2.176 controles binnen spelersprofielen op. De kleinste selectie telde zes spelers, de grootste veertien. Op 320 en 390 pixels zijn daarnaast elk 46 verwijzingen bij de interlands gevolgd. Ook de herhaalde verwijzingen naar hetzelfde land telden mee.

Via Transfers, Scouting en de tegenstander waren er per breedte 32 ingangen voor 26 verschillende spelers. De zaakwaarnemer brak alle 64 gesprekken na het voorstel van één euro weekloon af. De proef controleerde de naam bij terugkeer, de vastgelegde eerste ronde, de eindstatus, de samenstelling van alle selecties, de vrije spelers, het uitblijven van een bod en de clubkassen. Dit is ook na herladen gecontroleerd. Bij de verkoop van een eigen club werd de koopsom één keer betaald en ontvangen. Na offline hervatting bleven de vijf spelers, het terrein, de identiteit en de clubkas behouden.

### Twee vensters en herstel bij een opslagfout

De aanvullende proef `vensterbod.py` zet een contractaanbod aan Fabian Kaiser klaar in het tweede clubkantoor. In het andere venster bewaart de eigenaar ondertussen een favoriete trainer. Op 320 en 390 pixels is eerst de financiële waarschuwing afgewezen. De invoer bleef behouden. Bij bevestiging van hetzelfde voorstel herkende de opslag het verouderde venster. De knop **Back-up downloaden** leverde een eigen bestand met precies één voorstel en zonder de nieuwe favoriet. De bestaande carrière hield de favoriet en kreeg geen bod. Tot dat moment bleven in beide versies alle 272 kassen ongewijzigd.

De back-up is in een nieuw, offline browserprofiel geïmporteerd. De stand bevatte het bod. De eerste tik op **Verder** stopte om 11.30 uur en die tijd stond er na heropenen nog. Zie `vensterproef349.log`. Bij de eerste opzet sloot de browserautomatisering de bevestigingsvraag automatisch. Daardoor werd het bod niet verstuurd en bleef de editor terecht open. In `vensterbod349.log` staat die eerste uitkomst. De herhaling controleert afbreken en aanvaarden afzonderlijk.

Ook bij geforceerd ruimtegebrek kon een herstelbestand worden gemaakt. Toen een tabblad werd gesloten tijdens het schrijven bleef de voorgaande wereld met de metadata en de speeldagen intact. De onafhankelijke tests voor een verdwenen speeldag, een oud verwijderverzoek, een onvolledige import en de terugweg vanuit het hoofdmenu staan in `rechten349.log`.

### Bevoegdheden, cijfers en onderlinge koppelingen

| Proef op de uitgepakte site | Gecontroleerde uitkomst |
| --- | --- |
| Na ontslag en zonder club | Na ontslag bij PSV is het oude kantoor alleen nog te lezen. Solliciteren blijft mogelijk. Drie procedures zijn afzonderlijk geweigerd, getekend of afgesloten. Na een wisseling van bevoegdheid werd een oude kasvoorwaarde niet meer aangeboden. |
| Directie en trainer | Eén kandidaat wees beperktere vrijheid af. De andere trad in dienst met één boeking van € 7.000 tekengeld. De test onderscheidde een tegenbod, een akkoord, uitstel en een weigering. |
| Media en clubfinanciën | Eerst annuleren, daarna bevestigen boekte eenmaal € 10.408 in het fonds of in de clubkas volgens de gekozen besteding. Een ingetrokken bod van Cádiz liet het dossier van een andere club ongemoeid. |
| Beloften en selectie | Een afspraak over 52 speelminuten werd actief bij ondertekening. Een afzonderlijke proef bewaarde de toezegging van 197 minuten en een intentie apart. Het spel verving niemand automatisch in het vijftal. Bij PSV en ADO werden elk negen profielen met sortering en terugkeer gecontroleerd. |
| Sportieve cijfers | Twee wedstrijden met samen vijf doelpunten voor en twee tegen leverden vier punten op. Na drie strafpunten bleef één punt staan. Nulwaarden, gemiddelden en de bronwedstrijden zijn vergeleken. |
| Clubbeheer | Het stadionplan, de zes voorzieningen en de raming zijn gecontroleerd in de rollen van trainer en eigenaar. Bij gecontroleerde stadiongroottes van 120.000, 149.500 en 136.000 is de maximale uitbreiding getest. Na hervatten was er geen tweede betaling. |
| Scouting en oefenduel | Twee reizen van € 695 elk, twee rapporten om 09.00 uur en twee brieven om 12.00 uur, inclusief een leeg rapport. Na offline herladen kloppen de verlanglijst en de leesstatus. Bij een uitnodiging voor een oefenduel was er na het tegenvoorstel één nieuwe aanvraag. De oude brief was afgehandeld. Dag en kas bleven gelijk. |
| Menu en financiën | De zoekproef kwam vanuit 114 bestemmingen terug met de oorspronkelijke zoekterm. De proef met gecombineerde voorkeuren doorliep 16 tegels, 120 weergaven, 198 uitgeklapte details en 163 vervolgkoppelingen. Via Overzicht, Boekhouding en Prognose zijn de focus en terugweg vanuit Verslagen en Contracten met aanraking, Enter en spatie gecontroleerd. |

Zie de afzonderlijke logboeken `rechten349.log` en `koppelingen349.log`. Dit zijn voorbeelden uit proefcarrières. Ze gelden per gekozen spelstand en rol.

### De kalender en de eerstvolgende reactie

KV-05 is heropend toen de oude proef direct na het verlopen van een oefenvoorstel de uitnodiging van FC Twente verwachtte. Met de actuele wereld kon dat de eerdere transfertermijn verhullen. Bij offline openen op 14 juli toont PSV correct een bod voor 15 juli. De aangescherpte proef weigert alleen dit bod via de transferlijst, heropent de carrière en vergelijkt de overgebleven uitnodiging voor 18 juli en de andere bieding voor 20 juli met de export. Het accepteren van het tegenvoorstel van Feyenoord leverde in de andere proef één thuisduel op 14 juli op. De [kalendernotitie](kalender-3.0.md) bevat de volgorde en de behouden gegevens. De spelcode kon gelijk blijven.

In de eerdere logboeken `achterstand349.log`, `hervatproef349.log` en `kalenderpad349.log` staan de te beperkte aannames, eerst over de uitnodiging en daarna over een lege lijst na de afwijzing. De nieuwe proef controleert de identiteit en voorwaarden van het andere bod. Beide uitkomsten zijn bevestigd in `voorrang349.log`.

### Wat de bedieningstabel bewijst

De [bedieningstabel voor deze ZIP](interface-bediening-3cad5fe5.tsv) heeft per breedte 2.969 regels. Van de 2.957 actieve ingangen zijn er 2.818 verschillende combinaties van actie en scherm. Er zijn 1.800 gewone acties en 1.018 tabcombinaties, aangevuld met 139 herhaalde ingangen. Apart gecontroleerd zijn onder meer 389 clubverwijzingen en 208 spelersverwijzingen per breedte. De overige twaalf bedieningselementen per breedte waren in de beginsituatie uitgeschakeld. De tabel is opnieuw uit de meetbestanden opgebouwd. Afgezien van de ZIP-identificatie komen alle regels overeen met de meting op 558c058e.

Een invoer, een bevestigingsvraag, een geopende kaart of een eerste overgang is bewijs van die specifieke reactie. De 5.914 actieve ingangen vertegenwoordigen dus geen 5.914 volledig doorgespeelde loopbanen. De afzonderlijke scenario’s hierboven leggen de verdere gevolgen vast. Voor UI-04-01 en UI-26-11 is er nog geen bewijs voor iedere vervolgkeuze, combinatie van rechten en dynamische toestand.

De hele reeks van acht tests voor de reactie, het bodarchief, de transferdossiers, de termijnbetaling bij beide partijen, de begroting, de verkoopruimte, de licentie en het toezicht is daarna op dezelfde ZIP herhaald. Alle acht zijn geslaagd. Zie `termijnen349.log`. In beide transferproeven ontving FC Twente € 370.000. Het tekengeld kwam ten laste van Go Ahead Eagles. De promotievoorwaarde van € 11.000 en de afspraak over 10% van de winst bleven afzonderlijk open. De proef met financieel toezicht controleerde annuleren, bevestigen en eenmalig afkopen na herladen op drie schermformaten.

## Uitgave en grenzen van de controle

De volledige proef met `bash tools/install.sh --test` bouwde en controleerde dezelfde ZIP. Alle 27 installatie- en distributietests en 3.360 speltests slaagden. Er waren geen overgeslagen speltests. De browsertest controleerde onder meer de 558 offlinebestanden, drie vensterformaten, een los duel, strafschoppen, voorkeuren, de clubcarrière, een eigen competitie, het landentoernooi, export, import, offline herstart, mobiel schieten en laden vanaf een subpad. De controle van de uitgave vergeleek alle 560 bestanden met de gebouwde bron. Zie `release349.log`.

Van de twaalf oorspronkelijke eindpunten zijn UI-15-01, UI-22-02, UI-23-02, UI-26-14 en UI-27-02 getoetst. In de [interactieve checklist](voortgang.html) staan de overige zeven apart. De proef voor de [echte toestellen](toestelproef-3.0.html) heeft veertien stappen per omgeving. De browser en de geïnstalleerde webapp op telefoon en iPad hebben elk een eigen verslag. De schermmetingen in Chromium vervangen geen bediening op een Galaxy A36 of in Safari op een iPad. Daarmee blijven UI-20-05, UI-24-02, UI-24-07 en UI-28-01 open voor echte bediening en luisteren. UI-04-01 en UI-26-11 vragen om verder bewijs van vervolgkeuzes. UI-28-02 blijft op de afgesproken pauze staan. Het lopende spelonderzoek is niet vooruitgespeeld.
