# Wanneer komt een verlenging weer in beeld?

In seizoen 1 van proef 121 had Bebé Monteiro van Famalicão nog één contractjaar. Hij overwoog te stoppen en wees een verlenging af. Vanaf de eerste dag stond hij te koop. Op dag 26 bleef hij bij zijn besluit. Op dag 82 tekende hij voor drie jaar met € 7.592 per week en € 20.000 tekengeld. Tot aan de handtekening werd dat seizoen geen bod van een andere club waargenomen. Alleen de tijd op de lijst bewijst geen oorzaak van zijn nieuwe keuze.

Bij Derby County was er wél een gegadigde. Voor Oliver Cooper kwam op dag 1 een buitenlands voorstel van € 98.000. Bij de eerste latere beoordeling met een zichtbare vermelding, op dag 11, stond € 53.427 spelersloon open. Hij wilde om die reden weg. Op dag 26 was de achterstand betaald en stond het verzoek nog open. Op dag 47 was het verzoek afgesloten en tekende hij voor drie jaar, € 1.708 per week en € 6.000 tekengeld. Een betaling lost dus niet ogenblikkelijk de onvrede op.

De [twee tijdlijnen](voorbeelden.csv) staan in de oorspronkelijke rekeneenheid van duizend euro. De standen voor inschrijving van seizoen 1 op dag 17 bevestigen de eerste publicatiedag, de clubs en de resterende looptijd. De gecontroleerde vergelijking van ontwikkelingskansen bij een identieke kas met en zonder loonachterstand staat in `tests/ambitie-individu42.test.mjs`.

## H-033 en H-M06 in negen seizoenen

De [jaartelling](overleg.csv) betreft de eerste negen afgeronde seizoenen van de oorspronkelijke motor van reeks 121. Een dossier is de combinatie van seizoen, werkgever en speler. De eerste bekende beoordeling met een advertentie kan later liggen dan de eerste publicatie. Een eerdere berekening miste daardoor onder andere het voorstel aan Derby.

| Stap | Dossiers |
|---|---:|
| Speler bij een beoordeling op de lijst | 3.844 |
| Ook op een latere dag een verlenging beoordeeld terwijl de speler op de lijst stond | 1.824 |
| Tot de eerste handtekening of het einde van dat seizoen geen geregistreerd bod of rivaal bij deze werkgever | 1.155 |
| De laatste positieve beoordeling op de lijst klopt met de handtekening op dag, duur, weekloon, tekengeld en rol | 396 |
| Daarvan op meer dan één kalenderdag een verlenging beoordeeld | 357 |

De [396 handtekeningen](handtekeningen.csv) betreffen 369 spelers. Van de 396 waren er 377 al vóór de opening van het eerste voorcontractvenster op dag 86 op de lijst gezien. In 198 gevallen was de laatste verlengingstoets van vóór die eerste waarneming mislukt. Daarvan waren er 193 vóór dag 86 op de lijst gezien en tekenden er 162 nog vóór die dag.

Bij 97 van die 198 was minstens één variant door de speler afgewezen. Bij slechts 21 was dat de enige vastgelegde reden. Ook de financiering, de directe betaalbaarheid van de tekenpremie en het clubbeleid konden een voorstel tegenhouden. Meerdere varianten op één dag betekenen geen evenzoveel afzonderlijke gesprekken. Een interne toets is geen bewijs dat een club echt een offerte heeft verstuurd. De afwezigheid van een vastgelegd bod sluit niet uit dat een andere club de speler intern overwoog.

## Wanneer is de verstreken tijd doorslaggevend?

De [proef met Klaus Hasani](../verkoopbelofte49.md) vergelijkt twee gelijke uitgangssituaties op dag 85. De verkoopbelofte had voorheen geen publicatiedatum. Daardoor bleef de verstreken tijd op nul staan. In de gecorrigeerde versie kan de club opnieuw overleggen. Een actief bod, een nog lopende toezegging of een volgehouden vertrekwens verandert de uitkomst. Drie van de vijf proeven mislukten vóór de correctie en alle vijf slaagden erna. Ook zonder herstelbare datum blijft het gesprek aan het einde van het seizoen mogelijk.

De controle gebruikt `tools/verkoopoverleg49.py MAP_PROEF MAP_UIT 1 2 3 4 5 6 7 8 9` met Python 3. Een tweede telling vanuit de afzonderlijke gebeurtenissen bevestigde alle 396 handtekeningen. De kolommen met loon en tekengeld in die tabel zijn hele euro's. De kleine tegenproeven in `tests/test_verkoopoverleg49.py` controleren een eerder bod, andere werkgevers, een dubbele toets op één dag en een afwijking in elk van de vijf velden.
