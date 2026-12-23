# Contracten, speelminuten en vertrekverzoeken in 2.42

## Van waarneming tot handtekening

De scout beoordeelt een bekende kandidaat met een geschat profiel, een loonindicatie en een onzeker toekomstbeeld. Bij jeugd van een andere club kun je de scout nu ook persoonlijk op pad sturen. Deze opdracht bezet dezelfde plek als een onderzoek naar een profspeler. De opleider beoordeelt de eigen groep met de informatie van de eigen trainers. De speler schat zijn kansen zelfstandig in.

Voor een eerste contract, transfer, vrije speler en verlenging gebruikt de speler dezelfde berekening van loon, tekengeld, looptijd, risico en verwachte bonussen. Een club kan een ander pakket aanbieden. Het AI-bestuur begint bij de meegedeelde vraag en reageert op een afwijzing of tegenbod. De privégrens blijft onderdeel van de beoordeling door de speler. Een doorlopende arbeidsovereenkomst wordt door de nieuwe marktraming niet herprijsd.

Bij jeugd verzamelt de markt aanbiedingen, waarna de zaakwaarnemer bekende clubs kan benaderen. Bij de keuze telt opnieuw of er ruimte is in de selectie en de begroting. De winnende club betaalt bij ondertekening. Een gerucht of voorlopig aanbod reserveert geen onvoorwaardelijk recht op de speler.

Bespreek in de kleedkamer onder **Toekomst** een open vertrekverzoek. De aanleiding, beoordeling en bereidheid om te verlengen blijven apart van de stemming bewaard. Een bindende clubafspraak over promotie kan na een trainerswissel nog worden geëvalueerd. Persoonlijke speelafspraken met de vertrekkende trainer kunnen vervallen.

## Afzonderlijke controles

De proef in `tools/contract-probe.mjs` gebruikt wereld 23901. Met `SSL_SITE` kies je de gebouwde spelversie. Met `SSL_REFERENCE` kun je de begingegevens van een andere gebouwde versie invoeren. De proef onderbouwt specifieke beslissingen en meet geen frequenties over hele seizoenen.

Voor kandidaat `p1welbbk-2` met vier eigenschappen van 66, vier reserves van 60 en vijf concurrenten is de geraamde speelruimte als volgt. In 2.41 is de destijds interne routeberekening uit de spelcode overgenomen. In 2.42 levert de jeugdonderhandeling de raming zelf.

| Concurrenten | 2.41 | 2.42 met opening 2.41 | 2.42 met nieuwe opening |
| --- | ---: | ---: | ---: |
| 66 | 98,29% | 71,49% | 71,49% |
| 67 | 50,00% | 66,57% | 66,57% |
| 80 | 50,00% | 10,18% | 10,18% |

In de onderstaande proef krijgt de vijfde speler van elke ploeg een gesprek over vier seizoenen in rol 5. Alle bedragen zijn **gevraagde euro's per week**. De laatste kolom is een apart gesprek over de overstap naar de andere club van het paar. De waarden zijn voorafgaand aan onderhandelingen, eventuele premies en de betaalbaarheidstoets.

| Speler bij | Verlenging 2.41 | Verlenging 2.42 met oude opening | Verlenging 2.42 met nieuwe opening | Overstap 2.42 met nieuwe opening |
| --- | ---: | ---: | ---: | ---: |
| NAC Breda | 1.008 | 1.110 | 1.026 | 1.174 |
| Telstar | 1.101 | 1.219 | 1.184 | 1.250 |
| Lens | 6.833 | 7.210 | 7.005 | 6.985 |
| Strasbourg | 6.533 | 7.017 | 6.851 | 7.028 |
| Arsenal | 58.684 | 66.349 | 66.369 | 68.395 |
| Manchester City | 41.688 | 42.365 | 43.379 | 41.734 |
| Dynamo Dresden | 1.332 | 1.493 | 1.438 | 1.781 |
| Modena | 1.569 | 1.799 | 1.965 | 2.118 |

Bij een onderbroken opleiding verdween `p1welbbk-2` in 2.41 uit alle vier de gecontroleerde bestemmingen. Beide proeven met 2.42 vonden hem terug op de vrije markt. De aanvullende proef over vier opleidingen in `tests/contracts42.test.mjs` telt zeven afzonderlijke spelers. Drie zoeken verder, vier krijgen een gearchiveerde beëindiging met reden. De proef voert dezelfde overgang tweemaal uit.

Bij club `c1` verloren `pqe1hl-1` en `p1ad8vj-7` in 2.41 na dertig volledige optredens het transferverzoek dat ze na degradatie deden. Met dezelfde opening in 2.42 blijft het verzoek zichtbaar. Bij `p1ad8vj-7` zakt de onrust naar nul en blijft de speler voorlopig tegen verlengen.

Bij een afzonderlijke eindedagproef bieden Dresden en Modena allebei € 5.000 per week voor drie seizoenen. De zaakwaarnemer kent de twee voorstellen. Dresden wint in beide invoervolgordes. Als Dresden het geld verliest voor de beslissing, kiest de speler Modena. De winnaar betaalt eenmaal € 14.000 tekengeld. Het testlog bevat de spelers-ID, waarnemingen, bedragen en beslissing buiten het carrièrebestand.
