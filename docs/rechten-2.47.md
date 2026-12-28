# Rechten en privacy bij Soccer Stars Leagues

**Fase 1 · Inventarisatie van 2.46.1 op `912b1e1`.** Geen instellingen of spelbestanden gewijzigd. De gemelde openbaarheid van de repository en Pages is het uitgangspunt. Abonnement en live-instellingen zijn niet ingezien.

**Advies.** Kies voor nieuwe commits GitHub-noreply. Regel voor verdere openbare verspreiding toestemming of vervang de geluiden en emblemen. Alleen de repository privé maken lost de rechtenvraag niet op. Ontbrekend bewijs betekent ook niet dat een inbreuk vaststaat.

## 1. Welk geluid komt waar vandaan?

[Alle 149 geluiden per bestand](geluiden-2.47.csv) · Gebruik, bron, eventuele kniptijden, [bronregel](../public/assets/LICENSE-audio.txt), licentie, risico, eigen vervanger en SHA-256. De CSV gebruikt puntkomma’s.

| Bron volgens de meegeleverde informatie | Bestanden | Wat de informatie aantoont |
| --- | ---: | --- |
| 34 aangeleverde schermopnamen | 134 | Geen afzonderlijke publicatielicentie meegeleverd. Bij 132 fragmenten staan kniptijden. Bij `rodaMarkt` en `rodaGoal` staat een omschrijving. |
| Sports Sound Effects | 14 | De bronbestanden droegen de naam Soundza. Voor 13 effecten noemt de lijst bronnen per groep. Alleen `stands` heeft één afzonderlijke verwijzing. De voorwaarden ontbreken. |
| Mix `bed.mp3` | 1 | Twee bestandsnamen met `freesound_community`. Daaruit valt voor geen van beide opnamen een licentie af te leiden. |

**P1 · Eerst controleren (120).** De [geluidsmodule](../src/ui/audio.js) koppelt 117 thuisgezangen aan 108 clubs en één goaltune aan Roda JC. Ook het algemene gezang `stands` en het protest `schaam` verdienen voorrang. Naast de opname kunnen tekst, compositie, uitvoering en herkenbare stemmen afzonderlijke toestemming vergen.

**P2 · Daarna controleren (29).** Ook de overige effecten en publieksreacties zijn niet aantoonbaar vrijgegeven. De indeling berust op documentatie en spelgebruik. De oorspronkelijke opnamen en rechthebbenden zijn niet onafhankelijk vastgesteld.

## 2. Geluid behouden met eigen of vrij bruikbaar materiaal

- Neem fluitjes, balcontact, paal en schijven zelf op. Neem met instemmende deelnemers applaus, geroezemoes en woordloze kreten op. Varieer groepsgrootte, klappen en akoestiek per club. Vermijd bestaande liederen, herkenbare leuzen en achtergrondmuziek.
- Kies extern bij voorkeur [CC0](https://creativecommons.org/publicdomain/zero/1.0/). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) kan met maker, bron, licentielink en vermelding van wijzigingen. Controleer per opname de bevoegdheid van de aanbieder, toestemming voor stemmen en verspreiding als los bestand in Git, ZIP en offlinecache.
- Bewaar per bestand bewijs, datum en gebruiksrechten. Houd ondertekende toestemmingen privé. Publiceer de vereiste credits. Test later volume, herhaling en offlinewerking. Dempen alleen laat de opnamen in de download staan.

## 3. Herkenbare eigen clubemblemen

Elk van de [272 clubs](../src/data/clubs.js) heeft een [logobestand](../public/logos). Ik vond geen toestemming per logo in de repository. Beoordeel beeldrechten, merken en mogelijke verwarring over officiële samenwerking.

Gebruik de [embleemontwerper](../src/ui/career.js) voor eigen letters, kleurvlakken en geometrische patronen. Voor Roda JC bijvoorbeeld een gele ruit met een zwarte K en twee verspringende vlakken voor Kerkrade. Vermijd nagetekende wapens, officiële lettervormen, sponsors en herkenbare composities. Controleer ook clubnamen, afkortingen en kleurencombinaties. Kies bij twijfel een fictieve naam met plaatsaanduiding.

Behoud club-ID’s, paden en zelfgemaakte clubs. Test herkenbaarheid op mobiel, in ranglijsten en op de schijven. [De schijfweergave](../src/ui/discs.js) haalt kleuren uit het logo. Controleer ook twee gelijkgekleurde tegenstanders.

## 4. Wat verandert bij een privérepository?

| Onderdeel | Gevolg op GitHub.com |
| --- | --- |
| GitHub Free | GitHub haalt de Pages-site automatisch offline als de openbare repository privé wordt. Controleer bij een eigen domein vooraf de DNS-verwijzing. |
| Pro, Team of Enterprise Cloud | Pages kan vanuit een privérepository publiceren. De site en de uitgeleverde bestanden zijn doorgaans publiek. Controleer na een wijziging de nieuwe bouw, het adres en bestaande links. |
| Besloten Pages-site | Voor geschikte projectsites van organisaties met Enterprise Cloud vanuit een private of interne repository. Leestoegang tot de repository bepaalt de toegang. Persoonlijk Pro volstaat hiervoor niet. |
| Releases en ZIP | Alleen wie de repository mag lezen, kan de releases en bijlagen openen. Anonieme downloads van de ZIP en het controlebestand vervallen. |
| Publicatie | De [workflow](../.github/workflows/deploy.yml) start Pages en de [releasecontrole](../tools/github-release.sh) afzonderlijk na de bouw op main. Let op inbegrepen Actions-capaciteit en mogelijke kosten. Een bestaande Cloudflare Pages-site blijft afzonderlijk beheerd. |

Eerdere downloads, openbare forks en lokale kopieën verdwijnen niet vanzelf. Exporteer vóór een adreswijziging carrières. Browseropslag verhuist niet vanzelf mee naar een ander domein.

GitHub-documentatie over [zichtbaarheid en forks](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility), [Pages per abonnement](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [toegangsbeheer](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites), [adreswijzigingen](https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites), [Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) en [Actions](https://docs.github.com/en/actions/concepts/billing-and-usage).

## 5. Hoe gebruik ik noreply voor nieuwe commits?

1. Ga naar [GitHub → Settings → Emails](https://github.com/settings/emails). Vink **Keep my email addresses private** aan voor handelingen via de website. Kopieer het exacte GitHub-noreply-adres dat daar staat. Het formaat verschilt per account.
2. Open de projectmap in elke ontwikkelomgeving. Vervang de tekst tussen aanhalingstekens door het gekopieerde adres. De eerste opdracht geldt alleen voor deze checkout. De tweede leest de effectieve waarde terug.

   ```bash
   git config --local user.email "PLAK-HIER-HET-GITHUB-NOREPLY-ADRES"
   git config --get user.email
   ```

3. Met `--global` stel je een standaard voor alle projecten van die gebruiker in. Lokale instellingen hebben voorrang. Controleer vóór de eerste push privé de auteur en de vastlegger via `git log -1 --format='%ae %ce'`. Deel de uitvoer niet. Controleer ook automatische commits.
4. Optioneel geeft **Block command line pushes that expose my email** extra bescherming. GitHub controleert alleen het auteursadres van de recentste commit tegen de privé-adressen van je account.

In alle 111 bereikbare commits op dit punt van main bevatten beide velden een adres buiten GitHubs noreply-domein. Dit zegt niet van wie elk adres is. Noreply anonimiseert het account niet en wist eerdere vermeldingen niet. Herschrijven van de geschiedenis raakt commitnummers en releaseverwijzingen en vergt een afzonderlijke beslissing.

GitHub-documentatie over [de instelling](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address), [de adresvorm](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference) en [de pushblokkade](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/blocking-command-line-pushes-that-expose-your-personal-email-address).

### Omvang van de controle

Alle 149 mp3’s, 272 WebP-logo’s en de bronlijst zijn bytegelijk aan de bestanden in `Soccer-Stars-Leagues-2.46.1-Pages.zip`. Alle 422 staan met de juiste SHA-256 in het offlinebestandsoverzicht van de ZIP. Voor een definitief oordeel over rechten zijn de oorspronkelijke afspraken en zo nodig juridisch advies nodig.
