# Van lichting tot trainersbank in 3.0

## Wat je in het spel ziet

Open een speler via **Wereld › Spelers**, **Selectie** of de jeugdkaart van **Scouting**. De kaart combineert cijfers, groei, clubs en prijzen. In de clubtijdlijn staan de opleiding, het eerste profcontract, geregistreerde clubwissels, huur, interlanddebuut en relevante blessures op volgorde van seizoen en dag. Een leerling kan al international zijn. Bij een verdwenen vereniging blijft de naam beschikbaar als die bewaard is. Bij een gestopte speler die trainer werd kun je heen en terug tussen de beide dossiers. Bij een bewaarde bekerfinale staat een koppeling bij de prijs. De reden voor een clubicoon is het aantal duels voor die club. Het icoon levert geen bonus in een wedstrijd op.

**Selectie › Prestaties** toont minuten en beschikbare tijd apart. Open **Speeltijd** voor de verdeling per seizoen, club en over de loopbaan. Dertig van negentig minuten bij één club plus 87 van 120 elders geeft 117 van 210, afgerond 56%. Een fitte ongebruikte reserve had tijd beschikbaar. Bij nul beschikbare minuten heeft een percentage geen betekenis. Was vroeger wel de invalbeurt of het aantal minuten vastgelegd maar de beschikbaarheid onvolledig, dan blijven de bekende cijfers staan en staat er een streep bij het ontbrekende getal. De clubtotalen bevatten geen oefenwedstrijden, interlands of geschatte buitenlandse inzet. Bij gedeelde seizoenen telt een seizoen met een duel één keer.

De grafiek en de vier vaardigheden gebruiken bestaande meetmomenten. Bij een eigen speler of een speler met een afgesloten loopbaan kun je bekende meetwaarden vergelijken. Over een speler van een andere club zie je veranderingen vanaf de eerste meting. De actuele rating blijft een inschatting. Een werkloze trainer krijgt geen privékennis van de club die het seizoen technisch volgt. Contractrol, loon en vergoeding bij een onderlinge ontbinding blijven op de bevoegde clubbalie. Een vroegere weigering van een jeugdaanbod op de eigen balie kan bij een latere overstap teruggevonden worden. We bewaren per club en seizoen alleen de eerste afwijzing, zonder bedragen van een rivaal.

## Welke belofte telt

Open **Selectie › Kleedkamer**. Een speler kan na zijn verhuur zelf om duidelijkheid vragen. Bij een afgesproken minimum zijn werkelijk gespeelde en beschikbare minuten beslissend. Ook de concurrentie thuis en zijn karakter kunnen een reden zijn. Een buitenlandse opleiding zonder gespeelde duels geeft alleen een schatting. Een gesprek of tegenvoorstel schept nog geen belofte. Een getekende latere overstap gaat voor.

De spelerdossiers gebruiken de bestaande laatste twaalf uitkomsten van afspraken. Een nieuwe toezegging over minuten bevat de trainer, club, datum, doel, aantal beoordeelde duels en de werkelijke minuten en beschikbare tijd. Bij een aanpassing kan de termijn veranderen. Een duel met gedwongen uitval valt buiten de beoordeling van deze afspraak. In de gewone wedstrijdstatistiek blijven de wel gespeelde minuten juist meetellen. Ook een verlenging van het duel telt mee. Een schorsing, blessure vóór de wedstrijd of oproep kost geen kans. Een fitte gepasseerde speler verbruikt wel een kans.

Bij vertrek van de trainer vervalt een persoonlijke toezegging met reden. De club houdt een bindende afspraak en de oorspronkelijke ondertekenaar blijft herkenbaar. Een verkoop van aandelen verandert het spelerscontract evenmin. De telling is toegevoegd aan de bestaande afspraak en wordt bij afloop één keer opgeslagen. Bij een al lopende afspraak uit een oude carrière is de onbekende beschikbaarheid expliciet gemarkeerd. Er is geen tweede gespreksarchief of daglog.

## Praktijkproeven

De proefgevallen staan in `tests/loopbaan49.test.mjs`. De invoer onderscheidt gecontroleerde situaties en gewone spelbesluiten. Zo is de volgorde van de gebeurtenissen in een test met opzet gekozen. In een carrière kent de speler geen voorgeschreven route.

| Situatie | Gecontroleerde uitkomst |
| --- | --- |
| Blessure, schorsing, interland en tactische keuze in één gecommitteerde wedstrijd | De eerste drie hielden drie kansen over. De fitte bankspeler kreeg 0 van 90 en hield twee kansen over. |
| Afspraak over 68 minuten, tussentijds bewaren en teruglezen | Na een onderbreking en drie tellende duels van 90, 120 en 90 minuten stond 82,5 van 300 geregistreerd. De afspraak was gehaald. Een negatieve noemer werd bij validatie geweigerd. |
| Persoonlijk en bindend, twee volgorden van de overdracht | Persoonlijk vervallen na 45 van 90 minuten, één van drie duels. Verlenging nagekomen onder de opvolger, oorspronkelijke ondertekenaar bewaard. Een contract van drie jaar met doelpuntenclausule overleefde de opslag. |
| Bestuursoverdracht | In een aparte proef met startgetal 123 kocht de gebruiker Feyenoord volledig en verkocht het belang bij een geldig bod. De bestaande afspraken en getekende voorwaarden bleven gelijk. De aangestelde trainer mocht geen extra verlenging toezeggen. |
| Wout de Vries, 19 jaar | Vier trainingssessies, een gemiste speelbelofte na 0 van 270 minuten, minder vertrouwen, gesprek en toezegging tot verhuur. Hij ging naar Cremonese. Na ontslag van de trainer en terugkeer volgde bij Wilfried Aké de eerste goal. Voor deze gerichte proef is het doelpunt als wedstrijdgebeurtenis ingevoerd. |
| Teleurstellende terugkeer | Bij 61,8% van 100 beschikbare minuten vroeg Wout zelf naar zijn rol. Bij 62 en 100% in dezelfde situatie bleef hij stil. Een antwoord gaf geen toezegging en de dag erna kwam er geen herhaling. Een aparte huur naar België leverde een schatting zonder prestatieclaim op. |
| Amine Ben Amor, 17 jaar, opleiding buiten de acht landen | Na afwijzing op dag 4 ondertekende hij een verbeterd voorstel op dag 5. Dag 6 volgde huur. De proef voerde een interland van 34,75 minuten in, daarna terugkeer, contracteinde en een nieuw transfervrij contract. Na herladen één identiteit, dezelfde opleiding en vertrekreden. |
| Boaz Kuipers, drie clubs binnen één jaar | Twee gerichte transfers met echte wedstrijdklokken. De clubminuten 19,9875, 29,0125 en 50,0125 tellen op tot 99,0125 van 270. Eén seizoen. |
| Clubicoon en landstitel | Bij 88 duels voor één club kreeg de speler het icoon. 87 plus 30 elders volstond niet. Alleen de deelnemer aan de gewonnen competitie kreeg de titel. Teamkwaliteit en rating bleven gelijk. |

In de offline proef `tests/afspraken49.py` bleef een concept van 65 minuten na bevestiging op dag 1 en echte kalenderverwerking tot dag 8 in de kleedkamer terug te vinden. De termijn was nog drie duels en de teller 0 van 0 beschikbare minuten. De proef importeerde ook een oude vereniging zonder doorklikbare club, een gestopte speler zonder genoteerde minuten, gemeten nullen, een gedeeltelijk gemeten seizoen en een jeugdprofiel zonder transferknop. Nicolas Diomandé besprak een afzonderlijk ingevoerde huur van 55,6875 van 90 minuten bij een doel van 62%. De tekst gaf aan dat het doel net niet gehaald was.

## Controle van de wereld

De analyse in `tools/loopbaan49.mjs` leest vertrouwde lokale V8-momentopnamen buiten de spelopslag. De referentie komt uit de eerdere 3.0-duurproef met startgetal 23901, vóór de toevoeging van redenhistorie en tellers. Ter vergelijking stonden direct na het eerste seizoen in 2.48 en in die proef respectievelijk 4.808 en 4.811 personen. Beide hadden twaalf oud-spelers als trainer. Verschillen tussen deze werelden zijn geen geïsoleerde effectmeting.

Op dag 17 van seizoen 4 bevatte de referentie 6.131 unieke spelersidentiteiten, onder wie 322 gepensioneerden, 1.077 buiten het profvoetbal en 200 vrije spelers. Twee van de 1.077 hadden na een vrije periode voor ander werk gekozen. Alle 39 vindbare oud-spelers met een trainersrol hadden een aparte, unieke trainersidentiteit met bijpassende naam en niveau binnen de schaal. De offline proef `tests/loopbaankaart49.py` op precies die stand opende de finales f2225 en f2226 van seizoen 2, vervolgens de spelers Ibrahim Rousseau en Siem Vos en daarna hun beide trainersprofielen. Rousseau werkte bij Union Berlin met niveau 61. Vos was beschikbaar met niveau 39. In beide gevallen kwam de gebruiker terug bij dezelfde speler. De oudere prestatie voor de terugkoppeling van hoofdstuk 10 is de Nederlandse bekerfinale van seizoen 3. Via Nicolas Diomandé en zijn prijzenkast, via PSV in de clubhistorie en via de bekerwinnaar in het jaarboek verscheen drie keer hetzelfde verslag van 2 december. PSV won met 3–2 van FC Utrecht. Diomandé begon in de basis en speelde 90 minuten, zonder goal of blok, met cijfer 5,8. Bij wereldvoetballer Giuliano Barco stonden de onderscheidingen naast zijn clubseizoen van 21 duels en 30 goals.

Bij zes spelers met geregistreerde eerste profdag viel het interlanddebuut aantoonbaar eerder, bij 26 later. Eén geval had geen onderscheidbare volgorde. Bij nog zeven spelers ontbrak een eerste profclub in de opleidingsgegevens. Voorbeelden zijn Riechedly Floranus, eerst Curaçao in seizoen 1 op dag 43 en daarna Laval in seizoen 2 op dag 5, en Guillermo Galdames, eerst Chili op dag 40 van seizoen 2 en daarna Gent op dag 2 van seizoen 3. Kenneth Adebayo tekende in seizoen 2 op dag 10 en debuteerde voor Nigeria op dag 40 van seizoen 3. De referentie bevat niet het oude dossier van Bryan Wan-Bissaka.

Van 813 geregistreerde contracteinden in die oude stand waren nog 141 vertrekgronden te verbinden aan dezelfde speler, club en jaargang. Het ging om 52 niet meer nodig, 45 rol afgewezen, 21 geen akkoord en 23 financieel. Bij 672 ontbrak die koppeling. Oude redenen worden niet terugberekend uit iemands huidige situatie. Van de actuele sportieve dossiers stonden 398 open en waren 315 gesloten. Dat zijn geen tellingen van alleen de gedegradeerde clubs. De oorspronkelijke 61 dossiers uit H-031 ontbreken. Volgens `docs/archief/44/hercontrole-markt.md` tellen de vijf subgroepen 16, 15, 8, 2 en 1 op tot 42. Daarnaast waren er 18 gewenste verlengingen en één vrijgave. Dat bevestigt alleen de optelling. De 898 dossiers van 40-28 vereisen een aparte opvolging over de zomer.

## Vergelijking en herhaling

Kaatsvoetbal 17.0 b1 gebruikt in `talk16.js` persoonlijke motieven, beperkte gesprekshistorie en toetsing aan speelgegevens. In `contract17.js` blijft de vooruit vastgelegde verplichting bij de club. In SSL is vooral het onderscheid tussen een persoonlijke belofte en een bindende clubafspraak relevant, plus de teller voor inzetbaarheid. De regels voor clubiconen, rollen, jeugd en termijnen blijven die van SSL. Deze vergelijking behandelt het gespreksdeel van KV-11.

Bouw eerst met `python3 tools/build.py`. Voer de browserproeven uit met de projectomgeving waarin Playwright en Chromium beschikbaar zijn. De tweede proef gebruikt bewust de genoemde oudere referentie met bekende personen en wedstrijdnummers. Een verse simulatie van een andere versie heeft andere deelnemers. De referentiebestanden gaan niet mee in het spelpakket.

```sh
node --test tests/loopbaan49.test.mjs tests/player-dialogue.test.mjs tests/heroverwegen42.test.mjs tests/player-ambition.test.mjs tests/minutes.test.mjs
python3 tests/afspraken49.py dist/*-Pages.zip
node tools/loopbaan49.mjs --backup dist/loopbaan-s4.json.gz /pad/naar/before-4-17.v8.gz
python3 tests/loopbaankaart49.py dist/loopbaan-s4.json.gz --zip dist/*-Pages.zip
```
