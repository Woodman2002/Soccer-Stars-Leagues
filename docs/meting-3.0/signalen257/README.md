# Wanneer zag de club het eerste betalingsprobleem?

In [proef 257](../duur257/README.md) kregen 125 van de 272 clubs in de eerste zes seizoenen minstens één van de drie signalen. In [proef 121](../signalen121/README.md) waren dat er over dezelfde periode 117. De clubs en spelregels zijn tussentijds veranderd. Dit verschil meet de gezamenlijke uitkomst van twee loopbanen met dezelfde beginwaarde 23901.

| Eerste waarneming per club | 121 t/m S6 | 257 t/m S6 | Clubjaren in 257 |
|---|---:|---:|---:|
| Loon of verdiende premie blijft open | 107 | 120 | 252 |
| Geen passende herfinanciering bij opeisbaar tekort | 106 | 116 | 225 |
| Nieuw formeel besluit vanaf waarschuwing | 106 | 105 | 246 |
| Daarvan letterlijk een waarschuwing | 1 | 0 | 0 |

In het [register per club](eerste.csv) staan per signaal datum, bedragen en aanleiding. De [311 clubjaren](clubjaren.csv) laten zien wanneer een probleem terugkwam. Een leeg veld betekent dat geen waarneming is gevonden. De kredietdatum is de eerste vastgelegde negatieve toets bij een tekort. Aanvragen, toezeggingen en betalingen zijn afzonderlijke gebeurtenissen.

## Hoe telt het jaaroverzicht waarschuwingen?

De kolom `waarschuwing` van `jaaruitspraken27.mjs` telt een club één keer zodra een maatregel in dat jaar gold, ook bij later herstel. Bij de opening al lopende gevallen en nieuw genomen beslissingen kunnen overlappen. Het programma controleert ook de jaarstatus. In deze zes jaar voegt die laatste stap geen extra club toe. De kolom `zwaar` telt alle jaarstatussen vanaf waarschuwing, `licht` alleen de jaarstatus waarschuwing.

| Seizoen | Maatregel gold | Minstens één nieuw besluit | Alleen voortzetting |
|---|---:|---:|---:|
| 1 | 36 | 36 | 0 |
| 2 | 29 | 27 | 2 |
| 3 | 41 | 36 | 5 |
| 4 | 51 | 45 | 6 |
| 5 | 62 | 58 | 4 |
| 6 | 55 | 44 | 11 |
| Totaal | 274 | 246 | 28 |

De [jaartabel](jaren.csv) houdt ook de overlap bij. In S6 liepen 30 dossiers door uit S5. Bij 19 kwam een nieuw besluit. Samen met de overige 25 nieuwe besluiten en de 11 voortzettingen geeft dat 55 clubs. De eerste nieuwe maatregel per club over alle zes seizoenen was 64 keer een uitgavenbeperking, 37 keer toezicht en vier keer een herstelplan. Alleen volgen telt hier niet mee. De letterlijke waarschuwing in 121 betrof Lommel op dag 172 van S2.

## Wat wist de beoordelaar op die dag?

**Loon.** De [eerste betaling per club](betaling.csv) volgt de kas tot aan het loonmoment. Bij vijf van de 120 eerste achterstanden werd het geld nog diezelfde dag voldaan. Bij dertien was de eerste open post een trainerspremie die pas na de zitting verschuldigd werd. Ook bij volgende achterstanden kan de dagafsluiting een kort tekort missen. Voor Oliveirense in S4, Académico Viseu in S5, Celta Vigo en Lierse in S6 is de eerste melding vóór de zitting al op dag 132, 146, 83 en 96 te zien. Alleen de dagafsluiting of de periodieke krediettoets zou dag 142, 155, 106 en 109 opleveren.

Bij Portsmouth in S2 was er vóór dag 13 € 5.340 in kas. Er kwam € 19.007 bij. Van de € 24.347 ging € 430 naar scouting en € 23.917 naar spelers. Er bleef € 2.463 spelersloon en € 1.269 trainersloon open. In de stand van dag 17 staat nog de betaalde opdracht van dag 13 voor speler `p1dmmzf0-0`, met terugkeer op dag 18. Bij overigens gelijke betalingen was ook zonder de reis € 3.302 tekortgekomen. De opdracht was een risico. Uit die uitgave volgt geen al bestaande achterstand bij vertrek.

**Aanstellingen.** Op de eerste ochtenden van S2 tot en met S7 volgden 120 betalingen aan trainers voor samen € 1.053.037. Nog € 4.963 van het nieuwe tekengeld kwam open te staan. In S3 was dat € 2.000 bij Nürnberg en € 1.000 bij Juve Stabia. Die laatste club had uit S2 al € 2.000 doelpremie open. Bij Leicester City werd bij opening S4 van € 2.000 meteen € 37 betaald. De nieuwe € 1.963 horen bij S4. De meting controleert voor alle 1.632 boekjaren de aansluiting tussen slotkas, open lonen en nieuwe aanstelling.

**Krediet.** Bij [zes eerste toetsen op een openingsdag](openingsdag.csv) was er later die dag een verschil. Vijf clubs kregen geld uit verhuur of verkoop. Bij Portimonense bleef aan het begin van S6 de schuld € 2.113. Een nieuw contract verlaagde het weekloon van € 480 naar € 460 en het geraamde tekort in de banktoets voor dag 3 van € 272 naar € 252. Op dag 7 bood de bank € 3.000. De club betaalde meteen € 2.370 achterstand en hield € 630 over.

## Bij welke clubs volgde een faillissement?

| Club | Eerste loon open | Eerste negatieve krediettoets | Eerste formele maatregel | Uitspraak |
|---|---|---|---|---|
| FC Volendam | S3 d17 | S3 d56 | S3 d56 | S5 d172 |
| MVV Maastricht | S1 d3 | S1 d0 | S1 d7 | S5 d172 |
| Mafra | S2 d10 | S2 d14 | S2 d14 | S5 d172 |
| Heist | S1 d3 | S1 d0 | S1 d7 | S6 d172 |
| Oostende | S2 d3 | S2 d0 | S1 d172 | S6 d140 |

In [zeven clubjaren zonder duel](zonder-duel.csv) waren op dag 17 minder dan vijf spelers inzetbaar. Bij vijf uitspraken was het opeisbare tekort groter dan de toen erkende dekking. Oostende had in S5 nog € 45.689 ruimte, Knokke in S6 € 50.268. Beide kregen toen geen hogere licentie. De [drie doorstarts in S6](opvolgers.csv) beginnen ieder opnieuw te tellen. Ze speelden alle drie vier duels. Bij Volendam en MVV kwamen opnieuw achterstanden en beperkingen voor.

**Volendam.** Dag 14 van S5 bood de bank € 92.000 bij € 91.477 achterstallig loon. Het bestuur liet de lening lopen. De gewone afweging in `distress22` bleef onder de beslisgrens. Schuldbereidheid en financieel beleid kwamen samen op 0,386 bij een risicowaarde van 0,77125. De bijzondere afweging in `registrationLoan49` vraagt genoeg eigen jeugd om de inschrijving te halen. Bij een tekort van drie waren er tijdens deze periode maar twee eigen jeugdspelers. De standen bij opening en voor dag 17 tonen dezelfde twee spelers. De instroom van een nieuwe lichting gebeurt alleen bij de jaarwisseling. De bank raamde € 244.420 bij toelating en −€ 255.106 bij uitval. Het positieve scenario was onzeker. De [latere weigering op dag 17 en de gezamenlijke huurproef](../duur257/inschrijfdruk5/README.md) beschrijven andere keuzemomenten.

**Oostende.** Op dag 119 van S6 dekte € 100.000 nog het tekort van € 99.805. Op dag 126 bedroeg het tekort € 101.166 en begon de hersteltermijn. Op dag 133 was het € 102.526 tegenover € 101.000 dekking. Bij de uitspraak op dag 140 stonden € 57.834 voor spelers, € 13.461 voor de trainer en € 32.592 roodstand open. Samen € 103.887. De toenmalige waardering van de twee verkooprechten was € 101.000. **Bij het besluit ontbrak € 2.887.** De € 50.000 in het afzonderlijke jaarprognosescenario betrof nog maar één doorlopend contract.

Pas bij terugtrekking rekende `withdraw22` af tot aan die dag. De extra € 2.279 exploitatie, € 13.113 onderhoud, € 1.061 rente en de resterende loondelen van € 188 en € 39 verklaren de volledige € 16.680 tussen het oorspronkelijke tekort en € 120.567 boedel. Wie de boedel gebruikt voor de eerdere beoordeling overschat het gat met precies dat bedrag.

## De eerdere clubs in 2.42AE

De [vergelijking per club](AE.csv) scheidt de oorspronkelijke [jaargrens](../overgang/README.md), de opnieuw uitgevoerde eerste week en de twee latere loopbanen. De bedragen bij `AE_kas_faillissementsjaar` en `AE_loon_faillissementsjaar` gelden bij de opening van dat specifieke crisisjaar. De drie kolommen met `AE_S1` reiken alleen tot en met dag 7 van het eerste seizoen.

De overdracht beschrijft zeventien eerste uitspraken. Vijftien clubs begonnen hun faillissementsjaar in het rood. De uitzonderingen zijn Knokke in S9 met € 0 en Eupen in S10 met € 201.824. Van de dertien clubs met open loon bij die opening staan Knokke (€ 52.790) en Juve Stabia (€ 57.471 in S8) bij naam vast. Eupen had toen geen achterstand. Bij de overige veertien clubs zijn nog elf gevallen te verdelen. Een negatieve kas alleen bewijst geen achterstallig loon.

Het transferverbod van Juve Stabia op dag 21 van S8 dateert die maatregel. Het vertrekverzoek bij Bari op dag 28 van S8 en de klacht vóór verkoop bij Boavista in S3 tonen problemen met loon op die momenten. Eerdere incidenten kunnen zijn voorgekomen. Bij de herhalingen van Tubize en Deinze in S10 werd al het loon betaald. Bij de jaarcontrole blokkeerde € 3.000 restschuld per club verder krediet. De fout met de oude licentiestatus is [afzonderlijk onderzocht](../jeugdreizen/herkomst.md). Uit deze gegevens is de vroegste individuele dag van elk signaal in de oorspronkelijke reeks niet vast te stellen.

## Herhalen

De compacte toets werkt zonder opgeslagen carrières.

```sh
python3 -B docs/meting-3.0/signalen121/controle.py
python3 -B docs/meting-3.0/signalen257/controle.py
```

Voor de gehele herleiding volstaan de vertrouwde lokale standen van proef 257 en de oorspronkelijke AE-overdracht als Markdown of ZIP. De meting leest deze bestanden en simuleert geen enkele dag opnieuw.

```sh
set -eu
werk=$(mktemp -d)
node tools/jaaruitspraken27.mjs "$PROEF257" "$werk/register" 6
node tools/slotposten27.mjs "$PROEF257" 6 >"$werk/slot.jsonl"
python3 -B tools/eerstesignalen27.py "$PROEF257" "$werk/register" "$werk/basis" "$werk/slot.jsonl"
python3 -B tools/loonverklaring27.py "$PROEF257" "$werk/basis"
python3 -B tools/signalen257.py "$PROEF257" "$werk/register" "$werk/basis" "$werk/slot.jsonl" "$AE" "$werk/uit"
for pad in "$werk/uit/"*.csv
do
  cmp "$pad" "docs/meting-3.0/signalen257/${pad##*/}"
done
```

De bron is spelmotor `b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f`. Een opgeslagen uitkomst van deze versie bewijst geen identieke reactie van een latere versie.
