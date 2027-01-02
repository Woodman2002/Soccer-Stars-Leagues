# H-A07 · Kan een scout verborgen aanleg aflezen?

Een oudere controle verbood de scout om de individuele aanleg op te vragen. De speler had echter ook een intern getal waarin die aanleg al was verwerkt. Dit getal vormde het uitgangspunt voor de mogelijke piek. Ook de marktwaarde en de afweging van een speler tussen verkoop en verhuur gebruikten het.

## Wat de waarnemer kan weten

De prognose begint bij de vier kwaliteiten zoals de waarnemer ze ziet. De eigen staf kent de huidige kwaliteiten. Een andere club gebruikt haar eigen waarneming. Zonder werkgever geldt het openbare beeld. De leeftijd, speelminuten en de ruimte voor ontwikkeling per vaardigheid tellen mee. De eigen club of opleiding weegt bovendien de laatste drie jaarmetingen en de eigen trainingsmogelijkheden. De aanleg van de individuele speler blijft onderdeel van zijn werkelijke ontwikkeling.

De vroegere basis per vaardigheid was 4 plus 12 maal de persoonlijke aanleg. Voor een waarnemer zonder die kennis is de gemiddelde basis 10. Dit getal gaat nog door de berekening voor resterende ruimte, leeftijd en waargenomen prestaties. Het is geen toekenning van tien extra punten. Het oordeel van de scout houdt zijn eigen onzekerheidsmarge.

De publieke waarderingsgrondslag gebruikt de huidige kwaliteiten en gespeelde minuten. Een koper waardeert de speler op basis van zijn eigen rapport. De al bepaalde voorgeschiedenis vóór de openingsdag blijft behouden. Deze controle gaat over beslissingen vanaf de opening.

## Onafhankelijke vergelijking

De referentie was bouw 283, ZIP met SHA-256 `61b5300cd2517b1e37fe198488c56b09ddd4cdb64f979512c6caa8252e2677c8`. De tweede versie bevatte uitsluitend de aanpassing voor aanleg. Andere wijzigingen aan dezelfde spelversie kunnen andere bedragen geven.

Op dag 1 van de bewaarde proefstand 23901 kregen de eerste 36 clubs uitsluitend de jeugdspelers te beoordelen die zij al kenden. Dat leverde 65 eigen en 159 externe beoordelingen op. In twee tijdelijke kopieën werd alleen de interne aanleg op haar uitersten gezet en de bijbehorende interne prognose opnieuw berekend. Naam, identiteit, vaardigheden en waarnemingen bleven gelijk. In de referentie veranderden alle 224 interne prognoses en 221 beoordelingen. Vier scores wisselden van teken.

| Club | Speler | Lage aanleg | Hoge aanleg |
|---|---|---:|---:|
| AZ | Pablo Martín | −0,161 | +0,479 |
| N.E.C. | Miles Thompson | −1,364 | +0,845 |
| De Graafschap | Jesse de Wit | −0,546 | +0,375 |
| FC Dordrecht | Niels Bos | −0,136 | +1,213 |

Deze scores meten de afweging bij belangstelling. Een positief oordeel garandeert geen aanbieding. Na de wijziging veranderde bij de vergelijking geen van de 224 scores. Een afzonderlijke controle verbiedt het lezen van de interne prognose bij 108 eerste beoordelingen door vier kopers. Ook die controle faalde op de referentie en slaagde na de wijziging.

## Start, markt en verplichtingen

Per startwaarde was de opgeslagen beginwereld vóór en na de afzonderlijke aanpassing byte voor byte gelijk bij omzetting naar JSON. De vergelijkingen hieronder betreffen nieuw berekende marktwaarden van de selecties van de 272 competitieclubs, inclusief de wachtkamer. In de laatste kolom staat hoe vaak de prognose van de eigen club zelf veranderde.

| Startwaarde | Spelers | Waarde vóór | Waarde na | Andere waarde | Andere piek |
|---|---:|---:|---:|---:|---:|
| 23901 | 2.399 | € 12.755.472.000 | € 12.731.102.000 | 792 | 819 |
| 23903 | 2.381 | € 12.273.969.000 | € 12.252.034.000 | 761 | 779 |
| 123 | 2.401 | € 12.675.396.000 | € 12.652.313.000 | 768 | 786 |

Bij [dezelfde biedproef](../../../tests/prijsvorming49.test.mjs) was Bilal Rekik € 50.104.000 waard en Fábio Cruz € 48.928.000. Het bod van € 90.000.000 gaf bij Rekik een overstap en bij Cruz een tegenbod. In de [proef met verkooprechten](../../../tests/prijsdekking49.test.mjs) veranderde de waarde van Mees Veenstra van € 189.000 naar € 193.000. De inschatting van de koper bleef € 161.000. Na aftrek van het winstaandeel bleef € 183.200 aan geschatte verkoopdekking over. Op het werkelijke bod van € 100.000 bleef direct € 49.500 beschikbaar. De grens tussen een degradatiesanctie en een bankroet bleef in die proef op één euro nauwkeurig gelijk.

Een veranderde waardering kan latere aanbiedingen, transfers en begrotingen wijzigen. Deze proef meet geen langetermijneffect op de economie. Er zijn geen vaste prijs- of groeicorrecties toegevoegd om een vroegere uitslag te behouden.

## Herhalen

Gebruik twee uitgepakte spelversies met dezelfde bundelvolgorde. De eerste opdracht geeft de tellingen en controlegetallen per startwaarde. De overige proeven gebruiken de tweede versie.

```sh
node tools/aanleg49.mjs "$VOOR" "$NA"
SSL_SITE="$NA" node --test --test-concurrency=1 tests/{verborgenaanleg49,scouting49,loan-choice,loan-choice42,prijsdekking49,prijsvorming49,herstel-biedingen44}.test.mjs
```
