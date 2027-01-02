# H-M11 · Van prijsindicatie tot kas en dekking

De bedragen hieronder horen bij de oorspronkelijke proef. Zie de [herhaling na de aangepaste groeiprognose](../scouting/aanleg49.md) voor nieuwe waarderingen en de controle op verkooprechten.

De waarde op het spelersdossier, het oordeel van een koper en wat een verkoper werkelijk overhoudt kunnen sterk verschillen. In bouw 237 leverden de eerste drie marktdagen twee aankopen tussen gewone competitieclubs op. **Samen ontvingen de verkopers € 71.000.** De marktwaarde vóór de verkopen bedroeg € 110.000 en de twee kopers schatten de spelers samen op € 168.000.

## Vrije clubkeuze bij een nieuw spel

De [waarneming](prijsdekking49.json) gebruikt de actuele opening met startwaarde 23901, zonder menselijke werkgever. De waarde is die van de speler vóór het tekenen. De schatting komt uit het dossier van de koper tijdens diens prijsafweging. De berekende openingsprijs kan veranderen voordat de club een definitief voorstel doet. De bedragen zijn in euro’s.

| Dag en speler | Van → naar | Marktwaarde | Schatting koper | Vraagprijs | Berekende opening | Definitief bod | Nu ontvangen |
|---|---|---:|---:|---:|---:|---:|---:|
| 0 · Pedro Fernandes | Belenenses → Portimonense | 84.000 | 146.000 | 58.000 | 38.000 | 58.000 | 58.000 |
| 1 · Wout van der Linden | MVV Maastricht → Amarante | 26.000 | 22.000 | 14.000 | 13.000 | 13.000 | 13.000 |

Portimonense betaalde ook € 1.000 tekengeld. Amarante betaalde € 13.000 en beloofde € 1.000 extra aan MVV bij promotie. Die voorwaarde telt nog niet als opbrengst. Geen van beide verkopers had een winstaandeel aan een eerdere club af te dragen. Bij beide aankopen zijn de directe wijzigingen van de kas van koper en verkoper gecontroleerd en de registratie, de transfersom, het winstaandeel en de openstaande termijnen naast elkaar gelegd.

De 26.711 individuele prijsberekeningen betreffen 18.652 verschillende combinaties van speler, werkgever en potentiële koper. Eén combinatie kan meerdere keren worden bekeken. Voor de twee overdrachten is de laatste berekening voor diezelfde combinatie vóór het voorstel op dezelfde dag gebruikt. Een nieuwe berekening met dezelfde beginwereld zonder waarnemer leverde bij de start van dag 3 exact dezelfde volledige wereld op. Deze korte proef is geen raming van de gemiddelde verkoopkorting. Vrije spelers, huur en transacties met de afzonderlijke buitenlandse markt vallen buiten deze vergelijking.

## Wat kan er als zekerheid dienen?

Bij de opening zijn alle 272 clubs afzonderlijk nagerekend op een aparte kopie. Van 2.399 spelers hebben 851 een contract dat aan het einde van het seizoen afloopt. Zonder verlenging leveren zij dan geen verkoopbaar recht meer op. In deze stand zijn er geen andere uitgesloten spelers. Voor elk van de 1.548 resterende rechten is de marktwaarde begrensd door een eventuele vertrekclausule en een eventueel lagere openbare vraagprijs, na aftrek van het winstaandeel voor een eerdere werkgever. In deze openingsstand beperken die voorwaarden de som nog niet. De uitkomst van € 9.066.798.000 sluit per club aan op de raming voor de jaarzitting. Alle kassen blijven gelijk. Voor daadwerkelijk bezwaarde rechten zijn de volgende afzonderlijke proeven nodig.

De [gerichte controle](../../../tests/prijsdekking49.test.mjs) gebruikt de bewaarde openingsselectie van Roda JC Kerkrade en dezelfde oude achterstand als de [negen proeven met slotbiedingen](../../../tests/herstel-biedingen44.test.mjs). De omstandigheden zijn voor de toets ingesteld. De spelregels komen uit bouw 237.

* Mees Veenstra is € 189.000 waard. De koper schat hem op € 161.000. Een eerdere werkgever heeft recht op 10% van de winst boven € 95.000. Op zichzelf vertegenwoordigt het recht daarmee € 179.600. Een gepubliceerde vraagprijs van € 0 brengt de mogelijke opbrengst op € 0. Bij huur of een aflopend contract telt het recht bij die jaarzitting helemaal niet mee, ook al heeft de speler nog een positieve marktwaarde.
* In de gehele selectie geeft de gewone raming € 1.562.600 aan spelersrechten. In deze zaak bestaat de achterstand al sinds het vorige seizoen, na een eerdere degradatiesanctie en zonder positief terugkerend saldo. Bij de herhaalde, onverminderde achterstand telt alleen nieuwe aantoonbare verkoopdekking. Van een **uitvoerbaar bod van € 100.000** gaat € 50.000 naar de volgende opening. Over de hele prijs is nu al € 500 winstaandeel verschuldigd bij verkoop. Het resterende directe deel bedraagt € 49.500.
* Vóór de verkoop is er geen ontvangst. Samen met € 940.000 aan bezittingen geeft dat € 989.500 aan dekking. Bij een even groot tekort volgt de degradatiesanctie. Bij een tekort van € 989.501 resteert ook na herbeoordeling onvoldoende dekking en volgt faillissement. In beide gevallen is er geen overdracht of betaling van de koper.
* Bij aanvaarding van precies dit bod komt nu € 49.500 binnen, de eerdere werkgever ontvangt € 500 en de koper betaalt € 50.000 plus tekengeld. De resterende € 50.000 staat op de rekening voor dag 1 van het volgende seizoen. Het kastekort daalt tot € 940.000. Er blijft geen tweede dekking uit een bod op de al vertrokken speler over.

De bestaande proeven controleren ook afgewezen, ongedekte, verlopen en overlappende aanbiedingen, termijnbetalingen, de netto-opbrengst bij een eerder vastgelegde overdracht en het verschil tussen prognose en jaarzitting bij pensionering. Een eerder gemeten voorbeeld van de laatste situatie is [Heist](slotrechten/README.md), waar € 45.000 aan rechten verviel en de uitspraak veranderde. Die eerdere loopbaan is voor deze korte controle niet opnieuw gesimuleerd.

## Herhalen

Gebruik de gebouwde versie van het spel. De bijgevoegde uitkomst bevat de controlegetallen van de gebruikte spelcode en van de eindwereld. Een volgende versie kan andere transfers opleveren.

```sh
node tools/prijsdekking49.mjs --controle > "$WERK/prijsdekking49.json"
cmp "$WERK/prijsdekking49.json" docs/meting-3.0/markt/prijsdekking49.json
node --test --test-concurrency=1 tests/{prijsdekking49,herstel-biedingen44}.test.mjs
node --test --test-concurrency=1 --test-name-pattern='aantoonbaar lagere vraagprijs|Vastgelegde overdracht|overdraagbare rechten|Dezelfde euro|prognose verraadt|Biedruimte ·|Termijnbetaling telt' tests/{herstel44,restart43,slotrechten49,biedruimte42,rente-markt44}.test.mjs
```

## Tweede controle

De waarneming is opnieuw uitgevoerd na de wijziging van de trainingsplanner. In de tweede uitvoering met spelmotor `e5d3c7c781f3682f82017be513d240ca8f975d28431a422c6cdeafb1c9ec89db` zijn alle waarnemingen, bedragen en uitsluitingen gelijk gebleven. Beide proeven gebruiken dezelfde startwaarde. Ze toetsen de berekening en de boekingen in deze gevallen. Voor een tweede onafhankelijke spelwereld is een andere startwaarde nodig.
