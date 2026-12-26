# De schutter en het eigen doelpunt

De schutter is de speler die de zet begint. Bij het loslaten legt het spel vast voor welke ploeg hij speelt en op welke plek hij in de selectie staat. Het nummer van het schijfje kan later door een wissel bij een andere speler horen.

- Scoort de ploeg aan zet, dan krijgt de schutter het doelpunt. Ook via een band, een ploeggenoot, een verdediger of een keten van botsingen. Zo’n treffer telt ook als poging op doel.
- Gaat de bal tijdens dezelfde beurt in het eigen doel, dan krijgt de schutter een eigen doelpunt. De andere ploeg krijgt het punt. Een verdediger die tijdens de beurt van de tegenpartij tegen de bal wordt geduwd krijgt geen eigen doelpunt of aftrek voor de tegengoal.
- Bij een assist moet een andere ploeggenoot de bal rechtstreeks naar de schutter spelen. De schutter raakt de bal als laatste aanvaller. Latere afbuigingen via de tegenstander verbreken deze laatste combinatie bij een doelpunt niet. De schutter kan zichzelf geen assist geven. Een eigen doelpunt levert geen assist op.
- De regel verandert de geldigheid van een aftrap, strafschoppen of de doelgrens niet. Dezelfde registratie geldt bij handmatige bediening, toekijken en simuleren.

Eerdere doelpunten, statistieken en films blijven bewaard. Een oudere carrière met een schot dat al onderweg was, verwerkt dat ene schot volgens de toenmalige contactregel. De nieuwe regel gaat bij de volgende zet in. Reddingen en blokkades blijven gebaseerd op de werkelijke baan en de richting vóór contact.

## Kanswaarde

De xG hoort bij de ploeg aan zet en de speler die de zet begint. Daarvoor worden op kopieën van het veld twaalf tot zestien legale variaties van de gekozen zet doorgerekend. De werkelijke afloop blijft bij de berekening buiten beeld. De gemeten kans heeft geen zeggenschap over de kracht, de baan, de uitslag of de toekenning van een doelpunt.

Bij bijna maximale kracht moeten beide nabije varianten naar beneden afwijken. Een iets hardere bal kan bijvoorbeeld anders afketsen. Vanaf deze versie worden daarom ook twee succesvolle varianten aan die grens met twee fijnere varianten gecontroleerd. De fijnere waarnemingen vervangen bij afwijking het eerdere paar in de kansberekening. Hetzelfde schot telt niet dubbel mee. Een schatting dicht bij nul of één blijft onzeker.

## Controle

De proeven in `tests/tactics.test.mjs`, `tests/chance.test.mjs` en `tests/xg-maximum42.test.mjs` behandelen onder meer de schutter, van kant wisselen, de naam na een wissel, hervatten tijdens een schot, een teruggekaatste bal en een bal die alleen bij lagere kracht binnengaat. Het vaste praktijkvoorbeeld van volle kracht is de zevende gemeten actie in wedstrijd 27 van startwaarde 73186. Met `tools/xg-audit.mjs --standard --validate --paired` is de schatting apart te vergelijken met een eerder gebouwde versie via `--reference`.
