# Wat zegt xG over een schot?

Een speler kan vrij voor het doel staan en de bal bijna dwars raken. De meter schat de kans dat het team aan zet met die gekozen beweging scoort. Hij beoordeelt dus ook de richting en de kracht van de zet. Hij berekent geen theoretisch beste schot uit de positie. Daarbij kan een lastig uitziende kaats juist bij veel kleine afwijkingen in het doel belanden.

## Schutter en afmaker in 3.0

De kans hoort bij de speler die de zet begon. Het doelpunt kan bij een andere speler terechtkomen. Bij een kaats van nummer 2 via ploeggenoot 1 krijgt 2 de poging en de gemeten xG, 1 het doelpunt en 2 de assist. Een verdediger die het schot van 2 in zijn eigen doel laat afbuigen, verandert de doelpuntenmaker niet. Een eigen doelpunt kan alleen uit de eigen zet voortkomen.

De laatste twee verschillende ploeggenoten in de contactreeks bepalen de maker en de assistgever. Een tussenliggende baltoets van de tegenstander verbreekt de voorbereiding. Een afbuiging door een tegenstander na de laatste eigen baltoets laat de bestaande toeschrijving staan. Historische uitslagen behouden hun geregistreerde maker. Eerdere versies hebben niet alle contacten opgeslagen.

## Vanaf 2.48

De meter probeert veertig kleine variaties op het gekozen schot op een kopie van het veld. Hij wisselt zowel de richting als de kracht. Een voorbeeld met tien doelpunten uit veertig pogingen geeft 0,25 xG. De schijf houdt bij alle pogingen zijn eigen richtstappen en maximale kracht. Een aftrap telt niet mee.

Bij een computerschot is het plan bekend voordat de schutter loslaat. De meter kent de uiteindelijke afwijking niet. Bij een mens is de bedoeling achter de vingerbeweging onbekend. Hier is de invoer zelf het uitgangspunt. De extra pogingen gebeuren uitsluitend voor de statistiek. De schatting beschrijft hoe gevoelig die poging is voor kleine veranderingen en voorspelt niet hoe goed jij zelf richt.

De varianten verdelen twee geschatte normale verdelingen in veertig gelijke stukken. Elke richting en elke kracht komt één keer aan bod, in verschillende combinaties. Ze worden vanuit de middens van de stukken berekend. Identieke uitkomsten na afronden van de richting en begrenzen van de kracht worden maar één keer doorgerekend en tellen met hun volle gewicht mee. Nul of veertig treffers in deze proef geven geen zekerheid. De [controle bij 2.48](verslag-2.48.md) vergelijkt verwachtingen met echte spelacties.

Oude carrières en herhalingen houden hun eerder opgeslagen kansen. De meting hieronder hoort bij de vorige methode.

## Registratie tot en met 2.47

De berekening in [chance.js](../src/core/chance.js) gebruikt kopieën van het bord vóór de uitvoering. Ze beproeft nabije krachten en hoeken, eerst twaalf varianten en zo nodig twee of vier extra. Ook onder meer precisie, fitheid, afstand, massa en de krachtgrens tellen mee. De echte uitkomst is geen invoer. [match-stats.js](../src/core/match-stats.js) houdt de aanvallende kans bij. Een eigen doelpunt is een apart feit. Een pass, poging, schot op doel en doelpunt zijn verschillende waarnemingen. Ook een actie buiten de categorie schoten kan een kanswaarde hebben. Een aftrap telt hier niet mee.

De schatting is opgeslagen in duizendsten. Afronding op twee decimalen deed een enkele kans soms zeker of onmogelijk lijken. De schotkaart en de film gebruiken in 2.47 voor een afzonderlijke actie onder vijf duizendsten **<0,01** en vanaf 995 duizendsten **>0,99**. Het statistische totaal blijft de som van de opgeslagen waarden. Een wedstrijdtotaal kan dus 1,00 zijn.

## Controle

Met `node tools/kansmeting.mjs bestand.json` op de export van 2.46.1 en op dezelfde wereld na het compacter bewaren in 2.47. Seed 23901, seizoen 1 tot dag 112, 2 × 120 seconden, dezelfde 1.642 duels, geen nieuwe wedstrijden bij het uitlezen.

| Acties uit beide metingen | Aantal |
|---|---:|
| Beurten buiten de aftrap | 50.831 |
| Als poging geregistreerd | 19.006 |
| Goals voor het team aan zet | 9.182 |
| Opgetelde kanswaarde | 9.299,083 |
| Goals bij een opgeslagen nul | 4 |
| Geen goal bij 0,995 t/m 0,999 | 8 van 1.707 |
| Geen goal bij opgeslagen 1,000 | 1 van 7.089 |

In f93, zet 21, ging een kans van 0,999 mis. In f258, zet 8, scoorde de speler terwijl de onderzochte alternatieven geen treffer opleverden. Een goal stelt de schatting dus niet automatisch op 1,000. De steekproef van varianten kan een smal schietvenster missen. De verzameling bevat geen onafhankelijke menselijke beoordeling van de moeilijkheid van iedere positie. De cijfers bewijzen geen algemene kalibratie. Daarom zijn de gewichten en de eerdere uitkomsten ongemoeid gelaten.
