# Cloud en simulaties

## Eenmalig inrichten

Koppel alleen `Woodman2002/Soccer-Stars-Leagues` via HTTPS. Kies `main` en, indien beschikbaar, vernieuw de checkout voor nieuwe chats. Gebruik de standaard map of pas het eerste commando aan. Gebruik in de installatie-instelling van de omgeving

```bash
cd /workspace/Soccer-Stars-Leagues || exit 1
bash tools/install.sh
```

Start bij voorkeur in de repository. Laat de startinstructie verwijzen naar de volledige `AGENTS.md` en `.agents/skills/soccer-stars-start/SKILL.md` in Git. Bij starten boven de repository maakt de installatie onder /workspace een verwijzing naar `docs/cloud-start.md` als de plaats vrij is. Gebruik voor een andere werkruimtemap de absolute bovenliggende map als `SSL_WORKSPACE`. Controleer in een nieuwe chat of de verwijzing en de actuele bestanden er zijn. Een gewijzigd omgevingsprofiel vergt apart opslaan en publiceren. Controleer de beschikbaarheid van de startinstructies met `python3 tests/codex_start.py` als de CLI deze diagnose ondersteunt.

Behoud beperkte netwerktoegang, de pakketbeheerdergroep en alleen toegang tot de gekozen repository. Chromium uit de omgeving voorkomt een aparte browserdownload. Bewaar geen sleutels in de checkout of in de installatie. Gebruik tijdelijke browserprofielen en serveer lokaal alleen de uitvoermap.

## Opdrachten

| Doel | Opdracht |
| --- | --- |
| Nieuwe taak, gecontroleerde basis en build | `bash tools/install.sh` |
| Eigen werk hervatten of basis voor oplevering opnieuw vergelijken | `bash tools/install.sh --check` |
| Lokale bouw tijdens ontwikkeling | `python3 tools/build.py` |
| Testserver voor eigen gebruik | `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist/site` |
| Alleen bij een spelrelease, na de versiecontrole uit README | `python3 tools/build.py --release` |
| Volledige technische controle inclusief uitpakken en Chromium | `bash tools/install.sh --test` |

`--check` accepteert eigen werk als de actuele basis in HEAD zit. Dit bewijst niet dat de eigen commit op GitHub staat. `--test` kan ook zonder GitHub werken als de hulpmiddelen beschikbaar zijn. Deze modus verifieert de inhoud en toont de SHA-256 van het geteste bestand. Controleer de definitieve download na kopiëren. Een oude of afwijkende ZIP in de projectmap blokkeert de vergelijking. Bewaar afwijkende bestanden voor onderzoek. Een onbekende inhoud van dist/site wordt niet stil verwijderd.

GitHub main is standaard de goedgekeurde basis. Bij een expliciet gekozen andere basis gebruik je voor start en controle dezelfde `SSL_BASE_BRANCH` en pas je de vergelijking in de startinstructie aan. Alleen de gekozen tak of Cloud-tak work kan automatisch vooruit. De lokale testparameter `SSL_LOCAL_ORIGIN` accepteert uitsluitend een exact opgegeven absoluut mappad. Laat deze in Cloud uitgeschakeld. Bij onvolledige geschiedenis controleer je de herkomst en haal je waar nodig meer historie op.

Laat updates per taak via een aparte branch en na toestemming via een pull request naar main gaan. Vereis geslaagde controles en een actuele basis. De bestaande workflow kan na een merge GitHub Pages publiceren. Voorkom ongewenste publicatie. Controleer daarna de remote en de opname van de wijziging. Na squash of rebase vergelijk je de uiteindelijke bestanden en de nieuwe mergecommit. Houd de laatste goedgekeurde SHA bij de overdracht. Een volgende chat gebruikt een nieuwe fetch. Voor herstel gebruik je bijvoorbeeld `git worktree add --detach ../ssl-herstel <sha>` in een vrije map en neem je gericht wijzigingen over.

## Gereedschap

De huidige Python-build heeft geen externe runtimepakketten. De installatie hergebruikt exact passende Python-testpakketten of installeert de vastgelegde versies in dist, gescheiden per Python-versie en hash van het lockbestand. Wijzig en test deze versies samen met de CI. Bij ontbrekend Python 3.10+ probeert het script uv met Python 3.12. Zonder geschikte Node gebruikt het waar beschikbaar de Node 24+ uit Playwright voor de speltests. Zonder systeembrowser probeert het Playwright Chromium headless shell. Controleer bij problemen downloadrechten, OS-bibliotheken en beschikbare schijfruimte.

De gewijzigde PATH geldt binnen het script. Gebruik voor losse commando’s de aanwezige systeemtools of de bij de installatie aangemaakte Python-omgeving. Bij een nieuw npm-project met package-lock.json kan een ontbrekende node_modules met npm ci worden ingericht zonder installatiescripts. Bestaande pakketten worden alleen gecontroleerd met npm ls. Controleer bij lockwijzigingen in een schone kopie. Beoordeel lifecycle-scripts apart. Andere manifesten zijn signalen voor gericht onderzoek. Pas de technische aanpak aan als het project verandert.

## Lange simulatie

Bouw eerst de actuele bron. Gebruik het ingebouwde carrièrepad met automatische dagverwerking. De standaardwedstrijdduur blijft behouden tenzij je expliciet een andere duur kiest.

```bash
node tools/simulate.mjs --seed 123 --seasons 50 --steps 2
node tools/simulate.mjs --seed 123 --seasons 50 --resume
```

Een stap verwerkt tot 14 dagen. Het seizoensgetal is een absoluut doel. Weglaten van `--steps` laat de run doorgaan tot dat doel of een fout. `--half 6` kiest een korte spelinstelling. Herhaal deze optie bij hervatting. De procedure gebruikt geen handmatige trainersbesluiten en simuleert vanuit club c0. Vergelijk ook andere scenario’s als het onderzoek dat vraagt.

Het programma rapporteert JSON-regels met workerhash, voortgang, wedstrijdtelling, uitslaghash, tijd, procesgeheugen en omvang van het laatste controlepunt. Het controleert o.a. uitslagen, kaswaarden, clubaantal en seizoensovergang. Bewaar stdout bij langere runs in een eigen logbestand. Controleer het laatste werkelijk bereikte jaar. Bij doel 50 hoort afsluiting van jaar 50 en start van 51. Een beperkte staptest bewijst geen volledige langetermijnstabiliteit.

Eén atomair vervangen controlepunt per seed en wedstrijdduur staat in `dist/sim-*/world.v8`. Gebruik alleen eigen vertrouwde controlepunten, dezelfde Node-versie en dezelfde spelworker. Bewaar ze afzonderlijk voor overdracht. Dit is geen spelbackup en deze map valt buiten Git en de publicatie. Laat dezelfde seed en duur nooit tegelijk in dezelfde map draaien. Vergelijk onafhankelijke seeds parallel binnen de gemeten CPU- en geheugenruimte. Controleer na het wijzigen van de motor opnieuw wat de runner meet.
