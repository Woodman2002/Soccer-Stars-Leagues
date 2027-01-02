# Privé spelen en overzetten · 3.0

**41-18 en X-28 · De ZIP werkt zelfstandig.** Geen account, openbare speelpagina, tweede spel of extern spelbestand nodig.

**Zelf spelen.** Pak de ZIP uit in een nieuwe, lege map. Open in de map met `index.html` een terminal. Start daar met Python 3 het volgende commando.

```sh
python3 -m http.server 8333 --bind 127.0.0.1
```

Open `http://localhost:8333/` in een eigen browserprofiel. Wacht op ‘Gereed voor offline spelen’. Download desgewenst eerst de clubliederen. Stop de server met Ctrl+C. Bewaar dit adres en gebruik hetzelfde profiel. Getest op de 539 bytegelijke bestanden in de distributiemap. Na stoppen en offline herladen waren alle acht tegels zichtbaar.

## Wat is getest?

De [browserproef](../../../../tests/prive333.py) las rechtstreeks uit de ZIP. Chromium 156 startte met een leeg profiel op 390 × 844. De controlesom vóór en na de proef was gelijk.

1. Na installatie weigerde de server verdere aanvragen en ging Chromium offline. De browser herlaadde via de serviceworker. Alle 419 geïnstalleerde bestanden waren bytegelijk aan de ZIP. Overige inhoud bestaat uit 118 optionele clubliederen, de serviceworker en serverregels.
2. Offline lukten een wissel in de uitleg, opstelling bewaren in het tactieklab, aftrap bij Los duel en Samen spelen, een oefensituatie, een beurtwissel in de vriendenbeker, een uitslag in de eigen competitie en een gesimuleerde ronde plus aftrap in het landentoernooi. De carrière opende zonder baan bij de vacatures én met contract bij PSV.
3. Na dag 1 verhuisde de PSV-back-up van 527.845 bytes naar een schoon adres op een andere poort. Alle opgeslagen gegevens van de wereld met 272 clubs kwamen overeen op de nieuwe opslagcode na. Bij [heropenen](../../../../src/ui/career/overzicht.js#L14) kregen beide kopieën dezelfde [ontbrekende relatie met een trainer](../../../../src/world/deals/kleedkamer.js#L99) erbij. De hele vergelijking slaagde opnieuw. De kopie heropende na doorspelen op dag 2. Het origineel bleef op dag 1.
4. Pas daarna kwam Kaatsvoetbal 18.0, bouw 2, onder `/kaats/` naast `/ssl/`. Beide spellen heropenden offline met eigen serviceworkers, caches en databases. De selectie en kas van ADO Den Haag, de gehele PSV-wereld en de labopstelling bleven intact. Geen externe aanvragen, ontbrekende bestanden of paginafouten waargenomen. Kaatsvoetbal 14 staat in drie scripts als [bronvermelding](../../../../src/data/nations.js#L3).

**Grenzen.** Dit toetst gescheiden gebruik. Pagina’s onder dezelfde oorsprong kunnen elkaars opslag benaderen. Gebruik voor toegangsisolatie aparte oorsprongen of profielen. Een fysieke telefoon, installatie op het beginscherm, langdurig opslagbehoud en een echte verhuizing zijn hier niet beproefd. Bewaar bij verhuizing het oude adres, de toegang en de back-up tot de nieuwe installatie na herladen werkt. Wis de oude opslag niet.

## Wie kan erbij?

**41-16 · Alleen lokale toegang is onderzocht.** De [eerdere inventarisatie](../../../rechten-2.47.md) ging uit van gemelde openbaarheid van de repository en Pages bij 2.46.1. De huidige toegang op de platforms is onbevestigd.

| Onderdeel | Vaststelling voor deze proef |
|---|---|
| Broncode | Privé op bestandsniveau in de werkruimte. De projectmap heeft rechten 0700. GitHub, kopieën en toegang via de clouddienst blijven onbevestigd. |
| Speelsite | Tijdelijk en alleen op de eigen machine. Andere lokale processen kunnen tijdens de proef het adres bereiken. GitHub Pages, Cloudflare en bestaande adressen zijn onbevestigd. |
| Testversies | Lokaal in een afgeschermde werkmap. Toegang tot eventuele online voorbeelden, logboeken en bouwresultaten is onbevestigd. |
| Releases | Online toegang onbevestigd. Een nieuwe release kan de ZIP, controlesom en recente wijzigingsonderwerpen bevatten. |
| Metadata | In alle 113 lokale commits tot en met `b4d956a` staan zowel auteurs- als vastleggersadressen buiten het GitHub-noreplydomein. Online zichtbaarheid onbevestigd. Deel deze adressen niet. |
| Losse downloads | Beide lokale 3.0-ZIP’s hebben rechten 0600. De oudere lokale downloadkopie heeft een andere controlesom. Toegang tot eerdere downloads en doorgestuurde kopieën is onbevestigd. |

**41-17 · Integratie kan publiceren.** De [workflow](../../../../.github/workflows/deploy.yml) kan na een geslaagde bouw op `main` bij een push, samenvoeging of handmatige start zowel Pages uitrollen als onafhankelijk daarvan [een release maken](../../../../tools/github-release.sh). Bij een nieuwe tag bevat die tot twintig wijzigingsonderwerpen. Een gewone pull request start hier alleen de bouw en tests. Een eventuele [Cloudflare-koppeling](../../../../README.md#update-voor-pages) heeft eigen instellingen. Houd de levering privé en rechtstreeks tot de lezerstoegang en publicatietriggers per bestemming zijn gecontroleerd en de gebruiker instemt. Voor deze proef is nergens ingelogd, gepusht of gepubliceerd. Bestaande locaties en rechten bleven intact.

**Verspreiding.** De ZIP bevat 275 logobestanden en 149 mp3’s. Geen saves, logbestanden, losse meetgegevens of ZIP-commentaren aangetroffen. De [geluidslijst](../../../../public/assets/LICENSE-audio.txt) en eerdere inventarisatie bewijzen geen algemene toestemming voor herdistributie van opnamen en clubemblemen. Er is geen clubmateriaal verwijderd.

## Herhalen vanuit de projectmap

Gebruik Chromium, Playwright en de afzonderlijk aangeleverde ZIP van Kaatsvoetbal 18.0 b2. Vul bij `KAATS_ZIP` het eigen lokale pad in. Zonder het argument `--kaatsvoetbal` vervalt stap 4.

```sh
check=$(mktemp)
printf '%s  %s\n' 8602ab64a87752ea061584eb89e629da8c8156e2c354219cc5064fba31ccdceb dist/Soccer-Stars-Leagues-3.0-Pages.zip > "$check"
printf '%s  %s\n' 239728f41b2695570a53e410e7514c331853b497cd9e79fe0654a3e80c7aa14a "$KAATS_ZIP" | sha256sum --check - &&
python3 -B tests/prive333.py --sha "$check" --kaatsvoetbal "$KAATS_ZIP"
```
