# SSL 3.0 | Nieuwe controle van de interface

De [Pages-ZIP](../Soccer-Stars-Leagues-3.0-Pages.zip) is herkenbaar aan SHA-256 `3cad5fe57515b77b7caa9609551c90d62697b9e28c0f3c9c59bc1889420c232a`. De 560 uitgepakte bestanden zijn vergeleken met de uitgave `558c058e` van commit `680bc440`. De verschillen zijn beperkt tot de stijl van de doelpuntviering, de code van de gebruikersinterface en de gegenereerde serviceworker. De wedstrijd- en carrièreworkers zijn bytegelijk. De [eerdere eindcontrole](interface-eindcontrole-3.0.md) beschrijft de eerdere ZIP. Houd de resultaten per uitgave gescheiden.

## Vier heropende controles

| Onderdeel | Wat ging mis? | Wat is opnieuw gecontroleerd? |
| --- | --- | --- |
| UI-24-03, doelpuntkaart | Bij 568 × 320 en 200% tekst viel bijna 9 pixels van de aftrapknop buiten het venster. Op een smal scherm brak Volendam midden in het woord af. | De kaart past haar tekstgebied aan. Bij zes combinaties bereikten de score, de tekst en de beide knoppen de controle zonder afsnijding. |
| UI-05-12, Verder | De eerste tik na een bod kon verloren gaan. De dialoog verdween al terwijl de wereld nog werd opgeslagen. | De bedienbare vervolgpagina verschijnt na de bevestigde opslag. Op 320 en 390 pixels ging de eerste tik na een contractaanbod van 09.00 naar 11.30 uur. Na een tegenvoorstel om 10.30 uur en in de huurproef volgde de volgende ochtend om 09.00 uur. |
| UI-14-05, biedingen | Het tweede clubkantoor had een andere opslagroute dan de normale transfermarkt. | Beproefd met trainer PSV en eigenaar Magdeburg. Bij vertraagde opslag blijven dialoog en voortgang zichtbaar. Escape verbreekt de opslag niet. Offline herladen herstelt het tijdstip. De huurling staat één keer in de selectie van Magdeburg met de juiste verhuurder. |
| UI-21-04, Eigendom | Na het bladeren stonden de eerste nieuwe spelers 606 of 705 pixels boven het scherm. Bij twee vergeleken trainers stond de eerste volgende kandidaat pas op 2.164 pixels. | Spelers en Staf zetten de nieuwe eerste kaart in beeld. De proef liep op 320 × 568, 390 × 844 en 768 × 1024 en met het toetsenbord op 568 × 320. In elk van de drie staande formaten zijn de vrij- en kooplijsten van twaalf spelers en staflijsten van zes kandidaten gecontroleerd. |

De herhaling gebruikte de scripts `doelpuntviering348.py`, `eigenaarsbod348.py`, `eigenaarshuur349.py` en `eigenaarslijst349.py` in tests. Bij Spelers zijn de namen en codes, het geopende profiel en de terugweg naar pagina twee gecontroleerd. Bij Staf zijn een enkele en een dubbele vergelijking, vorige en volgende pagina en een favoriet getest. De bewaarde vergelijking en shortlist kwamen na offline herladen terug. De 272 clubkassen bleven daarbij gelijk.

### Wedstrijd

De proef speelt via aanraakinvoer een doelpunt in een voorbereide testsituatie. Op 320 × 568 en 568 × 320 werd gewone en dubbele tekst gebruikt. Op 768 × 1024 en 1180 × 820 stond minder beweging aan. De proef meet de score, stilstaande wedstrijdklok tijdens het vieren, het getroffen net, de tribunes en het digitale geluid. Ze vergelijkt de film en heropent de wedstrijd offline. De afzonderlijke proef `goal_recovery.py --goals 8 --seed 731` controleert acht goals en nieuwe aftrappen met afwisselend opnieuw openen of overslaan. Ook de uitslag- en verslagroutes en de mobiele proef zijn herhaald.

De hoorbare balans op echte luidsprekers blijft een aparte controle. De oudere gepaarde reeks van 124 duels met 452 goals, 21 assists en 11 eigen goals hoort bij de [vorige meting](interface-eindcontrole-3.0.md). De spelregels blijven van kracht. Een kaats via een ploeggenoot geeft die speler het doelpunt en de schutter de assist. Na alleen contact met de tegenstander houdt de schutter het doelpunt. Bij een schot in eigen doel krijgt de schutter de eigen goal.

### Bediening en weergave

In de [nieuwe meettabel](interface-metingen-3cad5fe5.tsv) staan 114 bestemmingen op twee telefoonbreedtes. De 14.436 tekstmetingen signaleerden geen afgekapt veld of horizontale paginaoverloop. Van 5.938 bedieningselementen waren er 24 uitgeschakeld. Bij alle 5.914 actieve elementen was het midden bereikbaar. De tien kleine doelen zijn de vijf genummerde wedstrijdschijven op twee breedtes. De lijst en het vergrote veld zijn daarvoor beschikbaar. Er waren 7.222 contrastmetingen op de carrièrepagina’s en 396 op veertien andere weergaven. Geen meting kwam onder de gebruikte grens. Deze uitkomst geldt voor de zichtbare bemonsterde tekst.

De schermafdrukken zijn vergeleken met de overeenkomstige captures van 558c058e. Van de 228 waren er 203 bytegelijk. Verschillen van meer dan drie grijswaarden lagen in de onderste menuknop. De overige verschillen waren gering. Deze vergelijking detecteert wijzigingen ten opzichte van de vorige spelversie. Ze bewijst geen pixelgelijkheid met aangeleverde ontwerpen.

### Bieden en de spelklok

De koopproef voor Wout Kuipers gaf bij gewone en vertraagde opslag met één tik 09.00 → 11.00 uur. De kopende club betaalde € 134.000 en zou € 130.000 later betalen. De voorwaarde van 20% doorverkoopwinst en € 1.234 per goal bleef na herladen behouden. In andere scenario’s zijn afwijzen, zelf intrekken, een herzien loon, een gewijzigd pakket en aanvaarden beproefd. Bij afwijzen en intrekken bleef de uitgave nul. Ook de route via een specifieke kalenderdag, betalen via een tweede kantoor, wijzigen van een huurvoorstel, clubontwerp, teruggaan, annuleren, offline laden en dubbel bevestigen zijn opnieuw doorlopen.
