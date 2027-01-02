# Wanneer geeft een schot 0 of 1 xG?

In de eerste 200 partijen stond er geregeld 0 bij een misser en 1 bij een treffer. Van 1.095 doelpunten van de ploeg aan zet hadden er 160 precies 1,000 vooraf. Van 1.369 gemiste pogingen kregen er 696 precies 0,000. De kans werd al vóór de zet bepaald. In 40 varianten kon het spel kleine openingen missen. De richting en kracht van die varianten bleken bovendien bij een spiegelbeeld soms net anders gecombineerd te worden.

## Een daadwerkelijk doelpunt op nul

In duel 166, de zevende gemeten zet van de reeks met beginwaarde 813277, ging een snijbal via een kleine opening binnen. De oorspronkelijke 40 varianten misten allemaal. Bij een fijnere berekening gingen **211 van 8.192** binnen, ongeveer 2,58%. De nieuwe proef vindt twee treffers in 120 varianten en bewaart 0,017 xG. Op het scherm is dat 0,02. Het verschil met de fijnere berekening laat zien dat het een schatting blijft.

Een andere smalle treffer op een [vast bord](stelling.jsonl) ging van nul naar één van 120. De onafhankelijke berekening kwam op 24 van 4.096 uit. De eerder gevonden misser met 0,999 in 2.47 blijft 0,650 en de moeilijke treffer blijft 0,250. De echte baan, doelpunten en laatste aanraking blijven apart geregistreerd.

## Wat er verandert

* Het beginbord, de gekozen hoek, de kracht, de richtstap, de fitheid en de tijdsdruk zijn bekend vóór de lancering. De computer gebruikt de geplande beweging, de speler de gekozen handbeweging. De foutverdeling bij handmatige invoer dient als vergelijkingsmaat. De berekening verandert de gespeelde beweging niet.
* Eerst worden 40 even zwaar wegende varianten berekend. Bij nul treffers met een baan die het doel tot binnen 75 veldeenheden nadert, bij één treffer en bij 39 of 40 treffers volgen nog 80 varianten. De eerste 40 maken integraal deel uit van de fijnere verdeling. Eenzelfde uitvoering door afronding of de limiet aan de kracht telt naar haar gewicht en wordt maar één keer doorgerekend.
* De spreiding is nu gekoppeld aan de kant van de bal en de speelrichting. Bij een bal precies op de middellijn geeft de positie van de schutter de richting aan, daarna de opstelling. De vaste dunne kaats gaf eerst 0,800 en gespiegeld 0,750. Beide zijn nu 0,800. Op beide borden scoorden 3.229 van 4.096 uitvoeringen in de fijnere proef. Een alternatief met gelijke kracht voor ieder paar gespiegelde hoeken gaf gemiddeld grotere meetfouten.
* De schotkaart geeft de breuk en de onzekerheid. Een proef zonder treffers of missers garandeert geen uitslag. Een streepje in de kop en het overzicht betekent dat er nog geen volledige meting is. De aftrap telt niet mee. De eerste echte meting mag nul opleveren, ook als het spel de zet niet als doelpoging telt.
* Van de oude verslagen blijven de toen gemeten kansen en de aantallen 12, 14, 16 of 40 behouden. De laatste kolom met de noemer wordt apart gelezen van de twee mogelijke extra krachtproeven van vóór 2.48.

## Dezelfde 200 wedstrijden, in dezelfde volgorde

| Controle | Eerder met 40 varianten | Nu met 40 of 120 |
|---|---:|---:|
| Gemeten zetten | 6.347 | 6.347 |
| Pogingen | 2.464 | 2.464 |
| Goals van de ploeg aan zet | 1.095 | 1.095 |
| Daarvan vooraf 1,000 | 160 | 101 |
| Daarvan vooraf 0,000 | 1 | 0 |
| Gemiste pogingen op 0,000 | 696 | 670 |
| Gemiste pogingen op 1,000 | 0 | 0 |
| Overige zetten op 0,000 | 3.453 | 3.435 |
| Som van alle kansen | 1.137,250 | 1.137,171 |
| Gemiddelde kwadratische fout tegen de echte afloop | 0,0520565 | 0,0520346 |
| CPU-tijd van de kansberekening per duel | 27,805 ms | 39,943 ms |

Bij 1.742 zetten werd de proef uitgebreid. De elf eigen doelpunten zijn geen goals voor de ploeg aan zet. De twee rekenwijzen zijn om beurten als eerste uitgevoerd. De gemeten extra rekentijd van ongeveer 12 ms per duel betreft de schatter op de hoofdthread van Node. Het is geen meting van de totale speelronde op een telefoon.

De gecontroleerde uitkomsten per actie en per duel en de controlesommen van de gespeelde partijen kwamen overeen. De afzonderlijke twintig duels met verschillende niveaus, speelduur en bekerregels zijn ook met en zonder kansregistratie vergeleken. De totaalsom ligt in dit blok ongeveer 42 boven het aantal treffers. Het aantal varianten aanpassen verhelpt geen afwijking tussen de veronderstelde uitvoering en wat een individuele speler werkelijk doet.

## Hoe groot is de afwijking per schot?

Op ieder beginbord zijn daarnaast 2.048 andere uitvoeringen berekend met een Halton-reeks en de Box–Muller-transformatie. De tabel geeft de gemiddelde absolute afstand tot die berekening in procentpunten. Dezelfde fysica en dezelfde aanname over de spreiding lagen aan beide berekeningen ten grondslag.

| Reeks | Gemeten zetten | Pogingen | Eerder per poging | Nu per poging | Grootste afwijking over alle zetten nu |
|---|---:|---:|---:|---:|---:|
| Eerste 32 van de 200 duels | 1.018 | 380 | 0,732 | 0,675 | 5,57 |
| Andere 40 duels, 881493 | 1.278 | 466 | 0,693 | 0,683 | 3,74 |
| Laatste 40 duels, 591342 | 1.277 | 495 | 0,745 | 0,676 | 4,34 |

Bij de 40 duels met beginwaarde 881493 verschilden eerst 89 van de 1.278 zetten na spiegeling. De nieuwste berekening gaf bij elk van die 1.278 zetten hetzelfde aantal proeven en treffers. De laatste 1.277 zetten zijn pas na de keuze voor deze aanpak getoetst. Ook daar waren geen afwijkingen door spiegeling.

**Tegenvoorbeeld.** In de eerste reeks was 0,375 de schatting voor een snijbal die bij fijnere berekening op 0,319 uitkwam. In de tweede reeks had één gemiste doelpoging op nul in de fijnere berekening toch 27 treffers op 2.048. Van de 139 gemiste pogingen op nul in de laatste reeks kwam er geen boven 0,8% uit in de fijnere proef. De grotere nauwkeurigheid gemiddeld garandeert geen betere uitkomst per afzonderlijk schot.

Bij [170 gestuurde handbewegingen](handbeweging.jsonl) is op elk van de 17 borden vijfmaal de hoek en tweemaal de kracht gevarieerd. De proef gaf 75 treffers, waarvan 20 op 1,000, en 95 missers, waarvan 50 op nul. De grootste afwijking bij die 70 uitersten was 0,244 procentpunt. Dit zijn gestuurde invoeren. De werkelijke spreiding van menselijke spelers is hiermee niet vastgesteld.

## Herhalen

De [vergelijking](vergelijk.json) en de [slotproef](slotproef.json) bevatten de versies van de rekenmotor en de grensgroepen. De oudere controle gebruikt de map van de uitgepakte proef met worker c1dee821. De gewijzigde proef gebruikt de uitgepakte versie met worker 6c414090. Bij latere wijzigingen in andere modules kan de controlewaarde van de hele worker veranderen. Gebruik voor alle bestanden van één reeks dezelfde spelversie.

```sh
node tools/xg-audit.mjs --site "$VOOR" --seed 813277 --games 200 --standard --validate > voor.jsonl
node tools/xg-audit.mjs --site "$VOOR" --seed 813277 --games 32 --standard --validate --fine 2048 > fijn.jsonl
node tools/xg-audit.mjs --site "$VOOR" --seed 813277 --games 200 --only 166 --standard --validate --fine 8192 > voorbeeld.jsonl
node tools/xg-audit.mjs --site "$VOOR" --seed 813277 --games 20 --validate --paired > oudparen.jsonl
node tools/xg-audit.mjs --site "$NA" --reference "$VOOR" --seed 813277 --games 200 --standard --timing > na.jsonl
node tools/xg-audit.mjs --site "$NA" --reference "$VOOR" --seed 813277 --games 20 --validate --paired > nieuwparen.jsonl
for seed in 881493 591342
do
  node tools/xg-audit.mjs --site "$NA" --reference "$VOOR" --seed "$seed" --games 40 --standard --validate --mirror --fine 2048 > "$seed.jsonl"
  python3 tools/kansgrenzen49.py voor.jsonl na.jsonl oudparen.jsonl nieuwparen.jsonl fijn.jsonl "$seed.jsonl"
done
SSL_SITE="$NA" node tools/kansreferentie06.mjs 2048 --invoer
SSL_SITE="$NA" node tools/kansreferentie06.mjs 4096 --ticks
```

De [bordproef](../../../tests/statistiek06.test.mjs) spiegelt zowel horizontaal als verticaal. De [schermproef](../../../tests/weergave06.py) opent het lopende duel en hetzelfde opgeslagen verslag na de aftrap en de eerste twee gewone zetten. De [aanraakproef](../../../tests/vooraf06.py) vergelijkt de toestand bij lancering met de uiteindelijke film en de opgeslagen registers.
