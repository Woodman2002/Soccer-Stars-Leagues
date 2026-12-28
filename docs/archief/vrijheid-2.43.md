# Wat verandert de uitkomst?

**Gecontroleerde proeven.** Hier wisselt steeds één voorwaarde of een duidelijk aangegeven combinatie. Een mogelijke route door de regels is geen voorspelling van de kans dat een club die route op eigen kracht aflegt.

## Vier bewegingen vanaf beide uiteinden

In `tests/vrijheid43.test.mjs` krijgt de indelingsroutine `reseat11` de invoer die bij geldige eerste en laatste plaatsen hoort. Geen afgetrokken punten, play-off of geweigerde licentie in deze kopie. MVV Maastricht begint in de Nederlandse wachtkamer en PSV in D1. De enige verandering is welke club bovenaan of onderaan de aangeleverde tabel staat.

| Indeling | MVV Maastricht | PSV | Controle |
|---|---|---|---|
| Begin | Wachtkamer | D1 | De oorspronkelijke teams, kas en spelers |
| 1 | D4 | D2 | Acht deelnemers per actief niveau |
| 2 | D3 | D3 | Beide clubs in dezelfde divisie |
| 3 | D2 | D4 | Geen bescherming van een eerdere positie |
| 4 | D1 | Wachtkamer | Alle contracten, kwaliteiten, kas en prestige ongewijzigd door de indelingsstap |
| 5 tot en met 24 | D1 | Wachtkamer | Ook twintig volgende plaatsingen zetten de clubs niet terug |

Deze proef roept uitsluitend de plaatsing aan. Zij speelt geen twintig seizoenen en levert geen twintig behaalde titels op. De controles in `world-balance` en `player-ambition` veranderen wél actuele deelname en laten respectievelijk inkomsten, loonruimte en de belangstelling van een speler reageren. Een speler kan na degradatie nog jaren een geldig contract hebben. Dat kan terugkeer vergemakkelijken en tegelijkertijd zwaar op de kas drukken.

## Van een naam naar een echte verplichting

* `club-parity` wisselt alle clubnamen. De marktgegevens, rivaliteiten en begrotingen komen overeen. Eenzelfde label is geen recht op een vaste derby of sponsor. Historisch opgebouwde reputatie is in deze controle ongemoeid gelaten.
* In `access43` krijgt Tubize een andere naam en een toegevoegd historisch label met dertig titels. Loonplan, voorstel, behoud, licentie en de toelating van het bod blijven gelijk. Bij € 5.000 meer opeisbaar loon dan de aanwezige kas wordt hetzelfde bod geblokkeerd. De speler houdt zijn rating.
* In `vrijheid43` speelt PSV tegen Feyenoord met seed 23901. Eén kopie krijgt uitsluitend extra labels voor favoriet, herkomst, twintig titels en een gewenste nederlaag. De uitslag is tweemaal 3–2. Na het weglaten van die labels is het hele berekende duel identiek. Zulke toegevoegde velden toetsen op zichzelf alleen hun eigen invloed. De tests op echte namen, spelinvoer, sportieve belangen en financiering vullen die controle aan.
* `stakes-play` laat de tactiek reageren op de actuele vereiste marge, de gepubliceerde stand en een eerdere heenwedstrijd. De beslissingsregel voor de vereiste uitslag geldt ook voor de achtervolger. Tactisch risico verandert dus wel degelijk tijdens een wedstrijd. `equal-play` voerde 162 computerzetten na via dezelfde spelbediening en vergelijkt ook beweging en vermoeidheid. De afzonderlijke richtingstest controleert loslaten, fijnregeling en annuleren.
* `round-pool` vergelijkt drie onafhankelijke duels, elk met dezelfde startwaarden in beide varianten. Na de verwerking is bovendien de gehele korte kalender gelijk. `access43` vergelijkt de wereld na twee dagen met en zonder de nieuwe financiële waarnemer. De gespeelde eindproef gebruikt de bestaande wedstrijd- en carrièremotor, zonder vervanging door scorekansen.

## Waarom de uitkomst open blijft

De echte beslissingsproeven geven tegengestelde gevolgen bij gelijke sportieve uitgangspositie. Een eigen jeugdspeler kan bij Magdeburg tijdig tekenen of elders kiezen. Arsenal kan geld binnenhalen en een plaats voor volgend jaar verliezen. Een loonbesparing kan Tubize iets meer lucht geven en na het oude contract toch opnieuw geld kosten. In de Belgische licentieproef kan Knokke met doorlopende verkoopbare contracten verder, terwijl aflopende rechten bij dezelfde kas een ander besluit geven.

Er is geen correctie toegevoegd op grond van het aantal kampioenen, faillissementen, contracten, huurspelers of stijgers. Werkelijke inkomsten uit succes, de aantrekkingskracht van een hoger niveau, betere training en herinvesteringen kunnen elkaar versterken. Hetzelfde geldt in de andere richting voor loonachterstand, vertrek en het verlies van toegang tot wedstrijden. De meting kan aantonen dát bepaalde bewegingen voorkomen. Zij sluit geen indirecte structurele voordelen of zeldzame verschillen uit.

## Een werkelijke afwijking tussen veronderstelde en gespeelde ervaring

In de oude carrière bouwde `readiness12` het tactische ervaringscijfer op uit officiële minuten, gemodelleerde werkzaamheden bij een buitenlandse werkgever én een schatting van minuten van vóór de carrière. Dat laatste was ook in de eerste kandidaat voor 2.43 blijven staan. De schatting hoort alleen bij de leeropbrengst van vergelijkbare ervaring. In de proef met PSV tegen Feyenoord op dag 6 van seed 23901 zijn uitsluitend de schattingen bij PSV op nul gezet. Veldinzicht op de oude route ging van 76,20045 naar 74,629. De eerste afwijking lag bij actie 9. Dezelfde wereld leverde 2–2 en 2–6 op.

De herstelde route laat de beginschatting bij beide elftallen buiten de wedstrijdkeuze. In beide nieuwe kopieën is het veldinzicht van PSV 74,629 en de score 5–1, met dezelfde opening, acties en statistieken. Dat verschilt van de losse labelproef hierboven, die rechtstreeks twee teams bij aftrap vergelijkt. In een tweede proef tellen 135 clubminuten, 45 interlandminuten en 270 tijdens deze carrière gemodelleerde buitenlandse minuten als 450 voor de tactische ervaring. Zonder die laatste activiteit zijn het er 180. De officiële cijfers blijven in beide gevallen 135 en 45.

De eerste reeks is hiervoor in seizoen 2 onderbroken. Alle resultaten voor het eindoordeel zijn opnieuw vanaf de eerste opening gemeten. In het onderzoekspakket is het oude proceslogboek herkenbaar gescheiden gehouden.
