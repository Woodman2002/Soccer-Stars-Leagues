---
name: soccer-stars-start
description: Start een nieuwe taak aan Soccer Stars Leagues met een gecontroleerde GitHub-versie en bouw de speelbare site uit de actuele bron.
---

1. Ga naar de checkout van Woodman2002/Soccer-Stars-Leagues. Lees AGENTS.md en bekijk `git status --short --branch` en `git remote get-url origin`.
2. Voer voor een nieuwe taak `bash tools/install.sh` uit. Het script haalt main op, werkt een schone achterlopende checkout uitsluitend via fast-forward bij en vergelijkt de gebouwde bestanden met de distributie. Controleer dat HEAD nu gelijk is aan origin/main en noteer de commit en VERSION. Ga bij netwerkproblemen uit van een onbevestigde versie. Gebruik nooit een ZIP of een eerder uitgepakte map als terugvalbron.
3. Behoud bij lokale wijzigingen of afwijkende commits het werk. Inspecteer de verschillen en gebruik voor een onafhankelijke nieuwe taak een aparte worktree vanaf de opgehaalde origin/main. Hervat een lopende taak met `bash tools/install.sh --check` en beoordeel wijzigingen in main voordat je verder bouwt.
4. Raadpleeg docs/architectuur.md, pas src/ en public/ aan en voer de controles uit README.md uit. Controleer vlak voor oplevering opnieuw met `bash tools/install.sh --check`. Bij een nieuwere basis eerst integreren en opnieuw testen.
