# Technische kaart van Soccer Stars Leagues

## Mobiele interface en carrièreklok in 3.0

- De clubidentiteit komt uit `src/data/identity.js`. In `src/ui/prestige.js` kiest `palette346` ook de leesbare voorgrond voor het accent. `career/weergave.js` deelt de kleuren met de clubkop, de pagina en de navigatie. Club- en spelersdossiers gebruiken de bezochte club. `public/ui/ssl346.css` bevat de gemeenschappelijke stijl. De CSS voor duel, markt en competities vult de gedeelde regels aan. Menu-illustraties komen uit één WebP, met aparte bestanden voor brede achtergronden.
- `src/ui/career/navigatie.js` bewaart de context van een route. `src/ui/shared.js` verzorgt het openen en terugzetten van dialoogvensters. Het overzicht selecteert bij openen van de eigen stand steeds land én divisie van de eigen club. Rapporten verwijzen naar de eigen opdracht en het bijbehorende kantoor. Oude brieven zonder eenduidige koppeling openen de lijst.
- `src/world/market/speeldag.js` berekent kloktijd, reactietijden en geplande post. Zonder `minute346` is de tijd 09.00 uur. Een aanbod met `at346` op 1440 heeft de deadline gemist. Dit is geen speelbaar tijdstip. `src/world/career/speeldag.js` verwerkt alle gelijktijdige gebeurtenissen vóór een stop. De kalenderselectie filtert onderbrekingen. De normale dagverwerking blijft verantwoordelijk voor de kalenderdag. Vóór de eerste stap in een nieuw seizoen of op een nieuwe dag vervalt de oude tijd.
- `src/core/player-events.js` volgt de balcontacten van een nieuwe zet. `src/core/match-stats.js` houdt de speler van de poging en de doelpuntenmaker uit elkaar. In het compacte verslag blijft veld 2 de schutter en veld 12 de aangever van de kans. Het optionele veld 13 bewaart een andere afmaker. Een oude zet zonder `credit346` houdt de oorspronkelijke toeschrijving.
- [Schermregister](interface-3.0.md) · [Controle en beperkingen](interface-controle-3.0.md)

## Van bron naar browser

De oorspronkelijke distributie bevat drie direct uitvoerbare JavaScriptbundels. De bron is hersteld op de aanwezige modulegrenzen. Hierdoor kan één aanpassing in bijvoorbeeld `src/core/physics.js` alle drie de uitvoerbestanden bereiken. De browser blijft dezelfde drie bundels op dezelfde relatieve paden laden. Er zijn geen extra netwerkverzoeken, spelafhankelijkheden of opstartstappen voor de speler.

| Uitvoer | Modules in 3.0 | Rol en ingang |
| --- | ---: | --- |
| `ui/game.js` | 119 | Startscherm, opslag, weergave, bediening, carrière en lokale simulatie. Ingang `src/ui/app.js` |
| `world/game-worker.js` | 52 | AI-zet en verwerking van een carrièreopdracht. Ingang `src/world/worker.js` |
| `world/game-round.js` | 16 | Simuleert een afzonderlijk duel voor kalender of toernooi. Ingang `src/world/round-worker.js` |
| `sw.js` | apart | Offline-installatie, herstel en navigatie. Sjabloon in `src/sw.js` |

De 187 moduleposities gebruiken samen 123 bestanden. De ingevoegde deelbestanden onder meer in `src/ui/career/` en `src/world/deals/` hebben geen eigen modulepositie. Voor de bundels staan de gedeelde hulpfuncties uit `src/shared/`. Coaching en kalender komen overal voor, de carrièrehistorie alleen in het hoofdprogramma en de carrièreworker. De build neemt deze volgorde over. Houd initialisatie in dezelfde volgorde en let op functies die pas na het laden een later gedefinieerde module raadplegen.

[tools/build.py](../tools/build.py) leest [bundles.json](../src/bundles.json) per doel van boven naar beneden. De afzonderlijke bestanden behouden hun bestaande direct uitgevoerde functie en return-object. Een verwijzing als `modCoreMatch` krijgt per bundel het oorspronkelijke nummer. De omzetting is tekstueel. Reserveer woorden die beginnen met `mod` plus hoofdletter voor deze verwijzingen, ook in commentaar of strings. Voeg een nieuwe module toe aan ieder benodigd doel en controleer de afhankelijkheden. Worker-URL’s worden relatief aan het uiteindelijke bestand gemaakt. Houd de bestaande schrijfwijze van `new URL` aan.

Na het bouwen toont `dist/modules.json` per bronbestand het uitvoerpad, de beginregel, het bronpad en de expliciete moduleverwijzingen. Voor een fout op een regel in de browser zoek je in dezelfde bundel de laatste beginregel die niet hoger is dan het foutnummer. Gedeelde namen als `hall32`, `talent29` en `epoch16` vallen buiten de lijst van moduleverwijzingen.

### Twee bestaande verschillen

- `src/core/players.round.js` gebruikt in `estimate12` een andere berekening voor de groeiverwachting dan `src/core/players.js`. De rondeworker behoudt deze berekening.
- `src/world/coach-market.worker.js` gebruikt in één zin “redding” waar de UI “doelreddend blok” gebruikt. Beide teksten blijven behouden.

De bouwstap voegt de gedeelde code van spelers en trainers per regel met `// include` in dezelfde functie in. Dat geldt ook voor de onderwerpen onder `ui/career/` en `world/deals/`. De volgorde in het hoofdbestand bepaalt de initialisatie. Bij onderhoud aan deze bestanden controleert `tests/test_release.py` de overeenkomst buiten de bekende verschillen. Werk gedeelde code in het bijbehorende deelbestand bij. De oudere 1.3.1-code heeft een andere indeling en hoort uitsluitend bij de herstelgeschiedenis.

## Wijzigingen en gerichte controles in 3.0

| Gebied | Gedeelde code en risico | Gerichte proeven in tests/ |
| --- | --- | --- |
| Kalender | `world/competitions.js` verdeelt thuis en uit bij aanleg. Een opgeslagen kalender blijft staan. | `thuis-uit46.test.mjs`, `eigen-competitie.test.mjs` |
| Beslissen over verkoop | `world/deals/verkoopbeleid.js` vergelijkt een vertrek met de inzetbaarheid per datum uit `world/recruitment.js`. De invoer op de transfermarkt en bij huur, de afkoopsom en de verkopende club hebben elk hun eigen controle. | `speelbaar46.test.mjs`, `release-risk42.test.mjs`, `verkoopprijs45.test.mjs` |
| Onderhoud | `world/finance.js` berekent bij toelating een onderhoudsafspraak, `world/facilities.js` beëindigt die bij verkoop. Het nettobedrag loopt via begroting en jaarafrekening. | `ground-income42.test.mjs`, `speelbaar46.test.mjs`, `uitleg-geld.test.mjs` |
| Opslag | `world/storage.js` bewaart de wereld en de verslagen in IndexedDB. De herstelkeuze en laatste carrière lopen via `ui/saves.js` en `ui/app.js`. | `opslag49.test.mjs`, `opslag49.py`, `hervat49.py`, `historie49.py` |
| Lokale modi | `ui/friends-cup.js`, `ui/live.js`, `ui/shootout.js` en `ui/app.js` delen de gewone wedstrijdregels. Training, losse wedstrijd en beker krijgen afzonderlijke opslagplaatsen. | `vriendenbeker.test.mjs`, `bekervensters.py`, `oefenslot.py`, `modusroutes.py` |
| Clubschermen | `ui/club-start.js`, `ui/accounts.js`, de delen onder `ui/career/` en `world/incoming.js` koppelen beslissingen en bedragen aan de juiste club, rol en dag. | `besluiten.test.mjs`, `beslisagenda.py`, `eerste-stappen.py`, `finance_plan.py` |
| Clubpagina | `ui/club-dossier.js` en de bijbehorende delen krijgen dezelfde wereld als de ranglijst. Clubkleuren en trainerhistorie komen via `ui/prestige.js`. Interne informatie vereist de juiste bevoegdheid, ook in het archief. | `clubpagina345.test.mjs`, `clubpagina345.py`, `clubwereld345.py`, `clubschatting49.py --alle-clubs` |
| Selectievergelijking | `ui/club-squad.js` gebruikt de bestaande scouting en koppelt de speeltijdregistratie aan de wedstrijdcijfers. Profiel, tabel en lijst delen de controle op volledige goaltotalen. Kolomkeuzes horen per wereld bij de kijker en de bezochte club. | `clubselectie345.test.mjs`, `clubselectie345.py`, `profielcijfers344.py` |
| Tactiek | `ui/team-sheet.js` en de delen onder `ui/team-sheet/` bewaren een concept los van de carrière. `world/lineups.js` koppelt een opgeslagen vorm eventueel aan vijf spelers. In een lopend duel gebruikt `ui/substitutions.js` alleen de posities. | `bibliotheek345.test.mjs`, `bibliotheek345.py`, `tactiek345.py`, `uitduel49.py` |
| Onderzoek | `tools/voortgang.py` leest de opdracht, `tools/wachtkamer.mjs` bewaart metingen bij de passieve proef in dist/. Geen van beide hoort bij de site. | `checklist.py`, `tools/simulate.mjs --audit --passive` |

## Waar een wijziging thuishoort

| Gebied | Relevante bronnen en relaties |
| --- | --- |
| Opstarten | `public/index.html` verwijdert queryparameters, toont laadherstel en start het hoofdprogramma. `ui/app.js` verwerkt `data-act`, de vergrendeling tijdens acties, navigatie, saves, vrije duels en landentoernooien. |
| Vormgeving | De volgorde in `index.html` is `style`, `clubhouse`, `season`, `matchday`, `desk`, `touchline`. De laatste bestanden overschrijven eerdere regels. `ui/landing.js`, `ui/desk.js` en `ui/career.js` genereren de bijbehorende schermen. |
| Gegevens | `data/clubs.js` bevat 272 clubs. `data/nations.js` bevat 87 landen met namen en vlagpaden. De ongebruikte score- en kalendergegevens zijn in 2.47 uit beide betrokken bundels gehaald. Bewaar bestaande ID's. |
| Invoer en beeld | `ui/live.js` beheert de wedstrijdlus en pauzes. `ui/pitch.js` tekent het canvas en berekent de inverse schermtransformatie voor `ui/shot-input.js`. Test staand, liggend, muis en touch. `ui/audio.js` gebruikt lokale MP3's. |
| Spelregels | `core/match.js` verwerkt fases, beurt, score, wissels en wedstrijdklok. `core/physics.js` berekent stappen op een veld van 840 × 480 bij 120 Hz. `core/replay.js` gebruikt dezelfde stappen met opgeslagen regelversie en controlewaarden. |
| AI | `core/ai.js` kiest met tactiek, spelerprofiel en simulatie een actie. Mens en computer gebruiken dezelfde schotverwerking. `core/penalties.js` behandelt strafseries. Bewaar de volgorde van toevalsgetallen, afronding en tijdstappen. |
| Carrière | `world/career.js` maakt de wereld, verwerkt kalenderdagen en legt uitslagen vast. Competities, interlands, financiën, licenties, faciliteiten, transfers, contracten, training en scouting hebben eigen modules in `world/`. `ui/career.js` regelt weergave en acties. |
| Parallel werk | `world/simulation-jobs.js` stuurt `advance`, `fixture` of `season` naar de worker. `world/browser-pool.js` verdeelt onafhankelijke wedstrijden over maximaal drie werkprocessen. Bij een geblokkeerde worker is lokale simulatie beschikbaar. Test beide routes. |

## Wedstrijdkeuzes en metingen in 32.2

In de vrije wedstrijd en het lokale duel bepaalt `ui/app.js` de spelvorm. Bij `ko` met `goldenGoal` beëindigt `core/match.js` de verlenging na een geldig doelpunt en na registratie van de beurt en periode. De gewone verlenging en de strafserie gebruiken de bestaande route. Invoerinstellingen in `ui/shot-input.js` veranderen de afstand waarover je trekt. De trildrempel voor botsingen staat los van de fysica. De voorkeuren staan per herkomst in localStorage. Zonder tril-API blijft de bediening beschikbaar.

De wedstrijdklok is de bron voor speelminuten. Gebruik `addMinutes21` voor het optellen van speeltijd en rond alleen bij presentatie af. Voor herstel van oudere loopbanen vergelijkt `usage14` de aantallen en totalen van dezelfde reeks. Historische bedragen worden niet herberekend. De extra nauwkeurigheidsproeven in `core/chance.js` werken op kopieën van een situatie, zonder de willekeur of het schot te veranderen. Houd rekening met bestaande opgeslagen schotkaarten.

## Bewaren en offline spelen

`world/storage.js` beheert IndexedDB `soccer-stars-leagues-v1`, versie 1, objectstore `records`. Een carrière staat onder de eigen ID met metadata onder `meta/<id>` en eventueel `match/<id>`. Vrije duels en het toernooi gebruiken `match/free`, `cup16` en `match/cup16`. Bewaar de gezamenlijke transactie voor carrière, metadata, lopend duel en de gewijzigde wedstrijddagen onder sleutels [id, dag]. [Wat blijft er per duel bewaard?](wedstrijdgegevens-2.47.md) `ssl-backup-1` ondersteunt JSON en gzip. Import valideert wereld en wedstrijd en maakt een aparte carrière. De voorkeuren voor geluid, publiek, beweging en formaties staan in localStorage. De browser bewaart gegevens per origin.

`ui/install.js` registreert `./sw.js`. De build maakt bij elke versie een gesorteerde lijst en SHA-256 per spelbestand, met uitzondering van `sw.js` zelf en de serverconfiguratie `_headers`. De eerste 16 hextekens van de hash van deze JSON, de lijst met optionele clubliederen en de serviceworkerbron vormen de cachesleutel per scope. Behoud de exacte bytes, inclusief lettertypen, licenties, `.nojekyll` en regeleinden. Serveroptimalisaties die HTML, CSS of JS na de build herschrijven kunnen deze controle laten mislukken.

De serviceworker vraagt de startpagina via `./` op om redirects te voorkomen. Hij controleert de inhoud vóór opslag, hergebruikt oude bestanden op controlesom en stelt de kern pas beschikbaar als alle verplichte bestanden kloppen. De 118 optionele audiobestanden staan los van de kern. Alleen een vrij hoofdmenu met één spelvenster activeert direct een wachtende update. De actieve versie blijft tijdens een wedstrijd beschikbaar. Test na wijzigingen ook opgeslagen duels, een tweede venster en een offline herstart.

## Stadiongeluid in 32.4

De tabel `homeSounds` in `ui/audio.js` koppelt club-ID's aan chants en een optionele goaltune. De livewedstrijd gebruikt dezelfde opkomstberekening als de kaartverkoop. Alleen de afrekening boekt inkomsten. Zonder kaartverkoop geldt een volumefactor van 0,8.

Tijdens het spelen groeit de kans op gezang met de rust tussen liederen en de wedstrijdspanning. Er is geen vooraf gekozen aantal of tijdschema. De aparte audiogenerator beïnvloedt de simulatie niet. De wedstrijd bewaart alleen het laatst gezongen lied in `terrace`. Hervatten negeert de oude lijst uit 32.3. De serviceworker bewaart alle fragmenten offline. Web Audio laadt per thuisclub de goaltune en telkens één kandidaat voor het volgende lied.

## Herstel van het speelveld in 32.6

Na verlies van een 2D-tekencontext kan de browser het canvas herstellen met volledig transparante pixels. Het veld en de spelersschijven zijn aparte canvassen. Bij `contextlost` verwijdert elke laag de eigen cachevermelding, zodat de volgende tekening de pixels opnieuw opbouwt. De bal en bewegende supporters worden al rechtstreeks per beeld getekend.

Verliest het zichtbare speelveld zijn context, dan stopt de wedstrijdklok en vervalt een lopende sleepbeweging. Na `contextrestored` tekent de wedstrijd het actuele bord opnieuw zonder de verstreken hersteltijd van de beurt af te trekken. De wedstrijdstatus en opslagstructuur blijven gelijk.

Bij een carrière met kaartverkoop volgt het volume de bezetting, het aantal aanwezigen en de verdeling over de vakken. Bij normale intensiteit wacht de tribune na een lied minimaal 30 actieve seconden voor hetzelfde lied en 8 voor een ander. De kans loopt bij de eerste inzet in 8 seconden op en daarna in 18 seconden. Spanning en rivaliteit verhogen de kans en versterking en kunnen de minimale rust met maximaal ongeveer een derde verkorten. Een gepauzeerde wedstrijd, een fluitconcert, een lopend clublied en de goaltune tellen niet mee. De audiorandomisatie staat los van de spelmotor. De bestaande opnamen krijgen 3 dB extra ten opzichte van de vorige 3.0-mix. De Roda-tune krijgt 10 dB extra. Alleen bij een geladen thuistune gaat het gejuich vanaf de inzet na 350 ms geleidelijk naar 62 procent van de oorspronkelijke versterking. Bij een uitgoal krijgen de twee uitopnamen voorrang en valt de thuistribune kort terug. De omvang van het uitvak blijft meetellen.

De tribune gebruikt in reguliere carrières uitsluitend gespeelde officiële duels eerder in hetzelfde seizoen. Een zege of gelijkspel verbreekt de reeks. De aanhang van de ploeg op achterstand kan fluiten of protesteren. Bij twee eerdere nederlagen kan dat eerder. De Nederlandstalige protestopname is voor Nederlandse en Belgische clubs bij grote achterstand, een reeks nederlagen of geringe steun voor de eigen trainer. Bij een gelijke of gunstige totaalscore in een tweeluik volgt geen protest. De stand en vorm zijn alleen invoer voor het geluid. Zie [geluidsproeven](interface-stadion-3.0.md).

In 32.9 gebruikt Ajax één doorlopende opname. Bij hervatten telt de oude verwijzing naar het tweede deel als hetzelfde lied voor de wachttijd. Ook Sparta Rotterdam, Telstar, ADO Den Haag, AZ, NAC Breda en Willem II gebruiken het bestaande systeem voor thuisgezang.

In 32.10 delen thuis- en uitclubs twee extra doelpuntreacties. De aanloop van
uitbarsting zit in de opname. Missers wisselen tussen drie opnamen.
Na 75% van de reguliere tijd kan bij achterstand één protest klinken voor de
eigen Nederlandse of Belgische trainersclub met support20 onder 29. Alleen
de vlag protested wordt bij de wedstrijd opgeslagen, nooit het clubobject.

In 32.11 gebruiken FC Groningen, Heracles Almelo, Helmond Sport, Vitesse en
De Graafschap elk één eigen thuislied. De koppeling volgt de club-ID, ook
wanneer de opname in een uitvak is gemaakt.

In 32.12 krijgen Schalke 04, N.E.C., Tottenham en Manchester United elk
één eigen thuislied. De aanhef en het antwoord bij Schalke en de versnelling
bij Tottenham blijven binnen dezelfde opname.

In 32.13 krijgen sc Heerenveen, FC Utrecht, Go Ahead Eagles en SC Cambuur elk
een thuislied. PSV wisselt het bestaande lied af met psvBoeren, ook na hervatten.

In 32.14 krijgen FC Emmen, Standard Luik, Anderlecht, Club Brugge, VVV-Venlo,
FC Den Bosch en PEC Zwolle elk één thuislied. De twee fragmenten van Emmen
bevatten hetzelfde gezang. Bij Standard vormen oproep en antwoord één opname.

In 32.15 krijgen FC Eindhoven, TOP Oss, FC Volendam, Fortuna Sittard, MVV,
Almere City, FC Dordrecht en Excelsior elk één thuislied. Feyenoord wisselt het bestaande
lied af met feyenoordVandaag, ook bij hervatting van een wedstrijd.

Testbouw 32.16 voegt thuiszang toe voor Hamburger SV, St. Pauli, Genk, Antwerp, Roma en RKC Waalwijk. Daarmee hebben alle 34 Nederlandse clubs minstens één lied. De bestaande regels voor doelpunten en oefenwedstrijden blijven gelijk.

Testbouw 32.17 voegt thuiszang toe voor Magdeburg, Bochum, Hertha BSC, VfB Stuttgart, Nürnberg, Rayo Vallecano, Valencia, Palermo, Genoa, Fiorentina, Portsmouth, Nottingham Forest, Everton, Aston Villa, Chelsea, Manchester City, Strasbourg, Bastia en Sint-Truiden. De fragmenten zijn vooraf in volume afgestemd op de bestaande liederen (circa −21,5 LUFS), met korte fades en een hoogdoorlaatfilter op 70 Hz. Alleen de gekozen thuiszang wordt voor de wedstrijd gedecodeerd. De bestaande wachttijden, doelpuntreacties en opslag blijven gelijk.

Testbouw 32.18 voegt één thuislied per club toe voor Borussia Mönchengladbach, Werder Bremen, Juventus, Bayern München, Vitória SC, Porto, Sporting CP, Braga, Athletic Bilbao, Sevilla, Barcelona, Real Betis, Atlético Madrid, Atalanta, Lazio, Inter, Milan, Napoli, Nantes, Lyon, Saint-Étienne, PSG en Lens. De herhalingen bij Werder Bremen en Vitória SC zijn weggelaten. De bestaande wedstrijdregels en de audiobewerking van 32.17 blijven van toepassing.

Testbouw 32.19 voegt één thuislied toe voor Union Berlin, Kaiserslautern, Köln, Eintracht Frankfurt, Borussia Dortmund, Charleroi, Gent, Union SG, Mechelen, Beerschot, Sunderland, Crystal Palace, West Ham, Arsenal, Leeds en Newcastle. De herstart van de opname van Kaiserslautern is weggelaten. De bewerking volgt 32.17. Het algemene doelpuntgeluid blijft losstaan van het thuislied van Leeds.

Testbouw 32.20 voegt het thuislied van Benfica (c238) toe. De 108 clubs met eigen thuiszang hebben samen 117 liederen. De algemene reacties en de afzonderlijke goaltune van Roda JC tellen daarbij niet mee.

Testbouw 32.21 kiest bij 1–3.999 bezoekers een klein publieksbed en bij minstens 25.000 bezoekers een groot bed. Alleen het gekozen extra bed wordt op aanvraag geladen. Bij ontbrekende opkomst of een oefenwedstrijd blijft de bestaande variatie behouden. De bezettingsgraad bepaalt nog steeds het volume. Kleine tribunes hebben twee eigen thuisreacties. Elders krijgt een late voorsprong voor de thuisclub of een beslissende rake thuispenalty een extra uitbarsting. Bij een gestopte uitpenalty in de reeks juicht het thuispubliek. De bestaande reacties blijven beschikbaar bij laadproblemen.

Testbouw 32.22 gebruikt applaus als de thuisploeg een bal stopt die zonder ingreep binnen zou gaan. Andere blokkades behouden de gewone reddingsreactie. In het laatste kwart van de tweede helft kan bij minstens drie goals thuisachterstand ook bij een gelijkwaardige tegenstander boegeroep met gefluit klinken. Het bestaande trainersprotest krijgt voorrang. De keuze gebruikt alleen bestaande wedstrijdgegevens.

Testbouw 32.23 laadt het aftrapfluitje onafhankelijk van de andere reacties. Bij het eerste clublied per duel groeit de kans sneller, zodat ook korte wedstrijden vaker thuisgezang hebben. Na het eerste lied gelden de bestaande tussenpozen. Boegeroep onderbreekt gezang en voorkomt dat er meteen een nieuw lied begint. Een door doelpuntgejuich onderdrukte fluitreactie blijft mogelijk bij een volgende spelonderbreking. De audiotest controleert per MP3 of de afspeellogica de opname met positief volume kan starten of infaden.

Testbouw 32.24 schaalt de tribune, thuiszang en publieksreacties met de wortel van de bezettingsgraad en een factor van 0,5 plus 0,5 maal de wortel van het bezoekersaantal gedeeld door 40.000. Vanaf 40.000 bezoekers blijft die factor één. Bij nul bezoekers zwijgt de tribune. Zonder bezoekersgegevens blijft de eerdere volumefactor gelden. De bestaande goaltune volgt alleen de bezetting. Bal, palen en scheidsrechter blijven onafhankelijk van het publiek. De twee oudere achtergrondopnames worden bij afspelen gecorrigeerd naar de gemeten luidheid van de nieuwere opnames.

## Afgeronde hoeken in Testbouw 32.25

Spelregelversie 8 rondt de vier hoeken af met een straal van 44 veldeenheden. De veldtekening gebruikt een kwartcirkel. De botsingsberekening gebruikt raakvlakken om de vijf graden, op minder dan 0,05 veldeenheid van de boog. Zo kan een bal ook precies langs de band de bocht in rollen. De snelheid langs het geraakte vlak blijft bij de botsing behouden. De loodrechte component verliest energie volgens de bestaande banddemping. De gewone rolweerstand blijft gelden.

De vooruitberekening stopt met het overslaan van vrije stappen vóór de hoek. Het oefenveld en het terugzetten uit eigen doel controleren de ruimte voor de hele schijf. Een oud oefenveld met stukken buiten de boog kan in de editor worden hersteld. Oude schoten en herhalingen gebruiken hun eigen regelversie en oorspronkelijke veldvorm. Bij een volgende zet mag een stuk van achter de nieuwe band vrij het veld in bewegen.

De vergelijking in tests/corners.test.mjs gebruikt zes startsituaties met één schijf en de bal, vijf snelheden en 51 richtingen. De proef telt bij balcontact hoe vaak de bal binnen 80 bij 80 veldeenheden van de starthoek eindigt. Dit is een lokale controle van de balbaan. In een wedstrijd kunnen andere schijven de uitweg blokkeren.

## Versie 2.33

### Bal, schijven en herhalingen

Spelregelversie 9 behoudt de hoeken van 32.25. Voor de bal geldt per seconde een snelheidsverlies van `108 + 0,00046 × v²` in veldeenheden. De luchtweerstand bij hoge snelheid neemt sneller af zodra de bal vertraagt. Bij een schuine kaats blijft de snelheid langs de band behouden. De demping van de loodrechte snelheid, de massa's, de schijfweerstand en de botsingsimpulsen zijn ongewijzigd.

De livewedstrijd en de versnelde berekening delen `speedRatio` op 120 Hz. Voor de inschatting van de schotkracht gebruikt `rollDistance` voor de bal de integraal `ln(1 + k × v² / a) / (2 × k)` met a = 108 en k = 0,00046. Oude lopende zetten en herhalingen behouden hun oorspronkelijke weerstand en afhandeling bij lage snelheid. De volgende nieuwe zet gebruikt regel 9.

De tekening in `src/ui/pitch.js` draait de panelen over de bal met een hoek van afgelegde afstand gedeeld door de straal. De as staat dwars op de bewegingsrichting. Licht en schaduw blijven vast. Een kaats tussen twee beelden wordt voor de tekening benaderd door de rechte lijn tussen die twee posities. Herhalingen en proefschoten berekenen het patroon per beeld vooraf, zodat terugspoelen werkt. Bij verminderde beweging blijft het patroon stilstaan. De oriëntatie beïnvloedt de balbaan en de opgeslagen wedstrijd niet.

### Aftrap en keuzes van de trainer

Bij een bezette aftrap zoekt de lokale generator van de aftrap maximaal zestien keer een vrije positie op de middenlijn met de hele bal in de middencirkel. Lukt dat niet, dan zoekt het spel vanaf de oorspronkelijke plek in beide richtingen verder langs de lijn. De speelzijde heeft geen invloed op de plaatsing. Een vrije beginpositie blijft behouden.

De trainer onderzoekt bij een kans de gevoeligheid voor een iets ander raakpunt en de twee aangrenzende richtstappen van de speler. Bij een mogelijke tegengoal bekijkt de trainer of die kans bij naburige richtingen blijft bestaan en vergelijkt zo nodig een tweede schietlijn. Ook zachte passes die de bal meer dan één straal verplaatsen worden op balverlies getoetst. Deze proeven gebeuren op kopieën van het waargenomen veld. Het gekozen schot doorloopt dezelfde uitvoering als een handmatige zet.

### Controle van het spelverloop

In de veldproeven van `tests/rolling.test.mjs` rolt een vrije bal met beginsnelheid 290 ongeveer 334 veldeenheden door, tegen 229 in 32.25. Bij een rechte bandkaats met inkomende snelheid 600 is de terugweg 342 tegen 234. De hoekproef in `tests/corners.test.mjs` telt binnen de oorspronkelijke hoekzone 301 van de 1.320 geraakte ballen, tegenover 352 met alleen de ronding en 791 met haakse hoeken. De proef uit `tests/ai-play.test.mjs` met Ajax tegen AZ geeft bij 36 verschillende wedstrijdseeds 14 unieke openingszetten met drie aftrappers. Vóór de aanpassing van de geblokkeerde aftrap waren dat er drie met één speler.

Bij een vergelijking op de fysica van 2.33 wisselden de vorige en nieuwe AI van ploeg per wedstrijdpaar. In 192 korte duels met seeds 72832–72927 won de nieuwe AI 67 keer, speelde 52 keer gelijk en verloor 73 keer. De proef geeft geen duidelijk bewijs van een hogere speelsterkte. In 120 aparte duels van twee minuten met seeds 138432–138491 speelden twee trainers met de nieuwe beslisregels en zoekniveaus 90 en 40. Niveau 90 won 60 duels, speelde 27 keer gelijk en verloor 33 keer. Ook hier wisselden de twee niveaus per paar van ploeg. Deze metingen beschrijven de proeven. Ze bepalen geen kansen in het spel en voorspellen geen uitslagen tegen menselijke spelers.

## Versie 2.33.1

### Opstellingen en spelhervattingen

Bij een nieuw los duel en in een los landentoernooi kiest `core/match.js` met `setupCoaches` uitsluitend voor de computerteams een openingsplan. Bij een carrière behoudt `world/tactics.js` de afspraken met de eigenaar, de menselijke besturing en het geheugen van de trainer. Beide routes passen de plannen samen toe via `applyOpening`. Een geladen wedstrijd houdt zijn bestaande opstelling.

Voor de aftrap kijkt de trainer naar de eigen spelers en de openbare clubsterkte van de tegenpartij. Na de aftrap kunnen de laatst getoonde formatie, herhaalde acties, het spel via de band, de resterende tijd, de totaalscore en het doel van het duel de voorkeur veranderen. Een nieuwe opstelling wordt pas actief bij een geldige spelhervatting. Een ongewijzigde veldbezetting telt bij een rustwissel niet langer als een nieuwe formatie.

`core/formations.js` vergelijkt de huidige bezetting, eerdere plannen van de trainer, de veertien standaardformaties en eigen varianten. De trainer weegt de dekking van het doel, de verdeling over de breedte en de ruimte voor een uitbraak. Bij drie voorbeeldposities op de middenlijn controleert hij of een speler de bal kan bereiken zonder eerst een ploeggenoot te raken. De echte aftrapplek en de plannen van de andere trainer blijven buiten die afweging. De naam en uitleg van een aangepaste formatie gebruiken dezelfde indeling van de linies.

### Wissels

Bij een wissel tijdens een beurt erft de invaller de positie van de schijf. De trainer vergelijkt de winst per combinatie van veldspeler en reserve. Daarbij tellen onder andere fitheid, rol, dekking, schotrichting, bereik en obstakels op de weg naar de bal. Bij een aftrap wordt de rol afgeleid van de positie op de eigen helft. In de rust vergelijkt de trainer volledige vijftallen, inclusief gratis positieruilen. Hij houdt per combinatie van bezette plaatsen en verbruikte wissels de best beoordeelde verdeling bij. De bestaande regels voor uitval, eerdere wissels en resterende wissels blijven gelden. Beide trainers beslissen aan de hand van de laatste openbare vijf.

### Metingen tegenover 2.33

In 300 losse duels met dezelfde teams en aftrappen is de gemiddelde afstand van de vijf uitspelers tot de eigen doellijn gemeten als deel van de hele veldlengte. Voor de drie gelijke intervallen van de clubstijl, van behoudend tot aanvallend, was dat in 2.33 respectievelijk 31,1%, 31,4% en 31,0%. In 2.33.1 was dat 23,6%, 28,1% en 33,1%. De clubs zijn voor elke startwaarde 123, 773 en 72593 in 100 paren gekozen, met clubindexen 71 × i en 57 × i + 15 modulo het aantal deelnemende clubs. De teamseeds zijn 100 × startwaarde + i voor thuis en zeven hoger voor uit, met i van 0 tot 99.

In drie werelden met diezelfde startwaarden is per wereld bij de eerste 100 competitieduels buiten de gebruikersclub c23 een hervatting vergeleken na 85% van de reguliere tijd. Bij een ingestelde 1–0 en aftrap voor de tegenstander stonden gemiddeld 2,95 thuisspelers binnen de eerste 20% van het veld. Bij 0–1 en een eigen aftrap stonden gemiddeld 3,37 thuisspelers op minstens 37% van de veldlengte. Dit zijn afzonderlijke scenario's met ingestelde standen.

Voor de vergelijking van volledige wedstrijden wisselden beide versies per paar van team met dezelfde fysica en dezelfde eerste aftrapper. In 90 paren met seeds 58462–58551 en lengtes 6, 10 en 16 won de nieuwe trainer 74 wedstrijden, speelde 33 keer gelijk en verloor 73 keer. De helft van de paren gebruikte de losse aftrap, de andere helft een vaste traineridentiteit voor beide teams. De vergelijking laat geen overtuigend verschil in speelsterkte zien. De uitkomsten zijn meetgegevens en sturen de AI niet.

`tests/formations.test.mjs` en `tests/substitution.test.mjs` bewaken onder meer de openingskeuze in alle drie de bundels, de rol van de totaalscore, zichtbare en verborgen informatie, invallers met extra bereik en het verrekenen van wissels bij de hervatting. De aftrap en het offline hervatten van een landentoernooi zijn ook opgenomen in `tests/browser.py`.

## Versie 2.33.2

### Zelf opstellen

In losse duels, Pass & play en op het oefenveld staat de editor vóór de aftrap bij de formatiekeuze. Zonder keuze blijft de clubformatie actief. Balans is het uitgangspunt voor vrij tekenen als er nog geen vorm is gekozen. De twee controllers bewaren ieder een eigen kopie voor dit duel. De naam en de coördinaten gaan mee in de wedstrijd. Alleen expliciet bewaarde vormen gaan naar de lokale bibliotheek `ssl.shapes.v1`.

De carrière bewaart eigen ontwerpen en eventuele voorkeursspelers nog steeds in de carrièreback-up. In de opstellingseditor kan de gebruiker een kopie naar de lokale bibliotheek schrijven. Alleen de vijf plekken en de naam gaan mee. Latere wijzigingen in de twee bibliotheken staan los van elkaar. Kopiëren naar een bestaande naam vraagt bevestiging. De AI kent de lokale bibliotheek en de privéontwerpen van de gebruiker niet.

De stippellijnen in de editors tonen de rechte route van een schijf naar een voorbeeldbal op de middenstip. `laneGap` berekent de kleinste vrije ruimte tot een andere eigen schijf tijdens de beweging tot het eerste balcontact. Als een schijf de middenstip bezet, meldt de editor dat de aftrap verschuift. De lijnen doen geen voorspelling van het echte raakpunt, het bereik van de speler of de plek van de bal na een herstart. De meting blijft tijdens een verplaatsing buiten de opgeslagen opstelling.

### Trainer en varianten

De trainer vergelijkt zowel de beste als de tweede vrije route, met het werkelijke bereik van de veldspelers. Hij kan zijn best passende eerdere ontwerp aanpassen aan de huidige veldbezetting. Ook ontwerpt hij aan beide kanten van het veld varianten met een vooruitgeschoven aanspeelpunt, een versprongen tweetal of een aanvallende driehoek. Dezelfde toets op vrije ruimte, dekking en geschiktheid voor de vijf spelers geldt voor al zijn voorstellen. De registratie van gebruikte opstellingen blijft bij de bestaande verwerking van resultaten. Compact, Aanvallend, Licht aanvallend en Pressie hebben meer ruimte tussen de voorste schijven gekregen. Eerder opgeslagen coördinaten blijven behouden.

Bij een vergelijking met 2.33.1 zijn de eerste 100 competitieduels buiten gebruikersclub c23 voor elk van de startwaarden 123, 773 en 72593 gebruikt. Na de normale aftrapopstelling is ook een aparte spelhervatting bij 0–1 na 85% van de reguliere tijd getest. Iedere schijf van de aftrappende ploeg mikte afzonderlijk op de echte bal met volle kracht en de richtstappen van de speler. Een eerste botsing met de bal telde mee. Het gemiddelde aantal van zulke routes ging bij de eerste aftrap van 3,52 naar 3,60 en bij de ingestelde achterstand van 2,21 naar 2,49. Deze vergelijking meet aftrapmogelijkheden. Ze geeft geen uitsluitsel over winstkansen.

## Versie 2.33.3

### Schotkeuze en bedenktijd

Voor de zoekactie schat de trainer de middelpunten van alle schijven en de bal eenmalig op een raster van 3 veldeenheden, 15% van de baldiameter. Beide speelrichtingen zijn gespiegeld rond het midden. Het raster is voor alle niveaus even fijn. De trainer vergelijkt onder meer de aangrenzende richtstappen van de speler en kleine verplaatsingen van het geschatte raakpunt. Als schaal voor de verplaatsing geldt de standaardafwijking van het verschil van twee onafhankelijke afrondingen, de rasterafstand gedeeld door √6. De werkelijke invoer krijgt geen extra afwijking. De gewone spelmotor voert de gekozen richting en kracht uit op de echte posities. Daardoor kan een kleine inschattingsfout bij een lange bal pas vlak voor het doel zichtbaar worden.

Als een berekend schot de lijn maar net haalt, weegt ook de resterende uitrolafstand in de doelrichting mee. Vanaf een baldiameter reserve vervalt dit nadeel. Bij de aftrap houdt de trainer er in de alternatieve schotbanen rekening mee dat een rechtstreeks doelpunt aan beide kanten de aftrap aan de ander geeft. Het niveau beïnvloedt nog steeds hoeveel opties en vervolgzetten de trainer onderzoekt.

De beurtklok gebruikt in de interface en in beide workers dezelfde inschatting van de aanloop naar de bal, de benodigde draaihoek, obstakels, afstand en het zichtbare deel van het doel. De aftrap en het ruimen bij het eigen doel vragen een aparte beoordeling. Speelstijl, wedstrijdbelang, resterende tijd en beurtlimiet blijven meetellen. De bedenktijd is opnieuw te berekenen bij hervatten, onafhankelijk van de snelheid van het apparaat.

### Zijnet en schotstart

Vanaf fysicaregel 10 loopt het zijnet door tot de binnenste raaklijn van de paal. De diepte op het contactmoment bepaalt of de schijf de rechte wand raakt. De ronde paal blijft aan de veldzijde bereikbaar. De trainer onderzoekt ook schoten via de achterwand én het zijnet met het energieverlies bij beide kaatsen. Het veld toont de aansluiting die past bij de regels van de lopende actie of herhaling. De test in `tests/goal-mouth.test.mjs` benadert een opgenomen schot en spiegelt het over beide assen. De exacte invoer van de opname is onbekend.

Na een geaccepteerd schot begint de tijdmeting voor de beweging na de synchrone verwerking van de beurt. Zo telt de verwerkingstijd van het schot en het starten van de opslag niet mee als reeds afgelegde afstand. Bij een lage beeldfrequentie kunnen nog steeds meerdere stappen van 1/120 seconde in één beeld vallen. Massa, botsingsimpuls, rolweerstand en vertraging van de schijven zijn gelijk gebleven.

### Vergelijking met 2.33.2

`node tools/shot-audit.mjs` gebruikt de gebouwde wedstrijdworker. Met `SSL_SITE` kan ook een uitgepakte 2.33.2 worden doorgemeten. Zes situaties met elk 64 kleine variaties (seeds 11101–11164, afwisselende speelrichting) zijn per versie tweemaal doorgerekend. De eerste reeks wisselt het niveau tussen 40, 65 en 92 bij dezelfde spelerseigenschappen van 72. De tweede varieert spelers en clubtrainer samen tussen 48, 72 en 92. Het gaat om 2.304 pogingen per versie. Deze cijfers zijn alleen een diagnose.

| Expert, spelerseigenschappen 72 | 2.33.2 | 2.33.3 |
| --- | ---: | ---: |
| Kort vrij, goals | 64 | 64 |
| Kort met dekking, goals | 63 | 51 |
| Lang vrij, goals | 62 | 64 |
| Lang met dekking, goals | 60 | 43 |
| Diagonaal met dekking, goals | 64 | 46 |
| Vanaf de eigen lijn geruimd | 59 | 52 |
| Vanaf de eigen lijn in eigen doel beland | 0 | 4 |

Een bal telt als geruimd als de bal na afloop meer dan 120 eenheden van de eigen lijn ligt of de ploeg zelf scoort. De gemiddelde bedenktijd voor lange ballen was 2,90 seconden met en zonder dekking. In 2.33.3 was dit 2,18 seconden bij vrij zicht en 3,10 met dekking. Een korte vrije kans vroeg 1,60 seconden en de situatie bij de eigen lijn 4,22 seconden.

Daarnaast speelden Expert en Lerend per versie 64 volledige duels van twee keer twee minuten. Voor elk van de seeds 42560–42591 draaide een apart proces twee duels met verwisselde niveaus, dezelfde teams en dezelfde aftrap. De clubparen c34/c102, c26/c233, c76/c144 en c9/c238 kwamen om beurten aan bod. De eerste aftrapper wisselde na elk viertal. Expert won 33 keer, speelde 5 keer gelijk en verloor 26 keer, tegenover 38, 3 en 23 in 2.33.2. Deze beperkte reeks geeft geen uitsluitsel over de moeilijkheid voor een menselijke speler.

## Versie 2.33.4

### De klok en de benodigde uitslag

`core/clock.js` bepaalt in `objective19` hoeveel doelpunten de ploeg nog nodig heeft. De trainer kijkt naar de huidige score, de bekende uitslag van een eventueel heenduel en de voorwaarden van de competitie. Een minimale marge om kans te houden en een ruimere marge die zekerheid geeft zijn aparte doelen. Een ploeg kan dus ook bij 1–0 blijven aanvallen. Als zelfs een kleine nederlaag volstaat, kan diezelfde ploeg bij een achterstand de schade beperken.

`timePressure` schat hoeveel eigen beurten er nog passen in de resterende tijd. Daarvoor gebruikt de trainer maximaal zes tussenpozen tussen uitgevoerde acties uit de huidige helft en twee beginwaarden van vijf seconden. Een mogelijke verlenging telt pas mee als die is begonnen. De tijd tot de eerstvolgende pauze begrenst de huidige actie. Een voor het signaal gelost schot mag uitrollen.

De afweging tussen haast en nauwkeurigheid hangt af van de situatie, het risico en de trainer. Bij minder tijd vergelijkt de trainer minder richtingen en vervolgzetten. De zoekactie houdt rekening met de rolduur van een schot en de tijd die de andere ploeg nodig heeft om te reageren. De normale beurtlimiet, spelerskwaliteiten en fysica gelden voor beide kanten. Een geplande wissel tijdens een AI-beurt wordt pas uitgevoerd wanneer het schot klaar is en de beurt nog loopt.

### Informatie tijdens een duel

`world/stakes.js` selecteert voor de wedstrijddoelen en de virtuele stand dezelfde gespeelde wedstrijden van eerdere speeldagen. De volgorde waarin een worker wedstrijden van vandaag afhandelt levert geen extra uitslagen op voor de trainers. Ook het losse landentoernooi geeft alleen oudere uitslagen door. Bij het bepalen van mogelijke en zekere plaatsing telt mee dat twee concurrenten die elkaar nog treffen niet allebei kunnen winnen. Een gedeelde positie, zeker als een derde ploeg nog gelijk kan komen, kan de berekende veilige marge voorzichtig laten uitvallen.

In het pauzemenu toont **Wat staat er op het spel?** de berekende voorwaarden per ploeg wanneer die er zijn. **Virtuele stand** verwerkt de huidige score één keer met de gewone tabelregels, inclusief puntenaftrek en onderling resultaat. Gelijke posities krijgen hetzelfde nummer. **Programma** toont de resterende rondes van de eigen poule of competitie. Alleen bij het gespeelde duel staat een tussenstand. Andere wedstrijden hebben geen gedeelde liveklok. De schermen zijn aan de spelweergave gekoppeld en worden opnieuw opgebouwd bij hervatting. Ze veranderen de officiële ranglijst, beurtklok en opgeslagen wedstrijd niet.

### Controle van het wedstrijdtempo

De vergelijking met 2.33.3 omvat per versie 32 duels van twee keer twee minuten in de wedstrijdworker. De seeds 42560–42575 kregen elk een eigen proces met twee duels, waarbij Expert (92) en Lerend (40) van kant wisselden. De paren c34/c102, c26/c233, c76/c144 en c9/c238 kwamen om beurten aan bod. De eerste aftrapper wisselde na elk viertal seeds. Onderstaande tijden zijn gemiddelden bij achterstand, gemeten van het begin van de beurt tot het uitgevoerde schot. De laatste rij is een deelverzameling van de tweede.

| Begin van de beurt | 2.33.3 | 2.33.4 |
| --- | ---: | ---: |
| Eerste helft | 2,02 s (185 schoten) | 2,74 s (173 schoten) |
| Vanaf minuut 70 | 1,23 s (121) | 1,23 s (121) |
| Vanaf minuut 85 | 1,05 s (28) | 0,64 s (30) |

In 2.33.4 eindigde bij twee beurten met achterstand de helft voordat de ploeg kon schieten. Geen schot werd na het verstrijken van de beurt of de periode ingezet. De resultaten zijn een steekproef. Bij een aparte vergelijking van acht vaste veldsituaties met 0–1 achterstand en seed 123 was de gemiddelde bedenktijd 3,72 s in minuut 15, 2,58 s in minuut 70 en 1,24 s in minuut 87.

De regressietests in `tests/stakes-play.test.mjs` en `tests/tempo.test.mjs` controleren onder meer dat verborgen uitslagen geen invloed hebben op het wedstrijdplan of schot. `python3 tests/tempo.py` test de weergave bij een gewijzigde score, het programma, hervatting en een vertraagd antwoord op een wissel in Chromium met mobiele schermmaten. `tests/browser.py` controleert de groepsstand en het programma ook na offline hervatten.

## Versie 2.33.5

### Bedenktijd bij een toereikende uitslag

De trainer berekent eerst de gewone leestijd van de positie. Als de uitslag volstaat, vervalt de vaste toeslag voor een voorsprong. De trainer schat met `opportunityInterval` hoeveel tijd twee opeenvolgende beurten kosten. Naarmate er minder van die paren in de wedstrijd passen, kan het zinvoller zijn om meer van de resterende eigen beurt te benutten. Tijdens een verlenging telt de tijd tot minuut 120.

`core/ai.js` schat met `counterRisk` hoe gevaarlijk een volgende zet van de tegenpartij kan zijn als de bal blijft liggen. Afstand, aanloophoek, obstakels en de open ruimte in het eigen doel tellen mee. De trainer gebruikt dezelfde geschatte posities als bij het zoeken van een schot. Zijn geduld en voorkeur voor zekerheid bepalen hoeveel extra tijd hij daarvoor uittrekt. Bij de aftrap vervalt deze beoordeling. De regel dat de ploeg het einde van een periode binnen de eigen beurt mag afwachten, blijft gelden.

De nieuwe berekening gebruikt geen loting. Een herladen beurt houdt hetzelfde geplande tijdstip. De zoekactie houdt haar gebruikelijke budget zodra de volledige leestijd beschikbaar is. De richtstappen, schotkeuze en uitvoering hebben geen nieuwe beperkingen gekregen.

### Schijfmassa

Alle schijven krijgen in beide spelersmodules 1,05 maal hun eerdere massa. De onderlinge massaverhoudingen blijven gelijk. De bal behoudt massa 0,68. Een stilstaande schijf schuift bij balcontact minder ver door. In de andere richting kan een bewegende schijf iets meer snelheid op de bal overbrengen. De beginsnelheid van de schijf, botsingsregels en vrije uitrol blijven gelijk.

De massa zit in het opgeslagen bord en in iedere opname. Bestaande schoten en herhalingen gebruiken die vastgelegde waarden. Bij een nieuwe opstelling of wissel krijgen alle tien schijven samen hun actuele massa. De oude filmproeven in `tests/engine.test.mjs` reconstrueren expliciet de oorspronkelijke massa’s. De controlesommen voor deze films blijven behouden. De referenties voor nieuw geplande acties en de proef rond de minimale scoringskracht gebruiken de nieuwe massa.

### Vergelijking met 2.33.4

Per versie speelden Expert en Lerend 64 duels van twee keer twee minuten met verwisselde rollen per seed. De teams, aftrappers en seeds 42560–42591 volgen de proef uit 2.33.3. Daarnaast is de nieuwe klok los getest op alle 2.469 oorspronkelijke beurtstarts uit 2.33.4. De tabel gebruikt alleen schoten bij een voorsprong na rust met meer tijd over dan de eigen beurtlimiet.

| Moment | Aantal gelijke uitgangsposities | Bedenktijd 2.33.4 | Bedenktijd 2.33.5 |
| --- | ---: | ---: | ---: |
| Vanaf 45 tot 70 minuten | 260 | 5,99 s | 4,66 s |
| Vanaf 70 minuten | 202 | 6,60 s | 6,10 s |
| Daarvan vanaf 80 minuten | 85 | 6,64 s | 6,93 s |

In 319 overlappende reeksen van drie eigen beurten op die borden lagen de drie tijden eerst 52 keer en daarna 40 keer binnen een halve seconde van elkaar. Drie wachttijden van minstens zeven seconden kwamen eerst 19 keer en daarna nul keer voor. De beschikbare fractie van de normale leestijd voor het zoeken bleef bij alle 2.469 beurtstarts gelijk.

Met `node tools/shot-audit.mjs` scoorde Expert met spelerswaarden 72 op de lange gedekte lijn 42 van 64 keer en op de gedekte diagonaal 47 van 64 keer. Dat was 43 en 46. Op de eigen lijn lukte ruimen 53 in plaats van 52 keer. In beide reeksen gingen vier ballen in eigen doel. De metingen beschrijven deze situaties en sturen geen uitkomsten.

## Versie 2.33.6

### Eigen openingsplannen

Bij de aftrap vergelijkt `adapt21` ook plannen waarin de trainer rond één centrale verdediger per speler een eigen diepte en zijwaartse positie verkent. Zo kan een ploeg bijvoorbeeld aan één kant drie aanspeelpunten hebben. De gewenste breedte en diepte volgen uit het wedstrijdplan. De trainer verdeelt de rollen met de kwaliteiten van de spelers die daadwerkelijk op het veld staan. De identiteit van de trainer bepaalt welke varianten hij onderzoekt. Bij losse duels zonder trainer gebruikt hij hiervoor de bestaande identiteit van de ploeg.

Dezelfde beoordeling geldt voor eigen ontwerpen, bewaarde opstellingen en standaardvormen. Bij de opening tellen ook de bruikbare aanlooplijnen na de beste twee mee, met een kleiner gewicht. De trainer schat het bereik op drie plekken op de middenlijn. Hij krijgt geen inzage in de toekomstige balpositie of de nog te plaatsen opstelling van de tegenpartij. De grenzen en minimale afstand uit `clampPoint` en `legal` gelden ook in de editor. De trainer mag een vertrouwd plan hergebruiken.

Voor de vergelijking met 2.33.5 zijn per basiswaarde (123, 773 en 72593) honderd losse duels en de eerste honderd competitieduels zonder de gebruikersclub in een nieuwe carrière bij Roda JC bekeken. In 242 van 300 losse AI-openingen en 501 van 600 carrièreopstellingen won een nieuw vrij ontwerp. De herkomst is in een aparte kopie gemeten en alle gekozen posities en namen kwamen overeen met de gewone spelmotor.

Twee opstellingen tellen als vergelijkbaar als elke schijf binnen één schijfstraal van een bijbehorende positie staat, ook bij spiegeling of een andere volgorde. Van de 44.850 paren in de losse duels waren er eerst 835 en nu 159 vergelijkbaar. Bij de 300 aftrappende carrièreploegen steeg het gemiddelde aantal schijven dat rechtstreeks als eerste de bal kon raken van 3,60 naar 4,09. Deze aantallen zijn waarnemingen uit de proef.

### Hoekspel en bedenktijd

Bij de aanvallende zijrand sloeg de extra controle op een geopend schot eerder elke balverplaatsing groter dan één balstraal over. Nu kan ook een teruggelegde bal die controle krijgen. De AI weegt de mogelijke tegenzet mee. Er moet voldoende tijd over zijn voor het vervolg. De limiet op het aantal onderzochte vervolgen blijft gelijk. Met dezelfde voorbereidingstijd veranderde de keuze in 24 van 200 proeven met vijf benaderde hoekposities uit Emmen–Tubize en 40 varianten per positie (seeds 1555–1594).

`readingTime` vergelijkt de twee beste aanlopen op het waargenomen bord voordat het de moeilijkheid begrenst. Bij een afgeschermd doel vragen twee gelijkwaardige opties meer afweging dan één duidelijke route. De aftrap, beurtlimiet, tactische tijdsdruk en fysica blijven ongewijzigd.

Beide klokken zijn getest op dezelfde 1.982 beurtstarts uit 48 duels van twee keer twee minuten (seeds 35206–35253). Buiten aftrappen en beurten met minder dan een hele beurt over bleven er 1.465 posities over. De gemiddelde bedenktijd bedroeg in beide versies afgerond 3,97 seconden. In 797 overlappende reeksen van drie eigen schoten binnen dezelfde helft lagen de drie tijden eerst 253 keer en daarna 179 keer binnen een halve seconde van elkaar.

### Stadiongeluid

Van de 117 clubopnamen krijgen de 97 zachtere gezangen 4 dB extra. De 20 opnamen boven −20 LUFS krijgen 2 dB extra. De indeling volgt uit een eenmalige EBU R128-meting van de mp3-bestanden. Bij vervanging van opnamen moet de lijst `louderSongs` opnieuw worden gecontroleerd. De opkomst, bezettingsgraad en publieksinstelling blijven het uiteindelijke volume bepalen. Zonder bezoekersgegevens blijft de bestaande factor 0,8 gelden. Alleen de goaltune van Roda JC krijgt 2 dB extra via `goalGain`.

## Versie 2.33.7

### Wedstrijdvoorbereiding

`world/opposition.js` kiest voor het analysecentrum en voor beide trainers dezelfde laatste zes gemeten duels per ploeg. Alleen eerdere speeldagen of eerdere toernooirondes tellen mee. Zo kan de volgorde waarin de simulatie gelijktijdige duels afwerkt geen kennisvoordeel geven. Een reglementaire uitslag, een teruggetrokken ploeg of een uitslag zonder bruikbare metingen levert geen informatie voor het profiel. Bij minder dan zes duels vult de module waar mogelijk aan uit de verslagen en verkorte uitslagen van het voorgaande seizoen. Losse partijen hebben geen gekoppelde historie.

`core/match-stats.js` legt bij de eerste actie of het verstrijken van de eerste beurt de werkelijke startposities vast. Per ploeg worden de vijf punten in de eigen aanvalsrichting op zes veldeenheden afgerond en gesorteerd. De gegevens staan in `summary23[4]` of bij het losse landentoernooi in `openingGrid`. Ook oudere wedstrijden zonder deze posities kunnen schotcijfers leveren. Het spel vult ontbrekende posities niet in. Bij import van een lopende wedstrijd met een analyse bouwt `world/storage.js` de analyse opnieuw op uit de beschikbare wedstrijdverslagen.

Via `ui/opposition.js` kan de speler beide ploegen bekijken, een andere tegenstander kiezen en de onderliggende wedstrijden en aftrappen raadplegen. De cijfers per honderd zetten gebruiken het totaal aantal eigen zetten, of voor schoten op doel tegen het aantal zetten van de tegenpartij. De voorbeschouwing toont geen nieuwe basisvijf. Voor het oefenen van een formatie gebruikt `world/tactics.js` eigen spelers en een eerder waargenomen legale opstelling of een standaardvorm. De trainersvoorbeschouwing bij clubeigendom gebruikt reputatie en dezelfde historische metingen.

### Tactische afwegingen

`matchFor` en `cupMatch16` verzamelen de gegevens voordat de trainers hun aftrap kiezen. Ook de rondeworker krijgt die samenvattingen mee. `core/strategy.js` weegt het gebruik van de lange band en de verhouding tussen schoten op doel voor en tegen per zet. De invloed hangt af van de trainer en het aantal bruikbare wedstrijden. Na tien waargenomen acties van de tegenstander of twintig beurten valt deze historische bijdrage weg. Voor de openingsformatie vergelijkt `core/formations.js` per eerdere opstelling de vrije aanlooplijnen, dekking en verdeling over de breedte. Na de aftrap kijkt de trainer naar de zichtbare bezetting. De trainer kan bij zijn eigen plan blijven. De schotuitvoering, fysica en spelregels zijn ongewijzigd.

### Controle van het effect

De proef gebruikte drie eigen competities van acht clubs met Roda JC als gebruikersclub, seeds 123, 773 en 72593, veertien speeldagen en twee keer dertig seconden per duel. Van de 168 gesimuleerde wedstrijden hadden er 55 een volledige en 113 een verkorte verwerking. Op iedere speeldag is dezelfde beginsituatie ook doorgerekend met alleen de eerdere meetcijfers weggelaten. De aftrapper, spelers, wedstrijdcontext en belangen bleven gelijk.

Bij 12 van de 39 AI-openingen tegen de gebruikersclub met beschikbare historie en 92 van de 234 tegen andere AI-clubs verschilden de posities. In 38 van die 104 gevallen bleef het verschil groter dan één schijfstraal na vergelijking met de gespiegelde vorm en andere volgorden. Alle 42 opstellingen van de gebruikersclub bleven gelijk. Zonder eerdere metingen veranderde geen enkele opening. Op dag 25 van seed 123 leverden lokale verwerking en de rondeworker dezelfde wedstrijdverslagen en teams op.

Een aparte vergelijking met eerdere verslagen uit 2.33.6 van twee keer twee minuten zonder opgeslagen posities gaf bij 121 van 273 AI-openingen een verschil. De proeven meten of eerdere wedstrijden meewegen. Ze zeggen niets over de winstkans of de beste tactiek. `tests/opposition.test.mjs` controleert onder meer de bronselectie, invloed van gespeelde aftrappen en het verdwijnen van de invloed van oude cijfers tijdens het spel.

## Versie 2.34

### Trainersloopbaan

De spelwereld en de interface gebruiken dezelfde vier aanvullingen. De bestaande wedstrijdworker en de schijfjesfysica zijn ongewijzigd.

- `world/coach-record.js` vult de waarnemingen in `track32` en de perioden in `hall32` aan. Een afzonderlijke, reproduceerbare trekking levert bij nieuwe trainers eerst de achtergrond en dan de naam. Herstel van oude gegevens vereist een herleidbare bron. Ranglijst en context worden per wereld in een `WeakMap` bewaard en na een nieuwe waarneming opnieuw berekend. De ranglijst is geen invoer voor aanstellingen.
- `world/coach-talk.js` houdt de dialoog bij in `applications`. `jobOffer` verwijst voor de kalender naar het eerst aflopende concrete voorstel of de getekende toekomstige aanstelling. `private21.contract` is de actuele arbeidsovereenkomst, `private21.next` de getekende volgende. Alleen ondertekenen verandert die laatste. Voor de eerste onderhandeling vervangt `first34` het standaardcontract en staat de kalender stil. Een rechtstreekse vrije start via `createWorld(null, seed)` gebruikt een clubcode als navigatiesleutel. `unemployed20.boss` is dan de persoon en de club heeft een eigen trainer.
- `world/jobs.js` beoordeelt belangstelling en vertrek, deelt de vergelijking van kandidaten met beide varianten van `coach-market` en regelt de overdracht. Een interim krijgt een eigen identiteit, aanstellingsdatum en loon. Bij de jaarlijkse afsluiting worden de leidinggevenden van het seizoen vóór de wissel vastgelegd. Een reeds vrijgegeven trainer raakt bij faillissement van een toekomstige werkgever beschikbaar.
- `world/coach-finance.js` gebruikt de kas, loon- en schuldboekingen van `deals.js`. Het betaalde deel bij aanstelling corrigeert voor de verstreken periode. `settlement34` staat op de schuld zelf. `finishSeason` beoordeelt de vastgelegde premieclaims na de licentie- en ticketbesluiten. `owner21.portfolio` en `owner21.book` blijven de bron voor belangen en resultaat. De liquiditeit van externe aandeelhouders wordt los van de clubkas bijgehouden.
- `world/loans.js` legt bij nieuwe betaalde huur tussen twee competitieclubs zonder koopverplichting het beding `pact27.firstChance49` vast. Bij een verzoek van de eigenaar berekent `settlement42` de teruggave ook voor een gezamenlijk akkoord. Tot de eerste officiële inzetbaarheid krijgt de huurder de hele huursom terug. Dezelfde registratie van beschikbare minuten als bij de speelafspraak trekt een eerder verblijf af. De opzegvergoeding staat hier los van. Contracten zonder het beding houden hun bestaande regels. Zie [de afrekening met Mainz](meting-3.0/duur327/reactie/waarborg334.md).
- `world/player-dialogue.js` bewaart het actuele persoonlijke onderhandelingsresultaat en de argumenten. De bestaande transfer-, huur- en verlengingspaden in `market.js` en `deals.js` beslissen over registratie en geld. De persoonlijke toezeggingen bij `mood17.promise20` worden bij vertrek afgesloten. Reeds getekende clubverplichtingen blijven staan.

De overeenkomstige modules onder `src/ui` tonen de gegevens binnen de bestaande carrièreweergave. `world/storage.js` controleert de extra velden. De algemene tests staan in de README. Voer voor de trainersroutes aanvullend de volgende opdrachten uit, steeds met de actuele uitgepakte build.

```bash
python3 tests/coach_talk.py
python3 tests/coach_talk.py --a36
python3 tests/coach-record.py
python3 tests/coach_finance.py
python3 tests/player_dialogue.py
python3 tests/coach_upgrade.py pad/naar/Soccer-Stars-Leagues-2.33.7-Pages.zip
node tools/coach-starts.mjs
node tools/coach-audit.mjs 23415 - 2 apply
python3 tests/coach_history.py dist/coach-audit-23415.v8
node tools/coach-audit.mjs 23412 c238 2 free
node tools/coach-investment.mjs dist/coach-audit-23412.v8
```

De audit gebruikt de gebouwde wereldworker met zes minuten per helft. De modus `apply` begint zonder club en reageert op echte vacatures. `free` wijst de eerste aanstelling af en wacht. Een andere modus ondertekent het eerste voorstel. De controle bewaart na iedere seizoensovergang een momentopname voor de prijsproef. Die proef vergelijkt onafhankelijke hypothetische aan- en verkoopprijzen zonder dividend of doorwerking van eigendom.

## Versie 2.35

De optionele clubvelden `support35.medical` en `support35.academy` bevatten de huidige keuze, de vorige keuze, het seizoen en de dag van de laatste wissel. Zonder keuze geldt regulier. `world/facilities.js` deelt de offerte, vergunning en mutatie tussen manager, eigenaar en AI. De AI beoordeelt de twee afdelingen op bouwdag 20 vóór een eventueel project. `weighted` gebruikt de bestaande loonkalender voor de exploitatie en de invloed op de volgende lichting. De begroting volgt net als voorheen het niveau inclusief al ingeplande bouw.

`world/training.js` scheidt de rustcomponent van de zorg. De wedstrijd ontvangt ook een herstelcoëfficiënt voor contactletsel. Beide varianten van `core/players` gebruiken die binnen dezelfde bestaande trekking. De vaste blessuregegevens blijven staan. `talent29.staff` in `world/career.js` berekent één opleidingskwaliteit. De exploitatie loopt via `settlement` in `world/finance.js`. Bij tussentijdse sluiting rekent `withdraw22` uitsluitend de verrichte periode af.

## Informatieve clubstatus in 2.36

De browser en de carrièreworker gebruiken dezelfde startcomponenten uit `data/pedigree.js` en dezelfde rekenregels uit `world/prestige.js`. De wedstrijdworker krijgt geen extra module. `createWorld` legt de beginmeting vast in `w.prestige36.initial`. Bij de afsluiting bewaart `newSeason` vier componenten per club in `history[].prestige36` vóór mutaties in divisie, contract of selectie. De zichtbare actuele rang volgt uit het laatste resultaat en de huidige vijf sterkste spelers. De historische rang volgt uit dezelfde berekening op de toenmalige waarden. Er wordt geen dagrang opgeslagen.

Bij het openen van een oudere carrière reconstrueert `start` eenmalig uit `history[].clubs`, `reports`, `scores` en `winners`. Een gewijzigde archiefstructuur maakt het oude gecomprimeerde archief ongeldig voor hergebruik. De import valideert de componenten. Spelbeslissingen blijven de bestaande clubvelden gebruiken. Er is geen koppeling van de weergave naar `prestige`, `rep20` of `globe20.rivals`.

Alleen de browser laadt `data/identity.js` met plaats, regio, kleuraccent, stadion, achtergrond en sportieve historie per club-ID. De tweezijdige wedstrijdgegevens staan los van de gerichte selectie `primary`. Het dossier opent de drie hoofdtabs en biedt de al bestaande pagina’s onder **Meer clubgegevens**. `ui/rivalry.js` combineert de vaste duels met aantoonbare sportieve concurrentie. `ui/match-effects.js` bewaart de context van een duel in een WeakMap. De publieksmix krijgt alleen een lokale kopie van de al berekende stadiongegevens.

Zie [de gebruikte gegevens en berekening](clubwereld.md) en [de proeven](archief/verslag-2.36.md).

## Accommodatie, bouw en clubkas vanaf 2.37

- `world/facilities.js` bewaart de oude niveaus in `facilities` en `academy` als stappen boven de basis. Bij de start krijgt iedere club één `site37` met plaatsen, onderhoudsbeleid en zes technische dossiers. `effective` en `edge` geven de werkelijke bijdrage aan training, zorg, jeugd, informatie en publieksvraag. De afzonderlijke ranglijst voor clubprestige blijft buiten deze berekeningen.
- `world/career.js` verwerkt alleen clubs uit `buildQueue` voor de dagelijkse oplevering. Per club blijven maximaal twee opdrachten in `construction` en `parallel37` bewaard. De absolute UTC-dag blijft leidend bij een nieuwe kalender. Een opdracht die in de overgeslagen winter of zomer afloopt, is beschikbaar bij de opening van het volgende seizoen. De oorspronkelijke opleverdatum blijft in de historie staan.
- Op dagen 20 en 91 vergelijkt `considerBuilding` betaalbare alternatieven. Alleen bij de tweede beoordeling gebruikt de directie de actuele competitiestand. De plaats van clubs in de eindrangschikking is dan nog onbekend. `world/market.js` verwerkt slijtage na de jaarrekening. De technische controle gebeurt eenmaal per seizoen per club. Defecten gebruiken een eigen trekking per club, seizoen en voorziening.
- `world/finance.js` beheert kaarten, commerciële marges en de jaarafrekening. Bij de opdracht gaat de bouwsom eenmaal uit kas. Het depot blijft tot oplevering een actief. Annulering boekt alleen het resterende terugbetaalbare bedrag. `site37.accrual` legt verschillen voor verstreken tijd vast bij beleidswijziging, oplevering of afstoting. De begroting toont toekomstige gebruikskosten apart. `world/investment.js` raamt het resultaat zonder een wedstrijd of verkoop over te doen.
- `ui/ground.js` gebruikt dezelfde offertes als de AI. De bediening onderscheidt eigenaar en trainer. `world/deals.js` verwerkt het gesprek en toetst een voorstel opnieuw bij uitstel. `world/storage.js` controleert onder meer staat, datums, capaciteit en dubbele projecten. `migrate` vult oudere clubs eenmaal aan en respecteert betaalde projecten.
- `world/finance.js` houdt in `site37.markets` maximaal veertien competitieduels bij. Een observatie bevat seizoen, vraag bij basiscomfort, aantrekkingskracht in duizendsten en rivaliteit. De prognose gebruikt de huidige markt en hooguit twee voorgaande seizoenen. `turnout37` en `margin37` zijn zuivere berekeningen voor opkomst en marge. `gameSales9` verwerkt de echte kas en historie. `stadiumForecast` vergelijkt de bestaande situatie met het project bij dezelfde prijzen, betrekt de komende reserveringen en raamt gemiste inkomsten tijdens de bouw. De commerciële sponsoropslag geldt bij verlenging. De eerdere visuele prestigeranglijst doet nergens mee.
- `world/facilities.js` rekent in beide bouwvolgordes dezelfde inrichting per stoel. Jaarlasten gaan vanaf oplevering mee in de seizoensraming. Voor vaste lonen en leningen gebruikt `settlement` met `annual=true` de volledige kosten op jaarbasis. `world/investment.js` voegt uitsluitend presentatiegegevens toe. Het bestuur in `world/deals.js` hercontroleert een tegenvoorstel bij acceptatie.
- De gerichte vergelijkingen draaien via `node tools/ground-returns.mjs` voor projecten en noodverkopen en `node tools/ground-benefits.mjs 23718` voor de sportieve voorzieningen. `SSL_SITE` kan naar een afzonderlijk uitgepakte vorige versie verwijzen. Voor dezelfde versie met een andere cache gebruik je `python3 tests/facilities_upgrade.py <eerdere-ZIP-2.37> --from-version 2.37`.
- Controleer na bouwen met `node --test tests/facilities.test.mjs tests/ground-*.test.mjs`, `python3 tests/facilities.py <pad-naar-Pages-ZIP-2.36>` en `node tools/ground-audit.mjs 23721`. De laatste proef is een isolatietest. Gebruik `node tools/simulate.mjs --seed 23701 --seasons 1 --half 6 --audit` in een nieuwe uitvoermap voor een hele voetbalwereld. De [meetopzet](archief/verslag-2.37.md) beschrijft de verschillen.

## Comfort en supporters vanaf 2.37.1

- In `world/facilities.js` delen `price`, `capital` en `fitOut` de kostengrondslag. Modernisering hergebruikt de constructie. Nieuwe vakken krijgen inrichting op het aanwezige niveau. De onderhoudstoeslag volgt de nieuwe bouwsom. Bestaande contracten en opgeslagen bedragen blijven staan. Bij een noodverkoop begrenst de actuele vervangingswaarde de opbrengst.
- `comfortReview` leest de lopende kaartverkoop en zo nodig de laatste twee regels uit `crowds9`. Er is geen extra opgeslagen score. De vaste capaciteit, gemiddelde opkomst, verdiende kaartinkomsten per bezoek en effectieve kwaliteit bepalen samen het signaal. `world/deals.js` verwerkt het eenmaal per gespeeld thuisduel met publiek in `match20`. Een offerte, belegde vergadering of gestarte bouw verandert de tevredenheid niet.
- Het stadionoverzicht, het trainersargument en de autonome afweging in `considerBuilding` gebruiken hetzelfde signaal. Alleen onvrede geeft een extra reden om comfort te verbeteren. De inkomensraming prijst toekomstige veranderingen van tevredenheid niet alvast in.
- Test specifiek met `node --test tests/comfort.test.mjs`. Voor een uitsplitsing per club schrijft `node tools/ground-returns.mjs --clubs` één JSON-lijst per startwereld. Zie de [meetopzet](archief/verslag-2.37.1.md).

## Laatste stadionuitbreiding vanaf 2.37.2

- `world/facilities.js` berekent in `expansions(t)` de beschikbare opties voor de directie en het stadionvenster. `buildingProposal` gebruikt diezelfde aantallen voor bouwsom, onderhoud, duur, afsluitingen en de staat bij oplevering. Bij een ingekorte tribune loopt de toeslag geleidelijk op tussen een normaal vak en een volledige tribune. Als alleen een vak past, boekt `buildFacility` dat type ook voor een verzoek om een tribune.
- `maxSeats` is de gedeelde bovengrens voor de offerte en de controle op opgeslagen projecten in `world/storage.js`. De afspraken in een bestaande bouwopdracht blijven staan. Op de grens verdwijnen de uitbreidingen uit het menu. Comfort en renovatie houden hun eigen voorwaarden.
- De gerichte schermtest draait met `python3 tests/stadium_limit.py`. De [controle van 2.37.2](archief/verslag-2.37.2.md) beschrijft de scenario’s.

## Beslissingen van de clubtrainer vanaf 2.38

- `core/ai.js` berekent per beurt het niveau van de zoekactie. `clubReading` gebruikt voor 45% het bestaande trainersprofiel uit `gamePlan`. Binnen dat deel wegen tactisch inzicht voor 42%, aanpassingsvermogen voor 18% en aanval of verdediging voor 40%. De druk in het wedstrijdplan bepaalt welke van die laatste twee vaardigheden op dat moment relevant is.
- De overige 55% komt uit het gemiddelde van de inzetbare spelers op het veld. Per speler tellen de actuele precisie inclusief fitheid voor 80% en de bestaande individuele waarde `insight` voor 20%. De berekening volgt `m.on` na een eventuele wissel en negeert bankzitters, uitvallers en spelers zonder energie. Er is geen nieuw veld in de opgeslagen carrière.
- De zoekactie gebruikt één schatting van alle middelpunten voor de eigen zet en de denkbeeldige antwoorden. In 2.38 en 2.39 liggen rond het veldmidden drie vaste rasters met afstanden van 1,5, 3 en 6 veldeenheden. De schatting verschuift geleidelijk tussen de twee aangrenzende rasters. Bij niveau 65 geldt de oude afstand 3. De ingeschatte posities respecteren de rechte wanden en laten de doelmond vrij. De klok blijft bij het oorspronkelijke raster. De tijdelijke kopieën gebruiken geen toekomstige terugzetlocatie.
- Het beschikbare onderzoek groeit met het spelniveau en de bedenktijd. Dit geldt ook voor het doorzoeken van toegestane raakpunten, de extra snijhoeken, het doseren van de inzet en het vergelijken van antwoorden. Bij voorspelde doelpunten kunnen twee extra proeven het aanlopen van de schietende schijf variëren. Zo kan een combinatie met een kwetsbaar eerste contact afvallen. Alle variaties blijven binnen de zoekactie.
- `ui/live.js`, de wedstrijdworker en de rondeworker gebruiken dezelfde standaardkeuze. Alleen bij een expliciet gekozen **Lerend**, **Ervaren** of **Expert** vervangt 40, 65 of 92 het berekende zoekniveau. Het tactische profiel, de speeltijd en de eigenschappen van de schijf blijven van toepassing. De bestaande regel voor de aftrap blijft gelden. `core/match.js` voert de gekozen zet voor mens en computer op dezelfde manier uit.
- De [controle van 2.38](archief/verslag-2.38.md) beschrijft de vaste invoer, de loopbaanproeven en de beperkingen van de metingen.

## Aanloop en fijn richten vanaf 2.39

- Bij de laatste vergelijking van zetten zonder verwacht doelpunt in `core/ai.js` houdt een snelle analyse de twee bestaande zijdelingse afwijkingen van de bal. Bij `read > .5` is er ook tijd om de aanloop te onderzoeken. De computer simuleert de bal aan beide kanten op een halve straal van de bestaande onzekerheid en de schutter aan beide kanten op anderhalve straal. Een afwijking van de schutter kan ook het eerste contact met een andere schijf veranderen. Het gemiddelde verlies en het risico op een eigen doelpunt blijven genormaliseerd voor het aantal proeven.
- De computer probeert bij elke variant waarin de tegenstander nog kan reageren een uitvoerbare directe tegenzet. Bij de uitgebreide analyse gaat het aandeel gevaarlijke varianten mee in de beoordeling van het antwoord op de hoofdzet. De hoofdzet houdt minstens de helft van het gewicht. Een al gevonden doelpunt krijgt geen tweede straf. Als de hoofdzet uitrolt tot de rust maar een kortere kaats nog een schot toelaat, telt alleen het gevaar van die kaats mee. De reguliere beoordeling van schoten via de band blijft intact.
- De tijd en diepgang volgen dezelfde actuele spelers en trainer als in 2.38. De extra berekening draait op werkkopieën. Ze leest geen toekomstige invoer of verborgen toeval uit de partij. De gekozen hoek en kracht gaan ongewijzigd naar de gedeelde schotfunctie.
- In `ui/shot-input.js` begint fijn richten als de pijl al zichtbaar is en een tweede aanraking op de geselecteerde schijf start. De dwarsafstand tot het startpunt in veldcoördinaten gedeeld door 1.000 geeft de extra hoek in radialen. De oorspronkelijke hoek blijft de referentie, zodat terugschuiven de correctie opheft. De kracht is tijdens dit gebaar vast. Loslaten van de tweede vinger houdt de correctie vast. Buiten de schijf blijft de bestaande bediening voor draaien en doseren werken. Starten aan de rand met twee vingers blijft beschikbaar.
- De [controle van 2.39](archief/verslag-2.39.md) beschrijft de proef met dezelfde spelsituaties, de invoerproef en de carrièremetingen.

## Schoten en tegenzetten vanaf 2.40

- De verdeling tussen trainer en inzetbare spelers blijft gelijk. De richtstappen, het krachtbereik, de beurtklok, de vrije invoer van de speler en de botsingen gebruiken dezelfde regels als in 2.39. Bij expliciete oefenniveaus vervangt alleen het gekozen niveau de actuele lezing.
- `planningGrid` geeft de tolerantie als celbreedte. Bij 45, 65, 82 en 99 zijn die breedtes respectievelijk 6, 3, 1 en ⅓ veldeenheid. Aan de grove kant gebruikt `landmark` de tussenstap pas als de afstand tot het dichtstbijzijnde punt van het zesraster de halve tolerantie overschrijdt. Daarboven wordt een cel in drieën gedeeld. De grenzen van het grovere raster vallen daardoor op grenzen van het fijnere raster. De combinatie van twee schattingen kon voorheen onbedoeld extra informatie geven op een lager niveau. Een fijner niveau verkleint de gemiddelde meetfout, maar een afzonderlijke schatting kan minder goed uitvallen. De klok blijft op raster 3.
- Het aantal basisopties in `chooseShot` kan ook boven niveau 82 toenemen. Het tijdsbudget verandert niet. Met voldoende gelegenheid tot analyse probeert `explore` bij een antwoord vanuit het verdedigende derde ook ongebruikte snijhoeken. `counterThreat` controleert een mogelijke tegengoal op naburige richtstappen en bij een kleine afwijking van bal en schutter. Het spel voert alleen de gekozen zet uit. De analyse kent de werkelijke volgende zet van de ander niet.
- Na het opheffen van de tweede aanraking bij fijn richten gebruikt `ui/shot-input.js` uitsluitend de beweging van de eerste vinger. Binnen drie veldeenheden blijft de gekozen hoek behouden. Tussen drie en zes gaat de besturing geleidelijk over in gewoon richten. De gewone sleepbeweging, de beweging vanaf de rand, de krachtregeling en annuleren blijven apart. De uitleg in het hoofdmenu en in het duel komt uit dezelfde tekst.
- De [controle van 2.40](archief/verslag-2.40.md) scheidt de losse invoerproeven van volledige wedstrijden met twee clubtrainers en van de doorlopende carrières.

## Trainersmarkt tijdens het seizoen vanaf 2.40

- Een nieuw regulier spel roept `init20(w,true)` aan in `world/deals.js`. De eenmalige startgroep gebruikt bestaande personen, kwaliteiten en herkomstregels. Het openen van een save maakt geen nieuwe kandidaten.
- `world/jobs.js` beoordeelt de dag na een competitieduel het huidige dienstverband. Het bestuur kent de stand, resultaten van de eigen periode, het wedstrijdverslag over de toen beschikbare spelers, ziekenboeg, draagvlak en contractkosten. Het beoordeelt de clubs vóór het uitvoeren van de besluiten. Bij een later aangetreden trainer begrenst `currentSpell` ook de sportieve jaarbeoordeling tot zijn eigen periode.
- Bij ontslag regelt `world/coach-talk.js` het particuliere contract van de speler. AI-clubs gebruiken dezelfde loon- en vergoedingsboeken. `jobs.cover` registreert de waarneming. Na afloop bewaart `standDown` de assistent bij de staf. Een terugkeer gebruikt hetzelfde dossier. `shared/history.js` verwerkt de werkelijk geleide wedstrijden en `world/storage.js` controleert dat een assistent niet tegelijk een ander dienstverband of vrije status heeft.
- `shared/history.js` volgt bij een interimvacature ook trainers die nog onder contract staan. Beide varianten van `world/coach-market` herbeoordelen beschikbaarheid, voorwaarden en bereidheid. De overstap boekt loon voor de verstreken periode, de afkoopsom bij beide clubs en nieuw loon vanaf indiensttreding. De eigenaarsroute in `world/deals.js` gebruikt dezelfde functies voor de overstap.
- De wedstrijdcode in `core/` gebruikt nog steeds de actuele spelers en trainer. Een verandering van divisie voert geen bewerking op de gekozen zet, score of AI-precisie uit. Een andere aanstelling of bezetting kan de volgende wedstrijd wel veranderen.

## Jaarovergang, contracten en wedstrijden in 2.41

- In `world/market.js` komt de nieuwe Europese deelnemerslijst na de licentiecontrole tijdelijk in `nextEntries41`. Bij de kalenderopbouw wordt de gewone `entries` actief. `world/deals.js` onderscheidt een lopende huur van een ondertekening voor volgend jaar. Een promotiebelofte wordt aan de definitieve divisie getoetst. De sportieve vertrekwens en de reactie op een gebroken belofte staan bij de speler.
- `world/finance.js` gebruikt `rights41From` om een seizoen dat al loopt onder de getekende voorwaarden af te rekenen. De gewone thuisopbrengsten, de volgende sponsorinschatting en het plaatsingsgeld voor een middenpositie dienen voor de raming. De afrekening gebruikt de werkelijke plaats in de gespeelde divisie. De kas en vervaldata blijven aparte controles. Een tijdelijke set in de contractronde houdt bij welke contractduren nog een jaar afschrijving krijgen.
- `world/jobs.js` deelt de waardering van trainersbanen, laatst verdiend loon en concurrerende belangstelling met beide varianten van `coach-market`. Zo gelden dezelfde overwegingen bij een eigen sollicitatie, een overstap en de beoordeling van beschikbare kandidaten.
- `core/match.js` bewaart in `public41` wat beide trainers vooraf kunnen weten. `world/career.js` geeft de sterkte van de geregistreerde clubselectie door vóór selectie op speelgerechtigdheid. `core/strategy.js` schakelt tijdens het duel over op de zichtbare schijven. Een oude wedstrijd zonder dit nieuwe veld kan doorspelen. De historische ranglijst is uitsluitend voor weergave.
- `tools/simulate.mjs --audit` schrijft per seizoen ook momentopnamen bij de opening en de eerste kalenderstap na de transferdeadline. `tools/lineup-audit.mjs` registreert per wedstrijd de echte starters, beschikbare bank en afwezigen buiten de spelwereld. Bij hervatten zonder eerdere waarneming blijven ontbrekende wedstrijden herkenbaar. Bij minder dan vijf spelers blijft de selectiemeting leeg. Direct na de jaarwisseling vergelijkt `season-<jaar>-cash.json.gz` de eindkas met de openingskas. Het bestand bevat ook de jaarboeken, schulden, termijnen, achterstanden en al geboekte mutaties van het nieuwe seizoen.
- Voor losse controles met een opgeslagen, afgesloten reguliere competitie vóór de jaarovergang gebruikt `node tools/transfer-window-audit.mjs --follow bestand.v8` de carrièreworker. Het meetpunt is het begin van dag 27 en optioneel dag 36. Met `SSL_SITE` kan dezelfde meting tegen een andere uitgepakte versie worden uitgevoerd. `node tools/quality-gap.mjs 24 24151` vergelijkt de gewone en snelle simulatie. De [controle van 2.41](archief/verslag-2.41.md) beschrijft de proefopzet.
- `world/finance.js` houdt de meerjarige loonruimte en de resterende betalingen tot de jaarafsluiting uit elkaar. `closingRoom41` gebruikt de kas, de openstaande jaarbegroting en de resterende loonperiode. De aanroeper telt de directe kosten en openstaande termijnen één keer mee. De risicohouding bepaalt welk deel van de resterende thuisinkomsten en onzekere sponsoring meetelt.
- `data/clubs.js` bevat de twee club-ID's per historische rivaliteit voor de drie bundels. De test in `tests/prestige.test.mjs` vergelijkt die met de historische paren in de clubgids. De actuele sterkte in `globe20.rivals` volgt na de oprichting alleen de carrière, met dezelfde afname voor iedere combinatie.
- De audit schrijft ook de opening direct na de laatste jaarwisseling. `qualityTrends` vergelijkt gelijksoortige meetpunten op club-ID met het voorgaande jaar en jaar één. Een ontbrekende vergelijkingsbasis geeft geen verschilcijfer. `tools/market-trends.mjs` volgt de vrije markt per persoon in `season-<jaar>-market-<meetpunt>.json.gz`. Een loonreferentie is een jaarbedrag in duizenden euro's. Alleen een concreet voorstel kent de kandidaat en de baan samen. `node tools/cohort-audit.mjs oud/site dist/site wereld.v8` vergelijkt de losse jaarbeoordeling op dezelfde opgeslagen, voltooide spelwereld.

Na een proef schrijft `node tools/trend-report.mjs dist/sim-24101-20 > dist/ontwikkeling.csv` een tabel die de openingsmetingen en de metingen na de deadline gescheiden houdt. Extra mappen kunnen achter de eerste map. Iedere rij heeft de startwaarde en de hash van de spelmotor. De spreiding is de populatiestandaardafwijking. Voor een clubgemiddelde telt elke meetbare club één keer, voor de spelerspopulatie elke prof één keer. Bij de vrije markt vergelijkt de opening twee opeenvolgende seizoensstarts en de deadline de start en de zomer van hetzelfde jaar. Verdwijnen uit de waarneming bewijst op zichzelf geen pensioen.

## Selectie en arbeidsmarkt vanaf 2.42

- `world/recruitment.js` leest de actieve inschrijvingen, de contracten bij de volgende periode en de afspraken per volgend seizoen. `squad42` scheidt aanwezigheid, inzetbaarheid, vijf, bank en tekort. `impact42` en `marginal42` vergelijken de volgorde met en zonder kandidaat. Dezelfde reserve schuift hoogstens één keer door. Het selectieplan verandert geen spelerswaarden of opstelling van een al begonnen duel.
- `minutes42` verdeelt maximaal vijf plaatsen over dezelfde kalender. Na ieder herstelmoment wordt het aandeel voor alle beschikbare spelers opnieuw bepaald. Het algoritme zoekt een gezamenlijke drempel waarbij de som van de aandelen vijf is. Bij een tekort zijn er geen reguliere wedstrijdminuten. De geloofwaardigheid van de rol staat los van die verdeling.
- `known42` en `signal42` behandelen vindbaarheid en publieke informatie. `report9` bouwt een afzonderlijk object met geschatte eigenschappen, afgeleid profiel, loonindicatie en vertrouwen. De echte speler blijft bij zijn werkgever totdat er een overdracht is. De eigen club, de externe scout en de speler hebben elk hun eigen beoordeling. De menselijke en automatische onderhandelingen delen de contractwaardering in `world/deals.js`.
- Bij de zomerafrekening geeft de lijst nog te verwerken spelers aan welke contracten al een jaar korter zijn geworden. De berekening voor een besluit houdt daar rekening mee. Alleen een geaccepteerd contract verandert de salarisverplichting. Zie [contracten en ambities](archief/contracten-2.42.md) en [begroting en huur](archief/financien-2.42.md).
- De opbouw bij de start wordt alleen bij een nieuwe wereld uitgevoerd. Aanleg, training, eerdere ervaring en belasting blijven gekoppeld aan de speler. Zie [start en ontwikkeling](archief/ontwikkeling-2.42.md). De spelregels voor contact, schoten, klok en wedstrijduitslag zijn ongewijzigd.
- Diagnostiek in `tools/` hoort uitsluitend bij de proefopstelling. De browser, beide workers en de offline opslag bevatten geen meetbestanden. Zie [de meetmethode](archief/verslag-2.42.md).

## 2.47 · Carrière en herstel

De [inventaris per wedstrijdveld](wedstrijdgegevens-2.47.md) beschrijft de lezers. De spelmotor levert dezelfde rapportgegevens. De lezer in `core/match-stats.js` ondersteunt objecten, JSON, L1 en M1. Wijzig de volgorde van de M1-sleuteltabel nooit. Gebruik een nieuwe aanduiding voor incompatibele wijzigingen. Werp onbekende velden bij schrijven niet weg. JSON is de uitwijkmogelijkheid. Herhalingen bewaren de opgenomen acties, zonder een nieuwe AI-keuze.

### Samenhangende opslag

1. `world/storage.js` bereidt het bestaande seizoenarchief en de onveranderlijke rapportteksten buiten de transactie voor. Bij ondersteuning van beide compressiestromen en Web Crypto groepeert het de teksten per speeldag. SHA-256 over de ongecomprimeerde lijst met wedstrijdnummer en tekst maakt ongewijzigde groepen herkenbaar. Alleen veranderde groepen krijgen een nieuwe gzip-blob. Anders blijven de rapporten in de wereld.
2. De bestaande objectstore krijgt samengestelde sleutels `[id, dag]`. De kern houdt de plaats van een apart bewaarde tekst met `packed23: null` en bevat het aantal groepen in `reportDays`. De metadata onder `meta/<id>` koppelen dag, grootte, hash, revisie en laatste bewaartijd. In één schrijftoegang worden revisie en eventueel de afwezigheid van de nieuwe sleutel gecontroleerd, oude groepen verwijderd, nieuwe geschreven en kern, metadata en lopend duel gezamenlijk verwerkt. Pas bij `oncomplete` schuift de revisie van het venster op. Wacht nooit op compressie of een netwerktaak in deze transactie.
3. De lezer haalt kern, metadata en groepen uit één momentopname en controleert telling, lengte, inhoud, dag en wedstrijdnummer bij het herstellen. De losse sleutels komen niet in de export. Verwijderen gebruikt dezelfde transactiegrens. Een verouderd venster neemt bij export nooit het wedstrijdverloop van een ander venster mee.
4. `ui/saves.js` toont per carrière de geschatte omvang van de inhoud, inclusief beide soorten gecomprimeerde delen en een eventuele wedstrijd. Indexruimte en compressie door de browser kunnen daarvan afwijken. Blijvende opslag is een instelling voor de site. De terugmelding van de browser is geen garantie tegen het handmatig wissen van gegevens. Exporttijd en herinnering zijn apparaatvoorkeuren, buiten de spelwereld. De browser bevestigt niet of de gebruiker het bestand heeft behouden.

### Import en hervatten

Een extern bestand doorloopt afzonderlijke controles van transport, tekst, structuur, wereld, kalender, rapporten en eventuele lopende wedstrijd. De grenzen zijn 512 MiB bij gzip, maximaal 2 GiB voor het totale uitgepakte archief en 192 MiB voor gewone JSON of één deel. Gzip krijgt daarnaast maximaal 8 MiB plus 64 maal de invoergrootte. De lezer telt de werkelijk uitgepakte bytes. De limieten beperken geheugenbelasting en bieden geen garantie dat ieder toestel de maximale grootte aankan. De interne seizoenblob gebruikt het bestaande vertrouwde pad. Nieuwe exportbestanden bevatten daarnaast aantallen in `inventory1`. Deze telling vindt onder meer een geheel ontbrekende bekerwedstrijd in een verder leesbaar bestand. Het is geen bewijs van herkomst. Oudere bestanden zonder telling blijven leesbaar. Pas na controle wordt een vrije, lokaal gekozen sleutel in gebruik genomen. De opstartcode staat in `public/ui/startup.js` zodat de pagina geen inline scripts of eval nodig heeft.

### Voortgang en trainersafrekening

De dagverwerker geeft ook zonder wedstrijd een bericht na iedere voltooide dag. Het venster kan daardoor onderscheid maken tussen voortgang en een vastgelopen worker. De kalender, volgorde en beslissingen worden door dit bericht niet gewijzigd. De afzonderlijke reparatie aan de trainerpremies zit in `world/coach-finance.js`. De afrekening en de raming delen `bonusEligibility`. De instapdag van een oud contract loopt niet door in een verlenging die op de eerste dag van het nieuwe seizoen begint.

## 2.48 · Uitvoering, uitleg en samen spelen

### Schot en statistieken

Een trainer in `core/ai.js` kiest met `chooseShot` een beweging op basis van zijn waarneming. De keuze weegt ook de kwetsbaarheid voor een onvaste uitvoering mee. De proefschoten kennen de trekking voor de echte uitvoering niet. `computerShot` geeft het plan eenmaal aan `core/execution.js`. Bij een live wedstrijd kan de worker met `planOnly` alleen het plan teruggeven. De spelpagina verwerkt de eventuele wissel en de verstreken bedenktijd voordat de computer loslaat. Het plan voor een strafschop gebruikt dezelfde spreiding. Het leesniveau van een los duel gaat over het veldspel.

De spreiding van hoek en kracht is een schatting. Richtvermogen, actuele fitheid, weinig resterende tijd, de beslissende fase en strafschoppen spelen mee. De richting wordt aan de bestaande richtstap gebonden, de kracht blijft binnen dezelfde grenzen als bij een aanraking. De afgeschermde toevalsreeks gebruikt de wedstrijdseed, helft, beurtteller en het volgnummer van een eventuele strafschop. De hand van de gebruiker komt direct uit `ui/shot-input.js`. De spelregels krijgen de uiteindelijke beweging. De [kansberekening](kansen.md) gebruikt de voorgenomen richting en kracht.

`core/replay.js` kan tijdens het controleren van een opname ook contacten verzamelen. De film en de controlesom van de fysica blijven gelijk. De tijdlijn gebruikt de vertrouwde vier stappen per beeld en het slotbeeld. `ui/review.js` kiest pas bij een sprong het exacte extra contactbeeld. Vallen meerdere contacten in dezelfde stap, dan delen ze het eindbeeld van die stap.

### Toestel en carrière

- `ui/first-steps.js` gebruikt een eigen oefensessie en voor het bieden een wegwerpwereld. `ui/shot-measurement.js` meet de invoer vóór afronding van de richting, afzonderlijk van die uitleg. De gebruiker kan de vijftig opdrachten onderbreken en zelf exporteren.
- `ui/club-start.js` leest de werkelijke selectie, doelstelling en begroting. De clubkeuze gebruikt dezelfde wereld bij ondertekening. `ui/career/besluiten.js` sorteert de bestaande acties op datum en urgentie. De rekening op de eerstvolgende betaaldag en de begroting voor het hele jaar zijn afzonderlijk zichtbaar.
- `ui/news.js` leest bestaande gebeurtenissen. Het volgt voor geruchten alleen belangstelling en biedingen die de gebruiker ook via het transferoverzicht kan zien. De bron, speler, twee clubs, uitgiftedag, termijn en het aantal al bekende transfers blijven bij de lokale voorkeuren van deze carrière. Alleen een latere definitieve overgang naar de genoemde club binnen de termijn telt. De beoordeling gebruikt de nog lopende berichten en de honderd recentste oudere. Het lezen van nieuws verbruikt geen speltrekking.
- `ui/tactic-library.js` deelt de lokale opstellingen met de bestaande editor. De code begint met `SSL1.` en bevat de tien coördinaten als Float64, met een controlegetal tegen overtypfouten. De lezer controleert ook versie, lengte, canonieke vorm en geldige veldposities. Notities blijven achter op het toestel. `ui/tactics-lab.js` vergelijkt per helft de geometrie in de laatste 250 lokaal vastgelegde, afgeronde duels met één menselijke kant. De registratie begint bij de aftrap van de helft. Een helft met een andere opstelling bij een latere aftrap wordt apart gehouden.
- `ui/friends-cup.js` gebruikt `friends-cup` voor de loting en `match/friends` voor het spel. De controle bij hervatten vergelijkt de loting, het duel en de teams. Als het toestel naar een volgende speler gaat, sluit de vorige tactiekeditor. Een volgende beurt start na bevestiging.

### Transfers en controle

`world/recruitment.js` hergebruikt de ongewijzigde uitgangsselecties binnen dezelfde marktronde, met aparte berekeningen bij een lopend bod of een gewijzigde situatie. De tijdelijke lijsten vervallen vóór het toewijzen van biedingen. De waardering van specialisten behoudt bij gelijke scores de oorspronkelijke vergelijkingsvolgorde. Ook de volgorde en hoeveelheid bekeken opties blijven controleerbaar.

Voor lange proeven gebruikt `tools/simulate.mjs --passive --audit --half 20` een trainer zonder club en de volledige motor. Een checkpoint wordt na maximaal veertien dagen via een tijdelijk bestand vervangen. `--resume` controleert onder meer worker, seed en Node-versie. De uitvoer meet de ruwe wereld, de hervatbare Node-stand en de back-up van het spel apart. `tools/seizoenen.py` controleert de jaren en maakt de tabellen. De uitkomsten veranderen de wereld niet.
