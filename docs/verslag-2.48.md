# Soccer Stars Leagues 2.48

Alle vier onderdelen zijn in één versie samengebracht. Basis is 2.47 op `f4699b8`. De speelbare ZIP heeft SHA-256 `e9fcf68304bfeded207a97adbd822e9fe3ca0fa96ac6fa0d766d10559562cca1`. Onderzoek, screenshots en voorbeelden voor beeld en geluid staan los van de spelbestanden.

## Mijn oordeel

**Speelbaar als testversie. Ik adviseer 2.48 nog niet als vaste basis voor een lange carrière.** De keuzes en gesprekken zijn overzichtelijker en je kunt de uitslag van de computerschoten beter begrijpen. De oude werelden en herhalingen zijn bruikbaar gebleven. Bij de clubs zijn drie ernstige punten zichtbaar.

1. Een club kan na de inschrijving de vijfde speler verkopen en daarna vrijwel alle duels reglementair verliezen. Twee clubs waren samen goed voor 28 van de 30 reglementaire clubuitslagen.
2. Bij de wachtkamerclubs die meededen, bedroegen de spelersloonlasten samen 134,68% van de voetbalinkomsten. Van de 53 faillissementen vielen er 49 bij wachtkamerclubs, waarvan 36 buiten de stand.
3. Sterke ploegen winnen nog steeds vaker, maar in de vergelijkende proef leverde het verbeteren van een ploeg van 73 naar 78 in 2.48 aanzienlijk minder op dan in 2.47. In de carrières gingen de zwakste en sterkste startgroepen gemiddeld naar elkaar toe. De actieve spelersgroep werd ouder.

De drie werelden zijn op dezelfde ongewijzigde spelversie uitgespeeld. De bevindingen uit die eindtest staan hieronder. Er is geen aanpassing aan de resultaten, geen tweede trekking en geen ingreep achteraf in de spelversie gedaan.

## Tien seizoenen per wereld

De simulatie gebruikte de volledige wedstrijdmotor van de geleverde ZIP. De vrije trainer bleef zonder club en deed geen biedingen of andere ingrepen. De AI bestuurde alle 272 clubs in elke wereld. Standaardklok van twee keer 120 seconden, met waar nodig verlenging. Per wereld zijn 130 stappen vastgelegd. Na dag 28 is elke wereld in een nieuw proces hervat. Er is iedere keer gecontroleerd op een geldige seizoenovergang. Alle drie bereikten seizoen 11 op dag 0 met tien jaren historie en zonder gespeelde wedstrijd in het nieuwe seizoen.

| Seed | Uitslagen | Reglementair | Faillissementen | Transfers | Back-up S10 dag 112 | Back-up start S11 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 23901 | 22.892 | 23 | 15 | 10.529 | 28,28 MB | 20,55 MB |
| 4711 | 22.802 | 43 | 18 | 10.381 | 28,42 MB | 20,75 MB |
| 90210 | 22.850 | 1 | 20 | 10.216 | 28,52 MB | 20,75 MB |

Alle drie de werelden draaiden op dezelfde computer met drie aparte processen en twee rekenwerkers per wereld. Van de eerste start tot het einde van de laatste wereld duurde het 6 uur, 26 minuten en 53 seconden. Onder de **68.544 uitslagen** vallen 68.477 gespeelde wedstrijden en 67 reglementaire uitslagen. De afsluiting van de drie werelden gaf geen technische validatiefout of onverklaard transferverschil. Wel zijn er 110 onderzoeksmeldingen, waaronder 67 clubjaren zonder positieve ontvangsten in de gebruikte berekening, 33 onvolledige selecties op de laatste dag en tien jaarmeldingen over reglementaire uitslagen. De groepen kunnen overlappen. Dit is geen telling van 110 programmeerfouten.

### PSV in drie verschillende carrières

| Seed | Divisie in seizoen 1 tot en met 10 | Titels | Sterkste vijf bij begin en einde |
| --- | --- | ---: | ---: |
| 23901 | 1 · 2 · 2 · 1 · 2 · 2 · 2 · 2 · 2 · 2 | 0 | 77,0 → 71,2 |
| 4711 | 1 · 2 · 3 · 3 · 3 · 3 · 2 · 2 · 2 · 2 | 0 | 78,4 → 68,0 |
| 90210 | 1 · 1 · 1 · 1 · 1 · 1 · 1 · 1 · 1 · 1 | 5 | 78,0 → 86,6 |

In de eerste wereld begon PSV alle veertien competitieduels van het eerste seizoen met zijn sterkste vijf. De effectieve basis was bij de aftrap gemiddeld 77,56 tegen 72,40. PSV raakte de bal minstens zo vaak, maar had 50 schoten op doel tegen 75, creëerde 27,400 verwachte doelpunten (xG) tegen 55,125 en eindigde met een doelsaldo van 24–54. Dat verlies kwam dus al in de kansen tot uiting. Het niveau van de eigen trainer was bij die aftrappen gemiddeld 1,71 punt lager. Er stonden dat seizoen drie verschillende trainers voor de groep. Hoeveel invloed de wisselingen hadden, is onbekend. In de tweede wereld had PSV in seizoen 1 juist een hoger gemiddeld trainersniveau en toch een klein negatief kansensaldo. In de derde wereld won PSV vijf landstitels achter elkaar, van seizoen 2 tot en met 6. Paris Saint-Germain werd daar negen keer kampioen.

Over 53.312 gespeelde competitiewedstrijden hangt een vijf punten sterkere basis samen met ongeveer 0,57 extra doelpunt verschil per duel bij vergelijkbaar trainersniveau en openingsplan. Bij tien punten extra trainersniveau is dat 0,12. Deze cijfers beschrijven verbanden binnen de drie onderzochte werelden. De trainer, zijn keuze van tactiek en de kwaliteit van zijn spelers zijn niet onafhankelijk gekozen.

De sterkste vijf na het zomervenster geven een bruikbare aanwijzing. In 244 clubseizoenen stond een ploeg qua sterkte bovenaan in de hoogste divisie van haar land, soms gedeeld. Daaruit kwamen 92 titels, zeven zevende plaatsen en drie laatste plaatsen. Van de 219 met een volgend daadwerkelijk gespeeld seizoen gingen er vier een niveau omlaag. De achtste startploeg won drie titels in 237 clubseizoenen. Van de 213 met een bekend volgend seizoen degradeerden er 89. Deze cijfers laten ruimte voor langdurige dominantie en verrassingen. Ze bewijzen niet dat de invloed van beleid of spelerskwaliteit al goed is afgesteld.

### Extra onderzoek na de degradaties

In twee aanvullende vergelijkingen, samen 3.600 duels buiten de carrières, zijn alleen de onderzochte instellingen veranderd. Telkens 150 seeds met beide kanten, 300 duels per variant per versie. In de eerste reeks speelden 2.47 en 2.48 met seeds 24830001–24830150, een tegenstander van 73 met trainer 73 en vier combinaties van ploeg en trainer. In de tweede reeks met seeds 24831001–24831150 waren alleen de startposities van één speler verschillend. Beide reeksen gebruikten twee helften van 120 seconden. Op lage prioriteit kostten ze respectievelijk ongeveer 73 en 72 minuten naast elkaar. Deze duels tellen niet mee bij de carrière-uitslagen of de oorspronkelijke 13.200 vergelijkingsduels.

- **Spelerskwaliteit.** Bij twee trainers van 73 gaf een stijging van ploegsterkte 73 naar 78 in 2.47 een verbetering van 15 procentpunt winst en 1,47 goal per duel in het saldo. In 2.48 was dat 3 punten en 0,30 goal. Het gepaarde verschil tussen de versies is −12,00 ± 11,19 procentpunt en −1,17 ± 0,71 goal. De marge is ruim. De afname is groot genoeg om te onderzoeken hoe de nieuwe richtafwijking en de aangepaste keuze van schoten elkaar beïnvloeden. Deze vergelijking is verkennend en isoleert die twee wijzigingen niet.
- **Trainer.** Met dezelfde spelers van sterkte 78 won de ploeg in 2.48 onder de trainers van niveau 58, 73 en 85 respectievelijk 144, 156 en 171 keer op 300 wedstrijden. Een betere trainer helpt in dit voorbeeld. De tussenstappen zijn onzeker.
- **Opstelling.** Bij PSV in de eerste wereld begon de achterste schijf ruim 81 veldeenheden verder van de eigen doellijn dan bij de rivalen. Over alle competitieduels geeft 60 eenheden extra afstand een ongunstig verband met het xG-saldo. Bij dezelfde tegenstanders én trainers in heen- en terugwedstrijd blijft slechts −0,027 xG over. In de aparte proef met de veertien geregistreerde PSV-openingen, andere gegenereerde teams van 78 tegen 73 en alleen de achterste schijf verder terug, bleef het aantal overwinningen op 2.48 gelijk op 156 van de 300. De herschikking kan individuele duels veranderen. Een universele opdracht om die speler terug te zetten is hiermee niet onderbouwd.

### Ontwikkeling en niveauwissels

| Sterkte bij start | Vergelijkbaar | Gemiddelde start | Gemiddelde einde | Verschil | Gestegen | Gedaald |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Onder 55 | 98 | 47,58 | 53,70 | +6,12 | 82 | 15 |
| 55 tot 70 | 386 | 62,91 | 66,63 | +3,72 | 306 | 75 |
| 70 tot 85 | 278 | 76,53 | 78,73 | +2,20 | 199 | 76 |
| Vanaf 85 | 38 | 89,97 | 88,76 | −1,21 | 17 | 21 |

De vaste startgroepen vergelijken de eerste ochtend met de laatste speeldag van seizoen 10. Bij 16 van de 816 clubloopbanen ontbrak een volledige vijf op een van de eindpunten. Het niet meetellen van onvolledige ploegen kan vooral het beeld van de onderkant gunstiger maken. Bij 75 andere loopbanen ontbreken tussenmetingen voor een volledige verdeling over perioden. De tabel met de volledige start- en eindpunten blijft voor die clubs wel bruikbaar.

De grootste gemiddelde winst onderin ontstond tijdens de zomervensters. Rond de jaarwisseling ging gemiddeld juist kwaliteit verloren. Ook bij de sterkste groep kostten de jaarwisselingen kwaliteit. Tussenmetingen kunnen training en transfers binnen één periode niet uit elkaar halen. Een deel van de toenadering kan bovendien volgen uit het selecteren van de uiterste startgroepen. Ik zie een reëel risico op te veel toenadering, zonder bewijs dat het spel naar een voorgeschreven gemiddelde corrigeert.

Bij 1.150 degradaties met twee volwaardige zomermetingen werd de vijf 550 keer zwakker en 540 keer sterker. De mediane verandering was nul. Bij 1.187 stijgingen werd de vijf 766 keer sterker en 384 keer zwakker, mediaan +0,6. Wel verminderde de jaaropbrengst na daling bij de financieel vergelijkbare clubs met mediaan € 760.150, terwijl de loonlast maar € 89.034 afnam. Dat is een concreet financieel risico voor een ploeg die de dure basis houdt.

### Wanneer een club niet kan spelen

In **78 van de 8.160 clubseizoenen** staat geen enkel daadwerkelijk gespeeld clubduel. Dit omvat 64 clubseizoenen buiten de stand, twaalf op wachtkamerniveau en twee in de vierde divisie. Een club kan daarin nog wel reglementaire uitslagen hebben. Van de 67 reglementaire uitslagen waren 37 interlands en 30 clubwedstrijden. De 37 interlands betreffen Costa Rica, Nieuw-Caledonië, Tunesië, de Salomonseilanden, Chili en China. De selectie op de verschillende meetdagen, het transferregister en de uitslagen laten zien wat er bij twee clubs gebeurde.

- **FC Eindhoven, 23901, seizoen 8.** De club begon met vijf spelers, een kas van −€ 25.290 en € 61.120 open loon. Op dag 22 vertrok Henrique Ferreira voor € 11.000. Er bleven vier spelers en de club verloor vijftien duels reglementair.
- **Chaves, 4711, seizoen 6.** De club begon met vijf spelers, een kas van −€ 48.071 en € 57.068 open loon. Op dag 22 werd André Pereira voor € 3.000 verkocht. Dertien reglementaire nederlagen volgden.

Beide transfers gebeurden na de inschrijfcontrole op dag 17. Het spel staat toe om na registratie diepte op te offeren. In het verkoopbeleid spelen acute geldnood, contractafspraken en de waarde van de verkoop mee. De exacte afweging per bod is niet in deze jaarbestanden bewaard. Wel staat vast dat beide clubs zonder vervanging bleven. Dit verdient de hoogste prioriteit. Het andere risico is incidentele uitval. Boavista had in seizoen 4 van 4711 nog vijf spelers, van wie Felix Köhler geblesseerd was. Een vijfde speler op papier biedt dus ook geen zekerheid.

### Geld en overleving

| Niveau | Clubseizoenen | Spelersloonlast gedeeld door opbrengst | Met verlies | Faillissementen |
| --- | ---: | ---: | ---: | ---: |
| Eerste divisie | 1.920 | 61,92% | 795 | 0 |
| Tweede divisie | 1.920 | 85,97% | 941 | 0 |
| Derde divisie | 1.920 | 85,82% | 1.027 | 0 |
| Vierde divisie | 1.888 | 86,50% | 1.082 | 4 |
| Wachtkamer in de stand | 448 | 134,68% | 328 | 13 |
| Wachtkamer buiten de stand | 64 | Zeer weinig omzet | 41 | 36 |

Er waren 53 faillissementen bij 51 clubidentiteiten. In twaalf gevallen werd een club tijdens het seizoen teruggetrokken. Het register geeft bij geen van de 53 faillissementen een definitieve sluiting aan. Een geregistreerde schuld na een doorstart kan ook door de nieuwe club zijn aangegaan. De cijfers bewijzen niet dat oude schuldeisers alles terugkregen of dat de doorstart duurzaam is. In seizoen 1 waren er geen faillissementen, in seizoen 10 tien. De concentratie bij financieel kwetsbare clubs met weinig wedstrijden is een ernstiger signaal dan de enkele verrassende degradatie van een topclub.

De verhoudingen zijn berekend uit de sommen van geboekte spelerslasten en voetbalopbrengsten, vóór transfers en financiering. Van de 527 negatieve slotkassen hadden er 248 geen open loon. Omgekeerd waren er 80 slotstanden met onbetaald loon zonder negatieve kas. Bij 827 clubseizoenen stond op enig meetmoment loon open. Bij 417 was dat bij de overgang verdwenen zonder faillissement of terugtrekking. In 354 clubseizoenen was een banklening aantoonbaar uit de standen of boekingen. Het onderscheid tussen roodstand en betaalproblemen werkt dus in de gegevens. Of elke risicobeoordeling terecht was is zonder het volledige kredietdossier per besluit niet vast te stellen.

### Leeftijd, vrije spelers en transfers

| Samen in de drie werelden | S1 | S5 | S10 |
| --- | ---: | ---: | ---: |
| Selectiespelers | 7.886 | 8.856 | 8.639 |
| 21 jaar of jonger | 1.897 | 1.355 | 993 |
| 30 jaar of ouder | 2.140 | 3.343 | 3.515 |
| Rating 90 of hoger | 130 | 147 | 135 |
| Vrij op de slotdag | 1 | 465 | 239 |
| Geregistreerde transfers | 1.900 | 3.333 | 3.511 |
| Transfersommen | € 900 miljoen | € 3,44 miljard | € 4,64 miljard |
| Open loon na afloop | € 18.301 | € 1.640.297 | € 5.794.830 |

De wereldtop bleef op peil in aantal, maar het aandeel spelers van maximaal 21 jaar zakte van 24,1% naar 11,5%. De gemiddelde leeftijd in seizoen 10 bedroeg ongeveer 28,2 jaar. Dit is reden om instroom, kansen op speelminuten en pensionering gezamenlijk te onderzoeken. Voor een conclusie over een hele generatie is tien seizoenen te kort.

Van de 263 spelers op de vrije lijst bij het begin van de drie carrières tekenden er 262 in het eerste seizoen. De vrije markt bleef in latere jaren niet zo leeg. Van 9.980 registraties als vrije speler bij een seizoensopening kwamen er 7.436 dat jaar tot een contract, 5.955 in de acht landen en 1.481 bij een externe werkgever. Dezelfde speler kan in verschillende seizoenen opnieuw meetellen. Eén club tekende in één seizoen elf van deze spelers. De externe markt is actief. De zomerstand bevat geen volledige lijst van buitenlandse werkgevers, waardoor de externe bezetting tussentijds niet volledig is na te rekenen.

De 31.126 transferregistraties omvatten ook 24 transacties die pas bij de jaarafrekening vastlagen. De oude telling op de slotdag miste deze koopopties. Een huur en de latere koop zijn verschillende contractbesluiten. De groei in aantal en bedrag is groot. Een hoge transfersom op zichzelf bewijst geen fout.

### Mijn advies voor het vervolg

Behandel eerst het verkopen van de vijfde speler en de kosten van clubs zonder wedstrijden. Laat het bestuur bij de keuze de reële opbrengst van verkoop, de haalbaarheid van een vervanger, het resterende programma en het verlies van wedstrijdbaten naast elkaar zetten. Toon dezelfde gevolgen aan de speler. Een gedwongen transferstop of automatische redding zou dit risico wegnemen in plaats van het begrijpelijk te maken.

Onderzoek daarna het verschil tussen de schotkeuze en de uitvoering bij kleine kwaliteitsverschillen. Gebruik dezelfde situaties met één wijziging per keer en verzamel echte schotmetingen op telefoons. Voor de onderkant van de markt zijn de kosten en gevolgen van jeugd, vrije aanwinsten en vroege verkoop het belangrijkste. Daarmee zijn de oorzaken te onderzoeken zonder gewenste kampioenen, uitslagen of groeipercentages vast te leggen.

## De wedstrijd

In 2.47 zag de computer de stelling al onnauwkeurig. Na het kiezen was er geen afzonderlijke kans om verkeerd los te laten. Ook de laagste stand raakte de gekozen hoek binnen de beschikbare richtstappen. Die twee vaardigheden zijn nu apart geregeld.

- De trainer schat het veld in. Leesniveau 52 en 80 vullen het gat tussen 40, 65 en 92. Het menu legt uit wat elk niveau kan overzien. In de carrière gebruikt de club zijn eigen trainer.
- Bij de schotkeuze bekijkt de computer op zijn geschatte veld ook wat er mis kan gaan als richting of kracht afwijkt. Een schot rakelings langs een tegenstander kan daardoor minder aantrekkelijk zijn dan een ruimere route.
- Pas na de keuze volgt de uitvoering. Precisie, fitheid, weinig tijd en druk bij beslissende schoten bepalen de spreiding. De computer kent de afwijking vooraf niet. De richting wordt op dezelfde beschikbare richtstap gezet als bij de speler. Een eigen schot krijgt geen tweede onvaste hand. Er is geen correctie voor score, achterstand, clubnaam of gewenste winnaar.
- De grootte van de afwijking is een schatting. In het Oefenveld kun je tien richtingen met vijf krachten proberen, de afwijking in graden en procentpunten bekijken en de vijftig meetregels lokaal bewaren. De proef past het spel niet stiekem aan.
- De nieuwe kansmeter gebruikt veertig kleine varianten op dezelfde positie. Hij verandert de wedstrijd niet. De oude meter gebruikte andere informatie. Eerder opgeslagen kansen, schoten en herhalingen blijven bewaard.
- Bij een vertraagde berekening kan de tijd bij een live duel anders verlopen dan tijdens het simuleren. De computer bepaalt in de achtergrond een plan. Bij het loslaten gebruikt hij de werkelijk resterende tijd, met dezelfde grens als de mens. In de herhaling kun je nu ook één contact vooruit of terug. De gewone tijdlijn van eerdere duels houdt zijn oude stappen.

### Wat de wedstrijdproeven meten

Per versie 22 vergelijkingen van 300 wedstrijden. Voor iedere vergelijking speelden seeds 24820001 tot en met 24820150 met gewisselde kanten. Dit zijn gekoppelde waarnemingen. De onzekerheid wordt daarom per seedpaar berekend. De proeven met een nagebootste hand gebruiken voor de uitdager dezelfde keuze uit 2.47, zodat ook diens denkniveau gelijk blijft. Dit zijn geen proefpersonen.

| Leesniveau tegenstander | Winst uitdager in 2.47 | Winst in 2.48 | 95%-interval in 2.48 |
| --- | ---: | ---: | ---: |
| 40 · Lerend | 63,0% | 69,3% | 61,5–76,2% |
| 52 · Gevorderd | 34,7% | 58,0% | 50,0–65,6% |
| 65 · Ervaren | 14,3% | 40,0% | 32,5–48,0% |
| 80 · Sterk | 3,0% | 25,3% | 19,0–32,8% |
| 92 · Expert | 0,3% | 24,3% | 18,2–31,8% |

Tegenstander en uitdager hadden sterkte 70. De uitdager heeft hier 1° spreiding en 4% relatieve krachtspreiding. De tussenliggende waarden 52 en 80 zijn ook op de oude motor ingesteld voor de vergelijking. De eerder genoemde cijfers uit proeven met 50 duels kwamen op de grotere reeksen niet precies terug. Van niveau 48 naar 68 daalde het winstpercentage in 2.47 met 41,67 ± 6,50 procentpunt. In 2.48 is de daling 17,67 ± 6,68 punten. De grootste stap in het nieuwe menu ligt nog bij 52 naar 65. Het verschil tussen 80 en 92 is slechts −1,0 ± 7,09 procentpunt. Bij het extra meetpunt 90 won de uitdager zelfs iets minder vaak dan bij 92. Het geleidelijk moeilijker worden aan de bovenkant is dus **onbewezen**. Voor een volgende meting zou ik meer onafhankelijke starts gebruiken en onderzoeken welke extra zetten Expert overweegt.

| Sterkte | 2.47 winst–gelijk–verlies | 2.48 winst–gelijk–verlies |
| --- | ---: | ---: |
| 70 tegen 70 | 134–25–141 | 126–24–150 |
| 72 tegen 68 | 166–26–108 | 142–29–129 |
| 75 tegen 65 | 196–19–85 | 167–29–104 |
| 80 tegen 60 | 247–18–35 | 222–16–62 |
| 85 tegen 55 | 284–5–11 | 246–13–41 |

De sterkere ploeg wint bij grote verschillen duidelijk vaker. Het voordeel bij een klein verschil is minder zeker. In 2.48 won de club met sterkte 55 ook 41 duels van de ploeg met sterkte 85. Deze aantallen hebben de spelregels niet bepaald.

**Waarom vallen meer goals bij topclubs?** Bij gelijke sterkte 45, 60, 75 en 90 waren er in 2.47 gemiddeld 2,13 / 4,47 / 6,37 / 8,83 goals per duel. In 2.48 werd dat 2,20 / 4,45 / 6,31 / 8,70. Vooral het aandeel pogingen per actie in open spel verschilt. De krachtigere en preciezere spelers kunnen ook vaker van ver scoren. Van de 6,50 extra treffers tussen 45 en 90 ontstonden er 2,89 doordat vaker gescoord werd vanaf een beginpositie van de bal op minstens driekwart veldlengte van het doel. De rest ontstond van dichterbij. Deze uitsplitsing wijst op speelkwaliteit en bereik. Er is geen aangetoonde fout in de puntentelling en er is geen doelpuntencorrectie toegevoegd.

**Kansmeter.** Bij twee clubtrainers lagen 415 van 82.693 acties op 2.47 tussen 5 en 95%. Dat werden 25.291 van 85.152. Binnen dit gebied voorspelde 2.48 in totaal 11.996,03 goals en vielen er 12.039. Het verschil is +0,17 ± 0,56 procentpunt. Kleine afwijkingen per kansgroep blijven zichtbaar. Bij 20 tot net onder 40% lagen de treffers 1,12 ± 1,00 punt hoger dan geschat. Over alle proeven bij elkaar lagen 43.634 computeracties in het middengebied met 20.885,5 verwacht en 20.882 gemaakt.

**Beperking bij zelf spelen.** De computer kan zijn plan vóór de uitvoering aan de kansmeter geven. Van een speler kent het spel alleen het ingevoerde schot. In het middengebied scoorde de nagebootste hand 9,09 ± 0,64 procentpunt vaker dan de kansmeter voorspelde. Bij alle acties in dat gebied samen was dat 2,63 ± 0,38 punt. De meter is bruikbaar om te zien hoe gevoelig een schot is voor een kleine verandering. Voor menselijke spelers is hij nog geen bewezen voorspeller van doelpunten. Eerst handmetingen met echte spelers verzamelen en hun bedoelingen bij een vast doel vergelijken met wat het toestel registreert.

**Rekentijd.** De meting duurde op 2.47 1.539,8 seconden en op 2.48 2.627,1 seconden, met andere gelijktijdige belasting. Alle 184.516 computerschoten en -besluiten in 2.48 bleven binnen de gemeten harde beurtgrens. Inclusief het vastleggen van de actie was de mediaan 16,52 ms en de 95e percentielwaarde 93,68 ms. De langste duur was 1.339,28 ms. Eén zoekactie bij niveau 92 op seed 24820069 duurde 438 ms bij 358 ms geplande voorbereiding. De resterende beurt was ruim 8,58 s. De proef gebruikt het geplande spelmoment. Een laat antwoord in een werkelijke browser is afzonderlijk beproefd. Dit geeft geen snelheidswaarborg op een telefoon.

De grote reeksen liepen op de meetbundel van 2.48. De uiteindelijke ZIP bevat latere scherm- en andere wijzigingen. De bundelvergelijking bevestigde dezelfde wedstrijdlogica voor de gemeten route. Zes aanvullende duels uit drie groepen zijn op de geleverde ZIP opnieuw doorgerekend. Alle vastgelegde velden behalve de gemeten kloktijden kwamen overeen. Ze tellen niet mee bij de 13.200.

## Wat je ziet en kunt doen

**Beginnen.** De korte bestaande wegwijzer is behouden. Je kunt daarnaast zelf schieten, iemand wisselen en een speler aantrekken in een afgeschermde oefenwereld. Stoppen en opnieuw proberen kan ook. De beoogde drie minuten zijn geen gemeten duur voor beginners. Bij een clubkeuze zie je hoeveel spelers inzetbaar zijn, hoe de kas ervoor staat en hoe de doelstelling zich tot de huidige ploeg verhoudt. Deze toelichting verandert de opdracht van het bestuur niet.

**Beslissen.** Op het beginscherm staan je volgende stap en open keuzes met de datum waarop ze aflopen. Vanuit ‘Jij bent aan zet’ kun je een uitnodiging beantwoorden of naar de betreffende keuze springen. Bij geld staat nu de volgende betaling apart van de schatting voor het einde van het seizoen. Een verwacht tekort is op zichzelf geen betalingsachterstand. De eerder gerapporteerde € 199.167 bleek geen vaste waarschuwing voor PSV. In de getoonde start met seed 23901 staat er juist ongeveer € 6,97 miljoen in kas en is het verwachte eindsaldo ongeveer € 5,75 miljoen.

**Onderhandelen.** Bij de voorzitter staan vraag, gevolg en kosten bij elkaar. De reactie verschijnt in hetzelfde gesprek. In de proef met een extra scout ging het om € 36.000 bij akkoord. Alleen een voorstel lezen bleek in het oude navigatiepad een veld voor de laatste hersteldag te zetten. Die eerste onnodige schrijfactie is verwijderd. De proef vergelijkt de hele carrière vóór en na het inzien. Bij het echte gesprek over seizoensdoelen ontstond precies één gespreksverslag, zonder nieuwe belofte of kosten.

**Tekenen.** In de oude verlenging stond het bedrag al in een invoerveld. De uitleg kon onder de schermrand vallen en het tekengeld moest je opzoeken. Nu staan de looneis, het oude loon en de tekenpremie bijeen. De zaakwaarnemer van Kuipers reageerde in de proef op € 10.500 met € 12.799 per week. Invullen is nog geen ondertekening. Bij een gespreide aankoop van € 123.000 met € 7.000 tekengeld bleek € 69.000 nu nodig en € 61.000 later. Ook als trainer zie je de gevolgen van je eigen tegenbod en het loon per seizoen voordat je tekent.

**Hoofdsponsor.** Als eigenaar kun je zelf beslissen of het bestuur laten kiezen. Bij ieder aanbod staan de vaste bijdrage en voorwaarden voor extra inkomsten. In de proef met een eigenaar bij PSV bood Kaai Krediet € 666.000 vast. Bij 5% meer verscheen € 699.000 volgens de bestaande afronding van deze sponsor. Een sponsor kan afhaken. De kalenderdatum vervangt de losse dagtelling. De bedragen zijn afkomstig uit de eigen clubbegroting. De voorbeelden uit Kaatsvoetbal hielpen bij de verdeling van tekst, bedragen, reacties en keuzes op het scherm. De kleuren, spelregels, financiën en code blijven van Soccer Stars Leagues.

**Nieuws.** Je kunt kiezen voor je club, divisie, land, wereld en gevolgde clubs. Berichten gebruiken gebeurtenissen uit je carrière. Een gerucht ontstaat bij het bezoeken van Nieuws uit een al zichtbaar bod of zichtbare interesse. Het is geen inkijk in geheime plannen. De uitkomst wordt gecontroleerd aan de hand van de transferhistorie. De bron scoort op afgehandelde voorspellingen. Zonder aanwijzingen kan een lijst leeg zijn. Volgen, brongegevens en geruchten blijven lokaal. Een export op een ander apparaat neemt die voorkeuren niet mee.

**Clubs en spelers.** Vrije spelers hadden soms al een vertrekreden, die bij het zoeken onvoldoende zichtbaar was. De markt maakt een bekende reden, een geschatte voorgeschiedenis en een onbekende reden herkenbaar. Er is geen kunstmatig plafond op hun sterkte gezet. Zoek in Clubprestige op naam of land of spring naar je club. Bij een club vind je eerdere trainers en de stemming van de supporters. Bij tegelijk een trainersbaan en eigendom in een ander land kon het verkeerde land gemarkeerd staan op de coëfficiëntenlijst. De gekozen club bepaalt nu de markering. De verdeelsleutel van de Europese plaatsen is ongewijzigd.

**Tactieklab.** Een opstelling is te tekenen, bewaren, kopiëren en delen. De code bevat alleen de posities. Het lab controleert versie, lengte, geldigheid van de opstelling en controlesom. Notities blijven lokaal. Voor het vergelijken bewaart het spel op dit apparaat maximaal 250 afgeronde eigen duels tegen de computer. De vergelijking toont aantallen en maakt geen ranglijst van de beste tactiek. Een helft met meerdere opstellingen wordt apart gehouden. Herhaald toepassen van dezelfde opstelling na een goal mag de gekozen volgorde van spelers niet verwisselen.

**Vriendenbeker.** Twee tot zes mensen kunnen op één apparaat spelen. Een oneven aantal levert vrije plaatsen in de loting op. Geef het toestel door als de beurt wisselt, ook bij strafschoppen. De beurtklok wacht tijdens het doorgeven. Bekertoernooi en live duel hebben hun eigen opslag. Ze hebben geen effect op een carrière.

## Dagen verwerken

Het grootste deel van de gemeten zes openingsdagen op 2.47 zat in de voorbereiding van de spelersmarkt. Gedurende de diagnose ging 23,736 van 26,198 seconden naar het marktdeel. De werving rangschikte spelers en stelde vaak tussentijds opnieuw dezelfde selectie samen. De club hergebruikt nu tussenresultaten binnen een zoekronde. Nieuwe informatie over inkomende spelers, een andere club of een andere beslissing kan een nieuwe berekening vereisen. Het aantal kandidaten en de afwegingen zijn behouden.

| Afzonderlijke proef op dezelfde machine | Vóór | Na |
| --- | ---: | ---: |
| Dagen 0 t/m 5 tweemaal na opwarming, seed 23901, geen wedstrijden | 28,469 s | 25,014 s |
| Middelste dagduur | 2,322 s | 2,180 s |
| ZIP in bytes | 29.989.825 | 30.040.994 |
| Bestanden | 536 | 536 |

Samen duurden de twaalf stappen 12,14% korter. Eén herhaling op dag 3 was juist 135 ms langzamer. In de afzonderlijke vergelijking op seeds 23901, 4711 en 90210 bleven de 137.709 gecontroleerde gebeurtenissen gelijk. Dit is bewijs voor de versnelling op deze dagen. De nieuwe uitvoering van schoten kan vanaf wedstrijden zowel de uitslag als het verdere verloop van een carrière veranderen. De tijd op een echte telefoon is onbekend.

## Wat is gecontroleerd

**Uiteindelijke distributie.** De ZIP is uitgepakt en gecontroleerd op overeenkomst met de bron. Van de 536 bestanden is het grootste 3.124.968 bytes. De aantallen passen binnen [de vermelde uploadgrenzen](https://developers.cloudflare.com/pages/get-started/direct-upload/) van 1.000 bestanden en 25 MiB per bestand. De ZIP bevat de website met index.html in de hoofdmap. De proeven draaiden op lokale HTTP-adressen en met de verbinding daarna uitgeschakeld. Er is niets gepubliceerd.

**Vaste testreeks.** De 19 installatie- en distributietests en 1.623 Node-tests slaagden, zonder overgeslagen Node-test. De browserproef uit het installatieprogramma slaagde onder meer voor de verschillende spelvormen, geluid, opslaan, hervatten, wissen, het eenmalig downloaden van optionele liederen en de offline herstart op een subpad. Het manifest en de ZIP zijn achteraf opnieuw gecontroleerd.

**Extra controles.** Naast deze reeks zijn 93 afzonderlijke opdrachten voor de browser, versieovergangen en metingen uitgevoerd. Drie eerste pogingen vroegen onderzoek. De ZIP is bij de hercontroles ongemoeid gelaten.

1. De nieuwsproef verwachtte de inmiddels verholpen schrijfactie bij alleen navigeren. De proef controleert nu vanaf het eerste bezoek dat vóór, tijdens en na het lezen dezelfde volledige carrière overblijft. Ook het hervatten van gevolgde clubs en open geruchten werkte.
2. De oude opstelling Ruit leverde met de gewijzigde schotuitvoering geen beter voorstel meer op. Een suggestie afdwingen zou onjuist zijn. De browserproef verifieert het afwijzen van deze variant en controleert met een tweede opstelling ook het voorstellen, ongedaan maken en daadwerkelijk instellen van een verbetering. De Node-proef speelt de historische invoer van 84 schoten apart af.
3. Bij een geforceerde grafische storing tijdens een doelpunt kreeg Chromium het veld terug, maar de melding verdween onder gelijktijdige belasting niet binnen 12 seconden. De afzonderlijke proef met dezelfde seed 7, twee goals en dezelfde tijdslimieten slaagde daarna tweemaal. De normale herstelproef met acht goals slaagde ook. De oorzaak van die ene overschrijding is niet definitief vastgesteld. Een trage of zwaar belaste telefoon kan een risico blijven.

**Schermen.** Op dezelfde oude carrière zijn 109 gebruikelijke pagina’s en twee extra eigenaarspagina’s per breedte geopend en vastgelegd. De controle telde zichtbare tekst onder 12 pixels op 320 × 568 en 390 × 844. Het aantal ging van 155 en 36 naar nul. Eén eerder afgekapt namenblok bij eigendom paste daarna op beide breedtes. De meting vond geen horizontale overloop. Vijf visuele markeringen bij de opstelling bleven kleiner dan 44 pixels, met een ruimer gebied om te slepen. Deze meting bestrijkt de bezochte toestanden. Een andere club, langere naam, andere taalinstelling van de browser of ander moment in een carrière kan andere inhoud opleveren.

**Bediening.** De speelbare uitleg is met nagebootste aanraking van begin tot eind doorlopen. Het meetscherm is getest met 25 aanraakbewegingen en 25 muisschoten, een onderbreking en twee downloads. Bij geweigerde opslag en een tweede tabblad bleef de mogelijkheid om metingen te bewaren bestaan. Overige proeven omvatten onder meer eigen opstellingen, een foutieve tactiekcode, resultaten per helft, alle aantallen vrienden, pauzeren en hervatten, doorspelen met een vertraagde computerzet en dezelfde actie bij simuleren en kijken. Bij de extra trainersgesprekken zijn twaalf toestanden op twee breedtes gecontroleerd.

**Carrières.** Onder meer nieuwe clubtrainer, eigenaar en trainer zonder club zijn beproefd. Er zijn echte oude spelversies en opgeslagen carrières gebruikt. Twee proeven met 2.46.1 en 2.47 speelden afzonderlijk een oude herhaling af en voltooiden een onderbroken duel. Beide met seed 246147, vier clubs, 30 seconden per helft en drie gespeelde wedstrijden in de competitie. De herhalingen van de getoetste wedstrijden bevatten tien en zeven schoten. Een oude vrije trainer met seed 23901 is van de opening van seizoen 2 een week verder gespeeld en opnieuw geëxporteerd, zonder duels in die week. De importproeven met onder meer vijf eerdere seizoenen controleerden de volledige inhoud, ook bij het sluiten van een tabblad vlak voor opslaan. Een volle opslag, beschadigde import, geweigerde opslag, onderbroken update en opnieuw starten zonder netwerk zijn afzonderlijk getest.

**Zelf verder spelen in seizoen 11.** Kies in het startmenu ‘Back-up importeren’ en open één van de drie bestanden met de uitgang .json.gz. Laat het bestand ingepakt. Je begint op 5 juli als vrije trainer. De drie bestanden zijn via het spelmenu in Chromium op 390 × 844 offline geïmporteerd. De import duurde 7,4 seconden voor 23901, 7,1 voor 4711 en 6,9 voor 90210. Na het herladen van de pagina zonder netwerk verscheen in alle drie de gevallen dezelfde carrière. Ook opnieuw exporteren, teruglezen en een beschadigde kopie weigeren lukte.

**Wat een save kost.** De afzonderlijke prestatieproef op een bestaande carrière van seed 23901 op dag 112 van seizoen 1 met 1.642 uitslagen mat 25.699.187 bytes aan onderdelen in 26 delen en 11.418.991 bytes voor de export. De mediaan van zeven schrijfacties was ongeveer 409 ms in deze Chromium-proef. Een uitdraai van de hele wereld als tekst, het interne hervatbestand van een simulator en een download voor spelers hebben elk een eigen omvang. De tabel met de drie werelden geeft de downloadgrootte. In opslag.csv staan de verschillende formaten naast elkaar.

**Beeld en geluid.** Geen logo’s of geluidsbestanden in het spel vervangen. Drie eigen embleemvoorstellen en drie losse, synthetische geluidseffecten zijn apart geleverd met de herkomst en een licentievoorstel. Er is geen wijziging aan privacy-instellingen of publicatie gedaan.

## Op een echte telefoon proberen

1. Start het spel, sluit de browser na de melding voor offline spelen en open opnieuw in vliegtuigstand.
2. Speel de uitleg, probeer nauwkeurig te richten en hervat een onderbroken schotmeting.
3. Open een club, bekijk de komende betaling en vergelijk het aanbod en tegenbod bij een contract. Let op wat definitief is.
4. Speel een heel duel, pauzeer na een doelpunt, keer terug naar het veld en probeer de Vriendenbeker met twee personen.
5. Speel tien dagen door. Let op wachttijd, warmte en accu. Exporteer een back-up en open die als een aparte carrière.

De browser op de testmachine bootste telefoons na. Er is geen fysieke telefoon gebruikt en er is geen gebruikersonderzoek met beginners verricht.
