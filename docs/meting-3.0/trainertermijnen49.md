# Tekengeld en de looptijd van het eigen trainerscontract

## Uitkomst

Je kunt bij je huidige werkgever vanaf volgend seizoen over ander loon spreken. Zolang je einddatum gelijk blijft, is er geen nieuw tekengeld. Voor een verlenging kies je één of twee seizoenen erbij, binnen de bestaande planningshorizon van vijf volledige toekomstige seizoenen. Bij een aflopend contract en bij een nieuwe baan kun je één tot vier seizoenen bespreken. De directie kan een verzoek afwijzen of een tegenvoorstel doen.

Het gesprek laat de bestaande en voorgestelde einddatum zien. Het loon gaat in bij aanvang van de nieuwe overeenkomst. Op die dag is het tekengeld één keer verschuldigd. De gewone loonbetalingen blijven op de loonkalender staan. Bij een lege kas kan er een achterstand ontstaan. Een ondertekend voorcontract blijft een voorcontract tot het bij de seizoenswisseling ingaat.

## Twee gevonden oorzaken

PSV, startgetal 13. Deze gerichte werkgeversproeven gebruiken gecontroleerde gelijke standen om het contractbesluit apart te kunnen beoordelen. Ze meten geen marktfrequentie.

1. De directie beoordeelde het tekengeld bij de **gevraagde** looptijd. In haar tegenvoorstel kon ze vervolgens de einddatum terugzetten en het tekengeld laten staan. Het eerste contract liep tot en met seizoen 3 en betaalde € 7.000 bij aanvang. Op het verzoek om vier seizoenen vanaf seizoen 2, € 9.000 en restloon bij ontslag bood de directie seizoen 2 en 3. Vóór de correctie boekte de club bij de jaarwisseling opnieuw € 9.000. Nu is dit tegenvoorstel zonder tekengeld. Zowel de ingangsdatum als het bedrag en de einddatum worden opnieuw beoordeeld bij de handtekening. Een oud, nog ongetekend voorstel met dezelfde einddatum en een premie kan worden gewijzigd. Ondertekende afspraken en geboekte betalingen in eerdere opslagen blijven intact.
2. Bij terugkeer na ontslag of vertrek keek de club alleen naar contracten die in het lopende seizoen waren ingegaan én geëindigd. In seizoen 2 kon de trainer na vertrek op dag 38 meteen na de gewone wachttijd opnieuw € 7.000 ontvangen voor een periode die al eerder was overeengekomen. Na ontslag kon dezelfde trainer na de wachttijd € 7.000 afspreken voor seizoen 3 en 4. In beide gevallen liep het oorspronkelijke contract tot en met seizoen 4. Nu controleert de club ook de oorspronkelijke einddatum van eerdere dienstverbanden. Een terugkeer blijft in beide proeven mogelijk. Zonder nieuwe seizoenen is het tekengeld nul. Tot en met seizoen 5 accepteert dezelfde club in beide gevallen wel € 7.000 voor de nieuwe termijn.

## Geld en bevoegdheden

- Het vierjarige dienstverband leverde € 219.000 per volledig seizoen op. Op dag 38 van seizoen 2 was € 48.433 aan salaris verschuldigd. Bij vrijwillig vertrek volgde geen ontslagvergoeding. Bij ontslag kwam € 56.000 één keer als verplichting in de boeken en werd die in de proef bij de volgende controle op dag 162 eenmaal voldaan. De proef slaat de tussenliggende dagen over.
- Bij een toekomstige verlenging blijven het lopende contract, het privévermogen en de lopende salarisafrekening bij ondertekening ongewijzigd. Bij de start in seizoen 2 kwam € 8.000 eenmaal binnen. De daaropvolgende loonbetaling sloot aan op de eerste loonweek. Opnieuw tekenen, vertrekken, ontslaan of een nieuw gesprek starten kon na de ondertekening in diezelfde ronde niet.
- Bij 51% eigendom en de combinatie eigenaar en hoofdtrainer kon de trainer geen eigen premie of ontslagvergoeding afspreken. Het tekengeld bij aanstelling van de opvolger ging daadwerkelijk naar die trainer. Bij zelf weer trainen bleef het eigen tekengeld nul. De oude eigenaarstransacties en de kostencalculatie voor de opvolger bleven in gebruik.
- De gebruikelijke beslissing van het bestuur over budget, looptijd, ontslagrisico en kandidaat blijft van kracht. Een al gesloten contract wordt niet opnieuw geprijsd. Bij een eerdere afspraak die nooit is ingegaan telt de geannuleerde periode niet als verricht dienstverband.

## Herhalen

In een schone proefmap met de bron en de standaard testomgeving werkt deze volgorde.

```sh
python3 tools/build.py
node --test --test-concurrency=1 tests/trainertermijn49.test.mjs
node tools/traineraanbod49.mjs eigen.ssl
python3 -B tests/trainertermijn49.py eigen.ssl
```

De tweede proef begint met een via de spelmotor ondertekend contract bij PSV en zes gespeelde competitieronden met gecontroleerde uitslagen. De test importeert dit bestand op dag 77 in de offline Pages-ZIP. Bij 320, 390 en 844 pixels breed past het formulier in het scherm. Bij een gelijkblijvende einddatum wordt het tekengeld op nul gezet. Bij terugkeer naar de langere looptijd verschijnt het eerdere invoerbedrag weer. De datums in de controle waren 24 december 2029 en 24 december 2031. Het nieuwe loon geldt vanaf 5 juli 2027. De geëxporteerde opslag bevatte het vierjarige lopende contract en de ondertekende vervolgafspraak met € 189.000 per seizoen en € 8.000 tekengeld. Alleen het eerste tekengeld van € 7.000 was al geboekt. Dit was Chromium met aanraakbediening, zonder fysiek toestel.

## 235 opnieuw gecontroleerd in de lokale werkstand 238

De invoerproef maakt zonder bestandspad zelf de hierboven beschreven PSV-carrière aan in een tijdelijke map. De eerste aanroep zonder pad stopte vroeger al vóór het openen van het spel. De herhaling met de automatisch gemaakte invoer slaagde op alle drie de breedtes. Op dag 77 stond alleen de oorspronkelijke € 7.000 bij de ontvangsten. De overeenkomst voor seizoen 2 tot en met 6 bewaarde € 189.000 per jaar en € 8.000 tekengeld. Die volgende betaling vindt bij de ingangsdatum plaats. Bij nul extra seizoenen stond de invoer voor tekengeld op nul en was deze uitgeschakeld. Bij één en twee seizoenen erbij klopten de gewijzigde einddatums.

Naast deze schermproef slaagden 67 gerichte motorproeven. Deze volgen ook het schrappen van extra contractjaren bij een tegenbod van de club, een verouderd voorstel, vertrek en terugkeer, een openstaande betaling, het verschil tussen privé en clubkas, afkoop en een apart benoemde trainer. Bij spelers zijn loon, tekengeld, termijnen, voorcontracten, herladen en premies afzonderlijk gecontroleerd. De uitbetaalde bedragen in de gerichte voorbeelden vormen geen voorspelling van de hoogte of frequentie in andere carrières.

```bash
node --test --test-concurrency=1 tests/{trainertermijn49,traineraanvang49,trainereigenaar49,raadscontract49,trainerpremie47,trainersafkoop49,aanstellen49,contractkosten,contract-history42,spelerspremie49,contracts42,precontract-finance42,premieherladen49,premiekeuze49}.test.mjs
python3 -B tests/trainertermijn49.py
```
