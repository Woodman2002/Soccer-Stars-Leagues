# Wanneer zoekt een club een extra wissel?

**Zeven is de basis voor de planning.** Vijf spelers kunnen spelen. Met twee reserves kan een club gedurende een wedstrijd wisselen. Blessures, schorsingen, een interland, terugkeer na korte huur, drukte op de kalender en een dreigend vertrek veranderen de dekking. Wie weinig middelen heeft, kan een vacature laten bestaan. De bond blijft de vijf inzetbaren en de overige eisen controleren.

## Wat er fout kon gaan

De berekening gebruikte een onafgeronde streefwaarde. Na afronden zag je bijvoorbeeld zeven terwijl de club in haar besluiten met minder rekende. In vier beginstanden met elk 272 clubs viel het doel 36 keer onder zeven voor de huidige selectie en 139 keer voor de volgende zomer. Bij een herhaling met telkens zes spelers zagen alle 1.088 clubs al dat de bank te smal was. Bij 74 kwam de berekende druk echter niet overeen met zelfs maar één volledige vacature.

Bij de [aangepaste beoordeling](../../../src/world/recruitment.js) valt het planningsdoel in beide perioden nergens onder zeven. In 1.014 van de 1.088 proeven met zes spelers ligt het doel hoger dan zeven. Dat aantal was ook vóór de wijziging 1.014. Het bestaande onderscheid tussen clubs die meer of minder ruimte nodig hebben is behouden. Een korte huur dekt uitsluitend de periode tot de terugkeer bij de werkgever. De risicoberekening telt alleen nog een actueel bod bij de juiste club. [De grensgevallen](../../../tests/bankpeildag49.test.mjs) bevatten ook de terugkeerdag zelf.

## Drie nieuwe transferzomers

De [standen](standen.csv) vergelijken dezelfde drie starts in afzonderlijke processen, per helft 120 seconden, met een werkloze trainer en alle clubs onder eigen beleid. De [verschillen per club](verschillen.csv) bevatten ook clubs die evenveel spelers hebben maar andere namen of kasstromen. Dag 18 is de ochtend direct na de inschrijving. Dag 27 sluit de eerste marktperiode af. Het gaat om verschillende tussenversies van 3.0 vóór de nieuwe clubafspraken. Een gewijzigde eerste transfer kan later andere bieders raken.

| Moment | Versie | Minder dan zeven inzetbaar | Precies zeven | Meer dan zeven |
|---|---|---:|---:|---:|
| Na inschrijving | Eerder | 5 | 68 | 743 |
| Na inschrijving | Aangepast | 4 | 69 | 743 |
| Na de eerste markt | Eerder | 3 | 74 | 739 |
| Na de eerste markt | Aangepast | 1 | 72 | 743 |

Alle 816 clubstarts per versie haalden de vijf inzetbaren op beide meetdagen. De vier aangepaste groepen met zes spelers zijn [dag voor dag gevolgd](dagboek.jsonl.gz), evenals de vijfde club die op de laatste marktdag een speler verloor. Op elk vast meetpunt zijn de namen, contracten, inzetbaarheid, kas, lonen en achterstanden van alle clubs vergeleken met de ongewijzigde proefuitvoer.

* Paris Saint-Germain raakte Bilal Rekik kwijt op dag 16. Met ruim € 48 miljoen in kas werden de dag erna 190 namen bekeken. Er ging een bod naar Óscar Sanz. Op dag 19 sloten Sanz en Bradley Diallo aan.
* Arsenal verloor Luke Bennett op dag 11. Op dag 17 stonden er 190 namen in de zoekronde en was ruim € 26 miljoen beschikbaar in de kas. Geen van die namen bleef die dag over als aankoop. Een dag later tekende Mattéo Leroy.
* Las Palmas en Málaga hadden op dag 17 allebei een lege kas. Ze bleven zoeken. Op dag 19 hadden beide clubs weer geld en wilden ze onder meer Lirim Dresevic. Hij tekende bij Las Palmas. Op dag 21 had Málaga ook een nieuwe speler, Raúl López.
* Monaco verloor Maxime Mendy op dag 26. Er was binnen deze meting geen volgende marktdag om het gat op te vullen.

Een lange lijst bekeken namen staat dus niet gelijk aan een reeks afgewezen biedingen. Ook de eerste bereidheid over loon en contract is geen toezegging van de verkopende club. De volledige seizoensontwikkeling en het aantal minuten op de bank zijn met deze zomerproef nog niet vastgesteld. De [analyse van tien eerdere jaren](../duur257/bank/README.md) behandelt daarnaast de situatie bij aanvang van latere seizoenen.

## Herhalen

De eerdere spelmotor had SHA-256 `edada7d1cd2ff8f4563662ce81ec09db203b1478a0dc86410d00afd85abcc988`. De aangepaste motor had `cf25d2c726b3659bf437028e3c33c8b2e20ca217bf16430a453c8545469cc5a9`. Gebruik voor de proef twee aparte bouwmappen.

```sh
for zijde in voor na
do
    export SSL_SITE="$BOUW/$zijde"
    node tools/bankdoel49.mjs
    for start in 23901 717 64113
    do
        node tools/bankstart49.mjs "$start" > "$UIT/bank-$zijde-$start.jsonl"
    done
done
python3 -B tools/bankstart49.py "$UIT" "$DOEL" 23901 717 64113
node tools/bankdag49.mjs "$UIT/bank-na-23901.jsonl" 'Paris Saint-Germain'
node tools/bankdag49.mjs "$UIT/bank-na-717.jsonl" Monaco
node tools/bankdag49.mjs "$UIT/bank-na-64113.jsonl" Arsenal 'Las Palmas' Málaga
```
