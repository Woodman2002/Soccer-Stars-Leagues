# Waarom Aston Villa nog een vierde speler huurt

In seizoen 1 van proef 327 huurt Villa een specialist voor de bank. Bij de keuze staan zeven spelers klaar. De club rekent op meer werk door wissels, uitval en rust. Ole Hagen krijgt daardoor een hoge waardering voor zijn rol als reserve. Met dezelfde raming van zijn speelminuten en een precies gedekte groep van zeven wordt de huur oninteressant. De uiteindelijke 61,53 minuten zijn voor € 1.644.000 een mager resultaat. Eén slechte afloop bewijst geen algemene fout.

## Herhalen

Gebruik [villahuur328.mjs](../../../../tools/villahuur328.mjs) vanaf de projectmap met Node 24.22.3 en de ongewijzigde bestanden van huurloop49. De eerste stap is de enige marktsimulatie. De tweede leest het resultaat en de bewaarde metingen van het seizoensslot en de volgende opening. Beide schrijven alleen naar standaarduitvoer. Vergelijk met [zomer.json](zomer.json) en [vervolg.json](vervolg.json).

```sh
export SSL_SITE=../scratch/controle327/definitief
proef=../scratch/controle327/nieuw
node tools/villahuur328.mjs "$proef" > /tmp/villa-zomer.json
node tools/villahuur328.mjs "$proef" vervolg /tmp/villa-zomer.json > /tmp/villa-vervolg.json
cmp /tmp/villa-zomer.json docs/meting-3.0/duur327/villa/zomer.json
cmp /tmp/villa-vervolg.json docs/meting-3.0/duur327/villa/vervolg.json
```

De meting gebruikt de worker met SHA-256 `8ad180ca40a5cf5b6df0bdce7bac9dd773f9e3b80abe49db50ceeacc6b0650f0`. De waarnemers lezen lokale variabelen van die bron in het geheugen. Geen extra contacten, biedingen of wijzigingen aan de spelbestanden. Start met `createWorld(null,23901)`, `exact=true` en `perHalf=20`. Geen trainers- of eigenaarsbevoegdheid. Drie keer `advance(w,{until,stop:false})` met achtereenvolgens 16, 18 en 26. De peilingen op dag 0, 17, 19 en 27 kloppen voor alle 272 clubs op kas, geordende spelers-ID's en inzetbaarheid. De huurbewegingen, hash van gespeelde uitslagen en lengte van de opgeslagen wereld kloppen ook. De lengte is geen hash van alle interne gegevens.

## De acht huurbewegingen

Alle vertrokken spelers behoorden bij opening tot Villa. De club verkocht niemand. De kolom loon geeft het aandeel voor de club die de speler **inhuurt**. Bedragen in de gegevensbestanden zijn in duizenden euro's. De minuten rechts zijn werkelijk gespeelde clubminuten bij de huurder tot en met het einde van seizoen 1.

| Dag | Speler | Villa | Andere club | Huursom | Loon | Afspraak | Minuten / beschikbaar |
|---:|---|---|---|---:|---:|---:|---:|
| 4 | Morgan Wood | in | Arsenal | € 0 | 0% | 77% | 1.409,68 / 1.440 |
| 5 | Hamdi Fahmy | uit | Newcastle United | € 737.000 | 0% | 78% | 1.690,97 / 1.710 |
| 8 | Anass Cherif | uit | Tottenham | € 1.216.000 | 75% | 79% | 1.390,93 / 1.530 |
| 9 | Ermedin Dedić | in | Bayern München | € 291.000 | 100% | 73% | 1.357,99 / 1.440 |
| 13 | Désiré Robert | in | Paris Saint-Germain | € 4.152.000 | 100% | geen | 1.440 / 1.440 |
| 14 | Juan Pablo Romero | uit | VfB Stuttgart | € 719.000 | 75% | 79% | 1.350 / 1.350 |
| 16 | Henrik Andreassen | uit | externe werkgever extARG | € 502.000 | 50% | niet vastgelegd in de peiling | externe raming 603,10 |
| 19 | Ole Hagen | in | Manchester City | € 1.644.000 | 0% | 7% | 61,53 / 1.440 |

De eerste drie uitgaande dossiers ramen in het keuzemoment voor Fahmy 1.139 tegen 105 minuten bij Villa, Cherif 1.186 tegen 469 en Romero 1.234 tegen 151. Verhuur geeft deze drie werkelijk veel speeltijd. Cherif krijgt onderweg nog een aanvullende afspraak van 84% en komt daarna aan 98,0%. Andreassen verlengt op dag 0 van één naar twee jaar voor € 8.300 per week. Zijn verhuur loopt via de aparte buitenlandse afhandeling in [abroad.js](../../../../src/world/abroad.js), bevestigd in `externalFlows42`. De externe werkgever neemt € 4.150 per week op zich. Het spel bewaart voor deze club een schatting van de inzet. Daar hoort geen binnenlands percentage bij.

De eerste drie aanwinsten beginnen ieder alle zestien duels. Hun werkelijke niveaus zijn 89, 87 en 92. Het gemiddelde van de beste vijf van Villa gaat van 85,6 bij opening naar 88,4 na de markt. Na Dedić en Robert laat Villa nog twee eigen spelers vertrekken. Dat brengt de bezetting vóór Hagen terug van negen naar zeven. Alle vier inkomende huren samen leveren 4.269,20 van 7.200 clubminuten, ofwel 59,29%. Geen van de zeven binnenlandse dossiers betreft een partner.

## Wat de markt op dag 19 bood

In [recruitment.js](../../../../src/world/recruitment.js) en [deals/verhuur.js](../../../../src/world/deals/verhuur.js) delen koop en huur de beschikbare contacten. In de geregistreerde zoekronde van Villa komen 166 unieke namen voor. Van 124 dossiers die tot de betalingskeuze komen bereiken er vier de inhoudelijke toets na de prijsstap. Florian Fuchs valt af op strategie. De drie transfervrije spelers hebben al een negatieve sportieve score. De overige 120 bereiken die laatste toets niet. De kleine lijst `buys` in het bestand toont een selectie. De cumulatieve tellers van `calls` zoals `looked` gelden voor de markt als geheel. Alleen `seen`, de keuzelijsten en de eigen betaal- en bezettingsgegevens in die reeks zijn hier per club gebruikt.

Hagen is bij Villa bekend en zit in de contacten van deze dag. De koopvraag bedraagt € 6.921.000, de openingspoging € 3.315.000 en Villa's plafond € 4.727.000. Er komt geen aanvaard koopvoorstel voor Hagen, ook geen gespreide koop die de verdere toets haalt. De precieze eerste reden in `payment42` is niet vastgelegd. De uiteindelijke lijst met koopalternatieven is leeg. Hagen, Christoph Gruber en Nathan Vincent komen in een huurgesprek. Alleen Hagen komt op de korte lijst. De latere hercontrole van Hagen is hetzelfde dossier.

Zonder prijsopgave komen koop en huur bij Hagen beide uit op 4,526 voor de reservefunctie. Alleen koop krijgt in de gewone bijdrage nog +0,251 voor opvolging. Bij een haalbaar koopbod weegt `strategy42` bovendien de verwachte inzet, de contractduur, de kosten van ongebruikte spelersrechten en de geschatte verkoopbaarheid mee. Voor een gewone huur zonder optie eindigt die horizon bij terugkeer. De verdere vergelijking van juist deze twee pakketten komt in het spel niet tot stand doordat de koop al op de prijsstap strandt. Deze casus geeft dus geen bewijs dat een haalbare koop onterecht van huur verloor.

De huurder wil betalen voor een reserve. De speler en Manchester City wegen zelfstandig zijn mogelijkheden af. [loans.js](../../../../src/world/loans.js) gebruikt in `pathway42` hun kennis van zijn eigen kwaliteiten. Thuis verwacht de speler 107,26 minuten, bij Villa 246,07 op een vergelijkingsbasis van 1.350. Zijn voorkeur eindigt op +0,0715. De eigenaar waardeert het sportieve en contractuele pakket aanvankelijk op −0,2310. De vergoeding maakt instemming mogelijk en de uiteindelijke vergelijkingsscore van de eigenaar is +0,1160. Beide clubs hebben opzegrecht. De 7% is een afgesproken doel. Een tegenvallende tussenstand leidt niet automatisch tot opzegging.

## Hoe de bank de doorslag geeft

De groep telt op de eerstvolgende wedstrijddag zeven beschikbare spelers. Rond de eerste twee geplande wedstrijden op dagen 27 en 34 verwacht de club vijf basisspelers, 1,569 wissels, 1,063 voor uitval en 0,501 voor rust. Dat geeft een behoefte van 8,133 en een tekort van 1,133. De basis voor de eerstvolgende inschrijving is al acht. Het bestuur kent vier latere terugkeerders. Een afzonderlijke raming van continuïteitsrisico geeft 7,375 verwacht tegenover 7,631 gewenst volgend jaar. `coverPlan42` gebruikt het grootste tekort. Bij deze tijdelijke huur telt opvolging voor volgend jaar voor nul.

Het scoutsoordeel is 83 met vertrouwen 76 en een marge van twee per eigenschap. De vijfde basisspeler heeft niveau 87. Zes spelers gaan Hagen voor in de inschatting. De gewone sportieve bijdrage is −2,254. `recruitScore` kiest de grootste van die bijdrage en de reserveberekening. De twee tellen niet op.

| Berekening | Uitkomst |
|---|---:|
| Rol als reserve bij het geraamde tekort | +1,767 |
| Stijl met precisie 95 tegen eigen 83 en extra speelklokbijdrage | +2,328 |
| Inzetbaarheid bij belasting 1 | +1,400 |
| Relatief betaalbaar geschat loon | +0,631 |
| Vaste correctie | −1,600 |
| Waardering reserve | **4,526** |
| Twee plaatsen voorbij de eerste vijf | −0,800 |
| Belangstelling | **3,726** |

De club verwacht 10,12% speelminuten tegen 19% als referentie voor een gewone reserve. Het niet benutte deel van die rol is 46,74%. Met één eerdere wissel en de geraamde open ruimte resteert een inzetfactor van 0,781. De kostendruk op de beschikbare middelen is 0,254. De correctie voor onbenutte dienst is 0,753. `tenant42` neemt de hoogste van die twee en verzwaart die met de financiële voorkeur. De resterende correctie voor verdringing, bestaande rollen en afspraken is 0,0646. Er is geen extra toeslag voor een mogelijke doorverkoop. De controle in `vervolg` reconstrueert de exacte afgeronde score van **+1,491** uit de afzonderlijke componenten.

De score is gevoelig voor twee keuzes. Het gewone sportieve oordeel vergelijkt precisie 95 met de beste waarde 92 uit de basis. De reservewaardering vergelijkt 95 met Hagens eigen 83. Het isoleren van alleen die hele stijlpost, inclusief de klokbijdrage, verandert de uitkomst van +1,491 naar −0,327. Bij een direct tekort krijgt de reservetak ook geen afzonderlijke korting voor de onzekerheid van het rapport. De lagere schatting wordt in `recruitScore` alleen aanvullend beoordeeld wanneer er geen direct tekort is en de groep van zeven gedekt is.

| Gevoeligheid op de bewaarde kopie van het keuzemoment | Minutenraming | Huurwaardering |
|---|---:|---:|
| Werkelijk gebruikt rapport | 10,12% | +1,491 |
| Zelfde rapport met alle vier eigenschappen twee lager | 1,92% | −1,891 |
| Werkelijke vier eigenschappen bij gelijke overige voorwaarden | 18,23% | +2,940 |
| Alleen druk volgende zomer verwijderd | 10,12% | +1,491 |
| Alleen algemene selectiedruk nul, direct tekort behouden | 10,12% | +1,423 |
| Precies twee wissels, geen uitval of rust, zeven plaatsen gedekt | 10,12% | −1,118 |

Dit zijn herwaarderingen na afloop van de markt met hetzelfde contract en dezelfde afspraken. Er zijn geen alternatieve spelers getekend. De werkelijke kwaliteiten leveren ex ante juist méér voorziene inzet op. Een te optimistisch scoutsoordeel over Hagens kwaliteiten verklaart de slechte afloop dus niet.

## Uitgaven en afrekening

De hoge huursom bevat in dit geval vrijwel het hele resterende salaris. Met € 21.500 per week en 46⅓ weken resterend gaat het om € 996.166,67. De club kan dezelfde dienst voor € 648.000 en het volledige resterende loon huren. Afronding van de huursom op duizendtallen geeft de gekozen vorm € 166,67 voordeel. De betaaltoets accepteert beide vormen. De volgende bedragen zijn zonder eventuele latere koop.

| Loonaandeel Villa | Gewone huursom | Som inclusief loon | Huursom met optie | Score zonder / met optie |
|---:|---:|---:|---:|---:|
| 100% | € 648.000 | € 1.644.166,67 | € 1.324.000 | 1,49105 / 1,32091 |
| 75% | € 897.000 | € 1.644.125,00 | € 1.573.000 | 1,49109 / 1,32093 |
| 50% | € 1.146.000 | € 1.644.083,33 | € 1.822.000 | 1,49112 / 1,32096 |
| 0% | € 1.644.000 | € 1.644.000,00 | € 2.320.000 | 1,49119 / 1,32101 |

De koopoptie kost € 676.000 extra voor de huur en bij uitoefening nog € 6.921.000. Er wordt geen optie of verplichte koop ondertekend. De kas gaat bij de transactie van € 4.757.751 naar € 3.113.751. De jaarrekening bevat exact € 6.087.000 voor de vier inkomende huren en € 3.174.000 ontvangen voor de vier uitgaande huren. Het loon ten laste van Villa wordt voor alle spelers samen voor € 12.854.708 geboekt en betaald. De jaarmutatie inclusief alle andere opbrengsten en lasten is −€ 305.507. De kas sluit op € 5.255.205 zonder schuld of achterstand. Geen aanwijzing voor een tweede afschrijving van Hagens huursom. De correctie voor ongebruikte inzet beïnvloedt de keuze en is geen boeking.

## Wat er na de markt gebeurde

Hagen speelt op dag 41 cumulatief 22,77 van 180 minuten en op dag 69 nog 51,51 van 540. Op dag 97 is dat 54,59 van 900. Hij eindigt met vier invalbeurten op 61,53 van 1.440 minuten, ofwel **4,27%**. De afspraak komt bij het werkelijke aantal duels overeen met 100,8 minuten. De huur kost achteraf circa € 26.718 per gespeelde minuut. Internationale minuten tellen hiervoor niet mee. De sterkte blijft 84. Bij opening van seizoen 2 staat hij met twee contractjaren weer bij Manchester City. Die club bewaart voor Villa één negatieve ervaring in `loanLinks27`, met gewogen som −0,0798 en gewicht 0,8928. De invloed daarvan neemt af met de tijd.

Harry Fletcher, de eigen speler die in de raming achter Hagen komt, speelt geen minuut. De club geeft ook de eigen jeugdspeler Serhiy Kuzmenko van niveau 66 in dit seizoen een contract. Hij verschijnt in de selectie tussen de peilingen van dag 55 en 69 en krijgt evenmin minuten. De eerste lichting wordt op dag 1 bekend. De komst van deze jeugdspeler als prof staat op dag 19 nog niet vast. De selectie bij de volgende opening bevat exact de acht oorspronkelijke spelers plus Kuzmenko. De nieuwe lichting bevat dan één leerling van niveau 60. De negen eigen profs zijn inzetbaar. Twee eigen spelers, Davies en Fletcher, vragen dan om een transfer. De gegevens bewijzen niet welke minuten zij zonder Hagen hadden gekregen.

Een nuttige vervolgvraag is of de reservewaardering bij vergelijkbare huurspelers vaak een specialisme beloont dat een eigen wissel al voldoende dekt. Daarvoor moet de betreffende kwaliteit naast de kwaliteiten van die wissel en de andere eigen spelers worden gelegd. Dit geval geeft op zichzelf geen aanleiding voor een maximum aan huurspelers of een vaste plaats voor een jeugdspeler.

## Brede controle van seizoen 1

De aanvullende stap leest de transacties en maakt alleen de startwereld aan om de oorspronkelijke kwaliteiten en speelstijlen te kennen. Er loopt geen extra markt of wedstrijd. [breed.json](breed.json) bevat per speler de brongegevens, de uitkomst en de vergelijking. De stappen `vervolg` en `breed` zijn tweemaal gedraaid met byte voor byte dezelfde uitvoer.

```sh
export SSL_SITE=../scratch/controle327/definitief
proef=../scratch/controle327/nieuw
node tools/villahuur328.mjs "$proef" breed > /tmp/villa-breed.json
cmp /tmp/villa-breed.json docs/meting-3.0/duur327/villa/breed.json
```

**Alle 96 inkomende zomerhuren.** Dit zijn de spelers die bij de 272 speelbare clubs op dag 27 gehuurd waren. Een buitenlandse huurder van een vertrokken speler valt hierbuiten. Voor 80 huurspelers geeft het seizoensslot de minuten. Voor de overige zestien levert de vastgelegde afsluiting de inzet tijdens de huur. De controle gebruikt werkelijke beschikbare minuten, dus een vroeg beëindigde huur wordt alleen over zijn eigen looptijd beoordeeld. Er zijn 89 positieve doelen waarvan er twaalf gemist worden. De zeven andere huurspelers hebben geen positief doel. Alleen Hagen en Sosa komen onder de referentie van 19% voor een gewone reserve. Dat zijn ook de enige twee met een doel boven nul en onder 19%.

**Selecties bij het tekenen.** Neem per club de eigen spelers op dag 0. Verwerk de eerste 308 transacties van het seizoen in volgorde, inclusief de externe markt. Breng de doorgestroomde jeugd apart in kaart. De overige spelers-ID's komen voor alle 272 clubs bij sluiting precies overeen met de peiling op dag 27. Voor zeven van de 96 huren staat bij de eerstvolgende peiling op dag 17, 19 of 27 een nieuwe jeugdspeler onder contract en ontbreekt het exacte moment. Die zeven blijven buiten de vergelijking van de oorspronkelijke concurrentie. Ze speelden ieder meer dan 98% van hun beschikbare minuten. Voor 89 dossiers is de vergelijking bij aankomst mogelijk. Zes daarvan hebben op dag 27 alsnog extra jeugd waarvoor de oorspronkelijke kwaliteiten ontbreken. Daardoor blijven voor de vergelijking tussen beide momenten 83 dossiers over.

**Wat een plaats in de rangorde betekent.** Gebruik `recruitmentNeed` en `marginal42` met de spelers bij aankomst, de kwaliteiten en het beleid van de nulstand en belasting 1. De eerste wissel is nummer zes vóór de komst. De sterkste eigen reserve is de beste op de gevraagde eigenschap van alle eigen spelers buiten de vijf. Het sterkste basislid mag een eerdere huurling zijn. Eerder gehuurde spelers blijven concurrenten en worden van de eigen reserves onderscheiden. Voor de verdeling van vijf spelersplaatsen gebruiken we `allocation42`. De som van de aandelen wordt bij elke vergelijking gecontroleerd. De twee procentuele ramingen hieronder zijn voor die gestandaardiseerde groep. De andere clubs hebben geen volledig bewaarde momentopname van hun eigen rapport, toekomstige afwezigheid, speelkalender en inschatting van de speelminuten. Alleen het eerdere keuzemoment van Villa is bij de markt zelf gemeten.

| Speler en club | Rang bij komst → sluiting | Raming bij komst → sluiting | Doel | Werkelijk | Gevraagde eigenschap | Speler / eerste wissel / beste eigen reserve |
|---|---:|---:|---:|---:|---|---:|
| Borja Alonso, Mallorca | 6 → 6 | 43,0% → 43,0% | 68% | 22,55% | kracht | 75 / 69 / 73 |
| Ole Hagen, Aston Villa | 7 → 7 | 17,9% → 17,9% | 7% | 4,27% | precisie | 95 / 86 / 86 |
| Raúl Sosa, Werder Bremen | 6 → 7 | 16,1% → 3,1% | 10% | 0% | kracht | 77 / 71 / 71 |
| Unai Herrera, Santa Clara | 6 → 6 | 51,1% → 51,1% | 76% | 27,86% | massa | 69 / 71 / 73 |
| Jesús Moreno, Rayo Vallecano | 4 → 6 | 95,7% → 65,8% | 75% | 52,31% | kracht | 84 / 75 / 75 |
| Allan Correia, Estoril | 5 → 6 | 91,3% → 64,9% | 72% | 60,42% | precisie | 63 / 58 / 67 |
| Kai Hofmann, Arouca | 5 → 7 | 57,7% → 24,2% | 68% | 28,77% | massa | 62 / 65 / 65 |

Bij aankomst vallen vier van 89 buiten de eerste vijf. Alle vier missen hun doel. Binnen de vijf missen acht van de 78 positieve doelen. Bij marktsluiting vallen zeven van 83 buiten de vijf. Deze zeven missen allen hun doel. Van de 76 binnen de vijf zijn er 69 met een positief doel waarvan vier gemist. De resterende gemiste afspraak buiten de groep van 83 betreft Tiago Costa. Voor een rustige en zware kalender zijn de rangnummers bij aankomst apart getoetst met respectievelijk belasting 0 en 2 en vermoeidheid 0 en 0,5. Bij 80 van 89 blijft het nummer gelijk. Van de vier oorspronkelijke reserves kan Herrera daarbij vijfde worden. Bij slechts 42 van 89 blijven ook de gevraagde eigenschap én de identiteit van de eerste wissel en de eerste eigen wissel gelijk. Bij Hagen en Sosa verschuift de gevraagde eigenschap onder de zware aanname naar conditie.

### Is de bonus voor speelstijl de oorzaak?

De vergelijking met een eigen wissel kan de score veranderen. Van de vier reserves bij aankomst hebben alle vier een positieve stijlpost, maar alleen Herrera heeft geen betere waarde op de gevraagde eigenschap dan de eigen wissel. Bij hem levert die post slechts +0,048 op door de klokbijdrage. De twee minst gebruikte spelers hebben juist een aantoonbaar specialisme ten opzichte van de eigen bank. Een vergelijking met alleen de bank zou hun voordeel verkleinen. Het verschil blijft bestaan.

Voor Hagen is de uitwerking exact te berekenen met zijn oorspronkelijke rapport. Zijn eigen 83 als referentie vervangen door de 86 van de eerste wissel George Thompson geeft een eindscore van +1,046 in plaats van +1,491. De beste van **alle** eigen spelers scoort ook 86 op precisie. Vergelijken met de beste waarde van 92 uit de basis geeft +0,156. Bij deze drie berekeningen veranderen alleen de referentie van de stijlpost en de daaruit volgende score. Voor een volledige nieuwe marktkeuze zouden ook de andere kandidaten opnieuw beoordeeld moeten worden. De volledige stijlpost weglaten zou deze transactie onder nul brengen. Dat zou ook de reële meerwaarde van het specialisme wegnemen.

### Wat latere transacties veranderen

- Werder huurt op dag 21 Raúl Sosa van niveau 70 voor € 258.000. Drie dagen later volgt Fabian Maier van niveau 77 voor € 239.000. Maier speelt alle 1.440 beschikbare minuten. Sosa speelt er nul. Het aandeel van Sosa zakt al in de gestandaardiseerde raming van 16,1% naar 3,1%.
- Kai Hofmann krijgt bij Arouca na zijn komst Rhys Stevens en Lewis Thompson voor zich. Bij Rayo komen na Jesús Moreno nog Florian Klein en Salvatore Santoro. Estoril koopt na Allan Correia ook Tom Wilson. Bij alle drie de eerdere huurspelers zakt de raming tot onder de afspraak of verder eronder.
- Villa trekt na Hagen in deze markt niemand meer aan. Zijn lage inzet kan dus niet door een latere zomeraankoop worden verklaard. Eerdere huurling Dedić eindigt op een gestandaardiseerde raming van 68,6% bij een doel van 73%. Hij speelt werkelijk 94,3%. Een vaste afwijzing op basis van zo'n raming zou ook geslaagde combinaties blokkeren.

**Beoordeling.** De sterkste aanwijzing uit deze kleine groep is de plek ten opzichte van de andere spelers bij sluiting. De vergelijking ondersteunt een gerichte toets van de verwachte inzet bij een volgende transactie en de prijs van een weinig gebruikte specialist. In het spel bestaan al correcties voor verdringing, gebroken afspraken en ongebruikte inzet. Of die in een ander dossier te zwak zijn vereist diens eigen marktbesluit. Deze ene zomer rechtvaardigt geen vaste ranggrens, geen verplichte inzet en geen automatische huurstop.
