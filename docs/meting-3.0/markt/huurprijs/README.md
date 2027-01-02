# Welke huuraanbieding past bij de club?

Een koopoptie is het recht om na de huur te kopen. De huurder kan het ook laten verlopen. Bij een keuze tussen twee pakketten voor dezelfde speler telden de huursom en het overgenomen loon al mee in de kosten van het lopende seizoen. De huursom verlaagde daarnaast de verwachte waarde van een latere aankoop en de geschatte kans om de speler te behouden. Hierdoor kon de huurder de duurste aanbieding kiezen, zelfs wanneer de koopoptie, de speelminuten en de andere mogelijkheden gelijk waren.

In `src/world/loans.js` gebruikt de club voor die latere keuze de afgesproken koopprijs. De directe betaling, het beschikbare geld, een gereserveerd ander bod, het loon, eventueel gemiste versterkingen en verplichtingen bij promotie blijven afzonderlijk meetellen. De bank schreef ook voorheen de huursom één keer af.

## Waar de keuze verandert

De proeven gebruiken oude selecties uit 2.46.1 en een herhaling van de gewone marktronde. Plymouth is de naam in die bewaarde loopbaan. Nieuwe loopbanen hebben daar Hull City.

| Club en speler | Geen huursom, volledig loon | Huursom plus loondeel | Gekozen totaal |
|---|---:|---:|---:|
| Plymouth en Nuno Mendes, eerdere huurervaring 0,40 | € 22.360 | € 2.000 + € 16.770 | € 18.770 |
| Patro Eisden en Vincent Kouamé | € 43.472 | € 6.000 + € 32.604 | € 38.604 |
| Patro Eisden met nog € 5.000 direct beschikbaar | € 43.472 | € 6.000 + € 32.604 | € 43.472 |

In de laatste rij is € 312.609 van de € 317.609 gereserveerd voor een ander bod. De koopprijs van € 348.000 is in beide proeven van Patro gelijk. Een reservering verplaatst geen geld. De toets controleert de mutatie bij de twee clubs en het verschil in de loonlijsten. Ook bij dezelfde tegenpartij kan de goedkopere oplossing onuitvoerbaar zijn.

Bij Mendes is de koopoptie bij de eerste vergelijking € 187.000 en bij ondertekening na andere marktbeslissingen € 207.000. De twee huurroutes hebben op hetzelfde beslismoment dezelfde koopprijs. De test vergelijkt de ondertekening met het daadwerkelijk gekozen laatste voorstel. Na huur zijn vijf spelers en drie wedstrijden beschikbaar. Zonder eerdere huurervaring kiest de club eerst voor een koopbod van € 208.000. Dat leidt op het onderzochte beslismoment tot geen overeenkomst. De club kan later opnieuw zoeken.

De [vier marktsituaties](keuze.csv) zijn gemeten met de eerdere waardering (285), de gewijzigde inschatting van aanleg (305) en met uitsluitend de gecorrigeerde afweging in 305 (proef). De kolom voor het overgenomen loon en de huursom bij 75% beschrijven de eerste vergelijking. De kolommen voor ondertekening en betaling komen uit de daadwerkelijke afhandeling.

## Waar een nieuw bedrag terecht is

- Bij Renato Pires wil de verhuurder bij € 39.000 zelf het hele loon betalen. Een alternatief van € 17.000 en € 22.347 aan loon is € 347 duurder voor Eupen. Een waargenomen terugval van 51 naar 49 over 120 minuten verandert de ontwikkelverwachting. De vraag wordt € 40.000 en het andere pakket wint. Een gewijzigde eerste inschatting is geen aanleiding om de oude prijs af te dwingen.
- Bij een vijfde speler voor Vitesse vraagt de werkgever nu € 1.000 bij een club zonder trainingsvoorziening en € 0 bij trainingsniveau één. Beide gevallen zijn getoetst. Het eerste krijgt geen vrijstelling van de licentieregels. In een afzonderlijke oudere seizoenstand sluit Vitesse een kosteloze huur van Levi Vos af met N.E.C. De kas blijft daar −€ 116.840.
- Bij MVV kan Tim Huisman nog twee duels spelen. Op dag 26 vraagt Volendam € 13.000 en een koopoptie van € 91.000. De openbare referentiewaarde is € 118.000 en de eigen toekomstverwachting van de club 50. Met één van de twee eerdere gegevens teruggezet wordt de optie € 94.000. Met beide wordt het weer € 96.000. Een eenmaal overeengekomen optie blijft het afgesproken bedrag houden, ook na opnieuw laden.

## Waarom een koop niet doorgaat

De algemene melding over het loon bij een geweigerde optie bleek te breed. De club toont nu het werkelijke bezwaar uit de bestaande toets van de toezegging. Bij [22 vergelijkingen](uitoefening.csv) veranderde geen enkele beslissing. Bij € 170.254 kas dreigt een tekort bij de jaarafrekening. Bij € 300.000 speelt de gewenste reserve voor seizoen twee. Bij € 350.000 kan de koop voor € 91.000 doorgaan. Een overeenkomst van € 96.000 strandt met dezelfde kas en kan bij € 400.000 wel worden uitgevoerd. Betaling en ontvangst moeten dan precies € 96.000 zijn.

## Controles

De herhaalbare controles staan in `tests/huurinitiatief46.test.mjs`, `huurweging44.test.mjs`, `loan-path42.test.mjs` en `huurzonderlast27.test.mjs`. De browserproef van Vos heeft een bestaande proefstand nodig. Gebruik `node tools/vosbestand27.mjs <map van reeks 121> <nieuw bestand>` en daarna `python3 tests/huurzonderlast27.py <bestand>`. De tabellen gaan over deze rekenvoorbeelden en geven geen voorspelling van het aantal toekomstige aanwervingen of faillissementen.

## Wat veranderde er bij de licentiecommissie?

Dezelfde aanpassing aan het gebruik van openbare spelersinformatie raakt ook de waarde van de spelersrechten bij een tekort. We hebben de oudere en nieuwe berekening per selectiespeler van Leeds United vergeleken. In elk van de twee proefselecties veranderde er voor één speler van 22 jaar iets. Met de eerdere berekening waren beide oorspronkelijke totalen exact terug te vinden.

| Selectie | Speler | Eerdere waarde | Nu | Eerdere totale rechten | Nu |
|---|---|---:|---:|---:|---:|
| Oudere beginstand | p1ysi3v6-7 | € 2.451.000 | € 2.488.000 | € 63.315.000 | € 63.352.000 |
| Huidige beginstand | plcuyz-8 | € 5.113.000 | € 5.035.000 | € 101.701.000 | € 101.623.000 |

De [proef met een tweede betalingstekort](../../../../tests/prioriteit-fin44.test.mjs) controleert zowel een afgewikkelde als een onbetaalde oude schuld. De gegevens over de eigendommen, termijnen en sanctie moeten dezelfde blijven. Als alle verborgen prognoses in een kopie op 99 worden gezet, blijft de actuele waardering in de beoordeling gelijk. Het [onderzoek naar vroegere huurders](../../duur257/oudcontact/README.md) scheidt de bestaande relatie met de speler van zijn scoutingsrapport en van een prijs die aan een andere club is aangeboden.

## Verschil tussen huren en kopen

Bij Coppens veranderde op het scherm meer dan de huurprijs. De uitlener had met vier spelers al één plaats te weinig. Als Coppens vertrekt, blijven er drie over. Met een tekort van € 1.000.000 staat de club ook open voor een gesprek over verkoop. Het eerste voorstel van € 100.000 strandt alsnog. In de vergelijking zonder kastekort is alleen huur bespreekbaar. De [herstelberekening](herstel.csv) laat per versie en situatie zien hoe de bestaande lege plek en de mogelijkheid van herstel vóór de inschrijving doorwerken. De oude schermtest ging er ten onrechte van uit dat de club in beide gevallen elk gesprek over koop zou weigeren.

De [nieuwe schermtest](../../../../tests/huurkaart46.py) volgt het voorstel tot en met de twee werkelijke kasmutaties, met en zonder kastekort. In de twee geteste uitvoeringen kwamen beide keren dezelfde drie transacties tot stand. De huursom voor Coppens was € 1.406.000 zonder tekort en € 502.000 bij het tekort. Het overgenomen loon bedroeg in beide gevallen € 17.400 per week. Nwosu ging voor € 10.000 en € 320 per week naar Huesca. Een eerdere proefstand met Levi Vos liet ook een geldige huur zonder huursom of loonlast bij een negatieve kas van € 116.840 zien.

Bij de bredere controle slaagden alle 156 toetsen uit 19 bestanden. Ze omvatten ook het weigeren van een huur, het vergelijken met andere kandidaten, verwachte minuten, de gevolgen voor de eigen reserves, huur in het buitenland, een optie of plicht tot koop, een vroeger einde op initiatief van elk van beide clubs en de afwikkeling bij faillissement. De afzonderlijke proef met buitenlandse huur controleert de weergave van de eerste indruk en de toegang tot een echt scoutingsrapport.

```sh
node --test --test-concurrency=1 tests/{huur*,buitenhuur,half-loan42,market,loan-path42,bankminuten44,hercontrole-spelers44}.test.mjs
python3 -B tests/huurkaart46.py
python3 -B tests/buitenhuur.py --archive dist/Soccer-Stars-Leagues-3.0-Pages.zip
```

## Een afgesproken koopprijs en een nieuwe aanvraag

Bij Jens de Groot in de oudere beginsituatie met startwaarde 123 stond een prijs van € 2.560.000 in de proef van het hersteladvies. Een nieuwe overeenkomst kwam na de wijziging van de spelerswaardering op € 2.536.000 uit. Dat is een andere vraag dan wat de club bij een bestaande afspraak moet betalen. Bij een eerdere prijsberekening had alleen het veranderen van de verborgen aanleg naar 99 de nieuwe prijs op € 3.065.000 gebracht. Nu blijft die € 2.536.000.

De [controle op het hersteladvies](../../../../tests/weekbedragen44.test.mjs) sluit voor beide koopprijzen een overeenkomst. Bij een half depot of een half voorschot staat bij de eerdere prijs € 1.280.000 vast. Er resteert € 640.000 op de koopdag en € 640.000 later. Bij de nieuwe prijs zijn die drie bedragen € 1.268.000, € 634.000 en € 634.000. Wie alles heeft vooruitbetaald, is op de koopdag niets meer verschuldigd. De verkoper ontvangt op die dag het depot, terwijl een eerder betaald voorschot al bij hem is.

Het advies van dag 162 kijkt vooruit tot de loonronde van dag 165. De koop is op dag 164 tweemaal verwerkt om te controleren dat het bedrag maar één keer van de rekening gaat. In alle zes de situaties is het tekort na de loonronde gelijk aan het eerder berekende tekort. De proef legt het eerdere bedrag uitdrukkelijk als contractprijs vast. Het is geen bewaarde carrière uit de vorige versie.

## Bij wie komt een koop na huur op de kalender?

In de [bankproef](../../../../tests/huurkalender49.test.mjs) lezen koper, verkoper en eerdere club ieder hun eigen betaalagenda. De proef vergelijkt die agenda met de echte afschrijvingen en bijschrijvingen bij de koop en de latere termijn. Ze loopt met vier verschillende afspraken over vooruitbetaling en depot. Ook de afhandeling bij een belemmering en bij een nog onvervulde promotievoorwaarde is afzonderlijk gecontroleerd. De vorige club krijgt pas een vordering te zien als zij er recht op heeft. Het openen van de agenda verandert de carrière nergens.

Bijvoorbeeld, van € 3.000.000 is € 300.000 al bij de verkoper. De eerdere club heeft bij overname recht op € 300.000, de koper betaalt € 750.000 later. De verkoper ontvangt op de koopdag € 1.950.000, inclusief het vrijgekomen depot van € 1.500.000. De koper hoeft die dag dus nog € 450.000 bij te betalen. Bij annulering moet de verkoper alleen het voorschot teruggeven. De rest van de terugbetaling aan de huurder komt uit het depot.

De [offline schermproef](../../../../tests/huurbrief49.py) volgt onder meer deze ontvangst op 16 december 2026 en het restant op 6 juli 2027. In een andere loopbaan ziet de huurder bij het behalen van een Europees ticket tweemaal € 898.000. De eerste regel zegt ‘Bij overname’ en de tweede vermeldt de latere datum. De voorwaarde staat één keer boven de twee bedragen. Beide loopbanen zijn geëxporteerd en opnieuw ingelezen. De afspraken, termijnen en kassen blijven gelijk.

De gezamenlijke controle van huur, termijnen, terugkeer, krediet, inschrijving, buitenlandse clubs, alternatieven en speelminuten in werkstand 323 slaagde 203 van 203 keer. Werkstand 324 leverde exact hetzelfde spelarchief op.

```bash
node --test --test-concurrency=1 tests/{huur*,buitenhuur,half-loan*,half-pay42,market,loan-*,bankminuten44,hercontrole-spelers44,international42,krediet-huur44,weekbedragen44}.test.mjs
python3 tests/huurbrief49.py
python3 tests/betaaldatum49.py
```
