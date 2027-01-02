# Aanbieden aan één club

In Selectie → speler → Beheer → Op transferlijst kan de verkoper de prijs openbaar maken of één club kiezen. Het tweede aanbod vervangt het eerste. Wie hetzelfde bedrag opnieuw bewaart, verstuurt geen tweede verzoek. Intrekken haalt de vraagprijs van de lijst. Een voorstel dat intussen al binnen is, vergt nog een eigen beslissing.

Bij een besloten aanbod ontvangt de gekozen binnenlandse of externe werkgever een eenmalig verzoek bij de volgende open marktronde. Het gewone aankoopproces toetst de kandidaat naast de andere opties. Beschikbaarheid van een plaats, een actieve licentie, onafhankelijke zeggenschap, salaris en de beslissing van de speler blijven gelden. Een ontvangen verzoek garandeert geen bod. Andere clubs kunnen de speler via hun eigen scouting leren kennen. Zij krijgen de besloten prijs niet.

In wereld 23901 bood PSV Lars Brouwer bij AZ aan voor € 80.000. Een eerste meetversie behandelde de uitnodiging als aanwijzing voor een concurrerend bod en gaf AZ bij het onderhandelen niet het voordeel van een bekende verkoopwens. In die proef bood AZ € 73.000. Met beide correcties is het € 37.000. De meting onderscheidt de twee veranderingen samen van de oude situatie. De eerste prijsberekening ziet expliciet een verzoek zonder concurrerend bod. Een werkelijke rivaal met een uitvoerbare afkoopclausule kan tegelijk belangstelling wekken. Dan volgt precies één contact en telt de concurrent mee tot de betaalruimte wegvalt.

| Kopie na het nieuwe bod | Gecontroleerde uitkomst |
|---|---|
| PSV accepteert | Eenmalig € 37.000, één inschrijving bij AZ, aanbod vervalt |
| PSV weigert bij negatieve kas | Speler blijft, geen betaling, bod in archief |
| AZ verliest betaalruimte | Ondertekenen geweigerd, speler blijft |
| Geen geldig bod | Geen automatische verkoop. Ook een hoge vraagprijs is geen bewijs van dekking |

`tests/gericht49.test.mjs` vergelijkt ook een privéprijs van nul met een openbare prijs, intrekken vóór beoordeling, wisselen van ontvanger, een ongeldig importbestand en een afspraak met de speler over de openbare transferlijst. Een besloten voorstel vervult die laatste belofte niet. `tests/verkoop45.py` controleert de bediening vanuit de trainersfunctie en het eigenaarskantoor op 320, 390 en 568 px. In de S5-proef met Hannover 96 zijn de prijs en ontvanger gecontroleerd na het opnieuw openen van het formulier, en de intrekking, speler en kas na export. De opslagproef van de motor leest ook een nog actief besloten aanbod terug.

## De laatste dag

Bij Vitesse in wereld 123 was Koen Visser basisspeler. De kalender wordt in `slotdag49` voor de deelproef op dag 26 gezet. Beide clubs kennen de vraagprijs van € 807.000. Als een club eerst opnieuw naar de voorwaarden vraagt nadat de concurrent geboden heeft, kunnen de bedragen veranderen. Om de verwerkingsvolgorde te toetsen worden beide pakketten daarom in dezelfde uitgangssituatie opgevraagd en pas daarna in beide volgordes ingediend.

PSV opent met € 707 per week. Na het tegenbod is € 992 nodig. Accepteren leidt tot één registratie bij PSV, afzien tot één bij Ajax. Bij verlies van dekking van allebei blijft de speler bij Vitesse. Een reactie na afloop kan de verlopen voorstellen niet heropenen. Na verkoop heeft Vitesse acht in plaats van negen contracten. Herhaalde afhandeling verricht geen tweede betaling.

Een losse vergelijking van hetzelfde prijsvoorstel, met dezelfde speler, staf en twee keer de vraagprijs als bovengrens, geeft met vier verwachte spelers en een ander bod € 446.000 op dag 10 en € 476.000 op dag 26. Met voldoende spelers blijft het op beide dagen € 441.000. Zonder concurrerend bod is het bij vier spelers op dag 26 € 459.000. Deze vier bedragen zijn berekende openingsbiedingen, geen extra ondertekeningen.

De aparte verkoopproef gebruikt het Vitesse-kantoor en een geldig voorstel van Ajax. Visser is direct speelgerechtigd bij Ajax. Vitesse biedt die dag € 437.000 voor Sven Jansen van Go Ahead Eagles en ontvangt een tegenvraag van € 486.000. Reageren op dag 27 mislukt. De kas en de acht overgebleven namen zijn na de mislukte vervanging exact gelijk aan die direct na de verkoop.
