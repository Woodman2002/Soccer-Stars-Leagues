# Beslissingen op het veld

## Van aftrap tot tegenzet

Een oefenwedstrijd met twee carrièreclubs gebruikt de spelers, trainer en omstandigheden van die dag. Een wijziging van de vijf op het veld kan de besluitvorming al binnen dezelfde wedstrijd beïnvloeden. Er is geen aparte tactische klasse voor een club, land, divisie of speler met de besturing in de hand. Het keuzemenu in een losse snelle wedstrijd kan nog steeds een expliciet denkniveau instellen.

In de eerste herziening veranderde een trainersruil ook de meetlat waarmee een team de balpositie inschatte. Met vaste opstellingen liet alleen het onderling ruilen van vier trainersvaardigheden bij Bayern en Helmond een verschil van 5,31 doelpunten per wedstrijd zien in zestien gekoppelde starts. In de tweede versie blijft de waarneming bij dezelfde vijf spelers gelijk. Het effect op het doelsaldo was in die reeks 2,88. Dat is het gezamenlijke gevolg voor de twee teams in die opzet. Eén trainer heeft geen vaste waarde in doelpunten.

Bij de eigen doellijn heeft een ploeg zichtbare referenties aan de palen en de lijn. De AI kan de nabije ruimte zorgvuldiger inspecteren, langs de zijkant uitverdedigen of een schijf uit de gevarenzone halen. Zo kan zij ook letten op een tegenstander die een verdediger tegen de nog stil liggende bal kan duwen. Een ricochet of een geduwde schijf kan alsnog een eigen doelpunt veroorzaken. De scoreverwerking en botsingen blijven gelijk.

De ploeg vergelijkt een directe kans met onder meer kaats, wegleggen, aansluiten, druk en dekking. Hoeveel daarvan zij grondig kan onderzoeken hangt af van de inschatting van het team en de verstreken bedenktijd. Bij complexe situaties kan zij na een waarschijnlijke tegenzet ook een eigen vervolg beoordelen en een tweede antwoord onderzoeken. Daarbij rekent zij met de verbruikte schotkracht van beide schutters op een kopie. Ze kent geen toekomstige blessures, wissels, besturingsinvoer of toevalstrekkingen. De tijd tot rust of eindsignaal bepaalt of een vervolg nog kan plaatsvinden.

## 21.1 Afwegingen aan de bal

| Onderdeel | Berekening en reden | Grenzen en gevolgen |
|---|---|---|
| Bal en schijven waarnemen | Per actieve speler 80% actuele precisie en 20% individueel inzicht. Gemiddelde van de aanwezigen. Inzicht is een blijvend persoonskenmerk uit de spelersidentiteit. | De trainer verscherpt de ogen van de spelers niet. Het schattingsraster loopt van een negende tot tweemaal 0,3 balstraal. Bij acuut gevaar kan het lokale raster tot tweemaal zo fijn worden. Geen rechtstreekse invoer van de werkelijke eindpositie. |
| Spelinzicht op het veld | 72% precisie, 18% kracht en 10% gevoel, maal actuele inzetbaarheid. Gevoel weegt inzicht voor 55% en eerdere ervaring voor 45%. Ervaring is minuten gedeeld door minuten plus 2.520. Zonder loopbaangegevens is de schatting een half. | Oefening kent afnemende meeropbrengst. Alleen aanwezige spelers tellen mee. Massa werkt vooral via botsing, dekking en veldsterkte. Conditie beïnvloedt hoe lang spelers hun mogelijkheden houden. |
| Trainer | 42% management, 18% aanpassingsvermogen en 40% aanval bij druk naar voren of verdediging in het andere geval. De totale tactische inschatting komt voor 32% van deze trainer en voor 68% van het veld. | Begrensd tot 1–99 voor de zoekfunctie. Dit is een keuze voor de taakverdeling. Geen gewicht in de score, geen vast verschil tussen sterktegroepen. |
| Zoekwerk | Breedte neemt toe vanaf 42 via het positieve deel van (inschatting − 42) / 40. De basisverkenning blijft. Het aantal te onderzoeken ideeën begint met 18 plus de breedte maal 30 of bij extra aandacht 38. Dit wordt geschaald met de beurtduur gedeeld door 1.030 en de wortel van de beschikbare fractie aan bedenktijd. | Eindige zoekruimte. Daardoor mist ook een topploeg mogelijkheden. Het aantal onderzochte antwoorden en eigen vervolgen hangt af van de beschikbare tijd. Bij een vaste stand is de berekening reproduceerbaar. |
| Reactie op het spel | Voor patroonherkenning 55% stafobservatie en 45% inzicht op het veld. Na vier geobserveerde tegenzetten tellen patronen uit dit duel mee. Het gewicht van oude beelden neemt af. | Een achterstand, aggregaat of vereiste overwinning kan tot meer risico leiden. Er verandert niets aan kracht, hoek, klok of botsing. Risico op een direct eigen doelpunt blijft ook bij haast relevant. |

## 21.2 Spelen en kijken

| Handeling | Gebruiker | Computer | Gemeenschappelijke voorwaarde en controle |
|---|---|---|---|
| Opstellen | Eigen keuze binnen de rechten van de rol. | Identieke selectievoorwaarden. De trainer gebruikt eigen voorkeuren en eerdere waarnemingen. | Openbare wedstrijdhistorie en actuele inzetbaarheid. De nieuwe opstelling van de tegenpartij mag de eigen aftrapkeuze niet verraden. Getoetst met verwisselde partijen en opstellingen. |
| Schieten | Aanraken en slepen. Na aantikken kan de trek op een lege plek beginnen. De tweede vinger op de schijf stuurt fijner. | De planner zoekt wettige hoeken en vermogens in de ruimte die de speler heeft. | Dezelfde loslaathoek, maximale snelheid, massa, inspanning en botsingsfysica. Gelijke ingevoerde zet in de motor gecontroleerd. De handeling op een klein scherm vergt motorische precisie. |
| Competitie en kijken | Zelf spelen of kijken wanneer de aangestelde trainer coacht. | Zelfde beslisroute voor de teams die de computer bestuurt. | Geen afgeleide uitslag uit een rating. Gelijktijdige verwerking van verschillende wedstrijden is apart gecontroleerd tegen opeenvolgende verwerking. De toets met aanraakgebaren is geautomatiseerd. Er is geen gebruikersonderzoek op fysieke telefoons uitgevoerd. |
