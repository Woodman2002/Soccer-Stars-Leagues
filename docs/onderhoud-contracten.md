# Contracten en loopbanen onderhouden

## Eén module in 26 bronbestanden

`src/world/deals.js` bewaart de volgorde, gedeelde hulpfuncties, dagelijkse afhandeling en openbare functies van `modWorldDeals`. De map `src/world/deals/` bevat 26 delen van 73 tot 442 regels. Een regel als `// include deals/contractvoorstel.js` wordt op die plaats vervangen door de bron. Vier delen staan binnen `relations21`. Die delen delen hun lokale variabelen zoals vóór de splitsing. De build neemt elk deel op in de bestaande module. Een zelfstandige import van een deel zou de betekenis van die variabelen veranderen.

| Onderwerp | Bronbestanden in `src/world/deals/` |
| --- | --- |
| Eerste waarneming, bestuur en spelershistorie | `scouting.js`, `clubbestuur.js`, `spelersloopbaan.js` |
| Betaling, prijzen, seizoen en ontwikkeling | `clubfinancien.js`, `archief-en-prijzen.js`, `seizoensafsluiting.js`, `spelersontwikkeling.js` |
| Selectiebesluit, vraagprijs, akkoord | `contractverlenging.js`, `verkoopbeleid.js`, `contractvoorwaarden.js` |
| Gesprekken binnen `relations21` | `kleedkamer.js`, `toezeggingen.js`, `spelerssignalen.js`, `spelersgesprekken.js` |
| Uitleen, trainer en bestuur | `verhuur.js`, `trainerscontract.js`, `bestuursgesprekken.js` |
| Aandelen, zeggenschap en werkgever | `clubwaarde.js`, `aandelentransacties.js`, `eigenaarschap.js`, `trainerskeuze.js` |
| Perspectief, loon, tekenen en inzet | `sportieve-ambitie.js`, `rol-en-speeltijd.js`, `baanperspectief.js`, `contractvoorstel.js`, `ondertekening-en-inzet.js` |

## Bestaande gedragsgewichten lezen

De onderstaande getallen beschrijven welke afweging een functie maakt. Het zijn modelkeuzes. Uit de getallen volgt geen beoogd aantal transfers, basisplaatsen of overwinningen. Bij deze opsplitsing is geen waarde veranderd.

| Functie | Betekenis van de gewichten |
| --- | --- |
| `potential12` en `outlook44` | De kennis van een scout hangt onder meer af van het niveau van scouting (4,4 per niveau) en marktkennis van de staf (0,17 per punt). Meer informatie verkleint de onzekerheidsmarge. De aparte jaarprognose weegt de algemene ontwikkeling als drie waarnemingen naast maximaal drie eigen jaarmetingen. |
| `environment12` en `practice12` | De trainingsomgeving bestaat uit 42% accommodatie, 40% jeugdbegeleiding en 18% sociale vaardigheden van de staf. Het effect van een extra sessie hangt ook af van professionaliteit, aanleg en eerdere oefening. De logaritme van de extra oefening zorgt voor afnemende meeropbrengst. |
| `grow20` | De leercurve gebruikt de jaren vanaf vijftien. De leeftijdsschaal is twaalf jaar voor precisie en tien voor de andere onderdelen. Het leereffect van de tegenstander is het grootst rond vier punten extra uitdaging, met een breedte van 22. De eerste 650 minuten tellen sterker mee dan herhaalde ervaring op een vertrouwd niveau. Voor slijtage gebruikt de functie afzonderlijke schalen van zeventien jaar bij fysieke onderdelen en twintig bij de rest. De uitkomst wordt per vaardigheid bepaald. |
| `retention20` en `renewPlan20` | Bij behoud telt de geraamde verbetering van de basis met factor 0,48, de bank met 0,16 en de opvolging met 0,26 maal het inzicht. Loonruimte, leeftijd, specialisme, vorm en de eigen vertrekkeuze kunnen de afweging veranderen. Een gunstig behoudsadvies leidt tot onderzoek van voorwaarden, inclusief de meerjarenbegroting. |
| `opening42` | In de beoordeling van het loon tellen de dekking van de functie (0,21), de prognose (0,11), ambitie (0,08), risico (0,06), financiële voorzichtigheid (−0,09) en druk (0,13) mee. De openingszet en de grens om op een tegenbod in te gaan hebben verschillende functies. |
| `careerSupport21` | De gewone ruimte begint op 0,12, met 0,52 maal de risicobereidheid en 0,12 maal de ambitie. Financiële voorzichtigheid bij een risicomijdend bestuur verlaagt die ruimte. Het resultaat bepaalt welk deel van aanwezige vrije middelen kan meetellen. Alleen echte transacties veranderen de kas. |
| `target17`, `fitRole` en `prospect42` | De acht rolverwachtingen lopen van 0,055 tot 0,79 van de beschikbare speelduur. Concurrentie, te verwachten vertrek en onzekerheid over verlengingen veranderen de raming. Een rol is geen toezegging van een vast aantal minuten. |
| `freeReview42` en `package42` | Bij wachten wegen onder meer vorig loon, sportieve stap, belangstelling en zoekduur mee. Tekengeld wordt over 52 weken maal de contractduur verdeeld. Onzekere premies worden met de risicovoorkeur en de behoefte aan zekerheid verdisconteerd. De speler vergelijkt het pakket met de eigen referentie. |
| `rotation17` | De trainer combineert sterkte, actuele fitheid, vorm, continuïteit en toezeggingen. Vorm telt met factor 0,62. Het gewicht van minder speeltijd dan verwacht wordt 4 plus 0,08 maal het personeelsmanagement van de staf. Dit bepaalt de volgorde van kandidaten. Hun fysieke eigenschappen blijven intact. |

## Controle van de splitsing

De directe lokale voorganger telde 5.392 regels en bevatte al de correctie van `startDay34` bij ingaan van een verlenging. Het nieuwe hoofdbestand telt 57 regels. Twee onafhankelijke controles gaven de onderstaande uitkomsten. De eerste verving elke verwijzing letterlijk door de bytes uit het aangewezen bestand. De tweede gebruikte `sections` en `bundle` uit `tools/build.py` en vergeleek beide bundels in het geheugen, met alle overige bestanden gelijk gehouden. Alle 26 delen waren precies eenmaal aanwezig in elke betrokken bronkaart.

| Controle | Bytes | SHA-256 vóór en na |
| --- | ---: | --- |
| Samengevoegd `world/deals.js` | 334.096 | `4168bd571fa5bbf639fb09d51d2b305174546d014c60b3f2c25929d23af2a63b` |
| `ui/game.js` bij splitsing | 3.169.632 | `18cada0fafb1ebbb2535fb57695709912cab3aa6e68b10d2c501027dd9756ed9` |
| `world/game-worker.js` bij splitsing | 1.849.569 | `3d4d4ca0be98b4090b015c88158ddd15271ac2937889e3cd875e9d2b66cdca2b` |

De hashes beschrijven alleen het moment van splitsen. Andere latere verbeteringen kunnen de eindbundel veranderen. `node --check` op de samengevoegde module en `git diff --check` op de hoofdbestand slaagden. `src/bundles.json`, `tools/simulate.mjs`, `tests/bundle.mjs` en de browsertests blijven de positie van de hele module gebruiken. `world/game-round.js` bevat deze module niet. Er is geen wijziging in testaliases of opslagvelden nodig.

Bouw voor gerichte controles eerst met `python3 tools/build.py`. Voer daarna bijvoorbeeld `node --test tests/selectieprofielen.test.mjs tests/contract-history42.test.mjs tests/opening-market42.test.mjs` uit. Voor de zichtbare vrije onderhandelingen is `python3 tests/player_dialogue.py` de gerichte offline proef.
