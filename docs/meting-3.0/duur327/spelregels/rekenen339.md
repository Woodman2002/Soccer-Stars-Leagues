# Hoeveel ruimte heb je om te kiezen?

Een contract van € 45.000 per week kost in een vierde volledig seizoen **€ 2.340.000**. In de proef houdt PSV dan nog € 1.784.039 over. Toch wil het bestuur een grotere reserve. Als eigenaar mag je dit risico zelf aanvaarden. Een opeisbare rekening blijft in beide rollen verschuldigd.

De [rekenvoorbeelden](cijfers342.json) gebruiken rekenkern `f134624d`. Alle uitkomsten kwamen overeen met de [eerdere controle](cijfers339.json) op `51f4e554`. Eén uitkomst is geen vaste spelregel.

## Wie mag wat doen?

| Rol | Wat weet en beslist deze partij? |
|---|---|
| Trainer in loondienst | Je ziet de eigen selectie, clubramingen, rapporten en voorstellen. Je kiest opstelling en training. In het transferkantoor gelden de bevoegdheden en financiële grenzen van je werkgever. |
| Eigenaar | Met meer dan 50% van de aandelen beslis je over budget en contracten. De aangestelde trainer kiest de opstelling. Ben je zelf trainer, dan combineer je beide rollen. |
| Computerclub | De sportieve leiding weegt de eigen selectie en alternatieven op basis van rapporten. Het bestuur toetst risico en kas. Een [mandaat](../../../../src/world/recruitment.js#L249) bepaalt wie mag tekenen. |
| Speler en tegenpartij | Een speler kan na afweging van loon, perspectief, vertrouwen en andere aanbiedingen weigeren. Beide clubs beslissen over hun eigen voorwaarden. |

Het [actieve kantoor](../../../../src/world/deals/eigenaarschap.js#L55) bepaalt wiens dossier je mag behandelen. Een oud bericht, een scoutsadvies of een oproep van de bondscoach geeft [geen tekenrecht](../../../rollen-3.0.md). De proef toont enkele interne afwegingen die op het scherm verborgen blijven.

## Begroten en betalen

**[H-060 · Looptijd](../../../../src/world/finance.js#L3180)** — PSV vergelijkt drie en vier jaar met € 10.000 tekengeld en vier jaar voor alle zittende spelers. Drie jaar past. Het vierde jaar voegt 52 × € 45.000 toe. [De eigenaar krijgt bij vier jaar een waarschuwing](../../../../tests/herstel44.test.mjs#L426), zijn gedelegeerde geen vrijstelling. Bij een overstap midden in het jaar tellen de [resterende loonweken](../../../../src/world/deals/trainerscontract.js#L133), ook delen van een week.

**[H-061 · Verwachting](../../../../src/world/finance.js#L2644)** — Bij PSV tellen de beste vijf gemiddeld 77 tegen 71,125 in de divisie. Zonder eerdere seizoenen telt de eerste schatting als vier duels. De formule 0,5 + 0,5 × tanh((77 − 71,125)/12) geeft ongeveer 0,727. Na vijf [ingevoerde nederlagen](../../../../tests/bestuurskamer49.test.mjs#L131) wordt dat 4 × 0,727 / 9 ≈ 0,323. De verwachte plaats (8 − 7 × die verhouding) verschuift van 2,91 naar 5,74. De gematigde directie raamt voor volgend jaar € 5.790.272 in plaats van € 7.152.645. Het voorbeeld gebruikt een ingevoerd degradatiesignaal. Eerdere jaren en een vaststaande eindpositie kunnen de raming wijzigen. De raming schrijft geen wedstrijdresultaat voor.

**[H-062 · Premies](../../../../src/world/finance.js#L2094)** — Een bevestigd Europees startbewijs verhoogt deze raming met € 4.300.000. De kas verandert nog niet. In een aparte afrekening levert een eerste groepszege in het hoogste toernooi € 4.300.000 + € 550.000 op. Een bekerzege in de derde ronde voegt € 30.000 × 3² toe. Samen € 5.120.000, ook na tweemaal verwerken. De twee andere Europese tarieven zijn 38% en 19%, afgerond op duizenden euro’s per onderdeel. In de finale geldt een titelpremie in plaats van de gewone winstpremie.

**[H-063 · Depot](../../../../src/world/loans.js#L121)** — Bij de huur met koopplicht voor Joel Doekhi betaalt PSV direct € 231.000 huursom en stort het € 1.796.000 in depot. Van € 3.592.000 koopsom resteert € 898.000 op dag 164 en € 898.000 later. De verplichting weegt vanaf het akkoord. Een depot houdt geld apart, een voorschot gaat naar de verkoper. Bij halveren van een oneven aantal duizenden euro’s krijgt de eerste betaling het extra duizendtal. Een gewone koopoptie laat de koop vrij. Bij een prestatievoorwaarde telt de uitslag mee. Zie ook [betaling en verval](../../../../tests/huurterug49.test.mjs#L18).

**[H-074 · Vervanging](../../../../src/world/finance.js#L2893)** — Vier gehuurde basisspelers gaan weg. Met vier verschillende plaatsvervangers mist AZ niemand voor de basis. Met [één reserve](../../../../tests/finance-plan.test.mjs#L46) blijven drie gaten. De geraamde jaarlonen zijn € 598.294 + € 280.569 + € 312.623 = € 1.191.486. Die schatting op basis van het loonniveau van de vertrekkers blokkeert geen geld. Je kunt met goedkopere spelers doorgaan.

## Van school tot basis

**[H-059 · Eerste contract](../../../../src/world/career.js#L1051)** — Bij 51% eigendom van Magdeburg tekent de aangestelde trainer pas na machtiging en alleen voor de eigen school. De machtiging vervalt bij intrekken, trainerswissel, jaarwisseling of verlies van zeggenschap. Het [akkoord met Philipp Zimmermann](../../../../tests/jeugdrecht31.test.mjs#L23) kost op dag 3 één keer € 19.000. Van € 2.479.000 blijft € 2.460.000. Intrekken wist een getekende overeenkomst niet.

**[H-068 · Instroom](../../../../src/world/career.js#L1182)** — Het aantal aanmeldingen hangt onder meer af van bereik, staf en reputatie. Voor de individuele waarde geeft leskwaliteit 0,60 een basis van 27 + 53 × (0,60 tot de macht 1,35) ≈ 53,59. In de proef met neutrale persoonlijke trekking komt er 0,31 voor deze lichting bij. De vier kenmerken worden daarna afzonderlijk afgerond en begrensd op 1–99. [Externe scholen](../../../../src/world/abroad.js#L98) gebruiken dezelfde formule, met een eigen opleidingsbasis. De dagelijkse begeleiding telt mee. Een investering op de laatste dag herschrijft eerdere lessen niet.

**[H-069 · Vier meetmomenten](../../../../src/world/career.js#L1326)** — Zimmermann begon op 70. Onze eerste waarneming op dag 1 en het eerste contract op dag 3 geven beide 70. Het [officiële debuut](../../../../src/world/deals/spelersloopbaan.js#L82) ontbreekt dan nog. Een ontbrekend cijfer blijft leeg. [Bij een latere waarneming](../../jeugd/README.md) kan de speler al zijn veranderd.

**[H-067 · Leeftijd](../../../../src/world/career.js#L238)** — Bij de start zijn 69 van 2.399 spelers bij speelbare clubs zeventien jaar, 2,88%. Bij alle 69 loopt het eerste contractjaar. De [eerdere meting](../../../leeftijdskansen-3.0.md) had 69 op 2.397. Nieuwe leerlingen moeten nog een baan vinden. De [beslissing om te stoppen](../../../../src/world/deals/spelersontwikkeling.js#L270) weegt onder meer leeftijd, gebruik en terugval. Deze ene start zegt weinig over de latere pensioenleeftijd.

**[H-066 · Voorgeschiedenis](../../../../src/world/career.js#L305)** — Boaz Kuipers is 35. De trekking schat zijn begin op 16,524 jaar en zijn gespeelde aandeel, inclusief zijn huidige rol, op 11,119%. Dat geeft afgerond (35 − 16,524) × 1.260 × 0,11119 = 2.588 ervaringsminuten en nul officiële minuten. De schatting blijft bij laden en overstappen staan. Ze telt mee voor vertrouwdheid met tegenstand en geeft geen extra slijtage.

**[H-070 · Scoutreis](../../../../src/world/career.js#L1942)** — Bij [één scoutplaats](../../../../src/world/career.js#L2217) en bereik 0,3066 duurt de binnenlandse zoekopdracht zonder assistent afgerond 7 × (1,28 − 0,74 × 0,3066) = 7 dagen. Op niveau 1 kost dat 1,35 × (€ 180 + € 35 + 7 × € 15) = € 432. Elke drie effectieve niveaus boven 1 geven een extra plaats. Annuleren geeft de plaats vrij zonder terugbetaling. De [computerclub](../../../../tests/scouting49.test.mjs#L360) deed twee gerichte bezoeken na elkaar, dagen 8–14 en 16–22, elk € 305. Een leeg rapport kan dus ook geld kosten.

## Training en spelen

**[H-064 · Extra training](../../../../src/world/training.js#L375)** — Milan Hoekstra verdient € 9.800 per week. Twee weeklonen afgerond op duizenden euro’s kosten € 20.000, met een minimum van € 8.000. Het blok loopt van dag 3 tot dag 31 met elke vier dagen een oefening. Rust, wedstrijden en uitval kunnen lessen kosten. Je betaalt één keer voor het blok. Een les [vervangt gewone oefentijd](../../../../src/world/deals/spelersontwikkeling.js#L187).

**[H-065 · Nieuwe uitdaging](../../../../src/world/deals/spelersontwikkeling.js#L198)** — Bij 900 minuten tegen niveau 69 met een vaardigheid van 65 is de ervaringsfactor zonder voorgeschiedenis 1 − exp(−900/650) ≈ 0,750. Na 2.600 vergelijkbare minuten is het 0,483. Bij tien punten verschil met de vroegere tegenstand telt de helft van die ervaring mee en wordt het 0,559. Het betreft één factor in de jaarontwikkeling. Aanleg, oefentijd, leeftijd en groeiruimte wegen daarnaast mee. Een fractie van een winstpunt geeft een kans op afronding omhoog.

**[H-075 · Letsel](../../../../src/world/deals/spelersontwikkeling.js#L210)** — Gemiste oefentijd telt al mee. Een diagnose van 19 dagen geeft geen extra letselterm. Bij 20 dagen is die ln(1 + 1/90) ≈ 0,01105. Dat verhoogt afhankelijk van weerbaarheid en vaardigheid de kans op verlies. Het kost geen vast aantal punten. Een eerdere diagnose telt het volgende jaar niet nogmaals mee. [Herstel en terugval](../../../../tests/training49.test.mjs#L318) kunnen wel doorlopen.

**[H-071 · Trainerswissel](../../../../src/world/player-dialogue.js#L526)** — Na één van drie duels met 45 van 90 inzetbare minuten is het aandeel 50%. Bij vertrek van de trainer sluit dit persoonlijke plan één keer. De [clubafspraak om te verlengen](../../../../tests/loopbaan49.test.mjs#L91) behoudt de oorspronkelijke ondertekenaar. De getekende premie van € 3.000 per doelpunt blijft na laden gelden.

**[Wat merk je op het veld?](../../../../src/core/players/vaardigheden.js#L158)** — Kracht 60, precisie 70, massa 75 en conditie 65 geven [gemiddeld](../../../../src/core/players/aanleg.js#L24) 67,5 en dus rating 68. Bij 64% fitheid blijft √0,64 = 80% van de maximale startsnelheid over. Dat geeft 552,192 veldeenheden per seconde. De [richtlijn](../../../../src/core/aim-guide.js#L7) meet op volle kracht 23,5% van die waarde, ongeveer 130 veldeenheden. De balbaan hangt ook af van botsingen en de stand op het veld.

## Koop en huur

**[H-073 · Vraagprijs](../../../../src/world/prices.js#L518)** — Go Ahead opent bij FC Twente op € 205.000 voor Teun Bos. De verkoper vraagt € 397.000 ineens. [Bij spreiden](../../../../src/world/prices.js#L454) is de opslag hier 4% × (0,618 + 0,4) = 4,072%. Afgerond op duizenden euro’s vraagt Twente dan € 413.000. [Beide kopers](../../../../tests/laagbod49.test.mjs#L6) krijgen op die lage opening geen tegenprijs. Bij een [aparte berekening](../../../../tests/biedruimte42.test.mjs#L16) met een vraag van € 2.180.000 koos de computer € 1.932.000 zonder en € 4.379.000 met concurrentie. Een haalbare afkoopsom kan de opening bepalen. De verkoper kan bij een [onredelijk bod](../../../../src/world/incoming.js#L95) uitdrukkelijk bezwaar maken of gewoon weigeren. De koper krijgt geen inzage in de geheime grens.

**[H-072 · Loonruimte](../../../../src/world/loans.js#L1018)** — In het laatste contractjaar eindigt de huur hier halverwege het seizoen. 26 weken × 50% × € 3.300 = € 42.900. Bij € 1.000 ruimte per week blijft € 16.900 ongedekt. Bij nul ruimte en ook bij een bestaand tekort van € 5.000 per week is de extra druk € 42.900. De [beoordeling van alternatieven](../../../../tests/huurverschil49.test.mjs#L17) telt een al onhaalbare kandidaat niet als gemiste kans.

**[H-076 · Eerder terug](../../../../src/world/loans.js#L1175)** — Controleer het recht, de grond en het initiatief. Zonder passend recht is wederzijds akkoord nodig. Een bindende of voorwaardelijke koopplicht blokkeert deze gewone routes. Bij nieuwe betaalde huur tussen speelbare competitieclubs moet de verhuurder bij terughalen vóór de eerste officiële inzetkans de volle huursom teruggeven. Voor Wout de Vries is dat € 426.000 plus € 2.000 opzegvergoeding. Bij gezamenlijk akkoord op verzoek van de verhuurder vervalt die € 2.000. Na een inzetbare bankbeurt geldt hier ‘geen teruggave’. Dan betaalt de eenzijdig opzeggende verhuurder € 2.000.

Bij een [ander contract](../../../../tests/huurafrekening49.test.mjs#L55) van € 54.000 met [teruggave over de restduur](../../../../src/world/loans.js#L1206) is op dag 86 van 172 nog € 27.000 over. De eenzijdige opzegger betaalt € 2.000. De huurder ontvangt daardoor € 29.000 bij terughalen of € 25.000 bij terugsturen. Bij restduur telt het deel van de betaalweken dat over is, afgerond op de euro. De [bevestiging](../../../../src/ui/career/huur.js#L258) toont de betaling tussen de clubs en de eigen kas. De [schermproef](../../../../tests/huurwaarborg49.py) blijft een afzonderlijke controle. Bij oude contracten geldt de [oorspronkelijke afspraak](../reactie/waarborg334.md).

## Controle en grenzen

[Controleprogramma](../../../../tools/rekenen339.mjs) voor 41-23, met startwaarde 23901 en voor de depotproef 123. Draai `node tools/rekenen339.mjs` vanuit de gebouwde bronmap. Met `SSL_SITE` kan ook een afzonderlijke bundel worden gelezen. Voor bedragen rekent de kern in duizenden euro’s. De [kasafronding](../../../../src/world/finance.js#L16) is tot op één euro. Afwijkende prijsstappen staan hierboven bij de berekening. Niet-afgeronde waarden worden in de voorbeelden soms verkort weergegeven.

Alle 33 afzonderlijk geselecteerde controles slaagden, waaronder 17.168 [combinaties van huursommen en datums](../../../../tests/huurafrekening49.test.mjs#L32) en [afwijzen als onredelijk](../../../../tests/laagantwoord49.test.mjs#L30). De [marktvergelijking](README.md) behandelt de toegang tot gesprekken. De voorbeelden meten niet hoe vaak de computer zelf voor een bepaalde aanpak kiest. Voor 40-01 vult dit de [eerder onderzochte gewichten en grenzen](../grenzen/regels.md) aan. Een volledige inventarisatie van alle beslisregels en hun samenspel valt buiten deze proef.

<details>
<summary>De 33 geselecteerde controles herhalen met Bash</summary>

Stel voor een losse bundel ook hier `SSL_SITE` in. Enkele tests starten met een bewaarde selectie of veranderen de invoer gericht. De berekening zelf gebruikt de gekozen rekenkern. De schermproeven en een volledige loopbaan vallen buiten deze selectie.

```bash
node --test --test-concurrency=1 \
  --test-name-pattern='Eenzelfde eerste profcontract|Verkoop kan een ingetrokken jeugd|reserve van jaar vier|Vaste deelnemer en debutant|09-06, 17, 20, H-064|H-066|09-09, 10, 11, 12, 14, 15, 23|vroege of late doorbraak|alleen de actuele begeleiding|H-071 en 10-07|H-072|H-073|Vier gehuurde basisspelers|Meerjarenplan|PSV kan bij herhaald|Geen inzetbare minuten|Garantie op speeltijd|Terugsturen, opzegvergoeding|12-19/37|leeg rapport kost één reis' \
  tests/{jeugdrecht31,herstel44,training49,doorbraak,loopbaan49,huurverschil49,laagbod49,finance-plan,huurwaarborg49,huurafrekening49,scouting49}.test.mjs

node --test --test-concurrency=1 \
  --test-name-pattern='Biedruimte · bij dezelfde speler|echte afwijzing als onredelijk|gewone weigering houdt|Geen verwijt bij|Een eigenaar reageert uitsluitend|Een blessure verandert de afweging|Iedere dag van de gewone|iedere dag van de gewone|eerste gelegenheid op de bank' \
  tests/{biedruimte42,laagantwoord49,huurafrekening49,huurwaarborg49}.test.mjs
```
</details>

## Controle na de wijziging van de opstelling

De [achttien berekeningen op 2dfb8903](cijfers343.json) leverden behalve de versieaanduiding dezelfde uitvoer op als op f134624d. De twee reeksen met 25 en 8 gerichte toetsen slaagden ook op deze versie.
