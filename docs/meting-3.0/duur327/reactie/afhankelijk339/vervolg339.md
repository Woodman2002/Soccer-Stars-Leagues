# Wat kwam er terecht van het tweede gesprek?

Bij zes hernieuwde toezeggingen in twee vrije seizoenen kwam de huurclub onder het nieuwe speeldoel uit. Drie spelers kregen na het gesprek een groter aandeel in hun beschikbare minuten, drie een kleiner aandeel. De groep kreeg al weinig speeltijd en is klein. Dit is aanleiding om latere jaren te volgen. Een verplichte basisplaats of een vast slagingspercentage zou de oorspronkelijke keuzevrijheid aantasten.

## Afgesloten seizoenen

Startwaarde 23901, rekenkern `c94c9ab7`. Elke rij volgt de actieve huurspelers bij de 272 clubs op dag 27 tot hun laatste duel of latere geregistreerde vertrek in dat seizoen. De oorspronkelijke doelen en de vervolgdoelen overlappen. Tel ze dus niet bij elkaar op als afzonderlijke spelers.

| Reeks | Huur | Geen oorspronkelijk doel | Gemist van beoordeelbaar | Nul minuten ondanks kans | Vervolg gemist van beoordeelbaar |
| --- | ---: | ---: | ---: | ---: | ---: |
| Vrij S1 | 96 | 3 | 15 van 93 | 0 | 2 van 2 |
| Vrij S2 | 135 | 8 | 10 van 127 | 1 | 4 van 4 |
| Zonder partners S1 | 94 | 3 | 11 van 91 | 1 | 1 van 1 |

Bij alle 325 huurperiodes klopten de totale gespeelde en beschikbare minuten met de afzonderlijke wedstrijdregistraties. Bij alle zeven vervolgdoelen klopten ook de tussentotalen bij de toezegging met de som van eerdere speelbeurten. Alle huurspelers hadden minstens één echte kans. Zeven van de 25 gemiste oorspronkelijke doelen in de vrije reeks betroffen een speler die bij elke gelegenheid wel degelijk minuten maakte. Bij de overige achttien waren er samen 86 ongebruikte bankbeurten. Bij 78 daarvan waren minstens vijf spelers op het wedstrijdformulier sterker volgens hun actuele rating. Zo'n rangorde is een aanwijzing over concurrentie en zegt op zichzelf niets over de volledige keuze van de trainer.

## Huurders die later meer speeltijd toezegden

De twee kolommen met minuten vermelden steeds gespeeld / inzetbaar. De tweede meting begint op de stand die bij de toezegging is opgeslagen. De percentages in de laatste kolom zijn alleen voor de leesbaarheid afgerond.

| Reeks | Speler en club | Eerste doel | Bij gesprek | Nieuw doel | Ná gesprek | Aandeel ná gesprek |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Vrij S1 | Adrián Morales, Coventry City | 63% | 375,696875 / 1.260 | 65% | 25,365625 / 90 | 28,18% |
| Vrij S1 | Carlos Suárez, Auxerre | 81% | 251,375 / 450 | 81% | 813,66875 / 1.260 | 64,58% |
| Vrij S2 | César Gómez, Manchester City | 34% | 180,840625 / 1.268,459375 | 57% | 208,865625 / 720 | 29,01% |
| Vrij S2 | Garry Duarte, Kaiserslautern | 70% | 90 / 180 | 75% | 330,471875 / 1.170 | 28,25% |
| Vrij S2 | Moussa Ndao, Reims | 85% | 135 / 180 | 88% | 820,484375 / 1.260 | 65,12% |
| Vrij S2 | Iván Cruz, Anderlecht | 76% | 117,3 / 180 | 83% | 1.012,090625 / 1.350 | 74,97% |
| Zonder partners S1 | Orri Kristjánsson, Karlsruher SC | 62% | 45,434375 / 180 | 63% | 473,384375 / 990 | 47,82% |

Bij Suárez is dezelfde 81% een nieuwe afspraak doordat hij al 450 minuten inzetbaar was. De oorspronkelijke afspraak blijft van kracht. Een bevestiging van hetzelfde percentage vóór de eerste kans telt het hulpprogramma afzonderlijk. Bij Morales was er nog maar één volledige speelkans na het gesprek. Gómez kreeg een groter aandeel, maar de nieuwe toezegging van 57% lag ver boven de initiële 34%. Bij het beoordelen van de keuzes zijn het aantal resterende duels en de positie achter sterkere spelers belangrijk.

## Waarom Santa Clara € 235.000 betaalde voor nul minuten

In de vrije S2 huurde Santa Clara op dag 2 Jorge Navarro van Sevilla. Zijn rating was 67, de huursom € 235.000, de afgesproken speeltijd 70%. De latere huurlingen Raúl González en Josh Thompson kwamen op dag 17 en 21. Beiden hadden rating 74. Zij speelden op dag 27 het volledige competitieduel `f1371`. Onder de tien inzetbare spelers waren er zeven sterker dan Navarro. Hij bleef de hele wedstrijd op de bank. Op dag 28 haalde Sevilla hem terug. De afrekening toont zowel € 0 verrekening als € 0 opzegboete. De huursom is daarmee geen totaalberekening van alle loonlasten.

Na terugkeer kreeg Navarro bij Sevilla in veertien geregistreerde wedstrijdselecties ook geen speeltijd. Op dag 164 verkocht de club hem voor € 2.260.000 aan Nice. Het seizoensdossier bevestigt nul clubminuten in S2. Zijn plaatsing bij Frosinone in de vrije S1 was al voortijdig gestopt na 63,9875 van 360 minuten en een doel van 54%. Zonder partners was dit bovendien dezelfde speler die in S1 bij Frosinone nul van negentig minuten kreeg. Dat laatste is geen tweede onafhankelijke speler.

De vastgelegde gebeurtenissen wijzen op veranderde concurrentie en een voor de speeltijd ongunstige terughaalkeuze. De precieze afweging op de dag van het eerste bod of van de terugkeer is niet opgeslagen. Het verdient controle of een huurder bij latere versterkingen nog genoeg gewicht geeft aan reeds gemaakte afspraken en of een verhuurder bij één gemist duel het eigen speelperspectief realistisch afweegt.

## Herhalen en grenzen

Gebruik vanuit deze map de volgende opdrachten. Het hulpmiddel leest de bronbestanden en voert geen spelacties of simulaties uit.

```sh
python3 -B tools/vervolg339.py ../scratch/controle327/slot337 ../scratch/controle327/zonder337 ../scratch/controle327/slot339
python3 -B tools/vervolg339.py ../scratch/controle327/slot337@2-172 ../scratch/controle327/zonder337@2-27 ../scratch/controle327/slot339@1-69 --csv
```

De tweede opdracht reproduceert de 547 regels van `vervolg339.csv` met de tussenstanden. Voor de vrije proef `51f4e554` is op dag 69 van S1 één terugkeer gemeten en zijn 95 periodes nog open. Bij Suárez stond de teller na zijn hernieuwde toezegging op nul van negentig minuten. Daar volgt nog geen eindoordeel uit. S2 zonder partners op dag 27 heeft 126 open periodes. De eerste opdracht pakt telkens de nieuwste beschikbare jaren. Voor andere meetmappen kunnen dezelfde argumenten worden gebruikt.

* Het programma leest per jaargang vanaf dag 27 de speler, eigenaar, huurder en eerste huurdag. Het controleert de bronversie binnen elke reeks, de transacties en bij afgesloten seizoenen de opstellingen. Het gebruikt hiervoor de bestaande berekening van inzetbare minuten in `tools/huurbezetting333.py`, inclusief gedwongen uitval. Andere huurbewegingen dan de gemeten groep staan apart in de samenvatting. In de drie afgesloten seizoenen waren dat er nul bij huurders binnen de 272.
* `slot` betekent de stand bij het laatste duel, vóór de jaarovergang. Een eerder geregistreerde terugkeer of koop gebruikt de aparte afrekening. Als de huur verdwijnt zonder waargenomen afloop blijft het oordeel onbekend. Een lopend voorstel en een huur zonder inzetbare tijd zijn geen gemist doel. `eerst_gezien` is de eerste waarneming met de nieuwe afspraak en kan later vallen dan het gesprek.
* Bij een eerdere afrekening noemt het spel soms alleen het hele vervolgpercentage. Zonder tussentelling wordt zo'n percentage uitsluitend weergegeven. Van afgerond 85% is bijvoorbeeld niet vast te stellen of 85% werkelijk is gehaald. Als de tussentelling wél beschikbaar is, beslist de vergelijking van ongeronde minuten. In de afgesloten seizoenen waren alle zeven vervolgmetingen exact controleerbaar.
* Vijftien afzonderlijke grenscontroles omvatten een volle 85% tegenover net minder dan 85%, geen inzetbare tijd, geen doel, een ontbrekende afloop, een enkele afgeronde logwaarde en een bevestiging vóór de eerste kans. Geen van die kunstmatige controlegevallen telt mee in de seizoenscijfers.
