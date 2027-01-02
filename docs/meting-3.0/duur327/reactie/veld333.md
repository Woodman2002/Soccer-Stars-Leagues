# Waarom Real Madrid van MVV kon verliezen

**Het verschil is al zichtbaar bij 0–0.** In 128 wedstrijden nam Real 72 keer de eerste beurt in open spel en scoorde daaruit twintig keer. MVV kreeg 56 zulke beurten en scoorde viermaal. Beide ploegen trapten 64 keer af. Bij veertien duels moest de aftrap over, waardoor de eerste beurt in open spel anders kon vallen. Real won 125 duels, speelde tweemaal gelijk en verloor één keer.

## Zelf proberen

Open **Oefenveld → Kracht of precisie?** Beide spelers hebben niveau 69. Bij de eerste zijn kracht en precisie 98 en 40, bij de tweede andersom. Kies **Doe voor** en wissel tussen de banen van **Kracht** en **Precisie**. Probeer daarna je eigen schot.

1. Bij **Verre bal** komt de sterke schijf tot een doelpunt. De precieze schijf haalt de bal niet.
2. Bij **Smalle opening** raakt de sterke schijf de bal. De precieze schijf scoort. Let op de kleinere hoekstap.
3. Vink **Verdediger in de schotlijn** aan. In beide voorbeelden missen beide spelers de bal. Ook de ligging van die verdediger telt. Bij een kopse botsing op een afzonderlijk [testbord](../../../../tests/schotproef49.test.mjs) ging de bal er juist in.

De proef volgt per tijdstap de gewone wedstrijd. Bij **N-16** zijn de verschillen zichtbaar en herhaalbaar. Hoe fijn het richten op een echt toestel voelt, blijft zonder menselijke speelproef open.

## Wat de tegenstander doet

**Roda JC, 058 en 05-20.** Speel een los duel tegen TOP Oss en daarna tegen Ajax. Kijk vóór de aftrap ook naar de vrije terugweg langs de band. In de proef hielden we heel Roda, de beginposities van de eigen vijf en de bal gelijk. Melle Mulder speelde met 25% inzet. De bal kwam beide keren op (517,3, 249,4). Daan Veenstra van TOP koos voor controle. Koen Verhoeven van Ajax scoorde via de band. Een tweede aftrap met een andere richting en 50% inzet leidde tegen beide clubs tot een antwoord zonder doelpunt. De tegenstanders stonden verschillend opgesteld. Harder spelen biedt geen vaste oplossing.

De computer kan [afschermen of terugspelen](../../../../tests/ruimtekiezen49.test.mjs) en reageert op de stand. Roda koos tegen Ajax bij gelijke stand op 27 van 40 gemeten borden voor afsluiten. Laat bij achterstand koos Roda op alle twintig borden voor druk zetten, met vijf pogingen. De [bredere proef](../../veld/richten/README.md) laat ook gemiste kansen en verkeerd ingeschatte counters zien.

| Ploegen | Duels | Winst, gelijk, verlies van de eerste ploeg |
|---|---:|---:|
| Real–MVV | 128 | 125, 2, 1 |
| Real–Barcelona | 128 | 60, 4, 64 |
| Roda–Helmond | 128 | 75, 22, 31 |
| Roda–Ajax | 128 | 16, 9, 103 |
| Roda–TOP, los | 128 | 63, 26, 39 |
| Roda–TOP, kwaliteiten 73–67 | 320 | 169, 29, 122 |
| Dezelfde groep met 70–70 | 320 | 150, 28, 142 |
| Dezelfde groep met 67–73 | 320 | 121, 28, 171 |

De eerste vier rijen combineren 64 losse duels en 64 duels met carrièreselecties. Onderaan veranderen de vier vaardigheden van iedereen, ook op de bank. Trainers en onderliggende selecties blijven per groep gelijk. Bij [vaste aftrapposities](../../vast.md) hield de sterkere kant ook voordeel. Beide veldkanten en aftrappers tellen mee. De vier varianten van een start zijn onderling afhankelijk.

## De ene nederlaag van Real

**G-04, 707–709.** Start 23903, twee helften van 120 seconden. Reals vijf hadden 92, 92, 92, 91 en 96 tegen 42, 41, 45, 43 en 40. De trainers hadden niveau 67 en 45. Beide clubs hadden vier reserves. Real kreeg negen pogingen tegen drie, vier tegen twee op doel en 2,500 tegen 1,533 xG.

- Real begon met druk zetten en een gecontroleerde aftrap van Castillo. Bij beurt 3, 5 en 19 ging het geplande schot op een kopie erin. Alleen de werkelijke hoek invoeren was al genoeg om te missen.
- Janssen scoorde voor MVV via de band op beurt 14. Bij 56:12 verving MVV hem door Wilson om af te sluiten. Real wisselde niet. Hernández maakte op beurt 25 met 88,9% fitheid gelijk.
- Bij 85:25 week de snijbal van Díaz met 92,6% fitheid één richtstap af. Eigen doelpunt, 1–2. Real trapte weer af. De Boer van MVV miste op de laatste, 39e beurt een kans van 0,550 xG.
- **Andere keuze op precies hetzelfde bord.** Op beurt 37 kreeg Real op een kopie de tweede zet uit de eigen eindselectie. Dezelfde berekening van de uitvoeringsfout bleef gelden. Na die beurt stond het 1–1 en na veertig beurten nog steeds. Bij de oorspronkelijke keuzes met alleen de andere aftrapper won Real 5–0.

Hierdoor is de verrassing te herleiden tot speelkeuzes, positie en uitvoering. Het bewijst geen vaste kans op een stunt. In [35.565 oudere competitieduels](../veld.md) won de sterkere basis na fitheid 18.093 van 35.099 ongelijke duels. Ook met een volle bezetting kon Club Brugge achterblijven. Een andere trainer verbeterde het saldo in 38 van 84 paren en verslechterde het in 40.

## Hoe de uitslagen ontstaan

**701–704 op het veld.** De [keuze](../../../../src/core/ai.js) kan met de stand veranderen. De [uitvoering](../../../../src/core/execution.js) trekt pas daarna een reproduceerbare afwijking, met spreiding volgens precisie, fitheid en tijdsdruk. [Na loslaten](../../../../src/core/match.js) telt een geldige treffer uit de balbaan. Rechtstreeks uit de aftrap scoren mag voor geen van beide ploegen. Bij 768 [vergelijkingen](../../../../tests/reeksen49.test.mjs) bleef dezelfde invoer gelijk uitpakken na wijzigingen in stand, reputatie en voorgeschiedenis. Een vrije lijn bleef tachtig keer achtereen raak. Geen aanwijzing in deze routes voor een uitgeschreven verloop, afgedwongen uitslag, clubbonus of verborgen achterstand. Reglementair verstek en beslissingen buiten het veld zijn afzonderlijke vragen.

**710–712.** Oostende–Boavista eindigde bij start 23901 na 48 zetten in 0–0 ondanks 1,475 tegen 0,008 xG. Op beurt zeven miste Bamba een kans van 0,900. Bij dezelfde hoek met de geplande kracht scoorde hij op de kopie. Wisselen van kant of aftrapper leverde 0–1, 0–4 en 0–1 op.

In de twee oudere carrières waren er 116 verschillende competitiescores, 153 keer 0–0 en 1.913 duels met minstens tien goals. Met beide basisploegen na fitheid onder 60 viel gemiddeld 3,32 goal per duel, met beide vanaf 80 gemiddeld 7,84. Bij de [losse duels](../../veld/video/README.md) speelde Oostende–Boavista 32 van 128 keer 0–0. Bayern–Barcelona kwam 55 van 128 keer op minstens tien goals. Beide uitersten hangen samen met bereik en de hoeveelheid grote kansen. Of die hoge frequentie bij topteams passend is, blijft een afzonderlijk oordeel bij **710**.

## Controle

[veld333.mjs](../../../../tools/veld333.mjs) telt 2.752 bewaarde duels met wedstrijdmotor `12300f64`. Met carrièremotoren `f3a7e5e3`, `28e020da` en `28a89cf1` zijn de vier Roda-antwoorden en acht volledige duels opnieuw uitgevoerd. Alle vier bewegingssporen van Real–MVV en de scores en xG van Oostende–Boavista kwamen overeen. Zonder de twee lokale archiefmappen vervalt alleen de extra telling over twintig oudere seizoenen.

```bash
node tools/veld333.mjs ../scratch/controle{121,257}/dist/sim-23901-20
node --test --test-concurrency=1 tests/{niveau49,cijfers49,reeksen49,ruimtekiezen49,schotproef49,achterwand49,aftrap-lab,club-reading,opposition,tactics,bankkeuze}.test.mjs
```

Alle 72 tests slaagden. Ook de drie [eerder gekozen reeksen tegen Helmond](../../veld/helmond/README.md) gaven bij herhaling met deze versie weer 1–1, 2–2 en 2–5. Enkele alternatieven en in de omgekeerde partij de slotposities weken af. De oude 0–4 kwam uit een onjuiste proefopstelling. Terminalinvoer en spelberekeningen geven geen menselijke beoordeling van de bediening.
