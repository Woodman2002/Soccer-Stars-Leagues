# Welke ideeën uit Kaatsvoetbal helpen in Soccer Stars Leagues?

**De beste aanwijzing is vaak te zien op het moment van kiezen.** Bij een huurspeler hoort de koopknop bij de afspraak. Bij een gedeelde plaats wil je weten wat de doorslag geeft. Bij een wissel wil je kunnen zien welke bal de invaller haalt. De eerste twee ideeën passen bij beide spellen. Voor het derde heeft Soccer Stars Leagues zijn eigen schijven en wedstrijdgegevens nodig.

## Waarop berust de vergelijking?

- **Wens van de maker.** De [opdracht](werkopdracht.md) en de [latere keuzes](besluiten-3.0.md) vragen om duidelijke Nederlandse uitleg, precieze betalingen, speelvrijheid en behoud van de eigen kleuren, spelers en spelregels van SSL. Een makkelijker te lezen loon moet het bedrag zijn dat de club echt afspreekt.
- **Ontwerp en advies.** De voorbeelden uit het ontwerp tot 17.0 en de tien tips bij 18.0 leverden vragen op. De tips melden onder meer vier werelden van dertig jaar, hergebruiken ook metingen uit 17 en vermelden een snelle proef zonder echte wedstrijden. Dit zijn bevindingen van de afzender. De onderliggende lange reeksen zijn hier niet herhaald. De genoemde aantallen promoties en faillissementen zijn geen streefwaarden.
- **Broncontrole.** De laatste aangeleverde speelbare versie is **Kaatsvoetbal 18.0, build 2**. Bij de hercontrole kwamen alle 468 bestanden van de aparte spelmap overeen met de [aangeleverde ZIP](besluiten-3.0.md). Voor [17.0, build 1](onderzoek-3.0.md) gold dat voor alle 461 bestanden. Van de 85 JavaScript-bestanden uit 17 zijn 23 gelijk gebleven en 62 gewijzigd. In 18 kwamen er zeven bij. Een bestandsnaam met 16 of 17 erin bewijst dus geen gelijk gedrag.
- **Spelproeven.** Hieronder staan de eerder uitgevoerde handelingen in de lokale browser, proeven met de spelmotor en invoer die voor een grensgeval is vastgezet. De [nieuwe browserproeven](meting-3.0/bediening/kaats18.md) gebruikten de twee originele versies in afzonderlijke profielen. De verschillende proefversies van SSL 3.0 vormen samen geen herhaling op de uiteindelijke ZIP. Bij ontbrekend speelbewijs waren de bestanden van Kaatsvoetbal wel beschikbaar.

## KV-05 · Hervatten en de volgende beslissing vinden

*Onderwerpen 34 en 35. Trainer bij ADO Den Haag, begin van de carrière.*

In [Kaatsvoetbal 17](bediening-hercontrole-3.0.md) kostte de terugweg uit de kalender twee tikken. In [18, SSL 2.48 en SSL 3.0](bediening-vervolg-3.0.md) volstond één tik. Bij Kaatsvoetbal bleef na een omweg via de post de termijn van het eerste contract zichtbaar. Bij SSL bleven club, datum en eerstvolgende duel gelijk.

**Keuze.** Houd de korte terugweg en laat de dringendste beslissing al bij hervatten zien. In de [aparte PSV-proef](kalender-3.0.md) stond eerst de uitnodiging van FC Twente voor 18 juli vooraan. Feyenoord wachtte maar tot 13 juli. Na herstel kreeg Feyenoord voorrang, ook bij een oude opslag. Na accepteren en offline herladen stond het duel van 14 juli op de kaart.

**Grens.** Het contract van ADO en de twee uitnodigingen bij PSV zijn verschillende situaties. De [tikmetingen](meting-3.0/bediening/bediening.txt) en [herlaadproef](meting-3.0/bediening/voorrang.txt) meten automatische bediening met één opzettelijke vergissing. Menselijke zoektijd en spontane fouten blijven onbekend.

## KV-06 · Voorbereiden en een doelpunt terugkijken

*Onderwerpen 01, 02, 04, 06 en 07. Een eigen opstelling kiezen en na afloop onderzoeken hoe de goal viel.*

In beide Kaatsvoetbalversies koppelt de bron opstellingen aan fases van de wedstrijd. In 18 houden `analysis16.js` en `ui16.js` clubduels en interlands bij de analyse uit elkaar. De bediening voor het terugvinden van contacten in `film17.js` bleef gelijk. In de [gespeelde wedstrijd tegen Willem II](meting-3.0/bediening/kaats18.md) ging de trainer vanuit zijn bewaarde opstelling naar de analyse van de 3–1. Op een kwart van de snelheid stapte hij van 2,46 naar 2,31 seconden en weer vooruit naar het doelpunt. Na hervatten waren het plan en het wedstrijdblad met de opname er nog.

**Keuze.** Laat de speler van het verslag naar de echte zet springen. Behoud schijfposities, kracht, balcontacten en de kanswaarde in SSL. Bij de [proef met elf zetten en drie goals](statistieken-3.0.md) bleven alle drie de doelbanen beschikbaar. Bij [Roda tegen TOP](veld-3.0.md) bracht **Vorig contact** de film naar de tweede aanraking op stap 53. Een oude uitslag zonder film krijgt geen verzonnen reconstructie. De eigen strafschoppen en botsingen vragen afzonderlijke spelproeven omdat de lijnen in Kaatsvoetbal anders werken.

**Terug naar de bronwedstrijd.** Bij de [proef met dezelfde clubs op dezelfde datum](../tests/duelbron49.py) openen de twee bewaarde uitslagen van 14 juli 2026 ieder hun eigen teamcijfers. Bij 1–0 hoort de competitie, bij 2–3 de nationale beker. Een wedstrijd met bewaarde film opent ook de zetten. De lijst gebruikt de datum en de naam uit het gekozen seizoen. Een los toernooi gebruikt het rondenummer. Na terugkeer blijven de ploeg, de selectie van wedstrijden en de plaats in de lijst behouden.

## KV-07 · De tegenstander leren kennen en bij rust wisselen

*Onderwerpen 05, 08 en 16. Als trainer beslissen met kennis van de eerdere duels.*

De [bron van 17](spelerscijfers-3.0.md) gebruikt waargenomen opstellingen en weegt blessures, reserves en de volgende speeldag. In 18 laat `ai15.js` de voorbereiding in de carrière afhangen van het analysevermogen van de trainer, ook bij duels tussen computerclubs. In `fitness10.js` telt bij verlenging mee wie hoe lang bleef staan. Dat ondersteunt de vraag uit de tips of een trainer overal dezelfde informatie en kansen heeft. Het gemelde puntenvoordeel van betere trainers is hier niet nagemeten. In de [drie openingsduels van ADO](meting-3.0/bediening/kaats18.md) ging het aantal waarnemingen van de tegenstander van nul naar één. Tegen Willem II verving Joey Bos bij rust Gijs Meijer. Tegen Telstar veranderde de opstelling met dezelfde vijf spelers. Tegen Almere City wisselden beide teams een speler. Dit onderscheid is ook in SSL nodig. De uitslagen vertellen niet of de trainer een goede wissel koos.

**Keuze.** In SSL mag een [geheime wissel](../tests/tactics.test.mjs) het plan van de ander niet verraden. Behoud de afzonderlijke kwaliteiten. In [N-07](spelerscijfers-3.0.md) hadden beide specialisten rating 69. De speler met 161% vrij bereik scoorde van ver. De andere haalde met 55% de bal daar niet, maar vond als enige de smalle doorgang. De [praktijkproef van de opleiding](opleiding-praktijk286.md) houdt het wedstrijdplan bij de zichtbare verslagen. Het diploma zelf veranderde het gespeelde duel niet.

## KV-08 · De hele selectie beoordelen en jeugd laten doorstromen

*Onderwerpen 09, 11, 14, 15 en 18. Trainer bij ADO, eerste trainingsweek.*

In de [browserproef met 17](vergelijking-selectie-loopbaan-3.0.md) waren de vijf basisspelers en drie reserves herkenbaar. Eén keuze gaf acht spelers normale training. De scout noemde de prijs en verwachte rapportdatum. Lucas Willems stroomde als negende door. In de [herhaling op 18](meting-3.0/bediening/kaats18.md) ging de € 6.000 voor de scout werkelijk uit de kas. ADO had nu geen leerling. Bij NAC, eveneens derdeklasser met acht spelers, stroomde Jens Peters door. SSL had zeven spelers en toonde wat uitval van één reserve betekent. Bij Nico Koch kostten zeven ingeplande precisietrainingen samen één betaling van € 8.000. Een geboekte training bewijst nog geen groei.

**Keuze.** Toon de verwachte terugkeer en de inzetbare groep naast de eigen trainingskeuzes. Behoud afzonderlijke aanleg, medische begeleiding en het verschil tussen een schatting en een bekende waarde. [Bij 46 gelijke scoutingsmarges](meting-3.0/scouting/README.md) van 66–68 hadden vijftien spelers werkelijk rating 67. De [eerste dertig minuten bij Chaves](jeugdopleiding-3.0.md) bleven aan de huurclub gekoppeld. De wissel en de klok waren voor die controle ingesteld.

**Grens.** De proef bij ADO vergeleek het plannen, de [herstelraming](selectie-3.0.md) en het dossier. Langdurig medisch effect volgt daar niet uit. De [selectieproef](../tests/rollenvergelijking49.py) bevat geen blessure na een verlenging. De [eigen staf van SSL](personeel-3.0.md) kent bovendien een tijdelijke aanstelling, een afzonderlijk loon en een medische vrijgavedag. Die vragen een eigen toets.

## KV-09 · Van eerste bod tot volgende loonbetaling

*Onderwerpen 12 en 13. Manager bij ADO in seizoen 1.*

De [vijf marktkeuzes](markt-vergelijking-3.0.md) omvatten in beide spellen een afwijzing, voorcontract, huuroptie, verlopen voorstel en te veel beloofde speeltijd. Kaatsvoetbal 18 bood de koop aan bij de huurovereenkomst en vroeg bevestiging. SSL bood meer voorwaarden en twee mogelijke kantoren, maar de koop via het profiel was meteen definitief.

**Keuze.** Laat beide ingangen in SSL dezelfde controle openen met club, datum, optieprijs, loon, rol en resterende kas. Zonder voldoende geld kon ADO niet kopen. Met € 600.000 extra proefgeld en € 47.035 aanwezig bleef na betaling van € 330.000 precies € 317.035 over. De volgende loonbetaling voor de selectie ging van € 12.292 naar € 12.339. Het contract, de termijnen, de zaakwaarnemer en de voorwaardelijke koop bleven afzonderlijk te beoordelen.

**Grens.** De [Kaatsvoetbalproef](../tests/marktkaats49.py) gebruikte de browser en ingestelde antwoorddagen. De deadline van één voorstel verschilt van het einde van een inschrijfperiode. Kaatsvoetbal telde deelnames. Bij de [SSL-proef](../tests/marktkeuze49.test.mjs) waren zes invalbeurten van één minuut slechts 6 van 540 inzetbare minuten. De afspraak van 7% bleef onvervuld. De zes deelnamelijsten en wisselmomenten waren proefinvoer.

## KV-10 · Voor een werkgever werken en een eigen club leiden

*Onderwerpen 17, 28, 29, 30 en 31. Eerst trainer bij ADO, daarna een eigen club naast de baan in een ander land.*

In de [eerste vergelijking](vergelijking-selectie-loopbaan-3.0.md) kon de trainer van ADO zijn opzegging afbreken, daarna vertrekken of vrij beginnen. In [18](meting-3.0/bediening/kaats18.md) lukte dit opnieuw. Bij Arsenal leverden twee competitieduels genoeg loon op om in Gouda VV Kompas Zuid op te richten. Het scherm splitste het oprichtingsbedrag in licentie, organisatie en de nieuwe clubkas. De trainer van Arsenal bleef in dienst toen hij als eigenaar in Nederland Alessio Galli aanstelde.

**Keuze.** Houd de geldstromen en [bevoegdheden](rollen-3.0.md) per club herkenbaar. Bij [Olympia](oprichten-3.0.md) konden vijf vrije spelers tekenen. Bij een onderling duel met de eigen werkgever kan de gebruiker alleen kijken of simuleren. In de [proef bij FC Twente](eigenaarsloopbaan-3.0.md) besliste Matteo Bianco in 21 en 16 duels over de ploeg. De eigenaar tekende het eerste contract van Lirim Vojvoda en verleende de trainer elk seizoen apart het recht om jeugdcontracten te sluiten.

**Grens.** Bij Kaatsvoetbal 18 stond bij de opening geen vacature voor bondscoach open. Met € 0 privé was ook geen aandelenkoop mogelijk. De club in oprichting speelde hier nog geen duel. De [bondscoachproef](../tests/bondscoach44.py) en [aandelenkoop](aandelen-3.0.md) in SSL staan op zichzelf. Bij Twente ontving de eigenaar voor de proef € 32.555.000 privégeld, precies de koopprijs van 51%. Dat zegt niets over de tijd die het kost om de koopsom zelf te verdienen.

## KV-11 · Een bestuurlijke afspraak en de reactie van de achterban terugvinden

*Onderwerpen 10, 19, 21, 32 en 33. Trainer aan het begin van het seizoen en bij de terugblik.*

In [Kaatsvoetbal 18](meting-3.0/bediening/kaats18.md) antwoordde het bestuur bij ADO de ene keer direct met een tegenvoorstel en de andere keer op de aangekondigde datum na bedenktijd. Na de 2–4 tegen Telstar verklaarde de uitslag vier punten verlies aan steun. De persoonlijke nieuwskop opende de juiste partij. De kop meldde wel **Gisteren** op de speeldag zelf. De wedstrijddatum en de datum van de speelronde verschilden één dag.

**Keuze.** Gebruik in SSL het gespeelde duel ook voor de datum, het nieuws, de [clubgeschiedenis](clubprofiel-3.0.md) en de [bestuurlijke beoordeling](bestuur-3.0.md). Bij de [proef met PSV en Ajax](../tests/achterban49.test.mjs) bleef de vertrouwensscore bij de 5–4 van dag 55 in het interview na de jaarwisseling 54 op 100. De kasbelofte na het tegenvoorstel en het toenmalige doel hoorden bij het afgesloten seizoen. Een later gewijzigde doelstelling mag die uitleg niet overschrijven.

In de [nieuwe trainersloopbaan van MVV in 18](meting-3.0/bediening/kaats18.md#een-bestuursgesprek-uit-het-vorige-jaar) bleef het oorspronkelijke gesprek na de jaarwisseling volledig leesbaar. De nieuwskop over de return met Helmond en het oordeel ‘Eerste zege’ telden echter de 3–1 na negentig minuten, hoewel MVV na verlenging met 3–4 verloor. Voor SSL zijn de uitslag van het duel, de stand over twee wedstrijden en de plaatsing dus drie aparte gegevens.

**Grens.** In SSL is voor de archiefproef bij PSV het seizoenseinde ingesteld. In de gespeelde [clubcarrière van MVV](plaatsing-vergelijking-3.0.md) en de nieuwe trainersloopbaan bij MVV in 18 liep het programma door tot seizoen twee. Het eerdere gesprek met ADO is in hetzelfde seizoen heropend.

**Winst over twee duels.** De [terugblik bij MVV in Kaatsvoetbal 18](meting-3.0/bediening/kaats18.md) gebruikte de stand na 90 minuten terwijl de film ook de verlenging bevatte. Bij de [tegenproef in SSL](../tests/slotnieuws49.test.mjs) klopte de score, maar de winnaar van het tweeluik werd de winnaar van de return genoemd. De uitleg gebruikt nu het vastgelegde resultaat over beide wedstrijden. De uitslag van de return blijft afzonderlijk leesbaar.

## KV-12 · Een aankoop afwegen tegen wat de club nog moet betalen

*Onderwerpen 20, 25, 26 en 27. De 34 Nederlandse clubs bij de start, met ADO als werkgever. Aparte controles bij wachtclubs en financiële problemen.*

De [openingsstanden](meting-3.0/clubgeld.md) laten het risico van weekbedragen zien. In 17 bedroeg het spelersloon bij ADO € 10.130 per week. In veertien boekingen kwam dat op € 527.000 per jaar, 37,1% van de geraamde inkomsten. In de eerdere SSL-proef vormden 52 betalingen van € 11.378 samen € 591.656, 66,9% van de raming. Het [kasboek](meting-3.0/kasboek.md) vergelijkt daarnaast thuisopbrengsten, premies, schuld en investeringen. Deze starts gelden voor die meting.

In [18](meting-3.0/markt/vergelijking18/README.md) ging MVV in een van de twee proeven van € 120.000 naar € 359.000 in veertien ronden. Tv en sponsor brachten elk € 182.000 op. Daar ging € 125.000 loon vanaf. De jaarafrekening moest nog volgen. Bij een schuld van één jaaromzet na vier schuldjaren gaf dezelfde beslisregel bij 10.000 gespreide invoerwaarden 110 faillissementen na schuldhalvering, 305 bij gelijke schuld en 818 na verdubbeling. Dit zijn drie grensproeven, geen gespeelde carrières.

**Keuze.** Laat bij een aankoop zien wat direct overblijft en wanneer de volgende verplichting vervalt. Geef ruimte voor herstel en beoordeel krediet en betaalbaarheid apart. Behoud de [eigen loonstappen](meting-3.0/markt/weeklonen/README.md) en de precieze betalingen in SSL. De afronding van € 6.850 naar € 7.000 bij Galli maakt een afrekening moeilijker na te rekenen. Neem de bedragen, promotiebijdragen of aantallen faillissementen uit de referentie niet als norm. Wie al op steun heeft gerekend, mag die niet nog eens als extra kas zien.

## KV-13 · Zien wie doorgaat en of de club mag starten

*Onderwerpen 22, 23 en 24. ADO in de competitie, MVV op de wachtlijst en een afzonderlijk landentoernooi.*

De [zeven routes](plaatsing-vergelijking-3.0.md) laten zien waarom uitleg bij de stand helpt. Bij MVV volgde in 17 na Helmond Sport een play-off tegen FC Emmen en in 18 tegen De Graafschap. In 18 kon MVV na de handtekening van de vijfde speler voor het volgende jaar op 9 augustus 2027 verder. Beide spellen hadden een vrije Copa América. De poules en regels voor plaatsing verschilden.

**Keuze.** Leg de gevolgen bij de loting, de gedeelde plaats en de bekerroute uit met de werkelijk ingedeelde teams. In SSL gaf de kunstmatig gelijkgemaakte 0–0-competitie pas na de beslissingsduels een kampioen. Sportieve plaatsing gaat vooraf aan de inschrijving. Die vraagt vijf inzetbare spelers én geschikte voorzieningen. In de [tien jaar van proef 121](meting-3.0/duur121/inschrijfmomenten.md) strandden 18 van de 2.720 inschrijvingen. Bij drie latere reglementaire uitslagen ontbrak op de wedstrijddag een geblesseerde. Dit zijn verschillende oorzaken en beslismomenten.

## KV-14 · Een oude carrière openen, een speeldag afwerken en herstellen

*Onderwerpen 38 en 39. Vrije trainer, 272 clubs, eerste volle competitiedag.*

Na de [eerdere proef met 17](opslag-3.0.md) is in de [nieuwe browserproef](meting-3.0/bediening/kaats18.md) een export van 17 in 18 geopend en een stand van SSL 2.47 in 3.0. Beide verwerkten 128 wedstrijden en openden de stand opnieuw na een afgebroken update. SSL bewaarde 5.096 zetten en 128 rapporten. De duur, berekening van buitenlandse duels, opslagvorm en hoeveelheid bewaarde gegevens verschillen.

**Keuze.** Behoud de controle op een bruikbare oude installatie, de [herstelmogelijkheid](opslag-bewijs-3.0.md) en de uitgebreide wedstrijdanalyse. Meet opstarttijd, lezen, spelen en export apart. De meting gebeurde tijdens ander rekenwerk. Een snelheidsranglijst of uitspraak over fysieke telefoons volgt er niet uit.

## Vijf onderwerpen met een eigen maatstaf

- **03 en 37.** Bij [richten met de schijf](veld-3.0.md) zijn hoek en kracht te meten. De gebruiker van de [Vriendenbeker](vriendenbeker-3.0.md) geeft bovendien het toestel door aan een andere speler. Voor het richten met precies deze schijven en het hervatten van een gedeelde beker is geen gelijkwaardige proef in de referentie vastgesteld.
- **36 en 40.** Bewaar de eigen [instellingen en kleuren](instellingen-3.0.md). Meet realisme aan de eigen gebeurtenissen. In de [tienjarige clubproef](meting-3.0/duur121/README.md) volgden op 17.826 ingeplande competitieduels 17.823 echte aftrappen. Dat is een andere vraag dan het aantal promoties uit de tips.
- **41.** Controleer per kandidaat de [techniek](techniek-3.0.md), eerdere carrières en de werkelijke distributie. De vergelijkingen bewijzen geen volledige eindcontrole van een latere ZIP. De [opdracht](werkopdracht.md) blijft bepalend voor de open controles.

## Het wedstrijdverslag naast Kaatsvoetbal 18

In een oefenwedstrijd ADO–Willem II stond in de uitslagen van Kaatsvoetbal 18 een 2–2. In de analyse was ook een vijfde treffer in minuut 98 te zien. De snelle toegang tot belangrijke momenten en het direct tonen van de stand zijn bruikbaar in Soccer Stars Leagues. Voor de stand gebruikt SSL de officiële uitslag. Een korte film kan immers maar een deel van het duel bevatten. Alleen als de doelpuntenlijst aansluit op de stand verschijnt het scoreverloop naast de namen.

In het SSL-verslag PSV–AZ staan de uitslag, de ruststand en de laatste twee treffers boven de kanscijfers. Via de doelpuntenlijst kan de speler de elf doelpunten uit dit duel terugvinden. Ernaast staat per doelpunt de toenmalige stand. Wissels staan in tijdsvolgorde. Bij het terugkijken zijn de klok bij het schot en de klok bij het doelpunt afzonderlijk benoemd. De knop Terug herstelt het tabblad, de geopende lijsten en de plaats in het verslag.

De offline controle in `tests/verslagveld49.py` omvat vijf breedtes met gewone tekst en een minimale lettergrootte van 24 pixels in Chromium. De afzonderlijke proef van Verloop gebruikt zes breedtes met alle 44 zetten en alleen de 11 doelpunten. Bij de eerste opzet braken tijden en kanswaarden af. Bij de herhaling bleven ze op alle 330 regels heel. Een smalle weergave zet de beschrijving nu onder de tijd en xG. In `tests/weergave06.py` krijgen een ontbrekende meting en een gemeten 0,00 ook afzonderlijke controles.
