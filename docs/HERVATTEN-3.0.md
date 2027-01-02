# Soccer Stars Leagues 3.0 · Mobiele interface, Verder en kalender

De visuele en functionele vernieuwing heeft voorrang. De latere opdracht om pas na afronding te pushen en daarna zelfstandig door te gaan vervangt de eerdere wachtinstructie hieronder. Bewaar alle andere werkzaamheden. De onderzoeksstand van seizoen 1, dag 153 is ongewijzigd.

- Lokale werkkopie op `work` met basis `b4d956af`. Gebruik `bash tools/install.sh --check` bij hervatten en behoud lokale wijzigingen en nieuwe bestanden.
- De actuele Pages-ZIP staat in `dist/Soccer-Stars-Leagues-3.0-Pages.zip`. SHA-256 `4c5d2dca67789635707a77e2810029d066c15940de3390eb5c428764b22408a6`. Deze versie is nog niet naar GitHub gepusht.
- De [checklist](voortgang.html) bevat 152 getoetste interfacepunten op 164. Alle 2.118 oorspronkelijke punten zijn behouden. Het [testverslag](interface-controle-3.0.md) geeft de dekking en grenzen per route. De [inventaris](interface-3.0.md) verwijst naar de [bediening in de bron](interface-acties.tsv).
- Afgerond voor deze ZIP zijn 27 distributieproeven, 3349 speltests, de gewone browsercontrole en 93 aanvullende browserproeven. Dezelfde zes clubtabs en vier loopbaantabs per club zijn bij alle 272 clubs bekeken in twee carrières. Zie de [meetgrenzen](interface-controle-3.0.md#grenzen-van-de-controle).
- Test de eigen club met `python3 tests/clubontwerp346.py` en `python3 tests/eigenclub346.py`. Voor een tablet zijn er `tests/tablet346.py` en `tests/tablettactiek346.py`. Herhaal op een echte iPad ook draaien, het gedeelde venster en offline starten.
- Controleer als volgende de nog openstaande varianten van vensters, foutmeldingen en detailacties. Leg de werkelijke uitkomst en de terugweg vast. Test op een echte staande telefoon in de browser en als geïnstalleerde PWA, inclusief toetsenbord, systeembalken, scrollen, geluid en pauzeren. Houd de grens tussen mobiele emulatie en een toestelproef expliciet.
- De trainer heeft in de spelwereld een seizoensleeftijd. Een geboortedatum ontbreekt. De raming van de clubkas is geen berekening van toekomstige winst. Behoud dit onderscheid in tekst en controles.
- De eerdere aparte downloadtak met de oude clubpagina-ZIP is een historisch testpunt. Publiceer na volledige verificatie de actuele versie volgens de opdracht. Vervolg daarna de oorspronkelijke checklist in de bewaarde volgorde.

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
