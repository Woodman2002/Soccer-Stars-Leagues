# Huur, speeltijd en vertrouwen

## Wie wilde als eerste naar Volendam?

**Mattéo Dubois wilde wel. Zijn werkgever Brest hield hem liever zelf.** Van de 2.453 in beginsel uitleenbare spelers uit de speelbare landen stonden 1.434 open voor de bestemming. Bij een concreet voorstel met terughaalrecht en zonder loonbijdrage of huurvergoeding van Volendam voldeden 107 ook aan de eigen sportieve afweging. Dat aantal bleef gelijk bij 0, 1, 83 en 100% toegezegde speeltijd. De proef omvat ook spelers die Volendam niet kende. De 107 voerden geen daadwerkelijke gesprekken.

Op de [ochtend van de laatste inschrijfdag](../huurstart/README.md) telde de club twee inzetbare spelers. Na één handtekening waren het er drie. Voor alle 2.453 kandidaten levert dat nul geraamde minuten op. De huidige werkgever ziet geen extra wedstrijden voor de ontwikkeling van zijn speler en bespaart bij 0% overgenomen loon niets. De laagste huursom is €1.000. Volendam heeft €0 in kas en €91.477 achterstallige beloning. Het toezicht laat op deze dag uitsluitend huur zonder nieuwe lasten toe.

| Speler | Zelf bereid | Huursom bij 0% loonbijdrage | Sportieve afweging |
|---|---|---:|---|
| Ferdinand Ramdin | Nee | €8.000 | Vrijwel nul minuten thuis en nul in Volendam. Hij verkiest zijn huidige omgeving. |
| Nuno Barbosa | Nee | €60.000 | De raming van Leiria is 61 minuten. |
| Mattéo Dubois | Ja | €19.000 | De overstap past bij hem. Brest ziet te weinig reden om hem gratis te laten gaan. |

Bij 0% beloofd uitzicht gaven negen werkgevers in de oude waardering een niet-negatief sportief oordeel over een kosteloos voorstel. Eén van die negen spelers was ook bereid. De afzonderlijke prijscontrole blokkeerde de huur. Na het verwijderen van het vaste voordeel voor een goede clubband wegen alle werkgevers zo'n voorstel negatief. Geen van de getoetste percentages verbetert bij deze stand de beoordeling door speler of verhuurder. Een vrijblijvende uitspraak over latere versterkingen geeft geen extra inschrijving, betaalruimte of wedstrijd. Een andere club kan met één handtekening wél op vijf komen. Dat verschil in perspectief blijft bestaan.

## Wat verandert in de huurbeoordeling?

- De [huurprijs](../../../../src/world/loans.js) verwerkt de waarde van de ontwikkelkans en een concrete loonbesparing één keer. In de [prijsproef](../../../../tests/huurbelofte49.test.mjs) met 50% overgenomen loon en gelijke spelers en plannen varieerde de vraagprijs van €77.000 tot €167.000 door alleen de eerdere relatie. Nu blijft die €122.000. Een hoger minutendoel maakt een te laag bod niet aanvaardbaar.
- Het beloofde percentage gaat over inzetbare officiële minuten. Bij één gemist duel door schorsing gevolgd door 90 van 90 verwachte minuten is 100% haalbaar. Een seizoen van twee volledige duels heeft wel meer sportieve waarde. Oefenduels leveren geen bewijs voor een belofte over officiële wedstrijden.
- De speler kent zijn eerdere ervaring met de trainer. De verhuurder weegt eerdere plaatsingen bij de huurclub. Betalingsachterstanden, toezicht en de betrouwbaarheid van de trainer kunnen de belofte minder overtuigend maken. Een positieve relatie kan twijfel over een toezegging verminderen. Zij geeft geen vaste punten voor de kandidaat.
- De normale spelersrol beïnvloedt de tevredenheid al. Alleen een extra toezegging boven die rol kan apart vertrouwen kosten bij de speler. Een gemeten achterstand kan kleiner worden door herstel van speeltijd en ontwikkeling. De trainer die tekende draagt dat persoonlijke gevolg. Bij oudere contracten zonder vastgelegde trainer wordt het niet achteraf ingevoerd. Voor de verhuurder telt bij overlappende toezeggingen het grootste onderbouwde gemis. Dezelfde afwezigheid telt één keer.

## Wanneer kan huur zonder speelbelofte wel werken?

In twee aanvullende proeven met wereld 23901 besprak de AI bij dezelfde kandidaat eerst alleen een te optimistische speelbelofte. De speler stond open voor het gesprek. De werkgever vond het doel ongeloofwaardig, terwijl transfer, loonverdeling en ontwikkeling zonder die toezegging wel acceptabel waren. De [zoekronde](../../../../src/world/deals/verhuur.js) kan nu in hetzelfde gesprek het voorstel zonder doel laten toetsen. De eerste bereidheid van de speler, de toestemming van beide clubs, de prijs en de overige controles blijven nodig.

| Speler en bestemming | Verwachting scout | Verwachting speler en werkgever | Thuis | Voorgesteld doel | Huursom bij 0% overgenomen loon |
|---|---:|---:|---:|---:|---:|
| Rey Vojvoda naar N.E.C. | 69,46% | 9,93% | 4,44% | 51% | €278.000 |
| Ahmet Aslan naar FC Groningen | 94,28% | 19,62% | 1,60% | 67% | €93.000 |

De [gerichte proef](../../../../tests/huurbelofte49.test.mjs) beperkt de zoeklijst tot één reeds bekende kandidaat per club. Beide huren slagen met dezelfde rechten en kasmutaties als bij de gebruiker. Houdt de huurder in de tegenproef maar vier spelers over, dan blijft juist de concrete toezegging overeind, respectievelijk 74% en 71%. Deze vereenvoudigde zoeklijsten voorspellen geen uitkomst op een volledige marktdag.

De [raming van de speeltijd](../../../../tests/roladvies.test.mjs) gebruikt per speler de hoogste aanspraak bij gelijkmatige verdeling over de resterende duels. Zes rollen van 69% en één rol van 58% vragen samen ongeveer 425 minuten per wedstrijd. Met een huurdoel van 95% voor die laatste speler wordt dat 458. Zijn aparte toezegging van 141 minuten in drie duels komt daar niet nog eens bij. Een overvraag is een waarschuwing voor de trainer.

## Herbeoordeling van tien historische seizoenen

Per seizoen zijn alle binnenlandse huren met een overeenkomst op de ochtend van dag 164 beoordeeld alsof de verhuurder op dat moment de balans opmaakt. Van 1.853 plaatsingen hadden 102 geen doel, 1.484 haalden het doel en 267 bleven eronder. De tabel toont het teken van de **nieuwe ervaring** van de verhuurder. Een ongunstige ervaring veroorzaakt op zichzelf geen gedwongen conflict, beëindiging of negatieve totaalrelatie.

| Uitkomst | Aantal | Negatief vóór | Negatief na |
|---|---:|---:|---:|
| Doel gehaald | 1.484 | 0 | 19 |
| Doel gemist | 267 | 151 | 145 |
| Daarvan tot en met 5 procentpunt te weinig | 45 | 1 | 2 |
| Daarvan minstens 30 procentpunt te weinig | 52 | 52 | 51 |

De twee grenzen dienen alleen voor het tellen. Het spel weegt het werkelijke tekort, de ontwikkeling en het alternatief bij de werkgever. Van 267 gemiste doelen leverden 122 toch een positieve ervaring op. Omgekeerd kan een laag doel worden gehaald terwijl de verhuurder thuis meer perspectief zag. Bij 233 vervolgplaatsingen in dezelfde richting steeg het totale vertrouwen 192 keer en daalde het 41 keer. In 140 gevallen lag er ten minste één heel seizoen tussen.

Deze toets hergebruikt de echte wedstrijdminuten en ontwikkeling uit proef 257. Alleen het onderlinge geheugen wordt opnieuw opgebouwd uit de gemeten plaatsingen. Korte en al afgebroken huren ontbreken op dag 164. De aantallen geven daarom geen schatting van alle mislukte huren of van de markteffecten van een nieuwe tienjarige carrière. De individuele reactie op een nieuwe huurbelofte is apart getest met nieuwe overeenkomsten, een trainerswissel, een eerdere huur, hervatting en terugkeer.

## Herhalen

De vergelijking tussen [voor](voor.jsonl) en [na](na.jsonl) vervangt in wereldworker `cf25d2c7` uitsluitend de bron van `world/loans.js`. De geïsoleerde worker is `52489ea7`. De eerste regel vermeldt de volledige hash, daarna volgen drie dossiers en de telling op dag 17. De bedragen daarin zijn duizenden euro's. Per regel in `rows` staan het percentage, de persoonlijke afweging en de afweging van de verhuurder vóór de afzonderlijke prijstoets. Daarna volgen de tien jaarregels en de telling van vervolgplaatsingen.

Gebruik vanuit de projectmap de [meetcode](../../../../tools/huurbelofte257.mjs) met de map van proef 257. Die bevat `before-5-17.v8.gz` en voor elk jaar `before-<jaar>-164.v8.gz`. De optionele vlag `--volendam` beperkt de toets tot de eerste ochtend. Een nieuwere volledige bundel kan door andere veranderingen afwijken.

```bash
SSL_SITE="$SITE" node tools/huurbelofte257.mjs "$REEKS257"
SSL_SITE="$SITE" node --test --test-concurrency=1 tests/huurbelofte49.test.mjs tests/roladvies.test.mjs
```
