# Welke spelers tellen mee voor de jeugdafspraak?

**Voor het trainerscontract** kan de keuze ‘De jeugd’ bij de start een afspraak opleveren voor het eerste seizoen van dat contract. Daarvoor moet ten minste één speler van 21 jaar of jonger in de selectie zitten. De afspraak vraagt samen minstens vijf officiële speelbeurten.

**Bij het overleg met de voorzitter** gaat een nieuw jeugdproject over minstens zes speelbeurten in het lopende en het volgende seizoen samen. Voor de start vereist het bestuur minstens één speler van 21 jaar of jonger in de selectie en minstens zes resterende officiële clubduels in het lopende seizoen. Het bestuur kan ook om een kasafspraak vragen. Een lopende jeugdafspraak houdt haar eigen doel en eindseizoen. In de proef met beide routes bleef de afspraak uit het trainerscontract staan.

**Op de wedstrijddag** tellen spelers tot en met 22 jaar mee. Ook een invaller of een gehuurde speler kan meetellen. Eén speler telt per duel één keer. Eerdere speelbeurten uit de lopende bestuursopdracht tellen ook mee. Bij voortzetting van het dienstverband gaan de speelbeurten uit het eerste seizoen één keer mee naar de eindbeoordeling.

## Proeven met PSV

De drie wedstrijden in wereld 23901 gebruiken dezelfde uitgangssituatie. Voor de leeftijdsproef hebben alle spelers van PSV dezelfde leeftijd gekregen. In de derde proef is dezelfde ontmoeting als oefenwedstrijd gespeeld. De motor heeft de opstellingen, wissels en wedstrijd zelf afgehandeld.

| Proef | Spelers met speeltijd | Getelde speelbeurten |
|---|---:|---:|
| Competitie, 22 jaar | 6 | 6 |
| Competitie, 23 jaar | 6 | 0 |
| Oefenwedstrijd, 22 jaar | 7 | 0 |

Bij drie speelbeurten in het eerste seizoen en twee in het tweede kreeg de trainer ‘Gemist’. Bij drie plus drie volgde ‘Nagekomen’. De jaarafrekening is hiervoor afzonderlijk aangeroepen. Dit zijn gerichte grensproeven.

De voorzitter antwoordde eerst met dezelfde tekst bij een nieuwe en een al bestaande afspraak. Nu noemt hij het juiste aantal en de seizoenen. Een verzoek met uitstel op de oude kalender gaf 10 augustus als beslisdag. Een gesprek op de eerste dag van het gewone seizoen noemt 5 juli. Bij een nagebouwde oudere afspraak met een bewust afwijkend doel bleef ‘2 van 8’ zichtbaar. Het lezen van het bericht en de afspraken wijzigde de opgeslagen aanvraag, gespreksverslagen en verplichtingen niet.

## Terugbelverzoek na plaatsing voor de Champions League

In wereld 23903 vroeg PSV de zaakwaarnemer van Sander van Vliet om contact. De test gebruikt de eerdere betaalbare kas van PSV en stelt de vier spelerskwaliteiten op 87 om de Europese eis te onderzoeken. De gewone opening zonder die dekking is apart gecontroleerd. De vraag bleef na opnieuw laden bewaard zonder bod, voorrang of betaling. De test zet de plaatsing klaar en verwerkt de opleidingskeuze en contacten met de spelmotor. Voor de oude brief is het berichtformaat van 2.48 nagebouwd met de echte speler en zijn terugbelafspraak.

De zaakwaarnemer kan terugkomen bij een open opleiding als de speler bij de seizoensstart nog geen 21 is. Met een 21e verjaardag op 5 juli 2027 kwam er geen bericht. Met dezelfde verjaardag op 6 juli wel. Een nieuw bod krijgt de gewone beslistermijn. Ook na plaatsing kan de speler afwijzen, zoals bij Renato Reis uit de Portugese jeugdopleiding.

Vóór deze wijziging ging de brief over Renato Reis naar ‘Biedingen’. Het terugbelbericht opent nu het juiste dossier bij de bevoegde club. Een brief uit 2.48 bevatte wel de speler maar geen clubverwijzing. Bij twee mogelijke kantoren kiest de brief geen van beide. Een bestaande clubverwijzing blijft leidend. De kalender biedt bij nieuw contact zowel de speler als de brief aan en toont die brief één keer.

## Herhalen

Bouw de site en voer de gerichte controles uit vanuit de projectmap.

```sh
python3 tools/build.py
node --test --test-concurrency=1 tests/bestuurskamer49.test.mjs tests/jeugdplaatsing45.test.mjs tests/kasbelofte45.test.mjs
python3 tests/bestuurskamer49.py
python3 tests/voorzitter.py
python3 tests/jeugdplaatsing45.py
```

De schermproeven gebruiken Chromium met aanraakbediening, de uitgepakte Pages-ZIP en na installatie een offline herlading. Het overleg en de contactkaart zijn op zeven schermformaten en bij dubbele tekstgrootte gecontroleerd. De eerste contractkeuze is op 320 en 390 pixels breed beproefd. Dit betreft browseremulatie.
