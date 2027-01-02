# Twee keer omlaag, twee keer omhoog

**Kunnen dezelfde topspelers blijven?** Soms wel. In proef 257 behielden Willem II en Zaragoza de vijf sterkste eigen spelers op de eerste zomerpeiling na de tweede degradatie. Een jaar later hadden beide clubs er nog drie zelf in de selectie. De manier waarop ze de eerste rekening betaalden is minstens zo belangrijk als het aantal blijvers. Willem II maakte bezit te gelde. Zaragoza ontving geld uit de spelersmarkt. Beide clubs leden in het lage jaar verlies.

## Welke clubs en welke seizoenen

De [reeksen](reeksen.csv) bevatten alle gevallen waarin de sportieve eindstand, de definitieve indeling én de werkelijk gespeelde divisie twee keer achter elkaar precies één niveau dezelfde kant op gingen. Alle drie de jaren moesten toegelaten en gespeeld zijn, zonder faillissement in die jaren. Ook de wachtklasse telt als niveau vijf. We nemen de selectie na dag 27 van het eerste jaar als vertrekpunt, de daaropvolgende twee seizoenen als vervolg en waar mogelijk de volgende zomer als nacontrole. Een club kan in meerdere reeksen voorkomen.

| Vaste wereld met seed 23901 | Tweemaal omlaag | Clubs | Tweemaal omhoog | Clubs |
|---|---:|---:|---:|---:|
| 257 | 16 | 15 | 23 | 23 |
| 121 | 22 | 21 | 21 | 20 |

Dit zijn twee historische spelversies met elk tien seizoenen. Ze delen een uitgangssituatie. De aantallen zijn geen onafhankelijke steekproeven en zeggen niets over de kans op zo'n reeks in een nieuwe carrière. Administratieve terugzetting en het wegvallen van een club verdienen [afzonderlijk onderzoek](../tien/README.md).

## Waar de inkomsten wegvallen

Medianen in euro's over de zestien reeksen omlaag in 257, afgerond op de euro. De laatste kolom vergelijkt iedere club met zichzelf.

| Per seizoen | Vóór de eerste daling | Eén lager | Twee lager | Lager dan aan het begin |
|---|---:|---:|---:|---:|
| Televisie na afgestane rechten | 1.490.021 | 1.027.501 | 687.053 | 16 |
| Uitbetaalde sponsor | 329.200 | 167.893 | 83.494 | 16 |
| Seizoenkaarten en losse verkoop | 830.797 | 700.912 | 558.157 | 16 |
| Prijs voor de eindstand | 75.000 | 36.000 | 101.000 | 7 |
| Deze vier posten plus beker en Europa | 2.611.629 | 2.094.811 | 1.414.841 | 14 |
| In dat jaar verschuldigd spelersloon | 2.472.069 | 2.373.377 | 1.630.825 | 14 |

De som is per club gemaakt vóór de mediaan. Verkoop, steun, locatieopbrengsten, horeca en overgangsgeld vallen erbuiten. Elf van de zestien clubs hadden na twee dalingen al meer aan spelersloon nodig dan deze zes inkomstenbronnen samen opleverden. Tien leden boekhoudkundig verlies. In 121 daalden tv en sponsor in alle 22 reeksen, kaarten in 21, de zes posten samen in 22 en de loonlast in 15.

De [jaarrekening per club](boek.csv.gz) bevat 838 unieke clubjaren uit alle onderzochte trajecten, inclusief de Europese vergelijking hieronder. De controle koppelt de tv-afrekening aan de gespeelde divisie, bruto min het in het **vorige jaar** getekende percentage. In 69 gevallen was er zo'n inhouding. Alle overige afrekeningen hadden nul inhouding. De sponsorafspraak was steeds van het afgerekende seizoen. Er waren 594 vaste contracten, 241 publieksafspraken en drie seizoenen zonder getekend contract of sponsorontvangst. De afrekening sluit op de vaste som plus verdiende bonus of op de publieksformule `grondslag × (0,54 + 0,62 × bezettingsgraad)`. Seizoenkaartgeld plus losse kaartverkoop sluit op het entreegeld. De beker- en Europese posten sluiten op het geboekte prijzengeld, inclusief de uitsplitsing van Europa in deelname, resultaat en titel. De controle rekent de verdeling van de nationale tv-pot en alle afzonderlijke kaartjes niet opnieuw uit.

**Telstar, seizoen 4–6.** De club stond in seizoen 4 eenmalig 14% van de volgende rechten af. Van €408.723 bruto in seizoen 5 bleef na €57.221 inhouding €351.502 over. In seizoen 6 kwam de volle €238.754 van de lagere divisie binnen. De bekerrun bracht toen €870.000 op. Daarmee stegen de zes posten tot €1.356.622, boven de €948.598 van seizoen 4. In seizoen 5 werd van €760.435 loon €727.274 uitbetaald. Een jaar later betaalde de club €732.530, precies de nieuwe €699.369 plus de oude €33.161.

In alle 838 clubjaren sluit het openstaande spelersloon bij aanvang plus de nieuwe last aan op de betaling plus de eindachterstand. De clubs in de zestien reeksen van 257 hadden na het tweede lagere jaar geen openstaand spelersloon. In 121 eindigde Académico Viseu in seizoen 8 met €137.941 achterstand. Een slotstand van nul kan eerdere vertraging verbergen.

## Oude afspraken en nieuwe handtekeningen

De [kern](spelers.csv.gz) bestaat uit de beste vijf **eigen spelers op de loonlijst én in de selectie** na de eerste zomer. Inkomende en uitgaande huur tellen daarbuiten. Augsburg had in één degradatiereeks toen slechts vier eigen spelers naast zes huurlingen. Bij gelijke sterkte beslist het speler-ID. De kolommen `minimum` en `maximum` laten zien wat een andere keuze op de grens doet. Een terugkeerder kan op twee meetdagen aanwezig zijn en er tussendoor niet spelen.

- In 257 paste het oude jaarloon van de kern bij alle 15 complete vijftallen binnen de oorspronkelijke openingsraming voor de hele selectie. Twee niveaus lager paste het bij **12 van de 15** niet meer, volgens de openingsraming. Bij de nieuwe zomerpeiling kwam het aantal opnieuw op 12 uit. In 121 gingen bij opening 0 van 22 naar 18 van 22 boven de raming. Het gaat om 52 maal het oude weekloon. Dit is een vergelijking bij gelijk loon. De begrotingsraming is geen absoluut plafond en zegt weinig over de kas op een betaaldag.
- De [jaarovergangen](loon.csv.gz) toetsen alle eigen spelers die zowel aan het seizoenseinde als bij de volgende opening in de selectie stonden. De contractduur nam één jaar af. In 257 bleef het weekloon bij 119 van de 244 overgangen omlaag exact gelijk. Bij alle 125 contracten met een aanpassingsbeding ging er 12% af, afgerond op een hele euro. In 121 waren dat 253 en 114. Eén speler kan twee jaarovergangen meetellen.
- Van 79 oorspronkelijke kernspelers troffen we er 48 bij de tweede lagere opening en 42 op de zomerpeiling terug, met 42–43 afhankelijk van gelijke ratings. Bij 32 van de 42 lag het weekloon hooguit op het oorspronkelijke niveau. De volledige selectie kwam in 15 van de 16 gevallen op diezelfde meetdag boven de dan geraamde loonruimte uit. Bij drie clubs overschreden de resterende kernspelers samen die raming al.
- **Zeventien van de 42** tekenden dat seizoen nog bij. De [18 handtekeningen](verlengingen.csv.gz) vielen uiteen in elf verhogingen, drie gelijke lonen en vier verlagingen. Bij tien van de 42 zagen we vanaf de eerste zomerpeiling tot en met het lage jaar geen verlenging of gelichte optie bij die club. Van de 39 met nog een waarneembare zomer zaten er toen 23 zelf in de selectie. In 121 bleven aanvankelijk 62 van de 110 spelers over, met 61–62 afhankelijk van gelijke ratings. Twaalf van de 62 verlengden in het lage jaar.

Een onderhandelingsbeoordeling kan vaak terugkomen, ook als niemand tekent. De velden `gesprekken` en `instemming` tellen beoordelingen en positieve beoordelingen. Als echte verlenging telt alleen een loopbaangebeurtenis met een getekend contract op dezelfde dag bij dezelfde club en met hetzelfde weekloon. `bij0` begint ná de eerste zomerpeiling. `bij1` tot en met `bij3` zijn volledige vervolgseizoenen indien beschikbaar. Een leeg werkgeversveld bewijst op zichzelf geen ontslag.

### Drie verschillende manieren om personeel te behouden

**Willem II, seizoen 6–8.** Dezelfde vijf kostten op jaarbasis eerst €1.112.800 en na de twee dalingen €1.068.600. De hele selectie kostte in seizoen 8 werkelijk €1.726.080 aan loon. Er kwam €587.000 uit de verkoop van bezit, de gebouwen daalden in de boeken van €3.961.000 naar €1.224.000. De kas kromp van €405.936 naar €207.558 en het boekverlies was €2.935.378. Aurélien Coulibaly tekende op dag 160 voor drie jaar als reserve tegen €5.200 in plaats van €5.500 per week. Douglas Barbosa had elders voorgetekend. Voor Fermín Cortés liep het contract zonder akkoord af. Joey Hendriks verlengde pas in seizoen 9 opnieuw, van €3.150 naar €3.200.

**Zaragoza, seizoen 4–6.** De vijf vroegen na loonaanpassingen en onderhandelingen €719.368 op jaarbasis tegen een openingsraming van €728.651 voor alle spelers. De werkelijke loonlast in de wachtklasse bedroeg €1.437.020. Er stond €559.000 aan verkopen tegenover en het verlies was €182.085. Íñigo Pérez ging op dag 1 van €3.050 naar €3.450. Iker Alonso ging op dag 18 van €2.146 naar €3.050 en op dag 164 naar €2.800 voor drie jaar als sleutelspeler. Marwan Ragab tekende op dag 164 voor €4.150 na €3.212. Deze drie stonden de volgende zomer nog in de selectie. Thibaut Wouters had elders voorgetekend. Voor Kelechi Uche zien we tien beoordelingen zonder instemming en geen volgende zomerplaats bij Zaragoza.

**Bayer Leverkusen, seizoen 3–5.** De kas bij de start van het lage jaar was €17.570.065. Er kwam €25.640.000 aan verkopen bij en de club kocht voor €23.475.000 in. Tegen €4.992.978 uit de zes inkomstenbronnen stond €11.439.942 loon. Het verlies was €8.170.108. De club eindigde met €13.768.957 in kas. Harvey Holt verdiende bij aanvang van de reeks €36.500 per week, tekende in seizoen 4 op dag 21 voor €55.500 en in seizoen 5 op dag 164 voor drie jaar als sterspeler tegen €52.000 plus €191.000 tekengeld. Ruimte om nu te tekenen kan dus samengaan met forse verliezen.

## Wie speelt er in plaats van de vertrekkers?

De [aanwas](aanwas.csv.gz) vergelijkt twee opeenvolgende zomerpeilingen. De tussenliggende winter telt mee. Een terugkeerder telt als nieuw gezicht in de selectie. De koppeling aan de markt gebruikt speler, bestemming en datum, aangevuld met de eigenaar bij verhuur en de vastgelegde eerste profclub bij doorstroming. We koppelen geen willekeurige opvolger één op één aan een vertrekker.

| Na de twee stappen omlaag in 257, beide overgangen samen | Nieuwe gezichten | Mediaan weekloon voor rekening van de club | Basisplaatsen |
|---|---:|---:|---:|
| Transfervrij | 48 | €2.025 | 42 |
| Betaalde transfer | 35 | €2.550 | 28 |
| Huur | 29 | €5.100 | 70 |
| Terug bij werkgever | 17 | €4.879 | 35 |
| Eerste profcontract uit eigen opleiding | 2 | €2.063 | 0 |
| Eerste profcontract uit andere opleiding | 1 | €7.700 | 3 |

De [aftrappen](aftrap.csv.gz) zijn de eerste drie echt gespeelde competitie- of wachtduels met vijf starters per seizoen, in de wachtklasse soms maar twee. Oefenwedstrijden, bekers en snelle afdoeningen vallen erbuiten. Op dag 27 kan een wedstrijd samenvallen met de laatste marktdag. Bij de beide vervolgjaren van deze zestien reeksen waren er 94 duels, 470 basisplaatsen en 42.300 spelersminuten. De 132 nieuwkomers namen 178 basisplaatsen en samen 15.323 minuten in. Een transfervrije komst kost wel loon. De tabel laat eventuele tekengelden en andere kosten buiten beschouwing.

Na twee degradaties in 257 daalde de gemiddelde sterkte van de vijf beste spelers in 10 van de 16 reeksen, van de beste vijf eigen spelers in 9 van de 15 vergelijkbare reeksen en van de echte starters in 11 van de 16. De gemiddelde verandering was respectievelijk −1,59, −0,83 en −1,96 punten. De spelers buiten de beste vijf verloren gemiddeld **5,02** punten. Die bank verzwakte in 12 van de 16 reeksen. In 121 verzwakte de bank in 19 van de 22, gemiddeld −5,18. Deze bank is de rest van de zomerselectie en kan dus verschillen van de wisselspelers op een wedstrijddag.

**Karlsruher SC, seizoen 7–9.** Nacho Ortiz en David Serrano gingen in seizoen 8 voor €5.823.000 en €2.349.000 weg. Dafydd Lewis werd uitgeleend en pas het volgende jaar verkocht. De eigen vijf gingen van 71,6 via 66,2 naar 67,4. De eerste drie basisopstellingen gingen van 71,4 via **77,6** naar 67,2. In seizoen 8 speelden alle vijf starters van die wedstrijden op huurbasis. De uitslagen waren 1–4, 3–3 en 4–5. De [controle over het hele seizoen](../breedte/README.md) vond 6.750 minuten voor huurlingen. In seizoen 9 waren er bij de zomerpeiling geen meer. Sebastian Vogel uit een andere opleiding en Filip Ilić na een transfer van €382.000 startten alle drie de duels tegen respectievelijk €7.700 en €5.900 per week. De transfervrije Oliver Johnson kreeg €5.700 en startte één keer.

**Union SG, seizoen 6–8.** Geen van de vijf oorspronkelijke spelers zat na twee dalingen op de peildag in de eigen selectie. De beste vijf eigen spelers gingen toch van 77,8 naar 78,4. Benjamin Girard kwam voor €7.837.000 met €29.500 per week, Wout de Vries transfervrij met €19.300. Beiden speelden in seizoen 7 de eerste 270 minuten. In seizoen 8 leverde Europa €6.821.000 op. De zes posten samen kwamen uit op €8.965.245, ruim boven de €5.668.263 van seizoen 6. Het jaar eindigde ondanks die inkomsten met €2.829.172 verlies.

## Omgekeerd bij promotie en Europees succes

Na twee promoties stegen tv, sponsor en kaarten in alle 23 reeksen van 257. In 22 namen de zes posten samen toe en eveneens in 22 de loonlast. Nu pasten alle 22 complete oude vijftallen binnen de hogere openingsraming. Van de oorspronkelijke 114 spelers stonden er nog 87 in de eigen selectie en 36 van hen verlengden in het hogere jaar. In 164 van 400 doorlopende jaarovergangen ging het loon volgens beding 12% omhoog, bij de overige 236 bleef het gelijk. De eigen vijf verbeterden in 21 van 22 vergelijkbare reeksen, de bank in 20 van 23 en de eerste basisopstellingen in 20 van 23. De projectuitgaven stegen in 12 van 23. In 121 stegen tv en sponsor in alle 21 reeksen en kaarten in 19.

**Augsburg** ging van niveau vier in seizoen 4 naar niveau twee in seizoen 6. De zes inkomstenposten stegen van €2.263.783 naar €15.621.684, waaronder €7.239.000 uit Europa. Het betaalde trainersloon steeg van €87.000 naar €190.000. De eerste basisopstellingen gingen van 70,27 naar 69,53. Augsburg eindigde achtste en speelde het volgende seizoen weer een niveau lager.

De [Europese vergelijking](europa.csv) gebruikt elk jaar met Europees prijzengeld na een volledig jaar zonder zulke inkomsten. Het eerste Europese speeljaar kan geen terugkeer aantonen en het laatste jaar mist de vervolgmeting. In 257 zijn er 115 trajecten bij 81 clubs, waarvan zes met een Europese titelbetaling. Bij 41 kwam ook het jaar erna Europees geld binnen. In 121 zijn er 98 trajecten bij 71 clubs, waarvan zeven met een titelbetaling.

| Hoger in het jaar erna dan in het jaar ervoor | 257 uit 115 | 121 uit 98 |
|---|---:|---:|
| Spelersloon | 87 | 78 |
| Beste vijf inclusief huur | 77 | 71 |
| Bank | 71 | 61 |
| Niveau trainer | 57 | 38 |
| Betaald trainersloon | 79 | 74 |
| Uitgaven aan projecten | 72 | 62 |
| Boekwaarde gebouwen | 59 | 45 |
| Jaarresultaat | 49 | 44 |

Hetzelfde team kon tegelijk promoveren, degraderen, verkopen of een trainer vervangen. Een betere trainer kan ook door eigen ontwikkeling ontstaan. De vergelijking toont samenloop. Zij is geen schatting van het afzonderlijke effect van een euro prijzengeld.

**Boven de marktwaarde.** In de Europese jaren lag de transfersom bij 24 van de 138 aankopen in 257 en 26 van de 147 in 121 boven de marktwaarde uit de ondertekening op dezelfde dag. De tabel vermeldt per jaar de hoogste verhouding. FC Dordrecht betaalde op dag 11 van seizoen 3 €2.256.000 voor Nabil Bennani bij een waarde van €1.150.000. Die datum ligt te vroeg om alle latere Europese inkomsten als dekking te tellen. Go Ahead Eagles ontving in seizoen 8 €1.634.000 Europees geld. Van de tv-rechten ging nog €56.733 naar een eerdere afspraak. Op dag 164 kostte Sem Hoekstra €2.438.000 bij een waarde van €1.739.000. Het jaarverlies was €2.281.484. Een premie boven marktwaarde bewijst op zichzelf geen miskoop en verklaart niet het gehele verlies.

**Een haalbare investering overslaan.** Na €4.850.000 uit Europa in seizoen 7 koos Aston Villa op dag 20 van seizoen 8 voor vernieuwing van de commerciële voorzieningen voor €1.388.000. Bayern München had €8.512.000 uit Europa ontvangen. Het liet toen beide financieel haalbare voorstellen liggen. Voor de tribune van €3.692.000 raamde het bestuur jaarlijks €256.617 aan opbrengsten tegenover €325.748 aan kosten inclusief de investering en tijdelijke hinder, gespreid over de verwachte looptijd. De keuze gold voor die bespreking. Een werkelijk gemist positief rendement is niet waarneembaar.

Het [besluit per club](overleg.json.gz) komt uit een korte herhaling met dezelfde historische worker op een losse kopie vanaf seizoen 8 dag 19. Alleen de bestaande beoordelingslijst van het bestuur is meegelezen. Van 272 clubs rekenden er 41 minstens één voorstel door. Bij 33 volgde tijdens de bespreking een projectuitgave. Een controle op de ochtend van dag 22 vergelijkt met de opgeslagen voortgang de transfers, wedstrijdnummers, deelnemers, data en uitslagen, alle clubsaldi en kasstromen, spelers-ID's, looptijden, lonen, huur en lopende bouw. De SHA-256 van die deelverzameling is aan beide kanten `301bca95a13427e750c9eb384bc275c2df3139530f392a944e1e615e3aac4692`. Andere onderdelen van de wereld vallen buiten deze vergelijking.

## Herhalen

Gebruik vanuit de projectmap de oorspronkelijke bestanden van [257](../README.md) en [121](../../duur121/README.md), Python 3, Node en zstd. De programma's lezen alleen uit de bewaarde carrières. Voor het bestuursoverleg is ook de oorspronkelijke worker van 257 nodig. De numerieke bedragen in de CSV-bestanden zijn euro's, die in de bewaarde beoordelingslijst duizenden euro's. De jaarrekening gebruikt de sleutel `proef,id,jaar`. Gebruik bij de overige tabellen ook `soort,begin` voor de richting en het eerste jaar van de reeks.

```bash
a=../scratch/controle257/dist/sim-23901-20
b=../scratch/controle121/dist/sim-23901-20
d=docs/meting-3.0/duur257/degradatie
python3 -B tools/degradatie257.py "$a" "$b" "$d"
node tools/degradatie257.mjs "$a" overleg ../scratch/controle257/dist/site | cmp - <(gzip -dc "$d/overleg.json.gz")
```

De programma's controleren bouwkenmerken en boekingen. De archieven bevatten geen volledige persoonlijke motivering voor elke gemiste transfer en geen alternatief verloop met andere contracten of bouwbesluiten. De waarnemingen laten zien wanneer loon blijft doorlopen, onder welke voorwaarden er opnieuw is getekend en wie daadwerkelijk speelt. Ze bepalen geen gewenste sterkte per divisie en geen norm voor hoe vaak verlengen zou moeten lukken.

