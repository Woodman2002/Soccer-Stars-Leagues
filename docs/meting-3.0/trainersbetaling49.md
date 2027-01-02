# Tekengeld bij een trainerswissel na het seizoen

## Wanneer ontstaat de kostenpost?

Een club die tijdens de jaarafrekening zelfstandig een opvolger koos, liet het geld direct uit de kas verdwijnen. Voor de trainer verscheen de ontvangst nog vóór de eerste werkdag. Bij een eigen verlenging startte de betaling wel op de eerste dag, maar ontbrak ze in het beschikbare bedrag voor de volgende uitgaven.

Vanaf de handtekening verlaagt het overeengekomen tekengeld nu de vrije ruimte. De begroting gebruikt ook het overeengekomen toekomstige loon. Het huidige jaar houdt zijn eigen salaris, de bank houdt rekening met de reeds getekende kosten en het kasoverzicht toont het tekengeld één keer op de ingangsdag. Bij directe indiensttreding is dat vandaag. Een eerder betaalde aanstelling uit een bestaande loopbaan krijgt geen nieuwe rekening op grond van een oude vermelding in het trainersarchief.

Bij tekort krijgen oudere, opeisbare trainerstegoeden voorrang. Een open restbedrag blijft gekoppeld aan de juiste persoon. De kolom ‘Nieuwe trainer’ in het kasboek behoudt de werkelijk betaalde bedragen. Op de eigenaarskaart en in een eigen onderhandeling komt de directe kascontrole uit dezelfde berekening als bij ondertekening.

## Zes overgangen uit proef 121

Per seizoen is van de vertrouwde lokale opslag vóór de afsluiting op dag 172 één jaarwisseling uitgevoerd. De oorspronkelijke spelmotor produceert bij alle zes de herhalingen integraal dezelfde spelwereld als het archief, inclusief de toevalsstand. De twee vergelijkingsversies verschillen onderling uitsluitend in de behandeling van aanstellingen en hun raming. De waarneming bewaart de eindkas, persoon, toegezegde vergoeding, geboekte uitgave, ontvangst, open schuld en licentie. De [113 afzonderlijke regels met bouw- en opnamekenmerken](trainersbetaling49.csv) gebruiken hele euro's. De jaarregels tellen uitsluitend aanstellingen met afgesproken tekengeld.

| Na seizoen | Aanstellingen | Toegezegd | Bij aanvang betaald | Op dag 0 verschuldigd gebleven |
|---|---:|---:|---:|---:|
| 1 | 19 | € 146.000 | € 145.000 | € 1.000 |
| 2 | 17 | € 131.000 | € 131.000 | € 0 |
| 3 | 21 | € 152.000 | € 152.000 | € 0 |
| 4 | 24 | € 122.000 | € 122.000 | € 0 |
| 5 | 21 | € 105.000 | € 101.000 | € 4.000 |
| 6 | 11 | € 81.000 | € 80.000 | € 1.000 |
| **Totaal** | **113** | **€ 737.000** | **€ 731.000** | **€ 6.000** |

Bij alle 113 bleef de clausule voor dezelfde trainer gelijk. Iedere sluitingskas steeg exact met het afgesproken tekengeld. Bij 109 aanstellingen kwamen de beschikbare euro's na de aanvangsbetaling weer precies overeen. In de vier andere gevallen stond de rekening al rood vóór de eerste betaling. Felgueiras hield € 1.000 aan schuld, Augsburg en Moreirense elk € 2.000 en Go Ahead Eagles € 1.000. Er trad voor deze aanstellingen geen verschuiving in de licentie-uitspraak of de klasse op. Deze vergelijking bestrijkt zes afzonderlijke jaarwisselingen. De tijd tot werkelijke inlossing en nieuwe seizoenskeuzes volgt er niet uit.

## Afzonderlijke financiële proeven

- Bij een gecontroleerde overgang voor Fredrik Jacobsen sluit PSV op € 1.449.663. Het volgende seizoen boekt de club € 11.000 en houdt ze € 1.438.663 over. Opslaan, opnieuw laden en opnieuw aanroepen leiden niet tot een tweede betaling.
- Bij € 3.500 kas en € 2.000 ouder trainersloon ontvangt hij eerst € 1.500. Ook na zijn vertrek gaat de resterende € 9.500 bij latere dekking naar hem. De opvolger ontvangt daaruit niets.
- Bij een getekende eigen verlenging van PSV wordt uitsluitend het tekengeld van € 8.000 weggelaten in de controlekopie. Vrije kas, dekking, bankruimte, twee jaren en alle betaalmomenten zijn per euro vergeleken. Tot de wisseling lopen de werkelijke kassen gelijk. De opening boekt de uitgave eenmaal.
- Een eigenaar mocht bij exact de benodigde vrije kas tekenen. Eén euro minder gaf dezelfde weigering bij voorvertoning en ondertekening. De offlineversie doorliep ook de eigen verlenging en de eigenaarswissel, inclusief afkoop en hervatten.

## Herhalen

Voer `node --test --test-concurrency=1 tests/traineraanvang49.test.mjs` uit op een gebouwde versie. Voor de historische vergelijking zijn de zes lokale slotopnames met bijbehorende `after`-bestanden en de drie bijbehorende spelmotoren vereist. Zet `SSL_SITE` voor elk pad naar de uitgepakte site met `world/game-worker.js`. Verzamel per versie de zes uitvoerregels van `node tools/jaarovergangtrainer49.mjs MAP SEIZOEN MODUS`. Gebruik `basis` voor de archiefversie en `vergelijk` voor beide andere versies. Controleer en schrijf vervolgens met `python3 tools/trainersbetaling49.py basis.jsonl eerder.jsonl nu.jsonl uit.csv`. Gebruik hiervoor de bij de meting horende bundelindeling. De controlemethode weigert een gewijzigde bronopname, een andere archiefuitkomst of een ongemerkt gewisselde trainer tussen de twee vergelijkingsversies.
