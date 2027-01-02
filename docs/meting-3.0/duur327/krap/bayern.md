# Waarom Bayern de zevende speler uitleende

**Op de beslisdag ging Bayern van acht naar zes.** De nummer zeven met rating 69 kwam pas drie dagen later. Het risico van twee verhuringen op één dag was zichtbaar en de club liet beide doorgaan. De [herhaling van de markt](bayern.json) gaat tot dag 17 van seizoen 2 in `f5e7e4cf`. Het [vervolg](bayern-vervolg.json) komt uit de afzonderlijk bewaarde loopbaan.

## Wie bleef er over?

| Dag | Besluit | Bedrag | Resterende sterktes vanaf plaats vijf |
|---|---|---:|---|
| 0 | Begin met tien eigen spelers | | 90, 90, 89, 87, 85, 85 |
| 2 | Felix Schneider verhuurd aan een Tsjechische club | € 225.000 | 90, 90, 89, 87, 85 |
| 12 | Matthias Pichler verkocht aan Manchester City | € 24.299.000 | 90, 90, 89, 87 |
| 13 | Ermedin Dedić verhuurd aan VfB Stuttgart | € 1.061.000 | 90, 90, 87 |
| 13 | Julian Weber verhuurd aan Aston Villa tot dag 86 | € 2.276.000 | 90, 90 |
| 16 | Moussa Thomas gekocht | € 3.726.000 | 90, 90, 69 |

De bedragen zijn de geregistreerde sommen, los van termijnen en salaris. Na Webers vertrek telde Bayern nog zes spelers van 90 tot 98. Bij één uitvaller bleef het verschil bij nummer vijf klein. Bij twee uitvallers was er tot de aankoop van Thomas geen volwaardig vijftal en daarna een grote terugval mogelijk. Er stond vóór de inschrijving geen wedstrijd op het programma.

## Twee beslissingen op dezelfde dag

Aston Villa gaf eerst de voorkeur aan Dedić. Stuttgart won de gelijktijdige afweging. De waarderingen van speler en verhuurder samen waren 3,056 voor Stuttgart en 2,979 voor Villa. Bij de [nieuwe afweging](../../../../src/world/deals/verhuur.js#L242) voor Weber telde Bayern de eerdere verhuring mee. Zijn geraamde minuten thuis stegen van 19 naar 25. Het extra risico voor de bank steeg van nul naar 0,398. De waardering van de behoefte thuis ging van 0,254 naar 0,997. Dat woog voor 0,499 tegen de verhuur door het eenzijdige terughaalrecht. Die halvering is een modelkeuze. Een terugkeer vraagt ook restitutie.

| Bijdrage aan Bayerns instemming | Dedić | Weber |
|---|---:|---:|
| Extra verwachte minuten | +0,503 | +0,427 |
| Loon overgenomen door de huurclub | +0,141 | +0,070 |
| Ontwikkeling gesteund door een inzetdoel | +0,235 | +0,216 |
| Belang bij latere contractjaren | +0,358 | 0 |
| Gemiste minuten thuis | −0,016 | −0,003 |
| Kosten van het opzegrecht | −0,019 | −0,019 |
| Benodigde dekking | −0,173 | −0,499 |
| Subtotaal | +1,030 | +0,193 |
| Huursom | +0,132 | +0,438 |
| Totaal | +1,162 | +0,630 |

De grens voor Bayern is nul. De tabel herleidt de beslissing uit `offer27` van deze versie. In `preference42` wordt de huursom voor de onderlinge vergelijking gedeeld door de feitelijke resterende loonsom. Bij de eerste instemming wordt gedeeld door de waarde van de dienstverlening. De twee uitkomsten tellen op verschillende momenten. De eerder verhuurde Dedić speelde in seizoen 1 bij Aston Villa, Weber bij een andere Duitse club. Het vertrouwen van Bayern in Villa was 0,395 en er was geen formele samenwerking tussen de betrokken clubs.

## Wat kan Bayern zich veroorloven?

Bayern had bij de bespreking over Weber € 30.973.209 in kas, zonder noodverkoop. Villa nam 50% van € 29.500 per week over gedurende 22 geraamde loonweken. Bij Dedić droeg Stuttgart het hele loon van € 30.000 per week. Vier controles op dezelfde toestand vóór ondertekening geven bij Weber de volgende uitkomst.

- Zonder huursom blijft +0,193 over. Zonder terughaalrecht, mét huursom, resteert +0,150. Zonder beide resteert −0,287 en weigert Bayern.
- Als alleen het doel vervalt, blijft +0,414 over. De bereidheid van de speler, de verhuurder en de huurclub blijft in dit geval positief.
- Een test met Gjasula op vier vaardigheden van 69 houdt dezelfde zeven namen en lonen. Weber kan dan thuis 138 minuten verwachten in plaats van 25. Het nieuwe voorstel bevat ook geen terughaalrecht meer. Bayern weigert dat voorstel bij −0,249. De eigen kwaliteit werkt dus door via speelminuten en voorwaarden. Het verschil met de vijfde speler blijft nul. Het risico van een tweede zwakke wissel wordt niet afzonderlijk in ratingpunten geprijsd.
- Weber telt bij Villa voor 88 in het rapport en feitelijk voor 87. Aan de onderkant van hetzelfde rapport daalt de inschatting naar 86, het doel naar 52% en Villa's score van 1,528 naar 0,561. Wijzigen van alleen zijn verborgen plafond naar 99 verandert de afweging niet. De prijs van de werkelijke huur blijft in de huurdersvergelijking staan. De verhuurder herwaardeert zijn eigen voorstel.

Het plan vóór vertrek streefde bij Bayern naar 7,76 spelers. Het naderende tekort was zichtbaar. Op dag 17 zou terughalen van Weber € 2.172.545 restitutie kosten, van Dedić € 1.038.896. Beiden speelden bij hun huurclub. Weber keerde op dag 86 terug, met 752 van 900 minuten bij 66% beloofd. In het hele seizoen kwam hij tot 775 clubminuten. Thomas bleef op nul. Dedić speelde in Stuttgart 1.710 van 1.710 minuten bij 78% beloofd. **De verhuur is uit Bayerns positie te verdedigen.** De laatste aankoop verdient een aparte beoordeling als verzekering of als investering in een 19-jarige.

## Wat kost de volgende huur aan eerdere huurders?

De onderstaande raming gebruikt dezelfde wedstrijden direct vóór de nieuwe handtekening. Alleen de nieuwe speler wordt toegevoegd. De kolom met de echte vier vaardigheden is een controle achteraf. Een club beschikt over het scoutrapport. De uiteindelijke kalender kan extra wedstrijden bevatten.

| Al gehuurd | Doel | Zonder nieuwe speler | Met nieuw rapport | Met werkelijke vaardigheden | Beschikbare minuten in de raming |
|---|---:|---:|---:|---:|---:|
| Bakambu bij Villa | 66% | 717 | 610 | 628 | 810 |
| Wilson bij Villa | 68% | 758 | 691 | 703 | 810 |
| Stevens bij Villa | 30% | 330 | 174 | 192 | 810 |
| Danso bij Stuttgart | 65% | 502 | 151 | 151 | 1.530 |

Bij Stevens verandert de haalbaarheid door Weber. Villa accepteert het risico. De eerder beloofde percentages van Bakambu, Wilson en Stevens liggen al onder de verwachtingen van hun rollen van 69%, 69% en 32%. Als de drie huurdoelen verdwijnen blijft de berekende druk daardoor gelijk. Een minuut kan beide afspraken tegelijk dekken. Voor gemiste kansen en beloften samen wordt 0,370 afgetrokken. Stevens keerde op dag 84 na 86 van 900 minuten terug. Bakambu en Wilson haalden beide hun doel.

## Waarom kreeg Danso 65%?

[De eerste voorstellen op dag 12](danso.json) zijn apart vastgelegd. De scout van Stuttgart schatte de vier vaardigheden op 78, 85, 80 en 84. Feitelijk waren ze 75, 81, 76 en 83. Het rapport gaf 82 en een plek bij de beste vijf in alle 17 wedstrijden, met een raming van 1.200 minuten. Met de echte vaardigheden is het niveau 79, buiten de eerste vijf, met 502 minuten. Daarmee verwachtte Danso nog steeds meer dan de 227 minuten bij Lazio. Na de komst van Dedić kwam de raming onder die 227. Uiteindelijk speelde Danso 245 van 1.710 minuten. Het eerste optimisme en de verdringing op de volgende dag dragen allebei bij.

**De voorzichtigere toezegging is meetbaar.** Bij dezelfde gesprekken, huursom en loonverdeling in `4727f257` daalt het doel voor Danso naar 61% en voor Stevens naar 24%. Bij uitzetten van uitsluitend de marge in het nieuwe voorstel komen de oude 65% en 30% terug. De onderkant van Danso's rapport is 80 en levert 48,8% geraamde speeltijd op. Van de oorspronkelijke wens van 64,7% gaat 24,7% van het verschil met die 48,8% af, gegeven Stuttgarts risicobereidheid van 0,753. Daardoor blijft de toezegging boven wat de speler zelf verwacht. Alleen met de werkelijke vaardigheden in het dossier valt het doel terug naar 23%, veranderen de rechten en weigert de speler dit voorstel. Het verborgen plafond op 99 zetten heeft geen effect. Een andere versie kan eerder al andere spelers hebben gekozen. De controle betreft uitsluitend deze twee aanbiedingen.

## Herhalen

Het [meetscript](../../../../tools/bayern327.mjs) draait de markt met de eerste rekenkern op het herstelpunt van seizoen 2, startwaarde 23901, dag nul. Dag 0 en 17 sluiten aan bij alle 272 kassen en selecties, de inzetbaarheid, alle afgesloten huren en de omvang van de opslag in bytes. Het observeert de besluiten in een tijdelijke testmodule. Alle varianten draaien pas na afloop op kopieën van het moment vóór ondertekening. In de JSON zijn financiële bedragen in duizenden euro's. De [herbeoordeling](../../../../src/world/loans.js#L644), [toezegging](../../../../src/world/loans.js#L708) en [minutenverdeling](../../../../src/world/recruitment.js#L1013) zijn terug te vinden in de bron. Gebruik voor exacte herhaling de aangegeven versies.

```sh
d=../scratch/controle327
uit=docs/meting-3.0/duur327/krap
SSL_SITE="$d/kracht/dist/site" node tools/bayern327.mjs "$d/hervatting/f5e7e4cf/2-0.v8.gz" "$d/huidig" "$d/slot329/dist/site" "$uit/danso.json" > "$uit/bayern.json"
node tools/bayern327.mjs vervolg "$d/huidig" > "$uit/bayern-vervolg.json"
```
