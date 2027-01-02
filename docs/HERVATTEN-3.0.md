# SSL 3.0 · Checkpoint 18731be6

Ga verder vanaf `checkpoint/ssl-3.0-18731be6`. De spelbestanden zijn gelijk aan `7d537566775af3c1aaf2670b7d05cf1ec9b23271`. De overdrachtscommit omvat ook de bijgewerkte tests en documentatie. Controleer de SHA-256 van `Soccer-Stars-Leagues-3.0-Pages.zip` na het bouwen.

```
18731be6b407865ee9919ec9206dad6cff47af406f086df796231ec7ab312749
```

Open [actuele controle](interface-stadion-3.0.md), [checklist](voortgang.html), [toestelproef](toestelproef-3.0.html) en [volledige werkopdracht](werkopdracht.md). Het doel is de bestaande spelstand en vormgeving te behouden. Het oorspronkelijke duuronderzoek staat stil bij seizoen 1, dag 153. Lees voor de volgende opdracht het volledige overzicht met de aangepaste terugroutes en de nog benodigde praktijkproeven. De eigenaar wil daarna vooral aan de overige onderdelen verder werken.

## Historische handleiding bij 3cad5fe5

# Soccer Stars Leagues 3.0 · Overdracht na de hertest

Deze uitgave is te herkennen aan SHA-256 `3cad5fe57515b77b7caa9609551c90d62697b9e28c0f3c9c59bc1889420c232a`. De spelbestanden zijn gelijk aan de lokale tussencommit `bcbe3af0`. De complete stand met het bewijs staat op tak `overdracht/ssl-3.0-3cad5fe5`, als vervolg op `checkpoint/ssl-3.0-558c058e` (`680bc440`). Controleer de exacte commit in BEGIN-HIER.md van het overdrachtspakket en de ZIP opnieuw. Houd `main` en de publieke speelversie ongemoeid.

- Lees [de interactieve checklist](voortgang.html) met de twee nieuwe filters voor de oorspronkelijke twaalf en de resterende interfacepunten. De [hertest](interface-vervolg-3.0.md) vult de [vorige metingen](interface-eindcontrole-3.0.md) aan. Oud bewijs blijft aan de toenmalige ZIP gekoppeld.
- Controleer de doelpuntkaart bij dubbele tekstgrootte, bieden vanuit het tweede clubkantoor, Verder bij trage opslag en de paginering van spelers en staf. De [toestelproef](toestelproef-3.0.html) hoort bij deze build. Houd fysieke bediening en luisteren open totdat daarvoor echte verslagen bestaan.
- De werkmap `work` is gebaseerd op 2.48. De wijzigingen van 3.0 staan daar ook als lokale bestanden. Ga in een schone kopie verder op basis van de overdrachtstak. Gebruik in de bestaande map geen reset of automatische overschrijving.
- Houd de onderzoekswereld apart. De oude meetbundels in `onderzoek-343.tar` verschillen **alle drie** van deze uitgave. De stand van seizoen 1, dag 153 is uitgelezen zonder door te simuleren. Hervat pas na opdracht.

## Archief van eerdere overdrachten

De aanwijzingen hieronder horen telkens bij de genoemde oudere uitgave.

---

# Soccer Stars Leagues 3.0 · Pauze na de interfacecontrole

**Pauzepunt** Bewaar de speelbare ZIP en de voortgang op de aparte GitHub-tak `checkpoint/ssl-3.0-558c058e`. Deze tak volgt op `checkpoint/ssl-3.0-4c5d2dca`. Laat de bestaande takken, zichtbaarheid, hoofdversie en uitrol ongemoeid. De afspraak is om hier te stoppen. Hervat de overige ontwikkeling pas op verzoek.

- De [Pages-ZIP](../Soccer-Stars-Leagues-3.0-Pages.zip) heeft SHA-256 `558c058ed7ef80c89a4561fd58833164baf95e15a4d60faf54bee2f966b4ee1b`. Versie 3.0 alleen onderscheidt de tussenstanden niet.
- Gebruik in de bestaande werkmap `bash tools/install.sh --check`. De lokale tak `work` is gebaseerd op `b4d956af`. Behoud de wijzigingen in de werkmap. In een schone kopie is de checkpoint de bron van deze versie. Controleer de hash voor hergebruik.
- Bekijk de [interactieve voortgang](voortgang.html), de [eindcontrole](interface-eindcontrole-3.0.md) en de [toestelproef](toestelproef-3.0.md). Zowel de 164 interfacepunten als de 2.118 andere opdrachten staan in de checklist. De toestelproeven en een echte luisterbeoordeling vereisen nog praktijkgegevens.
- Op het veld staat alleen het rugnummer. De kaart toont de gekozen speler en de basisrating. Verplaats en wissel via dezelfde posities als in de wedstrijd. De klok, de kalender en de details van de financiële prognose zijn in de eindcontrole beschreven.
- De lopende onderzoeksreeks op `2dfb8903`, startwaarde 23901, staat nog op seizoen 1, dag 153 met 2.178 uitslagen. Verifieer bij hervatten de oorspronkelijke worker en methode voordat je reeksen vergelijkt. Het spelonderzoek is tijdens deze oplevering niet voortgezet.

Vanaf de scheidingslijn volgt historische informatie over oudere builds. De actuele overdracht hierboven is leidend.

---

## Archief van de vorige overdracht

# Soccer Stars Leagues 3.0 · Club, Selectie en Tactiek

De drie schermen uit de laatste opdracht zijn verwerkt in de lokale bron op `work`. De gebruiker wil deze versie zelf testen en daarna eventueel nieuwe beelden sturen. De brede ontwikkelopdracht is gepauzeerd. Hervat die pas als de gebruiker aangeeft hiermee door te gaan. [Drie schermen en controles](schermen-3.0.md) · [Interactieve checklist](voortgang.html) · [Volledige opdracht](werkopdracht.md) · [Vragen](vragen.txt)

## Huidige testversie

- De ZIP heet `SSL-3.0-clubpagina.zip` in de werkruimte. In de checkout en in dist heet dezelfde ZIP `Soccer-Stars-Leagues-3.0-Pages.zip`. SHA-256 `ae438b0a2b92441d0963d3e21e94405df7b8c38f3ab85c9c1b3082684d1ed67e`.
- De aparte downloadtak `download-ssl-3.0-ae438b0a` op GitHub bevat alleen die ZIP. De commit is `0a3c79c1896f4ede8a16f2315d136769c2bbb53b`. Teruggehaald in een lege Git-map en byte voor byte vergeleken. GitHub main is ongewijzigd. Er is geen nieuwe release of publicatie op Pages gedaan.
- De basis van de werkmap is `b4d956afcf1b800042e0b48221356738945f4e1b` met daarop lokale voortgang van 3.0. Het vorige herstelpunt `aa4ae2df991b0eefd35c472c553f9e64baf49469` heeft het spelersprofiel. Het nieuwe lokale herstelpunt staat in `/workspace/SSL-3.0-werk/layout345/controle.log`, met bijbehorende Git-bundle en testlogboeken. Controleer bij hervatten de lokale wijzigingen en de actuele basis met `bash tools/install.sh --check`. Behoud het bestaande werk. De downloadtak bevat geen ontwikkelbron.
- Na de onderbreking telt de lijst 2.118 punten, waarvan 1.929 afgevinkt. VID-33-01 is heropend voor de twee vastgelopen loopbaantests. Zie ook /workspace/SSL-3.0-werk/layout345/PAUZE.md en de logboeken. De drie beelden zijn een nadere uitwerking bij de bestaande onderwerpen. De fysieke telefoon en Safari zijn nog niet getoetst.
- Bij een proef met de oudere stand `../scratch/opslag48/bewijs/s5.json.gz` vielen op de openingsdag van seizoen 5 Juve Stabia met drie en Tubize met vier spelers op. Deze stand is geschikt om zeer korte selecties te testen. Het is een oudere momentopname voor inschrijving. Gebruik haar niet om conclusies te trekken over de huidige markt. Houd de vraag naar breedte bij het vervolg van de langetermijnproef.
- De oorspronkelijke meetstand en de ongewijzigde rekenbundels uit de vorige overdracht blijven beschikbaar. De opgeslagen stand van dag 153 heeft nog steeds de eerder vastgelegde SHA-256. Er zijn in deze schermronde geen dagen aan die proef toegevoegd.

## Zo bekijk je de drie schermen

1. Tik in de carrière op het embleem of de naam bovenaan, of open een club vanuit de stand of Wereld → Clubprestige. Tik op Vorm voor de wedstrijden en op de trainer voor het profiel.
2. Open Selectie. Kies twee cijfers en tik op een kolomkop voor de volgorde. Via de speler en Terug keer je terug bij je keuzes. Wedstrijden of Goals openen de seizoens- en competitiekeuze als daar gegevens voor zijn.
3. Open Menu → Tactiek → Opstelling. Tik op een naam of sleep de rij naar het veld. Houd voor verticaal slepen de rij eerst even vast. Beheer onder het veld de opgeslagen opstellingen. Wisselen tijdens het duel verandert alleen de vorm.

## Eerdere overdracht bij ZIP 8eb6abc5

De tekst hieronder beschrijft de vorige versie. De instructies over de meetbestanden en de proefstand blijven relevant.

### Pauzepunt spelersprofiel

**Ga hier verder met de nieuwe schermvoorbeelden.** De laatste testversie heeft het vernieuwde spelersprofiel met clubkleuren, een getekend portret, vier mogelijke acties en seizoenscijfers. De gebruiker gaat deze versie zelf testen. De lokale versie is leidend voor de hervatting. Er is niets gepubliceerd.

[Interactieve checklist](voortgang.html) · [Volledige opdracht](werkopdracht.md) · [Besluiten](vragen.txt) · [Verwerking van de zes opnames](meting-3.0/video/README.md)

### Zelf testen

- Open **Transfers → Markt**, kies een speler van een andere club en bekijk zijn contract, de openbare vraagprijs en de geschatte kwaliteiten. Koop en huur verschijnen als dat voor deze speler kan. Een vrije speler krijgt een contractvoorstel.
- Vul een bod in, ga terug naar het profiel en open de verlanglijst of de scout. Controleer het bod opnieuw. Pas na bevestiging wordt een opdracht betaald of een voorstel verzonden.
- Open **Selectie → Spelers** voor het profiel van een eigen speler. Kijk ook na een paar wedstrijden bij Statistieken en Loopbaan. Een streepje bij het cijfer betekent dat er nog geen bruikbare beoordeling is.
- Een gedownloade checklist is een momentopname. De lopende lijst in de projectmap wordt bij verdere ontwikkeling opnieuw opgebouwd. Zoek op VID-12-01 of kies het filter Bezig.

### Stand bij het pauzeren

De lijst bevat alle 2.067 oorspronkelijke opdrachten, vijf clubwijzigingen en 46 punten uit de opnames. Van de 2.118 punten zijn 1.930 afgevinkt, 58 bezig, 129 open en één buiten de opdracht. Er staat geen vraag open. De vijf heropende profielpunten zijn VID-12-01, 624, 169, 08-09 en 08-15.

De test-ZIP staat in de projectmap en in dist, met een afzonderlijke kopie onder /workspace/SSL-3.0-werk/profiel344/dist. Alle drie zijn bytegelijk. SHA-256 is `8eb6abc5cc5f366c39716d80ed7a6c860f9e43577145ca60b76764f09f272e54`. Versie 3.0 is lokale voortgang op work. De goedgekeurde basis na fetch is `b4d956afcf1b800042e0b48221356738945f4e1b`.

De ZIP heeft 539 bestanden met index.html bovenin. Hij is opnieuw gebouwd en vergeleken met de bron. In Chromium slaagden tests/browser.py, tests/videos49.py en tests/profielcijfers344.py op deze ZIP, inclusief offline starten, spelen, bewaren, hervatten, export, import, meerdere telefoonformaten en 14 profielgevallen. De controle op afgebroken seizoenscijfers omvat ook vergrote tekst. Verder slaagden 27 Python-tests, 22 tests in engine.test.mjs en tests/checklist.py met en zonder JavaScript. Een echte telefoon is nog niet getest. De volledige regressiereeks op deze ZIP staat nog open.

### Volgende sessie

1. Lees de projectinstructies en de lokale startskill opnieuw. Controleer de werkmap, de remote, de tak en lokale wijzigingen. Gebruik `bash tools/install.sh --check`. Behoud het werk op work. Het herstelpunt onder /workspace/SSL-3.0-werk/profiel344 bevat een Git-bundle ten opzichte van de basiscommit, een kopie van de test-ZIP, de controlelogboeken en de proefstand. De lokale herstelreferentie staat in controle.log. De gewone Git-index is ongemoeid gelaten.
2. Verwerk de nieuwe voorbeelden scherm voor scherm. Houd de stijl van de profielkaart aan. Controleer ook een vrije speler, een huurling, een buitenlands contract, een geblokkeerde actie, een jeugdspeler, een gestopte speler en de terugweg naar een ingevuld bod. Toets op 320 pixels en met grote tekst. Houd openbare prijzen, schattingen en privégegevens uit elkaar. Gebruik de bestaande routes. Beoordeel daarna onder meer de profielpunten opnieuw.
3. De nieuwe bron is al samengevoegd in src en public. De werkbestanden onder ../scratch/controle327/profiel344 horen bij het bouwen van dit pauzepunt. Voer oude integratie- of bouwscripts uit vrijgave13, vrijgave16 en vrijgave17 nooit blind uit. Die verwijzen naar voorgaande schermversies. Op de oudere versie 51f4e554 waren bij de onderbreking 2.650 tests geslaagd en 98 door de onderbreking geannuleerd. Deze cijfers tellen niet mee voor deze ZIP. Gebruik voor een volgende vrijgave de volledige `bash tools/install.sh --test` en de toepasselijke aanvullende browserproeven. Controleer eerst de beschikbare schijfruimte.
4. Hervat het spelonderzoek afzonderlijk. De huidige proef op 2dfb8903 met startwaarde 23901 is gepauzeerd in seizoen 1, dag 153, met 2.178 uitslagen. Het archief onderzoek-343.tar bevat de stand en de drie oorspronkelijke meetbundels. De opgeslagen wereld is opnieuw uitgelezen. Aantal wedstrijden, uitslagenhash, omvang, versie en opstellingsgegevens zijn gecontroleerd. De laatste stand staat in ../scratch/controle327/slot343/laatste.v8.gz met SHA-256 `4318c38a56691a60ad5e05a6025521f9d192cfe6d946d3361ff0522a50a9c832`. Dit is onderzoeksdata, geen save voor het spelmenu.
5. De twee rekenbundels van de testversie zijn gelijk aan de proef. De presentatiebundel verschilt. Bewaar alle meetbestanden. Herstart eerst de bijbehorende waarnemers voor kas, kalender, koop en huur, aanbod en jaaranalyse, met de oorspronkelijke meetbundels. Controleer de stopmarkering van aanbod340/slot343. De uitvoeropdracht vanuit de projectmap is `SSL_SITE=../scratch/controle327/zeker343/dist/site node tools/huurloop49.mjs ../scratch/controle327/slot343 10 3 23901 jaarboeken`. Dit programma leest de bestaande stand zelf in. Behoud de broncontroles. Gebruik de oorspronkelijke drie bundels voor de exacte herlaadproef en test daarnaast de gebruikersimport op de nieuwe ZIP. Vergelijk na twee seizoenen ook zonder nieuwe partners en met de twee andere startwaarden. Houd oude cijfers uit 341 en 342 afzonderlijk.
6. De veldreeks in vrijgave17/paren343.jsonl heeft 81 regels. De tegenproef en oudere vergelijkingsreeks zijn onderbroken. Beoordeel pas na complete vergelijking. De volledige oorspronkelijke opdracht en aanvullende onderwerpen blijven de werklijst. Bij vragen de bestaande vragenlijst aanvullen. Alleen afvinken na uitvoering, toets en onafhankelijke controle.
