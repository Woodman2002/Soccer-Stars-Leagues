# Wanneer hielp een lening bij de inschrijving van Portsmouth?

Op dag 7 kon Portsmouth met de lening de hele achterstand bij de trainer betalen. Er bleven tien kalenderdagen over tot de inschrijving en € 876 in kas. Op dag 14 was de lening goedkoper. De club hield dan € 125 over en had nog drie kalenderdagen. In beide gevallen wees hetzelfde bestuur de lening af. De bank had in beide gevallen ingestemd.

## Wat kostte het om eerder te kiezen?

| Dag | Trainer open | Lening | Kas na betaling | Eerste aflossing | Eerste rente | Rente over hele looptijd |
|---|---:|---:|---:|---:|---:|---:|
| 7 | 63.124 | 64.000 | 876 | 16.000 | 3.377 | 12.342 |
| 14 | 40.875 | 41.000 | 125 | 11.000 | 2.071 | 7.186 |
| 17 | 40.875 | 41.000 | 125 | 11.000 | 2.032 | 7.147 |

De [aflossingen per seizoen](aflossingen.csv) lopen bij de eerste offerte tot en met S18, bij de twee latere tot en met S16. De bedragen zijn euro's volgens de offerte bij reguliere aflossing, zonder vervroegde aflossing of faillissement. Dag 17 was een afzonderlijke banktoets op de ochtend van de inschrijving. Die dag was er geen wekelijkse bestuursbeslissing.

De [berekeningen voor de twee inschrijvingsuitkomsten](herfinanciering.csv) gebruiken op elk meetmoment de getekende selectie. Zonder krediet kwam de raming bij deelname op € 468.668 en bij uitsluiting op −€ 691.292. Het verschil van € 1.159.960 geeft aan hoeveel er bij de inschrijving op het spel stond. Voor deelname waren nog drie spelers nodig. De kosten van nog te sluiten contracten ontbreken in beide ramingen.

Bij een lening op dag 7 en mislukte inschrijving kwam de geraamde slotkas op −€ 646.669. Dat lijkt € 44.623 gunstiger. Na de eerste aflossing zou nog € 48.000 schuld openstaan. De netto verslechtering van € 3.377 is precies de eerste rente. Bij een lening op dag 14 was de geraamde kas in hetzelfde geval −€ 663.363 en de resterende schuld € 30.000. Over de hele looptijd kostte de eerdere lening € 5.156 meer rente. Dat verschil is achteraf af te leiden uit beide offertes. Op dag 7 had de club geen toezegging van de bank voor dag 14.

## Welke beslissing kon werkelijk veranderen?

De [tien varianten](bestuurskeuzes.csv) begonnen telkens direct vóór de wekelijkse zitting. Eerst kwam het bestaande bestuur aan de beurt. Daarna is in elke afzonderlijke kopie maar één kenmerk veranderd. De bankvoorwaarden, de twee beschikbare spelers, de betrokken bedragen en alle andere omstandigheden bleven gelijk.

Bij de geteste regels moest de bereidheid om te lenen plus de aandacht voor financiën samen zwaarder wegen dan de voorkeur voor risico. Bij Portsmouth was de som 0,706 en de risicovoorkeur 0,885. Op beide dagen werd de lening ook bij precies gelijke waarden geweigerd. Eén stap over de grens veranderde in elke proef de afweging.

- Met de risicovoorkeur van Saint-Étienne van 0,70425 nam de club de lening aan.
- Met de bereidheid om te lenen van Getafe van 0,780 deed ze hetzelfde.
- Ook de financiële aandacht van ADO Den Haag van 0,293 volstond.

Per kenmerk is onder de andere clubs de waarde gekozen die het dichtst bij het bestaande bestuur lag en aan de andere kant van de grens uitkwam. Deze gerichte gevoeligheidstoets zegt niets over het aandeel besturen dat in de hele carrière werkelijk leent. In elke bevestigde proef werd de lening één keer geboekt, werd de trainer volledig betaald en volgde toezicht op niveau 1. Na weigering bleef de achterstand open en gold niveau 5.

## Wat kon het bestuur op dat moment meewegen?

De bank bekeek de rente, de aflossingen, het tekort en de mogelijkheid van inschrijving. Na een betaalbaar bankvoorstel gebruikte het bestuur voor deze keuze alleen de drie genoemde voorkeuren. Bij deze twee zittingen waren er goede redenen om ook de tijd tot de deadline mee te wegen.

Op dag 7 was de marktbespreking al geweest. Bij de [eerdere kalenderproef](voorstellen.md) kwam op dag 10 een voorschot binnen en was er vóór de jeugdbeoordeling € 11.696 kas. Daarna kon de club nog reacties afwachten en andere spelers benaderen. In die proef haalde ze de inschrijving. Het voorschot moest bij een mislukte inschrijving worden verrekend. Bij een krediet op dag 14 lag de volgende reguliere betaaldag pas op dag 17. Twee eigen kandidaten konden zonder tekengeld eerder antwoorden. Samen zouden zij de drie plaatsen niet vullen. Een tijdige inschrijving via andere aanbiedingen is daarmee niet uitgesloten.

De [toets op dag 17](README.md) laat zien dat het geld te laat beschikbaar kon komen. Zelfs als een aanbod betaalbaar was, kon het antwoord pas na de inschrijving vallen. De waarde van een eerdere lening hangt dus af van extra haalbare keuzes vóór die datum. Het verschil tussen beide begrote uitkomsten is geen gegarandeerde opbrengst van een lening.

## Herkomst

Seizoen 8 van proef 121, startwaarde 23901. De oorspronkelijke spelmotor herhaalde de eerste zeventien dagen vanaf de [bewaarde openingsstand](opnamen.csv). De volledige spelwereld kwam daarna overeen met de bewaarde ochtend van dag 17. De afzonderlijke zittingen op dag 7 en 14 en de extra offerte op dag 17 zijn met worker `25ef5df5b8c35042eb8d07722aeb8c00ef84b6832f04a171c5cfb69a8e4dae7a` beoordeeld. De [eerdere toets van voorstellen](bankkeuze.md) en de kalenderproef gebruikten een andere vergelijkingsversie. Het kredietbedrag en de kas na betaling van de trainer komen bij alle drie de meetmomenten overeen. De spelersmarkt na een bevestiging is hier niet opnieuw doorlopen.
