# Financiële beoordeling bij een gemiste inschrijving

Op dag 17 van seizoen 8 in duurproef 121 had VVV-Venlo vier inzetbare spelers. De club miste de inschrijving, speelde dat seizoen geen officiële wedstrijden en had geen eindpositie. De bond weigerde de hogere licentie. De erkenning van twee doorlopende contractrechten als mogelijke dekking woog mee in de beoordeling.

| Post op de zitting | Euro |
|---|---:|
| Roodstand | 77.629 |
| Achterstallig spelersloon | 294.362 |
| Achterstallig trainersloon | 5.000 |
| Totaal opeisbaar | 376.991 |
| Erkende spelersrechten | 1.185.000 |
| Verschil tussen dekking en tekort | 808.009 |

De rechten zijn geen kasontvangst. De loonachterstand van € 299.362 bleef open. De nieuwe jaargang begon met twee spelers. Bij de clubs zonder wedstrijd en mét een boedel gaat de beoordeling in die boedel voor.

## Herkomst en controle

De jaarstaat bevat voor VVV-Venlo een afzonderlijke geldregel. Het sportieve deel bevat geen positie waaruit het rekenprogramma de zitting kan lezen. Daarom toont de meting de bedragen uit het bewaarde oordeel bij de eerste opening direct na het beoordeelde jaar. Jaar, uitslag, spelversie, startwaarde en peildatum moeten aansluiten. Latere betalingen of nieuwe contracten tellen niet terug in de oudere afweging.

De onafhankelijke controle draaide met startwaarde 23901, instelling `perHalf=20` en spelmotor `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`. Van de 2.176 clubjaren veranderden alleen de vier eerder lege financiële beoordelingsvelden van VVV-Venlo in seizoen 8. De kas, uitspraken en twaalf boedels bleven gelijk. Het aantal zittingen met een resterend tekort en toch voldoende erkende dekking steeg van 170 naar 171, in seizoen 8 van 30 naar 31.

Met het vertrouwde meetarchief van de acht seizoenen is de vergelijking te herhalen met `node tools/jaaruitspraken27.mjs MEETMAP UITVOERMAP 8`. De drie zelfstandige grensproeven lopen met `node --test tests/jaaruitspraak49.test.mjs`. De eerste twee faalden voordat de meting de juiste opening erbij pakte. De derde voorkomt dat een latere momentopname of een afwijkend oordeel alsnog wordt gebruikt.
