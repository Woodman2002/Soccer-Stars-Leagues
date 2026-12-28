# Soccer Stars Leagues 2.43

Basis is `e653bd94fbc897fd7470ec72a15bf99ad95e792a` (2.42, intern AE). De opvolger wijzigt de toegang tot de contract- en scoutingroutes na faillissement, de betaaldagen bij een verlenging, de selectieplanning, het netto herstelvermogen en de scheiding van geschatte startervaring en de wedstrijdkeuze. Bewaar de site, het op zichzelf leesbare HTML-onderzoek, de spelback-up en de onderzoeksgegevens afzonderlijk. De site bevat geen meetbestanden.

## Resultaat van de meting

Lees [de vijf hoofdvragen en voorbeelden](uitkomsten-2.43.md) en [de twintig praktijkproeven](praktijk-2.43.md). Bij startwaarde 23901 zijn tien opeenvolgende seizoenen met de definitieve spelversie gemeten. In 22.971 uitslagen zaten elf reglementaire beslissingen. Alle 2.720 clubboeken sloten aan en alle interne transferbedragen waren verklaard. Er waren twaalf eerste faillissementen en geen herhaling. Elf van de zeventien clubseizoenen zonder een gespeeld duel eindigden datzelfde jaar in faillissement. Vijf clubs hadden bij de laatste opening minder dan vijf spelers in eigendom.

De controle omvatte 876 geslaagde speltests, 18 Python-tests, de offline installatie, extra browserproeven, de update vanaf 2.42 en de import en herstart met de echte back-up van S11. De waargenomen afrondingsverschillen van 0,001 in vier Europese jaarbijdragen hadden geen effect op een landenrang. De checksum van de geteste Pages-ZIP is `be106abda830f303ae6da4ccc634e6a6b2f29a0769b4ec5fa21974844b7b60ff`.

## Voor een volgende ontwikkelronde

* [Controle van bestaande functies](behoud-2.43.md), [de 123 stappen](controle-2.43.md), [bevoegdheden](gelijkheid-2.43.md), [spelberekeningen](berekeningen-2.43.md) en [sportieve vrijheid](vrijheid-2.43.md).
* [Betalingen](budget-2.43.md), [selectie en opvolging](planning-2.43.md), [inschrijving](inschrijving-2.43.md), [doorstart en Belgische proef](doorstart-2.43.md) en [herindeling en sancties](indeling-2.43.md).
* De afgesloten boedel bewaart de eindtoets. De actuele rechtspersoon krijgt geen historisch verbod tenzij daarvoor een geldige afzonderlijke reden bestaat. Een lopend loon of rechtsgeldige sanctie verdwijnt niet door te laden.
* `src/world/career.js` gebruikt voor de tactische ervaring de in de carrière opgebouwde activiteit. De schatting vóór de carrière blijft in `src/world/deals.js` bij de leeropbrengst. De eerste kandidaat is wegens de invloed van die schatting op acties verworpen. Het proceslog van die kandidaat is apart gehouden.
* De S1-opening van AE is op de uitgepakte originele 2.42-ZIP gemeten met `SSL_SITE=<pad-naar-AE-site> node tools/ae-opening43.mjs`. De oorspronkelijke doorlopende AE-meetwereld en de losse patch zaten niet in de aangewezen commit. De latere cijfers uit de overdracht zijn met hun bewijsgrens opgenomen in het HTML-bestand.

## Herhaalbare controles

Gebruik de actuele Node 24, Python en Chromium van de projectomgeving. Het verslag gebruikt daarnaast Pandoc. De gewone installatie en de speltests vereisen geen verslagsoftware. Vanuit de projectmap zijn onder meer de volgende controles beschikbaar.

```bash
python3 tools/build.py --check-release
bash tools/install.sh --test
node --test tests/*43.test.mjs
node tools/inschrijving43.mjs
node tools/indeling43.mjs
node tools/restart-probe.mjs
node tools/marktproef43.mjs
python3 tests/continuity43.py /pad/naar/Soccer-Stars-Leagues-2.42-Pages.zip
python3 tests/upgrade.py /pad/naar/Soccer-Stars-Leagues-2.42-Pages.zip
python3 tests/owner_office.py
python3 tests/finance_plan.py
python3 tests/coach_owner.py
python3 tests/doorstroom42.py
python3 tests/international42.py
python3 tests/richting42.py
python3 tests/voorcontract42.py
python3 tests/mobile.py
```

De opdracht voor de volledige proef was `node tools/simulate.mjs --seed 23901 --seasons 10 --half 20 --workers 4 --audit --decisions`. De waarde 20 geeft 240 seconden per reguliere wedstrijd. De simulatielus weigert een reeds bestaande doelmap bij een nieuwe start. Gebruik voor analyse de meegeleverde meetmap. Een nieuwe volledige loopbaan is daarvoor niet nodig. Laat een wereld met afwijkende spelcode nooit voor een deel van dezelfde meting doorgaan.

## Wegwijzer bij de meetgegevens

Bewaar de map `Onderzoek-2.43` naast de checkout. De submap `controles` bevat de testlogboeken, controlesommen, de heropende AE-startwereld en `sim.jsonl`. De submap `data` bevat doorzoekbare tabellen. De ruwe simulatiedirectory heet `sim-23901-20`. De analyses lezen die standaard onder `dist`. Pak uitsluitend vertrouwde eigen spelbestanden uit voor lokale analyse. De binaire V8-momenten zijn bedoeld voor het meetprogramma in dezelfde Node-versie. Gebruik op een telefoon de gewone export uit het spel.

* `after-N.v8` is de ochtend ná seizoen N. `season-N-opening` is de opening vóór de eerste marktdag van N. `deadline` en `after-window` concentreren zich op dezelfde zomersluiting. `last-match` is vóór de aflopende contracten en nieuwe lichting. De jaarbestanden zijn op de desbetreffende jaargang genummerd.
* `season-N-events.jsonl.gz` bevat tijd, club en speler bij de werkelijk aangeroepen markt-, jeugd-, ontwikkelings- en contractstappen. Sommige gebeurtenissen bij de jaargrens vallen al op dag nul van het volgende bestand. Een onderhandelingsresultaat is iets anders dan een ondertekende transfer.
* `continuity-N.jsonl.gz` volgt de opening, de registratieronde, wijzigingen in de dagelijkse financiële toestand, de weekstanden en het moment vóór afsluiten. De kolommen volgen de volgorde in `tools/continuity-audit.mjs`. Geld in de bron is doorgaans per duizend euro. De leesbare financiële CSV's zijn in euro’s. Een rij met lege begrotingsvelden is een wijziging tussen twee volledige momentopnamen.
* `financien.csv` en `kasverloop.csv` volgen de kas, lonen, toezicht, registratie en capaciteit. `dossiers.json.gz` bevat de jaaropeningen, licentiegegevens en boedels. `contracten.csv` koppelt de eigendom vóór en na de jaarwisseling. Bij ‘uit beeld’ moet de pensioentabel of de externe registratie worden nagegaan. `bezetting.csv`, `loopbanen.csv` en `bijdrage-vijf.csv` scheiden eigen, beschikbare en gebruikte spelers.
* `markt43-*`, `spelers43-*` en `competities43-*` geven de persoons-, markt- en landtabellen. De aanvullende ruwe overzichten van club-report en decision-report houden de oorspronkelijke bronbedragen en onbewerkte gebeurtenisnamen. Gebruik een puntkomma als scheidingsteken voor de CSV's.

Voor opnieuw analyseren bij dezelfde versie en met dezelfde mappen zijn dit de opdrachten. De scripts overschrijven hun eigen afgeleide uitvoer. Bewaar de oorspronkelijke meetmap en de handmatige duiding.

```bash
python3 tools/referentie43.py
node tools/dossier43.mjs
python3 tools/clubonderzoek43.py
python3 tools/competities43.py
python3 tools/markt43.py
node tools/spelers43.mjs
python3 tools/casussen43.py
python3 tools/club-report.py ../Onderzoek-2.43/data 2.43=dist/sim-23901-20
python3 tools/decision-report.py ../Onderzoek-2.43/data 2.43=dist/sim-23901-20
node tools/generation-audit.mjs --out ../Onderzoek-2.43/data dist/sim-23901-20
python3 tools/verslag43.py
python3 tools/controleverslag43.py
python3 tests/archive.py dist/sim-23901-20/after-10.v8
python3 tests/coach_history.py dist/sim-23901-20/after-10.v8
```

De HTML combineert de bovenstaande documenten, de berekende tabellen, de vermelde logboeken en de interpretatie in `docs/archief/uitkomsten-2.43.md` (ook bewaard in `data/duiding43.md`). Geen spelbestand is afhankelijk van de analysecode.
