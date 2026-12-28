# Soccer Stars Leagues 2.47 · gezamenlijke controle

**Stand vóór het onafhankelijke onderzoek.** De basis is de goedgekeurde versie 2.46.1 op `912b1e16234625c4793e2c91df3220e2d4e4603f`. De bevindingen over 2.46 zijn op die basis opnieuw onderzocht. De zeven fasen zijn samengevoegd. De lokale spel-, installatie-, distributie- en browsercontroles zijn geslaagd. De eigenaar wil het onafhankelijke onderzoek en een vergelijking met de nog aan te leveren Kaatsvoetbal-ZIP afwachten. De langetermijnproef op 2.47 is daarom **nog niet begonnen**. De eerdere afzonderlijke proef van 2.44 blijft uitgesteld.

## Controle van de aangeboden versie

- De ZIP `Soccer-Stars-Leagues-2.47-Pages.zip` telt 536 bestanden en is 29.989.825 bytes groot. De SHA-256 is `c913695b06acad60ca40b1d3657cadbf774088eafe429f907a61742906a61cfa`. De ZIP in de projectmap en de geteste ZIP zijn identiek. De uitgepakte inhoud is per bestand met de bouw uit de bron vergeleken.
- De lokale opdracht `bash tools/install.sh --test` voltooide 19 installatie- en distributietests, 1.586 speltests en de Chromium-proef op de ZIP. Geen speltest werd overgeslagen, afgebroken of als nog te doen gemarkeerd. Offline hervatten, een subpad, het oefenveld, aanraking en stadiongeluid zijn in de laatste stap gecontroleerd.
- Afzonderlijk zijn onder meer opslaan en migreren in meerdere vensters, opslagtekort, onverwachte sluiting, afgebroken updates, een open oud tabblad, import van ongeldige bestanden, oude films, herstel na grafische uitval en rollen gecontroleerd. De aanvullende reeks omvat ook metingen en herhaalde scenario’s. Die tel ik niet bij het aantal speltests op. De controles met een tijdslimiet voor herstel van het speelveld en één volle transferweek zijn zonder gelijktijdige browserbelasting herhaald. De limieten bleven intact.
- De eerste samengestelde reeks gaf 56 fouten op 1.572 speltests. Veel gevallen gebruikten stilzwijgend een vaste selectie, een specifieke speler of loonsom. Voor zulke grensgevallen is het oorspronkelijke vertrekpunt vastgelegd. De [verantwoording per testgroep](selectieprofielen.md) beschrijft de verwachtingen en extra controles voor de gewijzigde beginsituatie. Een volgende volledige reeks slaagde. Na de laatste verbeteringen aan het bodveld, de contractduur en de opstellingsknoppen is de reeks opnieuw uitgevoerd op de genoemde ZIP.
- De eerdere onderzoeken laten zien waar de grootste onzekerheid zit. Volg vooral hoeveel speelgerechtigde spelers clubs rond dag 17 hebben, de betaalbaarheid van hun komende verplichtingen en de kwaliteit van de hele selectie na meerdere jaren. Controleer veranderingen via de besluiten achter die cijfers. De resultaten over oudere versies hieronder zijn geen duurproef voor 2.47.

## Wat je merkt

- Bij **Spelbeheer** zie je hoe groot één carrière ongeveer is, wanneer het spel bewaarde en wanneer er een export is aangemaakt. Je kunt de browser om blijvende opslag vragen. De browser mag weigeren. Een aangemaakte download blijft een andere zaak dan een gecontroleerd bestand op je toestel. De herinnering na een seizoen kan uit. Bij een opslagfout kun je de actuele stand uit het nog geopende venster exporteren.
- Bij doorspelen zie je het aantal afgeronde dagen. Stoppen kan na de lopende dag. Ongewijzigde bestanden blijven bruikbaar na een update. Clubliederen zijn een aparte keuze. Het complete archief voor de website bevat ze nog steeds.
- De korte rondleiding komt één keer bij het beginnen van een clubcarrière in de browser. Kies **Overslaan** of later **Menu → Korte uitleg opnieuw bekijken**. Een andere browser, een ander webadres of gewiste sitegegevens kan de voorkeur niet kennen. De afzonderlijke melding voor een back-up heeft een eigen schakelaar.
- **Transfers** opent de compacte markt met keuze uit alle kandidaten, kopen, huren, vrije spelers en internationaal. De knop **Toon kwaliteiten** wisselt de weergave. Scouting en Transfers openen dezelfde dossiers voor Rapporten en Shortlist. Ook je eigen selectie en huidige contracten blijven bereikbaar.
- Een trainer kan de financiële grenzen bekijken. Een eigenaar kan het bestuur uitdrukkelijk toestemming geven om een sponsor te kiezen en het contract te tekenen. De eigenaar kan het mandaat intrekken. Het vervalt bij verlies van de meerderheid. Getekende afspraken blijven gelden. Geen automatisch mandaat voor personeelszaken of transfers.
- Op een staand scherm staat het tactiekveld rechtop. De gespeelde wedstrijd gebruikt nog steeds dezelfde opstelling. De rustige stand voor losse duels en oefenen geeft beide kanten meer tijd. De carrière behoudt haar normale klok. De schotkaart en film maken afronding van heel kleine en grote kansen zichtbaar.

## Metingen met dezelfde invoer

Eén MB staat voor een miljoen bytes. Voor tijdmetingen in Chromium is dezelfde Cloud-machine gebruikt. De eerste opslag omvat het eenmalig samendrukken van een al ver gevorderde wereld. De vervolgmetingen wijzigen een instelling in de wereld, zonder nieuwe wedstrijden te spelen. Het zijn geen totale wachttijden van de kalender.

| Meting | Vóór | Na |
|---|---:|---:|
| Wereld als JSON, dag 112 | 38,54 MB | 31,48 MB |
| Tekst in packed23, incl. omgezette knock-outverslagen | 15,57 MB | 12,59 MB |
| Losse analysis21 in deze carrière zonder club | 4,08 MB | 0 MB |
| Spelgegevens onder alle IndexedDB-sleutels | 38,54 MB | 25,70 MB |
| Geschat IndexedDB-gebruik in leeg profiel | 22,48 MB | 12,45 MB |
| Exporteerbaar gzip-bestand | 16,40 MB | 11,42 MB |
| Eerste opslag bestaande wereld, eenmaal | 311 ms | 736 ms |
| Opnieuw bewaren, mediaan van 7 | 436 ms | 272 ms |
| Terugladen, mediaan van 7 | 404 ms | 359 ms |
| Kopie in Chromium, mediaan van 7 | 341 ms | 260 ms |
| Transferdag 2, Node / Chromium | 4,950 / 3,773 s | 3,026 / 2,651 s |
| Gewone dag 28, Node / Chromium | 2,308 / 2,346 s | 1,622 / 2,464 s |
| Speelronde 18, Node / Chromium | 9,425 / 7,508 s | 8,819 / 6,893 s |
| Overdracht naar worker en terug, S1 d112, mediaan van 9 | 856 ms | 809 ms |
| Eerste week S2, vrije trainer in Chromium | 243,2 s | 33,1 s |
| Eerste bezoek en offline installeren | 38,08 MB | 13,42 MB |
| Kleine wijziging in één stijlblad | 34,55 MB | 0,224 MB |
| Aantal spelers per club bij de start | 9 | 7–11 |
| Gemiddeld loon per club per week bij start | € 53.256 | € 57.907 |
| Gemiddeld verschil tussen de beste en vijfde speler | 3,99 | 6,89 |

De opslagmeting gebruikte Chromium 156.0.8078.79 met tijdelijke profielen zonder vooraf opgeslagen bestanden. Het oudere dag-112-bestand is geen verse start met de nieuwe selectie. Op die manier meten we het opslageffect afzonderlijk. Dit verklaart ook waarom de metingen afwijken van de genoemde 41 MB en 0,6 seconde op een server. De meting is een momentopname. Bij de eerdere tussenproef met dezelfde opslagcode maar zonder de laatste schermwijziging duurde de eerste opslag 811 ms en een volgende opslag in de mediaan 333 ms. De variatie geeft aan hoe voorzichtig de tijdwinst moet worden gelezen. Ook de browser reserveert ruimte en comprimeert zelf.

## 1 · Carrières, historie en bescherming

De [inventaris per scherm en spelonderdeel](wedstrijdgegevens-2.47.md) laat zien dat ook verslagen van andere clubs nodig blijven. Een eigen film bewaart de oude keuzes. Wedstrijden zonder film kregen een compacter, verliesvrij formaat met terugval op volledige gegevens. Een eerder afzonderlijk bewaard veld met 240 knock-outverslagen is in de meting opgenomen in packed23. Geen van die analyses is weggegooid. De actuele gegevens, het lopende duel, de index en de gewijzigde verslagdagen worden in één transactie vastgelegd. De controle op twee vensters blijft ook voor verwijderen en importeren actief.

- In de zuivere opslagvergelijking bleven 40 eerdere standen, de eindwereld, 1.642 uitslagen en de kalender met 2.202 toen geplande wedstrijden inhoudelijk gelijk. Bij export als JSON wordt negatieve nul gewone nul. De vergelijking normaliseert dat ene numerieke representatieverschil. Versies 2.46.1 en 2.47 tijdens de opslagfase, seed 23901, vrije trainer, S1 tot dag 112, 272 clubs, vier workers en twee helften van 120 seconden.
- De import controleert ook structuur, verwijzingen, verslagdelen en limieten op omvang vóór en na uitpakken. Een ongeldige import mag de bestaande carrière niet overschrijven. Kwaadwillige tekst blijft tekst. De opstartcode staat in een eigen bestand zodat uitvoerbare inlinecode is geblokkeerd.
- De browser liet vanaf vier afgesloten jaren te veel historie achter bij een volgende dag. Een jeugdspeler die de sport verliet verdween na het samenvoegen en eerdere verkopen ontbraken bij marktwaardes. De nieuwe verwerking voegt de uitgestroomde speler toe, vernieuwt de gecomprimeerde cache en geeft ook verkopen van vorig seizoen door. Op een echte S5-stand van 2.45.3 met seed 23901 bleven alle 4.118 transacties behouden. Er waren 1.318 relevante transacties. De afwijking in 2.753 geldbedragen verdween bij de vergelijking van 3.139 spelers. De gerichte jeugdproef controleert ook het opnieuw laden uit IndexedDB.

Bij een oude PSV-carrière van **2.36** (seed 23722, S1 d1, geen wedstrijden) heb ik ook het opnieuw openen in 2.36 zelf vergeleken. De controledag en twintig relaties werden al in die versie bijgewerkt. Bij de overstap van de heropende stand naar 2.47 verdween of veranderde geen bestaande waarde. Wel kwamen velden voor stadions bij 272 clubs, werkgevers bij 87 landen en stemming, herkomst en week bij 1.044 buitenlandse spelers erbij, plus buitenlandse registratie en ingangsjaar van tv-rechten. Voor deze carrière begint het nieuwe recht pas in S2. Deze proef is met de oude speelbare ZIP aangemaakt. Daarnaast zijn bestaande jaarstanden van 2.45.3 en 2.46 gebruikt voor de onderbrekingsproeven. Na sluiten tijdens import, opnieuw openen en opnieuw importeren waren hun volledige inhoudscontroles gelijk. Ook sluiten tijdens het omzetten van de oudere opslag is gecontroleerd.

Voor de oude wedstrijdbeelden speelde de browser in 2.46.1 met vier clubs en seed 246147, 2 × 30 seconden. Twee duels waren klaar en een derde stond na drie zetten stil. Na de overstap en herimport in 2.47 waren er drie uitslagen, waaronder de voortgezette wedstrijd, twee films met tien en zeven zetten en één compact verslag.

## 2 · Dagen en spelupdates

De zwaarste dubbele berekeningen waren promotiekansen tijdens dezelfde zoekronde en herhaalde vraagprijzen voor één onderhandeling. Het hergebruik stopt wanneer de geldigheid kan veranderen. De clubs blijven alle opties bekijken. Oude verslagen hoeven tijdens gewone dagen niet heen en weer. De gegevens voor voorbereiding, formatie en statistiek gaan wel mee. Een lang blok meldde eerder te lang niets. Een bericht na iedere dag voorkomt dat de browser een werkend proces voor stilgevallen aanziet.

Voor de zuivere snelheidsvergelijking zijn twee opeenvolgende werkversies van 2.47 gebruikt, vóór de nieuwe selectie. Seed 23901, S1, 2 × 120 seconden. Dagen 2 en 28 hadden geen officiële duels. Dag 18 telde er 16. Node meet drie paren per dag. Chromium meet de echte dagopdracht exclusief schermopbouw en opslag, één paar per dag en drie paren op dag 28. Twee van de drie gewone dagen gingen sneller. De mediaan van de drie was trager. Er is dus geen vaste winst aangetoond voor die dag. Bij een afzonderlijke controle bleven zes eindwerelden met 45.847 logregels gelijk, inclusief de afgewezen mogelijkheden. Deze controle omvatte ook dag 105 en openingsdagen van 4711 en 90210.

De **eerste week van seizoen 2** is op beide speelbare ZIP’s doorgelopen vanaf dezelfde oudere carrière van 2.46, seed 23901, dag 0 tot 7 zonder wedstrijd. In 2.46.1 begon het spel na 90 seconden dezelfde week lokaal opnieuw uit te rekenen. Bij 2.47 kon de worker het in één keer afmaken. Beide exports zijn veld voor veld vergeleken. Het enige verschil was het opslagnummer dat de import bewust aan de kopie toekent. Dit is één meting per ZIP, zonder gelijktijdige testbelasting. De voorafgaande 2.47-proef met dezelfde kalendercode duurde 37,5 seconden. Het verschil is geen voorspelling voor iedere week. Een eerdere parallelle proef haalde de grens van 90 seconden ook in de nieuwe versie niet. De controle zonder concurrerende proeven hield dezelfde tijdslimiet.

De update controleert de inhoud per bestand en maakt pas na de hele kern de nieuwe versie beschikbaar. De 118 optionele clubgeluiden zijn samen 24,35 MB. Bij afbreken van die download blijven de gewone spelgeluiden en de offlineversie beschikbaar. De kern- en pakketdownload zijn afzonderlijk gemeten over lokaal HTTP zonder transportcompressie. Ook dubbele verzoeken van de eerste pagina en serviceworker tellen mee.

Voor beide versies is exact dezelfde opmerking aan het stijlblad toegevoegd in een aparte kopie. In 2.46.1 werden 534 bestanden opnieuw opgehaald. In 2.47 waren het drie verzoeken voor twee verschillende bestanden, waaronder twee voor het updatescript. Dat script bevat ook de controlesommen. De 0,224 MB geldt dus voor een kleine volgende update op 2.47. De stap van 2.46.1 naar 2.47 verandert veel meer bestanden. Het optionele pakket werd na de onderbreking in twee delen van 16,74 en 7,62 MB opgehaald. De tussentijdse offline herstart werkte. De volledige Pages-ZIP voor de beheerder bevat alle geluiden.

## 3 · Nieuwe selecties

De [twintig paren met identieke seeds](selectieprofielen.csv) omvatten per versie 5.440 geldige ploegen. Bij 2.46.1 stond de gemelde reeks bij 5.340 ploegen exact vast. De bank, leeftijd en aanleg verschilden al. In 1.750 oude en 1.729 nieuwe ploegen was de bank gemiddeld ouder dan de sterkste vijf. Het aantal ploegen met een ster die minstens zeven punten boven de tweede speler uitkwam ging van 0 naar 492. Ook het aantal gelijkmatige vijftallen met maximaal drie punten tussen de eerste en vijfde nam toe, van 47 naar 533. Het nieuwe bestuur weegt de financiële ruimte, rol, contractduur, leeftijd en opleiding bij de samenstelling van nieuwe carrières. Er is geen correctie achteraf op de sterkte van het vijftal. Een aangenomen voorgeschiedenis is geen gesimuleerde loopbaan. Oude carrières houden hun selectie.

Het aantal vrije spelers met minstens 90 ging in twintig starts samen van 40 naar 39. In 60 echte benaderingen van PSV kwamen er 12 respectievelijk 11 handtekeningen tot stand. Een vrije topspeler kan dus voor een club kiezen. De reden van vertrek houdt verband met de arbeidsvoorwaarden en omstandigheden. Van de ploegen met een negatieve openingskas kwamen er in de nieuwe starts meer voor, 551 tegen 340. Het aantal met een negatieve jaarinschatting ging van 524 naar 712. De vraag is of die clubs kunnen betalen, bijsturen en herstellen. De [profielen en contractproeven](selectieprofielen.md) behandelen ook het loon, de eerste competitie, versieverschillen en de tests die specifieke historische selecties nodig hebben.

## 4 · Clubontwikkeling en geld

### Wat de oude carrières laten zien

Dezelfde vijf spelers volgen is iets anders dan elk jaar de vijf sterkste spelers kiezen. Per club is daarom ook de wisseling van de vijf op spelersnummer nagegaan. Een terugkerende huurling kan het verschil van een seizoen wegnemen. Pensioen wordt als vertrekreden meegeteld. Het wordt niet dubbel als sterkteverschil geboekt.

- **Sterkte.** In de openingsgroep onder 55 bij 2.46.1 waren op S1 dag 112 28 van de 39 clubs sterker. Hun groep won 1,856 punt. Huur droeg 1,000 bij, vrije spelers 0,297, koop 0,277, jeugd 0,221 en ontwikkeling 0,062. Afronding verklaart 0,001 verschil. De drie hogere groepen stegen 0,978, 0,933 en 0,380. Dat moment ligt vóór de jaarlijkse ontwikkeling. In de eerste jaarovergang van 2.46 telden juist ook voorcontracten voor 0,544 en ontwikkeling voor 0,338 bij de laagste groep. Aanleg, training, leeftijd en minuten werken op elkaar in. Deze waarneming scheidt hun individuele causale bijdrage niet.
- **Programma.** In de uitgangsmeting op dag 112 hadden alle 272 clubs gespeeld. Bij acht lege clubseizoenen in oude standen van 2.45.3 bleek de eis op dag 17 doorslaggevend. Een ander probleem trad op bij Moreirense in 2.45.2. Vijf spelers waren onder contract, één raakte langdurig geblesseerd. Na twee duels volgden dertien reglementaire nederlagen. Alle vijftien duels stonden in de kalender. De waarschuwing voor inschrijving telt speelgerechtigden, toont termijn en ontbrekende spelers en leidt naar contracten, markt en jaarplan. Een volle kas sluit het tekort aan profs niet uit.
- **Noodploeg.** De uitweg via de eigen jeugd vergt een beschikbare kandidaat, overeenkomst en loon. Een extra regeling voor amateurs zou de inschrijfregels en markt wijzigen. Dat is een afzonderlijke ontwerpkeuze. Er is geen gratis of altijd beschikbare vervanger toegevoegd. Ook een gemiste inschrijving kan een gevolg van eerder beleid zijn.
- **Geld.** Bij 2.46 in S2 stonden bij de jaarafsluiting in divisies 1 t/m 4 en de wachtkamer respectievelijk 0, 0, 1, 1 en 2 clubs rood. In diezelfde volgorde zagen we 1, 0, 3, 6 en 5 clubs van een tussentijdse min naar een niet-negatief saldo gaan. De waarnemingen bevatten ook clubs met herhaalde verliezen. Het zijn verschillende signalen. De proeven op krediet toetsen onder meer kas, betaaldata, eerdere achterstanden en afdwingbare ontvangsten.
- **Snelle verkoop.** Voor Levi Koster ontbreken de biedgeschiedenis en tussenstanden waarmee de precieze keten is te controleren. Van een vergelijkbare verkoop zijn drie contracten en beide overdrachten nagegaan. Bij 2.46, S2 dag 1, koos Ruslan Ponomarenko voor Vitória SC, € 3.000 tekengeld, € 1.491 per week en een afkoopprijs van € 425.000. Andere clubs onderhandelden al of misten ruimte. Van Union Berlin is vóór de handtekening geen onderhandeling teruggevonden. Op dag 5 betaalde Union de afkoopprijs. Na tekengeld en € 1.739,50 verdiend loon resteerde voor Vitória € 420.260,50 vóór gedeelde kosten en eventuele andere posten. Na een transfer en verhuur elders kon Levante op dag 10 € 722.000 betalen waar de club eerder op zijn begroting vastliep. Union hield na aankoop, € 2.000 tekengeld en € 2.070 loon nog € 292.930 over vóór gedeelde kosten. De promotievoorwaarde van € 54.000 was bij de jaarovergang niet vervuld. De vaste uitgaven van Levante waren in S2 € 797.275. De speler maakte nul officiële minuten en had nog drie jaar contract. Van de vijf verkopen in 2.46 binnen 26 dagen na een transfervrije inschrijving waren er twee al via een voorcontract afgesproken bij de vorige jaarovergang. Drie betroffen de vrije markt. Dit ene geval laat zien wat de koper riskeert en waarom andere clubs konden afhaken. Het geeft geen uitsluitsel over de prijsstelling op de hele markt.
- **Instroom.** Van 224 marktregistraties met het label Transfervrij in S2 van 2.45.3 waren er 133 eerder overeengekomen voorcontracten. Van de overige 91 waren er 51 eerste profcontracten. Nog 105 eerste profcontracten liepen rechtstreeks via de opleiding en zitten niet in die 224. De omvang van deze categorie is geen betrouwbare telling van spelers die op de openbare vrije markt zijn weggehaald. Een registratie telt slechts eenmaal.
- **Dekking.** De oude metingen van 2.45.3 en 2.46 betreffen seed 23901, vrije trainer, tweemaal 120 seconden. In 2.45.3 zijn vijf afgeronde seizoenen met 11.480 uitslagen beschikbaar, waaronder vier reglementaire. In 2.46 waren dat twee met 4.521 uitslagen. De exacte oude proef voor 4711 en 90210 tot S2 dag 42 was niet beschikbaar. De eerdere opeenvolgende versies delen een deel van hun beginwereld. Die tellen niet als onafhankelijke nieuwe carrières.

### Inschrijving en vroege tekorten

In de [startmetingen](selectieprofielen.md) steeg het aantal negatieve jaarbegrotingen op niveau vier van 63 naar 167 van 1.280. In de wachtkamer daalde het van 309 naar 257 van 320. Bij Twente kon één euro tekort op de factuurdag of op de eerstvolgende loondag de lening blokkeren. Bij volledige dekking bleef voor bestuur en eigenaar na betaling precies nul over.

Bij de zes weigeringen in S5 van 2.45.3 ontbraken één tot vier spelers. Ook huur zonder huursom stuitte op een verbod. Bij herhaling van dag 17 met 2.46.1 bleven zeven **gewijzigde plaatsingen** verkeerd in de historie staan. Vijf clubs vielen af en twee schoven door. Boavista stond al buiten de indeling. In 2.47 kloppen alle zeven ook na herladen. Eerdere jaren, uitslagen en verslagen bleven gelijk.

Bij [PSV in 2.43](archief/uitkomsten-2.43.md) bleven ondanks € 18.585.830 twee contracten over. Het meetprogramma deed geen handmatige biedingen voor de gebruikersclub. In een aparte proef met twee contracten op 2.46.1 bracht één zelfstandige zoekronde één handtekening en twee open voorstellen. Niemand nam de aankopen van een stille trainer bij PSV of een eigenaar bij Twente vanzelf over.

### Verschillen per niveau

In 2.46, S2, seed 23901, zijn loon en aankopen jaartotalen in miljoenen euro per geboekte divisie. De lening is de openstaande hoofdsom in duizenden euro. Achterstand telt clubs met opeisbaar achterstallig loon bij ten minste één beoordeling.

| Niveau | Clubs | Spelersloon | Aankopen | Lening | Achterstand | Twee verliesjaren |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 64 | 498,56 | 716,09 | 0 | 0 | 0 |
| 2 | 64 | 184,46 | 265,28 | 23 | 2 | 5 |
| 3 | 64 | 106,70 | 129,33 | 0 | 3 | 4 |
| 4 | 64 | 57,51 | 37,60 | 108 | 7 | 12 |
| Wachtkamer | 16 | 9,12 | 2,17 | 4 | 5 | 6 |

Bij 43 stijgers namen de tv-rechten en spelerslonen tegenover S1 met € 214.000 en € 186.702 toe. Bij 43 dalers namen ze met € 339.000 en € 27.400 af. Dit zijn afzonderlijke medianen. Heerenveen kreeg € 572.000 minder aan rechten terwijl het loon € 360.335 toenam. In deze twee jaren ging geen club failliet. Bij 2.45.3 waren er zes uitspraken in vijf jaren, alle in de wachtgroep.

### Ontwikkeling en doorverkoop

Onder 55 stegen tot S1 dag 112 in 2.46.1 de gemiddelde sterkte van de vijfde speler (+1,28), bank (+1,01) en gehele selectie (+0,92). De gemiddelde leeftijd daalde 0,12 jaar. De weeklonen van de aanwezige spelers stegen samen gemiddeld € 1.326 per club. AZ verving een 70 door een huurling van 71 bij een basisgemiddelde van 72.

In 2.45.3 stegen tot S6 bij de kleine clubs zonder uitspraak en met minstens acht eigen spelers 23 van 24. Van alle 39 stegen er 31, vijf vielen terug en drie misten een volledig vijftal. Dit helpt de eerdere 25 van 26 duiden. Blijvende convergentie bij de nieuwe starts is hiermee niet vastgesteld.

### Trainer, eigenaar en vrije trainer

Een oudere stand uit 2.46, seed 23901, S2 dag 172 met 2.269 uitslagen is per rol afzonderlijk tot S3 dag 0 verwerkt. Bij Anderlecht zijn de startdatum van de trainersbaan en een verlenging van één naar vier jaar gecontroleerd. De eigenaar kon na aankoop van 51% van Twente de trainer verlengen en een speler tekenen. Voor deze aankoop is op de testkopie de koopsom als privévermogen beschikbaar gemaakt na controle dat het zonder geld mislukte. Bij de vrije trainer ontstond geen stilzwijgende baan of bestuursbevoegdheid. De aparte rolcontrole speelde geen extra duels. Dit geeft gericht bewijs, geen twee volledige carrières per rol.

De eigenaar van Sporting CP stelde zichzelf na het laatste duel aan. In de uitgangsversie kreeg hij daarvoor nog € 179.000 aan premies. De herstelde berekening laat de prestaties vóór zijn aanstelling buiten de premie. Bij Spezia en Arouca verdween respectievelijk € 18.000 en € 3.000 aan onterechte AI-premies. Een later door die trainer begeleide beslissingswedstrijd kan wel meetellen. Loon en ontslagvergoeding blijven apart.

## 5 · Wedstrijd en trainers

De test met twee trainers op achttien gelijke posities bij seed 123 gaf vijf verschillende keuzes en bij herhaling voor iedere trainer dezelfde uitkomst. Dat laat een verschil bij deze situaties zien. Voor een algemeen oordeel over alle trainers is die proef te klein. De keuzelogica, waarnemingsgrenzen en wedstrijdfysica zijn ongemoeid gelaten. Conform de aanvulling hoort de vergelijking van 300 wedstrijden bij gewijzigde wedstrijd-AI. Er zijn geen doelpunten, gelijke spelen of thuiseffecten bijgestuurd.

De precieze steekproef van 695 duels was niet beschikbaar. In 2.46.1 tot S1 dag 112 (seed 23901) waren er 1.280 gespeelde competitieduels. Gemiddeld 5,466 goals, 123 keer gelijk (9,61%) en negen keer 0–0. Thuis won 593 keer, uit 564 keer. Voor een volledig eerste seizoen van 2.46 op diezelfde seed waren het 813 thuiszeges en 809 uitzeges op 1.792 competitieduels. In S2 waren dat 802 en 833 op opnieuw 1.792. Deze waarnemingen laten geen vaste richting zien. Ze bewijzen evenmin dat thuis spelen nooit uitmaakt.

Het spel toont de bestaande opkomst en financiële gevolgen van publiek. De toets vond geen betrouwbare reistijd per ploeg die een extra fysieke straf kan onderbouwen. Er is geen vaste thuisbonus. De [controle van xG](kansen.md) beschrijft de vier goals bij een opgeslagen nul en de negen gemiste kansen die anders op 1,00 konden uitkomen.

## 6 · Bediening

De [schermkaart](schermkaart.md) telt 109 vaste ingangen in 16 centra. De oudere schatting van 102 is met deze telmethode niet gereproduceerd. De weergave van de potentiële piek verklaart nu dat de scout het huidige niveau en de piek met afzonderlijke marges inschat. Het vooruitzicht voor het volgende jaar heeft een eigen aanduiding. Er is geen rating opgehoogd.

De layoutproef bezocht zeven schermen bij 320 × 568, 390 × 844, 412 × 915, 844 × 390 en 1280 × 800. De extra proef verdubbelde de berekende CSS-tekstgrootte per element. Het zijn browserproeven, geen echte telefoons of gebruikers. Het toetsenbord, de toegankelijkheidsboom, voorkeur voor minder beweging en contrast van tekst op meetbare egale achtergronden zijn afzonderlijk gecontroleerd. Tekst op beelden en kleurverlopen is uitgesloten van de geautomatiseerde contrastberekening. Voorleesvolgorde en bediening zijn niet met een fysieke schermlezer beoordeeld. De [telefoon- en speelproef](speelproef.md) bevat vijf opdrachten zonder begeleiding en een inschatting voor vertalingen.

### Omvang van het eerste scherm

Deze vergelijking gebruikt de standaardweergave van beide versies bij een nieuwe PSV-carrière, seed 23901, S1 d0, nul duels. De samenstelling van de selectie kan hier verschillen. Woorden in gesloten details tellen niet mee. De schermhoogtes zijn de inhoudshoogte gedeeld door de vensterhoogte. Alle velden links van de pijl horen bij 2.46.1 en rechts bij 2.47.

| Scherm op 390 × 844 | Woorden | Schermhoogtes | Teksten onder 12 px | Bediening kleiner dan 44 px |
|---|---:|---:|---:|---:|
| Planning | 767 → 74 | 3,47 → 0,99 | 3 → 0 | 19 → 0 |
| Geld · overzicht | 352 → 84 | 3,58 → 1,03 | 5 → 0 | 18 → 0 |
| Markt | 419 → 175 | 3,47 → 1,65 | 74 → 0 | 23 → 0 |
| Competitie | 128 → 128 | 1,49 → 1,72 | 6 → 0 | 34 → 0 |
| Opstelling | 260 → 259 | 3 → 3,01 | 32 → 0 | 19 → 5 |
| Contracten | 263 → 256 | 2,71 → 2,67 | 1 → 0 | 14 → 0 |
| Agenda | 69 → 68 | 1,14 → 1,2 | 14 → 0 | 11 → 0 |

De automatische kleurcontrole op 390 px omvatte 453 meetbare tekstdelen. De laagste gemeten verhouding was 6,5 op 1. 442 andere tekstdelen hadden geen eenduidig meetbare achtergrond.
Op de marktpagina waren er 231 en 64 gemeten tekstdelen. Op de competitiepagina ging het om 36 en 35 bedieningselementen.

### Vijf handelingen op een telefoonscherm

Vergelijking op 390 × 844 in Chromium met dezelfde geïmporteerde stand uit 2.46.1. Seed 23901, S1 d0, PSV en voor de geldwaarschuwing Caen. Voor de aftrap gebruikten we een eigen competitie. Geen volledige wedstrijden gespeeld in deze proef. We telden een tik of invoer als stap. Scrollen, import, controles en export telden niet mee.

| Taak vanaf het cluboverzicht | Stappen 2.46.1 → 2.47 | Uitkomst op beide versies | Wat veranderde op het scherm |
|---|---:|---|---|
| Opstelling wijzigen | 6 → 6 | Menu → Tactiek → plek 5 → bank → Amine Alaoui → Als standaard. De export toont hem in de basis voor Nicolas Diomandé. Alle negen spelers en de kas bleven behouden. | De knop voor de bank ging van 43 naar 44 px. De drie knoppen voor opstellingsvarianten hebben nu ook minimaal 44 px. De vijf schijven op het veld behouden de schaal van het speelveld. Bij 320 px breed zijn ze circa 33 px, op 390 px circa 41 px. De spelers zijn ook via de lijst te bedienen. |
| Speler kopen | 9 → 9 voor het bod, daarna 2 → 2 bij heropenen | Via Transfers → Kopen gaf Leonardo Rocha persoonlijk akkoord. West Brom wees €1.294.000 af wegens vervangingskosten. In een aparte kopie leidde €2.100.000 tot een tegenbod van €4.149.000. Na heropening lagen accepteren, tegenvoorstel en intrekken voor. De expliciete acceptatie en gevolgen zijn hieronder gecontroleerd. | De kaart toont een geschatte waarde van circa €1,3 miljoen. Het invulveld bleef exact €1.293.000. De knop voor acceptatie van het tegenbod groeide van 39 naar 44 px. |
| Verlengen | 7 → 7 | Selectie → Contracten → Bradley Dupont. Bewust twee seizoenen gekozen, voorgelegd en apart ondertekend. Weekloon €14.942 → €15.848, last +€47.112 per loonjaar. De kas daalde eenmalig €45.000. | De contractenlijst ging van 14 naar 0 bedieningselementen onder 44 px. De knop voor twee seizoenen groeide van 105 × 35 naar 105 × 58 px. |
| Geldprobleem onderzoeken | 3 → 3 | Waarschuwing Caen → Bedragen en betaaldata → Spelers en lonen. De kas was −€11.057, de loonachterstand €0. Tot dag 3 resteerde €18.697 te dekken na €852 vaste ontvangsten en €8.492 aan verplichtingen. De trainer kon naar de contracten, het bestuur besliste over lenen. | De twee vervolgknoppen groeiden van 36 en 39 naar 44 px. De eerste stond bij deze proef in 2.47 niet meer geheel in het openingsbeeld. ‘Inbare termijnen’ werd ‘Termijnen die je nog kunt innen’. |
| Volgende wedstrijd starten | 2 → 2 | Naar wedstrijd → Zelf spelen. In een eigen competitie verscheen het speelveld voor Manchester City – PSV op dag 1. Pauzeren en export bevestigden dat de speler PSV bestuurde. Geen uitslag berekend. | Beide knoppen stonden meteen in beeld en maten op beide versies minstens 44 × 44 px. |

**Afhandeling van het hogere bod.** Eén transfer in het register, één nieuwe speler bij PSV en geen resterende inschrijving bij West Brom. West Brom ontving €4.149.000. PSV betaalde daarnaast €8.000 tekengeld. Van €5.091.306 bleef precies €934.306 over, zoals vóór bevestiging getoond. Rocha tekende voor drie seizoenen op €3.139 per week. Na opstellingswijziging, verlenging, weigering, tegenbod en ondertekening zijn de volledige geëxporteerde spelwerelden per stap gelijk op de lokale opslag-id na.

**Wat de tussenproef nog blootlegde.** In 2.46.1 en de eerste onderzochte 2.47-bouw (`ae9d92d9…`) sprong ‘Naar contract’ voorbij het bodveld. Die knop was 39 px hoog en het veld 42 px. Na herstel brengt ‘Naar bod’ (82 × 44) het veld (326 × 46) direct vrij in beeld. De boven- en onderrand lagen op 412 en 458 px en het midden was aanklikbaar zonder terugscrollen. De keuze ‘Vandaag antwoord vragen’ werkte via het hele label van 300 × 56 px. Het oude script had alleen het selectievakje gemeten.

**Beperkingen.** Het aankoopvenster van de afgewezen offerte telde na akkoord 654 → 672 woorden. Geen horizontale paginaoverloop op de gemeten routes. De proef gaat over uitvoerbaarheid. Begrip, zoektijd en tikgemak bij mensen vergen de aparte vijfpersonentest.

## 7 · Broncode

De twee niet aangeroepen modellen stonden in twee bundels. Verwijdering scheelde samen 156.205 bytes aan JavaScript. De gemeenschappelijke delen voor spelers en trainersmarkt zijn gedeeld. De bestaande afronding of berekening van de groeiverwachting van de rondeworker en de afwijkende formulering in de trainersmarkt blijven apart. De opbouw van de carrière en [contracten](onderhoud-contracten.md) gebruikt deelbestanden in de oorspronkelijke volgorde. Bij 123, 4711 en 90210 kwam voor en na het verplaatsen dezelfde wereld uit de generator. De drie paren losse duels van twee keer 120 seconden leverden ook dezelfde uitkomst op. Nieuwe spelregels en de opschoning zijn hierbij afzonderlijk vergeleken.

De [korte speluitleg](spel.md) staat los van [eerdere onderzoeken](archief/README.md). De huidige publicatiewijze blijft gelden. Het [voorstel voor GitHub Releases](releases.md) is nog geen besluit.

## Rechten en privacy

De [inventarisatie](rechten-2.47.md) behandelt de 272 clubemblemen, de gevolgen van een privé-repository, de mogelijke eigen vervangers en GitHubs noreply-adres voor toekomstige commits. De [lijst per geluid](geluiden-2.47.csv) noemt herkomst en risico bij 149 bestanden. De aanwezige gegevens geven geen zekerheid over publicatierechten. Alleen een optionele download kiezen lost die vraag niet op. Er zijn geen bronnen, opnamen, emblemen, rechten of accountinstellingen gewijzigd.
