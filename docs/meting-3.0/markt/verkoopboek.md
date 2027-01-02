# Wat kwam er echt in de clubkas?

De zes jaren van proef 121 sluiten voor FC Volendam, Willem II en Boavista op de euro aan. In de verkooppost van Volendam in seizoen 6 zit één verhuur van € 81.000 en één verkoop van € 3.000. Het bedrag van € 84.000 staat al in de rekening. De terugkeer van de verhuurde speler bracht geen geld op.

## Volendam, Oliveirense en Vitesse

| Moment in seizoen 6 | Verkoop en verhuur bij Volendam | Aankoop en huur bij Oliveirense | Aankoop en huur bij Vitesse |
|---|---:|---:|---:|
| Ochtend 17 | € 81.000 | € 81.000 | € 0 |
| Ochtend 27 | € 84.000 | € 81.000 | € 3.000 |
| Ochtend 164 | € 84.000 | € 81.000 | € 3.000 |

Dit zijn de cumulatieve boekingen van elke club. Iedere regel is een volgende waarneming van dezelfde transacties.

- **Riechedly Floranus** vertrok op dag 5 voor een half seizoen naar Oliveirense. Het huurcontract vermeldt € 81.000, het volledige loon voor de huurder, geen koopoptie en geen boete. In het veld `rights` betekent 1 dat de uitlener de speler voortijdig mag terughalen en 2 dat de huurder hem mag terugsturen. De opgeslagen 3 geeft beide partijen dat recht. Bij eerder vertrek zou de resterende huursom worden verrekend. In zijn spelersgeschiedenis staat op dag 86 een normale terugkeer voor nul euro, met 720 van de 720 beschikbare minuten.
- **Lander Laurent** ging op dag 26 naar Vitesse. Het dossier van Volendam noemt € 3.000 aan transfersom. Bij Vitesse staat dezelfde € 3.000 bij aankopen. Het contract loopt twee jaar tegen € 56 per week. Op de ochtend van dag 27 stond Floranus nog ingeschreven bij Oliveirense.

## Jaarrekeningen van de drie clubs samen

Bedragen in euro's. Aankopen en verkoop omvatten de bijbehorende huursommen. Termijnen en promotiebetalingen staan apart. Een positieve correctie op een nog te betalen aankoopsom voorkomt dat de volledige prijs nu al uit de kas verdwijnt. `Afboeking` is de boekhoudkundige vereffening bij insolventie. Het krediet voor de nieuwe club brengt een even grote schuld mee.

| Seizoen | Kas begin | Verkoop en verhuur | Aankoop en huur | Termijnen en promotie | Afboeking | Nieuw krediet | Kas einde |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 285.286 | 723.000 | −1.044.000 | 148.000 | 0 | 0 | 1.005.100 |
| 2 | 1.005.100 | 4.000 | −180.000 | −121.000 | 0 | 0 | 51.583 |
| 3 | 51.583 | 1.000 | −15.000 | 2.000 | 0 | 0 | 759.625 |
| 4 | 759.625 | 35.000 | −252.000 | 118.000 | 0 | 0 | 55.548 |
| 5 | 55.548 | 5.000 | 0 | −117.000 | 0 | 0 | −125.041 |
| 6 | −125.041 | 84.000 | 0 | 0 | 320.795 | 44.000 | 44.000 |

De tabel laat alleen de onderzochte posten zien. De volledige aansluiting gebruikt ook lonen, premies, reguliere inkomsten, lasten en de overige mutaties in `verkoopboek.json.gz`. De som van verkoop, aankoop en termijnen over de zes jaren is −€ 609.000. De overige mutaties behalve afboekingen en nieuw krediet zijn samen +€ 2.919. Daarmee geeft € 285.286 − € 609.000 + € 2.919 + € 320.795 + € 44.000 precies de eindkas van € 44.000. De laatste € 44.000 is volledig geleend.

### Eerdere verplichtingen

- In seizoen 1 bedong Boavista voor Paul Berger bij Kaiserslautern betaling in twee keer. Van de € 297.000 viel € 148.000 in seizoen 2. De tweede termijn van € 2.000 voor de verkoop van Gustavo Costa werd in seizoen 2 op de opbrengst van € 4.000 ingehouden en in seizoen 3 binnengehaald.
- In seizoen 2 ontving Willem II € 3.000 voor de promotie van Amarante na de verkoop van Melle Vos. Volendam kreeg € 26.000 voor de promotie van Dender na de verkoop van Daan Smit. Bij Caen ging het beding van € 5.000 voor Gijs van den Heuvel niet in.
- In seizoen 4 betaalde Willem II voor Alexandre Moreau van Bari € 236.000 in twee gelijke termijnen. De andere € 16.000 aan aankoopkosten was huur voor Nuno Barbosa. De laatste € 118.000 voor Moreau werd in seizoen 5 opeisbaar. Bij Boavista werd van twee promotiebedingen van € 1.000 alleen dat voor Nuno Rodrigues betaald. Catanzaro promoveerde van vijf naar vier. Kortrijk bleef op vier, waardoor die vergoeding voor Hiroki Fujita verviel. Boavista ontving daarnaast € 5.000 voor de twee verkopen in dat seizoen.

## De doorverkoop van Gustavo Costa

In de bewaarde ochtend van dag 164 van seizoen 3 bezit Magdeburg het contract van Costa. Zijn oude werkgever Boavista heeft recht op 10% van de winst boven € 4.000. Grenoble heeft € 9.000 in depot gestort. Bij de historische uitbetaling rondde de oude versie de uitkomst af op hele duizenden. Zo kwam € 1.000 bij Boavista terecht. Voor die oorspronkelijke jaarrekening blijft het betaalde bedrag staan.

Eerst is dezelfde ochtend met twee versies doorgerekend. De spelbestanden van de simulatie verschillen alleen in de afronding van het winstaandeel. Bij een open overdracht wordt in de aangepaste versie 10% van € 5.000 als € 500 uitgekeerd. De oudere code komt al voor in revisie `3746446`. Revisie `a07294c` maakte er een gemeenschappelijke functie voor ramingen en uitbetalingen van.

| Dezelfde stand en twee afgegeven depots | Oorspronkelijke afronding | Afronding op euro's |
|---|---:|---:|
| Doorverkoop aan Boavista | € 1.000 | € 500 |
| Costa voor Magdeburg na aftrek | € 8.000 | € 8.500 |
| Andere verkoop door Magdeburg | € 153.000 | € 153.000 |
| Geraamd uit beide depots | € 161.000 | € 161.500 |
| Daarvan gedekt volgens de licentietoets | € 161.000 | € 161.500 |
| Voorzichtige raming van de eindkas | € 26.697 | € 26.697 |
| Kas van Magdeburg na beide overdrachten | € 409.629 | € 410.129 |
| Kas van Boavista na de uitbetaling | € 81.201 | € 80.701 |

De aangerekende € 9.000 van Grenoble zat al in depot. Bij levering bleef de clubkas € 160.839. De aankooppost steeg van € 317.000 naar € 326.000. Het nettoresultaat van Costa voor Magdeburg is afzonderlijk bewaard in de spelersgeschiedenis. De ingreep heeft de eerdere jaartotalen in het historische archief ongemoeid gelaten.

### De begroting van de eerdere werkgever

Bij die twee versies stond de ontvangst vooraf alleen als inhouding bij Magdeburg in de begroting. Daarom is dezelfde ochtend nogmaals doorgerekend met een aparte raming van het aandeel bij Boavista. De raming van Boavista verbetert van −€ 5.112 naar −€ 4.612. De voorzichtige begroting blijft −€ 5.112. De kas op de ochtend vóór de uitbetaling blijft € 80.201. De afrekening, kas van alle drie de clubs en de boeking in de spelersgeschiedenis zijn identiek aan de versie met uitsluitend de gecorrigeerde afronding.

Een ondertekende verkoop in depot of een bindende overname na huur telt mee vanaf het moment dat de afspraken gelden. Bij een optionele koop, een nog onvervulde voorwaarde of een afgezegde overdracht ontbreekt die toekomstige ontvangst. Ook bij terugkoop door de eerdere werkgever blijft de volledige transfersom verschuldigd. De club krijgt haar aandeel afzonderlijk bij levering. In een proef met twee getekende transfers in tegengestelde richting blijven de twee aanspraken elk aan hun eigen speler, koper, verkoper en begunstigde gekoppeld.

## Herhalen

In het archief van proef 121 staat de versie van de oorspronkelijke simulatie met SHA-256 `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`. Bij de herhaling van de overdracht is het rekenbestand van de tussenversie eerst `d2609b1bde7fa95c46c2e1b7967502d66415b6b896d422df63f45a4ca6ffdf2e` en na aanpassing `71c92a9cbbfcd91a24ba698f4915b53913318c19896e50726fab8d8fe9875ba6`. De derde variant inclusief de raming voor Boavista heeft SHA-256 `79d20ec4b2899132cbd7ca5f0c71b0470f4e0cd47dc1078beeb464e704e2ba56`. De bestandscontroles, spelersnummers, betrokken clubs en voorwaarden staan bij de gegevens.

De extractie vergt de oorspronkelijke archiefmap in `ARCHIEF121`, vertrouwde V8-bestanden, aparte spelbestanden voor `VOOR`, `NA` en `RAMING` en een eigen uitvoermap `UIT`.

```sh
node tools/verkoophuur49.mjs "$ARCHIEF121" "$UIT"
node tools/verkoopclaim49.mjs "$ARCHIEF121" "$UIT"
python3 -B tools/verkoopboek49.py "$ARCHIEF121" "$UIT/verkoopboek.json.gz"
node tools/doorverkoopbedrag49.mjs "$ARCHIEF121" "$VOOR" "$UIT" oud
node tools/doorverkoopbedrag49.mjs "$ARCHIEF121" "$NA" "$UIT" nieuw
node tools/doorverkoopbedrag49.mjs "$ARCHIEF121" "$RAMING" "$UIT" nieuw raming
```

De onderlinge controle gebruikt de meegeleverde uittreksels. De tweede proef gaat via het exportbestand van het spel en de actuele spelbestanden. Die controleert ook annulering vóór levering, behoud van een eerder betaald bedrag, een nog open verplichting en herladen na afronding.

```sh
python3 -B tests/verkoopboek49.py
node --test --test-concurrency=1 tests/doorverkoopopslag49.test.mjs tests/doorverkoopraming49.test.mjs
```
