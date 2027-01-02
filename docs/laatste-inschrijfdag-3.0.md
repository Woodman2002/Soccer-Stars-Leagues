# Laatste inschrijfdag en financiële beperkingen

Onderwerp 11, H-M03 en de beslisgrens van X-13. De bond sluit de inschrijving na de reacties op dag 17. De eerste transferperiode loopt nog door tot en met dag 26. Een nieuwe overeenkomst na de inschrijving kan de gemiste deelname niet alsnog herstellen.

## Welke keuze is er op dag 17?

De eerdere planner raadde de club bij een transferverbod aan de eigen opleiding te bekijken. De eigen jeugd kan dan evenmin een eerste profcontract krijgen. Bij een verplicht herstelplan of loonachterstand kan die route al eerder dicht zijn. De spelregels stonden in het licentiebesluit, de spelerscontrole en de afhandeling van het aanbod. In de planner stond nog een algemeen advies dat niet van de beperkingen afhing.

De nieuwe waarschuwing in Selectie → Planning en de toelichting op de inschrijfdag noemen het eerste profcontract. In Jeugdopleiding staat bij een herstelplan of achterstallig loon ook dat de club eerst haar financiële beperkingen moet oplossen. De doorrekening van een jeugdspeler blijft beschikbaar. Bij een verbod vermeldt de uitkomst dat de keuze nu niet uitvoerbaar is. De bestaande knop in het inschrijfplan opent het financiële besluit.

Op een proef met vier spelers kan Huesca Tariq Nwosu op dag 16 of 17 tot dag 86 huren. Na de enige betaling van € 9.000 is de vijfde plaats bezet. Een nieuwe blessure vóór de beoordeling kan de inschrijving alsnog kosten. Na het besluit op dag 17 en op dag 18 is de kans voor Huesca voorbij, ook als Nwosu nog bij een andere club terechtkan. Zie `tests/late-inschrijving.test.mjs`.

## Boavista in de vierjarige meetreeks 68

`node tools/boavista11.mjs PAD_NAAR_SIM_23901_20` controleert de bijbehorende wereldmotor met SHA-256 `d4ede470668f3ab5aa01de540b22fe5dcb7bcd2855ff663a388a206de0d6de79`. De proef leest drie eerdere standen en speelt uitsluitend dag 17 van seizoen 4 opnieuw op een kopie. De club heeft steeds vijf spelers nodig. De kas en loonachterstand staan in euro's.

| Tijdstip | Spelers | Clubkas | Open loon | Verbod | Inschrijfplan | Duels op kalender |
|---|---:|---:|---:|---|---|---:|
| S3 dag 17 | 5 | 1.857 | 0 | Nee | S3 met 5 | 3 |
| S3 dag 164 | 5 | 0 | 1.013 | Ja | S4 met 4 | 3 |
| S4 dag 0 | 4 | −78.534 | 2.232 | Ja | S4 met 4 | 3 |
| S4 dag 17 | 3 | −70.624 | 4.155 | Ja | S4 met 3 | 3 |
| S4 dag 18 | 3 | −69.396 | 4.623 | Ja | S5 met 1 | 0 |

Danilo Pereira had op dag 17 van S3 nog één contractjaar. Bij de volgende opening zijn Willy, Rúben Gonçalves, Hiroki Fujita en Ryan Moreira over. De verkoop van Moreira voor € 5.000 op dag 5 van S4 kost nog een plaats. Ook met Moreira was het minimum niet gehaald. Op dag 17 is er geen uitgeleende speler of getekende inkomende transfer die de twee resterende gaten kan dichten.

Koop, huur en een transfervrij contract lopen vast op het verbod. De eigen talenten Bernardo Nunes, João Moreira, Bernardo Oliveira en Tiago Nunes stuiten elk op de financiële blokkade. Na de reacties op dag 17 blijven de drie spelers bij de club, de drie wedstrijden vervallen. Een nieuwe poging tot inschrijven op dag 18 mislukt terwijl de transfermarkt nog open is. Het competitieschema, de drie spelersnummers, het tekort, de status, de kas en de betalingsachterstand sluiten aan bij de eerder bewaarde ochtendmeting. Op dat moment is de club nog niet failliet.

## Eerdere voorbeelden en de grenzen van de gegevens

Het dossier uit [2.43](archief/uitkomsten-2.43.md) gaat over een andere loopbaan. Boavista begon seizoen 3 met vier eigen spelers, kwam na de zomer op tien, van wie negen met één contractjaar, en hield bij de volgende opening alleen Sidny Brito over. Robbe Simon had op de laatste contractdag twaalf financieel afgewezen varianten. Van 2.735 kandidaatbeoordelingen in seizoen 4 vielen er 243 uiterlijk op dag 17. Geen van de 2.735 was positief. Het dossier bewijst geen tijdige oplossing voor vier plaatsen.

De [vijf onvolledige selecties](archief/markt44.md) bij de oude opening van S11 betroffen Fortuna Sittard, Emmen en Famalicão met vier spelers en Telstar en Sheffield United met drie. Het meetpunt lag vóór hun inschrijving. Die beginstanden alleen bewijzen geen gemiste deadline. Een eerder jaarbesluit is bovendien geen bewijs van een nog geldend verbod.

## Hercontrole

- In `tests/jeugdverbod11.test.mjs` kan Philipp Zimmermann met dezelfde speler, club en voorwaarden eenmaal wel en eenmaal geen aanbod krijgen. Er zijn varianten voor het oude nog geldende jaarverbod, een actueel transferverbod en een herstelplan. Bij weigering blijven speler en kas gelijk. Na een actuele opheffing kan hij tekenen.
- De controle in `tests/inschrijving27.py` liep op de eerdere Pages-ZIP vast op de ontbrekende uitleg bij Oostende. In de gewijzigde ZIP slaagden de vier situaties, waaronder de rekenhulp met een echte jeugdspeler, de gang naar Financieel toezicht en de overgang naar de volgende inschrijving. De proef controleert de kaart bij 320, 390 en 832 pixels breed.
- De gezamenlijke Node-proef telde 56 geslaagde toetsen in `late-inschrijving`, `jeugdverbod11`, `jeugdrecht31`, `markt44`, `licenties46` en `herstel44`. De aanpassing aan het spel betreft uitsluitend de schermen. Er zijn geen gewijzigde toelatingsregels of extra contracten.
