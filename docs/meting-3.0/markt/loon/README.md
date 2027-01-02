# Wat verandert er echt bij een verlenging?

De [2.314 verlengingen uit 2.43](verlengingen243.md) verklaren waar de percentages 63,7% en 14,9% vandaan komen. De [1.148 afspraken uit 2.41](overgang241.md) horen bij de jaarovergangen van seizoen 4 tot en met 10. De afzonderlijke herhaling met de motor van 2.41 bevestigt € 460,11 miljoen aan oud en € 415,12 miljoen aan nieuw vast jaarloon. Van de 763 dalingen ontstonden er 618 al bij de loonvraag en 145 bij het tegenbod.

## Reikwijdte van 26-17, 26-18 en H-E05

Een lager weekloon vertelt maar een deel van het verhaal. In de eerste vier seizoenen van proef 68 tekenden spelers 1.934 keer voor minder vast loon. Alle 1.934 kregen een langere verbintenis met meer nominale vaste waarde over de hele resterende looptijd. Bij 612 dekte alleen al het tekengeld het verschil op de oude resterende duur. Bij de overige 1.322 ligt de afgesproken som van vast loon en tekengeld in die eerste periode lager. Of een premie dat verschil kleiner maakt, hangt af van wat hij en zijn club doen.

Dit zijn afzonderlijke metingen met startgetal 23901, twintig tijdseenheden per helft, de volledige wedstrijdmotor en een werkloze trainer. De kolom `berekening` in [het overzicht](loonoverzicht.csv) identificeert de spelberekening met SHA-256. Er zijn drie verschillende versies.

* `basis48` meet de goedgekeurde versie 2.48.
* `controle35` is een eerdere ontwikkelstand van 3.0, vóór de herziening van de winterbesluiten.
* `controle68` omvat vier afgesloten seizoenen van een latere 3.0 met die herziening. Ook daarna is verder ontwikkeld. De cijfers hier horen bij hun eigen spelversie.

In de opdracht staan oudere metingen met € 615,02 miljoen tegenover € 732,61 miljoen, 1.148 verlengingen van € 460,11 naar € 415,12 miljoen en uitbetalingen van € 811,1 naar € 1.333,0 miljoen. De oorspronkelijke individuele contracten, selectiecriteria en stand van die metingen zijn in deze drie gegevensreeksen niet teruggevonden. Geen van deze drie reeksen bewijst welk bedrag toen bij welk contract hoorde.

## Dezelfde speler, leeftijd en kwaliteit op hetzelfde moment

In [beginlonen.csv](beginlonen.csv) telt ieder profcontract in de selecties eenmaal mee, ook bij huur. Het spel rekent intern in duizenden euro's. We halen het vaste weekloon in hele euro's op en vermenigvuldigen met 52. Tekengeld, wedstrijdpremies en andere diensten vallen erbuiten. Dit is een jaarbedrag op de openingsdag. Vertrek of verlenging later in het seizoen verandert de uiteindelijk betaalde som.

| Opening proef 68 | Contracten | Jaarloon in contracten | Startformule bij actuele plek | Startformule bij afgesproken rol |
| --- | ---: | ---: | ---: | ---: |
| 1 | 2.397 | € 813.776.600 | € 819.971.412 | € 819.971.412 |
| 2 | 2.597 | € 861.235.648 | € 898.927.640 | € 903.374.004 |
| 3 | 2.685 | € 961.962.560 | € 921.394.708 | € 925.696.720 |
| 4 | 2.701 | € 1.034.585.084 | € 926.776.188 | € 930.827.716 |
| 5 | 2.680 | € 1.116.318.580 | € 945.509.760 | € 951.149.056 |

De twee rechterkolommen berekenen via `initialWage12` hetzelfde individu met zijn eigen leeftijd, kwaliteit, loonvoorkeur en de oude startregels, alsof de overeenkomst vandaag ingaat. Bij de start lopen al oudere contracten. Voor 1.404 is de startberekening met verstreken jaren nodig om het werkelijke bedrag te krijgen. Leeftijd bij tekenen, behoefte aan zekerheid en de afgesproken rol wegen mee in [de formule](../../../../src/world/deals/rol-en-speeltijd.js). De twee vergelijkingen tonen hoe groot de rolkeuze op zichzelf is. Een nieuwe overeenkomst in het spel volgt daarnaast de [actuele markt en onderhandeling](../../../../src/world/deals/contractvoorstel.js). Het model gebruikt onder meer sportief uitzicht, vorige beloning en alternatieven. De kolom `loonreferentie` telt alleen bekende marktwaarden voor het loon bij deze speelsterkte. `referentie_bekend` geeft de bijbehorende aantallen.

Bij opening 4 kosten de 223 nog aanwezige contracten uit seizoen 1 samen € 56.285.164 tegen € 63.552.632 bij dezelfde rol opnieuw. De 1.484 contracten uit seizoen 3 kosten op diezelfde dag € 663.886.912 tegen € 584.456.860. Ook binnen elke leeftijdsklasse is de totale beloning dan hoger dan de startformule met behoud van rol. Van de 2.701 individuele contracten zitten er nog steeds 896 onder die berekening. Leeftijd, niveau, rol, klasse, resterende duur en generatie zijn afzonderlijk uitgesplitst. Ze zijn onderling afhankelijk. Je kunt hun verschillen niet optellen als afzonderlijke oorzaken.

## Van de opening naar de verlenging

| Versie of proef | Seizoen | Handtekeningen | Lager | Hoger | Gelijk | Eenmaal per speler en club, vóór → na in miljoenen euro's per jaar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2.48 | 1 | 1.242 | 797 | 429 | 16 | 418,13 → 403,68 |
| 35 | 1 | 1.259 | 805 | 437 | 17 | 434,14 → 422,38 |
| 68 | 1 | 1.194 | 762 | 416 | 16 | 416,25 → 403,77 |
| 68 | 2 | 905 | 228 | 657 | 20 | 355,10 → 411,64 |
| 68 | 3 | 1.046 | 414 | 607 | 25 | 458,41 → 500,30 |
| 68 | 4 | 1.075 | 530 | 514 | 31 | 507,33 → 537,11 |

Herhaald tekenen binnen één seizoen vervangt eerdere afspraken. De laatste kolom vergelijkt het contract vóór de eerste verlenging met het laatste contract per speler bij dezelfde club. Tel je iedere handtekening van 2.48 apart, dan is het € 493.887.004 → € 479.443.484 en bij proef 35 € 508.171.040 → € 496.414.724. Het verschil blijft per reeks exact gelijk. Alle ondertekeningen van die twee proeven zijn per speler, werkgever, dag, salaris, tekengeld, looptijd en rol aan de eerdere individuele tabellen getoetst.

De [aparte herhaling van winterdag 164](../winter.md) vergelijkt 519 met 477 bij dezelfde uitgangspositie. Proef 35 telt die dag 520 handtekeningen bij de werkgever van dat moment. Eén speler, `prghvjj-6`, tekende eerst bij Sassuolo voor € 1.355 per week en daarna bij Mallorca voor € 1.394. De andere 519 waren na afloop nog bij hun werkgever. De 465 ondertekeningen op dag 164 van proef 68 komen uit een andere loop van de wereld.

### Wat kreeg de speler terug?

[De uitsplitsing per type verlenging](loonverschil.csv) gebruikt de werkelijke verstreken fractie van het seizoen. De extra vaste waarde is het verschil in jaarloon maal de oude resterende duur, plus tekengeld en de nieuwe volledige seizoenen tegen het nieuwe loon. Dit is de waarde bij uitlopen van het contract. Vervroegd vertrek, een latere heronderhandeling en voorwaardelijke beloning kunnen de uiteindelijke ontvangsten veranderen.

* In proef 68 gingen 464 van de 1.934 verlagingen samen met een grotere rol en 436 met een kleinere. Bij 1.034 bleef de rol gelijk. Een grotere rol geeft een richtpunt voor inzet. Voor 536 van de 1.934 volgen bij deze club nog speelminuten in hetzelfde seizoen vóór de eerstvolgende ondertekening. Het meetvenster is bij een winterverlenging kort.
* Bij 1.419 van de 1.934 is een premie voor inzet, goals of clubprestaties teruggevonden. Bij 26 is de overeenkomst voor de eerstvolgende bewaarde stand vervangen of vervallen. Die 26 zijn onbekend. `verdiende_inzetpremie` is berekend uit de gevonden afspraak en daadwerkelijke optredens vanaf twintig minuten bij de werkgever. De oude meetbestanden bevatten geen afzonderlijke premieboeking per duel. Een nulsom in de kolom voor directe boekingen betekent bij nul waarnemingen geen bewijs van een betaling.
* Bij 1.028 verlagingen zijn ook de afgewezen varianten in detail bewaard. In 52 gevallen blokkeerden beleid, benodigde aanbetaling of dekking een hoger vast loon bij dezelfde rol en duur. In [44 voorbeelden](afgewezen.csv) was specifiek de financiële dekking ontoereikend. Dat is een ondergrens. Een negatieve kas, een afgewezen duurdere variant en een geaccepteerd lager loon zijn drie verschillende waarnemingen. De alternatieven kunnen ook in tekengeld en premies verschillen.

Matthias Neumann van Bielefeld ging van € 129.844 naar € 122.876 per jaar, van één naar twee seizoenen en van rol 4 naar 5. Een variant met dezelfde nieuwe rol en duur van € 145.132 plus € 7.000 vooruit stuitte op een dreigend tekort. Hij speelde daarna nog 872 minuten bij Bielefeld. Raphaël Touré van Clermont ging van € 26.936 naar € 25.064 voor drie seizoenen en behield zijn rol. € 25.168 met € 2.000 vooruit ging evenmin door. Hij speelde in het meetvenster geen minuut. Deze voorbeelden laten ook zien waarom een sportieve toezegging niet als verdiende premie mag worden geteld.

### Een voorwaarde tegelijk veranderen

[De 56 vergelijkingen](loonkeuzes.csv) gaan terug naar acht opgeslagen ochtenden, vóór de besluiten van die dag. Voor de spelers die die dag werkelijk verlengden, stellen we op een kopie verschillende vragen aan de onderhandelingscode. Alleen wanneer beide voorstellen bespreekbaar zijn, volgt een vergelijking van de loonvraag. De werkgever doet geen nieuw bod. De vraag op dat tijdstip kan verschillen van het later overeengekomen bedrag. De opgeslagen toestand is voor en na elke serie gecontroleerd.

Op dag 164 van seizoen 1 van proef 68 vroegen bij dezelfde rol en zonder tekengeld 281 van de 453 vergelijkbare spelers minder dan hun vorige vaste loon en 172 meer. Bij de vergelijking tussen drie en vier jaar vroegen 429 minder bij vier jaar, 23 meer en één hetzelfde. Bij de overeengekomen rol verlaagde het werkelijke tekengeld de vraag in 439 van 464 vergelijkingen en een aanvullende inzetpremie in 453. Een eenzijdige cluboptie verhoogde de vraag in alle 464 vergelijkingen. In seizoen 4 vroegen bij dezelfde rol en zonder tekengeld 158 minder, 292 meer en één hetzelfde. De duur, de prijs van een optie en het verschuiven van beloning naar premies werken aantoonbaar door. Een vaste korting op alle verlengingen past niet bij deze uitkomsten.

## Wat de clubs werkelijk betaalden

| Proef 68 | Loonkosten | Betaald | Waarvan achterstand uit vorige jaren | Achterstand na afrekening | Naar de boedel |
| --- | ---: | ---: | ---: | ---: | ---: |
| S1 | € 856.430.886 | € 855.745.080 | € 0 | € 685.806 | € 0 |
| S2 | € 908.004.886 | € 908.646.387 | € 685.806 | € 44.305 | € 0 |
| S3 | € 1.047.694.688 | € 1.047.427.422 | € 44.305 | € 311.571 | € 0 |
| S4 | € 1.126.421.325 | € 1.126.287.731 | € 309.435 | € 438.190 | € 6.975 |

[Alle 1.088 clubjaren](looncontrole.csv) sluiten per club op de euro. Geboekt loon plus beginschuld is gelijk aan betaald loon plus eindschuld plus loon dat naar de boedel ging. In S4 nam de boedel van Boavista € 2.136 oude en € 4.839 nieuwe verplichtingen over. Dat geld is op het afrekenmoment niet aan de spelers betaald.

In S4 stijgt het betaalde loon met € 78.860.309. Voor de spelers die in beide jaren bij dezelfde betaler voorkomen vergelijken we het gemiddelde weekloon over het kleinste aantal gewogen weken. Verhogingen kosten € 42.998.697, verlagingen besparen € 16.941.975 en het verschil in gewerkte tijd en huuraandeel kost € 1.336.062. Nieuwe spelers bij die betaler kosten € 306.870.521 en de vertrokken spelers kostten eerder € 255.536.678. Het verschil in betalingstijdstip voegt € 133.672 toe. Het resterende verschil van € 10 ontstaat bij afronding per factuur.

* [Per klasse en selectiegrootte](loonloop.csv) staat dezelfde ontleding bij de club zoals die het seizoen begon. Een club kan later promoveren, degraderen of haar selectie wijzigen.
* [Per contractgeneratie](loongeneraties.csv) staan de contractuele bedragen, weken, huuraandelen en betaalgrenzen. Bij een gezamenlijke factuur en onvoldoende betaling bepaalt de administratie geen individuele voorrang. Daarom staan per generatie het minimum en maximum die met de feitelijke betaling te verenigen zijn. Voor de contracten uit S3 betaalden de clubs in S4 samen tussen € 562.048.999 en € 562.224.578. De maxima zijn niet allemaal tegelijk te behalen.
* Huur wordt in de betreffende periode naar het betaalde aandeel verdeeld. Een gelichte optie verandert de herkomst van de bestaande afspraak niet. Ook korte contracten tussen twee meetmomenten tellen mee. Zo ging de huur van Javier Ruiz in S4 op dag 24 al over in een terugkeer en volgde een verkoop op dag 26. De eerste reguliere momentopname na de opening zou de huur missen. De tussenstanden en loopbaangebeurtenissen bevestigen dat de huurder tot de teruggave 75 procent van € 19.791 per week droeg.

## Herhalen en controleren

De vergelijkingen gebruiken dezelfde bronversie als de opgeslagen wereld en controleren beide programmabestanden. Voor een herhaling is de betreffende map van de duurmeting nodig, met de bijbehorende gebouwde site. De gewone rekenproeven en controles van de hier gepubliceerde tabellen werken ook zonder die grote bestanden.

```bash
python3 tests/loononderzoek49.py
node tools/contractbasis49.mjs "$METING" "$SITE" "$BRON" 1 2 3 4
python3 tools/contractenbron49.py "$METING" "$BRON" 1 2 3 4
python3 tools/contractuitleg49.py "$BRON" "$BRON/uit" 1 2 3 4
node tools/loonboek49.mjs "$METING" "$SITE" "$BRON" 4
python3 tools/loongeneratie49.py "$BRON" "$METING" "$JAARBOEKEN/bronnen" "$BRON/uit"
for jaar in 1 4; do
  for dag in 0 164; do
    node tools/loonkeuze49.mjs "$METING" "$SITE" "$BRON" "$jaar" "$dag"
  done
done
python3 tests/loononderzoek49.py "$BRON/uit"
```

Hier is `BRON` de aparte uitvoermap per proef. `JAARBOEKEN` is de uitvoer van `tools/jaarboeken49.sh`. Voor 2.48 en 35 is alleen seizoen 1 gebruikt, zonder de volledige loonboekhouding. De individuele vergelijking loopt met `python3 tests/loononderzoek49.py "$BRON/uit" basis48` of `proef35` als laatste argument. De compacte tabellen ontstaan met `python3 tools/loonbundel49.py UIT basis48 controle35 controle68` gevolgd door `python3 tools/loonkeuzes49.py UIT basis48 controle35 controle68`. Per proef verwijzen de drie laatste argumenten naar de betreffende bronmappen.

## Onafhankelijke controle op de volgende spelversie

De eerste twee afgesloten jaren uit proef 121 staan [afzonderlijk](controle121/loonloop.csv). De motor heeft SHA-256 `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`. Dit zijn de eerste twee jaren vóór de uitbreiding met cursussen. Ze zijn geen voortzetting van de vier jaar uit proef 68. Bekijk ook de [544 clubafrekeningen](controle121/looncontrole.csv) en de [betaalgrenzen per contractgeneratie](controle121/loongeneraties.csv).

| Jaar | Geboekt spelersloon | Oude schuld | Werkelijk betaald | Open aan het einde |
| --- | ---: | ---: | ---: | ---: |
| 1 | €855.608.912 | €0 | €854.589.685 | €1.019.227 |
| 2 | €903.589.779 | €1.019.227 | €904.595.595 | €13.411 |

Van de €50.005.910 meer aan betalingen in het tweede seizoen kwam €2.025.043 door het verschil in de jaarlijkse afwikkeling van schulden. In het eerste jaar bleef €1.019.227 open. In het tweede werd deze oude schuld helemaal betaald en bleef €13.411 van het nieuwe loon open. Bij de loonbedragen per contractgeneratie moet de oude schuld dus apart bij de betaalgrenzen van dit jaar worden opgeteld.

Bij de spelers met dezelfde betaler steeg het vaste loon voor de vergelijkbare weken bij een deel met €16.254.869 en daalde het bij anderen met €16.615.317. Minder resterende weken bij dezelfde betaler verklaren nog eens −€52.634.395. Nieuwe betaalrelaties telden op tot €213.179.786 en de weggevallen relaties tot −€112.204.079. De som sluit na de afronding per loonboek. Een stijging van de totale loonsom kan hier samengaan met een kleine nettoverlaging bij de blijvers.

Bij de [verlengingen](controle121/loonoverzicht.csv) daalde het vaste jaarbedrag voor 1.055 spelers bij dezelfde werkgever in jaar één samen met €12.807.808. In jaar twee steeg het voor 890 arbeidsrelaties met €59.025.408. De groepen zijn per jaar bepaald. De beide richtingen vragen een eigen beoordeling van de [rol, duur en beloning](controle121/loonverschil.csv) naast de [openingslonen](controle121/beginlonen.csv).
