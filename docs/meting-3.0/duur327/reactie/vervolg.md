# De tweede keus van de verliezende huurclub

**In dezelfde ronde is de gemiste tweede kans hersteld.** Ook op de laatste marktdag kan Lyon nu Soumah huren als Fulham voor Oliveira wint. Zonder ander haalbaar dossier kan een club alsnog meedingen. Het verschil tussen vandaag beslissen en morgen antwoorden bleef in deze versie bestaan.
In de [volgende proef met bedenktijd](bedenktijd.md) is ook de keuze van de automatische verhuurder onderzocht en aangepast.

De [oorspronkelijke meting](README.md) op `329f5983` blijft staan. Deze [nieuwe korte proef](slot.json) en [zomermeting](slotzomer.json) gebruiken `7a57192c`. De vergelijking speelt dezelfde afhandeling op kopieën opnieuw met `5754cbaf`, de versie vóór de aanpassing van de beslisronde. De marktroutines voor aankopen verschillen ook tussen beide versies. Per dossier controleren we daarom eerst of de concrete huurvoorstellen, bedragen, scores en oorspronkelijke winnaar onder hetzelfde menselijke beheer overeenkomen. Er verandert geen spelerswaarde of akkoord.

## De ochtend waarop de markt sluit

De gewone kalender van Sporting CP, startwaarde 23901, liep door tot dag 26. Op een kopie zijn naast de opdrachten van de andere clubs twee contactenlijsten toegevoegd bij clubs die zelf die ochtend geen huurorder hadden. Fulham kende Oliveira, Lyon kende hem ook en kon daarnaast Boubacar Soumah van Lille bespreken. Dit is een echte kalender met extra gesprekken. De clubs maakten zelf de voorstellen.

| Speler en huurder | Huursom eerste ronde | Loon voor huurder | Speeldoel |
|---|---:|---:|---:|
| Gustavo Oliveira, Fulham | € 537.000 | 0% | 82% |
| Gustavo Oliveira, Lyon | € 550.000 | 0% | 73% |
| Boubacar Soumah, Lyon | € 326.000 | 100% | 65% |

In beide versies wint Fulham de eerste vergelijking. In de oudere versie krijgt Sporting ook de aanvraag van Lyon voor Oliveira. Na herbeoordeling in de tweede ronde is dat € 17.000 en 100% van het loon, met een doel van 74%. Bij akkoord met Fulham blijft Soumah in Lille. In de nieuwere versie probeert Lyon eerst de resterende vrije naam. Het huurt Soumah voor € 326.000 met 100% loon en 65% speeldoel, zowel bij een trainer die direct Fulham kiest als bij automatisch beheer van Sporting. Het overeengekomen opzegbeding bevat halve teruggave en € 9.000 opzegvergoeding.

De kalender is ook echt doorgezet. De nieuwe aanvraag begint en eindigt op dag 26. De klok stopt diezelfde ochtend. Na het antwoord boekt Fulham € 537.000 af en Sporting hetzelfde bedrag bij. Op dag 27 is de markt gesloten. Oliveira staat bij Fulham en Soumah bij Lyon.

**Waarom de interne beoordeling bij verschillend beheer iets afwijkt.** De trainer van Sporting ziet die ochtend vier inkomende koopdossiers met uiterste dag 26, voor Oliveira, Castro, Silva en Fonseca. In de kopie met een werkloze trainer worden die persoonlijke berichten niet meegenomen. De dekking van de selectie telt daardoor voor 0,017277 minder mee in de beoordeling van het vertrek van Oliveira. De twee gegadigden krijgen dezelfde verschuiving. Bij een afzonderlijke controle met een lege inbox en dezelfde aangestelde trainer zijn de selectiedruk, verwachte vacatures, dekking en beide oordelen gelijk aan de automatische kant. Dit verklaart een verschil in informatie in de proefopstelling. Het rechtvaardigt geen aanname dat elke interne score bij het wisselen van kantoor gelijk is. In de oorspronkelijke proef was exacte gelijkheid van alle scores een eis voor een voorbeeld op dag 26. Die proef blijft afzonderlijk bewaard.

## Opnieuw op de eerste dag

- **Twee alternatieven.** Fulham krijgt de aanvraag voor Oliveira. Borussia huurt Karl Sow voor € 99.000 bij beide verhuurders. De [afzonderlijke tests](../../../../tests/huurconcurrentie49.test.mjs) toetsen ook weigering door Sporting en een mislukte uitnodiging. Een getekende huur van Sow wordt niet teruggedraaid.
- **Drie gegadigden.** Utrecht en Borussia verliezen allebei de eerste vergelijking met Fulham en willen allebei Sow. Utrecht krijgt hem. In de tussenversie `4727f257` ging Borussia's eerdere contact verloren. Nu mag Borussia opnieuw het oorspronkelijke voorstel doen. Sporting kan kiezen tussen Fulham en Borussia. Eén handtekening sluit het andere voorstel.
- **Zonder tweede naam.** Beide voorstellen voor Oliveira blijven apart te tekenen. De directe aanvraag door een menselijke huurder kan nog steeds vooraf tot een akkoord leiden.
- **Beginselecties met de kalender op dag 26.** In de oude proef met stilgezette selecties ging Oliveira naar Lyon. Monaco kreeg Legrand alleen bij een automatisch Sporting. Bij herhaling krijgt Monaco Legrand ook als de trainer van Sporting zelf voor Lyon kiest.

## Wat blijft er over de daggrens?

De eerdere [proef met uitstel](README.md#wachten-tot-morgen) is exact herhaald. Sporting kan tot morgen wachten en kiezen tussen € 583.000 van Fulham en € 639.000 van Borussia. Op beide dagen zijn de namen aangeleverd. De markt maakt de voorstellen. De invoer `later` in [de nieuwe uitslag](slot.json) komt volledig overeen met `delayed` in [de oude](kort.json).

Op dag 1 hebben we Borussia aanvullend ook Sow laten bespreken. Wanneer Sporting al op dag 0 tekende met Fulham, komt Sow op dag 1 in aanmerking voor € 98.000. Na een andere beslissing in de ronde wordt de prijs opnieuw berekend en huurt Borussia hem voor € 129.000. Wanneer Sporting nog niet heeft geantwoord, kan Borussia kiezen tussen Oliveira en Sow. Het kiest Oliveira. Bij het alsnog accepteren van Fulham blijft Sow die ochtend bij Valencia. Een aanvraag van gisteren levert geen exclusief recht op. De mogelijkheid om een dag te wachten kan daardoor nog steeds gevolgen hebben voor de andere huurclub.

Het gewone verloop zonder de extra contacten is apart gevolgd. De zelfstandige keuze van Real Sociedad en Monaco voor Malinowski op dag 20, beide beoordelingen, de keuze van Leipzig en de twee afzonderlijke antwoorden via het eigenaarskantoor komen exact overeen met `329f5983`. Eén markt geeft geen schatting van de frequentie van dit verschil.

## Herhalen

Het [meetprogramma](../../../../tools/huurreactie329.mjs) controleert de volledige hashes. De oorspronkelijke commando's blijven beschikbaar. Voor de aanvulling gebruikten we Node 24.22.3 en de twee uitgepakte sites.

```sh
export SSL_SITE=../scratch/controle327/laatste/dist/site
export SSL_BEFORE=../scratch/controle327/samen/dist/site
node tools/huurreactie329.mjs slot | cmp - docs/meting-3.0/duur327/reactie/slot.json
node tools/huurreactie329.mjs slotzomer | cmp - docs/meting-3.0/duur327/reactie/slotzomer.json
node --test tests/huurconcurrentie49.test.mjs
```
