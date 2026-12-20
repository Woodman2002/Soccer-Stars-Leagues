---
name: soccer-stars-start
description: Gebruik bij het starten of hervatten van een taak aan Soccer Stars Leagues. Controleer de GitHub-basis, lees alle projectinstructies en verifieer de bouw van de actuele versie.
---

1. Werk vanuit de hoofdmap van `Woodman2002/Soccer-Stars-Leagues`. Lees `AGENTS.md` volledig, inclusief de technische werkwijze. Controleer `git remote get-url origin` en `git status --short --branch`.
2. Voer bij een nieuwe taak `bash tools/install.sh` uit. Het script haalt main op, werkt een schone achterlopende checkout via fast-forward bij en vergelijkt de bouw uit broncode met de distributie. Controleer daarna met `git rev-parse HEAD origin/main` dat de commits gelijk zijn en lees `VERSION`. Lees na een update zowel `AGENTS.md` als deze startskill opnieuw volledig. Pas de actuele instructies toe.
3. Behoud lokale wijzigingen en eigen commits. Gebruik bij afwijkende geschiedenis zo nodig een aparte worktree vanaf de opgehaalde `origin/main`. Hervat een lopende taak met `bash tools/install.sh --check`. Een mislukte fetch laat de actualiteit onbevestigd. Gebruik geen ZIP, oude uitpakmap of Cloud-snapshot als terugvalbron.
4. Raadpleeg `docs/architectuur.md`. Bewerk voor spelwijzigingen de bron in `src/` en `public/`. Laat bij opdrachten die alleen de ontwikkelomgeving raken de spelbestanden ongemoeid. Kies de toepasselijke controles uit `README.md` en `AGENTS.md`.
5. Controleer vlak voor oplevering opnieuw met `bash tools/install.sh --check`. Integreer een nieuwere basis zorgvuldig en herhaal de controles. Volg voor spelupdates de releaseprocedure in `README.md` en lever de gecontroleerde Cloudflare Pages-ZIP rechtstreeks ter download aan.
