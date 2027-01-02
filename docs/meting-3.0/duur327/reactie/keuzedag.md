# Wat verandert er als Beveren Jonas Dahl laat gaan?

**Beveren hield na de zomer € 5.100 meer in kas en had één reserve minder.** Voor Kortrijk begon de huur met een bedrag van € 492.000 dat de club niet meer vrij kon besteden. Bij de inschrijving hadden beide clubs in beide situaties genoeg spelers. In de rest van de zomer maakte Kortrijk andere keuzes. Op dag 27 had de ploeg met Dahl meer geld over en een iets minder sterk vijftal.

Dit is een [beslisproef](../../../../tools/keuzedag332.mjs) voor H-C09 en V-3.12. De [metingen per club en per dag](keuzedag.json) zijn gemaakt op rekenkern `f3a7e5e3`. Twee kopieën beginnen met dezelfde wereld, op dag nul van seizoen 1, startwaarde 23901, Beveren onder gebruikersbestuur. De volledig gesimuleerde wedstrijden hebben twee helften van 120 seconden. Eén keuze verschilt. De gebruiker onderneemt daarna op beide kopieën geen verdere handelingen. De overige clubs blijven beslissen.

## De afspraak

1. Beveren houdt de speler tegen het bestaande salaris van € 850 per week.
2. Beveren verhuurt hem aan Kortrijk. De ontvangende club betaalt 75% van het loon, heeft geen toegezegd minimum aan minuten en geeft volledige zekerheid voor de verplichte koop. Er is geen vrijwillige tussentijdse opzegging voorzien. De koopprijs staat apart. Op de dag van ondertekening heeft Beveren die nog niet ontvangen.

De tweede keuze is daadwerkelijk aangeboden en aanvaard. Geen kas, salaris, beoordeling, selectie, dag of akkoord is in de proef aangepast. Acht weken salarisverschil verklaren de € 5.100. Het aantal betaalweken komt uit de spelkalender, waarin één spelseizoen 52 betaalweken heeft. Dag 17 is gemeten vóór de inschrijving. Dag 18 is de eerstvolgende ochtend. Beide clubs hielden in beide takken veertien competitieduels. Tot de ochtend van dag 27 werden in elke wereld zestien wedstrijden afgehandeld.

## Clubkas

| Club en keuze | Direct na besluit | Dag 17 | Dag 18 | Dag 27 |
|---|---:|---:|---:|---:|
| Beveren houdt Dahl | € 536.958 | € 535.156 | € 535.206 | € 702.215 |
| Beveren verhuurt | € 536.958 | € 537.706 | € 538.393 | € 707.315 |
| Kortrijk zonder Dahl | € 762.540 | € 738.765 | € 737.966 | € 243.906 |
| Kortrijk met Dahl | € 270.540 | € 250.305 | € 249.486 | € 354.319 |

De besparing op dag 18 is precies € 3.187. Beveren zou na vijf weken € 4.250 hebben betaald. Na verhuur is het eigen deel € 1.062,50. Het spel rondt de opgelopen loonsom van de club af op hele euro’s, hier € 1.063. Het rondt de besparing zelf dus niet af. Bij acht weken is het eigen deel exact € 1.700. De [controle](../../../../tests/keuzedag332.py) rekent de vier momenten na.

## Bezetting bij de sluiting

| Club en keuze | Inzetbaar | Beste vijf | Overige inzetbare spelers op sterkte |
|---|---:|---:|---|
| Beveren houdt Dahl | 10 | 61,0 | 58, 57, 54, 53, 52 |
| Beveren verhuurt | 9 | 61,0 | 58, 57, 53, 52 |
| Kortrijk zonder Dahl | 11 | 56,6 | 52, 52, 50, 49, 49, 46 |
| Kortrijk met Dahl | 10 | 56,2 | 52, 50, 49, 49, 46 |

De eerste twee reserves van Beveren blijven gelijk. De derde en vierde schuiven op. Kortrijk heeft op dag 18 mét Dahl een sterkere basis dan zonder hem, 56,2 tegenover 55,8. De volgorde draait later om.

De vergelijking omvat alle zestien clubs uit beide betrokken divisies bij de start. Ook bij tien van de veertien andere clubs verschilt op dag 27 minstens één gemeten gegeven. Zulte Waregem had in de tak met verhuur elf in plaats van acht inzetbare spelers, € 1.014.260 minder in kas en 1,2 meer kwaliteit in de beste vijf. Bij OH Leuven lag het aantal op negen in plaats van tien met € 61.057 meer kas en 1,8 minder kwaliteit. Standard en Mechelen verschilden alleen in kas binnen de getoonde gegevens. Zulke latere verschillen omvatten andere transacties, samenlopende keuzes en gewijzigde vervolgstappen van de simulatie. Alleen het directe depot, de loonverdeling en de overdracht van de speler volgen rechtstreeks uit de afspraak.

De proef gaat tot en met de eerstvolgende inschrijving en zomersluiting. De [afrekening bij koop of terugkeer](koop-en-weigering.md) is afzonderlijk beproefd. Het verdere sportieve rendement van dit ene besluit is hier niet gemeten.

## Herhalen

Voer in de projectmap `node tools/keuzedag332.mjs /tmp/keuzedag.json` uit met dezelfde gebouwde bestanden. Vergelijk met `docs/meting-3.0/duur327/reactie/keuzedag.json`. De oorspronkelijke wereld heeft bij beide keuzes en na afloop dezelfde controlewaarde.
