# Voorcontracten bij de jaarovergang

**Onderwerpen 12-38, 13-11, 13-17, H-M07 en X-17.**

Een voorcontract bindt de speler en de nieuwe werkgever. De speler krijgt zijn tekenpremie bij de handtekening. Tot het einde van het seizoen blijft zijn oude arbeidsovereenkomst van kracht. De nieuwe club rekent met een toekomstige plaats en loonsom. Pas op de openingsdag start daar het loon. Een aanbod of uitgesteld gesprek is geen handtekening.

Twee oorzaken konden het verloop verhullen. Bij een faillissement van de oude werkgever behandelen zowel terugtrekking als boedelafwikkeling de ondertekende afspraak. Dit gaf een dubbel bericht. Bij een latere weigering kon een algemeen bericht drie mogelijkheden noemen. Bij spelers buiten de eigen dossiers bleef in de loopbaan alleen de belofte over. Nu registreert de speler één uitkomst met de juiste werkgever. Een pensioen wordt vastgelegd vóór het sluiten van het archief. De tijdlijn maakt het onderscheid tussen uitvoeren en vervallen ook zichtbaar voor een buitenstaander, zonder het weekloon prijs te geven. De premie blijft bij de speler, zoals bij de oorspronkelijke handtekening overeengekomen. Er ontstaat geen tweede betaling.

## Gecontroleerde kopieën van opgeslagen openingswereld 23901

Uitgevoerd met `node --test tests/voorcontractpad.test.mjs` en de echte bundels. De bron van de opening is de vaste 2.46.1-kopie in `tests/beginstanden`. Alle biedingen, beslissingen, betalingen en registraties lopen door de actuele functies. Onderstaande gevallen zijn vergelijkingsproeven. Standen bij een jaarwisseling zijn ingevoerd zonder wedstrijdsimulatie.

| Geval | Waarneming |
|---|---|
| Bradley Dupont, PSV naar Manchester City | Bod dag 86, bindend dag 87. € 143.000 tekengeld bij ondertekening en € 12.800 per week vanaf de volgende opening. Eén plaats gereserveerd. |
| PSV failliet | Na insolventie op dag 105 tijdelijk vrij met verplicht vervolg. Geen tweede aanstelling bij externe partij. Eén bericht. Na back-up en herstel één inschrijving, ook bij dubbel afhandelen. |
| Manchester City failliet | Geen loonaanspraak bij die club. Het PSV-contract blijft bestaan. De premie komt niet terug. Het verval blijft na herstel zichtbaar. |
| Gewijzigd eigendom of ontbrekende vrijgave | Geen inschrijving of eerste betaling. Een controle met een veranderd belang en een afzonderlijke met een ontbrekende vrijgave onderscheiden deze oorzaken van pensioen. |
| Amadou Kalulu, Gil Vicente naar Manchester City | Getekend voor twee jaar, € 12.000 premie, € 2.175 per week. In de ene kopie start hij normaal. In de andere valt de fitheid vóór de seizoenswissel terug naar 18. De pensioenafweging van de speler van 36 jaar verandert. Eén vermelding in het spelersarchief. |
| Ilias Michiels, Virton naar MVV Maastricht | ID `p1t52ekv-1` in 23901. Met € 500.000 kas en dezelfde persoonlijke voorwaarden weigert hij de wachtcompetitie. Als vierdeklasser lukt het MVV wel. Hij tekent voor één jaar, € 3.000 premie en € 800 per week. Bij de eerste jaarafsluiting is hij kort vrij met een bindende afspraak. De registratie op dag 0 volgt precies één keer. In de volgende jaarafsluiting zonder verlenging wordt hij werkelijk vrij van MVV. |

De eerdere loonberekening kwam uit op € 12.830 voor Dupont en € 2.169 voor Kalulu. De laatste controle gebruikt het bedrag dat de werknemer werkelijk heeft geaccepteerd. Bij de vroegere werkgever mag ook na een gewijzigde loonstap geen nieuw loon op het scherm komen.

Voor de aanvullende controle zijn ook `precontract42`, `precontract-finance42`, `wachten-voorcontract42`, `voorcontract-herweging44`, `loopbaan49`, `loopbaandatum44` en `retirement42` uitgevoerd. De eerste reeks had 49 geslaagde gevallen inclusief de eerste vier nieuwe proeven. De zes nieuwe gevallen zijn daarna samen opnieuw getoetst.

## Doorlopende wereld

`node tools/voorcontractsporen.mjs before-5-17.v8.gz 'Ilias Michiels' 'Lamine Kanté'` leest de lokale simulatiestand uit `tools/simulate.mjs`. Gebruik alleen eigen vertrouwde Node-controlebestanden. Deze berekening gebruikt geen nieuwe uitslag, spelmotor of matching op naam. De bron is de doorlopende proef 23901, worker `d082b05b007693d2074cdbb9f93b58de20de595b7230af101cba09e1b7a94ba0`, vóór de uitbreiding van de tijdlijn. Bij 6.780 actieve, vrije, opgeleide en gearchiveerde personen telt een overeenkomst alleen als uitgevoerd met dezelfde speler, de juiste nieuwe werkgever en de echte aansluiting op de volgende openingsdag. Pensionering bij de laatste werkgever is apart geteld.

| Jaar handtekening | Ondertekend | Aangesloten | Gestopt | Overig onverklaard |
|---|---:|---:|---:|---:|
| 1 | 123 | 122 | 1 | 0 |
| 2 | 151 | 150 | 1 | 0 |
| 3 | 222 | 220 | 2 | 0 |
| 4 | 217 | 217 | 0 | 0 |
| Totaal | 713 | 709 | 4 | 0 |

In deze doorlopende proef verlengt Ilias bij Virton in seizoen 2, 3 en 4. Op het einde van seizoen 4 volgt na degradatie een vertrekwens. De test met MVV bewijst twee verklaringen voor een status als vrije speler. De oorzaak van de historische waarneming blijft onbekend zonder de oorspronkelijke bestandstoestand. Hetzelfde geldt voor de oude steekproef van 1.750 toezeggingen. Daaruit zijn 1.710 aansluitingen en 35 pensioneringen gemeld. De vijf resterende persoonsdossiers zijn niet aanwezig. Ook een nu sluitende steekproef vult die dossiers niet in.

## Scherm en herstel

Chromium op de lokaal geïnstalleerde, daarna offline geopende Pages-ZIP doorliep met `python3 tests/voorcontractpad.py` drie geïmporteerde spelstanden. Bij de oude werkgever blijft het loon van de nieuwe werkgever privé. De profielkaart van de gestopte Kalulu toont het verval. Bij de spelende Kalulu zijn de aansluiting en de transfervrije overgang zichtbaar. De eerste controle vond een aanraakvlak van 36 pixels en overloop van het loon op dubbele tekstgrootte. De koppen en terugknop hebben nu ten minste 44 pixels hoogte. Lange bedragen kunnen onder de beschrijving springen. Alle drie kaarten zijn na herstel gecontroleerd op 320, 360, 390, 412, 844, 820 en 1440 pixels breed en opnieuw op 320 met dubbele tekst. Geen afsnijding of aanraakvlakken kleiner dan 40 pixels gemeten.


## Een speler zonder club kan al getekend hebben

Bij een faillissement van Gil Vicente komt Kalulu op dag 105 zonder werkgever te zitten. Hij heeft al getekend bij Manchester City. De vrije spelerslijst, het eigenaarskantoor en zijn loopbaankaart konden hem toen nog als beschikbaar tonen. De eigenaar van ADO kon zelfs een voorstel voorbereiden van € 2.550 per week en € 26.000 tekengeld. De laatste contractcontrole hield een dubbele aanstelling tegen. Eerder in het proces kon zijn zaakwaarnemer nog een ander bod uitlokken.

Nu is hij op naam te vinden in Wereld en Scout. Zijn loopbaankaart, spelersprofiel, favorieten, shortlist en vergelijking laten zien dat de overstap vastligt. Zoeken op vrije spelers, beschikbare aankopen of onderhandelingsbereidheid levert zijn naam niet op. Bij de toekomstige werkgever staat wie failliet is gegaan. De club ziet wat zij zelf met de speler heeft afgesproken. Een andere club ziet de bestemming, zonder loon en premie.

In een tweede kopie valt ook Manchester City weg op dag 126. De getekende afspraak vervalt, de reeds betaalde premie blijft bij de speler en de twee andere clubs kunnen hem opnieuw benaderen. In de tegenproef voor de aanbevelingen was hij de enige overgebleven kandidaat. Zo kon een volle lijst de uitkomst niet verhullen.

De offline browsercontrole in `tests/voorcontractstatus49.py` toetst beide toestanden en de inzage bij Manchester City, inclusief opnieuw openen vanuit de lokale opslag. De extra vierde kopie in `tests/voorcontractpad.py` is een later gepensioneerde Kalulu. De nieuwe club viel al weg vóór zijn afscheid. Dan moet de tijdlijn het faillissement als reden blijven tonen en mag de loopbaankaart zijn pensioen niet als oorzaak noemen.

## Pensioen en faillissement op dezelfde slotdag

De proeven in `tests/voorcontractslot49.test.mjs` gebruiken dezelfde handtekening van Kalulu als hierboven. De grote tekorten in de vergelijkingskopieën dienen om de boedelafwikkeling uit te lokken. De spelmotor beslist over het pensioen en beide licenties.

| Verloop | Vóór de correctie | Na de correctie |
|---|---|---|
| Gil Vicente valt op dag 105 weg. Kalulu stopt vóór de licentiebeslissing over Manchester City op dag 172. | Het spelersarchief vermeldde pensioen. Het kantoor van de nieuwe werkgever kreeg later het faillissement als reden. | Het voorcontract eindigt bij zijn pensioen. De plaats en het loon vallen direct vrij. Het bericht en het archief noemen allebei het pensioen. |
| Beide clubs verliezen hun licentie op dag 172. De volgorde van de clubnummers brengt Gil Vicente als eerste aan de beurt. | De speler rekende nog met werk bij de al afgewezen nieuwe werkgever. Hij ging door en kwam vrij op de markt. | Bij de afwikkeling telt ook het al genomen besluit over de nieuwe werkgever. Kalulu besluit in deze omstandigheden te stoppen. De reden van het vervallen blijft het faillissement van Manchester City. |
| Alleen Gil Vicente valt op dag 172 weg en Kalulu stopt ondanks zijn getekende contract. | Bij de registratie stond de toezegging nog open. De nieuwe club kreeg eerst te horen dat de speler zou komen. | Zijn pensioen beëindigt de afspraak één keer. De nieuwe club krijgt één eindbericht. |

In alle drie gevallen behoudt de speler de premie van € 12.000. Er komt geen nieuwe betaling, terugvordering of inschrijving. Het faillissement van alleen de oude werkgever blijft een geldige overstap toelaten als de speler doorgaat. Een verkoop of een overplaatsing vóór de startdatum is nergens afgedwongen.

## Vier kopieën van dezelfde beginstand met Ilias Michiels

In [de vergelijking met MVV](meting-3.0/markt/aansluitingen/mvv.json) maakt de ongewijzigde motor van 2.43 de wereld van MVV Maastricht aan met startwaarde 23901. Ilias Michiels speelt bij Virton onder nummer `p1t52ekv-1`. Hij weigert in deze stand een stap naar de wachtcompetitie. Als MVV een plaats ruilt met een vierdeklasser, accepteert hij op dag 87 een contract voor één jaar voor € 800 per week. MVV betaalt € 3.000 uit de kas van € 500.000. Alle vier kopieën gebruiken dezelfde voorwaarden. Alleen de twee kopieën met een faillissement krijgen een tekort bij Virton. Het spel behandelt de noodsituatie zelf. De proef geeft de standen van de competities op en doorloopt de vrijgave en aansluiting zonder wedstrijden na te spelen.

| Motor | Virton op dag 105 | Ondertekende afspraak nog geldig | Bij nieuwe opening | Extra betaling bij aansluiting |
|---|---|---|---|---:|
| 2.43 | Actief | Ja | Eenmaal ingeschreven bij MVV | € 0 |
| 2.43 | Failliet | Nee | Vrij | € 0 |
| 3.0 | Actief | Ja | Eenmaal ingeschreven bij MVV | € 0 |
| 3.0 | Failliet | Ja | Eenmaal ingeschreven bij MVV | € 0 |

In `cf67acc` beëindigde `endPre42` een voorcontract zodra een van beide clubs failliet ging. Na het faillissement van Virton bleven in de tijdlijn van Michiels alleen de eerdere handtekening en het faillissement staan. De afspraak was verdwenen. Dezelfde administratieve afhandeling in 3.0 houdt de afspraak in stand en bevestigt zowel het voortbestaan als de uitvoering. Tweemaal de aansluiting verwerken verandert de kas en inschrijving niet.

Deze proef laat een concrete oorzaak van de oude combinatie van een handtekening en een vrije speler zien. Ook het latere verstrijken van een uitgevoerd eenjarig contract en de tijdelijke vrijgave vóór de opening zijn mogelijke verklaringen. Welke oorzaak in de oorspronkelijke carrière speelde blijft onbekend. Een verse start bij MVV in de gemeten versie 3.0 geeft Michiels nog drie contractjaren bij Virton. Een aanbod op dag 86 is dan te vroeg.

### Eerste zomer met de motor van 2.43

Los van de vier kopieën loopt de herhaling van de historische proef met PSV. In de [eerste zomer](meting-3.0/markt/aansluitingen/243.json) sluiten alle 109 getekende afspraken aan op precies één inschrijving op dag 0 van seizoen twee. Het handtekeningsoverzicht vlak voor de afhandeling, de tijdlijnen en de werkelijke transacties zijn afzonderlijk vergeleken. Hier verlengt Michiels op dag 0 van seizoen één met drie jaar bij Virton voor € 632 per week. Een herlezing van de tijdlijnen op dag 14 en 126 in seizoen twee gaf voor de eerste zomer dezelfde 109 inschrijvingen als op dag 0. De 87 nieuwe handtekeningen op de laatst gemeten stand van dag 126 hebben allemaal een geldige toekomstige startdatum. Ze tellen pas mee na die zomer.

De historische totaaltelling in [de nulmeting](archief/44/nulmeting.json) noemt 40 ontbrekende aansluitingen. Bij 35 daarvan eindigde in dat seizoen ook de spelersloopbaan. Een samenloop met pensioen volstaat niet om de oorzaak toe te kennen. Het originele bestand per speler ontbreekt voor alle veertig en ook voor de vijf overige is geen zekere oorzaak vastgesteld.

## Elf jaarovergangen met vier meetmomenten

Voor proef 68 en 121 is ieder contract op vier momenten gecontroleerd. De eerste stand valt vóór de eerste handeling op dag 164. De volgende twee tonen het begin en het einde van dag 172. De vierde toont de openingsdag na de jaarwisseling. Ondertekening op dag 164 valt dus na de eerste meting. Op de laatste dag kwamen er nog twintig handtekeningen bij. Bij alle 2.298 afspraken viel de start na de laatste speeldag. Geen van deze afspraken mocht vóór de opening als ontbrekende aansluiting worden geteld.

Het uitlezen van de tijdlijn via `voorcontractsporen.mjs` en het vergelijken van de volledige afspraken en inschrijvingen via `aansluitingen49.mjs` geven voor alle gevallen dezelfde persoon, datum, naam, nieuwe werkgever, loon, uitkomst en feitelijke bestemming. De 2.059 eerder vastgelegde dossiers zijn veld voor veld gelijk gebleven.

| Proef | Seizoen | Begin dag 164 | Begin dag 172 | Eind dag 172 | Ingeschreven | Pensioen | Toegezegde tekenpremies |
|---|---:|---:|---:|---:|---:|---:|---:|
|68|1|140|140|141|141|0|€ 7.531.000|
|68|2|142|156|161|158|3|€ 14.051.000|
|68|3|189|203|203|202|1|€ 19.398.000|
|68|4|210|232|235|235|0|€ 20.251.000|
|121|1|132|133|133|133|0|€ 7.806.000|
|121|2|179|189|189|187|2|€ 13.382.000|
|121|3|244|264|265|263|2|€ 22.462.000|
|121|4|237|254|258|254|4|€ 19.809.000|
|121|5|227|237|239|236|3|€ 21.805.000|
|121|6|222|233|235|234|1|€ 18.644.000|
|121|7|220|237|239|238|1|€ 21.940.000|
|Totaal||2.142|2.278|2.298|2.281|17|€ 187.079.000|

Bij de 2.281 inschrijvingen kwamen looptijd, rol, weekloon en tekenpremie exact overeen met de ondertekende afspraak. Iedere aansluiting had één registratie in het transferoverzicht zonder transfersom en één bevestiging in de tijdlijn. Bij alle zeventien andere gevallen stonden de reden en de datum in het pensioenarchief. De afgesproken premies waren samen € 761.000 voor deze zeventien spelers. De tabel toont de ondertekende bedragen. De afzonderlijke betaalproeven bij ondertekening, faillissement en pensioen staan hierboven.

In 68 stopten Nathan Sissoko, Kristian Jørgensen, Paul Fuchs en Hugo Bertrand. In 121 waren dat Mattéo Fofana, Paul Fuchs, Arthur Dupont, Nicolas Compaoré, Fredrik Nilsen, Mateo Kovačević, Domenico Rinaldi, Ahn Hyun-woo, Sandro Greco, Finn van Dijk, Gustav Dahl, Jonas Michiels en Niels Smit. Beide spelversies begonnen met dezelfde startwaarde. Paul Fuchs tekende in die werelden op verschillende dagen en voor andere premies.

Een extra controle van de [internationale bewegingen](meting-3.0/markt/grensloop/README.md) vond in de vier en twee daar gevolgde seizoenen op beide routes dezelfde gegevens, inclusief de bedragen en de twee externe afspraken die door pensioen vervielen.

### Ilias in de doorlopende werelden

In 68 verdween zijn vertrekwens nadat Virton in seizoen twee de wachtcompetitie won. Hij verlengde in seizoen drie op dag 0 en 164. Bij de volgende twee openingen zat hij nog bij Virton.

In 121 wilde hij op dag 146 van het eerste seizoen vertrekken wegens te weinig minuten. Op dag 172 van seizoen drie eindigde zijn contract bij Virton omdat de rol hem niet paste. Bij de opening daarna was hij vrij zonder voorcontract. Op dag 47 van seizoen vier tekende hij voor twee jaar bij Deinze. De inschrijving, tijdlijn en [lijst van biedingen](meting-3.0/markt/kleine-clubs/121/biedingen.csv) komen overeen. Zijn weekloon was € 677 en de premie € 3.000. Op dag 26 van seizoen vijf verlengde hij tot vier jaar voor € 618 per week. Op dag 107 wilde hij opnieuw meer spelen.

De [vijf vervolgmetingen](meting-3.0/markt/aansluitingen/ilias.jsonl) bevestigen nog een vrije periode. Op de ochtend van dag 17 in seizoen zes had hij drie contractjaren bij Deinze. Later die dag beëindigden speler en club het contract in onderling overleg. Op dag 19 was hij vrij, op dag 22 al sinds dag 20 bij Sheffield United. Hij tekende voor een seizoen met € 732 weekloon en € 3.000 premie. Op dag 164 verlengde hij voor twee seizoenen tegen € 618. Na promotie uit de wachtcompetitie steeg het weekloon volgens de afgesproken loonaanpassing met 12% naar € 692. Later op dag 0 verlengde hij bij Sheffield United als reserve voor twee jaar en € 549 per week. Bij de opening van seizoen acht had hij nog één jaar te gaan. In de eerste zeven seizoenen had hij nergens een voorcontract. De gepensioneerde Michiels uit de tabel is Jonas (`p1bhb9h7-1`), een andere speler.

## De zevende zomer opnieuw gespeeld

Bij [de nieuwe controle](meting-3.0/markt/aansluitingen/zomer7.json) las de aangepaste motor de ongewijzigde stand na dag 172 van seizoen zeven. Ditmaal stonden alle uitslagen, posities, salarissen en voorcontracten al vast. Alle 239 voorcontracten zaten vooraf nog op de lijst. In het nieuwe jaar waren er 238 eenmalige inschrijvingen onder de overeengekomen voorwaarden. Niels Smit stopte. Zijn handtekening op dag 170 voor € 565 per week had geen tekenpremie.

De controle vergeleek bij alle 162 toekomstige werkgevers de kas en geboekte premies direct vóór en na inschrijving. Daarna verwerkte de motor de inschrijvingen nog eens. Beide keren was het verschil € 0. De berekening onderscheidt deze stap van de andere afrekeningen bij de jaarovergang. Deze herhaling telt als controle van dezelfde zomer.

## Herhalen

De compacte spelgegevens voor [68](meting-3.0/markt/aansluitingen/68.jsonl.gz) en [121](meting-3.0/markt/aansluitingen/121.jsonl.gz) zijn per jaar gesorteerd op persoonsnummer. De Python-toets werkt zonder de oorspronkelijke spelopslag. Gebruik voor nieuwe metingen uitsluitend eigen vertrouwde controlebestanden uit de tienseizoenenproef. De variabele `bron` wijst naar de betreffende proefmap, `uit` naar een eigen uitvoermap.

```bash
node tools/aansluitingen49.mjs "$bron" "$voltooide_jaren" p1t52ekv-1 >"$uit/lijst.jsonl"
node tools/voorcontractsporen.mjs "$bron/after-1.v8" 'Ilias Michiels'
node tools/aansluitingen49.mjs "$bron121" --speler p1t52ekv-1 6-17 6-19 6-22 6-172 7-0
node tools/voorcontractzomer49.mjs "$bron121/before-7-172-close.v8.gz"
python3 -B tests/aansluitingen49.py
node --test --test-concurrency=1 tests/{voorcontract*,precontract*,wachten-voorcontract42,scouting49,marktgrens44,loopbaan49}.test.mjs
python3 -B tests/voorcontractpad.py
python3 -B tests/voorcontractstatus49.py
```

De tweede reeks gebruikt de in een eigen map uitgepakte Pages-ZIP van `cf67acc` en de eerste voltooide zomer van `tools/herhaal243.mjs`. De vergelijking met MVV vereist alleen de twee spelmotoren.

```bash
node tools/voorcontractmvv49.mjs "$site243"
node tools/voorcontractsporen.mjs "$herhaling/hervat.v8.gz" 'Ilias Michiels' >"$uit/sporen.json"
python3 -B tools/voorcontract243.py "$herhaling/periode-1-168.jsonl.gz" "$uit/sporen.json"
```

## Nader onderzoek van de aanmeldingen

Het [vervolgonderzoek](meting-3.0/markt/aansluitingen/slot.md) koppelt dertien zomers aan inschrijvingen en pensioneringen. De oorspronkelijke melding over MVV, de reconstructie van Virton en de andere loopbanen van Ilias Michiels blijven afzonderlijke gevallen.
