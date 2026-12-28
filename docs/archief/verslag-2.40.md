# Soccer Stars Leagues 2.40 · Spelinzicht en trainersloopbanen

## Zelf spelen

In een los duel gebruikt **Clubtrainer** het actuele inzicht van de tegenstander. De carrière doet dat automatisch. De drie vaste oefenniveaus vervangen dit deel van de beslissing door het niveau dat je zelf kiest.

Je bepaalt zelf wie schiet, in welke richting en met hoeveel kracht. Een betere schijf kan kleinere richtstappen kiezen. Met **fijn richten** zet je je tweede vinger op de geselecteerde schijf en beweeg je dwars op de pijl. Laat je eerste vinger los om te schieten. Bij het optillen van de tweede vinger kan een kleine beweging van de eerste de gekozen richting nu niet meer meteen wissen. Voor een grote draai of extra kracht begin je met je tweede vinger naast de schijf.

De eerste tabel is een aparte proef van de bediening. In 64 losse duels per rij speelde een vast programma met Bayern of Roda tegen de clubtrainer van Helmond. De beslisregels van de testspeler uit 2.38 stonden bij beide selecties op hetzelfde niveau 65. Het programma gebruikte dezelfde meetstap van vier opnamepixels en gaf zijn zet door via de aanraakbediening. Het wisselde zelf niet. De startwaarden waren 23801 tot en met 23864. W, G en V betekenen winst, gelijkspel en verlies. Een ruime zege is winst met minstens drie goals verschil.

| Thuisclub | Bediening | W | G | V | Ruim | Goals |
|---|---|---:|---:|---:|---:|---:|
| Bayern | Gewoon slepen | 52 | 3 | 9 | 31 | 254–94 |
| Bayern | Ook fijn richten | 49 | 9 | 6 | 31 | 241–91 |
| Roda | Gewoon slepen | 42 | 10 | 12 | 11 | 152–68 |
| Roda | Ook fijn richten | 46 | 12 | 6 | 13 | 142–64 |

Bayern won vooral vaker ruim. Bij fijn richten was het verschil in aantal overwinningen kleiner. Fijnregeling geeft toegang tot kleine aanpassingen. De beslissing om daarvan gebruik te maken kan ook slechter uitpakken. De testspeler kan veel meer banen inschatten dan een mens op een telefoon en rekent geen extra tijd voor de tweede aanraking. Deze cijfers voorspellen geen persoonlijke winstkans.

**Hoeveel invloed heeft de speelwijze?** Een tweede programma op niveau 65 uit 2.37.2 rondde de hoek af op hele graden en de inzet op twee procentpunten. Daarmee won Bayern 54 van 64 duels tegen Helmond en 5 van 64 tegen Barcelona. Roda won er 46 van 64 tegen Helmond. Een veel beperktere proef met alleen rechte lijnen, twee mogelijke kaatsen en uitwijkplekken, zonder berekening van botsingen of antwoorden, won met gewoon slepen slechts 3 van 64 duels met Bayern tegen Helmond. Het programma koos bij 717 van 1.427 eigen beurten voor dekking. Dit is een beperking van die strategie. De menselijke ervaring vraagt ook een praktijktest.

**Roda in Divisie 3.** Bij aanvang heeft Roda waarde 51, Helmond 44 en de zeven divisiegenoten van Roda 53 tot 58. In zes afzonderlijke ranglijsten van veertien duels eindigde Roda met de tweede testspeler op plaats 3, 1, 5, 2, 3 en 3. In totaal waren er 46 zeges, 13 gelijke spelen en 25 nederlagen. Met een afronding op drie graden en vijf procentpunten werd dat plaats 2, 6, 6, 5, 8 en 8, met 26 zeges, 12 gelijke spelen en 46 nederlagen. Alleen de wedstrijden van Roda zijn opnieuw gespeeld. Ieder duel gebruikte de startselectie. De proef omvat geen transfers, opgebouwde vermoeidheid of play-offs.

## Wat de computer ziet

De huidige vijf inzetbare spelers wegen voor 55% mee bij het lezen van de situatie, de trainer voor 45%. De berekening volgt fitheid, wissels, individuele kwaliteiten, de tactiek en de resterende tijd. Clubnaam, beginrating en divisienummer leveren geen schotvoordeel op. De [architectuur](../architectuur.md) beschrijft de berekening.

In 2.39 kon de combinatie van twee meetrasters een minder ervaren ploeg toevallig extra informatie geven. Bij een regelmatige verdeling van veldposities was de gemiddelde absolute meetfout rond niveau 80 ongeveer 0,29 veldeenheid en boven 85 ongeveer 0,38. Het nieuwe raster voorkomt deze omkering. Een regressietest meet de kwadratische fout op 9.000 posities per geheel niveau van 1 tot 99. Ook boven niveau 82 kan het aantal onderzochte zetten toenemen. De wedstrijdklok en schotregels blijven gelijk.

De computer onderzoekt met voldoende tijd meer snijhoeken bij een antwoord vanuit het verdedigende derde. Hij controleert ook of een mogelijke tegengoal bij een kleine verandering in het raakpunt nog haalbaar is. Dit is een voorspelling op een werkkopie. De echte bal krijgt geen afwijking of correctie mee.

### Twee situaties uit Bayern tegen Helmond

Bij gebrek aan de oorspronkelijke save zijn twee momenten benaderd op basis van de opname van 720 × 1560 pixels. Per situatie varieerde de meting van elk middelpunt per as met maximaal één pixel. Dit zijn 96 variaties op één schotpositie. De percentages zijn geen algemene scoringskansen.

| Speelminuut | Helmond 2.39 | Helmond 2.40 | Barcelona 2.39 | Barcelona 2.40 |
|---|---:|---:|---:|---:|
| 30:51 | 11 | 0 | 53 | 69 |
| 74:34 | 37 | 39 | 89 | 96 |

In een tweede controle bleven alle schijven van Helmond en de trainersvoorkeuren per startwaarde gelijk. Op de testkopieën stonden uitsluitend de vier relevante trainersvaardigheden op 35, 65 of 95. Bij de eerste positie vielen respectievelijk 0, 3 en 23 goals. Bij de tweede waren het er 19, 55 en 93. Dit bevestigt dat de denkkeuzes verschil maken met hetzelfde materiaal.

### Wat als beide teams hun clubtrainer gebruiken?

Elke wedstrijd begon met een nieuwe carrière, om en om thuis en uit. De startwaarden liepen van 24001 tot en met 24050. Het spel gebruikte de gewone selecties, tactiek en klok van twee keer twee minuten. De volledige en snelle afhandeling hadden per wedstrijd dezelfde acties, wissels, goals, eindposities en score.

| Eerste ploeg | Tegenstander | W | G | V | Ruim | Goals |
|---|---|---:|---:|---:|---:|---:|
| Bayern | Helmond | 50 | 0 | 0 | 49 | 373–30 |
| Roda | Helmond | 29 | 8 | 13 | 5 | 93–61 |
| Virton | Bayern | 0 | 0 | 50 | 0 | 45–390 |

Deze reeksen zijn eindig. Het spel kent de gemeten uitkomsten niet. Er is geen minimumaantal zeges, vereiste marge of bescherming voor topclubs.

## Waarom de eerste proef is herhaald

Een eerste kandidaat voor 2.40 met de nieuwe trainersmarkt en het eerdere spelinzicht leverde in de startwereld 23901 een laatste plaats voor Bayern en een verloren play-off van Real Madrid tegen Girona (1–2) op. Die proef is na twee seizoenen apart bewaard voor diagnose. De definitieve carrière begon met dezelfde startwaarde en de herziene besluitvorming. De eerste proef telt niet mee in de tien seizoenen.

Bayern had onder de eerste trainer alle zeven duels met hoge druk verloren. Een proef met een dieper opgestelde achterste schijf leverde bij 60 vergelijkingen juist 219 tegengoals op tegen 190 voorheen. Die aanpassing is niet overgenomen. Een betere uitgangspositie van één speler lost de hele afweging over een tegenzet niet op.

In de vergelijking van de besluitvorming hadden beide versies per duel dezelfde selectie, trainers, aftrap en startwaarde. De proef nam per wereld op de eerste competitiedag hoogstens twee duels per groep uit de hoogste divisies. De twee groepen met een verschil van 9 tot en met 22 in selectiesterkte waren hoge druk en andere openingen. Daarnaast waren er duels met een verschil tot en met 5.

| Reeks | Duels met 9–22 verschil | W–G–V eerdere AI | W–G–V nieuwe AI | Doelsaldo eerder → nieuw |
|---|---:|---:|---:|---:|
| Ontwikkeling, 24051–24070 | 72 | 45–4–23 | 53–2–17 | +105 → +197 |
| Aparte controle, 24201–24230 | 109 | 75–6–28 | 73–5–31 | +210 → +254 |

In de tweede reeks nam de marge toe en daalde het aantal overwinningen met twee. Een grotere voorsprong in doelpunten betekent dus niet automatisch minder verrassingen. De twee reeksen geven geen bewijs voor een specifieke degradatiekans.

## Doorlopende carrières

### Referentie op ongewijzigde 2.39

Vier onafhankelijke startwaarden leverden met twee keer twee minuten elk twee opeenvolgende seizoenen op, in totaal 18.085 duels. De korte proef met helften van 30 seconden valt daarbuiten.

| Startwaarde | Barcelona S1 → S2 | Bayern S1 → S2 | Real Madrid S1 → S2 | Roda S1 → S2 |
|---|---|---|---|---|
| 23901 | 5 → 2 | 5 → 8 | 7 → 4 | D3 1 → D2 4 |
| 23902 | 1 → 2 | 3 → 5 | 3 → 1 | D3 2 → D3 1 |
| 23903 | 1 → 2 | 4 → 7 | 3 → 3 | D3 7 → D4 7 |
| 23904 | 1 → 2 | 1 → 3 | 4 → 1 | D3 6 → D3 8 |

Barcelona degradeerde in geen van deze starts. Bij 23901 won Real in het eerste seizoen de play-off tegen Rayo met 5–2. In seizoen twee werd Bayern laatste met 3 zeges, 11 nederlagen en een doelsaldo van 40–74. De selectiesterkte bleef 94 en de gemeten lezing bij een vaste opening ging van 73,66 naar 85,52 met een andere trainer. De vier starts geven te weinig informatie om een zeldzame verrassing precies te kwantificeren.

### Tien seizoenen op 2.40

In startwereld 23901 zijn 23.012 wedstrijden gespeeld met de gewone spelmotor en twee helften van twee minuten. De automatische gebruikersrol begon bij PSV. Er werd na iedere seizoensafsluiting doorgespeeld met de bestaande spelers, contracten, clubkassen en trainers. Dit is één doorlopende geschiedenis. Het zijn geen tien onafhankelijke proeven van het eerste seizoen.

| Seizoen | Duels | Bayern | Barcelona | Real Madrid | Roda | Helmond |
|---:|---:|---:|---:|---:|---|---|
| 1 | 2.252 | 1 | 1 | 3 | D3 · 1 | Wachtkamer · 1 |
| 2 | 2.269 | 1 | 1 | 3 | D2 · 3 | D4 · 8 |
| 3 | 2.315 | 4 | 1 | 2 | D2 · 3 | Wachtkamer · 2 |
| 4 | 2.366 | 1 | 1 | 5 | D2 · 4 | Wachtkamer · 2 |
| 5 | 2.316 | 2 | 1 | 2 | D2 · 8 | Wachtkamer · 2 |
| 6 | 2.269 | 4 | 1 | 2 | D3 · 3 | Wachtkamer · 2 |
| 7 | 2.307 | 3 | 1 | 2 | D3 · 2 | Wachtkamer · 2 |
| 8 | 2.358 | 6 | 3 | 1 | D2 · 5 | Wachtkamer · 2 |
| 9 | 2.302 | 5 | 1 | 5 | D2 · 6 | Geen tegenstander |
| 10 | 2.258 | 5 | 4 | 1 | D2 · 7 | Geen tegenstander |

Bayern, Barcelona en Real Madrid speelden in deze reeks alle tien jaren in de hoogste divisie. Roda won de promotieplay-off in jaar zeven met 4–1 van Sparta en verloor de beslissende wedstrijd om handhaving in jaar tien met 3–4 van FC Groningen. De selectiesterkte van Roda steeg van 51 naar 68,2. De tegenstanders en trainers veranderden ook. Helmond had in jaar negen en tien geen tegenstander in de wachtkamer. In dat geval geeft de bestaande competitieregel geen promotie op grond van een ongebruikte eerste plek.

**Verandert degradatie op zichzelf de AI?** In een kopie van een wedstrijd van elke promovendus en degradant is uitsluitend het divisienummer aangepast. Bij alle 896 controles bleven de inschatting van de AI en de openingszet gelijk. Van de 448 degradanten begonnen er 144 na de jaarwisseling met een hogere selectiesterkte dan op de slotdag. Bij 74 degradaties was de hoofdtrainer na de jaarwisseling een ander. Dit meet samenloop. Inkomsten en de aantrekkelijkheid van een baan kunnen wel veranderen.

## De trainersmarkt

Een regulier nieuw spel begint met vrije trainers. Een bestaande carrière houdt haar eigen markt. Herladen maakt geen nieuwe mensen. Na een competitiereeks kan het bestuur tijdens het seizoen ingrijpen bij tegenvallende resultaten. De beoordeling houdt onder meer rekening met het eigen werk van de trainer, de beschikbare spelers, herstel in recente wedstrijden, het puntenverschil, de bestuursvoorkeuren en de kosten van vertrek. Een opvolger krijgt de slechte reeks van de voorganger niet op zijn naam.

De assistent neemt tijdelijk over en kan later opnieuw waarnemen met behoud van zijn eigen dossier. Een club kan een vrije trainer of iemand met een baan benaderen. Een trainer kan afwijzen. Bij een overstap worden de beschikbaarheid, de afkoopsom, het loon en de financiële ruimte opnieuw gecontroleerd. De eigenaar kan ook zoeken onder **Eigendom → Staf → Zoeken en filteren → Contract → In dienst**. Onder **Trainer → Ranglijst → Werkgever → Zonder club** staan de vrije trainers.

| Jaar | Sportief ontslag tijdens seizoen | Directe overstap | Interim gestart | Pensioen¹ | Ex-speler start als trainer |
|---:|---:|---:|---:|---:|---:|
| 1 | 45 | 22 | 67 | 2 | 0 |
| 2 | 49 | 22 | 75 | 0 | 4 |
| 3 | 41 | 20 | 64 | 3 | 3 |
| 4 | 39 | 30 | 79 | 1 | 9 |
| 5 | 47 | 41 | 97 | 5 | 6 |
| 6 | 43 | 36 | 87 | 1 | 7 |
| 7 | 42 | 32 | 85 | 7 | 17 |
| 8 | 40 | 37 | 88 | 3 | 16 |
| 9 | 38 | 28 | 78 | 5 | 22 |
| 10 | 44 | 40 | 96 | 9 | 18 |
| Totaal | 428 | 308 | 816 | 36 | 102 |

¹ Alleen afgesloten dienstverbanden met de reden pensioen. Een vrije trainer kan ook stoppen. Een overstap telt wanneer de nieuwe aanstelling aansluit op de einddatum bij de oude club. Een trainer kan meerdere keren in de telling voorkomen.

Van de 102 nieuwe trainers uit het spelersvak kregen er 59 minstens één aanstelling. Na het tiende seizoen werkten er 25 bij een club en 25 bij een nationale ploeg. De overige 52 waren toen vrij. De totale vrije markt groeide van 24 naar 171 trainers. Dit is een aandachtspunt voor een langere proef, net als de hoge scores in sommige topduels, de dominante reeks van Barcelona en de financiële ontwikkeling. De controle telde vijf faillissementsboedels in tien jaar. Er was geen verschil tussen de ontvangen en betaalde transfersommen in de jaarafrekeningen. Een tekort of loonachterstand bij een afzonderlijke club kan wel bestaan.

## Controle en herhaling

- Alle 18 Python-tests en 306 speltests slaagden. Bij 162 schoten in vier volledige duels leverde de aanraakbediening met dezelfde gekozen parameters dezelfde beweging, score en vermoeidheid als de computer. Ook de omgekeerde richting, de strafschoppen en de grenzen van de kracht zijn gecontroleerd. Bij de herhalingen van de oorspronkelijke duels uit 2.38 en 2.39 bleven de bewegingscontroles behouden.
- De wedstrijdworker gebruikt na overdracht weer dezelfde objectindeling voor de schijven. Een proef met 40 duels gaf dezelfde volledige uitvoer als achtereenvolgens spelen. Bij de eerste 400 wedstrijden kwamen de parallelle en opeenvolgende berekeningen overeen op uitslag, acties en samenvatting. Hetzelfde gold voor de gecontroleerde clubkassen, trainers, spelers en fitheid.
- Alle tien jaarovergangen hadden 272 clubafrekeningen en een geldig opgeslagen spel voor en na de overgang. Na vijf en tien jaar zijn opslag, export en het teruglezen van de back-up gecontroleerd in Chromium. Een ongeldige import met een dubbele speler werd geweigerd zonder het origineel te wijzigen. Het exportbestand na jaar tien was 18.797.625 bytes.
- De overstap van 2.39 is gecontroleerd met twee geopende vensters, een offline duel, een bewaard verslag en een oude back-up als aparte carrière. De tests omvatten ook vier bestaande werelden van dag 84. Mobiele bediening en weergave zijn getest in Chromium met schermemulatie. Er is geen fysieke telefoon gebruikt.
- De geteste ZIP bevat 535 bestanden met `index.html` in de hoofdmap. De SHA-256 is `37fd02694c208cf4d3d05757b179edd18a6682f5b6eeebdc2094ef6fe0d10a37`.

Onderstaande opdrachten gebruiken Node 24, de uitgepakte vorige versies op de aangegeven paden en een nieuwe uitvoermap per wereld. Draai de vier referenties op de checkout van 2.39 in onafhankelijke processen. Gebruik voor alle andere opdrachten 2.40.

```bash
# Op 2.39, per startwaarde van 23901 t/m 23904
node tools/simulate.mjs --seed 23901 --seasons 2 --half 20 --audit

# Op 2.40
python3 tools/build.py --check-release
bash tools/install.sh --test
node tools/career-balance.mjs 50 24001 c68-c33 c23-c33 c230-c68
node tools/rail-audit.mjs
node tools/rail-audit.mjs --coach
node tools/touch-balance.mjs oud/238/site 64 23801 4 c68 c33 65
node tools/touch-balance.mjs oud/238/site 64 23801 4 c23 c33 65
node tools/match-balance.mjs oud/2372/site 64 23801 c68-c33 c23-c33 c68-c102
node tools/match-balance.mjs oud/2372/site 6 23991 roda-table
node tools/simulate.mjs --seed 23901 --seasons 10 --half 20 --workers 4 --audit
python3 tests/archive.py dist/sim-23901-20/after-10.v8
python3 tests/coach_history.py dist/sim-23901-20/after-10.v8
python3 tests/upgrade.py oud/Soccer-Stars-Leagues-2.39-Pages.zip
python3 tests/mobile.py --evidence dist/mobiel-240
```
