# Contracten en de inschrijving van volgend seizoen

Een club met zeven spelers over na een verkoop kan er bij de volgende inschrijving maar vier hebben. In de proef met Arsenal liepen drie contracten af. In 2.42AE vond het bestuur zeven spelers vandaag voldoende om zonder verdere afweging te verkopen. In 2.43 zag hetzelfde voorzichtige bestuur op dag 171 af van de verkoop. Eén extra doorlopend contract, roodstand of een eigenaar die zelf voor de verkoop koos, veranderde elk afzonderlijk de beslissing. Er is geen algemeen verkoopverbod.

## Wat je ziet

Bij **Selectie → Planning** en op de eigen clubbalie zie je wie er volgens de huidige afspraken voor de inschrijving op dag 17 beschikbaar zal zijn. De controle blijft open tot de beslissingen van die dag zijn verwerkt. Daarna gaat de raming over het volgende seizoen. Een oprichtingsjaar met uitgestelde deelname telt mee. Ontbrekende basisvoorzieningen staan los van het tekort aan spelers.

De raming gebruikt dezelfde doorlopende contracten, voorcontracten, getekende transfers en huurafspraken als het spel. Een uitgeleende speler met doorlopend contract keert in de raming terug zolang er geen koopverplichting is. Een open koopoptie kan dat nog veranderen. Een nieuwe jeugdspeler, een open bod of een ongebruikte verlengoptie vult geen plaats. Een jeugdspeler op de lijst heeft nog steeds een akkoord en een betaalbare overeenkomst nodig. De wedstrijdselectie van vandaag kan ook afwijken door een oproep voor het nationale team.

De medisch begeleider schat de terugkeerdatum. De formele controle op dag 17 gebruikt de toestand op die dag. Bij een verwachte pensionering blijft de uitkomst onzeker. Een speler kan in een gesprek een langer contract afwijzen omdat hij overweegt te stoppen. De planning trekt zijn geheime toekomstige besluit niet vooruit. Blessures, andere contracten en latere persoonlijke keuzes kunnen de raming dus veranderen.

## Verkooplijst, begroting en overleg

- Een bestuursadvertentie krijgt een plaatsingsdag en club. Bij aanhoudende financiële druk kan een lange periode zonder koper de prijs verder verlagen. Belangstelling vermindert dit effect. De raming telt alleen de weken vanaf de mogelijke overdracht tot de jaarafrekening als lopende loonbesparing. Een latere tweede termijn telt bij de verkoopafweging afzonderlijk van de directe betaling. De kas verandert pas bij de werkelijke boeking.
- Na een vruchteloze zoektocht kan een aflopend contract opnieuw besproken worden. Het geduld van het bestuur en de resterende tijd bepalen hoe lang het afwacht. Een actuele belofte, uitvoerbaar bod, bindende overstap of opdracht van de eigenaar blijft beschermd. De laatste controle vóór de slotdag kijkt ook naar bedreigde plaatsen. De slotronde beoordeelt een open vertrekwens opnieuw, bijvoorbeeld als de club de achterstand intussen heeft ingelopen. De speler kan blijven weigeren.
- Een club die nog plaatsen wil invullen kan bij een afgewezen meerjarenbegroting voor een vrije speler opnieuw onderhandelen over één seizoen zonder tekengeld. De speler noemt een nieuw loon en de club doorloopt de gewone toets. Een contract dat voor de volgende inschrijving eindigt, verhelpt dat latere tekort niet.
- Bij gelijkblijvende of krappere financiële ruimte kijkt de gerichte zoektocht naar goedkope reserves eerst naar andere namen dan de financieel afgewezen vrije spelers van de laatste zoekronde. De normale zoektocht, een terugbelverzoek, ruimere middelen of een gebrek aan alternatieven kunnen dezelfde speler opnieuw in beeld brengen. Het spel bewaart hiervoor alleen de laatste lijst met spelerscodes, het seizoen en de twee bedragen. Geen vaste salaris- of kwaliteitsgrens.

## Proeven met dezelfde uitgangssituatie

Het gaat om afgebakende varianten van startwaarde 23901. Geen van deze gevallen reconstrueert een ontbrekende historische onderhandeling.

| Proef | Invoer | Uitkomst |
|---|---|---|
| Feyenoord, dag 85 | Brenden Freeman had nog één contractjaar. Vijf teamgenoten met aflopend contract hadden een verkoopbelofte. De club had voldoende geld. | In AE kreeg hij zonder advertentie drie jaar en mét een oudere hersteladvertentie geen verlenging. De hersteladvertentie had geen herbeoordelingsdatum. In 2.43 kreeg hij ook na 85 dagen zonder bod drie jaar. Een nieuwe advertentie, eigen verkoopbelofte, getekende transfer of menselijke eigenaar voorkwam automatisch tekenen. |
| Feyenoord, dag 25 | Bij € 300.000 roodstand en € 180.000 loonachterstand werd uitsluitend de plaatsingsdag van Joey Visser gewijzigd. | Vraagprijs bij een nieuwe advertentie € 3.371.000, na 25 dagen € 3.280.000. Een tweede prijsopvraag gaf hetzelfde resultaat. Kas en achterstand bleven gelijk. |
| Arsenal, dag 171 | Acht nu, vijf contracten voor volgend seizoen. Vergelijk verkoop van een van die vijf met verkoop van een aflopend contract. | Het voorzichtige bestuur weigerde de eerste en stond de tweede toe. De eigenaar behield beide keuzes. |
| MVV Maastricht, dag 0 | Vier contractspelers, € 52.000 in kas. Twee vrije spelers zijn in dezelfde zoekronde besproken. | Voor speler p4akdl1-0 strandden drie jaar met € 1.296 per week en € 15.000 tekengeld op de begroting. Eén jaar tegen € 1.677 zonder tekengeld haalde de onderhandelingstoets. Voor p1wp34ej-0 strandden beide pakketten. Een aanvaardbaar pakket is nog geen inschrijving. |
| Huur en overdracht | Tegelijk een gehuurde met koopoptie, verplichte koop, verhuur met mogelijke terugkeer, verplichte verkoop, open verlenging, voorcontracten in beide richtingen, twee open biedingen en twee jeugdspelers. | Vijf plaatsen gedekt. De drie aankomsten zijn de verplichte koop, de terugkeer onder voorbehoud en de nieuwe speler met voorcontract. Na opslaan en laden zijn de vijf dezelfde personen. |

De herhaalbare controles staan in `tests/planning43.test.mjs`, `tests/bench-sale42.test.mjs`, `tests/bench-retention42.test.mjs`, `tests/heroverwegen42.test.mjs`, `tests/retirement42.test.mjs` en `tests/access43.test.mjs`. De spelroutes zijn `registration43`, `entryGroup43` en `desks14` in recruitment.js, `combinedSale42`, `listForRecovery11`, `planWindow20` en `renewPlan20` in deals.js en `terms28` in prices.js.

## Hoe de onderzoeker een vertrek kan volgen

In de uitgebreide onderzoeksstand legt `tools/decision-audit.mjs` bij een contractbeoordeling de datum, speler, club, kas, resterende bezetting, actuele wens en het bestuursadvies vast. Een besproken verlenging krijgt daarnaast aantallen loonvoorstellen en afwijzingen, de gemelde reden van de betaaltoets en het goedkoopste pakket waarover met de speler overeenstemming mogelijk was. De kosten van dit pakket omvatten het resterende gegarandeerde loon en tekengeld. Een eventuele voorwaardelijke premie komt daar nog bij. Een afwijzing op beleid staat los van een financiële blokkade of een persoonlijk bezwaar. Zo'n gesprek is pas definitief als de ondertekening of een andere bindende handeling is vastgelegd. De controle met en zonder waarnemer leverde in de proef met Freeman dezelfde carrière op. Deze uitgebreide registratie blijft buiten de normale opslag.

## Grenzen van de reconstructie van AE

De opdracht noemt 75 aflopende contracten met zeven verkopen, drie verlengingen en 65 vertrekken bij de jaarwisseling. Bij negen van tien tussentijdse nieuwkomers bleef de plaats evenmin na de jaarwisseling bezet. Bij de beschreven 61 transfervrije vertrekkers meldde de eerdere analyse 42 wensen, 18 gewenste verlengingen en één bewuste vrijgave. De 42 wensen omvatten zestien klachten over minuten, vijftien over loon, acht over degradatie, twee over competitieniveau en één onbekende aanleiding. Deze aantallen zijn overgenomen uit de opdracht. De afwezigheid van de beslisbestanden verhindert controle per persoon van het laatste gesprek, het laatste bod en de toenmalige haalbaarheid. De 61 vrijgaven uit oude boedels zijn een andere groep.

| Club | Wat de opdracht wel onderbouwt | Wat zonder de oorspronkelijke beslisgegevens openblijft |
|---|---|---|
| Juve Stabia | Van acht naar één, met De Santis via voorcontract en zes andere vertrekken. | De datum waarop de laatste nog benodigde handtekening wegviel en hoe lang de aflopende afspraken nog heronderhandelbaar waren. |
| Boavista | Van vijf naar negen met kortlopende afspraken, daarna verkopen voor samen € 11.000. | De werkelijke overdrachtsdagen, resterende loonweken en bereidheid van vervangers. |
| Bordeaux | Al onder vijf voor het onderzochte beslisjaar en zonder uitspraak in seizoen 7. | Het eerste nog betaalbare en tijdig aanvaarde alternatief en de oorzaak van de latere omslag. |
| Eupen | 1.573 begrotingsafwijzingen op 1.866 beoordelingen van 256 kandidaten. € 603.460 aan jaarlonen tegen € 296.649 geraamde loonruimte, een verschil van € 306.811. | Of iedere herhaling dezelfde begroting en dezelfde looptijd betrof. De kas van € 201.824 is geen jaarlijkse opbrengst. |

Voor deze vier clubs is een vergelijking met een werkelijke offerte, een datum en een tegenpartij nodig voordat een uitvoerbare gemiste redding kan worden vastgesteld.
