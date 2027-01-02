# Zoeken terwijl er al ruim voldoende spelers zijn

**Feirense begon uit eigen beweging aan een zoekronde met elf inzetbare spelers.** De club volgde dertien nieuwe kandidaten. Brescia, Cesena en Málaga betaalden elk voor een individueel scoutrapport met tien of elf spelers beschikbaar. Deze ochtend leverde voor die clubs geen koopbod op. In een andere, oudere carrière boden negentien clubs met een ruime selectie samen 38 keer een voorcontract aan.

## Wat deden de clubs zelf?

We hervatten één ochtend van seizoen 1, dag 41, na 256 gespeelde competitieduels. De [metingen per club](dag41.json.gz) gebruiken rekenkern `f5e7e4cf`. Van de 272 clubs kwamen er 271 voorbij de eerste uitsluitingen. Daarvan openden er 89 een zoekronde, alle zonder terugbelverzoek. De onderstaande acht hadden meteen ten minste tien spelers beschikbaar. Tien is hier een meetgrens van twee volledige vijftallen. Het spel gebruikt vijf als inschrijvingseis en zeven als vertrekpunt voor de wedstrijdselectie.

| Club | Inzetbaar | Kandidaten bekeken | Op de volglijst gezet of gehouden | Waarvan zonder actieve volgtermijn bij aanvang | Betaalde opdracht |
|---|---:|---:|---:|---:|---|
| Brescia | 11 | 25 | 25 | 7 | Pape Jakobs, Amiens, € 305 |
| Feirense | 11 | 41 | 13 | 13 | – |
| Málaga | 10 | 63 | 33 | 16 | Youssouf Petit, Paris FC, € 465 |
| Cesena | 10 | 48 | 13 | 3 | Lennart Krause, Fortuna Düsseldorf, € 430 |
| Darmstadt | 10 | 42 | 19 | 14 | – |
| ADO Den Haag | 10 | 37 | 13 | 1 | – |
| Vizela | 10 | 0 | 0 | 0 | – |
| Virton | 10 | 0 | 0 | 0 | – |

De 256 bekeken combinaties van club en speler resulteerden in 116 vastgelegde volgtermijnen. Een kandidaat bekijken kan al bij het doornemen van een bekende selectie. Voor elk van de drie opdrachten hebben we de afschrijving in de kas gecontroleerd. De rapporten staan gepland voor dag 46 (Málaga en Cesena) en 47 (Brescia). De speler of zijn werkgever hoeft op dit punt nog nergens mee in te stemmen. Een zoekronde kan ook leeg blijven. Vizela en Virton keken uitsluitend naar de huidige periode.

## Waar komt de vraag vandaan?

- **Directe inzetbaarheid.** Valencia had zes van zijn zeven spelers beschikbaar. Dat activeerde een controle. Bij de eerstvolgende wedstrijd rekende de trainer weer op zeven. Met de verwachte belasting kwam de gewenste bezetting op 7,72. Voor de inschrijving ontbrak niemand. Valencia betaalde € 500 om Florian Traoré van Nice te beoordelen. Een echt tekort is afzonderlijk beproefd bij [Fortuna Sittard met vier spelers](../../duur257/huurinstap/vervolg/README.md). De club sprak drie kandidaten die er wilden spelen. Zelfs de laagste huursom van € 1.000 paste niet in het jaarbudget. In die proef gold rekenkern `a8fadd22`.
- **Vooruitkijken zonder tekort.** Bij Feirense ging de gewone marktronde voorbij. De trekking van 0,94656 lag boven de grens van 0,05408. Ook de bezetting gaf geen aanleiding voor een verplichte controle. De afzonderlijke planning voor de toekomst sloeg wel aan. Eén mogelijk vertrek telde mee in `advanceSearch14`, de berekende druk door het aantal spelers was nul. De kans op die eerste planningsstap was deze dag 1,80%. Ook de vervolgstap slaagde. De geleende Maximilian Fischer (64,03 in de rangschikking van de trainer) viel uit de prognose. Miguel Gonçalves (49,05) was zijn eerste beschikbare achtervanger. Feirense zocht onder meer naar een Anker en zette Freddie Thompson tot en met dag 55 op de lijst. We kunnen geen individuele kandidaat exclusief aan de plaats van Fischer toeschrijven.
- **Bank en aflopende afspraken.** Brescia had nu geen vacature. Voor twee gehuurde basisspelers rekende de club bij terugkeer naar hun eigen club op twee verschillende vervangers. Pietro Marchetti (58,55) werd vergeleken met Nicolò Giordano (49,77), Simon Tchakounté (53,31) met Máximo Ledesma (49,19). Hun prioriteiten kwamen uit op 3,28 en 2,63. Twee andere contracten liepen af. Rekening houdend met individuele vertrekrisico's én getekende rechten verwachtte de club in de huidige analyse een bezetting van 5,16 tegenover een toekomstige behoefte van 7,65. Het verschil van 2,48 is een gewogen reservebehoefte. Het is geen voorspelling dat precies twee spelers vertrekken.
- **Tactiek.** De trainer vergelijkt per kenmerk het niveau van de vijfde speler met het gemiddelde van de gekozen vijf. Zijn voorkeur telt vijf punten extra en bij uithoudingsvermogen weegt ook de belasting mee. Málaga gaf de voorkeur aan precisie, maar kwam daar inclusief die vijf punten op slechts 0,20 tekort. Bij massa was dat 1,40. Het gezochte profiel werd Anker, waarvan er één in de verwachte groep zat. Cesena zocht een Afmaker en Brescia een Regisseur. De club verdeelt een begrensd aantal contacten over de posities, de bank en kansen op versterking. Andere profielen blijven bereikbaar.
- **Financiën en keuzevrijheid.** ADO had € 291.355 in kas en € 1.715 per week aan loonruimte. De volledige begrotingstoets van Leo Heikkinen strandde toch bij een voorgesteld loon van € 500 per week. Bij Aurélien Gauthier slaagde die stap bij € 510. Zijn sportieve meerwaarde van 0,69 woog vervolgens onvoldoende op tegen 4,01 aan nadelen. Bij Málaga lukte de persoonlijke doorrekening voor Dominik Müller (€ 790 per week) en Paul Berger (€ 1.375). Inclusief transfersom en contract raamde de club de kosten op € 301.003 en € 392.708. Na weging van onder meer geld, benutting en risico bleven scores van −2,30 en −1,14 over. Beide vielen af. Bij Brescia wilde Diogo Monteiro zelf nog geen afspraak voor volgend seizoen maken omdat hij stoppen overwoog.

De [zoeklogica](../../../../src/world/recruitment.js) neemt in `coverPlan42` het grootste van het actuele tekort, de gewogen toekomstige behoefte en het tekort bij inschrijving. Zo telt één vacature eenmaal. In `recruitmentNeed` bepaalt de som van eerdere vertrekrisico’s hoe ver de trainer op de bank moet kijken. De prioriteit is het individuele risico maal één plus de natuurlijke logaritme van één plus het positieve niveauverschil. Voor de echte zoekverdeling bij vooruitkijken gebruikt de club de opnieuw berekende groep uit `opening14`. De huidige rangschikking en de latere rangschikking staan apart in de gegevens. De [persoonlijke en financiële toets](../../../../src/world/deals/ondertekening-en-inzet.js) en de [betaalde observatie](../../../../src/world/career.js) zijn afzonderlijke beslissingen.

## Leidt interesse ook tot echte aanbiedingen?

In [carrière 257, seizoen 1](voorcontracten.csv.gz) deden clubs uit de acht landen tussen dag 86 en 163 samen 231 daadwerkelijk ingediende voorcontractbiedingen, voor 230 verschillende combinaties van club en speler. De laatste bekende selectie telde bij 97 biedingen minstens tien spelers. Bij 46 daarvan koos de speler voor de club en 45 stonden er ook bij de volgende seizoensopening. Het resterende geval, de 37-jarige Youssef Belkacem bij Charleroi, staat in de lijst met gestopte spelers.

Er is een striktere vergelijking mogelijk voor 63 biedingen met aanvullende contractoverzichten van beide omringende peildagen. Bij 38 daarvan hadden negentien biedende clubs exact dezelfde spelers in het laatst bekende rooster en op beide peildagen, met beide keren minimaal tien spelers zonder blessure, schorsing of interlandverplichting. Van die 38 biedingen werden er 17 gekozen en alle 17 spelers stonden in de volgende openingsselectie.

| Club en bezetting op dag 84 en 98 | Dag | Voorcontract aangeboden aan | Per week | Tekengeld | Beslissing op dag 87 |
|---|---:|---|---:|---:|---|
| Cesena, 13 spelers | 86 | Jordan Baker, Middlesbrough | € 2.400 | € 15.000 | Drie jaar, aanwezig in seizoen 2 |
| Málaga, 12 spelers | 86 | Borja Vidal, Osasuna | € 3.150 | € 29.000 | Málaga niet gekozen |
| Málaga, 12 spelers | 87 | David Sanz, Osasuna | € 3.900 | € 37.000 | Eén jaar, aanwezig in seizoen 2 |

Cesena had drie gehuurde spelers en één aflopend eigen contract. Málaga had van beide één. De extra peildagen bestrijken slechts een deel van de clubs. Ze bevestigen de breedte rondom het bod, niet de beschikbaarheid op de precieze bieddag. Deze historische versie `b361f12f` en de nieuwe ochtend zijn afzonderlijke metingen. Ze geven geen frequenties voor de hele huidige competitie en leggen geen verband tussen het volgen van een speler in de ene carrière en de komst van een andere speler in de andere carrière.

## Herhalen

Voer vanaf de projectmap met de bewaarde rekenkern en de bijbehorende oorspronkelijke archieven uit.

```sh
node tools/zoekvraag327.mjs ../scratch/controle327/kracht/dist/site ../scratch/controle327/loop/onderzoek41.v8.gz | gzip -n > /tmp/dag41.json.gz
python3 -B tools/zoekvraag257.py ../scratch/controle257/dist /tmp/voorcontracten.csv.gz
```

[De ochtendproef](../../../../tools/zoekvraag327.mjs) leest de oorspronkelijke stand uit versie `8a53ebac` met startwaarde 23901. Het programma controleert de SHA-256 van stand en rekenkern, registreert de beslissingen in het geheugen en hervat een tweede kopie zonder waarnemers. De volledige wereld als JSON gaf tweemaal dezelfde SHA-256 (`3fa23aae…`). Alle 89 beoordelingen staan in `selected`. Per club bevatten `nu` en `straks` de berekende behoefte, `plaats` de speler, sterkte, risico, vervangersterkte en prioriteit. In `volgen` staan speler, naam, score, einddag, kenmerk en vorige einddag. `opdracht` bevat speler, naam, club, clubnaam, opleverdag en euro’s. `toets` registreert de persoonlijke doorrekening en `afweging` de sportieve waarde, aftrek en uitkomst gevolgd door de transfersom, geraamde kosten en ongedekt bedrag in euro’s.

[De historische controle](../../../../tools/zoekvraag257.py) vertrekt van de openingsselectie en verwerkt de opeenvolgende roosters uit `season-1-events.jsonl.gz`. Op dag 27 komen de spelers bij alle 272 clubs overeen met `season-1-after-window.json.gz`. Het programma koppelt ingediende `pre-offer` aan de eerstvolgende `pre-decision` waarin de biedende club voorkomt, controleert de opening en de gestopte spelers in seizoen 2 en vergelijkt de roosters met de contracten uit `wacht-1-84` tot en met `wacht-1-164`. De strikte groep is terug te vinden met `exact=True`, `ready_before>=10` en `ready_after>=10`.

