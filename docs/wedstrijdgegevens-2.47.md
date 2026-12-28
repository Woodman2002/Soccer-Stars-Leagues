# Welke wedstrijdgegevens moeten blijven?

## Nulmeting en beslissing

Op 2.46.1, commit `912b1e1`, las ik vóór de aanpassing zowel het opslagpad als de lezers. De kalender, de competitiepagina’s en de uitslagen bieden ook bij wedstrijden van andere clubs **Cijfers** aan. In `ui/career.js` gaat `report` met het wedstrijdnummer naar `ui/fixture-report.js`, vervolgens naar `matchDetail` en `reportUI21` in `ui/statistics.js`. Daar wordt bij het openen ook `packed23` uitgepakt. De gebruiker kan onder meer de schoten, de onderliggende posities en de invloed van wissels bekijken. Alle **1.642** gemeten duels op de peildag uit de nieuwe nulmeting hebben zulke details. Het schrappen van die rapporten zou ook een trainer zonder club informatie kosten.

Daarom verandert de opslagvorm van het volledige analyserapport bij afsluiten van een duel. Een wedstrijd met film houdt ook het oorspronkelijke object. Voor nog te spelen wedstrijden, reglementaire uitslagen en uitslagen die bij de jaarovergang al een kortere archiefvorm krijgen, wordt geen extra rapport gemaakt. De berekening van de wedstrijd, de beoordeling van spelers en de jaarselectie blijven ongewijzigd.

## Grootte in de wereld

De nieuwe nulmeting gebruikt startwaarde 23901, seizoen 1, dag 112, 272 clubs, trainer zonder club, 20 per helft en exacte wedstrijden. Worker 2.46.1 heeft SHA-256 `9615739a94d8f3c3f18d468f69c62f5ccd5a33e4bc9a0b29d4f9762791e08e05`. Van de 2.202 vermeldingen zijn er 1.642 gespeeld. Voor het zuivere opslageffect zijn de rapporten van diezelfde stand op een kopie gelezen en in het nieuwe formaat geschreven. Alle overige wereldvelden zijn gelijk gehouden. De tabel meet UTF-8-bytes van `JSON.stringify` en daarnaast gzip op die JSON met Node 24, niveau 6. Het gaat om de spelwereld zonder de omhulling van een back-up. De ruimte van een browserdatabase en de snelheid op een telefoon vragen een aparte meting.

| Omvang in bytes | 2.46.1 | Met nieuwe rapporten | Besparing |
|---|---:|---:|---:|
| Hele wereld | 38.540.986 | 31.475.046 | 7.065.940 |
| Alle wedstrijden | 22.459.774 | 15.393.834 | 7.065.940 |
| Rapporten als één lijst | 19.653.589 | 12.588.129 | 7.065.460 |
| Hele wereld met gzip | 16.234.908 | 11.312.219 | 4.922.689 |
| Wedstrijden met gzip | 12.419.218 | 7.496.783 | 4.922.435 |
| Rapporten als één lijst met gzip | 11.574.505 | 6.626.179 | 4.948.326 |

Vóór de aanpassing bevatten 1.402 velden `packed23` samen 15.571.090 bytes en 240 velden `analysis21` samen 4.080.856. Die 240 waren hier allemaal knock-outduels zonder eigen film. De losse veldtelling telt per tekenreeks ook de JSON-aanhalingstekens, de lijst daarnaast komma’s en haken. De veldnaam `packed23` is twee tekens korter dan `analysis21`. Dit verklaart de extra 480 bytes verschil bij de volledige wereld. De eerder genoemde circa 41 MB en 17 MB zijn in deze stand dus niet de gemeten omvang. Bij een al bestaande carrière worden de oude rapporten bij openen niet massaal herschreven. De winst groeit met de nieuw gespeelde duels.

## Welke informatie leest welk systeem?

De paden hieronder zijn relatief aan `src/`. Aantallen en omvang betreffen de nulmeting. Ook velden die in deze stand leeg of afwezig waren, kunnen bij een ander spelverloop nodig zijn.

| Velden van een wedstrijd | Lezer en gebruik | Wat behouden blijft |
|---|---|---|
| `id, h, a, type, code, day, stage, group, ko, leg` | `world/career.js`, `world/competitions.js` en `ui/career.js` koppelen datum, tegenstander, competitie, ronde, plaatsing en heenwedstrijd aan de juiste uitslag | Alle 2.202 vermeldingen met de bestaande sleutels |
| `originalDay, postponedFor, aug16, source21, label21, tie21, pool21` | `world/international-duty.js`, kalender, beslissingsduels en `shared/history.js` herkennen verplaatsingen, datumstelsel, herkomst en wedstrijdsoort | Ook de zeven verplaatsingen en de optionele kenmerken |
| `sc, winner, resolution, outcome, aggregate, pens, kicks` | Stand, kwalificatie, tweeluik, prijzen, wedstrijdvenster en `shootoutReport` gebruiken eindstand, winnaar, doorslag en afzonderlijke strafschoppen | Alle uitslagen, waaronder acht series |
| `forfeit14, withdrawn22` | `world/emergency.js` en `ui/fixture-report.js` behandelen de reglementaire uitslag met reden en aantallen. `world/opposition.js` sluit deze duels uit | Bestaande aparte route zonder schijnstatistieken |
| `stats, expected, summary23, openingGrid` | `world/opposition.js`, `ui/statistics.js` en `world/season-record.js` gebruiken teamcijfers, xG, trainers, startvorm, uitblinker, grote kansen, reddingen, eigen goals, assists en het waargenomen beginraster | Direct beschikbaar voor alle 1.642 duels, zonder het detailrapport te openen |
| `goals, periods, changes` | `matchDetail`, scoreverloop, periodetabellen, wisselingen, rustplan en de tijdlijn van `ui/review.js` | 670.983, 290.614 en 469.612 bytes, inclusief namen, tijdstippen en volgorde |
| `injuries21, passLog21, skips21, performance` | Wedstrijdvenster en eerdere analyseweergaven gebruiken blessures, gepaste beurten en spelerscijfers. Bij afsluiten verwerkt `commitMatch` daarnaast de fysieke toestand in trainings-, medische en loopbaangegevens | Ook de 142 duels met blessureregistratie en één afzonderlijk prestatieoverzicht |
| `human22, trainers22, captains14, quick13` | `world/tactics.js`, `world/coach-record.js` en `world/deals.js` houden rekening met wie daadwerkelijk coachte. De uitslagweergave herkent oudere snelle duels. Voor het bewaarde aanvoerderspaar is alleen doorgeven naar het archief gevonden | Ook de 1.520 vastgelegde aanvoerdersparen blijven beschikbaar |
| `attendance, capacity, gate, sales9, prizes` | `world/finance.js`, `world/investment.js`, `world/facilities.js`, `ui/accounts.js` en `ui/continental.js` gebruiken kaartverkoop, bezoek, capaciteit, poortopbrengst en werkelijk toegekende premies | Onder meer 1.520 verkoopregels, 1.505 poortopbrengsten, 240 prijzengeldregels |
| `film21` | `ui/review.js` en `core/replay.js` reconstrueren gespeelde zetten en strafschoppen uit de opgeslagen aanvangsborden, actie, regels en controlewaarden | De filmvorm en fysica blijven gelijk. Er wordt geen nieuwe zet aan de AI gevraagd |
| `analysis21, packed23` | `ui/statistics.js` opent beide vormen. `shared/history.js` herstelt er oude overzichten uit. Ook `tools/xg-audit.mjs` en `tools/duels44.py` lezen beide. `ui/review.js` gebruikt het object bij een film | Het volledige rapport voor duels met of zonder film |

### In het rapport

Alles hieronder wordt door `core/match-stats.js` vastgelegd en door `ui/statistics.js` in het analysevenster gebruikt. Vóór opslag beslaan de gedeelde veldwaarden van de 1.642 uitgepakte rapporten samen veel meer ruimte dan de opgeslagen versies.

| Veld of veldgroep | Later nodig voor |
|---|---|
| `rows` met `s, i, id, name, start, motm, minutes, grade, parts` | Juiste ploeg, speler, basisplaats, uitblinker, ongeronde minuten en onderbouwing van het cijfer. Bij herstel van oude loopbanen gebruikt `hall32.sync` deze rijen ook voor namen, optredens, maand- en seizoenstotalen |
| `fit, load, startFit12, contacts12, impacts12, hurt` | Fitheid, inspanning en contactbelasting van de speler |
| `v` en `zones` | Tellers voor zetten, goals, eigen goals, schoten, xG, xA, voorbereiding, reddingen, onderscheppingen, blokken, onder meer bandspel en balverlies, plus zonefrequenties. Alle spelersrijen samen 8.453.912 bytes |
| `actions` | Nummer, ploeg, speler, helft, tijd, vertrekpunt, eerdere kansraming, type, doelpunt, dekking, blok en aangever. De volgorde verbindt 64.313 zetten met het scoreverloop en de detailgegevens. Samen 2.479.920 bytes |
| `extra23` | Toegang vóór en na een zet, kracht, bandcontacten, gebeurtenissen, balcontacten en baan, schijfposities en fitheid, proefwaarden van de kansmeting, eindtijd, vrije lijnen en onderschepping. Nodig voor grafiek, schotkaart, zones en details. Samen 14.185.638 bytes |
| `shapes23, opening23, pauses23` | Beginvorm, formatiewijzigingen met exacte coördinaten en pauzes met tijdstip. Alleen de vormwijzigingen tellen al 2.314.210 bytes |
| `version23, xgFrom11, duration, skips, subs` | Welke analysemethode, dekking van de kansmeting, duur, overgeslagen beurten en wissels van toepassing zijn |

## Bewaargrenzen en compatibiliteit

- `world/career.js` zet in `matchFor` de opname aan voor eigen club, bondsploeg en actieve eigenaar. In `commitMatch` blijft de volledige `analysis21` bij opgenomen wedstrijden staan. Nu krijgen ook niet-opgenomen knock-outduels hun volledige rapport via `packed23`. De losse beker in `ui/app.js` houdt zijn eigen `analysis21`. De toestand van een onderbroken livewedstrijd verandert niet.
- Het bestaande jaararchief bewaart detailrapporten voor de club, bondsploeg of actieve eigenaarsclub, beslissingsduels, play-offs en knock-outduels vanaf de halve finales. Van de films blijft volgens de bestaande regel één film per seizoen met voorkeur voor knock-out en daarna de meest recente. Andere gespeelde duels gaan als `compactResult` naar `scores`. De gegevens voor `scoreRecord` blijven gelijk, inclusief de twee delen van een tweeluik, financiële posten, teamcijfers en opening.
- De trainer en het analysecentrum zien via `world/opposition.js` maximaal zes eerdere geldige duels. Duels op de lopende speeldag blijven uitgesloten. Bij een nieuw seizoen komen ook `reports` en `scores` uit het vorige seizoen in aanmerking.
- `packReport23` schrijft `M1:` met base64. Kleine getallen en bekende veldnamen krijgen korte codes. Voor herhaalde reeksen van tien positiecodes worden gelijke posities gemarkeerd en de overige verschillen exact opgeslagen. Getallen buiten de exacte korte vormen behouden hun 64-bits waarde. Een onbekend veld, een niet rechtstreeks als UTF-8 te bewaren teken of een te grote structuur laat het hele rapport terugvallen op gewone JSON.
- De lezer begrenst M1 tot 262.144 bytes en 16 niveaus, controleert veldcodes, tekst, getallen, lengtes, verwijzingen en de rapportstructuur. De langste M1 in de meting telde 11.395 tekens inclusief voorvoegsel. Bij een onleesbaar rapport kan de uitslagweergave de bewaarde teamcijfers nog tonen. Importcontrole en opslagherstel zijn afzonderlijke controles.
- **2.47 leest oude gewone JSON en L1 én nieuwe M1.** Oude waarden worden bij openen niet opnieuw berekend. 2.46.1 kent M1 niet en kan de nieuw gespeelde M1-rapporten niet openen. Bewaar een oudere back-up als die versie nodig blijft.

## Verificatie

1. De gerichte omzetting van de dag-112-kopie leverde voor 1.642 van de 1.642 rapporten dezelfde uitgepakte JSON-waarde op. Alle 19.395 spelersregels en 64.313 zetten bleven gelijk. Ook de standaardweergave van `matchDetail` was per duel identiek, afgezien van het oplopende technische paneelnummer. De vergelijking betrof de HTML, zonder fysieke telefoon of handmatige bediening van alle filters.
2. De compacte archiefregel was voor elk van die duels gelijk. Na verwijdering van uitsluitend de herstelbare loopbaanindexen op twee werkkopieën leverde `hall32.sync` dezelfde historie met 2.606 namen en tabellen voor 46 competities op. Voor alle 272 clubs waren de 1.556 recente observaties en bijbehorende openingsrasters in de tactische voorbereiding gelijk. Buiten de beide rapportvelden zijn de werelden eveneens volledig vergeleken.
3. `node --test tests/wedstrijdgegevens.test.mjs` draait zes controles met onder meer vaste uitvoer van de oude L1-schrijver, beschadigde gegevens, grote positiecodes, klokfracties en namen. Een eigen duel met film wordt na gestructureerde kopie en na JSON voor iedere zet op eindbeeld en fysicacontrolesom getoetst. Een uitwedstrijd van twee andere clubs en een bekerduel worden via de echte rapport- en archieffuncties geopend. Op de nulversie slaagde de filmcontrole al. De vijf andere toetsen vereisen de nieuwe lezer, validatie of opslagvorm.
4. Met `tests/chance.test.mjs`, `tests/end-injury.test.mjs`, `tests/formations.test.mjs`, `tests/minutes.test.mjs`, `tests/opposition.test.mjs` en de zes nieuwe proeven samen slaagden in de afzonderlijke testbouw **40 van 40** controles. Dit meet de opslagwijziging en de genoemde leespaden. Het is geen nieuwe tienseizoenenproef.
