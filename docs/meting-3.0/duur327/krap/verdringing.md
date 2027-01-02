# Welke speeltijd blijft er over na een nieuwe huur?

Bij Newcastle United leverde de komst van Pablo Ramos naar schatting 431 minuten extra tekort op voor Endri Zhegrova. Over de hele ploeg pasten alle afspraken gemiddeld nog binnen 450 minuten per wedstrijd. De club kon de nieuwe huur verdedigen en toch een eerdere afspraak verder in gevaar brengen. Dat onderscheid verdient een waarschuwing voor de beslisser.

Deze controle volgt de **tweede zomer van één loopbaan** met startwaarde 717, normale partnertips en rekenkern `f5e7e4cf`. Een latere herbeoordeling van enkele beslissingen gebruikt `d4e6bda7`. De uitkomsten op het veld komen uit de oorspronkelijke loopbaan. Hoe vaak dit zich in andere loopbanen of bij latere spelversies voordoet, blijft open.

## De 29 vergelijkingen

Op de ochtend van dag 27 waren 193 verhuringen geregistreerd. Daarvan vielen 123 tussen twee clubs uit de speelbare competities, ook over de landsgrenzen heen. Bij 48 vertrok de speler naar een externe werkgever, bij zeven kwam hij daarvandaan en bij vijftien waren beide werkgevers extern. Alleen de 123 dossiers hebben hier de volledige afweging van een nieuwe huur tussen twee speelbare clubs.

Bij 91 van die 123 had de huurclub nog geen huurling in de selectie. Bij 29 was er één, bij drie waren er twee. Dat geeft **35 combinaties** van een nieuw en een eerder gehuurd persoon. Bij zes gold geen positief percentage voor de eerdere speler. De [29 overblijvende combinaties](verdringing.csv) omvatten 27 nieuwe verhuringen, 26 eerdere huurlingen en 24 clubs. Dezelfde eerdere speler kan meerdere keren terugkomen.

Voor iedere eerdere huurling berekenen we met [de speeltijdprognose](../../../../src/world/recruitment.js) de nog mogelijke officiële minuten, eerst zonder en daarna met de aanwinst volgens het toenmalige scoutrapport. Zijn eigen einddatum bepaalt de periode. Ook wedstrijden na het vertrek van een kort gehuurde concurrent tellen dus mee. Voor de afspraak tellen eerder verdiende en eerder beschikbare minuten mee. Bij Niklas Meyer en Antonio Fabbri was dat al 90 uit 90. We meten het **extra tekort** als het positieve verschil tussen de laagste van de eerdere raming en het nog benodigde aantal minuten, en de nieuwe raming. Een daling boven de grens telt niet mee. Een eerder tekort rekenen we de nieuwkomer niet aan.

| Dag en club | Komst | Eerdere huurling en doel | Raming vóór → met komst | Extra tekort | Team per duel | Werkelijk bij huurclub |
|---|---|---|---:|---:|---:|---:|
| 4 Villarreal | Fraser Anderson | Jarell Williams 69% | 1.199 → 824 uit 1.530 | 232 | 513,45 | 1.681 uit 1.800 |
| 8 Newcastle United | Pablo Ramos | Endri Zhegrova 63% | 854 → 423 uit 1.530 | 431 | 439,65 | 0 uit 180 |
| 17 Strasbourg | Pedro Antunes | Fraser Wallace 72% | 1.269 → 965 uit 1.530 | 137 | 424,35 | 1.158 uit 1.800 |
| 25 Newcastle United | Niklas Klein | Endri Zhegrova 63% | 502 → 236 uit 1.620 | 267 | 492,75 | 0 uit 180 |

De twee al krappe ramingen betreffen allebei Zhegrova. Williams en Wallace gingen van boven naar onder hun doel. Bij Ramos en Antunes ontstond geen algemene waarschuwing voor overboeking, ook niet in afzonderlijke perioden. Herberekening met de werkelijk aanwezige vaardigheden van de nieuwkomer gaf bij dezelfde vier combinaties een tekort. Dat is een controle achteraf. Bij Antunes zou Wallace bijvoorbeeld 1.084 in plaats van 965 minuten overhouden. De club mocht bij de beslissing alleen het rapport gebruiken.

Een raming gaat over het toen bekende programma. De laatste kolom bevat de hele werkelijke huur, inclusief later geplande duels, wissels, uitval of een vroeg einde. Williams haalde zijn afspraak ruimschoots. Bij 114 van de 123 verhuringen waren er zowel een positief percentage als inzetbare minuten. Acht bleven onder hun doel. Bij twee van die acht, Wallace en Zhegrova, was deze verslechtering vooraf aanwijsbaar. Voor de overige zes is langs deze route geen verslechtering aangetoond. Een latere koop, een wisselend elftal of de oorspronkelijke inschatting kan ook invloed hebben. Er is geen parallel seizoen zonder de aanwinsten gespeeld.

## Waarom Newcastle doorging

* Op dag 7 schatte Newcastle Zhegrova op 85. De staf zag 1.217 van 1.530 minuten en zeventien basisplaatsen bij een vaste volgorde. Bij het werkelijke niveau van 84 waren dat 854 minuten en nul vaste basisplaatsen. Een kleine afwijking rond nummer vijf had hier veel invloed. Newcastle betaalde € 1.954.000 en sprak 63% af. Een nieuw voorstel op dezelfde toestand met `d4e6bda7` kwam op 61%. Ook dan overschrijdt het doel de raming van 56% bij het werkelijke niveau.
* Op dag 8 kwam [Ramos van Barcelona](barcelona.md) voor € 1.303.000. Het toen bekende rapport van 90 betekende 423 resterende minuten voor Zhegrova. Bij het werkelijke niveau van 89 kwamen er 426 uit. In de oorspronkelijke bediening stond Stian Kristoffersen als grootste verdrongen eigen speler. De verdeling bij gelijke fitheid liet daarnaast voor Zhegrova een daling van 43 naar 18 minuten per duel zien. Dat is een afzonderlijke opstellingsvergelijking. De concrete huurafspraak van 63% ontbrak daarbij.
* Op dag 25 volgde Niklas Klein voor € 6.459.000. De kalender telde inmiddels een extra duel. Zonder Klein resteerden 502 minuten voor Zhegrova. Met hem waren dat er 236. Ramos hield naar schatting 1.532 van 1.620 minuten over, ruim boven zijn 78%. Op dag 35 keerde Zhegrova terug met nul uit 180. Ramos speelde uiteindelijk 1.595 van 1.620 en Klein alle 1.620. De twee dalingen bij Zhegrova zijn metingen op verschillende datums en mogen niet bij elkaar worden opgeteld.

### Wat in de afweging zat

De [huurbeoordeling](../../../../src/world/loans.js) schat in `missedMinutes42` eerst de gemiste ontwikkeling en het niet halen van een rol voor eigen spelers. De [kalenderberekening](../../../../src/world/recruitment.js) verwerkt daarnaast de aanspraken van eerdere huurlingen en concrete minutenbeloften. Per persoon telt op samenvallende speeldata het hoogste toepasselijke doel. `tenant42` weegt die verwachte schade samen met onder meer de directe sportieve waarde, financiën en alternatieven. De score drukt waardering uit, geen euro’s of kans op instemming.

Voor Ramos bedroeg de interesse 9,254. Van de aftrek voor de bestaande groep van 0,737 kwam 0,444 door ontwikkeling, 0,042 door eigen rollen en 0,250 door de samenlopende aanspraken. Inclusief de overige lasten bleef 8,109 over. De drie afgeronde deelbedragen tellen door afronding niet exact op. In een aparte kopie van dezelfde onderhandeling met `d4e6bda7` bleef het resultaat 8,109. Alleen het doel van de oudere huurling op nul zetten, met behoud van zijn rol, bracht dat op 8,205. Dat verschil van 0,096 is kleiner dan de totale aftrek voor samenlopende aanspraken.

Bij Klein bleef de score 5,440 als de eerdere huurpercentages op nul gingen. Zhegrova zat al onder de 45% van zijn rol. Ook zonder de expliciete huurafspraak telde verdere verslechtering dus mee. Ramos zat boven beide grenzen. In de twee gevallen bleef de sportieve voorkeur sterk. Dat toont dat een aantrekkelijkere speler voorrang kon krijgen ondanks een berekend nadeel. Het levert geen algemene grens op waarbij de club moet weigeren.

Bij alle 123 geslaagde verhuringen woog de gemiste ontwikkeling mee, bij 122 ook een eigen rol en bij twaalf de samenlopende aanspraken, telkens met een aftrek boven 0,0001. Van 2.324 eindige beoordelingen van prijsvarianten lagen er 23 op of onder nul die zonder de **hele** aftrek voor de bestaande groep positief waren geweest. Bij de eerste bekeken variant per beoordelingsobject waren dat zes van 473. Eén gesprek kan meerdere beoordelingen en prijzen omvatten. Hiermee valt geen aantal afgewezen spelers of vermeden huren te bepalen.

## Eigen jonge spelers

Van de 1.163 vergelijkingen met alle zittende spelers betrof het 286 keer een eigen speler jonger dan 23 met meer dan één contractjaar en resterende inzetbaarheid. Dat waren 224 verschillende personen. [Bij zes](eigen-jeugd.csv) daalde de raming ten minste 450 minuten, een beschrijvende selectie van de grootste verschuivingen. Deze grens heeft geen functie in het spel.

* Bij Paris FC zakte Hugo Cools van 1.141 naar 536 en speelde 108 minuten. Bij Greuther Fürth zakte Tobias Maier van 1.350 naar 825 en speelde toch 1.373. Luiz Nunes van Darmstadt eindigde op 630 na een raming van 1.007 naar 486. Hun seizoentotaal kan meer wedstrijden omvatten dan de eerdere raming.
* Lecce verkocht Giacomo Marino op dag 11. Inter verhuurde Matteo Colombo op dag 17 en Watford verhuurde Sam Dawson op dag 20. Voor hen blijft het veld met de werkelijke minuten bij gelijkblijvende club leeg. De volgorde bewijst geen oorzakelijk verband.

De raming en het veld kunnen dus sterk uiteenlopen. Eén zomer en drie verschillende eerder gehuurde spelers met een extra tekort geven onvoldoende grond om een structureel te grote verdringing, een vaste bovengrens voor huur of een algemene afwijzingsregel te onderbouwen.

## Eigen keuze en toegang

De [kantoorproef](huurkantoor.json.gz) gebruikte vier echte beslismomenten van Barcelona op afzonderlijke kopieën met dezelfde voorwaarden. Voor Castro, Ramos, Delgado en Blanco zijn de trainer van de huurclub, de trainer van de verhuurder en de eigenaar van de huurclub doorlopen. Alle twaalf handelingen slaagden met dezelfde verrekening en doelen. De rol werd voor deze proef toegekend op het beslismoment. Het betreft een controle van de afhandeling, geen meting van de kans dat de gebruiker dezelfde aanbiedingen zou krijgen.

De computer als huurder past zijn eigen sportieve beoordeling toe, ook bij een menselijke verhuurder via `priced28`. Een menselijke huurder beslist zelf of hij te veel risico neemt. `borrow` vereist nog steeds toestemming van de speler en verhuurder en een geslaagde `loanPermit11`. De waarschuwing verandert deze beslissingen, de opstelling en de bestaande afspraken niet.

De aanvullende berekening gebeurt op aanvraag bij een geopend voorstel van het bevoegde kantoor. De [spelproeven](../../../../tests/huurdruk49.test.mjs) dekken beide kantoren, vervallen bevoegdheid, tegenbod, korte huur, eigen jeugd, transfervrije komst, eerdere speeltijd en meerdere beloften. Bij de bewaarde situatie op dag 8 zien trainer en eigenaar van Newcastle voor Zhegrova het doel 63% en de daling 56% → 28%. Het kantoor van Barcelona krijgt die informatie niet. De [mobiele proef](../../../../tests/huurdruk49.py) opent daarnaast in een nieuwe carrière een koop en korte huur van Gallego. Voor de eerder gehuurde Traoré met doel 80% verschijnen dan 77% → 50% respectievelijk 77% → 63%. De gebruiker kan blijven onderhandelen.

## Herhalen

De [kleine meetgegevens](verdringing.json.gz) bevatten de 123 beslissingen met ramingen en uitkomsten, zonder volledige spelstanden. De [telling](../../../../tools/verdringing327.py) controleert die gegevens en de kantoorproef en schrijft de twee CSV’s opnieuw.

```sh
python3 -B tools/verdringing327.py
node --test tests/huurdruk49.test.mjs
python3 -B tests/huurdruk49.py
```

De [historische herhaling](../../../../tools/verdringing327.mjs) heeft de lokale archieven nodig. De map hieronder bevat `kracht/dist/site` met `f5e7e4cf`, `sterk/dist/site` met `d4e6bda7`, de duurreeks `duur717-met` en [de tussenstanden van Barcelona](barcelona.md) onder `bewaking/barcelona717`. Gebruik Node 24.22.3. De modus `advies` toetst de nieuwe bediening via `SSL_SITE` of de actieve bouw. De andere twee lezen de historische versies.

```sh
basis=../scratch/controle327
uit=$(mktemp -d)
node tools/verdringing327.mjs proef "$basis" | gzip -n -9 > "$uit/verdringing.json.gz"
node tools/verdringing327.mjs kantoren "$basis" | gzip -n -9 > "$uit/huurkantoor.json.gz"
python3 -B tools/verdringing327.py --map "$uit" --duur "$basis/duur717-met"
node tools/verdringing327.mjs advies "$basis"
```

De herhaling begint op dag nul van seizoen 2, zonder bestuurde club en met de echte speelmotor, twintig minuten per helft. Na dag 16, 18 en 26 zijn de standen vergeleken met het archief, net als bij de start. Op de vier meetpunten kwamen kas, spelersvolgorde en inzetbare aantallen overeen voor alle 272 clubs. Dat gold ook voor de huurmutaties, de omvang van de opgeslagen wereld en de controlewaarde van de uitslagen. De gespeelde seizoensminuten zijn apart gekoppeld aan speler én werkgever.
