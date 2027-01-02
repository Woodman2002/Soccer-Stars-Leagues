# Eerst verkopen bij een voorgenomen aankoop

**Seraing koos zelf voor een aankoop onder voorbehoud en tekende vier dagen later.** Een bod op een eigen speler kan aanleiding zijn om de volgende aankoop voor te bereiden. Alleen betaald geld en de normale kredietruimte kunnen een aankoop dekken. De speler, beide clubs en eventuele andere gegadigden houden hun beslisrecht.

## Van voorstel naar handtekening

We gebruikten de opgeslagen beginstand met startwaarde 123. We brachten de kas van Seraing op nul en lieten PSV via de gewone transferfunctie precies de toenmalige vraagprijs voor Maxime Koné bieden. De club kreeg geen zoekopdracht voor een bepaalde speler. De competitie, andere bieders, scouting, contacten en persoonlijke voorwaarden bleven vrij.

| Dag | Beslissing | Gevolg voor de kas van Seraing |
|---|---|---|
| 0, vóór ontvangst | De club wil Pietro Coppola van Brescia overnemen voor € 153.000, € 2.000 tekengeld en € 530 per week. | Geen afschrijving en geen voorschot. |
| 0, na behandeling van het bod van PSV | Koné vertrekt voor € 223.000. | Kas € 223.000. De raming van de voorgenomen aankoop bevat € 155.000 en het loon elk eenmaal. |
| 2 | Het voorstel voor Coppola voldoet aan de actuele eisen. Hij krijgt tot dag 4 om te kiezen. | De deadline van de oorspronkelijke aanvraag was dag 7. |
| 4 | Coppola kiest voor Seraing. | De transfersom en het tekengeld worden bij ondertekening verschuldigd. |

We hebben de wereld op dag 0 opgeslagen, weer geopend en op de gewone kalender doorgezet. De transferlijst bevat Koné en Coppola elk eenmaal op de genoemde dag, met de juiste betaler en ontvanger. In een aanvullende herhaling tot dag 5 zagen we dat op dag 3 ook twee vrije spelers tekenden. Het verschil tussen de kassaldi op dag 0 en 5 kan dus niet volledig aan Coppola worden toegeschreven. Bij een afzonderlijke controle van uitsluitend de beslismomenten bleef na die aankoop € 68.000 over.

In de [zoekronde](../../../../src/world/recruitment.js) krijgen direct uitvoerbare mogelijkheden, inclusief een termijnvoorstel of een huur, voorrang op wachten. Als de prijs hoger ligt dan wat de club kan uitgeven, kan zij bij dezelfde kandidaat haar waardering herberekenen met de netto-opbrengst van één concrete mogelijke verkoop. Dat gebeurt op een kopie. De club rekent nog niet op toekomstig vrijvallend salaris en voegt geen kandidaten aan de zoeklijst toe. De [persoonlijke beoordeling](../../../../src/world/deals/ondertekening-en-inzet.js) blijft uitgaan van de werkelijke club.

De [transfermarkt](../../../../src/world/market.js) houdt de aanvraag apart van een uitvoerbaar bod. Het verzoek telt bij de koper mee voor de [begroting van verdere biedingen](../../../../src/world/finance.js). De speler krijgt hierdoor nog geen beslistermijn. Voor de AI kan hoogstens één verzoek tegelijk op verkoop wachten. Die begrenzing is een keuze in de zoekstrategie. Een manager kan meerdere kandidaten benaderen. Bij iedere ondertekening gelden de dan beschikbare middelen. De voorwaarde betreft voldoende geld. Er is geen verplichte verkoop van een specifieke speler.

## Kan een club een andere partij benadelen?

- **Termijnen en netto-opbrengst.** Van € 2.700.000 in twee gelijke betalingen is nu € 1.350.000 beschikbaar. Het afgesproken winstaandeel van 20% boven € 700.000 kost € 400.000. De mogelijke netto-ontvangst is dus € 950.000. Met € 1 miljoen in kas is een voorstel van € 2 miljoen te hoog. Bij € 1,8 miljoen kan een aanvraag ontstaan. Die vervalt zonder dekking aan het einde van dag 26. Geld op dag 27 helpt dan niet meer.
- **Geen keten van ongedekte bedragen.** Een huurbod of een ongedekt koopverzoek levert geen verkoopruimte op. Wanneer de beschikbare verkoopkans al voor een aanvraag is gebruikt, ontstaat geen tweede aanvraag. Een voorstel aan een verkopende manager kan worden afgewezen. Bij voldoende dekking kan de manager de verkoop precies eenmaal bevestigen. Het scherm meldt een ontbrekende betaling zonder het saldo van de koper te tonen.
- **Concurrentie en toestemming.** Een derde kan de speler binnen de termijn kopen. Een verlopen aanvraag herleeft niet. Een transferverbod, insolventie en loon onder de actuele ondergrens blokkeren de overstap ook als de kas alsnog toereikend wordt. Een latere ontvangst op de uiterste dag kan nog net op tijd zijn. De [opslagcontrole](../../../../src/world/storage.js) weigert een kunstmatig verlengde termijn.
- **Uitzicht op werk.** Bij PSV met lege kas bleef een aanbod aan de vrije Mees Brouwer met € 3 miljoen tekengeld onbetaalbaar. Vóór de correctie kreeg de speler toch een recent werkaanbod in zijn loopbaanbeoordeling. De risicowaarde bij één jaar zonder contract daalde hierdoor van 0,22455 naar 0,08684. Dit is een invoer voor de loopbaankeuze en geen gemeten kans op stoppen. Na de correctie verandert deze waarde niet. Een geldig aanbod aan Elias Jacobs telt wel mee. Bij gewone en direct gedekte voorwaardelijke biedingen ligt de eerste beoordeling op dag 0 en de beslissing op dag 2. Na verkoop van een reservespeler op dag 1 volgen beoordeling en beslissing op dag 1 en 3. Herladen schuift geen van die datums op.
- **Vervanger.** Een bod van € 13.165.000 op Jahmali Antonio activeerde bij Burnley een vervangersvraag terwijl PSV € 0 in kas had. Daardoor ging de club op dag 2 ook over contracten praten. In de herstelde proef wacht PSV eerst op dekking. Pas na een echte verkoop van € 16 miljoen krijgt de vervangingsvraag bij Burnley opnieuw betekenis. Het bod blijft in beide gevallen uiterlijk tot en met dag 7 geldig.
- **Twee kantoren.** In de [oorspronkelijke vergelijking van loonvoorstellen](../../../../tests/loonkalender49.test.mjs) kunnen Cádiz en Paris Saint-Germain allebei betalen. Cádiz krijgt een echte loonvraag als het eigen voorstel daarvoor in aanmerking komt. Bij de nieuwe controle is de kas van Cádiz leeg. De club doet daarom een voorwaardelijk verzoek. Vóór de aanpassing kreeg Cádiz alsnog een loonvraag van € 69.500 of € 70.000 per week, afhankelijk van het kantoor van de gebruiker. PSG bleef wachten op het andere kantoor. Nu krijgt het ongedekte verzoek geen loonherkansing. De speler tekent op de afgesproken dag bij PSG, ongeacht of de gebruiker bij PSG trainer of eigenaar is.

## Reproduceerbaarheid en grenzen

[Spelproeven](../../../../tests/eerstverkopen49.test.mjs) en [schermproef](../../../../tests/eerstverkopen49.py). Vanuit de projectmap gebruiken de spelproeven een al gebouwde site. Kies bij het herhalen de map van de te beoordelen versie. De schermproef gebruikt de distributie-ZIP en vereist dat de rekenkern waarmee de uitgangssituatie wordt gemaakt bij die ZIP hoort.

```sh
export SSL_SITE=../scratch/controle327/dekking/dist/site
node --test --test-concurrency=1 tests/{eerstverkopen49,loonkalender49,market,owner-replacement42,prijswijziging49,slotdag49,free-clock42}.test.mjs
```

| Rekenkernaanduiding | Wat is vastgesteld |
|---|---|
| `f5e7e4cf` | Met dezelfde start, kas en vraagprijs van Koné kwam er geen voorwaardelijke vraag bij Seraing. |
| `90db86e1` | Seraing diende de aanvraag in. Zes gerichte tests en 78 bestaande tests slaagden. De verkopende manager kon in Chromium bij 320, 412 en 760 pixels breed afwijzen en na betaling verkopen. De bouw was lokaal, los van de uiteindelijke ZIP. |
| `5754cbaf` | De aanvullende tests voor Brouwer, Jacobs en Burnley vonden nog een te vroeg signaal. De twee kantoren konden een ongedekte vraag laten meewegen. |
| `c93810f7` | De eerste drie aanvullende tests slaagden. Het vierde geval vroeg ook om een controle vóór het vergelijken van de beide kantoren. |
| `ce20fe9e` | Alle 52 controles uit de zeven genoemde bestanden slaagden, inclusief de tien gerichte tests en de twee oorspronkelijke proeven met gedekte loonvoorstellen. |

Dit is een gerichte toets van bereikbaarheid, toestemming en betaling. De kassen en de eerste biedingen zijn bewust gekozen om de grens te bereiken. Alleen in de proef van Seraing zijn de zoekactie en de opvolgende dagen door de gewone wereldkalender bepaald. In de grensgevallen zijn afzonderlijke kasstanden, biedingen en beslisdagen vergeleken. Hieruit volgt geen gemiddelde kans op zo’n aankoop of effect op de sterkte van clubs over meerdere seizoenen.

