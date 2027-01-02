# Bewijs van teruglezen en herstellen in 3.0

De [eerste metingen, veldinventaris en vergelijking met Kaatsvoetbal](opslag-3.0.md) betreffen de afzonderlijke wijzigingen aan opslag. Dit vervolg gebruikt de samengevoegde bron in twee proefversies van 3.0 en de werkelijke 2.48. De eerste proefversie heeft SHA-256 `cb31fbeb1237373be1f2fed06c315d68466d4e10bd325e58853fee835bd01e1b`. De tweede, met herstel vanuit het hoofdmenu en de extra controlewaarde voor verslagen, heeft `687f93ba5959b8adf71a786f0d5b9d3c270c590ed75afb3cef977c553dab421d`. Deze waarden identificeren de proefversies. Gebruik voor de uitgave zelf de controles bij het definitieve pakket.

Alle spelstanden zijn testkopieën uit simulaties of via de spelinterface aangemaakte carrières. Er is geen persoonlijk profiel van een speler gebruikt. De browsertests gebruikten Chromium 156.0.8078.79 met tijdelijke profielen. Een browserproef simuleert geen defecte fysieke schijf.

## 00-07, 00-08, 39-04, 39-07, 39-08, 39-10 en H-A14

De test `grensdagen49.py` leest een bronbestand in met de opslagmodule uit de gecontroleerde ZIP 2.48. Hij opent de lokale stand in 3.0 op hetzelfde adres, bewaart de stand, maakt een export en importeert deze apart. De oorspronkelijke stand en de kopie spelen elk dezelfde stap. De teruggerekende stand wordt opnieuw geëxporteerd en als derde carrière teruggezet. Een nieuw venster controleert alle drie. De controle gebruikt SHA-256 over tien groepen met alle JSON-velden van de wereld behalve het doelbewust veranderde lokale carrièrenummer. De groepen zijn seizoenarchief, oud-spelers, prijzen, transfers, wedstrijden, clubs met spelers, vrije spelers, jaargegevens, overige wereldgegevens en de rest van de internationale gegevens. De bronbestanden zijn voor en na gelezen en vergeleken. De test voor de volledige cache-update loopt apart met `upgrade.py`.

| Bron | Overgang | Gecontroleerde verandering |
|---|---|---|
| 2.47, vóór inschrijving | S1 dag 17 naar 18 | De laatste voorbereide dag wordt 17. Inschrijving voor S1 is vastgelegd. 2.475 naar 2.471 selectiespelers en 273 naar 288 transfers. |
| 2.47, laatste dag zomermarkt | S1 dag 26 naar 27 | 16 gespeelde wedstrijden en één verslagdag blijven aanwezig. 408 naar 427 transfers. |
| 2.48, lopend seizoen | S1 dag 42 naar 43 | 399 uitslagen en vijf verslagdagen. 2.526 naar 2.528 spelers. Alle vijf afgesproken latere overgangen blijven gepland. |
| 2.47, heropening markt | S1 dag 164 naar 165 | 83 afspraken met latere ingang naar nul open afspraken. 2.242 naar 2.250 uitslagen en 427 naar 528 transfers. |
| 2.47, na afsluiting | S1 dag 172 naar S2 dag 0 | 2.252 uitslagen. Eén nieuw seizoenarchief, 2.603 selectiespelers, 340 oud-spelers en 755 transfers. |
| 2.47, opening | S2 dag 0 naar 1 | De 340 oud-spelers blijven behouden. Transfers stijgen naar 800. |
| 2.48, opening | S2 dag 0 naar 1 | 2.612 naar 2.615 selectiespelers en 791 naar 830 transfers. Het archief met 323 oud-spelers blijft behouden. |

De eerste proefversie controleerde de vijf punten uit 2.47 en dag 42 uit 2.48. De tweede controleerde beide genoemde punten uit 2.48. De resultaten vóór en na een speeldag verschillen door het spel zelf. Voor elke tak is de vergelijking uitgevoerd met een afzonderlijk doorgespeelde kopie.

**Afbreken en herstellen.** Bij de S2-standen is het venster gesloten na aanmaak van de gecomprimeerde export en ook na het schrijven van de nieuwe metadata maar vóór voltooiing van de opslagtransactie. De revisie, omvang en volledige inhoud van de bron bleven bij beide onderbrekingen intact. De sluiting is echt. Een reeks lezingen in het testprofiel houdt de transactie lang genoeg open om dat punt precies te raken. Bij de 2.48-stand is in de derde kopie ook het overzicht gewist en één byte van het gesloten archief gewijzigd. Herstel is geweigerd zonder extra sleutels aan te maken. Na terugzetten van de ongewijzigde archiefbytes, nog steeds zonder overzicht, gaf herstel in een nieuwe carrière alle tien groepen terug. Het oorspronkelijke archief van 843.858 bytes bleef gelijk.

**Herstel zonder overzicht.** Voorheen kon een hele spelwereld verdwijnen uit het menu zodra alleen `meta/` ontbrak. Bij **Opgeslagen** verschijnt nu **Kopie herstellen**. De controle leest de wereld, alle verslagdelen en de eventuele partij samen. Van ontbrekende metadata kan de oude SHA-256 niet worden gereconstrueerd. Bij deze expliciete herstelactie gelden daarom de integriteitscontrole van gzip, de exacte koppeling van de dagen, alle plaatsaanduidingen, de wedstrijdcontrole en de gewone importcontrole. De bron wordt nooit herschreven. Is er al een bruikbaar overzicht, dan wordt de noodroute geweigerd. Is bijvoorbeeld de jaaraanduiding kapot, dan blijven alle aanwezige controlewaarden verplicht. Gegevens die echt zijn verdwenen kunnen alleen uit een intacte open stand of een back-up terugkomen.

`herstelindex49.py` test dit offline op 320 × 568 en 844 × 390, inclusief een onleesbaar los duel, een onleesbare vriendenbeker en een onleesbaar landentoernooi. Herstel tijdens een wijziging in een tweede venster, een beschadigde verslagdag en een partij van een andere carrière zijn elk geweigerd. De test herstelt daarna één kopie. De oorspronkelijke sleutels en controlewaarden blijven gelijk. De twee speeldagen, hele wereld en alle elf objecten van de partij zijn na een nieuwe offline start en export opnieuw vergeleken.

## Proeven per opdracht

De scripts staan in `tests/`. De aanduidingen 688 tot en met 700 benoemen de bijbehorende functies.

| Code | Gecontroleerd gedrag en reproduceerbare proef |
|---|---|
| 39-01, 39-05, 39-06, 699 | Zie [veldlezers en bewaarkeuzes](opslag-3.0.md) en [wedstrijdgegevens](wedstrijdgegevens-2.47.md). De tien controles omvatten de complete verslagen, statistieken, filmgegevens, betalingen en historische standen. `wedstrijdgegevens.test.mjs`, `dagarchief.py`, `hervat49.py` en `grensdagen49.py` vergelijken wat de bron echt bevat. Een kale uitslag krijgt geen film of verzonnen cijfers. |
| 39-02, 39-16 | De twee proeven op identieke 2.48-bronnen staan onder de metingen hieronder. De [eerdere meting](opslag-3.0.md) vergelijkt onder meer de eerste 16 wedstrijden, drie keer ongewijzigd bewaren, export, installatie en de beide cachefasen. |
| 39-03, 688, 689, 690 | `opslag49.py`, `save_ui.py`, `vensters44.py`. Automatisch na een dag, handmatig via **Spelbeheer → Bewaren**, terugkeer naar de gekozen carrière zonder die opnieuw te bewaren, aparte import, verwijderen na bevestiging en herladen. Het spel biedt geen hernoemactie. |
| 39-04, 39-07, 697 | De tabel hierboven, `hervat49.py` en `opslag49.py`. Onderbrekingen bij aftrap, uitrollen, doelpunt, rust, strafschopvolgorde, rollende en voltooide strafschop. Het resultaat is vergeleken met onafgebroken uitspelen. Apart een open bod op Alfie Hill, externe werkgevers en een bewust opgewekt faillissement met boedel, ingetrokken duel en sanctie op dag 35. |
| 39-08, 695 | `oud_duel.py` opent werkelijk gespeelde standen. Aan de gecontroleerde versies 2.46.1 en 2.47 is 2.48 toegevoegd. In 2.48 had partij f0 elf zetten en liep f2 na drie zetten. Na hervatten en terugimport had f2 er zes. De bestaande film en de oorspronkelijke zetten van f2 bleven gelijk. |
| 39-09, 692, 699, 700 | `veilige-import.test.mjs`, `opslag49.test.mjs`, `veilige_import.py`. Onbekend formaat, afbreking, ontbrekende divisie, dubbele wedstrijd, onvolledig bord, extreme grootte, tekens en opmaak. De letterlijk ingevoerde formatienaam `<b>test</b>` verschijnt als tekst. Bij een bestaand nummer of schrijffout blijven bron, partij en overzicht intact. |
| 39-10, 694, 696, 698 | `grensdagen49.py`, `veilige_import.py`, `save_recovery.py` en `vergelijk_opslag.py`. Venster sluiten tijdens migratie, export, import en opslag. Na een onderbroken simulatie de laatst complete stap hervatten. Het spel maakt op verzoek een aparte carrière. Er loopt geen automatische reeks verborgen herstelkopieën. |
| 39-11, 696 | `vensters44.py`, `export_vensters.py` en `opslag49.py`. Verouderd lezen, overschrijven en verwijderen zijn geweigerd. Een export van het oudere venster neemt de latere partij niet over. Na sluiten van het tweede venster zonder afsluitbericht bleef de nieuwe versie leesbaar. |
| 39-12, 693, 694, 700 | `save_recovery.py`, `save_ui.py`, `inspectie49.py only-damage`, `herstelindex49.py`. Tijdelijke browserprofielen, nagebootste weigering van blijvende opslag en een echt opgelegd quotum van één byte. Noodexport met de niet-opgeslagen wijziging, terugimport als aparte carrière en ongewijzigde oude stand. Ook zonder compressie getest. Beschadiging van exact dezelfde omvang is herkend, een open intacte kopie kon het deel vervangen. |
| 39-13, 39-14, 691, 693 | `save_ui.py` en `opslag49.py`. Carrièregrootte, laatste bewaring, browserbescherming en laatste bestandsaanmaak staan apart. Een geweigerde download bevestigde dat de pagina alleen aanmaak en aanvraag kent. Een gelukte export is echt geopend en doorgespeeld. |
| 39-15, 39-21 | `save_ui.py`, `upgrade.py`, `update_recovery.py`. Herinnering overslaan, uitzetten en opnieuw inschakelen. Bijwerken van 2.48 op hetzelfde lokale adres, ook met twee vensters. Na een ontbrekend bestand, afgebroken overdracht en volle opslag bleef de oude installatie offline bruikbaar. De lokale startwijze staat bij de [installatie](opslag-3.0.md). |
| 39-17 | `pakket49.py` vergelijkt alle MP3-bestanden, meet stiltes en bitrates en decodeert ze offline. De eerste meting vond geen identieke kopieën. Het originele materiaal is behouden. Een menselijke luisterproef op een fysiek toestel is niet uitgevoerd. |
| 39-18, S-106 | `hervat49.py` speelde de finales met 10 en 26 zetten en de andere films met 12 en 10 zetten. `historie49.py` toetst de oude uitslag, beschikbare cijfers en ontbrekende afspeelactie. In de variant met een oud augustusjaar is de datum op kaart en detail 1 september. |
| 39-19 | `veldomvang49.mjs` vergelijkt de wereld op afzonderlijke dagen en over de jaargrens. Zie de uitsplitsing hieronder. |
| 39-20 | `oud_duel.py` activeert een afzonderlijke installatie per profiel en controleert het oude duel, export, extra kopie en historische film. De oorspronkelijke bestanden blijven intact. Er is geen persoonlijk speeladres gewijzigd. |
| H-A14, X-26 | Naast de volledige controles in `grensdagen49.py` en de oude 2.47-proef is de werkelijke opening van S2 uit 2.48 via `historie49.py` in 3.0 doorgezet. Zie de uitslag hieronder. |
| KV-14 | De [vergelijking met Kaatsvoetbal](opslag-3.0.md) vermeldt tijd, werk per game en beperkingen. Beide games werkten offline en openden de oude installatie na een onderbroken update. |

**X-26.** In de 2.48-carrière is op de historische lijst het duel van c39 tegen c40 geopend, 5–1 op 1 augustus. Teamcijfers en xG waren beschikbaar. Na drie speelweken, 16 nieuwe wedstrijden, een offline herstart en een nieuwe export waren de 323 oud-spelers, onder wie Sofiane Ferhat, en alle 791 eerdere transfers gelijk. De eerdere verkoop van Raphaël Fournier van c196 naar c246 voor 117 speleenheden bleef bestaan. Zijn marktwaarde was 206 vóór en direct na import en 200 na het doorspelen. De zes eerdere wedstrijden voor de voorbereiding waren dezelfde. De controle betreft hier één echt afgesloten seizoen, geen bewijs voor vier afgesloten jaren.

**Extra hertoets.** In de daaropvolgende proefversie `2d194fc1` is de controle uitgebreid naar een beschadigde samenvatting met een nog bestaand overzicht van de speeldagen. Een ongeldige jaarwaarde en een gewijzigde controlewaarde gaven geen kopie. Met de juiste controlewaarde kwam de wereld ondanks de ongeldige jaaraanduiding terug, inclusief beide speeldagen en de onderbroken partij. Daarna zijn herstel zonder overzicht, de twee vensters, de verdwenen verslagdag en de cache-update vanaf 2.48 opnieuw doorlopen.

**Tussencontrole meerjarige historie.** De volgende opening uit de tussenversie met simulatiecode `255f8d4e` bevatte twee afgesloten jaren. De proef `meerjarig49.py` vergeleek S3 dag 0 met een complete export na import, vervolgens na 16 nieuwe wedstrijden, een offline herstart en terugkeer naar de lijst van S1. Manchester United tegen Tottenham bleef 5–1 op 1 augustus. De 839 eerdere oud-spelers en 1.813 transfers en alle oude wedstrijden en prijzen waren gelijk. De gereconstrueerde marktwaarde van de in S1 verkochte Finn Janssen ging bij spelen van 983 naar 991. Voor Nicolò Costa, uit de opleiding van c138 en doorgestroomd naar c2, was dat 13.610 naar 13.618. Aan het dossier vóór het spelen veranderde niets. Voor 33-10 eist de standaardproef vier voltooide jaren. Gebruik `--minimum 2` uitsluitend om deze tussencontrole te herhalen.

## Omvang en tijdelijke ruimte

Een MB staat voor 1.000.000 bytes. De lokale inhoud is de berekening in `careerInfo`. De browserwaarde komt uit de opslagraming van Chromium. Meetpunten na een transactie zijn geen hoogste waarde tijdens het schrijven. De categorieën zijn afzonderlijke metingen en mogen niet bij elkaar worden opgeteld.

| Identieke bron uit 2.48 | Lokale inhoud vóór | Lokale inhoud na | Browser vóór | Browser na | Browser met tweede carrière |
|---|---:|---:|---:|---:|---:|
| S1 dag 42, vijf verslagdagen | 12,910141 | 12,910551 | 4,861952 | 5,054464 | 9,879552 |
| S2 dag 0, één gesloten seizoen | 19,204020 | 17,145585 | 6,033408 | 6,103040 | 11,747328 |

Bij het begin van S2 werd de inhoud 2.058.435 bytes kleiner, 10,7 procent. Chromium meldde kort na omzetting in dezelfde database juist 69.632 bytes meer in gebruik. De tweede meting bij twee aparte carrières in die database was 11.694.080 bytes. Het is dus onjuist de kleinere inhoud één op één te vertalen naar vrije schijfruimte. Een geslaagde vervolgactie voegde in S2 109.524 bytes toe bij de heringelezen kopie van 17.145.587 naar 17.255.111 bytes.

De toename van 410 bytes op S1 dag 42 komt exact overeen met vijf extra controlewaarden van 82 bytes. Die staan alleen in het lokale overzicht. De proef `inspectie49.py only-damage` telt nul decompressies voor opnieuw bewaren met de extra waarden. Bij één 2.48-regel zonder extra waarde werd dat ene verslag een keer uitgepakt. Bij de daaropvolgende opslag was geen nieuwe decompressie nodig. Een byte veranderen in een groep van 5.070 bytes leidde tot weigering bij laden en een geslaagde reparatie vanuit de open volledige wereld.

De tweede proefversie besloeg 30.071.482 bytes als ZIP en 34.576.779 bytes na uitpakken. De basis in de offline cache was 10.141.679 bytes inclusief standaardgeluiden. De optionele 118 opnamen waren samen 24.354.900 bytes. Alle 149 MP3-bestanden waren samen 26.480.440 bytes en byte voor byte gelijk aan 2.48. De 118 optionele bestanden zijn elk één keer aangevraagd. De langste gemeten stilte onder −60 dB voor alle kanalen was 1,214 seconden.

**39-20.** `verhuis49.py` hield het oude lokale adres met versie 2.48 bereikbaar terwijl de installatie op een andere poort in een tweede profiel werd getest. In beide profielen stonden 31 basisgeluiden en 118 optionele opnamen. Alle 149 controlewaarden waren na offline opnieuw laden aan beide kanten gelijk. Na import waren de hele carrière en het lopende duel gelijk op de nieuwe sleutel na. De historische film liep opnieuw tot het laatste beeld. Alleen de nieuwe partij is van drie naar vijf zetten gebracht. Bij terugkeer naar het oude lokale adres waren de oude export en de daar opnieuw geopende carrière inclusief het duel nog volledig gelijk.

## 39-19 per seizoen

`veldomvang49.mjs` meet de UTF-8-omvang van geselecteerde JSON-velden inclusief veldnaam en scheidingsteken. Tactiek omvat het formatieschrift, clubformatie, clubstijl en laatste beoordeling. Contacten omvatten onder meer belangstelling, aanbiedingen, scouting, dossiers, huurrelaties en oefenverzoeken. Nieuws is de centrale berichtenlijst. Voorzieningen omvatten de terreingegevens, voorzieningen, bouw en projecten. Financiën omvatten onder meer de kasstromen, boeken, vooruitblik, bank en licentie. Wedstrijden en historie zijn gehele zelfstandige groepen. Spelersdossiers en andere niet geselecteerde gegevens vallen onder de overige velden. De proef bepaalt telkens ook de precieze totale extra ruimte van `bid49`, `friendlyRequests` en `care46` door een vergelijking met dezelfde wereld zonder uitsluitend deze sleutels. De inhoud van de opgeslagen wereld verandert hierdoor niet.

| Opening of speeldag | Wereld | Wedstrijden | Historie | Tactiek | Contacten | Nieuws | Voorzieningen | Financiën |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| S1 dag 22 | 5.829.201 | 365.451 | 2 | 478 | 240.193 | 127 | 235.335 | 101.668 |
| S2 dag 0 | 19.308.346 | 201.182 | 2.657.215 | 18.175 | 351.397 | 1.029 | 283.086 | 464.506 |
| S2 dag 22 | 21.057.097 | 365.461 | 2.657.215 | 18.677 | 666.691 | 1.029 | 292.556 | 524.143 |
| S3 dag 0 | 28.200.956 | 204.899 | 5.600.517 | 26.274 | 648.579 | 1.563 | 322.217 | 495.656 |

Deze twee volledige jaren komen uit de exacte tussenversie met simulatiecode `255f8d4e`, startwaarde 23901 en 272 clubs. Tussen de openingen van S2 en S3 groeide de wereld 8.892.610 bytes. Daarvan kwam 2.943.302 uit de historie. Het verschil omvat ook de ontwikkeling van de bestaande spelgegevens. De nieuwe onderhoudsrechten gebruikten op dag 22 van S1 865 bytes voor 14 clubs en in S2 968 bytes voor 16 clubs. Bij beide volgende jaaropeningen namen die rechten nul bytes in. De herhaling met kalenderwijzigingen en simulatiecode `cc45fffe` gaf op S1 dag 22 opnieuw 865 bytes voor 14 clubs.

De vrije trainer uit deze meetreeks had geen eigen biedingsbericht of oefenaanvraag. In twee afzonderlijke gerichte proeven voegde één verwijzing naar een bod 46 bytes aan het bestaande bericht toe. De twee verstuurde verzoeken voor een oefenduel namen samen 106 bytes in. Na afhandeling bleef voor de lege lijst 22 bytes over. De verwijzingen gebruiken bestaande nummers van clubs en spelers. De financiële prognose en het overzicht van de verwachte inzetbaarheid worden berekend en vereisen geen afzonderlijk opgeslagen seizoensreeks.

## Herhalen

Bouw eerst de actuele versie. Gebruik voor V8-lezers uitsluitend zelfgemaakte of gecontroleerde checkpoints. De bronbestanden en meetreeksen horen buiten de spel-ZIP.

```sh
python3 tests/upgrade.py 2.48.zip
python3 tests/update_recovery.py 2.48.zip
python3 tests/oud_duel.py 2.48.zip
python3 tests/verhuis49.py 2.48.zip
python3 tests/herstelindex49.py
python3 tests/inspectie49.py only-damage
python3 tests/opslag49.py
python3 tests/save_recovery.py
python3 tests/grensdagen49.py --oud 2.48.zip S1D42-48.json S2D0-48.json
python3 tests/historie49.py S2D0-48.json
python3 tests/veilige_import.py --old 2.48.zip --checkpoint s2.v8
python3 tests/pakket49.py --vorige 2.48.zip
node tests/veldomvang49.mjs --proef before-1-22.v8.gz after-1.v8 before-2-22.v8.gz after-2.v8
```

## Extra controle in seizoen vijf

`tests/archive.py`, `tests/meerjarig49.py`, `tests/omvang49.py` en `tests/veldomvang49.mjs` gebruikten de volledige opening van S5 uit de exacte duurproef met 272 clubs, startwaarde 23901 en twintig minuten per helft. De gebruikte tussenversie van de simulatiewerker begon met `d082b05b`. Voor de proef van één speelronde maakte `tests/opspeeldag49.mjs` met de samengevoegde bron uit de beide echte controles op dag 17 een stand bij het bereiken van dag 18 en dag 19. Daartussen werden in beide jaren zestien wedstrijden gespeeld. De controle op de oude jaren voor en na die speeldag is gelijk.

Een MB telt 1.000.000 bytes. Hieronder zijn de velden van de administratie, wedstrijden en historie opgenomen als onderdelen van de volledige JSON. De lokale inhoud is afzonderlijk geteld als hoofdrecord plus metadata, afgesloten archief en de gecomprimeerde verslagen per dag. Deze kolommen mogen dus niet bij elkaar worden opgeteld. De schatting door Chromium 156.0.8078.79 is afzonderlijk gemeten in een leeg profiel. Alle zeven standen zijn driemaal zonder wijzigingen opnieuw bewaard en na elke keer teruggelezen. Daarna zijn ze geëxporteerd en als tweede carrière teruggezet. Beide lokale exemplaren waren steeds volledig gelijk, afgezien van de andere sleutel.

| Stand | Volledige JSON | Duels in huidig jaar | Historie | Afgesloten archief lokaal | Dagverslagen lokaal | Totale lokale inhoud | Export | Browser na derde opslag | Browser na tweede kopie |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| S2 d0 | 19,215 | 0,201 | 2,655 | 0,849 | 0,000 | 17,141 | 4,681 | 6,095 | 11,633 |
| S4 d0 | 36,148 | 0,211 | 8,522 | 2,785 | 0,000 | 29,202 | 9,007 | 12,157 | 23,286 |
| S5 d0 | 43,817 | 0,205 | 11,750 | 3,923 | 0,000 | 34,029 | 11,036 | 14,852 | 28,459 |
| S1 d18 | 4,907 | 0,200 | 0,000 | 0,000 | 0,000 | 4,907 | 0,762 | 1,200 | 2,294 |
| S1 d19 | 5,659 | 0,370 | 0,000 | 0,000 | 0,069 | 5,602 | 0,979 | 1,450 | 2,806 |
| S5 d18 | 45,299 | 0,205 | 11,750 | 3,923 | 0,000 | 35,511 | 11,428 | 15,413 | 29,577 |
| S5 d19 | 45,630 | 0,389 | 11,750 | 3,923 | 0,075 | 35,780 | 11,557 | 15,557 | 29,848 |

- Alleen de verandering van dag 18 naar dag 19 in S1 bedroeg 695.721 bytes lokale inhoud en 216.044 exportbytes. In S5 waren dat 269.063 en 129.389 bytes. De dagverslagen zelf waren 68.783 en 75.233 bytes. De aanvulling van de lopende spelers- en clubadministratie verschilde. Deze ene ronde voorspelt geen vaste groei per wedstrijd.
- Op de vijfde opening was de lokale inhoud 16.887.677 bytes groter dan op de tweede opening. Het afgesloten archief groeide daarvan met 3.074.031 bytes. Deze vergelijking houdt de opslagmethode gelijk. De eerdere meting met dezelfde 2.48-bron gaat uitsluitend over omzetting.
- In het onbewerkte JSON op dag 22 van S5 maten de groepen tactiek, contacten, nieuws, voorzieningen en financiële analyse respectievelijk 39.245, 1.499.144, 2.426, 356.600 en 603.546 bytes. Die waarden betreffen een vrije trainer op de genoemde tussenversie. Ze meten geen latere persoonlijke gesprekken of nieuwe publicaties.
- De terugimportproef gebruikte het volledige bestand met SHA-256 `ed310b3da9435feda9e07412b5f3f2f3d2bcff450dce571614e0bcaa6bd47036`. De keuze voor de grote export trad op bij 2.077 oud-spelers. De lege database, herladen, drie weken verder en het opnieuw openen na zestien nieuwe duels zijn getest in Chromium. De vier oude jaargangen, 4.047 oude transfers, alle 2.077 eerdere spelers en het opleidingsspoor van Nicolò Costa bleven gelijk. De huidige marktwaarden van Veljko Mitrović en Costa liepen van 6.551 en 13.856 naar 7.447 en 14.483 in duizenden euro's. Mitrović was in S1 op dag 172 voor 5.406 overgestapt. De eerdere voorbereiding bleef bij dezelfde tegenstander te openen.
- De uitslag Manchester United–Tottenham 6–2 uit S1 op 1 augustus was vóór en na het doorspelen met de oorspronkelijke schoten en beschikbare kansinformatie te lezen. Er ontbrak een film, dus stond hier ook geen afspeelknop. Voor een oude finale en aanwezige herhaling gelden de afzonderlijke controles bij 39-05 en 39-18.

Voor een herhaling maak je een lege submap `meting`. Gebruik `node tests/opspeeldag49.mjs meting before-1-17.v8.gz before-5-17.v8.gz` en daarna `python3 tests/omvang49.py meting/*.v8`. De invoerbestanden moeten eigen controlepunten met de volledige wereld zijn. De test schrijft uitsluitend nieuwe meetkopieën en wijzigt de bronbestanden niet.

