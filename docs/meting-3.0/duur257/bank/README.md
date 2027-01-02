# Wat verandert er als clubs op minstens zeven spelers rekenen?

Vijf spelers volstaan voor de inschrijving. Om aan de aftrap ook twee wissels te hebben moeten er zeven inzetbaar zijn. Een selectie van zeven laat daarvoor geen ruimte voor uitval. Een drukke kalender, weinig hersteltijd of verwachte vertrekken kunnen een grotere selectie rechtvaardigen.

## De bank op wedstrijddagen

De [waarnemer](../../../../tools/lineup-audit.mjs) legde in de oorspronkelijke [tien seizoenen](../README.md) per club alle geregistreerde spelers en de feitelijke bezetting bij de aftrap vast. Van de 42.886 clubopstellingen waren er 1.041 met precies zeven contractspelers inclusief huur. Daarbij ontbrak 48 keer minstens één van de twee wisselopties. Negen keer bleef de hele bank leeg. In 451 van die 1.041 gevallen speelde minstens één invaller en 14 keer kregen er twee speeltijd. Twee reglementaire uitslagen zonder aftrap vallen buiten de tabel.

| Geregistreerd op de wedstrijddag | Clubopstellingen | Minder dan twee wissels beschikbaar | Lege bank |
|---|---:|---:|---:|
| 5 | 110 | 110 | 110 |
| 6 | 138 | 138 | 6 |
| 7 | 1.041 | 48 | 9 |
| 8 | 3.467 | 26 | 1 |
| 9 of meer | 38.130 | 7 | 1 |

Dit [historische verband](veld.txt) is beschrijvend. Dezelfde club komt vaker terug. Kas, trainingsmogelijkheden, spelerskwaliteit en programma verschillen ook. De cijfers voorspellen niet wat één extra contract die club zou opleveren. Alle 77 clubseizoenen met vijf of zes spelers bij opening haalden toen de inschrijving. Daarvan hadden er op de inschrijfdag 35 minstens zeven inzetbare spelers. Van de 49 met hooguit vier bij opening misten er 28 de inschrijving.

## Dezelfde tien ochtenden, twee versies

Elk begin van seizoen 1 tot en met 10 is apart herladen uit carrière 23901 van proef 257. Iedere motor speelde uitsluitend dag 0, met de werkloze trainer buiten de besluitvorming. Per seizoen bleef de hele markt actief. De eerdere versie edada7d1 en de aangepaste versie cf25d2c7 kregen exact hetzelfde bestand. Dit zijn twintig herhalingen van losse dagen. De winter en volgende seizoenen zijn niet opnieuw doorgerekend.

We volgden alle 126 clubseizoenen waarin de club met zes spelers of minder opende. Al deze clubs hadden de vacatures op de agenda. Alle 83 zonder verbod gingen ook echt op zoek. De andere 43 hadden een transferverbod. Bij 60 was de kas nul of negatief en bij 58 was er geen positieve loonruimte in het selectieplan. Deze categorieën overlappen.

| Uit de [marktdagen](markt.jsonl.gz) | Eerder | Aangepast |
|---|---:|---:|
| Doel onder zeven bij de raming voor de volgende zomer | 10 | 0 |
| Bekeken kandidaten, per zoekende club geteld | 16.277 | 16.596 |
| Clubs met minstens één koop- of huurvoorstel op hun lijst | 40 | 40 |
| Clubs met een lopend binnenlands bod na dag 0 | 21 | 19 |
| Ingestroomde spelers | 25 | 27 |
| Vertrokken spelers | 4 | 3 |
| Clubs met minstens zeven spelers na dag 0 | 8 | 10 |

De raming van het tekort bij mogelijk vertrek veranderde in 118 van de 126 gevallen. Huesca en Casa Pia hadden de volgende ochtend hun zevende speler al binnen. In de eerdere versie hadden ze nog een bod lopen. Die vroege voorsprong kan dus verdwijnen. Voor de overige clubs veranderde de bezetting na de eerste dag alleen bij Famalicão. Deze ene dag geeft geen uitsluitsel over de latere gevolgen voor de inschrijving of de financiën.

Het [selectieplan](../../../../src/world/recruitment.js) hield al rekening met twee wisselplaatsen. Bij minder dan zeven inzetbare spelers zette `watchCover42` de zoektocht in gang. Ook `coverPlan42` en `building42` hielden al ruimte voor twee invallers. De nieuwe ondergrens geldt daarnaast in de actuele bezettingsraming, de raming voor de volgende zomer en de schatting van het tekort na mogelijk vertrek. Die laatste schatting beïnvloedt hoeveel contacten de scout verdeelt. Bij het [bepalen van de prijs](../../../../src/world/prices.js) speelt een korting voor overbezetting pas als er na vertrek zeven alternatieven overblijven. Een wens om te vertrekken, schulden of een contractuele afspraak blijven afzonderlijk meetellen.

Van de 126 clubseizoenen met hooguit zes viel het actuele doel bij de oude motor slechts eenmaal onder zeven. Real Oviedo opende seizoen 8 met één speler en een doel van 6,996. Bij de 178 selecties met zeven spelers lag het steeds op minstens zeven. Bij de 371 met acht spelers viel het er twee keer onder.

De [prijsproef](prijs.jsonl.gz) toetst 4.797 individuele verkoopramingen zonder specifieke koper, overnamepercentage of onderhandelingen. Bij hooguit zes spelers bleven alle 583 vraagprijzen gelijk. Bij zeven stegen 44 van de 1.246 vraagprijzen, uitsluitend voor reserves. De mediane stijging bij die 44 was €2.000. Bij acht spelers stegen 15 van de 2.968 prijzen. Dat gebeurde alleen bij Union SG in seizoen 1 en Club Brugge in seizoen 2, de twee clubs met acht waarvoor het actuele doel omhoogging. De beoordeling of een speler overtallig was, werd aangeboden of eerst vervangen moest worden, veranderde nergens. Een hogere raming betekent nog geen hogere verkoopopbrengst.

**Casa Pia, seizoen 7.** De club begon met zes spelers. In beide versies was het actuele doel 8,05. De raming van het tekort bij mogelijk vertrek steeg van 1,66 naar 1,96. De scout bekeek 147 in plaats van 142 namen. Voorheen bleef een bod op Eoin O'Brien lopen. Nu tekende Adalberto Andrade transfervrij. De club telde de volgende ochtend zeven spelers. Dit ene eerdere akkoord bewijst geen blijvend voordeel.

## Hoeveel bruikbare huurkansen blijven liggen?

Voor de [extra controle](alternatief.jsonl.gz) kozen we de openingsdagen van seizoen 3 en 5. Negen clubs met hooguit zes spelers zochten op de markt zonder een voorstel over te houden op hun koop- of huurlijst. Hun scouts hadden 1.109 huurdossiers samengesteld, geteld per combinatie van club en kandidaat. Na de 28 gewone gesprekken hebben we in een afzonderlijke proef de 1.081 overige dossiers in kleine groepen aan dezelfde huurbeoordeling voorgelegd. Geen ervan leverde een positief gewaardeerd voorstel op dat door alle toetsen kwam. De eindtoestand van elke dag bleef gelijk aan die van de gewone herhaling.

ADO Den Haag had 149 huurdossiers en PEC Zwolle 141. De gesprekken met transfervrije spelers liepen bij ADO tien keer vast op het budget en vier keer op het loon. Bij PEC ging het om negen budgetbezwaren, twee loonbezwaren en drie spelers die weigerden. Meer gesprekken alleen hadden in deze gevallen geen huur opgeleverd. Deze controle zegt niets over spelers die bij de eerste verkenning al buiten beeld vielen, andere contractvormen of latere dagen.

**Famalicão, seizoen 9.** Een kleine uitlener kon op dag 0 een speler behouden door de keuze van een andere club. [FC Groningen](spoor.jsonl.gz) begon met acht spelers en in beide versies een actueel doel van 7,76. Het geraamde tekort na mogelijke vertrekken ging van nul naar 0,44. De scout verdeelde tien contacten in plaats van negen en bekeek 131 in plaats van 115 namen. Fidan Uzuni was in beide versies bekend en voor huur beschikbaar. In de ene steekproef stond hij bovenaan de negentien huurdossiers, in de andere werd hij die dag overgeslagen. In beide versies werd met drie kandidaten gesproken.

Als enige kandidaat vóór de marktbewegingen kreeg Uzuni in beide versies hetzelfde positieve oordeel voor €49.000 met volledige loonovername. In de gewone marktronde betaalde Groningen eerder €47.000 en nam het zijn loon over. Nu koos Groningen de transfervrije Christian N’Guessan. Famalicão behield vier spelers, €23.244 roodstand en €583.596 achterstallige beloning. Na de eerdere verhuur bleven er drie spelers, €0 in kas en €559.840 achterstand over. Het transferverbod bleef beide keren in stand. Het verschil volgt uit de zoeklijst van de huurder. Er is geen nieuwe blokkade voor de uitlener.

**Volendam, seizoen 4 en 5.** Bij de opening van seizoen 4 ging Volendam in beide herhalingen van vier naar vijf spelers. Het huurde Nuno Barbosa van Leiria onder toezichtniveau 5. De kas en loonruimte veranderden die dag niet. Bij de opening van seizoen 5 waren de omstandigheden anders. De club begon met een transferverbod en twee spelers. Alle 28 regels na de bronvermelding van de [afzonderlijke proef op dag 17](volendam.jsonl.gz) zijn identiek aan de [eerdere meting](../huurstart/README.md). De drie betrokkenen kunnen geen van allen als eerste tekenen. Na een gewoon dagverloop staan er twee spelers en nul duels. Een verondersteld gezamenlijk akkoord zou vijf spelers en veertien duels geven. Deze contractvorm bestaat niet. In beide scenario’s resteert €88.059 aan achterstallige beloning.

## Herhalen

Gebruik Node 24.22.3 en Python 3 vanuit de projectmap. Laat `REEKS257` wijzen naar de bewaarde reeks met de dagstanden en opstellingen en `BRONNEN` naar het bijbehorende jaarboek met `clubjaren44.csv`. Zet `VOOR` en `NA` op de mappen van de twee sites met hun eigen `world/game-worker.js`. De volledige hashes staan bij de waarnemingen. De geldvelden in de uitvoer van de motor zijn in duizenden euro’s, behalve `uitstaand` bij de huurvergelijking, dat in euro’s staat. De proeven voegen alleen waarnemingen toe aan tijdelijke testmodules.

De [vergelijking](uitkomsten.txt) en [opstellingen](veld.txt) zijn met de volgende opdrachten te controleren. Voor de eerste opdracht volstaan de gecomprimeerde bestanden uit deze map. De overige opdrachten gebruiken de oorspronkelijke bronnen.

```bash
set -euo pipefail
d=docs/meting-3.0/duur257/bank
python3 -B tools/bank257.py "$d" | cmp - "$d/uitkomsten.txt"
python3 -B tools/bankveld257.py "$REEKS257" "$BRONNEN" | cmp - "$d/veld.txt"
for site in "$VOOR" "$NA"; do
  for seizoen in {1..10}; do
    SSL_SITE="$site" node tools/bank257.mjs "$REEKS257" "$seizoen"
  done
done | cmp - <(gzip -dc "$d/markt.jsonl.gz")
for site in "$VOOR" "$NA"; do
  SSL_SITE="$site" node tools/bankprijs257.mjs "$REEKS257" {1..10}
done | cmp - <(gzip -dc "$d/prijs.jsonl.gz")
for site in "$VOOR" "$NA"; do
  SSL_SITE="$site" node tools/bankhuur257.mjs "$REEKS257" 9
done | cmp - <(gzip -dc "$d/spoor.jsonl.gz")
SSL_SITE="$NA" node tools/banklijst257.mjs "$REEKS257" "$d/markt.jsonl.gz" 3 5 | cmp - <(gzip -dc "$d/alternatief.jsonl.gz")
SSL_SITE="$NA" node tools/huurstart257.mjs "$REEKS257" --volendam | cmp - <(gzip -dc "$d/volendam.jsonl.gz")
```

Bij de aangepaste motor slaagden ook 31 controles van de selectieplanning, contracten, verkoop, licentie, speelbaarheid en dekking.

```bash
SSL_SITE="$NA" node --test --test-concurrency=1 tests/bench-{planning,sale,retention,licence}42.test.mjs tests/open-places42.test.mjs tests/match-cover42.test.mjs tests/verkoopruimte49.test.mjs
```
