# Kan Volendam nog drie spelers huren?

**Geen enkele volgorde van drie losse huurovereenkomsten werkt.** Alle partijen stemmen wel afzonderlijk in als de andere twee kandidaten al bij Volendam staan. Een gezamenlijk, voorwaardelijk akkoord zou een nieuwe contractvorm zijn. Deze proef wijzigt het spel niet.

## De laatste inschrijfdag van seizoen 5

Op de [bewaarde ochtend](../inschrijfdruk5/README.md) heeft FC Volendam twee inzetbare spelers, €0 in kas en €91.477 achterstallige beloning. Toezichtniveau 5 staat alleen huur zonder extra loon of huursom toe. De [prijscontrole](vijf.jsonl.gz) vindt bij 1.521 aanbiedingen geen enkele kosteloze optie. Zelfs als alle 2.453 in beginsel uitleenbare spelers uit de speelbare landen zouden worden bevraagd, is de laagste huursom bij 0% overgenomen loon €1.000. Van 232 externe prijsindicaties is de laagste €3.000.

[Dezelfde drie kandidaten](huur.jsonl.gz) zijn met de huidige motor opnieuw beoordeeld. Bij twee of drie aanwezige spelers zijn er na één handtekening nog geen vijf. [De raming van de speeltijd](../../../../src/world/recruitment.js) telt dan nul minuten. De [verhuurder](../../../../src/world/loans.js) ziet geen opleidingswinst om de huursom kwijt te schelden.

| Kandidaat | Werkgever | Vraagprijs bij twee of drie spelers | Eerste bezwaar tegen de kosteloze afspraak |
|---|---|---:|---|
| Ferdinand Ramdin | Dynamo Dresden | €8.000 | Hij blijft liever bij gelijk uitzicht op nul minuten. |
| Nuno Barbosa | Leiria | €60.000 | Hij verwacht thuis 61 minuten. |
| Mattéo Dubois | Brest | €19.000 | Brest wil hem dan zelf houden. |

De [proef met de twee kantoren](proeven.jsonl.gz) gebruikt op aparte kopieën de gewone huurfunctie van trainer en eigenaar. Per rol is iedere kandidaat als eerste getest, als tweede na elk van de andere twee en als laatste. De tijdelijke aanwezigheid van voorgangers is telkens een aanname. Alleen als vijfde kan elk van de drie echt tekenen. De onafhankelijke toetsen van speler, uitlener, huurder en licentie slagen dan ook. Het gaat om 1.260 geraamde minuten, €0 huursom, 0% loonaandeel voor Volendam, geen koopafspraak, 83% van de inzetbare minuten als doel, terughaalrecht voor de werkgever en geen opzegvergoeding.

Deze toets geeft rechtstreeks toegang tot de drie namen. De oorspronkelijke trainer was werkloos. Het eigenaarskantoor herkende alleen Barbosa en Dubois. De [computergestuurde markt](dag.jsonl.gz) besprak die ochtend drie andere spelers. De [gewone zoekronde](../../../../src/world/deals/verhuur.js) verwerkt per hurende club hoogstens één inkomende huur. De regeling voor een groep aankopen in de werving sluit huur uit.

## Als alle drie tegelijk zouden tekenen

Op een afzonderlijke kopie is elke overeenkomst opnieuw getoetst met de twee andere kandidaten bij Volendam, elk weg bij zijn eigen werkgever. Ramdin kreeg een basisrol, Barbosa een sterrol en Dubois een sleutelrol. Na die drie goedkeuringen heeft het meetprogramma de gezamenlijke overdracht verondersteld en met de normale onderdelen voor huur verwerkt. Daarna doorliep de motor de hele inschrijfdag.

| Volendam op dag 18 | Inzetbaar | Gepland | Kas | Achterstallige beloning |
|---|---:|---:|---:|---:|
| Gewone dag | 2 | 0 duels | €0 | €88.059 |
| Na verondersteld gezamenlijk akkoord | 5 | 14 duels in divisie 3 | €0 | €88.059 |

Dresden, Leiria en Brest hielden tien, acht en negen inzetbare spelers, elk met veertien duels. Het inschrijvingsverschil is daarmee reproduceerbaar. Of de drie elkaar onder normale zoekvoorwaarden zouden vinden, of een ander bod hen wegtrekt en of Volendam de jaarafrekening overleeft blijft open. Een eventuele nieuwe contractvorm vraagt gelijke toegang voor mens en computer en een volledige herbeoordeling van alle partijen voordat iemand tekent.

## Eerdere uitgaande transfers en schulden

In [de historische tien seizoenen](historie.txt) waren er 28 gemiste inschrijvingen, 22 faillissementen en twintig clubseizoenen waarin beide optraden. In seizoen 9 speelden Oostende en Mafra vóór hun faillissement respectievelijk vijf en één duel. Bij alle 28 gemiste inschrijvingen waren er bij opening al minder dan vijf inzetbare spelers. Een verbod gold bij opening voor 26 en op dag 17 voor 25. Alleen Brest in seizoen 8 had in deze groep al bij opening een positieve bankschuld. Achterstallige beloning en een negatieve kas zijn aparte posten.

Vijf van de getroffen clubs zagen tot en met dag 17 spelers vertrekken in zes verhuringen en één verkoop. Deze overgangen konden een bestaand tekort vergroten. De beginbezetting was al te klein. Vanaf twee oude ochtenden herhaalden we de volledige openingsdag met de huidige motor.

| Club | Huursom ontvangen | Bezetting | Kas | Achterstallige beloning |
|---|---:|---:|---:|---:|
| Real Oviedo in seizoen 7 | €124.000 | 3 → 2 | −€111.001 → €0 | €160.809 → €147.810 |
| Famalicão in seizoen 9 | €47.000 | 4 → 3 | −€23.244 → €0 | €583.596 → €559.840 |

In het historische jaarboek ontving Oviedo €125.000. De herhaling met de huidige motor levert €1.000 minder op. De tweede uitgaande huur van Famalicão op dag 9 valt buiten de herhaalde openingsdag. Het verbod bleef bij beide clubs na die openingsdag in stand. De cijfers omvatten alle boekingen van die dag. Voor de gevolgen tot aan inschrijving is een vergelijking nodig waarin dezelfde club ook van verhuur afziet. Deze korte herhalingen zijn geen nieuwe tienjarige carrière.

In de [latere proef met een andere selectieplanning](../bank/README.md) koos FC Groningen een andere speler. Daar bleef Famalicão op de openingsdag met vier spelers en de oude betalingsachterstand zitten. De toets voor Volendam zelf gaf dezelfde uitkomst. Gebruik voor de volgende vergelijking de versie edada7d1.

## Herhalen

De ruwe metingen bevatten de hashes van de bestanden. De historische wereld van proef 257 gebruikt wereldworker b361f12f, de dagproeven edada7d1 en Node 24.22.3. De [proef op de inschrijfdag](../../../../tools/huurstart257.mjs) schrijft geldbedragen in duizenden euro's. De [jaartelling](../../../../tools/huurstart257.py) leest de twee csv-bestanden clubjaren44 en overgangen49 uit het [jaarboek](../README.md) van tien seizoenen, met bedragen in euro's. Gebruik Bash vanuit de projectmap. Laat `REEKS257` wijzen naar de map met `before-5-17.v8.gz`, `before-7-0.v8.gz` en `before-9-0.v8.gz`. Gebruik `SITE257` en `SITE` voor de twee uitgepakte sites met hun eigen bundelvolgorde en `BRONNEN` voor de map met de twee csv-bestanden.

```bash
set -euo pipefail
d=docs/meting-3.0/duur257/huurstart
node tools/huurgroep257.mjs "$REEKS257" "$SITE257" "$SITE" | cmp - <(gzip -dc "$d/huur.jsonl.gz")
node tools/vijfclubs257.mjs "$REEKS257" "$SITE257" "$SITE" | cmp - <(gzip -dc "$d/vijf.jsonl.gz")
node tools/dagcontact257.mjs "$REEKS257" <(gzip -dc "$d/huur.jsonl.gz") "$SITE257" "$SITE" | cmp - <(gzip -dc "$d/dag.jsonl.gz")
SSL_SITE="$SITE" node tools/huurstart257.mjs "$REEKS257" | cmp - <(gzip -dc "$d/proeven.jsonl.gz")
python3 -B tools/huurstart257.py "$BRONNEN" | cmp - "$d/historie.txt"
```
