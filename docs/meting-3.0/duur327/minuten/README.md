# Welke speeltijd dacht de huurclub te kunnen bieden?

**De zeven eerder gevonden reserves misten hun afspraak. Bij het tekenen zag de huurder er pas twee als reserve.** Met de echte selectie en kalender op dag 27 vinden we nog één reserve, Tiago Costa. Ook hij miste het doel. Bij alle 94 binnenlandse ondertekeningen volgt de afspraak de toenmalige raming en de bestaande berekening. Er is wel een duidelijk risico bij de keuze van spelers die de scout bijzonder gunstig heeft beoordeeld.

Deze controle vult de [brede vergelijking rond Aston Villa](../villa/README.md#brede-controle-van-seizoen-1) aan. Ze gebruikt de eerste zomer van proef 327 en de feitelijke beslissingen in twee versies. De [samenvatting en individuele controles](controle.json) bevatten onder meer alle gemiste doelen en de geslaagde afspraken die in een van de toetsen onder druk stonden.

## Welk moment vergelijken we?

- De huurder kent de eigen selectie. Van de kandidaat heeft hij een scoutrapport. Meteen vóór de handtekening lezen we het werkelijke rapport en het definitieve voorstel. We herhalen de minutenraming op dezelfde ochtend, met dezelfde bezetting en looptijd. De motor berekent per periode hoe vijf plaatsen over de inzetbare spelers worden verdeeld.
- De speler kent zijn eigen kwaliteiten. We vergelijken zijn onafhankelijke raming voor dezelfde huurclub. Deze tweede berekening is onderdeel van de bestaande onderhandeling. De huurder krijgt geen inzage in de privébeoordeling. De speler en zijn werkgever mogen ondanks hun eigen lagere verwachting instemmen. Het verschil met de raming van de scout is dus al meetbaar **vóór** een andere aankoop.
- Op de ochtend van dag 27 heeft de huurder de speler zelf in dienst. We berekenen de minuten opnieuw met de volledige groep, actuele kalender, bekende afwezigheid en terugkeerders. Een reserve staat bij deze meting in alle relevante perioden buiten de eerste vijf. De rangorde geeft een voorkeur aan. De spelmotor verdeelt de minuten met een geleidelijke overgang tussen de vijfde en zesde speler. Rang zes sluit veel minuten niet uit.
- Voor de afloop gebruiken we de oorspronkelijke seizoensmeting van **8ad180ca**. We delen officiële clubminuten door beschikbare minuten bij de huurder, ook bij eerder beëindigde huur. Alleen het **oorspronkelijke** percentage telt hier. De meting doet geen uitspraak over verwijtbaarheid, aanvullende afspraken of sancties.

## De acht op dag 27

De eerste rang is die uit het rapport, de tweede die van de speler bij ondertekening, de laatste die van de eerste periode op dag 27. Alle aandelen in procenten.

| Club en speler | Dag | Rang | Huurder | Speler | Doel | Raming dag 27 | Werkelijk | Beschikbaar |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| Bochum · Tiago Costa | 1 | 2 → 5 → 6 | 96,24 | 55,07 | 67 | 32,33 | 37,42 | 1.170 |
| Rayo Vallecano · Jesús Moreno | 5 | 4 → 4 → 6 | 97,91 | 97,56 | 75 | 64,95 | 52,31 | 1.170 |
| Estoril · Allan Correia | 7 | 2 → 5 → 6 | 99,81 | 94,59 | 72 | 63,71 | 60,42 | 1.350 |
| Mallorca · Borja Alonso | 7 | 3 → 6 → 6 | 82,96 | 40,57 | 68 | 42,03 | 22,55 | 630 |
| Arouca · Kai Hofmann | 16 | 1 → 5 → 7 | 95,14 | 57,44 | 68 | 29,39 | 28,77 | 1.350 |
| Aston Villa · Ole Hagen | 19 | 7 → 7 → 7 | 10,12 | 18,23 | 7 | 18,23 | 4,27 | 1.440 |
| Werder Bremen · Raúl Sosa | 21 | 6 → 6 → 7 | 14,50 | 13,57 | 10 | 1,98 | 0,00 | 1.440 |
| Santa Clara · Unai Herrera | 25 | 4 → 6 → 6 | 91,97 | 50,99 | 76 | 50,99 | 27,86 | 450 |

Costa ontbrak in de eerdere vergelijking bij sluiting door een toen ontbrekende jeugdbeoordeling. Op de echte ochtend is de groep wel beschikbaar. Bij Hofmann wijzigt de raming op dag 27 binnen de resterende competitie van plaats zeven over acht duels naar zes over zeven duels. De 29,39% omvat beide perioden. Bij Costa, Alonso en Herrera eindigde de huur respectievelijk op dag 112, 71 en 56. Er zijn geen latere minuten in hun noemer opgeteld.

**Verschillende oorzaken.** Bij Alonso en Herrera kende de huurder de kandidaat al voor de ondertekening te veel kwaliteit toe. Beiden kwamen in de privébeoordeling al op plaats zes, zonder volgende zomerversterking. Bij Moreno en Correia past het doel ruim in beide oorspronkelijke ramingen. Bij Rayo volgden Klein en Santoro, Estoril kocht Wilson. Sosa kreeg even later Maier voor zich. Bij Hofmann kwamen Stevens en Thompson erbij. De verandering tussen de ochtenden omvat ook de gewijzigde kalender en bezetting. Afzonderlijke transacties zijn hier niet teruggedraaid. Hagen had juist een hogere eigen verwachting en er volgde geen nieuwe zomeraankoop. Zijn vier invalbeurten leverden uiteindelijk minder op dan beide ramingen.

## Welke richting zit er in de verwachtingen?

Er waren 96 inkomende huren. De twee van externe werkgevers hadden geen doel. Van de 94 tussen speelbare clubs hadden er vijf geen doel en 89 een positief doel. Van die 89 misten er twaalf hun afspraak. Bij de acht reserves op dag 27 ging het achtmaal mis, bij de overige 81 viermaal. De acht zijn geselecteerd op hun latere positie. Deze cijfers zijn daardoor ongeschikt als faalkans die de AI bij het ondertekenen zou kunnen gebruiken.

| Groep met positief doel | Aantal | Doel gemist | Gemiddeld doel | Huurder | Speler | Dag 27 | Werkelijk |
|---|---:|---:|---:|---:|---:|---:|---:|
| Alle | 89 | 12 | 72,08% | 96,06% | 91,67% | 88,26% | 89,16% |
| Reserve volgens rapport bij tekenen | 2 | 2 | 8,50% | 12,31% | 15,90% | 10,11% | 2,14% |
| Reserve volgens speler bij tekenen | 4 | 4 | 40,25% | 49,89% | 30,84% | 28,31% | 13,67% |
| Reserve op dag 27 | 8 | 8 | 55,38% | 73,58% | 53,50% | 37,95% | 29,20% |
| Eerste vijf op dag 27 | 81 | 4 | 73,73% | 98,28% | 95,44% | 93,23% | 95,08% |

Elke speler telt eenmaal per groep. De groepen overlappen. Bij de acht reserves lag het gemiddelde doel 26,18 procentpunt boven het uiteindelijke gebruik. Bij ondertekening lag het doel 18,21 punten onder het eigen rapport. Met de kennis van de speler viel de prognose 20,08 punten lager uit. Tot dag 27 ging er nog 15,55 punt af en de gerealiseerde inzet bleef 8,75 punt onder die raming. De afzonderlijke stappen zijn afgerond. Dit is een uitsplitsing van de prognoseverschillen. Het laatste verschil kan mede door keuzes van de trainer en veranderde omstandigheden ontstaan.

### Selectie van de gunstigste rapporten

Voor de eerste twee stappen tellen we per dag, huurder en kandidaat de eerste berekening van die stap. Latere dagen en andere clubs kunnen dezelfde speler opnieuw beoordelen. De middelste stap begint na de eerste bereidheid van de speler, vóór de financiële en contractuele vergelijking. De laatste regel gebruikt het rapport van de definitieve beslissing.

| Stap | Aantal | Niveau te hoog | Te laag | Gemiddelde afwijking |
|---|---:|---:|---:|---:|
| In de huurzoektocht beoordeeld | 113.581 | 44.806 | 43.493 | +0,03 |
| Verder besproken | 2.668 | 1.535 | 587 | +0,75 |
| Getekend tussen speelbare clubs | 94 | 71 | 6 | +1,28 |

De scout beoordeelt vooral de uiteindelijke aanwinsten te gunstig. Het geheel aan rapporten is veel evenwichtiger. Ook de samenstelling van de groepen verandert. Dit patroon past bij selectie van gunstige rapporten. De cijfers bewijzen geen algemene fout in de willekeurige afwijking van de scout.

## Wat de motor berekent

[De huurbeoordeling](../../../../src/world/loans.js) maakt in `review42` een afzonderlijke schatting voor de huurder en voor de speler. `offer27` stelt alleen bij voldoende belang voor de verhuurder een percentage voor. Dat is het afgeronde product van de verwachte officiële inzet in procenten en `0,50 + 0,32 × jeugdvoorkeur verhuurder + 0,12 × risicobereidheid huurder`. De definitieve afspraak, het oorspronkelijke voorstel en de onafhankelijk berekende uitkomst kloppen bij alle 94. In deze steekproef bleef elk positief doel onder de eigen raming van de huurder. Er is geen vermenigvuldiging van alle geplande duels met een percentage dat alleen voor een korte huur geldt.

Voor vijf van de 89 lag het doel al boven de onafhankelijke spelersraming. Costa, Alonso, Hofmann en Herrera misten het. Andreas Knudsen haalde in Brugge 73,84% bij 67% afgesproken en 62,41% eigen verwachting. Op dag 27 lagen twaalf ramingen onder het doel. Acht daarvan werden gemist, vier alsnog gehaald, onder wie Dedić bij Villa. De club mag een reserve huren en de trainer behoudt de vrijheid om later te kiezen.

### Gevoeligheid voor bestaande scoutmarge

In [de extra herhaling](marge.json.gz) gebruiken we de in het rapport opgenomen typische afwijking van het gemiddelde niveau. De [bestaande berekening](../../../../src/world/market.js) houdt rekening met de gedeelde beoordelingsfout en de afzonderlijke fouten op de vier eigenschappen. We verschuiven die vier beoordelingen tegelijk met een halve en een hele marge, in beide richtingen. De waarden blijven tussen 1 en 99. Naam, profiel, selectie, rol, contract, wedstrijden en definitief voorstel blijven ongewijzigd. Dit zijn afzonderlijke berekeningen met de informatie van de huurder. De onderkant is geen absoluut minimum.

| Als de raming onder het oorspronkelijke doel valt | Aantal | Doel gemist | Doel gehaald |
|---|---:|---:|---:|
| Bij een halve marge lager | 4 | 3 | 1 |
| Bij een hele marge lager | 12 | 7 | 5 |

Bij Hagen gaat 10,12% via 4,55% naar 1,92%. Bij Sosa gaat 14,50% via 6,94% naar 2,82%. Bij Alonso wordt 82,96% eerst 61,56% en daarna 36,36%. Bij Herrera wordt 91,97% eerst 77,78% en daarna 54,05%. Bij Hofmann komt zelfs de lagere raming van 69,39% boven het doel van 68%. De reserveplek op dag 27 was op deze wijze niet te voorzien. Het onderzoek past geen enkel bod aan. Bij een ander percentage kunnen alle drie de partijen anders reageren.

## Waar onzekerheid al meetelt

1. [De sportieve waardering](../../../../src/world/recruitment.js) in `recruitScore` trekt bij de gewone bijdrage al iets af voor een onzekere waarneming. De club neemt de hoogste van de gewone bijdrage en de reservebijdrage. Alleen bij een positieve huurwaardering, een onvolledig rapport, minstens zeven beschikbare spelers en geen direct tekort volgt ook een herwaardering aan de onderkant. Het spel kiest de laagste van de eerdere waardering en de met inzicht en risicohouding gewogen herwaardering. De twee kortingen worden dus niet bij elkaar opgeteld. Bij Hagen en Sosa was er een direct tekort, bij Alonso en Herrera was de groep gedekt.
2. [De huurprijs en inzet](../../../../src/world/loans.js) wegen via `interest42`, `tenant42` en `service49` de sportieve waarde, verdringing, onbenutte inzet en bestaande afspraken. Bij een koopoptie speelt het vertrouwen in het rapport opnieuw een rol voor **de latere overname**. De beoordeling van koopalternatieven houdt ook rekening met hun eigen scoutsoordeel.
3. Bij een concrete toezegging beperken de speler en verhuurder het geloofwaardige deel al aan de hand van de twee uiteenlopende ramingen, hun ervaringen, vertrouwen en financieel risico. De vermenigvuldigingsfactor in de voorgestelde speeltijd is al kleiner dan één. Die factor bevat de jeugdvoorkeur en de risicohouding, zonder de spreiding van een specifiek rapport. Een hogere toezegging koopt geen extra minuten. Het getekende doel kan later wel de aandacht van de trainer en de verstandhouding beïnvloeden.

**Beoordeling.** Er is geen aangetoonde rekenfout bij de toezegging. Er is wel een selectie-effect rond de grens van de vijf en een risico op verdringing na ondertekening. De meeste in dit onderzoek gevonden reserves werden bij hun komst gezien als basisspeler. De ene zomer toont geen structurele fout voor iedere reserve. Een vaste grens op plaats zes, een verplichte basisplaats of standaard verlaging van iedere belofte is daarmee onvoldoende onderbouwd.

Een afzonderlijke proef zou de gevoeligheid voor een te gunstig rapport alleen bij het **standaard voorgestelde percentage** kunnen laten meewegen. Behoud de centrale verwachting in de stafweergave en de zelfstandige inschatting van de speler. Laat de expliciete keuze van mens en AI vrij. [De invoer](../../../../src/ui/transfer-terms.js) gebruikt bij openen hetzelfde `offer27` als [de autonome club](../../../../src/world/deals/verhuur.js). De latere beoordeling hoort dezelfde voorwaarden te toetsen. Een extra straf op de sportieve waardering, de betaling of op een gemiste afspraak zou het risico opnieuw aanrekenen. Controleer bij eventuele vergelijking ook het aantal afgewezen en afgezwakte toezeggingen, de werkelijk gespeelde minuten en het aantal zinvolle plaatsingen. Minder gemiste doelen kan eenvoudigweg komen door lagere doelen.

## Rekenkosten van een tweede raming

We herhaalden de openingsmarkt van f5e7e4cf tweemaal op één vaste kern. Per beoordeling in `review42` met een onvolledig rapport en positieve marge werd één keer een extra kopie van het rapport gemaakt. De vier eigenschappen daalden met de eigen marge, tot minimaal 1. De meting omvat de nieuwe `minutes42` met dezelfde einddag en de omzetting naar een aandeel van de inzetbare officiële minuten. Het gevolg voor de voorgestelde speeltijd is niet toegepast. De SHA-256 van het gehele vergelijkbare meetresultaat bleef gelijk.

| Meting | Extra ramingen | Extra processortijd | Per raming gemiddeld | Processortijd volledige kalenderstappen | Aandeel |
|---|---:|---:|---:|---:|---:|
| [Klok van de hoofdthread](kosten.json) | 3.869 | 34,0 ms | 8,8 µs | 41,03 s | 0,083% |
| [Met aanvullende tijdmeting](duur.json) | 3.869 | 48,4 ms | 12,5 µs | 39,93 s | 0,121% |

De klok van de hoofdthread is te grof voor de afzonderlijke aanroepen. Het gemiddelde hierboven is de som van de tijdvakken gedeeld door het aantal metingen. Voor de verdeling gebruiken we alleen de fijnere klok voor verstreken tijd in de tweede proef. De mediaan bedroeg 9,17 µs, het 95e percentiel 24,18 µs. De som van de verstreken tijden was 81,74 ms, inclusief eventuele onderbrekingen. De tijdvakken bevatten meetruis. De volledige kalenderstappen omvatten ook andere beslissingen en zestien wedstrijden. Het is geen snelheidsvergelijking tussen twee volledige builds of een meting op een telefoon.

Er waren 2.781 AI-besprekingen inclusief herbeoordelingen in `discuss`. Het hogere aantal van 3.869 komt van de ruimere meting over alle relevante `review42`-oproepen. Bij hetzelfde gemiddelde zouden alleen die besprekingen circa 24 tot 35 ms extra processortijd vragen. De 12.993 berekeningen van een voorstel in `offer27` omvatten ook andere voorwaarden voor dezelfde speler. Daarvan hadden 5.121 een automatisch voorgesteld positief doel zonder eigen invoer. De raming kan per beoordeling worden gedeeld tussen loonverdelingen en koopvormen. Bij een gewijzigde selectie, kalender of waarneming is een nieuwe berekening nodig.

## Herhalen

Het [meetprogramma](../../../../tools/huurminuten329.mjs) draait vanaf de projectmap. Met de meegeleverde waarnemingen zijn de controles zonder lokale testspellen uit te voeren.

```bash
set -eo pipefail
d=docs/meting-3.0/duur327/minuten
node tools/huurminuten329.mjs controle | cmp "$d/controle.json" -
```

[8ad180ca](8ad.json.gz) en [f5e7e4cf](f5.json.gz) gebruiken Node 24.22.3, `createWorld(null,23901)`, `exact=true` en `perHalf=20`. De waarnemers lezen de beslissingen in het geheugen. Alle 272 clubs sluiten op de ochtenden van dag 0, 17, 19 en 27 aan op de oorspronkelijke kas, geordende spelers en beschikbaarheid. De huurbewegingen, gespeelde uitslagen en lengte van de oorspronkelijke opslag zijn gelijk. **Tussen de twee herhalingen** zijn ook de hashes van de hele spelwereld op die vier ochtenden identiek, net als de beoordelingen en ondertekeningen. De oorspronkelijke opslag bevatte alleen de lengte van de wereld en de hash van de uitslagen. Geen herhaling liep voorbij dag 27. Het latere gebruik uit [de originele meting](../villa/breed.json) bewijst geen identieke afloop onder f5e7e4cf.

In de gecomprimeerde bestanden staan in `signs` de definitieve besluiten, in `close` de stand van dag 27. `report` gebruikt het rapport van de huurder en `full` de eigen beoordeling van de speler. In `seen` en `real` staan kracht, precisie, massa, conditie, fitheid en profiel. Het detailveld `role` is de beleidsvoorkeur voor direct resultaat van de ontvangende club (`b.now`). `available` in beide ramingen telt wedstrijden, bij de werkelijk gespeelde inzet in het overzicht zijn het minuten. `goal` is een heel percentage, `share` en `doel` zijn fracties. `shares` in de margeproef bevat achtereenvolgens de raming bij een hele en halve marge lager en een halve en hele marge hoger. Bij alle tijdvakken controleert het programma dat de aandelen optellen tot vijf.

Voer voor een volledige herhaling de metingen achter elkaar uit. Stel `oud` en `nieuw` in op de sitemappen van beide workers en `proef` op de map van de oorspronkelijke huurloop. De map bevat onder andere `1-27.json.gz` en `1-27-opslag.json`. Kies voor `kern` één beschikbaar processornummer. De gebruikte tijden zullen variëren. De tellerstanden en de verwijzing naar de gecontroleerde spelwereld moeten gelijk blijven.

```bash
set -eo pipefail
d=docs/meting-3.0/duur327/minuten
uit=$(mktemp -d)
meting() {
  SSL_SITE="$1" taskset -c "$kern" node tools/huurminuten329.mjs "$proef" "${@:2}"
}
meting "$oud" | gzip -n >"$uit/8ad.json.gz"
meting "$nieuw" | gzip -n >"$uit/f5.json.gz"
meting "$nieuw" marge | gzip -n >"$uit/marge.json.gz"
meting "$nieuw" kosten >"$uit/kosten.json"
meting "$nieuw" duur >"$uit/duur.json"
node tools/huurminuten329.mjs controle "$uit" | cmp "$d/controle.json" -
for versie in 8ad f5 marge
do
  cmp <(gzip -dc "$uit/$versie.json.gz") <(gzip -dc "$d/$versie.json.gz")
done
```
