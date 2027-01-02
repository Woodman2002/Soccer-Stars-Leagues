# Opslag en hervatten

Deze controle betreft het afzonderlijk gebouwde opslagdeel op de geverifieerde basis 2.48, vóór samenvoegen met de andere wijzigingen in 3.0. De SHA-256 van de ongewijzigde Pages-ZIP is `e9fcf68304bfeded207a97adbd822e9fe3ca0fa96ac6fa0d766d10559562cca1`. De proeven draaiden in tijdelijke profielen van Chromium 156.0.8078.79 op Linux. De stand van een gebruiker en de oorspronkelijke controlepunten bleven onaangeroerd. De nummers 49 in de namen van tests zijn interne volgnummers.

## Wat er fout ging

| Geval | Gevolg vóór de reparatie | Herstel en nieuwe controle |
|---|---|---|
| Oud bestand zonder bestandsinventaris | Een complete divisie of alle wedstrijden van één deelnemer konden ontbreken. De resterende wedstrijden vormden onderling nog een geldig schema. Ook twee verwisselde divisies en een dubbel duel in de eigen competitie kwamen door de controle. | Deelnemers komen uit de competitie-indeling, bij de jaargrens uit de deelnemers van het gespeelde seizoen. Elke thuis-uitcombinatie moet precies eenmaal voorkomen. De controle maakt geen kwadratische lijst van alle combinaties. Drie echte oude beginstanden, een reglementaire intrekking en een solo-indeling bleven geldig. |
| Een tweede venster bewaart een wedstrijd | Het eerste venster kon het nieuwe bord in zijn oude wereld ophalen. De eerdere bescherming van schrijven en export dekte deze leesroute niet. | Ook bij gewoon hervatten leest één transactie de revisie en de wedstrijd samen. Het oude venster krijgt een melding. Het actuele venster kan door. |
| Een opgeslagen speeldag is weg | Alleen de oude controlewaarde bepaalde of een ongewijzigd verslag al aanwezig was. Opnieuw bewaren vanuit een complete open kopie kon hierdoor een onleesbare carrière opleveren. | Bij bewaren worden de beschikbare bestanden gecontroleerd. De complete open stand leverde uitsluitend de verdwenen dag opnieuw aan. Verwijdering tussen voorbereiding en schrijven brak de transactie af. De revisie bleef gelijk en opnieuw bewaren herstelde de inhoud. Een lege verwijzing, verkeerde dag of beschadigd deel stopt het laden. |
| Carrière openen zonder opslaan | Na terugkeer was een andere, later bewaarde carrière actief. | De laatst gekozen carrière wordt afzonderlijk onthouden. Een latere spelopslag, nieuwe carrière of geslaagde import krijgt voorrang. Het tijdstip van bewaren verandert niet door alleen openen. |
| Een stand kan niet worden geopend | Een kort bericht gaf weinig houvast. | Het venster meldt wat behouden is, wijst op een andere nog open kopie en biedt import. Met twee carrières werd een beschadigde stand uit een eerdere export als derde carrière geopend en opnieuw geëxporteerd. De beschadigde bron bleef bestaan. Ontbrekende gegevens zonder intact exemplaar worden niet verzonnen. |
| Oud augustusjaar | Een wedstrijd op 1 september opende als 1 augustus. Bij doorklikken ging de kalenderkeuze van het seizoen verloren. | De uitslag en het detailverslag gebruiken nu hetzelfde seizoen als de lijst. Een gecontroleerde variant met alleen de uitslag toonde dezelfde datum en geen afspeelknop, teamcijfers of xG. |

## Welke gegevens nodig blijven

De [inventaris van wedstrijdgegevens](wedstrijdgegevens-2.47.md) blijft van toepassing. Er verandert geen selectie van wedstrijden of films. Het nieuwe moment van compressie raakt alleen het al bestaande archief. Dat gebruikt voortaan na het eerste afgesloten seizoen dezelfde opslagvorm als voorheen na vier afgesloten seizoenen, als de browser de streams ondersteunt. Bij het openen van een oude stand wordt geen tweede carrière gemaakt. Pas een geslaagde bewaaractie vervangt de bestaande lokale vorm.

| Onderdeel | Belangrijkste lezers en wijzigingen |
|---|---|
| `history`, inclusief `scores`, `reports`, `clubs`, `winners`, `finance`, `shootouts` | De seizoenslijst, `scoreRecord`, wedstrijdanalyse, oude films, prijzen, financiën, licenties en internationale plaatsing. De voorbereiding gebruikt ook het vorige seizoen via `world/opposition.js`. De inschrijving kan de voorlopige indeling van vorig jaar nog aanpassen. `registered42` maakt de oude cache bij die wijziging ongeldig. |
| `retired`, `awards`, `yearly` | Loopbanen, gestopte spelers, herkomst van trainers, prijzen en jaaroverzichten. Een uitgestelde opleiding kan na de jaarwisseling nog een vertrek toevoegen. De proef in `dagarchief.py` vond Sander van Vliet na herladen precies eenmaal terug. |
| Oudere `transfers` | Transfers, loopbanen, marktwaardevergelijking met eerdere verkopen. Bij openen sluiten de huidige en oudere regels in de oorspronkelijke volgorde op elkaar aan. |
| `packed23` in lopend seizoen | De tekst blijft per dag gegroepeerd met originele wedstrijdsleutels en controlewaarden. Alleen nieuwe, ontbrekende of afwijkende groepen worden geschreven. De lokale plaatsaanduidingen mogen nooit in een export terechtkomen. |
| Wereld, actuele opstellingen, films, livepartij, spelers en contracten | In dezelfde transactie blijven de huidige wereld en onderbroken wedstrijd afzonderlijk beschikbaar. Het bestandsformaat blijft `ssl-backup-1`. De test vergelijkt alle velden van de herstelde JSON, inclusief onbekende en optionele onderdelen, met uitzondering van het nieuwe lokale carrièrenummer bij import. |

## Omvang met dezelfde invoer

Eén MB is 1.000.000 bytes. Dit zijn controlepunten van de exacte wereld 2.47 met seed 23901, 272 clubs en een vrije trainer. De wedstrijden en historie zijn deelverzamelingen van de tekst van de spelwereld. De kolom lokaal telt de opgeslagen kern en metadata als UTF-8-JSON, plus de bestandsgrootte van de afzonderlijke verslagen en het archief, elk eenmaal. De twee browserkolommen zijn afzonderlijke momentopnamen van IndexedDB via de opslagraming van Chromium. Ze bevatten browsercompressie, afronding en administratie. Ze zeggen niets over de piek van werkgeheugen. Het tweede exemplaar ontstaat door de export echt als aparte carrière terug te lezen.

| Stand | Gespeeld in dit seizoen | Wereld | Wedstrijden | Historie | Lokaal | Browser bij eerste opslag | Browser met twee kopieën | Export |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| S1 dag 17 | 0 | 4,859 | 0,200 | 0,000 | 4,859 | 1,151 | 2,265 | 0,754 |
| S1 dag 18 | 0 | 4,905 | 0,200 | 0,000 | 4,905 | 1,159 | 2,290 | 0,761 |
| S1 dag 19 | 16 | 5,624 | 0,358 | 0,000 | 5,569 | 1,397 | 2,765 | 0,963 |
| S1 dag 26 | 16 | 5,907 | 0,358 | 0,000 | 5,851 | 1,483 | 2,937 | 1,020 |
| S1 dag 42 | 399 | 14,253 | 3,879 | 0,000 | 12,847 | 4,796 | 9,728 | 3,997 |
| S1 dag 164 | 2.242 | 38,005 | 20,631 | 0,000 | 30,234 | 15,434 | 31,482 | 14,351 |
| S1 dag 172, afgesloten | 2.252 | 38,417 | 20,727 | 0,000 | 30,613 | 15,630 | 31,887 | 14,477 |
| S2 dag 0 | 0 | 19,161 | 0,201 | 2,641 | 17,105 | 5,591 | 11,592 | 4,660 |

- De eerste 16 duels en de rest van die dag voegden samen 663.129 lokale bytes toe. Hiervan was 66.063 bytes het aparte verslagbestand. Bij drie opeenvolgende ongewijzigde bewaaracties per stand bleef de gemeten omvang gelijk en werd geen aparte speeldag herschreven.
- **Het effect van de wijziging** is op exact dezelfde S2-stand gemeten. In 2.48 was de lokale inhoud 19.160.821 bytes. Nu is dat 17.105.074 bytes. De besparing bedraagt 2.055.747 bytes, of 10,7%. Het gedeelte voor gesloten seizoenen besloeg als losse JSON 2.896.585 bytes en als archief 840.659 bytes. Het verschil in de volledige stand houdt rekening met de toegevoegde administratie.
- Chromium rapporteerde bij eerste opslag 6.012.928 en 5.591.040 bytes, een verschil van 421.888 bytes of 7,0%. Bij twee kopieën waren dit 12.587.008 en 11.591.680 bytes. De export bleef 4.660.074 bytes. Dag 42 van seizoen 1 kwam in beide versies uit op 12.846.566 lokale bytes. De daling tussen dag 172 en de nieuwe jaargang bevat ook de bestaande jaarselectie en is geen zuivere compressiewinst.

## Herstel en doorspelen

- **688–700, 00-07, 00-08 en 39-03 tot en met 39-15.** Nieuwe en bestaande carrières, handmatig bewaren via Spelbeheer, automatisch bewaren na een dag, een open bod op Alfie Hill, een gecontroleerde faillissementszaak met een echte ingetrokken wedstrijd, externe werkgevers, een uitgestelde schoolkeuze, de jaargrens en terugimport zijn getoetst. De boedelproef gebruikt opzettelijk een kastekort in een testwereld. Openstaande financiële rechten werden in de volledige gegevensvergelijking meegenomen. Een aparte naamswijziging voor een carrière bestaat hier niet.
- **39-04, 39-05, 39-06, 39-18.** Twee eigen testcompetities met extra bekerfinale gebruikten startwaarden 22 en 23 en 30 seconden per helft. De wedstrijdmotor bepaalde de uitslag. Bij aftrap, uitrollen, doelpunt, rust, keuze van strafschopvolgorde, rollende strafschop en afgeronde strafschop zijn de onderbrekingen bewaard en na import uitgespeeld. De volledige eindtoestand kwam overeen met ononderbroken doorspelen. De afspeelbediening bereikte alle 10 en 26 zetten van de finales en 12 en 10 zetten van andere clubs, ook nadat in de proef spelers waren geruild en de huidige precisie was gewijzigd.
- **Oude spelversies.** De ongewijzigde ZIP’s 2.46.1 en 2.47 leverden elk een echte gespeelde competitie met twee afgeronde duels en een lopende partij na drie zetten. Na import, afronding en nog een import bleven de eerdere verslagen en de twee films met 10 en 7 zetten beschikbaar. De drie oudere beginstanden met seeds 123, 23901 en 23903 bleven geldig. De controle van de oude stand uit seizoen 2 vergeleek tien afzonderlijke groepen, inclusief alle 2.603 selectiespelers, 340 oud-spelers en 755 transfers.
- **H-A14, X-26 en S-106.** Uit de oude S2-stand is in Historie → Seizoenen de wedstrijd van c39 tegen c40, 3–5 op 1 augustus, geopend. De beschikbare cijfers en xG waren er zonder afspeelactie. Na drie speelweken, 16 duels en een offline herstart op dag 21 waren alle oude verslagen, uitslagregels, transfers en eerdere oud-spelers inclusief Sofiane Ferhat nog aanwezig. De zes eerdere wedstrijden voor de voorbereiding waren gelijk. De transfer van Ben Hall van c51 naar c117 voor 1.509 bleef ongewijzigd. Zijn berekende marktwaarde in speleenheden was vóór en direct na import 2.273 en na drie weken 2.463.
- **Herstel.** Een tabblad werd gesloten na de schrijfactie en vóór de definitieve transactie. De vorige versie bleef compleet. Dezelfde proef is herhaald tijdens import van beide echte controlepunten. Een opgelegd browserquotum van één byte liet de oude wereld intact. Een noodexport bevatte de nieuwe helftinstelling en kon afzonderlijk worden geopend. Beschadigde transportbestanden, een onvolledig bord, verboden opmaak, naamtekens, dubbele sleutels, extreem grote invoer, een geblokkeerde download, ontbrekende browserbescherming, het overslaan en uitzetten van de herinnering en twee open vensters hadden afzonderlijke proeven. Bij een door Chromium geannuleerde download meldde het spel uitsluitend aanmaak en aanvraag.
- **39-15, 39-20, 39-21.** Een installatie van 2.47 werd op hetzelfde lokale adres bijgewerkt. Ook zonder netwerk werkten de oude carrière en een extra import. De tests met de oudere ZIP’s openen daarnaast een afzonderlijke lokale herkomst per versie. Bij ontbrekende worker, afgebroken overdracht en volle opslag bleef het vorige spel beschikbaar. Dit betreft tijdelijke lokale adressen, geen verhuizing van iemands echte speeladres.

## Installatie en clubliederen

De proefbouw op 2.48 bevatte 26.480.440 bytes geluid. Daarvan vormden 118 optionele bestanden samen 24.354.900 bytes. De verplichte cache inclusief standaardgeluiden kwam op 10.049.424 bytes. Na installatie van het pakket werd elk optioneel bestand precies eenmaal opgehaald, ook bij opnieuw laden. Alle 149 MP3-bestanden waren byte voor byte gelijk aan de vorige versie en onderling verschillend. Chromium kon ze allemaal offline decoderen. De Roda-goaltune duurde 13,15 seconden. De gemeten effectieve bitsnelheden lagen tussen 64,7 en 166,7 kbit/s inclusief bestandskoppen. De langste aaneengesloten periode onder −60 dB voor alle kanalen duurde 1,214 seconden in de opname van Kaiserslautern. Het geluid bleef ongewijzigd. De opgeslagen geluidskeuze bleef na offline hervatten behouden.

Voor lokaal spelen zijn de bestanden uitgepakt onder één webroot en geserveerd met de HTTP-server van Python. Een handmatig equivalent is `python3 -m http.server 8000 --bind 127.0.0.1 --directory PAD_NAAR_UITGEPAKTE_ZIP`. Open `http://localhost:8000/`, wacht op **Gereed voor offline spelen** en kies desgewenst **Clubliederen downloaden**. Blijf hetzelfde adres, poortnummer en browserprofiel gebruiken. Exporteer vóór een adreswissel en controleer de kopie op het tweede adres. Verwijder de bron pas als je dat zelf wilt.

## KV-14 op hetzelfde apparaat

Beide games draaiden na installatie offline in een vers profiel met dezelfde Chromiumversie, 1.366 × 768, een trainer zonder club en 272 clubs. Gemeten is de tijd vanaf de opdracht tot het zichtbare eindpunt, inclusief openen van de geïmporteerde stand en bij export het wegschrijven van het bestand. De installeerbare referentie was Kaatsvoetbal 17.0, Voorproef, build 1. Er was geen oudere Kaatsvoetbalversie aangeleverd. De proef gebruikt daarvoor een werkelijk gespeelde en geëxporteerde stand van die versie. In SSL is een ouder controlepunt uit 2.47 als gewone JSON ingevoerd.

| Meting | Kaatsvoetbal | SSL |
|---|---:|---:|
| Offline hoofdmenu, mediaan van drie herstarts | 825 ms | 971 ms |
| Bestaande carrière importeren en openen | 2.315 ms | 2.366 ms |
| Omvang van het invoerbestand | 5.296.831 bytes | 5.906.587 bytes |
| Eerste competitiedag met 128 wedstrijden | 15.544 ms | 57.749 ms |
| Export aanvragen en naar bestand schrijven | 395 ms | 774 ms |
| Export na de speeldag | 6.211.854 bytes JSON | 2.302.989 bytes gzip |
| Onderbroken overdracht van sw.js | Oude installatie en stand heropend | Oude installatie en stand heropend |

Kaatsvoetbal gebruikte wereldsleutel 1254052898. Het spel stond ingesteld op twee minuten. De simulatie in `mActualSim` en `k69ForeignMatch` start met 90 seconden en gebruikt bij buitenlandse duels een afzonderlijke gebeurtenisberekening. SSL speelde met seed 23901, exacte wedstrijden en duurcode 20, dus 240 seconden per wedstrijd. Er waren 5.087 geregistreerde zetten en 128 analyserapporten. De dagknop van Kaatsvoetbal en **Stop na deze dag** in SSL verwerkten elk één kalenderdag. In SSL was de overgang naar de wedstrijdochtend bovendien vooraf onderbroken en hervat. De games voeren verschillende berekeningen uit. De tijden voor openen, de ronde en de download zijn afzonderlijke waarnemingen tijdens ander testwerk in de Cloud en geen snelheidsverhouding voor telefoons.

## Testsporen en grenzen

- `tests/opslag49.test.mjs`, `veilige-import.test.mjs`, `dagarchief.test.mjs`, `rolling.test.mjs`, `archive.test.mjs`, `wedstrijdgegevens.test.mjs` en `audio.test.mjs` leverden samen 67 geslaagde tests in de proefbouw.
- De werkelijke database, het menu en onderbrekingen zijn gecontroleerd met `tests/opslag49.py`, `hervat49.py`, `save_recovery.py`, `vensters44.py`, `export_vensters.py`, `dagarchief.py`, `upgrade.py` en `update_recovery.py`.
- De oude en nieuwe standen en films zijn getoetst met `tests/oud_duel.py` per oude ZIP, `veilige_import.py` met twee controlepunten, `archive.py` en `save_ui.py`. Voor een herhaling maakt `python3 tests/archive.py S2.v8 --export S2.json.gz` de back-up voor `python3 tests/historie49.py S2.json.gz`.
- `python3 tests/omvang49.py STAND.v8` accepteert ook meerdere vertrouwde .v8- of .v8.gz-bestanden. Met `--zip` kan dezelfde stand tegen de eerdere bouw met dezelfde bundelvolgorde worden gemeten. `python3 tests/pakket49.py --vorige OUDE.zip` vergelijkt de opnamen en meet de cache. `python3 tests/vergelijk_opslag.py UITGEPAKT_KAATSVOETBAL before-1-26.v8.gz` herhaalt de vergelijking met een opnieuw gespeelde Kaatsvoetbalwereld.
- De technische audiocontrole vervangt geen luisterproef op een fysiek toestel. De meting omvat één werkelijk afgesloten jaar. De interne archieftest met vier jaren is een gerichte proefopstelling. Een volledige meting van nieuwe velden uit alle samengevoegde modules over meerdere jaren blijft open, net als het effect van het sluiten van het hele besturingssysteem tijdens een fysieke schrijfactie. De oorspronkelijke spelersbestanden zijn niet aangeraakt.
