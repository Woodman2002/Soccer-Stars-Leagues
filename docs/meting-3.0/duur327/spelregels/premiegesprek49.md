# Premies als argument voor de zaakwaarnemer

## Wat er ontbrak

De AI kon al premies betalen. Bij een te hoge tegenvraag ging de AI soms in gesprek over ontwikkeling, zekerheid of een andere keuze van de club. Als ze alleen een algemeen voorstel had, brak ze de onderhandeling af. Het premieargument was in deze beslissing onbereikbaar. Dezelfde zaakwaarnemer kon er in een handmatig gesprek wel op reageren.

De nieuwe aanpak houdt directe acceptatie en de andere argumenten intact. Als de zaakwaarnemer de opening afwijst, een tegenvraag noemt en die boven de eigen biedruimte ligt, kan de club terugkomen op de al aangeboden prestatiepremies. Daarbij vergelijkt ze het verschil aan vast loon over de hele betaalperiode met de verwachte opbrengst van de wedstrijd- en doelpuntenpremies. De bestaande berekening `exposure49` gebruikt verwachte officiële minuten uit het eigen rapport en het openbare doelpuntverleden. Een oefenwedstrijd betaalt niets. Toekomstige volledige seizoenen tellen naast de resterende competitie mee. Een contractverlenging in de slotperiode valt eerder af dan een nieuwe aanstelling met dezelfde opgegeven duur.

Deze vergelijking bepaalt alleen of het gesprek zinvol lijkt. De AI krijgt geen inzage in de verborgen loongrens of voorkeuren van de speler. De loonruimte en de begrote inkomsten blijven gelijk. De zaakwaarnemer reageert via dezelfde gespreksfunctie als bij eigen beheer. Een antwoord kan ook een andere looptijd of rol bevatten. Het bestaande onderzoek van het nieuwe voorstel, de betaalbaarheid en de uiteindelijke clubkeuze blijven van kracht.

## Wat er in de proeven gebeurde

De proeven gebruiken startwaarde 23901. Geen enkele spelregel of test kiest een club of speler op naam. De twee contractrondes beginnen onafhankelijk in een kopie van de startwereld. Alleen de dag verandert. Er zijn geen tussenliggende speelronden gesimuleerd.

| Situatie | Uitkomst |
|---|---|
| Dag 26, volledige ronde van de clubs | Alavés bood Javier Gil € 5.000 per week voor twee seizoenen. De eis van € 5.600 ging boven de ruimte van € 5.486. Na overleg kwam de zaakwaarnemer met drie seizoenen tegen € 5.200, € 15.000 tekengeld en dezelfde € 2.100 per kwalificerend duel. Bij eigen beheer volgden dezelfde tegenvraag, betaling en voorwaarden. Een tweede ondertekening mislukte. |
| Dag 164, volledige ronde van de clubs | Bij Mario Pérez was onder meer € 8.200 gevraagd tegenover € 8.039 ruimte. Ook na de verdere afweging bleven zijn oude voorwaarden staan. |
| Gelijke premie en openingsbedrag | George Green van Palermo kreeg in de vergelijkingsproef een voorstel met als wedstrijdpremie één week van de oorspronkelijke loonvraag. De zaakwaarnemer vroeg bij een algemene toelichting € 3.050 en bij het premieargument € 3.000 per week. De club koos zelf het argument. Dit was een gekozen premie in een vergelijking. |
| Afzonderlijke doelpremie | Voor die speler boden twee oefendoelpunten geen aanleiding om de premie te bespreken. Bij twee geregistreerde competitiedoelpunten volgde het gesprek. Het nieuwe bod van € 3.250 lag nog boven de ruimte van € 3.238. De club ging er niet op in. |

De dagelijkse contractronde kon voor Gil ook eerder al een andere verlenging vinden. Op de oorspronkelijke versie was dat op dag 26 € 4.850 per week. Het gesprek leverde hier dus geen automatische besparing op. De geobserveerde andere looptijd komt uit het tegenvoorstel van de speler. De AI stopt bij de eerste haalbare variant die haar bestaande volgorde oplevert.

## Waarom de overige keuzes gelijk blijven

**Titel, promotie en Europees ticket.** Deze premies blijven meetellen in het aanbod en in de reactie van de speler. Ze starten zelf geen nieuw gesprek. In de aanvullende verkenning van dag 2 op startwaarden 23901 en 327 kwamen 122 verschillende combinaties van club, speler, duur en rol met een te hoge tegenvraag na een algemeen bod langs. De proef omvat een vrije marktronde en een gerichte verkenning van aflopende contracten bij besturen die een algemeen voorstel kunnen kiezen. Bij 23 combinaties was er een collectieve premie zonder wedstrijdpremie of aantoonbaar doelpuntinkomen. In één geval sloot de seizoenspremie rechtstreeks aan op het primaire bestuursdoel én was ze hoog genoeg om een jaar loonverschil te overbruggen. Voor Tyler Wood bij West Brom kwam dezelfde vraag van € 1.100 terug met beide argumenten. De ruimte was € 1.014. Deze kleine proef geeft onvoldoende grond voor een extra beslisregel. Ze zegt niets over de landelijke frequentie of alle andere mogelijke contracten.

**Bedenktijd.** Een handmatig verzoek om extra bedenktijd verlengt de geldigheid van een persoonlijk concept als de zaakwaarnemer instemt en de uiterste termijn dat toelaat. De AI bewaart zulke concepten niet. Ze kan met een terugbelafspraak wachten en opnieuw beoordelen. De automatische marktronde staat in `career.js` vóór de ochtendafwikkeling. Zo kan een AI-reactie op de beslisdag nog vóór de afhandeling vallen. Een eerder handmatig concept moet vóór die ochtend worden ingediend. Een nieuw tegenvoorstel op de dag zelf kan nog worden beantwoord. De bestaande controles op onderbreken, laden, concurrerende biedingen, terugbellen, de afkoelperiode en weigeren zijn geslaagd. Er is geen extra klok ingevoerd. Die controles bewijzen geen volledige gelijkheid van zelf aangevraagd uitstel bij elk type onderhandeling.

De drie gerichte proeven staan in `tests/premiegesprek49.test.mjs`. De vergelijking van de oorspronkelijke en gewijzigde gesprekskeuze is uitgevoerd op een afzonderlijke kopie van de spelcode. De eindcontrole gebruikt de gezamenlijke spelversie.
