# H-022 · Wat de overdracht bewijst

De oorspronkelijke overdracht noemt twee losse proeven. De ene betrof de status van een club na een faillissement, de andere wat een club uitgeeft aan het scouten van jeugd. Volgens de overdracht maakten ze geen deel uit van de tien gespeelde seizoenen. Ze waren samen nog niet getest. De code van beide voorstellen is hier niet aangetroffen. De huidige werking is rechtstreeks te toetsen.

## Herkomst

- De ontvangen ZIP heeft SHA-256 `d7c34a6bc56402d297eb741c914ea15d019aacdb7093f78da16b3bb0a46b5c2e`. Hij bevat alleen het onderzoeksverslag van 2.41 en `SSL-2.42AE-Overdracht.md`. Dat laatste bestand heeft SHA-256 `6db6677258ae03bc32497ed3e7dcb4336d320060129665b6fd964206b12606cf`. Regels 5–7 leggen de basis en de status van de twee proeven vast. Regels 254–318 beschrijven de omstandigheden en de beperkingen van de herstart.
- De officiële uitgave heet in het spel 2.42. De basis is `e653bd94fbc897fd7470ec72a15bf99ad95e792a`. Het [eerdere onderzoek](../../onderzoek-3.0.md) onderscheidt deze uitgave van twee eerdere commits met AE in hun naam. Voor de herhaling is de Pages-ZIP rechtstreeks uit deze commit gelezen.
- De zoekactie omvatte de gedeelde project- en werkmappen en de bijlagen. Daarin zaten op het meetmoment 440 patch- of diffbestanden en 228 onderscheiden ZIP-archieven. Ook voorstellen die zowel licenties als scouting noemden zijn nagekeken. Daarnaast zijn de lokale stashes, Git-verwijzingen, reflogs, bestandsnamen, commitberichten en onbereikbare Git-objecten bekeken. De vier zichtbare externe takken en 29 tags leverden de wijziging evenmin op. Een lokale Git-stash reist gewoonlijk niet mee naar een andere checkout. Dat hier ook een tak `work` is, zegt niets over de stash van de oorspronkelijke computer.
- Er is geen exemplaar van `Onvoltooide-proeven-na-AE.patch` of de vermelde stash gevonden. Of er elders nog een kopie bestaat is onbekend. Geen latere wijziging kan op grond van alleen de omschrijving aan dat bestand worden toegeschreven.

## Controle uit de overdracht

Regels 450–460 beschrijven een afzonderlijk onderzoek naar Hugo Lemaire van Knokke. Tubize betaalde € 442 en Deinze € 419. Met de eerdere uitspraak actief bleef de extra kennis bij beide clubs nul. Na correctie kregen ze elk 52 punten dossierkennis. In de laatste contractronde werden toen per club zeven spelers beoordeeld. De oorspronkelijke controle stopte vóór een aanbieding. De hieronder gemeten verlengingen komen uit een andere proef.

## Oude uitspraak en huidige toelating

De [browserproef](../../../tests/doorstartAE49.py) maakt met de [werkelijke motor](../../../tests/doorstartAE49.mjs) van AE een gecontroleerd faillissement bij Tubize, Deinze en Knokke. De clubs krijgen elk een nieuwe selectie van zeven spelers. De oude boedel blijft bestaan. In de export van AE staat de actieve uitspraak nog op `bankrupt`. De telefoonproef gebruikt een nagebootst scherm in Chromium.

Bij invoer in 3.0 corrigeert de bestaande functie `openRestarts43` de actieve status. Voor elk van de drie clubs is de rest van het clubrecord gelijk, inclusief de nieuwe schuld van € 5.000. De historie en boedels zijn vergeleken. Na offline herladen en een tweede export was de hele spelwereld gelijk. Een dag later stond bij alle drie de € 2.000 aan licentiekosten één keer in het kasboek en resteerde € 3.000 in kas. De lening bleef € 5.000. Knokke had inmiddels een achtste speler. De zeven oorspronkelijke spelers waren er nog.

In een aparte kopie wordt de laatste contractronde direct aangesproken. Er zijn geen tussenliggende wedstrijden gespeeld. De tabel toont per club het aantal verschillende spelers dat is beoordeeld en het aantal verlengingen.

| Gecontroleerde situatie | Tubize | Deinze | Knokke |
|---|---:|---:|---:|
| AE met achtergebleven uitspraak | 0 / 0 | 0 / 0 | 0 / 0 |
| AE met alleen de actieve status hersteld | 7 / 0 | 7 / 0 | 7 / 0 |
| 3.0 na de echte import | 7 / 5 | 7 / 3 | 7 / 5 |
| 3.0 met de fout teruggezet in de testkopie | 0 / 0 | 0 / 0 | 0 / 0 |

De status verklaart of de club de dossiers beoordeelt. Ze verklaart op zichzelf geen verlenging. De [controle op doorstart en verbod](../../../tests/restart43.test.mjs) onderscheidt een beëindigde procedure van een lopende blokkade. De [jeugdproef](README.md) volgt de uitgaven en de daaropvolgende licentiebeslissing met en zonder toegang tot de scoutingsronde. Deze proefstanden zijn apart gemaakt. De oorspronkelijke tussenstanden bij de negentien uitspraken ontbreken.

## Herhalen

Voer na een releasebouw vanuit de projectmap de volgende controles uit met de historische commit beschikbaar in Git.

```sh
python3 -B tests/doorstartAE49.py --archive dist/Soccer-Stars-Leagues-3.0-Pages.zip
node --test tests/restart43.test.mjs tests/scoutkas49.test.mjs
```
