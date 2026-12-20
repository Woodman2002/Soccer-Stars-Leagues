# Soccer Stars Leagues

- Volg bij iedere nieuwe taak de lokale startskill in [.agents/skills/soccer-stars-start/SKILL.md](.agents/skills/soccer-stars-start/SKILL.md). Start met `bash tools/install.sh`. Verifieer de remote, de commit en VERSION. Bij het hervatten van eigen werk gebruik je `bash tools/install.sh --check`.
- Alleen de bron in de actuele Git-checkout bepaalt het spel. Bewerk `src/` en `public/` en bouw met `python3 tools/build.py`. Werk nooit in een ZIP, `dist/`, een automatisch uitgepakte map of een oude Cloud-snapshot.
- Lees [de architectuur](docs/architectuur.md) voor de afhankelijkheden. Respecteer de bestaande fysica, AI, opslag, stijl, mobiele bediening en offlinewerking buiten de gevraagde wijziging. Vermijd massale herformattering. Controleer bij gedeelde code alle drie de bundels en de twee bestaande varianten.
- Start tests vanuit de projectmap volgens [README.md](README.md). Lever na wijzigingen aan spelbestanden één actuele ZIP op via de beschreven releaseprocedure. Neem alleen de gebouwde site op. Houd tests, documentatie en bronbestanden voor ontwikkeling erbuiten.
- Verifieer opnieuw dat origin/main een voorouder van HEAD is. Behoud lokale wijzigingen, integreer nieuwe upstream-wijzigingen zorgvuldig en herhaal de controles. Rapporteer commit, controles, eventuele beperkingen en de downloadlink.
