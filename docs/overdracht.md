# Overdracht van Testbouw 32.1

## Vastgestelde basis

Bij de omzetting wees zowel GitHub HEAD als `refs/heads/main` naar `b2cf9e8ae04960ddcbb04472d0389fd0372c2973`. De schone checkout had dezelfde commit. De enige aangetroffen tak was main. De Git-geschiedenis, het versielabel in het hoofdmenu en de gecontroleerde uitpakmap bevestigden samen de keuze voor 2.0 Testbouw 32.1.

| Versie | Toegevoegd in | SHA-256 van het oorspronkelijke archief |
| --- | --- | --- |
| 1.3.1 | `e97a103` | `a13b5b6019619592e47b408fabd825b48859de46adacaf3229208d3fe1786475` |
| 2.0 Testbouw 32.1 | `b2cf9e8` | `55810df8fd17131e22b8d76cf274a22a5f0e69a5b8135fd901865541d8f85078` |

De uitpakcontrole vond 401 bestanden, 6.876.942 bytes, geldige CRC's en geen dubbele, ontbrekende, afwijkende of extra bestanden. De herbouwde site komt voor alle 401 paden byte voor byte overeen met het origineel. Dat omvat 399 offlinebestanden met cachesleutel `f66cc539783e8182`. De ZIP-container gebruikt vaste tijdstempels en een vaste volgorde. Daardoor kan zijn hash verschillen bij identieke inhoud. Het spelversienummer is behouden.

De bron gebruikt de modulegrenzen uit de geleverde bundels. Ook de oorspronkelijke witruimte in de spelcode is behouden om de uitvoer exact te reproduceren. Een controle van de eerste import met `git diff --check` kan daardoor bestaande spaties aan regeleinden tonen. Laat automatische formatters de bron niet in één keer herschrijven.

## Installatie in Codex Cloud

De oude Cloud-werkruimte bevatte een uitgepakte installatie met `/workspace/soccer-builds/current` als koppeling. De inhoud daarvan was bij aanvang correct. De externe configuratietekst van de installatie en een eventuele externe startskill waren niet beschikbaar in de checkout of de aangeboden skillcatalogus. Het project levert daarom een eigen [installatiescript](../tools/install.sh), [startskill](../.agents/skills/soccer-stars-start/SKILL.md) en [AGENTS.md](../AGENTS.md).

Het installatiecommando voor een omgeving met de GitHub-checkout van main is

```bash
cd /workspace/Soccer-Stars-Leagues
bash tools/install.sh
```

Dit script bouwt vanuit de gecontroleerde checkout. Alleen een herkende oude snelkoppeling met de huidige archiefhash kan automatisch naar `dist/site` worden omgezet. Gebruik altijd rechtstreeks `dist/site`. Zie de [actuele Cloud-werkwijze](cloud.md). De uitpakmap en de ZIP zijn geen invoer voor de build. Een eerdere Cloud-snapshot waarin `tools/install.sh` ontbreekt moet eerst de schone checkout bijwerken met `git fetch origin main` en `git merge --ff-only origin/main`. Controleer altijd de remote, de werkmap en de commit. Houd een eventuele externe installatie-instelling beperkt tot het bovenstaande commando. Een wijziging in Git publiceert geen instellingen van een aparte Cloud-omgeving.

Bij deze Cloud-installatie maakt het script een verwijzing van `/workspace/AGENTS.md` naar [de projectstart](cloud-start.md) als het pad nog vrij is. Een bestaand bestand blijft behouden. Deze aanwijzing geldt uitsluitend voor Soccer Stars Leagues en verwijst naar de volledige instructies en startskill in de repository. Zo blijft de inhoud op één plaats beheerd.

Start Codex bij voorkeur in de repository. Daar kan Codex de volledige `AGENTS.md` en de beschrijving van de startskill direct inlezen. Vanaf `/workspace` stuurt de verwijzing Codex eerst naar de projectmap. Lees na een fast-forward de actuele instructies en skill opnieuw. Het installatiescript controleert of beide bestanden leesbaar en gevuld zijn. Controleer in een nieuwe Cloud-omgeving of het bovenstaande installatiecommando is uitgevoerd. Alleen een nieuwe fetch bevestigt de actuele GitHub-versie.

## Regressiecontrole

De [testcommando's](../README.md) dekken installatie, distributie en zeven speltests. De zeven speltests zijn ook uitgevoerd op de oorspronkelijke uitgepakte versie. Bij dezelfde uitgangssituatie geven de workers dezelfde resultaten voor het geteste duel. De tests controleren onder meer de fysicatijdstap, de volledige bal over de doellijn, een kaats, botsing, wissels, een lopend schot, herhalingen, strafseries, een volledige carrièrewereld en een speeldag in een eigen competitie.

De Playwright-test gebruikt een tijdelijke uitpakmap van de werkelijk gebouwde ZIP en een leeg browserprofiel. Hij test alle zes spelmodi, opslag, import en export, het starten van beide workers, een gesimuleerde toernooironde, meerdere schermformaten, een oefenschot en offline herladen op het hoofddomein en een projectpad. De controle gebruikt lokaal Chromium, inclusief mobiele emulatie. Een fysieke iPhone, Android-installatie en de productie-instellingen van Cloudflare vallen buiten deze lokale test.

## Herstel zonder de actieve versie te wijzigen

Gebruik in een checkout met volledige historie een aparte map om de situatie vóór de omzetting te bekijken.

```bash
git worktree add --detach ../ssl-herstel b2cf9e8ae04960ddcbb04472d0389fd0372c2973
sha256sum ../ssl-herstel/*.zip
```

Een losse herstelkopie in Git-bundleformaat kan ook zonder GitHub worden ingelezen. Voer dit uit vanuit de map met het gedownloade bestand en kies een lege herstelmap.

```bash
git init ssl-herstel
git -C ssl-herstel fetch ../Soccer-Stars-Leagues-herstel-b2cf9e8.bundle refs/remotes/origin/main:refs/heads/herstel
git -C ssl-herstel switch herstel
sha256sum ssl-herstel/*.zip
```

Controleer de hashes met de tabel. Gebruik herstelde bestanden uitsluitend voor gericht herstel of vergelijking. De Git-kopie bevat geen persoonlijke saves. Exporteer die vanuit het spel via Spelbeheer voordat je van apparaat of domein wisselt.
