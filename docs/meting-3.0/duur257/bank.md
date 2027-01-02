# Wat kost een lening en wanneer kan de club betalen?

## Zes aanvragen bij Sparta Rotterdam

Een eigen carrière en een herbouwde eerdere beginsituatie gebruiken dezelfde startwaarde 23901. De gebruiker is trainer en heeft 51% van Sparta. De proef zet de kalender op 8 juli 2026 om het moment van aanvragen gelijk te houden. Er zijn geen drie tussenliggende dagen gespeeld. In de ene situatie heeft de club € 653.782 in kas. In de andere staat de club € 34.283 rood. De oude beginsituatie is een rekenproef met de toenmalige kasregels. De import van een werkelijk oud spelbestand wordt apart getoetst.

| Aangevraagd | Kas na opname bij de nieuwe start | Eerste betaling op 24 dec 2026 | Rente over de hele looptijd | Totaal terug | Laatste termijn |
| ---: | ---: | ---: | ---: | ---: | --- |
| € 29.000 | € 682.782 | € 9.567 | € 4.867 | € 33.867 | 24 dec 2033 |
| € 41.000 | € 694.782 | € 13.216 | € 7.331 | € 48.331 | 24 dec 2034 |
| € 50.000 | € 703.782 | € 15.702 | € 9.412 | € 59.412 | 24 dec 2035 |

De berekening gaat uit van aflossen volgens het schema. Rente op roodstand is een aparte post. Vanaf de eerste betaling toont de club per termijn de aflossing, de rente en de resterende schuld. Zo is de € 15.702 opgebouwd uit € 13.000 aflossing en € 2.702 rente. Er resteert dan € 37.000 schuld.

Bij de oudere opening weigert de bank € 29.000 vanwege € 11.228 tekort op 8 juli en € 41.000 vanwege € 7.152 tekort op 12 juli. De knop om te tekenen ontbreekt. Bij € 50.000 blijft na de opname € 15.717 in kas. De waarschuwing voor 22 juli noemt nog € 15.966 verwacht tekort. De eerste rekeningen zijn gedekt, maar voor de inschrijving kan de club nog geld nodig hebben. De offerte is geen garantie dat iedere latere rekening betaald wordt. Evenmin is zij een advies om het hoogste bedrag op te nemen.

De [mobiele proef](../../../tests/lening49.py) controleert de zes aanvragen op zeven schermformaten en bij dubbele tekstgrootte. De twee leningen van € 50.000 zijn afzonderlijk bevestigd en na export op één boeking per wereld gecontroleerd. De [rekenproef](../../../tests/leenkosten44.test.mjs) volgt het aflossingsschema in hele euro’s en controleert ook acht werkelijke afrekeningen op een afzonderlijke kopie. In de oude proef met een andere, aangestelde trainer zijn de twee tekorten € 11.209 en € 7.114. De loonafspraken verschillen. Bij dezelfde overeenkomst gelden dezelfde toetsen voor eigenaar en bestuur.

## Welke datum telt?

- Een eerder afgeloste lening had al € 1.100 rente opgebouwd. De volgende offerte vermeldt die apart. Op de eerste betaaldag is € 5.830 rente verschuldigd, waarvan € 4.730 over de nieuwe lening. De kas wordt bij het openen en sluiten van de offerte niet geboekt.
- De [renteproef](../../../tests/kapitaalrente44.test.mjs) controleert dat een inleg of aflossing een eerdere rentedag niet uitwist. Bij een negatief beginsaldo kan direct aflossen van de roodstand wel toekomstige rente besparen. Zie ook de [dagboekingen bij FC Twente](../../krediet-3.0.md).
- De [dekkingstoets](../../../tests/krediet44.test.mjs) varieert de kas van de schuldenaar, de betaaldag, een voorwaarde, achterstanden, eigen rekeningen van de ontvanger, een verbod en meervoudig gebruik van dezelfde kas. De [inschrijvingsproef](../../../tests/inschrijfbank49.test.mjs) toetst ook een gemiste opleverdatum. Verwachte verkopen, variabele sponsorinkomsten en prijzen staan los van direct beschikbaar geld.
- Bij een oudere carrière met een verlengd eerste jaar liep de betaalagenda onterecht ook in latere seizoenen tot dag 320. De [kalenderproef](../../../tests/budget43.test.mjs) controleert nu drie keer 52 loonrondes, de eindbedragen en de kalender in de spelmotor en de app. De eerste betalingen vallen op 11 augustus 2026, 8 juli 2027 en 8 juli 2028. Bij Almere City zien bestuur en eigenaar ook na zo'n lang jaar het verwachte tekort voor 24 december 2027.
- Bij PSV vallen een [minstand en een nieuwe beoordeling](../../../tests/kasmoment49.py) in de proef met een transferverbod op verschillende dagen. De club staat op 5 juli € 3.000 rood. De bond komt op 26 juli terug op de maatregel. In de afzonderlijke proef met tijdelijke roodstand staat de club op 6 juli € 1.500 rood en heeft zij op 8 juli € 69.447 in kas.

Deze controles horen bij 27-03. De meerjarige [controle van de kasboeken](README.md) volgt de werkelijke beslissingen van de clubs en is een aparte opdracht.

## Welke betaling verandert er door mijn keuze?

De [proef met een jeugdcontract](../../../tests/jeugdkeuze44.py) laat bij Darmstadt de keuze voor Julian Walter zien. Eén jaar past binnen de ruimte. Bij drie jaar komt de club op 22 juli 2026 € 1.999 tekort. Na aanpassing en offline herladen ligt er één bod en is er nog niets afgeschreven. Als er al een tekort was, noemt de waarschuwing ook het bedrag dat de nieuwe afspraak eraan toevoegt. Als de eerste moeilijke betaaldag eerder valt dan het grootste tekort, staan beide datums erbij.

Bij het ordenen van de [betaalkalender](../../../tests/betaaldatum49.py) viel een betaling op de eerste dag van het spel eerder onder de standaarddatum voor een ontbrekende dag. In een aparte proef bij Feyenoord zijn drie termijnen ingevoerd in omgekeerde volgorde. Eerst betaalt de club € 400.000 op 5 juli 2026. Daarna ontvangt ze € 800.000 op 6 juli 2026. Alleen bij promotie volgt € 1.300.000 op 6 juli 2027. De regels staan op datum in beeld. De opgeslagen volgorde, bedragen en kas zijn gelijk gebleven na export. De [kalendercontrole](../../../tests/betaaldatum49.test.mjs) dekt ook een start in augustus, een lang seizoen, koopvoorwaarden en bindende afspraken.
