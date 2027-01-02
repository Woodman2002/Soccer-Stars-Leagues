# Wat de club werkelijk ontvangt en betaalt

De bedragen in de tabellen zijn **euro’s**. Jaarloon op een peildag is iets anders dan de som die een club over de gespeelde weken verschuldigd is. Die last kan op haar beurt afwijken van de betaling. De kas bevat ook leningen, overdrachten en andere bewegingen die geen terugkerende inkomsten zijn.

## Bronnen en grenzen

- Proef 68 is een volledige carrière van een waarnemer zonder club, met de echte wedstrijden en de beslissingen van de clubs. Hiervoor gebruik ik het afgesloten eerste seizoen en de eerste transferperiode van het volgende seizoen. De vergelijking met proef 52 en de afzonderlijke herhaling 57 gebruikt hetzelfde startgetal 23901. De spelversies verschillen. Zie de worker per regel in de bestanden met controletotalen.
- De langere reeksen 7 en 28 zijn eerdere versies. Daarin is het uitvak niet afzonderlijk opgeslagen. In de bestanden blijft zo'n onbekende waarde leeg. Die reeksen dienen onder meer om betalingen van oude achterstanden, Europese toernooien, clubwisselingen en een daadwerkelijke reglementaire uitslag te volgen. Ze bewijzen geen ongewijzigd verloop over meerdere jaren in de laatste versie.
- Gerichte proeven wijzigen uitsluitend proefkopieën. Bij de vergelijking van deelnemende en uitgesloten clubs vervallen de duels in beide kopieën. Bij de herberekening van Roda blijft het volledige afgesproken contractpakket in de bestaande wereld intact. Deze proeven meten de financiële gevoeligheid van die situaties.
- De spelers en clubs zijn fictieve spelgegevens. De uitkomsten zijn steekproeven, geen voorspellingen of voorgeschreven resultaten.

## Van voorstel tot betaaldag

**443, 452 en 26-01.** Het binnenlandse pakket hangt samen met publiek en niveau. De Europese reeks verandert vanaf het volgende jaar alleen het vaste landelijke deel, met maximaal 6,5% omhoog of omlaag. Dezelfde prestaties leveren bij een andere vlag dezelfde wijziging op. Een strafschoppenserie, vrijloting of plaats op de ranglijst levert geen extra resultaatpunten op. Eén jaar telt voor een vijfde en verdwijnt na de vijfde uitkering. De twaalf controles in `tvmarkt44.test.mjs`, de voorschotgevallen in `media44.test.mjs` en het scherm in `tvmarkt44.py` behandelen ook een negatieve reeks en overdracht van rechten. Per niveau en land staan brutorechten, afgestaan deel en ontvangen bedrag naast elkaar in de niveautabellen. De inkomstencontrole vergelijkt de netto rechten, locatiecontracten en eventuele oude loondekking met de geboekte basisinkomsten.

**26-12 en 26-13.** Dezelfde drie voorstellen verschenen voor trainer en eigenaar op zeven schermformaten en bij dubbele tekstgrootte. De bedragen bleven bij beide rollen gelijk. De schermen noemen de tekenbevoegde, looptijd, vaste vergoeding, prestatievoorwaarde en geraamde jaarwaarde. Op mobiel volgen de voorstellen onder elkaar.

| Partner | Vast | Raming voor het jaar |
|---|---:|---:|
| Haven Krediet | 530.000 | 530.000 |
| Gras Sport | 315.900 | 616.742 |
| Aero Reizen | 517.000 | 517.000 |

De trainer kan een voorkeur uitspreken, intrekken en wijzigen. Het bestuur kan een ander voorstel kiezen. Een vertrokken trainer, een uitgesloten club en een gedelegeerde eigenaar hebben geen geldig trainersadvies waarmee een contract valt af te dwingen. De eigenaar kan een tegenvoorstel doen. Het verbeteren van commerciële voorzieningen verandert een getekende afspraak niet. De afrekening gebruikt de werkelijke voorwaarde. Voor deze controles zijn `sponsoradvies49`, `sponsortaak`, `sponsors42.py` en `financial-response42` beschikbaar.

**444, 26-05, H-062 en S-088.** In de mobiele proef staat de eerste bekervergoeding van 120.000 naast de verdiende Europese startvergoeding van 9.500.000 en 1.280.000 resultaatpremies. Het totaal van 10.900.000 is de som van vijf afzonderlijke betalingen. De controle biedt de verwerking tweemaal aan en leest de afrekening terug. Een nog te verdienen latere ronde krijgt geen boeking. Bij de plaatsvergoeding controleren `eindstand45`, `prijsgeld45` en `eurobegroting44` de eindstand en de grens tussen bewezen aanspraak en verwachting. In de registratie per duel is een nul ook een uitkomst. Een oude rekening zonder uitsplitsing rechtvaardigt geen verzonnen detail.

**445, 446, 26-07 en S-087.** Bij Joel Doekhi in `uitbetaling49` is 54.000 de huurprijs. De verplichte koop van 3.592.000 is verdeeld over 1.796.000 borg, 898.000 bij overname en 898.000 bij de volgende opening. Het tekengeld is aantoonbaar nul. Bij Jean Mbemba is de al vastgelegde 103.415.000 gelijk aan 103.363.000 transfersom plus 52.000 tekengeld. Beide routes zijn op zeven schermformaten en met dubbele tekstgrootte bediend. De premies en de transferdetails onderscheiden bekende nulbedragen van ontbrekende historische gegevens.

In proef 68 zijn 670 overgangen en zeven vervroegde huurafrekeningen via de spelersdossiers vergeleken met de jaarrekening. Eén overgang stond niet meer in de korte marktlijst. Uit het buitenland werd 25.779.000 ontvangen en 1.656.000 betaald. Het verschil van 24.123.000 sluit aan op alle binnenlandse boekingen samen. Voor de boete, loonbijdrage, teruggave en afwikkeling bij betalingsproblemen zijn ook `kasboek49`, `huurpremie45`, `loan-path42`, `leenkosten44` en de controles in [het kasboek](kasboek.md) gebruikt.

Een openingskopie kent nog geen doorverkoopclausule die in hetzelfde seizoen wordt afgesproken. In proef 7 ging Daan Schouten op dag 21 van S2 voor 342.000 van SC Cambuur naar Annecy. Bij de verkoop aan Brest op dag 165 voor 384.000 hield Annecy 376.000 over. Cambuur kreeg 8.000. Bij de volgende verkoop in S4 voor 459.000 kreeg Annecy 8.000. De controle volgt de vorige verkoper in het spelersdossier en de netto overdracht in het aankooparchief. Waar beschikbaar toetst zij ook de oorspronkelijke prijs en het percentage. De oudere reeksen missen de volledige opening van S1, S3 en bij proef 7 ook S4. Dat blijft een waarschuwing voor de openingsraming en clausulecontrole. De geldposten van de transfers zelf sluiten in al die seizoenen.

**447–451 en 26-06.** De betaalproeven gebruiken het tijdstip van de afspraak en de betaalagenda. De volgende controles vullen elkaar aan.

| Onderdeel | Wat de proef terugleest | Gerichte proeven |
|---|---|---|
| Spelers, trainer en staf | Verdiend en betaald loon, achterstand, ontslagvergoeding en nabetaling | `budget43`, `coach-finance`, `coach-dismissal`, `staf49`, `afkoop45` |
| Tekengeld en bonussen | Handtekening, afgesproken termijn, doelpunten, titel, promotie en Europees ticket | `contractkosten`, `premiepad`, `trainerpremie47`, `uitbetaling49` |
| Opleiding en scouting | Betaaldag van een jeugdcontract, een betaalde reis met leeg rapport en een tweede opdracht na terugkomst | `jeugdbetaling44`, `scouting49` |
| Exploitatie, huur, bouw en onderhoud | Kosten over het werkelijk gebruikte deel van het jaar, bouwrecht en gewijzigde staat van de tribune | `facilities`, `stand-right42`, `stand-sale42`, `veldhuur44`, `kosten49` |
| Krediet | Rente over openstaand saldo, aflossing, eenmalige opname en weigering bij onvoldoende dekking | `leenkosten44`, `bankdekking44`, `prioriteit-fin44` |

De reis van een scout heeft een eigen betaling. Vervoer rond het stadion zit in de wedstrijdorganisatie. De reisbelasting van supporters beïnvloedt het uitvak. SSL boekt geen afzonderlijke fictieve kilometerfactuur voor het elftal.

## Bezetting en inkomsten tijdens een titelstrijd

**26-16.** Iedere rij telt alle thuisduels van de club in dat seizoen. De punten zijn uit de competitie. Per wedstrijd zijn drie sommen gecontroleerd. De open capaciteit is gelijk aan gereserveerde stoelen plus losse kaarten plus onverkochte plaatsen. Werkelijk bezoek is gelijk aan opgekomen houders plus losse kaarten. Het bezoek is weer gelijk aan thuispubliek plus uitvak. Tijdelijk gesloten plaatsen liggen buiten de open capaciteit. Een niet-opgekomen houder maakt geen stoel vrij.

| Proef en club | Punten | Duels | Open | Gesloten | Gereserveerd | Houders binnen | Los | Onverkocht | Thuispubliek | Uitvak | Netto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 52 Lazio | 28 | 7 | 493.500 | 0 | 89.908 | 80.738 | 214.258 | 189.334 | 282.254 | 12.742 | 2.932.728 |
| 52 Juventus | 27 | 7 | 287.100 | 3.400 | 59.850 | 54.324 | 224.659 | 2.591 | 263.382 | 15.601 | 3.675.694 |
| 52 Roma | 26 | 9 | 634.500 | 0 | 104.314 | 93.657 | 341.653 | 188.533 | 417.621 | 17.689 | 5.114.985 |
| 52 AC Milan | 9 | 8 | 608.000 | 0 | 70.000 | 63.466 | 280.132 | 257.868 | 322.886 | 20.712 | 3.924.632 |
| 68 AC Milan | 21 | 8 | 608.000 | 0 | 70.000 | 63.466 | 282.557 | 255.443 | 325.324 | 20.699 | 3.951.528 |
| 52 PSV | 16 | 10 | 350.000 | 0 | 64.225 | 57.279 | 226.774 | 59.001 | 275.577 | 8.476 | 3.339.966 |
| 68 PSV | 12 | 10 | 350.000 | 0 | 64.225 | 57.279 | 222.251 | 63.524 | 270.734 | 8.796 | 3.285.948 |
| 68 AZ | 15 | 10 | 190.200 | 4.800 | 34.181 | 30.574 | 153.291 | 2.728 | 180.996 | 2.869 | 2.164.567 |

Lazio werd in 52 kampioen met een punt meer dan Juventus en twee meer dan Roma. Juventus vulde 97,17% van zijn open plaatsen en hield meer per thuiswedstrijd over dan Lazio. AC Milan degradeerde in 52. PSV en AZ degradeerden in 68, ondanks de 96,67% bezetting van AZ. De afwijkende tegenstanders, loting en prestaties laten niet toe het hele verschil aan één oorzaak toe te schrijven. De proeven met vaste tegenstander, minder thuisdata, prijs, terugbetaling en opkomst staan in [de publiekscontrole](../publiek-3.0.md).

Proef 68 telde 2.104 thuiswedstrijden van de 272 clubs. Van 55.391.500 open plaatsen bleven 17.481.308 onverkocht. Van de 9.512.470 gereserveerde stoelen werden er 8.483.783 gebruikt. Samen met 28.397.722 losse kaarten waren er 36.881.505 bezoeken, waarvan 972.595 in het uitvak. Netto leverden de thuiswedstrijden 367.446.496 op, met inbegrip van vrijval van kaartgelden, horeca en verkoop na inkoop en organisatie.

## Wat er na promotie of degradatie verandert

**26-09, V-1.09 en H-053.** De volgende regels komen uit de echte overgang van S1 naar S2 in proef 68. De bedragen bij dag 172 zijn gemeten na het laatste duel, vóór de jaarafrekening. Op dag 0 is de nieuwe klasse bekend. De prijs van de eindstand en de overgangsvergoeding horen bij de oude afrekening. Daarna gaat de kaartverkoop apart in op dag 18. De reeks toont de stand aan het begin van dag 19. De laatste kolom is de resterende of verwachte jaarlast van lopende afspraken op jaarbasis, inclusief al getekende latere wijzigingen.

| Club en moment | Klasse | Kas | Rechten | Exploitatie | Onderhoud | Kaarten ontvangen | Sponsor vast | Loon op jaarbasis |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PSV slotdag | 1 | 7.331.602 | 3.535.000 | 330.724 | 640.086 | 550.500 | 546.000 | 4.255.134 |
| PSV opening | 2 | 6.601.792 | 1.553.000 | 279.954 | 640.086 | 0 | 0 | 4.226.300 |
| PSV dag 19 | 2 | 6.498.262 | 1.553.000 | 279.954 | 640.086 | 435.930 | 161.000 | 4.609.924 |
| PSV dag 27 | 2 | 6.221.665 | 1.553.000 | 268.923 | 492.866 | 435.930 | 161.000 | 5.208.187 |
| NAC slotdag | 3 | 182.565 | 369.000 | 79.050 | 73.769 | 78.812 | 59.000 | 563.004 |
| NAC opening | 2 | 144.746 | 504.000 | 84.404 | 70.932 | 0 | 0 | 502.996 |
| NAC dag 19 | 2 | 241.777 | 504.000 | 84.404 | 70.932 | 102.640 | 104.000 | 497.380 |
| NAC dag 27 | 2 | 21.610 | 504.000 | 89.650 | 70.932 | 102.640 | 104.000 | 566.384 |
| FC Volendam slotdag | 3 | 302.750 | 342.000 | 63.042 | 28.643 | 71.040 | 39.000 | 647.660 |
| FC Volendam opening | 4 | 238.065 | 200.000 | 57.216 | 27.548 | 0 | 0 | 647.660 |
| FC Volendam dag 19 | 4 | 426.490 | 200.000 | 57.216 | 27.548 | 63.264 | 19.000 | 728.498 |
| FC Volendam dag 27 | 4 | 398.258 | 200.000 | 57.216 | 27.548 | 63.264 | 19.000 | 725.767 |

PSV ontving 72.000 voor de eindstand en 221.000 bij de overgang. Het verlies aan rechten in het nieuwe jaar was 1.982.000. De lopende weeklonen van Boaz Kuipers, Nicolas Diomandé en Lars Brouwer daalden volgens afspraak van 11.310, 15.064 en 8.211 naar 9.953, 13.256 en 7.226. De controle vergelijkt alleen dezelfde gecontinueerde overeenkomsten. Op dag 0 werd verlenging van Javier Gil aanvaard en die van onder anderen Amine Alaoui afgewezen. Gil tekende op dag 2 voor drie jaar, met 7.317 per week en 21.000 tekengeld. Alaoui tekende op dag 1 elders. PSV haalde op dag 0 Melle van der Heijden voor 553.000 en 5.000 tekengeld, tegen 3.908 per week. Op dag 27 stonden 9.139.000 aan aankopen tegenover 8.647.000 aan verkopen. De positieve kas ging samen met een jaarlast van 5.208.187 bij een geraamde ruimte van 4.276.168. De waarschuwing blokkeerde het beleid niet.

Bij NAC leverden plaats en overgang 99.000 en 33.000 op. Francesco Serra kwam bij de overgang. Sheraldo Abena tekende op dag 8 voor twee jaar tegen 1.381 per week, voorheen 1.489. De club bood op dag 25 voor Kevin Tapia 240.000. Hij tekende op dag 26 voor één jaar, 1.327 per week en 1.000 tekengeld. Op jaarbasis ligt 566.384 binnen de ruimte van 986.432. De direct beschikbare bankstand van 21.610 blijft een apart risico. Op dag 19 stond de sponsorafspraak al vast, maar was er nog niets ontvangen. Op dag 22 was 12.000 betaald.

Bij FC Volendam bleven Lucas Prins en Riechedly Rosaria op 1.483 en 931 per week. Vanaf degradatie golden hun afkoopsommen van respectievelijk 911.000 en 468.000. Roshon Isenia en Mats Dijkstra kwamen op dag 0 bij hun nieuwe club aan op basis van eerdere voorcontracten. De verlenging van Levi Visser werd die dag afgewezen. Op dag 1 vertrok Gijs van den Heuvel. Nicolò Santoro tekende op dag 2 voor drie jaar tegen 1.653 per week en 16.000 tekengeld. Op dag 27 lag de geraamde jaarlast 231.519 boven de ruimte van 494.248. Ook dit was een daadwerkelijke beslissing van de club.

De zekere vergoeding op de oude eindstand, de voorwaardelijke promotiepremie en de contractueel vervallen aanspraak na afloop van het contract zijn apart gecontroleerd in `premiepad`, `clausulebedragen42`, `payment-choice42`, `media44` en geval P9 uit `prioriteit-fin44`. De laatste proef gaat van de vierde klasse naar de wachtkamer in elk van de acht landen. Een lopend loon met aanpassingsbeding van 1.000 daalt naar 880. Een overeenkomst zonder dat beding en een aflopend contract ondergaan deze verlaging niet.

## Het risico van Roda

**26-19.** De oude opgave noemt 283.088, 608.868 en 412.329 als onderzoeksvraag. Voor die bedragen is geen bijbehorende complete wereld met de handtekeningen teruggevonden. In de herhaalbare proeven 52 en 68 begint Roda in de derde klasse met een kas van 80.335, jaarloon van 363.740 en ruimte van 416.899.

| Moment | Jaarbasis 52 | Ruimte 52 | Jaarbasis 68 | Ruimte 68 |
|---|---:|---:|---:|---:|
| Opening | 363.740 | 416.899 | 363.740 | 416.899 |
| Dag 17 | 413.140 | 429.643 | 413.140 | 429.643 |
| Dag 22 | 413.140 | 455.534 | 413.140 | 455.534 |
| Dag 27 | 486.304 | 460.332 | 486.304 | 460.332 |
| Dag 164 | 557.648 | 498.071 | 486.304 | 485.184 |
| Laatste speelstand | 526.604 | 497.411 | 524.680 | 485.526 |
| Nieuwe opening | 432.744 | 671.773 | 430.820 | 500.130 |

De verlenging met Jari de Vries op dag 0 ging over 1.247 per week voor drie jaar. Mees de Bruijn tekende op dag 9 voor 949 per week voor drie jaar. Beiden ontvingen 4.000 tekengeld. De overschrijding tussen dag 22 en 27 valt samen met de huur van Cheikh Traoré op dag 24. De huursom was 1.000. Het volledige weekloon van 1.407 komt op jaarbasis overeen met 73.164 extra. Het verschuldigde bedrag over het werkelijke deel van het seizoen steeg van 410.609 naar 473.455. De huur liep bij de jaarwisseling af.

In 68 hertekende Seppe Janssens op dag 164 voor 997 per week. Op dag 171 vertrok Mees Veenstra voor 67.000. Toon Dubois tekende op dag 172 voor vier jaar tegen 1.323 per week en 4.000 tekengeld. Het jaarloon van de ploeg kwam daarmee uit op 524.680. De loonlast over het afgelopen seizoen was 472.910. In 52 volgde een ander verloop. Een op dag 93 vastgelegde latere komst van Destiny Leone tegen 1.372 per week verklaart het verschil van 71.344 tussen dag 27 en dag 164 bij dezelfde zichtbare selectie. Bij de opening van S2 is hij daadwerkelijk aanwezig.

Roda werd in 52 kampioen met 27 punten en in 68 derde met 25 punten. Een afzonderlijke herberekening controleert de jaarafsluiting exact tegen het oorspronkelijke bestand. Daarna vergelijkt het hulpmiddel op een kopie plaats één en drie. De tweede plaats en play-off blijven gelijk. Daarmee verandert naast de overgang ook de plaatsvergoeding. Dit is een financiële vergelijking, geen nieuw gespeelde competitie.

| Proef en positie | Plaatsgeld | Overgang | Premielast | Kas nieuwe jaar | Rechten nieuwe jaar | Loonruimte |
|---|---:|---:|---:|---:|---:|---:|
| 52 eerste, werkelijk | 99.000 | 27.000 | 26.000 | 113.731 | 401.000 | 671.773 |
| 52 derde, kopie | 74.000 | 0 | 0 | 95.731 | 277.000 | 507.062 |
| 68 derde, werkelijk | 74.000 | 0 | 0 | 98.755 | 277.000 | 500.130 |
| 68 eerste, kopie | 99.000 | 27.000 | 26.000 | 116.755 | 401.000 | 663.074 |

De kas verschilt in beide vergelijkingen 18.000. De 25.000 extra aan plaatsgeld en de 27.000 overgangsvergoeding staan tegenover 26.000 extra premielast en 8.000 extra voor de trainer. Zijn contract noemt 4.000 voor de titel en 4.000 voor promotie. De trainer ontving 30.000 bij promotie en 22.000 bij plaats drie. De controle telt alle mutaties op, zonder restpost. In 68 kon Roda na vertrek en het einde van de huur ondanks gemiste promotie met een jaarloon van 430.820 verder. Toch raamde de betaalagenda bij de werkelijke opening een eerste tekort van 2.164 op dag 139 en een dieptepunt van 25.716 onder nul bij een positief geraamd slot van 28.125. De kopie met promotie had geen geraamd tussentijds tekort. In 52 voorspelde de kopie zonder promotie al op dag 132 een eerste tekort van 400 en een dieptepunt van 28.639 onder nul. Dit zijn beslisinformatie en geen al opgetreden achterstanden.

## Inschrijving, weinig wedstrijden en doorstart

**26-08, 26-20, H-041, H-F08, V-1.05 en V-1.07.** De controlegroepen gebruiken dezelfde 272 clubs, dezelfde lopende contracten, dezelfde 172 dagen en dezelfde 52 betaalweken. Beide kopieën hebben geen duels. In de eerste zijn de clubs ingeschreven. In de tweede ontbreekt deelname en vervalt ook de gezamenlijke dienst voor deelnemers. Er worden geen nieuwe transfers of sportieve resultaten opgelegd. De bedragen zijn daarom geen derde voorspelling voor de carrière.

| Post | Ingeschreven | Uitgesloten |
|---|---:|---:|
| Kas begin | 421.531.883 | 421.531.883 |
| Licentie | 544.000 | 544.000 |
| Netto rechten | 627.388.000 | 0 |
| Zaal- en veldcontracten | 63.779.635 | 63.779.635 |
| Gegarandeerde sponsor | 97.338.380 | 0 |
| Spelersloon verschuldigd | 813.776.600 | 813.776.600 |
| Spelersloon betaald | 796.532.603 | 425.478.169 |
| Achterstand spelers | 17.243.997 | 388.298.431 |
| Trainer betaald | 47.285.664 | 25.425.919 |
| Achterstand trainer | 4.132.336 | 25.992.081 |
| Kas vóór afrekening | 365.675.631 | 33.863.430 |
| Exploitatie bij afrekening | 55.909.216 | 12.188.000 |
| Onderhoud bij afrekening | 83.700.652 | 83.881.332 |
| Staf bij afrekening | 10.672.000 | 10.672.000 |

Opbrengsten van werkelijk verhuurde lokalen en velduren blijven mogelijk. De dienst voor supporters verlaagde in het eerste geval de facturen met 853.450. Bijdragen aan terreinonderhoud verlaagden de uitgaven met 180.680. Deze bedragen zijn al verwerkt in de getoonde kosten en verschijnen niet als tweede ontvangst. De onderliggende [clubgegevens](clubjaar/toelating49.csv) en [landen en klassen](clubjaar/toelating_per_niveau49.csv) bevatten ook de kostenverdeling bij weinig inkomsten.

**Dezelfde wachtclub en verschillende lotingen.** De eigenaar van Oostende tekende in `kosten49` een publieksafhankelijk voorstel. Het vaste deel bedroeg 2.160. De controlegroepen hierboven hanteren de automatische contractkeuze, waardoor daar voor Oostende 4.000 staat. In de gerichte proef zijn de overeenkomst, de kas bij aanvang van 26.309 en de lasten gelijk onder alle lotingen.

| Geval | Dag 23 | Dag 26 | Dag 43 | Dag 172 vóór variabel deel | Nabetaling sponsor |
|---|---:|---:|---:|---:|---:|
| Geen duel of alleen uit | 24.521 | 24.550 | 24.701 | 25.877 | 0 |
| Thuis op dag 24 | 24.521 | 27.021 | 27.172 | 28.348 | 479 |
| Uitgesteld naar dag 42 | 24.521 | 24.550 | 27.172 | 28.348 | 479 |
| Uitgesloten, geen deelname | 19.653 | 18.987 | 15.661 | 0 | 0 |

De thuiswedstrijd verkocht 1.544 kaarten van 3. Van de 4.632 kaartomzet en de handelsmarge bleef na 2.894 organisatiekosten netto 2.471 over. Het verschil na de variabele sponsorbetaling was 2.950. Een nog onzekere bekerpremie veranderde enkel de prognose aan het einde van het jaar. Geen verkoop, kosten of vrijval vóór de speeldag. Bij uitstel verschoof die ontvangst mee. Opnieuw afrekenen veranderde de kas niet.

**H-050 en H-F09.** De huidige bondsdienst van Roeselare verminderde in de proef zonder duels de exploitatiekosten met 19.077. Van de 11.632 uit locatiecontracten was 5.440 netto veldgebruik. De huidige regeling betaalde geen spelersloon. De oude contractproef bewaart het al eerder vastgelegde plafond van 18.006 en rekent met één thuisdatum, een aandeel van 3/7 over 21.892 verdiend jaarloon en afronding naar beneden op hele euro’s. Geen nieuwe toekenning. Het gedekte loon liep van 1.082 op dag 20 via 4.691 op dag 86 naar 9.382 op dag 172. De kas kwam precies 9.382 hoger uit dan in de kopie zonder oude toezegging. De nieuwe jaarlijkse ruimte van 7.702 bleef in beide 7.702. Tegen de bestaande 21.892 is dat 14.190 te weinig. De controles in `bondsloon49` en `withdraw-aid42` behandelen ook de grens van het plafond, intrekking en een vervanging gedurende het seizoen.

De eerdere duurproef 28 toont de omgekeerde beweging van Roeselare. Bij doorschuiven uit de wachtkamer na S1 bedroegen de rechten 32.000, de netto opbrengst uit de reguliere thuiswedstrijden 3.970 en de overgang 8.000. In S2 in de vierde klasse werden dat 60.000, 41.328 en 6.000 bij degradatie. In S3 in de wachtkamer waren het 34.008, 5.112 en 9.000. De loonlast liep ondertussen van 42.031 naar 75.865 en 92.658. In de gegevens staan openingsklasse, klasse na indeling en volgende klasse apart.

**H-E06, X-19 en 26-11.** Bij dezelfde tijdelijk uitgesloten club met lege kas handelde het zelfstandige bestuur van MVV zelf. Bij de eigenaar wachtte de club op een keuze. Per jaar daalde de exploitatie van 11.000 naar 9.938 onder het bestuur of 10.292 bij de keuze van de eigenaar. Onderhoud daalde in beide gevallen van 30.514 naar 23.495. De vergoeding van 22.340 uit locatiecontracten bleef overeind. Eén verouderingsstap bracht de staat van de tribune op 92,344 tegenover 93,04 bij gelijkblijvend beleid. Er is dus een direct voordeel en een meetbaar nadeel aan het bezit. De besparingen zelf maakten geen geld vrij op de dag van het besluit. De proeven `facilities`, `veldhuur44`, `strategie42` en `loan-path42` vergelijken ook een investering, commerciële verhuur, behoud van geld en verhuur tegen sportief advies.

**H-014 en H-F02.** De twee historische verzamelingen hebben verschillende grondslagen.

- [De AE-reconstructie](AE.md) bevat zeventien uitspraken in twintig seizoenen zonder duel. Vijftien van de zeventien begonnen al met een negatieve kas en dertien met achterstallig loon. Bij inschrijving waren er één tot vier spelers. Voor Oostende in S2, Bordeaux in S7 en Cádiz in S10 volgde in datzelfde jaar geen uitspraak.
- In [de reconstructie van versie 2.43](../archief/financiele-voorgeschiedenis-2.44.md) zijn er zeventien clubjaren zonder duel. Elf hadden een uitspraak in datzelfde seizoen. Bij Tubize, Bordeaux, Helmond Sport, Antwerp en Felgueiras volgde die een jaar later. De afwachtende gebruikersclub PSV zakte in S3 van twee spelers naar nul. De kas van 18.585.830 daalde na 981.136 spelersloon, 242.000 trainersloon, 4.000 staf, 2.000 licentie, 73.000 exploitatie en 721.338 onderhoud tot 16.562.356. In S5 had PSV weer twaalf spelers. Een ontbrekend historisch spelersdossier is geen bewijs voor een concrete geweigerde overeenkomst.
- In de waarnemersproeven 52, 57 en 68 speelden in S1 alle 272 clubs. In de eerdere proef 7 kon Boavista in S3 bij de play-off op dag 161 vier spelers opstellen. Het reglementaire verlies tegen Belenenses telde mee in de uitslagen. Er was geen bezoek of kaartomzet.
- In proef 28 had Boavista aan het begin van S4 vier spelers en drie voorlopige duels. Vóór de licentiecontrole op dag 17 stonden die nog op de kalender. Op dag 18 bleek de inschrijving geweigerd. Twee ontmoetingen met de enige andere wachtclub vielen weg en het aantal verwachte competitieparen daalde van 1.808 naar 1.806. De overgebleven club had wel bekerduels. Boavista is dus een geweigerde inschrijving. Op dag 105 volgde een boedel. Heist speelde in S4 vijftien duels. Bij het zestiende, thuis tegen Oostende op dag 90, waren slechts vier spelers beschikbaar tegenover elf. De reglementaire 0–3 bracht geen bezoek of losse verkoop mee. De dossiercontrole vermeldt 3.255 restitutie aan abonnementhouders. Deze situaties zijn afzonderlijk geregistreerd. De controle van de kalender zonder ontbrekende inschrijving gebruikt daarnaast `competitie49`, in het bijzonder 22-17 en 22-19.

## Loon, bezetting en oude claims

**H-E05.** De volgende bedragen zijn afkomstig uit de loonboeking en de balans. Het spelersaantal bij aanvang omvat de selectie van de club. Het aantal op de slotdag komt uit de laatste speelsituatie vóór alle jaarlijkse besluiten. Een transfer of contractwijziging kan intussen een ander deel van het jaar beslaan. Deze tabellen gaan over clubbetalingen. De contractgeneratie van een individuele speler kan niet uit de gezamenlijke kasbetaling worden afgeleid.

| Proef 68, gespeelde klasse | Selectie begin | Selectie slot | Verdiend loon | Betaald | Achterstand |
|---|---:|---:|---:|---:|---:|
| 1 | 584 | 580 | 520.627.079 | 520.627.079 | 0 |
| 2 | 562 | 590 | 185.057.599 | 184.371.793 | 685.806 |
| 3 | 569 | 638 | 94.756.651 | 94.756.651 | 0 |
| 4 | 551 | 663 | 49.639.068 | 49.639.068 | 0 |
| Wachtkamer | 131 | 152 | 6.350.489 | 6.350.489 | 0 |
| Samen | 2.397 | 2.623 | 856.430.886 | 855.745.080 | 685.806 |

Brest is de enige club met die achterstand in proef 68. De openingsselectie van zeven spelers kostte op jaarbasis 3.727.932. De feitelijke loonlast was 3.634.583 en de betaling was 2.948.777. Het contractvolume op de laatste speeldag bedroeg nog 1.930.552 voor zeven spelers. Gelijke aantallen zeggen dus weinig over de loonmix.

| Eerdere reeks 28 | Schuld begin | Verdiend loon | Betaling door clubs | Schuld naar boedel | Schuld bij clubs einde |
|---|---:|---:|---:|---:|---:|
| S1 | 0 | 855.665.589 | 854.733.487 | 0 | 932.102 |
| S2 | 932.102 | 897.980.607 | 898.835.588 | 0 | 77.121 |
| S3 | 77.121 | 1.039.820.071 | 1.039.747.118 | 0 | 150.074 |
| S4 | 150.074 | 1.126.454.886 | 1.126.324.185 | 107.697 | 173.078 |

Van de betalingen in S2 was netto ten minste 854.981 een vermindering van bestaande loonachterstand. De andere tijdreeks, proef 7, eindigt in S4 met 1.156.243.110 betaald, 1.156.213.718 verdiend en 30.528 open bij een beginschuld van 59.920. Deze reeksen zijn afzonderlijk geanalyseerd. De oudere cijfers van 811,1 en 1.333 miljoen zijn geen ijkpunten waaraan een simulatie moet voldoen.

In proef 28 begon Heist S4 met 150.074 open. Samen met 104.884 verdiend loon maakt dat 254.958. De club betaalde 176.679. Het restant van 78.279 staat bij de curator, met daarnaast 8.462 aan trainersloon. Bij Boavista beliep de claim van de spelers 29.418 en van de trainer 5.481. Beiden hadden op het meetmoment nog niets ontvangen uit de boedel. De doorstart heeft een eigen openingsstand. Het controlemiddel vergelijkt de erkende loonclaims met de schuldregels bij de curator en toetst los daarvan de loonboeking van de club. Een negatieve proef liet het ontbreken van de boedel zien. Met de juiste gegevens sloot de rekening, met een euro minder in de claim van Heist werd de afwijking weer gevonden.

## Terugkerende inkomsten en Europese premies

**26-10, H-K07 en V-1.08.** De kolom reguliere baten telt de netto uitzendrechten, de vergoeding voor de locatie, geboekte sponsorbedragen, netto thuisinkomsten uit de competitie en de verdiende plaatsvergoeding. Zowel plaats als het voorwaardelijke deel van sponsoring kunnen per seizoen verschillen. Dit is geen gegarandeerd minimumbedrag. De eenmalige overgang, transfers, externe inleg, leningen en directe Europese betalingen blijven erbuiten. Bij Europese deelneming kan het sponsorbedrag indirect mee veranderen. De onderstaande vergelijking vermijdt een tweede optelling van die sponsoromzet.

| Proef 28 | Reguliere baten | Sponsor daarin | Europese premies | Netto thuis in Europa | Spelersloon betaald |
|---|---:|---:|---:|---:|---:|
| Manchester City S1 | 27.628.855 | 2.639.000 | 0 | 0 | 20.002.762 |
| Manchester City S2 | 28.865.193 | 3.484.057 | 24.050.000 | 2.723.177 | 24.334.873 |
| Manchester City S3 | 30.985.307 | 6.315.665 | 24.050.000 | 2.388.220 | 24.018.184 |
| Manchester City S4 | 30.913.150 | 4.297.086 | 0 | 0 | 24.058.046 |
| Lyon S2 | 10.255.694 | 1.419.214 | 19.050.000 | 1.847.149 | 7.618.416 |
| Lyon S3 | 11.346.500 | 896.000 | 0 | 0 | 6.347.122 |
| Lyon S4 | 11.742.563 | 1.157.726 | 2.120.000 | 2.228.992 | 9.566.819 |

In S2 kregen de twee finalisten ieder 16.300.000 start- en rondevergoedingen plus 2.750.000 voor resultaten. Alleen Manchester City kreeg 5.000.000 voor de titel. In S4 ontbraken de directe Europese bedragen van Manchester City volledig. Het verschil tussen de reguliere baten en de betaalde spelerslonen van 6.855.104 daalt bij aftrek van onderhoud en exploitatie tot 4.403.745 vóór de overige kosten. Bij Lyon in S4 daalt 2.175.744 na dezelfde twee posten tot 1.106.142. Een vergelijking van alleen kas of prijzengeld zou beide verschillen verhullen.

Lazio bereikte in S2 de halve finale. Het ontving 9.500.000 voor deelneming en de bereikte fasen en 1.100.000 voor resultaten. Na uitschakeling in de groep in S3 bleef dat beperkt tot 4.300.000 en 550.000. De eerste deelname in de loopbaan, herhaalde deelneming en een jaar zonder Europees optreden zijn in de bronbestanden per club zichtbaar. De bedragen zijn vergeleken met de betalingen per duel. Het overzicht per land, promotie, degradatie en laatste Europese ronde bevat ook de open capaciteit en het bezoek. De wedstrijdkosten zijn al afgetrokken van het nettobedrag.

Voor de andere financieringsvormen volgt de proef in [het kasboek](kasboek.md) de privé-inleg van 10.001, de verkoop van de opleiding en de lening bij Sassuolo. De drie veranderingen hebben verschillende gevolgen voor kas, bezit en verplichtingen. De keuzeproeven met Roda, de investeringsbesluiten en het daadwerkelijke loongat bij PSV tonen waarom een positieve bankstand een ander signaal kan geven dan het structurele budget.

## Controle van de waarnemer bij een andere worker

De automatische sponsorbeslissing is herhaald met de oorspronkelijke worker van 68 en de proefversie met het trainersadvies. De test start voor iedere vergelijking bij een ongewijzigd meetbestand. De oude worker moet bij het versiekenmerk van het meetbestand horen. Na de berekening vergelijkt het hulpmiddel alle velden van de wereld en de daaruit berekende controlesommen met de opgeslagen eindstand van dat tijdvak. De proef start alleen als de waarnemer geen club beheert en er geen actief trainersadvies is. Een afwijking in een van de vergeleken velden stopt de proef.

Voor S1 waren de vier vergelijkingen 17 naar 19, 19 naar 22, 172 naar de afgesloten slotdag en de afgesloten slotdag naar de nieuwe opening exact gelijk. De eerste omvat zestien extra wedstrijden en 272 sponsorcontracten op dag 18. Zie [versies en controlesommen](clubjaar/waarnemer.txt). De uitkomst geldt voor die combinaties van versie en tijdvak. Een latere aanpassing aan gedrag elders in de worker kan terecht een afwijkende wereld opleveren. Hervatten met een andere worker blijft geblokkeerd.

## Zelf narekenen

De volgende opdrachten gebruiken een lokaal meetarchief van een vertrouwde beslisproef. Gebruik voor `SSL_SITE` steeds de gebouwde versie van die proef. De oude en de te vergelijken nieuwe versie bij de laatste stap zijn beide expliciete argumenten. In het voorbeeld is het simulatiedossier opgenomen in de map met de uitvoer van de betreffende versie.

```bash
export SSL_SITE=../controle68/dist/site
map=../controle68/dist/sim-23901-20
uit=uitvoer68
node tools/clubkas49.mjs "$map" "$uit"
python3 tools/clubkas49.py "$map" "$uit"
python3 tools/clubjaar49.py "$map" "$uit"
node tools/rodajaar49.mjs "$map" > roda68.jsonl
node tools/divisiewissel49.mjs "$map" 1 c0 c17 c19 c23 c236 c237 > wissel68.jsonl
node tools/toelatingskas49.mjs toelating
node tools/sponsorcontrole49.mjs "$map" "$SSL_SITE" dist/site 1 17 19
```

- [Clubs 68](clubjaar/clubs68.csv), [klassen 68](clubjaar/niveau68.csv), [loon naar selectiegrootte](clubjaar/loon68.csv) en [controle](clubjaar/controle68.csv). Het script levert ook alle afzonderlijke thuiswedstrijden. Zie de [wedstrijdregels van 68](clubjaar/publiek68.csv) en de [wedstrijdregels van 52](clubjaar/publiek52.csv). Elk bedrag voor een duel is het resultaat vóór de latere eventuele restitutie.
- [Clubs 52](clubjaar/clubs52.csv), [controle 52](clubjaar/controle52.csv) en de [herhaling 57](clubjaar/controle57.csv).
- [Vier jaren proef 28](clubjaar/clubs28.csv), [landen en klassen](clubjaar/niveau28.csv), [lonen](clubjaar/loon28.csv), [Europese uitsplitsing](clubjaar/verloop28.csv), [premies per wedstrijd](clubjaar/premies28.csv), [controle 28](clubjaar/controle28.csv) en [controle 7](clubjaar/controle7.csv). De klasse in de tabellen begint bij 1. Klasse 5 is de wachtkamer. In de club- en verloopstabel betekent Europese code 0 geen deelneming. Daarna volgen de drie toernooien vanaf 1. In de tabel per wedstrijd is de oorspronkelijke code van het duel behouden, vanaf 0. De drie groepswedstrijden zijn fasen 1–3, de halve finale 4–5 en de finale 6.
- [Roda 52](clubjaar/roda52.jsonl), [Roda 68](clubjaar/roda68.jsonl) en [afspraken rond de jaargrens](clubjaar/wissel68.jsonl). De arrays met de selecties van Roda bevatten spelerscode, naam, weekloon in euro’s, looptijd, gehuurd loonaandeel, promotiepremie en aanpassingsbeding. De jaargrensproef toont per beslismoment de bedragen en de werkelijk getekende latere wijzigingen. De selectie uit het besluitenregister van Roda bevat [proef 52](clubjaar/besluiten52.jsonl) en [proef 68](clubjaar/besluiten68.jsonl). Ook hier zijn de bedragen omgezet naar hele euro’s.

## Hercontrole op een opnieuw gebouwde versie

De brede herhaling bracht een kredietofferte aan het licht die een oude licentiebeperking verkeerd behandelde. In geval LK8 gaf de offerte toestemming terwijl er nog een jaar beperking gold. Na de correctie is dezelfde test zonder wijziging geslaagd. Op de opnieuw gebouwde versie slaagden alle 276 gevallen in de brede reeks en 84 in de aanvullende reeks, met deels overlappende tests. De aanvullende bondsproef slaagde ook afzonderlijk. De sponsor-, premie- en televisieschermen zijn nogmaals getest via de lokaal uitgepakte ZIP. In [de testgegevens](clubjaar/herhaling.txt) staan de versies, bestandsnamen en samenvattingen.
