# Voorstel voor opslag van de Pages-ZIP buiten Git

**Besluit gevraagd voor een latere wijziging.** De [huidige procedure](../README.md#update-voor-pages) blijft gelden. Deze analyse wijzigt geen rechten, versietags, publicatie of bestanden op GitHub.

## Wat de huidige workflow doet

De [workflow](../.github/workflows/deploy.yml) controleert bij een voorstel voor `main`, een push naar `main` en handmatige uitvoering de site en de ZIP. [De bouwstap](../tools/build.py) vergelijkt met `--check-release` de bestandspaden en uitgepakte bytes van de ZIP in de projectmap met de actuele bron. De browsertest gebruikt de distributie in `dist`. Een tweede controle volgt na de tests.

Op `main` gebruiken twee afzonderlijke taken de geslaagde bouw. GitHub Pages ontvangt `dist/site`. De releasetaak haalt dezelfde commit op. [Het releasescript](../tools/github-release.sh) leest de ZIP in de projectmap, controleert het archief en maakt voor een nieuw versienummer een tag en een release met de ZIP en het SHA-256-bestand. Voor een bestaande tag vergelijkt het script de ZIP met die in de getagde bron. Na elke publicatie of controle downloadt het beide bestanden en vergelijkt de bytes. Deze handelingen publiceren niets op Cloudflare.

## Wijzigingen die samen nodig zijn

1. **Eén getest archief.** Bewaar de gebouwde ZIP alleen onder `dist/`. Laat een controlecommando de uitgepakte bytes rechtstreeks tegen de bron controleren. Leg vóór de browsertest de SHA-256 van dit archief vast en controleer dezelfde hash na alle tests. Een ontbrekend, vervangen of gewijzigd bestand moet de taak laten falen.
2. **Overdracht tussen taken.** Laat de bouw na succes op `main` een tijdelijk, aan deze workflowuitvoering en commit gebonden artefact met precies deze ZIP, haar controlesom en het versienummer doorgeven. Laat de releasetaak het artefact ophalen, de hash en versie controleren en de geteste bytes publiceren. Bouw in die taak geen nieuwe ZIP. Alleen deze publicatiestap heeft schrijfrechten nodig voor een release. Een pull request mag geen tag of release maken.
3. **Vaste versies.** Controleer voor een nieuwe tag dat de geteste commit nog bij `main` hoort. Download bij een bestaande release de ZIP en de controlesom van die tag. Vergelijk met de geteste bestanden. Stop bij ontbrekende bestanden, een afwijkend archief of een bezette tag zonder release. Overschrijf niets. Een gewijzigde distributie vraagt een nieuw versienummer. Laat de tijdelijke kopie na een korte bewaartermijn vervallen.
4. **Overgang.** Pas tegelijk de bouw-, installatie- en distributieproeven, Cloud-configuratie, overdrachtsinstructies en verwijzingen naar de ZIP in de projectmap aan. Gebruik voor Git-gekoppelde Pages de bronbouw met `dist/site` als uitvoer. Controleer een schone checkout zonder ZIP, een bestaande installatie, een herhaalde release, een afgewezen vervanging en herstel na een onderbroken upload. Lever de gebruiker nog steeds de rechtstreeks downloadbare, geteste Pages-ZIP met hash.
5. **Geschiedenis behouden.** Verwijder bij de goedgekeurde overgang alleen de actuele ZIP uit de nieuwe bronversie en sluit toekomstige distributies uit van Git. Eerdere commits en tags blijven intact. Dit beperkt verdere groei. Het bespaart de ruimte van oude ZIP-bestanden in de bestaande Git-geschiedenis niet.

Bij storing blijft de laatste gecontroleerde release beschikbaar. Bewaar de lokale testkopie en het tijdelijke artefact totdat de nieuwe download is geverifieerd. Stel een publicatiefout expliciet vast, ook wanneer de afzonderlijke Pages-taak al is geslaagd.
