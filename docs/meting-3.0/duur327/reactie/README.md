# Wie mag wachten bij twee huurvoorstellen?

**De mens kan een tweede voorstel afwachten en zo financieel beter uitkomen. Een AI-verhuurder die nu akkoord gaat, kan dat niet meer.** Zelfs als beide verhuurders direct voor dezelfde club kiezen, kan de verliezende huurder in één geval zijn tweede keus nog krijgen en in het andere geval die ronde mislopen. Dat laatste kan zelfs gebeuren als de mens meteen antwoordt.

Dit is een aanvulling op [de vergelijking van de spelregels](../spelregels/README.md#huur-tussen-de-272-speelbare-clubs) voor de binnenlandse huur tussen speelbare clubs in worker `329f5983`. De aanvragers, gesprekken en voorstellen in de eerste casus kwamen uit de gewone markt. De gerichte proeven daarna leveren de contacten aan. De motor berekent steeds de prijs, loonverdeling, voorwaarden, toestemming en keuze. Geen van de besproken dossiers bevat een koopoptie.

## Twee zelfstandige gegadigden op dag 20

In de [eerste zomer](zomer.json) speelde de menselijke trainer bij Sporting CP. Alleen Gustavo Oliveira kwam daar op de openbare huurlijst. De trainer gaf geen antwoord op aanvragen. In die zomer vroeg bij Sporting alleen Rennes om Pedro Teixeira op dag 15, tot en met dag 20. Dit sluit aan bij de [eerdere startproef](../huurlijst/README.md#sporting-cp-en-rennes).

Op dag 20 kozen **Real Sociedad en Monaco** allebei Damian Malinowski als eerste. RB Leipzig had hem niet op de huurlijst gezet. Beide clubs kenden hem en hadden hem die dag besproken. De speler kon zich in beide voorstellen vinden.

| Aanvraag | Huursom | Loon voor huurder | Bespaard loon | Totaal voor Leipzig | Speeldoel |
|---|---:|---:|---:|---:|---:|
| Real Sociedad | € 783.000 | 100% | € 731.400 | € 1.514.400 | 78% |
| Monaco | € 1.446.000 | 0% | € 0 | € 1.446.000 | 79% |

Het totaal vergelijkt de huursom plus het vermeden loon met het houden van de speler. Er resteerden 46 loonweken van € 15.900. Het loon is een toekomstige besparing bij volledige looptijd. Alleen de huursom wordt direct geboekt. Ook de opzegrechten verschillen. Bij Sociedad mogen beide clubs opzeggen, maar Sociedad mag hem alleen terugsturen bij terugval of te weinig speeltijd. Daarvoor moet hij eerst inzetbaar zijn geweest. Bij Monaco mag alleen de verhuurder terughalen. De afgesproken restitutie is in beide gevallen volledig. Het verschil van € 68.400 bij volledige looptijd zegt op zichzelf weinig over de sportieve voorkeur.

De speler waardeerde Sociedad hoger (0,157 tegen 0,015), de verhuurder Monaco (0,625 tegen 0,565). Die scores zijn interne vergelijkingen, geen percentages of informatie die de gebruiker te zien kreeg. De som wees naar Sociedad. De AI tekende daar meteen.

Vlak voor de afhandeling kopieerden we de wereld én alle drie de opdrachten van die dag met hun oorspronkelijke verwijzingen. Op de kopie gaven we een menselijke eigenaar zeggenschap bij Leipzig. Dit is een proef met het bestaande eigenaarskantoor. Er is geen aandelenovername gesimuleerd. De eerste beoordelingen kwamen exact overeen. Nu kreeg Leipzig beide aanvragen. Op afzonderlijke kopieën kon de eigenaar elk voorstel direct aannemen. In beide gevallen boekten de clubs dezelfde huursom met tegengesteld teken. Een gewijzigd bedrag en een tweede antwoord werden geweigerd. Na ondertekening stond de speler steeds bij één club.

De gegadigden kwamen zonder ingreep uit bij dezelfde speler. Pas bij het afhandelen van de voorstellen veranderde de uitkomst. Een andere keuze door een menselijke verhuurder is op zichzelf verdedigbaar. De speler stond immers voor beide clubs open. Het voordeel van **wachten** en het gevolg voor de andere huurder zijn afzonderlijk getoetst.

## Wachten tot morgen

In de [korte proef](kort.json) kende Fulham Oliveira op dag 0. Borussia Mönchengladbach kende hem op dag 1. Tijdens de gewone kalender voegden we per dag één reeds besproken naam toe bij de betreffende huurder. Die had die dag geen eigen opdracht bij de huurafhandeling. Er waren bij dit ingebrachte contact geen aangeleverde concurrerende koopkeuzes of reserveringen. We veranderden geen speler, begroting of voorwaarden. Voor de eerste vergelijking wisselde op een kopie alleen de zeggenschap bij Sporting, vlak voor de afhandeling op dag 0.

| Moment | Wie tekent? | Huursom | Loon voor huurder | Speeldoel |
|---|---|---:|---:|---:|
| Dag 0, AI of direct menselijk akkoord | Fulham | € 583.000 | 0% | 82% |
| Dag 1, eerste verzoek nog geldig tot en met dag 7 | Fulham | € 583.000 | 0% | 82% |
| Dag 1, nieuw verzoek tot en met dag 8 | Borussia | € 639.000 | 0% | 72% |

Bij direct akkoord kwam er op dag 1 geen tweede verzoek voor Oliveira. Na wachten konden we op twee kopieën van precies dezelfde ochtend elk van beide voorstellen ondertekenen. Sporting kon zo **€ 56.000 meer huursom** ontvangen. De opzegvoorwaarden en de loonkosten voor Sporting waren gelijk. De speelbelofte lag tien procentpunten lager. De financiële uitkomst maakt de andere keuze dus niet vanzelfsprekend beter. Het eerste aanbod had ondertussen ook onuitvoerbaar kunnen worden. De [controle bij antwoorden](../../../../src/world/loans/aanvragen.js) blijft gelden.

## Dezelfde beslissing, andere tweede keus

De proef met gelijktijdige contacten begint op dag 0 vóór de dagelijkse markt. Daardoor verschillen de offertes van de kalenderproef. Beide clubs kennen Oliveira zonder advertentie. Borussia krijgt ook de aangeboden Karl Sow van Valencia mee. In beide versies komen in de eerste ronde exact dezelfde drie haalbare voorstellen naar voren. Ook bij omgekeerde volgorde van de lijsten en namen wijst de vergelijking dezelfde winnaars aan.

| Eerste ronde | Huursom | Loon voor huurder | Speeldoel |
|---|---:|---:|---:|
| Fulham voor Oliveira | € 269.000 | 50% | 82% |
| Borussia voor Oliveira | € 330.000 | 50% | 72% |
| Borussia voor Sow | € 99.000 | 0% | 72% |

Oliveira en de automatische beoordeling van Sporting geven allebei de voorkeur aan Fulham. Borussia verkiest Oliveira boven Sow.

- Bij **AI-Sporting** gaat Oliveira naar Fulham. In de tweede ronde huurt Borussia Sow van Valencia.
- Bij **menselijk Sporting** ontvangt de verhuurder eerst het voorstel van Fulham en dan alsnog dat van Borussia. Beide lopen tot en met dag 7. Ook als de mens meteen Fulham kiest, blijft Sow bij Valencia. Het alternatief van Borussia komt in die ronde niet meer aan bod. Bij keuze voor Borussia betaalt die club € 61.000 meer voor Oliveira dan Fulham had geboden, bij dezelfde loonverdeling. De opzegrechten verschillen ook. Bij Fulham hebben beide clubs rechten en bij Borussia alleen Sporting.
- Met **Borussia als menselijke huurder** konden we dezelfde verhuur voor € 330.000 rechtstreeks afronden voordat Fulham werd behandeld. Dit bewijst de invloed van de volgorde. Het passeert geen al ondertekend contract. Er was op dat moment nog geen formeel bod van Fulham in behandeling.

## Kan een club de hele resterende markt missen?

Op de **werkelijke dag 26** van deze zomer leverde een gerichte zoekproef rond Oliveira geen paar met alle gevraagde eigenschappen op (`deadline: null` in [de zomermeting](zomer.json)). De proef kijkt naar huurders die hem kennen, die dag nog geen opdracht bij de huurafhandeling hadden en met één aangeleverd dossier een voorstel zouden doen. De eerste is de favoriet volgens de gezamenlijke waardering. De proef zoekt bij de andere huurders naar de eerste haalbare tweede keus van de openbare lijst met een spelerssterkte vanaf 70. Er moeten twee identieke eerste rondes zijn onder verschillend beheer, dezelfde winnaar en een andere bestemming voor de tweede speler. Dit is een gerichte selectie, geen uitputtende zoekactie.

Met alleen de kalender op dag 26 en de **beginselecties en beginkassen** konden we de grens wel aantonen. Deze aparte [proef met stilgezette selecties](kort.json) heet `frozen`. De 26 tussenliggende dagen zijn hier overgeslagen en de contacten zijn aangeleverd. Er wordt dus geen historische transfer gereconstrueerd.

- Lyon en Monaco wilden allebei Oliveira. Lyon won onder beide beheerders voor € 484.000. De twee ontvangen aanvragen begonnen en eindigden op dag 26.
- In de automatische afhandeling huurde Monaco bij verlies van Oliveira vervolgens Nathan Legrand van Marseille voor € 395.000 en 75% van het loon. Bij dezelfde directe keuze door de mens bleef Legrand bij Marseille.
- Op dag 27 is de gewone huurmarkt dicht. De volgende marktdag kan dit verschil dus niet meer binnen dezelfde zomer herstellen. Dit toont de mogelijkheid in de afhandeling. De verhuurder hoeft de beslissing hiervoor niet opzettelijk te rekken.

## Waar gaat de volgorde uiteen?

1. [De eerste vergelijking](../../../../src/world/loans.js#L993) neemt van elke huurder zijn favoriete haalbare naam en vergelijkt per speler de belangen van de speler en zijn werkgever. De score voor de huurder rangschikt zijn eigen alternatieven. Die score telt niet op bij het oordeel van de twee andere partijen.
2. Bij [automatische afhandeling](../../../../src/world/deals/verhuur.js#L255) verhuist de speler direct naar de winnende huurder. De andere huurder kan een eerder besproken alternatief voor koop of huur opnieuw laten beoordelen.
3. Bij een menselijk kantoor wordt de huurder al in `signed` opgenomen voordat de uitnodiging wordt gecontroleerd. De speler blijft bij de verhuurder. De andere huurder kan diezelfde speler daardoor in de volgende ronde alsnog als eerste kiezen. Ook zijn aanvraag beëindigt zijn zoektocht voor deze ronde. Een later antwoord opent die ronde niet opnieuw. Dit is geen reservering van de kas of een algemene blokkade voor de volgende dag. In deze proeven kwamen de aanvragen werkelijk aan.
4. De [uiteindelijke ondertekening](../../../../src/world/loans.js#L437) controleert de afzonderlijke overeenkomst opnieuw. Ze vergelijkt haar niet met andere open huurvoorstellen voor dezelfde speler. Na het tekenen verdwijnen de andere verzoeken. De [directe route van de huurder](../../../../src/world/loans.js#L274) kan ook al afronden vóór de gezamenlijke marktvergelijking. Een lopend geldig koopdossier heeft daarnaast eigen [bescherming](../../../../src/world/loans.js#L250).

## Advies voor gelijke kansen

Laat voor beide soorten verhuurders dezelfde keuze tussen direct beslissen en kort wachten bestaan, met dezelfde uiterste dag, geen reservering en geen overdracht door stilzwijgen. De AI heeft dan een reden nodig om te wachten, bijvoorbeeld een tweede concrete gegadigde tegenover de kans dat het eerste bod vervalt. Vermijd kennis over wie er morgen gaat bellen. Een andere voorkeur voor ontwikkeling, risico of geld is een legitiem verschil.

Bij gelijktijdige voorstellen kan de verhuurder aangeven welke bestemmingen hij aanvaardbaar vindt. De speler behoudt bij elke bestemming zijn eigen instemming. Vergelijk alleen de nog uitvoerbare, goedgekeurde voorstellen op hetzelfde beslismoment, inclusief een rechtstreeks bod van een menselijke huurder. Gebruik daarvoor de bestaande gezamenlijke beoordeling. Een speler die liever naar Sociedad gaat kan nog altijd naar Monaco als Leipzig Sociedad afwijst en hij Monaco zelf aanvaardbaar vindt. Toon de voorkeur in woorden zonder de besloten getallen of andermans budget te publiceren.

Houd bij wie nog wacht op antwoord en wie al heeft getekend. **Geef een afgevallen huurder nog op dezelfde marktdag de kans zijn andere al besproken voorstel te laten doorrekenen.** De huurder moet kunnen afwegen of zijn andere kans daardoor verloopt. Bij een bevestigde keuze vervallen de concurrerende aanvragen. Controleer geld, inzetbaarheid, agenda, mandaat, verbonden clubs, lopende koop en instemming opnieuw. Voorkom zo dubbele verplichtingen en gratis extra scoutgesprekken. Op de laatste dag moet het antwoord of het verstrijken van de termijn vóór het sluiten van de markt kunnen doorwerken.

Deze ene zomer kan geen frequentie, seizoenwinst of structureel budgetvoordeel vaststellen. Het tegenvoorbeeld toont dat de volgorde beslissingen en kansen beïnvloedt. Een exclusief recht voor de hoogst scorende huurder of een verplichte wachtdag volgt daar niet uit.

## Herhalen

[Meetprogramma](../../../../tools/huurreactie329.mjs) met Node 24.22.3 en startwaarde 23901. Stel `SSL_SITE` in op de uitgepakte site van worker `329f5983`. Het programma toetst de volledige hash en gebruikt de werkelijke bundel. De eerste proef controleert de gerichte vergelijkingen. De tweede speelt alleen de eerste zomer tot de ochtend van dag 27, met de instellingen `exact=true` en `perHalf=20`. In de uitvoer luiden `fee` en `week` in duizenden euro's, `salaryRelief` en `cashDelta` in euro's. Bij de kasverschillen staat de huurder eerst.

```sh
node tools/huurreactie329.mjs kort | cmp - docs/meting-3.0/duur327/reactie/kort.json
node tools/huurreactie329.mjs zomer | cmp - docs/meting-3.0/duur327/reactie/zomer.json
```

