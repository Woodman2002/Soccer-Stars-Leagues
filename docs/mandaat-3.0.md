# Wie beslist over een uitgave?

Een trainer die voor een club in loondienst werkt ziet bij een afgewezen begroting wie over de extra ruimte beslist. Bij verlenging leidt de uitleg naar ‘Ruimte voor loon’, bij een transfersom naar ‘Ruimte voor aankopen’. Het bestuur kan een voorwaarde stellen. Een lopend verzoek toont de beslisdag. Eerder toegekende ruimte zit al in de berekening. De knop gaat naar het overleg en doet geen bod. Een direct onbetaalbare verplichting, een transferverbod of een harde grens van de eigenaar geeft geen toegang tot een uitzondering via de voorzitter.

Bij lening, verkoopprijzen, mediarechten, onderhoud en een geblokkeerde bouwopdracht geeft de club aan wie beslist. De trainer kan een afzonderlijke investering voorstellen en kan adviseren over sponsoring. De eigenaar bepaalt het prijsbeleid en risico en kan een betaalbaar project opdragen. De volledige bouwsom gaat dan uit de kas naar een depot.

## Controle van de bediening

In de geïnstalleerde distributie kreeg de trainer van PSV op dag 0 bij een verlengingsvoorstel van € 999.999 per week de naam van voorzitter Joey de Haan en de route naar het overleg. In de eerste proef was de knop op 320 pixels breedte slechts 39 pixels hoog. De aangepaste knop haalt 44 pixels op 320 × 568, 390 × 844 en 832 × 384. Het gesprek leverde een tegenvoorstel met een te bewaken eindsaldo op. De eerste en de tweede export bevatten dezelfde selectie, contracten, clubkas en biedingen. Het verzoek is in de gespreksgeschiedenis bewaard. Prijsbeleid, lening en onderhoud bleven onder het bestuur vallen.

```sh
python3 tools/build.py --release
node --test --test-concurrency=1 tests/mandaat31.test.mjs tests/eindbesluit31.test.mjs tests/finance-freedom.test.mjs tests/facilities.test.mjs
python3 tests/mandaat31.py
python3 tests/voorstel.py
python3 tests/finance_plan.py
```

De overige twee browserproeven herhalen de verlenging, keuze van voorwaarden, het spelersgesprek, een gesplitst bod, de huur met een loonbijdrage van nul, kostenramingen en de offline herstart. Deze afmetingen zijn emulaties in Chromium.

## Een verschil van één euro onderzocht

Het openingsverzoek van Daan Prins verschilde aanvankelijk met één euro per week. In de ene carrière zat de eigenaar zelf op de trainersbank, in de andere Joey Vos. De verwachte speelminuten veranderden mee. Bij de controle met dezelfde trainer waren de speelminutenraming en het loonverzoek weer gelijk. Met de oorspronkelijke trainers en hetzelfde expliciete aanbod van € 3.806 per week volgde via beide kantoren hetzelfde contract. De twee clubkassen, het loon, het spelersnummer, clausules en termijnen kwamen overeen. Er ging geen betaling via de privérekening. De controle gebruikt bij herhaling het hoogste van de twee werkelijk gevraagde lonen.

## Controle van de beslisser en tegenboeking

De proeven betreffen afzonderlijke gecontroleerde spelstanden. Bij de koopproef zijn de aanvangskassen vastgelegd om de overeenkomst en bedragen met dezelfde financiering te kunnen herhalen. Verkoop van zeggenschap wordt beproefd na het verstrijken van de blokkering. Het verplaatsen van de kalender in die test is geen simulatie van het tussenliggende seizoen.

| Besluit | Vastgesteld in de spelstand |
| --- | --- |
| Koop op dag 26 | Voor de aanvaarding staat het bod alleen op het gekozen kantoor. Na de overgang van Daan Prins naar PSV gaan € 1.623.000 naar de verkoper en € 9.000 naar de speler. Het contract bevat de wedstrijdpremie van € 1.000, de afkoopsom van € 4.101.000, een degradatiebedrag van € 3.105.000 en een cluboptie. |
| Betaalplicht | Na het verlies van de meerderheid wordt de resterende € 1.622.000 één keer geïncasseerd en ontvangen. Een identieke kopie zonder die termijn maakt de invloed van andere dagbetalingen afzonderlijk meetbaar. |
| Optie en nieuw contract | De laatste contractcontrole laat de eigenaar kiezen. Lichten verlengt één keer en houdt de voorwaarden in stand. Bij een ander contract wordt een te laag aanbod geweigerd. De speler ondertekent het aanvaardbare voorstel uitsluitend bij een geldig kantoor. |
| Huur | Arsenal kan Filip Kamiński volgens de terughaalclausule bij Athletic Bilbao terughalen. Het verkochte kantoor kan dit niet meer. Huren, verhuren, terugsturen, koopoptie en overleg zijn afzonderlijk vergeleken in marktrecht31. |
| Investering | Een gecontroleerde club en dezelfde club na afstaan van de meerderheid krijgen dezelfde offerte, reservering, werkzaamheden en startdatum. Een tweede opdracht voor dezelfde voorziening wordt geweigerd. |
| Begroting en sancties | Een eigenaar kan na de risicowaarschuwing zelf beslissen. Een transferverbod blokkeert dezelfde betaalbare koop. Een direct verschuldigde termijn en achterstallig loon verlagen de betaalruimte. |
| Eerste profcontract | Bij gelijkblijvende voorwaarden geven eigenaar, gemachtigde trainer en zelfstandig bestuurde club dezelfde reactie van de speler, het loon, de kasmutatie en de plaats in de selectie. Zie jeugdrecht31 voor de aanvaarding én weigering. |

De bijbehorende proeven in `tests/marktrecht31.test.mjs`, `tests/jeugdrecht31.test.mjs` en `tests/eigenaar31.test.mjs` controleren ook verkoop, werkloosheid, buitenlandse contracten, een ingetrokken jeugdmandaat en de afzonderlijke opdracht voor de hoofdsponsor. De overdracht van een opgerichte club staat in [verkoop-oprichter-3.0.md](verkoop-oprichter-3.0.md).
