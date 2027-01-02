# Cijfers, kansen en doelpunten in 3.0

## Wat zegt een enkele kans?

De [nieuwe controle van nul en één](meting-3.0/kansgrenzen/README.md) vergelijkt 200 wedstrijden, de werkelijke uitslag, dezelfde zet na spiegeling, een fijnere berekening en gestuurde invoer. De eerste 40 varianten worden bij twijfel aan de grenzen uitgebreid tot 120. De positie, gekozen beweging en beschikbare tijd liggen al vast. Het resultaat van de echte zet speelt bij de meting geen rol.

Voor een ploeg zonder gemeten zet staat er een streepje in de kop en in het overzicht. Bij een wel gemeten zet kan het totaal 0,00 zijn. Bij één schot geeft de kaart ook het aantal treffers in de proef. Deze regels gelden eveneens wanneer het spel een opgeslagen detailverslag opent.

In een duel uit de controle met startwaarde 892871 miste de schutter via de band. Voor die zet schatte het model van 2.47 de kans op 0,999. Op dezelfde beginpositie, met dezelfde gekozen beweging, gaf de verdeling sinds 2.48 **0,650**. In een afzonderlijke controle gingen 2.643 van 4.096 varianten binnen. De misser ligt dus voor de hand bij ongeveer één op de drie van zulke uitvoeringen. Ook in de aparte reeks van 200 duels werd een kans van 0,950 gemist.

In een andere partij lukte een moeilijke treffer. Het oude model gaf 1,000, het huidige **0,250**. Bij fijnere doorrekening gingen er 1.091 van 4.096 in. Dit was een geslaagde uitvoering met een smalle marge. Het latere doelpunt verandert de eerder bepaalde kans niet. De twee vaste borden staan als ‘oude misser’ en ‘moeilijke treffer’ bij de testgegevens, respectievelijk duel 7 zet 11 en duel 14 zet 39, met de duelnummers uit het controlescript.

### Zo zijn de metingen te lezen

Een zet begint bij het lanceren van een schijf. Meerdere kaatsen leveren hoogstens één doelpoging op. Op doel kan tegelijk geblokkeerd zijn. Een afgebogen bal kan alsnog binnenvallen. Een doelreddend blok vergt een oorspronkelijke doelbaan. Paalcontact blijft zichtbaar als de bal later binnengaat. De telling ‘via de band’ bij de teamcijfers volgt gebruik van de lange band, de detailkaart telt fysieke bandcontacten. Balbezit gebruikt de werkelijk waargenomen schijfcontacten met de bal. Controle schat de toegang tot de bal bij het begin van de beurt en laat onbesliste situaties open. Een gepaste beurt kost tijd. Een samenspelactie binnen een zet wordt apart gemeten.

xG is de geschatte kans dat de gekozen beweging voor de ploeg aan zet een doelpunt oplevert. xGA is de xG van de tegenpartij. Een kans vanaf 0,40 heet groot. Ook een zet die door een uitvoeringsfout geen doelpoging oplevert, kan vooraf kansrijk zijn. Een voorbereidend tikje is op zichzelf geen gemiste kans. Het aantal vrije rechte lijnen is een apart geometrisch kenmerk. Bij een open doel in de vaste proef gaf rechtdoor 40 uit 40, een verkeerde richting vanuit precies dezelfde positie 0 uit 40. De fijnere controle gaf 4.096 respectievelijk 8 treffers. Het korte tikje gaf 0 uit 40 en 5 uit 4.096, zonder geregistreerde doelpoging in het echte verloop.

Een schutter krijgt de treffer van zijn ploeg tijdens zijn zet, ook na een of meer kaatsen via ploeggenoten of tegenstanders. De laatste aanraking is apart terug te vinden. Bij een al rollend schot uit een bestand van vóór 2.42 ontbreekt de nieuwe registratie. Zo’n schot wordt volgens de oude regel afgehandeld. Eerder geboekte goals blijven staan. Gaat de bal in zijn eigen doel, dan wordt bij hem een eigen doelpunt geboekt. Een assist vereist terugkaatsen door een ploeggenoot binnen dezelfde actie. De xA gebruikt dan de vooraf bepaalde kans. Een wissel tussen twee zetten koppelt die zetten niet aan elkaar. Partijen uit een andere spelversie behouden de oorspronkelijke toerekening.

## Veranderingen aan de weergave

In het verslag uit 2.48 is het zesde getal van de opgeslagen kansproeven de noemer 40. Oudere versies gebruikten het voor ten hoogste twee geslaagde extra krachtproeven. De eerdere uitleg telde 40 onterecht als veertig treffers op twee proeven. De kaart toont nu de juiste noemer en een afzonderlijke uitleg van het eerdere gewogen model met 12, 14 of 16 proeven. Geen bestaande waardes zijn herberekend.

* Kies in het verslag **Schoten** en daarna periode, speler en zo nodig het contact. De startpositie, gemeten baan, schutter, eventuele andere maker, laatste aanraking, kracht, xG en beschikbare film blijven bij dezelfde zet. In **Verloop** zijn ook zetten zonder poging op te vragen. **Zones** toont de aantallen die bij de selectie horen.
* **Analyse** scheidt eigen en tegendoelpunten. De pijl volgt vanaf het laatste schijfcontact de opgeslagen baan, ook na een latere paal of band. Het doel staat in beide richtingen rechts. Voor een ontbrekende positie verschijnt geen verzonnen pijl. Het aantal meetbare goals en het totaal blijven te onderscheiden.
* In het analysecentrum beperken periode, onderlinge duels en competitie eerst het aanbod. Daarna volgt pas de grens van drie of zes duels. Het overzicht vermeldt onder meer uitslagen, beschikbare beginopstellingen, gespeelde routes, uitblinkers, aantal spelersverslagen en films. Een tegenpoging per honderd zetten gebruikt de zetten van de tegenpartij als noemer. Bij minder dan honderd zetten verschijnen hele aantallen. De analyse gebruikt afgeronde, openbare gegevens uit eerdere speeldagen en verslagen. De zoekfilters beïnvloeden de trainers niet.
* Het oefenveld en de afzonderlijke kopie van een filmbeeld gebruiken voor opgeslagen zetten dezelfde kansberekening zonder tijdsdruk. De kopie begint in rust en toont de waarde van de originele zet en die van de nieuwe poging apart. Aftrappen en series houden hun eigen betekenis. Deze oefening beïnvloedt de carrière niet.
* ‘–’ betekent hier dat een waarde ontbreekt of niet van toepassing is. Een losse gemeten nul of een heel kleine kans staat op de kaart en in de film als &lt;0,01. Bij een gemeten nul toont de kaart ook nul succesvolle proeven. Vanaf 0,995 staat er &gt;0,99. De export bewaart duizendsten. Sommen mogen meer dan één bedragen.

## Toetsing op het bord en op het scherm

| Proef | Uitkomst |
| --- | --- |
| 06-01–04 en 06-19 | `statistiek06.test.mjs` vergelijkt de impuls, broncontacten, gebeurtenissen, individuele cijfers, kaart, ingepakte gegevens en film. Nummers blijven leidend bij gelijke namen. Na een overgeslagen beurt, wissel en de reeks 5 → 1 → 5 kreeg speler 5 het doelpunt en speler 1 de assist en xA. Vier werkelijk uitgespeelde periode-einden gaven 2–2, acht zetten en 600 spelersminuten per ploeg. De daaropvolgende fysieke serie veranderde die totalen niet. |
| 06-03, 06-05, 06-13, 06-25–26 | `replay.py` controleert de gewone treffer, de eigen goal en een oude geduwde verdediger in livebeeld, film en schotkaart, ook zonder team-xG. De speler stapt in beide richtingen naar de contacten. `weergave06.py` toetst 320 pixels breed, zichtbare schijf, helft, contact, hoogtepunten, tegengoals en omkering naar één doelzijde. In een archief met alleen teamcijfers verschenen geen filmknop of actiekaart. |
| 06-06–08 | `opposition.py` en `weergave06.py` toetsen het analysecentrum. In de combinatieproef gingen vijf waarnemingen via laatste drie, dit seizoen, onderling en dezelfde beker naar respectievelijk drie, vier, twee en één. Een keuze zonder metingen bleef leeg. De actuele wedstrijddag ontbrak zoals bedoeld. |
| 06-09–15, 06-18, 06-20–22, 06-27 | Zeventien vaste borden met onder meer open, dicht, slechte richting, voorbereiding, paal, afbuiging, terugkaats, dunne kaats, twee lange banden en eigen doel. De vooraf bepaalde waardes blijven gelijk na klonen tijdens het rollen. De 20 gekoppelde duels met 486 gemeten zetten gaven gelijke sportieve uitkomsten met en zonder kanswaarde, ook voor cijfers en uitblinkers. Vóór en na de oefenwijziging waren dezelfde duels inclusief metingen gelijk. |
| 06-16 en 06-24 | `weergave06.py` test met afzonderlijke grensgegevens de waarden ontbrekend, 0, 1, 4, 995, 999 en 1.000 duizendsten na export en teruglezen. Een spel van elf zetten gaf met de eerdere meting 2,075 en 0,700 en na de verfijning 2,083 en 0,700 in de opgeslagen teamtotalen, een eindstand van 2–1 en drie doelbanen. De test sluit oefenduels, terugtrekkingen en reglementaire scores uit de officiële teamvergelijking. |
| X-06 | `vooraf06.py` gebruikt de offline geïnstalleerde ZIP op 390 × 844 CSS-pixels, PSV tegen FC Barcelona, startwaarde 123. De vrije poging vanaf (605, 248) leverde 1,000 op en de scherpe hoek vanaf (733, 101) 0,975. Beide gingen binnen. De kaats vanaf (558, 95) gaf 0,000 en drie contacten zonder doelpunt. Beide herhalingen gaven gelijke lanceringen. Afbreken, vertraagd terugkijken, kopie, opnieuw proberen en reset werkten. Alle andere carrièreregisters bleven per controlewaarde gelijk. |
| KV-06 | In de aangeleverde Kaatsvoetbalbron staan de opstellingsvergelijking en aftrappen in `analysis16.js` en `ui16.js`, het bladeren door bewaarde contacten in `film17.js`. De SSL-proef gebruikt de vijf werkelijke schijven per ploeg en de bal met hun eigen fysica. De analyse bewaart de tactische keuze bij de speler. Oudere samenvattingen geven alleen de toen opgeslagen informatie. De eerdere broninspectie is aangevuld met [drie gespeelde starts bij ADO in Kaatsvoetbal 18](meting-3.0/bediening/kaats18.md). In SSL gaat de [terugweg vanuit de analyse](../tests/duelbron49.py) naar de gekozen ploeg en wedstrijd. |

De allereerste aanraakproef gebruikte alleen een vaste thuisclub. Daardoor kon de loting andere tegenstanders opleveren. De test fixeert nu ook de uitclub. In een gecontroleerde vergelijking met dezelfde aanvangsposities en exact dezelfde snelheidsvector (547,297 en −642,636) leverde de kaats tegen Bayern voorheen 0,200 en na de spiegelcorrectie 0,175 en een doelpunt op. Tegen Barcelona bleef dit 0,000 en een misser. De fijnere berekening gaf bij Bayern 1.546 van 8.192 en bij Barcelona geen van 8.192 raak. Alleen de vijf massa’s van de tegenstanders verwisselen is voldoende om dit te reproduceren. Het bord omvat dus meer dan de coördinaten.

## Eerdere meting met 40 varianten

Deze cijfers beschrijven de eerdere proef voor de aanpassing van de uiterste waarden. De [herhaling](meting-3.0/kansgrenzen/README.md) bevat de nieuwe metingen.

De veertig proeven gebruiken vaste normaalkwantielen voor richting en kracht met tien paren per kwadrant. Elk paar telt even zwaar. Het spel rondt af op de werkelijke richtstap en begrenst de kracht op 3,5–100%. Daardoor kunnen verschillende invoerfouten dezelfde fysieke beweging geven. Bij gekozen volle kracht blijven twintig van veertig trekkingen op het maximum. Bij 98,5% en 99,5% zijn aan beide kanten varianten. De oudere extra proeven naast het maximum kwamen allebei lager uit. In de proef met startwaarde 73186, duel 27 zet 7, gaf de bewaarde oude modelcode eerst 0,996 en daarna 0,046. De eerstgenoemde waarde wijkt dus af van de genoteerde 1,000. De actuele berekening kwam op 17 uit 40, ofwel 0,425. Een onafhankelijke verdeling met 4.096 punten gaf 1.825 treffers, ofwel 0,446. Van de punten lagen er 2.045 onder vol vermogen en 2.051 precies erop. Een tweede controle met 1.024 afzonderlijke trekkingen gaf 446 treffers.

Voor de fijnere verdeling gebruikt `kansreferentie06.mjs` een Halton-reeks in bases twee en drie met een Box–Muller-transformatie. Met `--ticks` rekent deze proef elke fysicastap door. Het is een andere integratiemethode met dezelfde natuurregels en dezelfde aangenomen foutschalen. Dit is geen onafhankelijke meting van menselijke motoriek. Het maximumverschil op de zeventien borden was 0,0306 op een paalgeval. Bij de smalle treffer uit duel 202, zet 15, gingen er 24 van 4.096 in, tegen 0 van 40. De kaart verloor geen gegevens door afronding of uitsluiting. Een smal venster kan tussen alle veertig varianten in vallen.

In een beurt hangt de spreiding volgens `core/execution.js` af van richten, fitheid en tijdsdruk. Bij 75 richten, volledig fit en ruim op tijd is de standaardafwijking 0,755° en 3,1 procentpunt kracht. Op het uiterste tijdstip ligt de factor op 1,38. De gemeenschappelijke bewegingstest van [03](veld-3.0.md) gaf bij dezelfde horizontale muis- en aanraakbeweging 53,59% kracht. Dat bevestigt de overdracht van de gekozen beweging. De invoerproeven van een browser leveren geen populatieverdeling van menselijke schoten. Het spel voegt de veronderstelde fouten bij de handbesturing niet toe aan de echte zet. De trainers werken wel met die spreiding. Een aparte menselijke kalibratiereeks ontbreekt.

### Controle op apart gehouden duels

De eerste reeks bevatte 250 AI-duels met startwaarde 892871, verschillende speelklokken en niveaus. Op 6.072 gemeten zetten bedroeg de toenmalige som 987,275 bij 981 doelpunten van de ploeg aan zet. De gemiddelde kwadratische voorspellingsfout op dezelfde invoer ging van 0,084388 met de oude 2.47-code naar 0,044013 met het model sinds 2.48. De CPU-tijd van de schatter op de Node-hoofdthread was gemiddeld 0,341 respectievelijk 0,691 ms per zet. De medianen van de duelgemiddelden waren 0,320 en 0,625 ms, de 95e percentielen 0,791 en 1,235 ms. De resolutie van losse CPU-metingen is beperkt. Dit is geen meting van de totale aanraakvertraging of van een fysieke telefoon.

Hieronder staan 200 andere standaardduels met clubtrainers, startwaarde 892249, zonder aftrappen en series. De groepen zijn gebaseerd op de voorspelling vóór de zet. De kolom pogingen is achteraf geteld. De laatste kolom is een benaderend 95%-Wilson-interval voor het aandeel treffers onder alle zetten in de rij. Onderlinge samenhang binnen één duel kan de onzekerheid vergroten. Er is niets op deze resultaten bijgesteld.

| Groep | Zetten | Pogingen | Som xG | Goals | Gemiddelde voorspelling | Interval waargenomen aandeel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Alle | 6.413 | 2.355 | 1.069,725 | 1.086 | 0,167 | 0,160–0,179 |
| Geen van 40 raak | 4.326 | 672 | 0 | 4 | 0 | 0,000–0,002 |
| Boven 0 t/m 0,20 | 392 | 216 | 36,400 | 32 | 0,093 | 0,058–0,113 |
| Boven 0,20 t/m 0,40 | 567 | 409 | 165,375 | 159 | 0,292 | 0,245–0,319 |
| Boven 0,40 t/m 0,60 | 290 | 255 | 152,750 | 163 | 0,527 | 0,505–0,618 |
| Boven 0,60 t/m 0,80 | 295 | 270 | 205,500 | 208 | 0,697 | 0,651–0,754 |
| Boven 0,80 tot onder 1 | 381 | 371 | 347,700 | 358 | 0,913 | 0,911–0,959 |
| Alle 40 raak | 162 | 162 | 162 | 162 | 1 | 0,977–1,000 |
| Bal in eigen derde | 3.810 | 826 | 310,300 | 313 | 0,081 | 0,074–0,091 |
| Middelste derde | 1.331 | 889 | 478,775 | 487 | 0,360 | 0,340–0,392 |
| Laatste derde | 1.272 | 640 | 280,650 | 286 | 0,221 | 0,203–0,249 |
| Keuze bal via band | 560 | 286 | 166,300 | 157 | 0,297 | 0,245–0,319 |
| Keuze combinatie | 135 | 62 | 33,050 | 30 | 0,245 | 0,160–0,299 |
| Keuze dubbele band | 163 | 36 | 12,875 | 10 | 0,079 | 0,034–0,109 |
| Richtvermogen onder 60 | 2.453 | 621 | 251,400 | 252 | 0,102 | 0,091–0,115 |
| Richtvermogen 60–79 | 3.250 | 1.326 | 610,125 | 626 | 0,188 | 0,179–0,207 |
| Richtvermogen vanaf 80 | 710 | 408 | 208,200 | 208 | 0,293 | 0,261–0,327 |

Van de kansen vanaf 0,80 werden er 36 gemist. In 19 van de 200 duels verloor de ploeg met de hoogste xG. Er is een belangrijk verschil tussen een vooraf gekozen kaats en het achteraf selecteren van meervoudige contacten. Bij 1.122 zetten met meerdere contacten zonder lange band vielen 101 goals bij 135,100 xG. In de overige 1.636 zetten zonder lange band waren er 455 goals bij 395,375 xG. De gerealiseerde keten hangt zelf af van de uitvoeringsfout. Ook uitsluitend de 2.355 als schot geregistreerde zetten gebruiken zou de treffers relatief oververtegenwoordigen. Geen van deze achteraf bekende gegevens wordt in de schatting teruggestopt.

## Herhalen

De kalibratiereeksen draaiden op de 3.0-proefversie met simulatiecode `e801ab5b`. De gekoppelde proef is opnieuw uitgevoerd na de wijziging aan het oefenveld met code `7c7cd8c8`. De oude referentie is de uitgepakte 2.47-ZIP met simulatiecode `f87327a6`. Latere wijzigingen in selectie en computerkeuzes kunnen andere borden opleveren. De zeventien vastgelegde borden blijven apart herhaalbaar.

```sh
python3 tools/build.py
node --test --test-concurrency=1 tests/{statistiek06,kansmassa06,chance,schotkeuze,xg-maximum42,speeltijd49,kansverdeling}.test.mjs
python3 tests/vooraf06.py
python3 tests/weergave06.py
python3 tests/opposition.py
python3 tests/replay.py
node tools/kansreferentie06.mjs 4096 --ticks
node tools/xg-audit.mjs --seed 892871 --reference pad-naar-2.47 --games 250 --timing > vergelijking.jsonl
node tools/xg-audit.mjs --seed 892249 --games 200 --standard --validate > apart.jsonl
node tools/xg-audit.mjs --seed 892249 --games 20 --validate --paired > gekoppeld.jsonl
python3 tools/kansgroepen06.py vergelijking.jsonl apart.jsonl gekoppeld.jsonl
```
