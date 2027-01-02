# Vrijwillige beloften aan spelers

Bij een reguliere aankoop, een vrije speler en een verlenging kan de club tijdens de persoonlijke onderhandeling één extra belofte doen. **Geen extra belofte** is de standaard. Voor de beoordeling maakt het geen verschil of een trainer of een AI-club het voorstel doet.

## Wat de speler afweegt

De rol beschrijft het perspectief tijdens het contract. Een extra belofte heeft een kortere termijn. De keuze staat bij de voorwaarden onder de rol en gaat mee in het tegenbod, de bevestiging en een opgeslagen openstaand voorstel. De koper ziet zijn eigen belofte bij verstuurde biedingen, in het eigenaarskantoor en bij nog te verwachten winteraanwinsten in Transfers en Selectie. De verkoper krijgt geen inzage in die persoonlijke voorwaarden.

| Belofte | Beslismoment |
|---|---|
| Een basisplaats | Minstens één keer starten in de eerste drie beschikbare duels |
| Speeltijd bij deze rol | Het afgesproken aantal minuten halen over drie beschikbare duels. Het getal volgt uit het aandeel van de gekozen rol in 270 minuten, naar boven afgerond. Een reserve ziet bijvoorbeeld 52 minuten. |
| Persoonlijke begeleiding | Een trainingsblok afronden of bij minstens twee van drie beschikbare duels begeleiding krijgen. Alleen bij een jonge speler met een mogelijke mentor of trainingsroute. |

De [persoonlijke beoordeling](../../../src/world/player-dialogue.js) vergelijkt een belofte met wat de speler al verwacht. Een basisplaats helpt hem weinig als hij al op veel speeltijd rekent. Hij let ook op de speelruimte die andere beloften overlaten, zijn eigen voorkeuren, eerdere afspraken bij deze club of trainer, het vertrouwen in de trainer, de sportieve reputatie en financiële draagkracht. Achterstallige betalingen tellen mee. Een te optimistisch verhaal kan de waardering verlagen.

Bij een [vergelijking van contracten](../../../src/world/deals/contractvoorstel.js) weegt de speler het perspectief mee. Zijn minimale loon, de vaste betalingen en de sportieve eisen veranderen hierdoor niet. De AI kiest een voorstel vanuit de eigen inschatting van de speler, het beleid, de risico’s en bestaande toezeggingen. De keuze van de club geeft haar geen inzage in de latere reactie van de speler.

## Vanaf de handtekening

Een concept, een persoonlijk akkoord en een uitstaand bod leveren nog geen afspraak in de kleedkamer op. Pas bij [ondertekening](../../../src/world/deals/ondertekening-en-inzet.js) begint de [gewone spelersafspraak](../../../src/world/deals/toezeggingen.js). Daardoor blijft de afspraak zichtbaar in gesprekken en kan de speler later op zijn ervaring terugkomen. Een lopende afspraak blijft bij een gewone verlenging bestaan. Er kan maar één afspraak tegelijk lopen.

Een coach kan minuten meewegen bij het opstellen en een mentor voorstellen. De speler kan begeleiding weigeren. De trainer blijft vrij in zijn keuzes. Uitval door een blessure verbruikt geen volgende gelegenheid en veranderde omstandigheden kunnen aanleiding zijn om de termijn opnieuw te bespreken. Een gemiste minuut telt minder zwaar dan drie keer helemaal aan de kant blijven. De persoonlijke voorkeur en het geduld van de speler wegen mee. De afspraak kan doorwerken in vertrouwen, tevredenheid, de kleedkamer en de beoordeling van een volgende onderhandeling. Een afspraak die vervalt bij een trainerswissel telt niet als mislukking.

Bij een [uitgestelde wintertransfer](../../../src/world/market.js) legt de club vast wie de belofte deed. De wedstrijden tellen vanaf de aansluiting. Vertrekt de trainer vóór die dag, dan staat zijn persoonlijke belofte bij aansluiting als vervallen in de spelersgeschiedenis. De overeengekomen rol, het weekloon en het contract blijven geldig. Een toezegging van de eigenaar blijft bij een trainerswissel een clubafspraak. De trainer beslist over de uitvoering en de eigenaar kan de afloop later terugzien.

Sportieve ambities en het perspectief op promotie hebben bestaande gespreks- en beoordelingsroutes. Er is geen extra algemene toezegging om ‘de selectie te versterken’. Zonder concrete afspraak over de beoogde rol of ontwikkeling zou iedere aanwinst als bewijs kunnen dienen. Bij de aparte route voor een voorcontract kan de speler sinds de vervolgcontrole ook een belofte bespreken. Voorwaardelijke belangstelling en rechtstreekse contracten bij externe werkgevers hebben geen persoonlijke dialoog. De huurvoorwaarden en toezeggingen tussen clubs blijven afzonderlijk beoordeeld.

## Elf bewaarde seizoensopeningen

De [hertelling](../../../tests/afsprakenreeks49.mjs) gebruikt de elf openingsstanden van [proef 257](../duur257/README.md). De eerste hertelling gebruikte de motor met SHA-256 `ba4d4da4cfac43e5e010c816561cc1f76c93fda8e95ea35682c19fb3fa084bde`. Na verwerking van eerdere huurafspraken in de bezetting gaf motor `8a53ebace45c5303cece51b35b35a6a1c8a31584ab4cd8021bd166bf06f98202` bij een volledige herhaling een byte voor byte gelijke tabel. De [uitvoer per seizoen](spelersbelofte49.csv) telt dezelfde speler opnieuw wanneer zijn contract in een ander jaar opnieuw afloopt.

| Meting bij speelbare clubs | Aantal |
|---|---:|
| Aflopende contracten, zonder huurders, noodplaatsen en insolvente clubs | 10.849 |
| Verlengvoorstellen van de AI | 6.169 |
| Daarvan zonder extra belofte | 5.634 |
| Met een basisplaats | 86 |
| Met een aantal minuten | 345 |
| Met begeleiding | 104 |

Voor alle 535 voorstellen met een belofte is hetzelfde pakket een tweede keer beoordeeld met alleen de belofte weggelaten. Met de belofte was de persoonlijke waardering 157 keer hoger, 238 keer gelijk en 140 keer lager. In alle 535 gevallen bleven bereidheid, weigeringsreden, loonindicatie, loonminimum, tekengeld, duur en rol gelijk. Kas, trainersevaluatie, ondertekende contracten, lonen, vertrouwen en afspraken zijn vóór en na de beoordelingen vergeleken. De herbeoordeling zelf wijzigde deze gegevens niet.

Bij vijf van deze 535 voorstellen bracht het bestaande beding over meewerken aan een stap hoger de verlenging weer ter sprake. Dit gebeurde in de openingsstanden van seizoen 2, 3, 5, 9 en 10. De AI kon daarna, net als de gebruiker, begeleiding aanbieden. Voorheen sloeg zij die keuze over bij een eerdere weigering. De [verlengingsroute](../../../src/world/deals/contractverlenging.js) weegt de extra belofte per voorstel één keer af. Een afzonderlijke test controleert dat de speler zonder het beding nog steeds weigert, ook als de club begeleiding aanbiedt.

Deze proef meet welke voorstellen de spelmotor bij verschillende leeftijden van een loopbaan zou doen. De eerdere spelstanden bevatten de gevolgen van het oude beleid. De aantallen geven dus geen voorspelling van het aantal handtekeningen of de uitkomst van een nieuwe tienjarige carrière. Een afzonderlijke bereikbaarheidstoets met startwaarden 123 en 23901 controleert de gewone AI-routes voor verlengen en aantrekken.

## Langer gebruik en bewaren

De [motortests](../../../tests/spelersbelofte49.test.mjs) oefenen de werkelijke handtekening, evaluatie en overdracht gedurende vijftien opeenvolgende seizoensnummers met gecontroleerde minuten, gemiste afspraken, onderbrekingen en trainerswissels. Het vertrouwen blijft tussen 0 en 100 en de speler bewaart hoogstens twaalf recente afspraakuitkomsten. De test controleert ook dat een afwijzing blijft staan en een lopende afspraak niet kan worden overschreven. Voor deze toets worden de uitkomsten van volledige competities niet gesimuleerd.

Na export en import zijn vijf situaties apart gecontroleerd.

* Koen Visser moest opnieuw instemmen bij een verandering van minuten naar een basisplaats. Het eerdere akkoord volstond vervolgens niet meer. Het wijzigen van de invoer na verzending had geen invloed op het bod.
* Een AI-club nam een vrije speler aan. Zijn minutenafspraak bleef intact bij de eindbeslissing en dubbele verwerking leverde één registratie op.
* De verkoper verhoogde de vraagprijs van € 773.000 naar € 774.000. De AI-koper ging daarmee akkoord en de afgesproken begeleiding bleef staan.
* Tussen dag 35 en dag 164 bleef de wintertransfer geldig bij dezelfde trainer, een opvolger en een opvolger die de eigenaar zelf aanstelde. Alleen de persoonlijke belofte van de vertrokken trainer verviel.
* Bij een verlenging door een eigenaar met een ander dienstverband werkte uitsluitend het bevoegde clubkantoor. Na ontslag van de trainer en een basisplaats onder zijn opvolger stond de nagekomen afspraak op naam van de eigenaar.

De [mobiele controle](../../../tests/spelersbelofte49.py) volgt Wout Kuipers en Seppe Vandenberghe. De basisplaats van Wout gaat in na zijn gekochte overstap. De 52 minuten van Seppe staan na een herstart nog op het vrije bod. De drie beschikbare duels gaan pas tellen vanaf zijn ondertekening op dag 2.

Vanaf de projectmap met de bijbehorende testbundel en de bewaarde simulatiemap zijn de controles als volgt te herhalen.

```sh
node --test tests/spelersbelofte49.test.mjs
node tests/afsprakenreeks49.mjs ../scratch/controle257/dist/sim-23901-20
python3 -B tests/spelersbelofte49.py
```


## Voorcontract voor het volgende seizoen

Een speler die nu al voor volgend seizoen tekent, kan bij een speelbare koper dezelfde drie toezeggingen bespreken. De koper mag de keuze leeg laten. Dit werkt ook met een speler uit het buitenland. Voorwaardelijke belangstelling bij afloop is geen ondertekend contract. Een externe werkgever zonder volledige kleedkamer kan geen belofte aanbieden waarvan de uitvoering niet kan worden gevolgd.

De speler kijkt naar de leeftijd en de begeleidingsmogelijkheden bij de aansluiting en naar eerder vastgelegde afspraken voor dat seizoen. De loonondergrens, betaaltoets, wachttijd en mogelijkheid om een afgewezen bod te heropenen veranderen niet door een vinkje. Een belofte kan de vergelijking van twee haalbare contracten in beide richtingen beïnvloeden. De AI kan ook zonder een voorstel van de gebruiker een plan aanbieden.

De eerste drie beschikbare officiële duels tellen pas bij de nieuwe werkgever. Vertrek van de toezeggende trainer maakt de persoonlijke afspraak ongeldig, ook bij latere terugkeer van die trainer. Een getekend contract blijft geldig en een toezegging van de eigenaar overleeft een trainerswissel. De [spelproeven](../../../tests/voorcontractbelofte49.test.mjs) en de [mobiele proef](../../../tests/voorcontractbelofte49.py) behandelen een nog open voorstel, een ondertekend contract, bewaren, veranderen en weglaten.

## Hoe beide clubs op de speeltijd terugkomen

Er is één extra toezegging per huurperiode. Een verzoek van de verhuurder en een waarschuwing tussen twee AI-clubs gebruiken dezelfde afweging. Bij dezelfde uitgangssituatie krijgt de gebruiker dezelfde toezegging aangeboden. De huurder kan ook de concurrentie toelichten of aangeven dat andere spelers voorgaan. Een gebruiker met twee functies moet voor de andere club zelf antwoorden.

Bij Joel Doekhi levert 0 van 360 beschikbare minuten met een oorspronkelijk doel van 15% in drie routes een voorstel van 50% vanaf het gesprek op. Speelt hij daarna 45 van 90, dan haalt hij dat tweede doel. Over de hele periode staat hij nog op 45 van 450, dus 10%. De eerste afspraak blijft zichtbaar. Een hogere bestaande toezegging kan zo niet worden afgezwakt. Dezelfde gemiste minuut wordt bij de beoordeling van het vertrouwen niet twee keer bestraft.

[Overleg en hervatting](../../../tests/huuroverleg49.test.mjs) · [Vertrouwen in de trainer bij de juiste club](../../../tests/clubvertrouwen49.test.mjs) · [Minuten bij afloop en verrekening](../../../tests/huurafrekening49.test.mjs)
