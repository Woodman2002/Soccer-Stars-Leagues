---
name: soccer-stars-start
description: Start of hervat elke opdracht aan Soccer Stars Leagues. Controleer de actuele bron, bescherm lopend werk, test naar risico en lever bij spelwijzigingen de geteste Pages-ZIP.
---

# Start en continuïteit

1. Lees de opdracht en de volledige `AGENTS.md`. Controleer in de projectmap de identiteit van `origin` (Woodman2002/Soccer-Stars-Leagues), `git status -sb`, HEAD, `VERSION` en relevante branches. Toon geen toegangstokens. Vergelijk ook lopend werk, recente overdrachten en aangeleverde versies op herkomst, inhoud en ontbrekende wijzigingen. Een bestandsdatum, ZIP, cloudkopie of hoger nummer bewijst geen actualiteit.
2. Nieuwe taak op de goedgekeurde basis (standaard GitHub main) → `bash tools/install.sh`. Verifieer `git rev-parse HEAD origin/main` en lees versie, instructies en deze skill opnieuw na bijwerken. Hervatting → `bash tools/install.sh --check` en beoordeel de verschillen. Bij mislukte fetch blijft actualiteit onbevestigd. Herstel toegang of beperk conclusies tot de aantoonbare lokale versie.
3. Behoud eigen en andermans werk. Vergelijk bij afwijkingen beide ontwikkellijnen. Gebruik zo nodig een afzonderlijke branch en worktree vanaf de geverifieerde basis. Integreer relevante recentere verbeteringen zorgvuldig. Bewaar vóór risicovol werk een herstelcommit of veilige kopie inclusief relevante lokale wijzigingen. Vermijd reset, clean, geforceerde push en stil overschrijven. Vraag alleen bij een wezenlijke onbesliste keuze of ontbrekende machtiging.

# Ontwikkelen

- Onderzoek de oorzaak en gevolgen voor gekoppelde systemen. Behoud bewezen functionaliteit en offlinegebruik. Kies de eenvoudigste duurzame oplossing. Meld relevante risico’s en verbeterkansen. Architectuur, taal, hulpmiddelen, uiterlijk en spelvormen mogen met de opdracht evolueren. Werk bij een overstap ook bouw, tests en documentatie bij.
- Laat kwaliteit, omstandigheden en beslissingen van spelers, trainers en clubs doorwerken. Geef mens en AI in gelijke context dezelfde regels, mogelijkheden, beperkingen en fysica. Geen voorkennis, verborgen compensatie, scripting of afgedwongen uitslagen, loopbanen of economische ontwikkelingen. Succes, fouten, dominantie en neergang mogen vanzelf ontstaan. Diagnoseer afwijkingen zonder op gewenste cijfers te sturen.
- Raadpleeg de actuele README, architectuur en lockfiles. Bewerk broncode, nu `src/` en `public/`. Controleer gedeelde bundels en varianten. Houd omgevingswerk gescheiden van spelwijzigingen. Installeer gericht en geïsoleerd. Controleer bron, licentie, kosten en rechten. Houd geheimen en privégegevens buiten builds, logs en Git.

# Bewijs en oplevering

- Reproduceer vooraf en vergelijk achteraf. Test naar risico, inclusief regressies, grensgevallen, saves en migraties. Controleer waar relevant AI, fysica, bediening, touch, verschillende schermen, offlinegebruik, opslag, geheugen en snelheid. Scheid browseremulatie van echte apparaten.
- Bij systeemwijzigingen controleer ook transfers, financiën, ontwikkeling en historie. Gebruik de echte spelmotor, meerdere seeds en passende looptijden, zo nodig 50+ seizoenen. Gebruik onafhankelijke processen voor verschillende seeds. Leg versie, instellingen, werkelijk bereikte duur en afwijkingen vast. Manipuleer geen tests of speluitkomsten.
- Elke spelwijziging krijgt een volledige speelbare ZIP. Volg de releaseprocedure in README. Synchroniseer versielabel en VERSION. Bouw met `python3 tools/build.py --release` en voer `bash tools/install.sh --test` uit. Controleer dat de uitpaktest precies de te leveren ZIP gebruikt, met index.html bovenin en zonder ontwikkelbestanden. Herhaal na veranderingen. Controleer actuele Pages-limieten. Publiceer alleen met toestemming.
- Controleer de diff en vlak voor afronding opnieuw `bash tools/install.sh --check`. Integreer nieuwe wijzigingen en hertest. Leg alleen passend, getest werk vast met bron en bijbehorende export. Push, PR en merge uitsluitend binnen de gegeven toestemming. Verifieer de remote commit en opname in de goedgekeurde tak. Bij ontbrekende synchronisatie lever een overdraagbare patch of bundle met basiscommit en vermeld de resterende stap.
- Rapporteer wijzigingen, redenen, versie, commit, branch, centrale status, meetresultaten, resterende risico’s, beperkingen en overgeslagen tests. Scheid bewijs van verwachtingen. Geef bij spelwijzigingen altijd een directe link naar de gecontroleerde ZIP in de werkruimte met SHA-256 en vermeld eventuele beperkte beschikbaarheid. Markeer een niet-geverifieerde build duidelijk.
