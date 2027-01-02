# Meetgegevens van de eerste vijf seizoenen

[Uitleg van de uitspraken en het herstel](../../uitspraken-3.0.md)

De neutrale proef 121 heeft startgetal 23901. De vijf volledig afgesloten seizoenen leveren 1.360 clubjaren op. Voor de terugkeer van de twee laatste clubs zijn ook de ochtenden van dag 0 en 19 van seizoen 6 gebruikt. Elk getal in de geldkolommen van een CSV is een bedrag in euro's. Premiewaarschijnlijkheden, delen van een salaris en sportieve waarderingen hebben hun eigen schaal. De CSV-bestanden gebruiken een puntkomma als veldscheiding. Een leeg veld betekent dat een gebeurtenis uitbleef of dat er voor dat veld geen waarneming was.

## De bestanden lezen

| Bestand | Eenheid en inhoud |
|---|---|
| eerste.csv | Alle 272 clubs. De eerste zichtbare achterstand, ontoereikende bankruimte en formele maatregel, ieder op zijn eigen datum. De twee AE-kolommen geven alleen het oude faillissementsseizoen aan. |
| dossiers.csv | De 211 clubjaren met ten minste één relevant signaal. De cijfers horen bij de bron en het tijdstip op die regel. |
| eerste_loondag.csv | De 99 eerste achterstanden, met de voorafgaande kas, vaste inkomsten, afgestoten bezit, betaalde lonen en uit wedstrijdverslagen herleide premies. De overige netto beweging is het verschil tot de laatst waargenomen kas. Een post bij de jaarovergang heeft geen gewone eindstand van dezelfde betaaldag. |
| tussentijds.csv | Vier eerdere eerste data binnen een clubjaar na vergelijking met de toestand vóór de zitting. |
| slotloon.csv | Toestand met openstaand loon direct na de jaarwisseling. |
| kredietmogelijk.csv | Drie toereikende positieve bankbeoordelingen bij een bestaand tekort. Een toets staat los van de uiteindelijke lening. |
| saneringen.csv | De periode vanaf een eerste maatregel tot opheffing, faillissement of de meetgrens. Een latere nieuwe periode geeft de verstreken tijd sinds de vorige opheffing. |
| jaartoets.csv | 80 beslissingen met financieel risico, inclusief de dekking, de ruimte boven het tekort en de uiteindelijke uitspraak. |
| boedels.csv en bedragen.csv | Drie faillissementen met de vorderingen, ontvangst, lasten, terugbetaling van vooruit ontvangen inkomsten en nieuw krediet. |
| kasverloop.csv | Alle vijf jaarrekeningen voor Virton, Heist, Vitesse en Freiburg. Tel van rechten tot en met hoofdsom_netto alle posten met hun teken bij de openingskas. Trek vervolgens betaald_aantrekken tot en met rente af. Het resultaat is de sluitingskas. De kolommen spelersloon_kosten en daarvan_duels dienen ter controle. Die laatste is het deel van de spelerpremies dat rechtstreeks aan gespeelde duels is toe te rekenen. |
| slotstappen.csv | Twee uitvoeringen van dezelfde 38 probleemgevallen in S3, S4 en S5 met de kas en onbetaalde bedragen bij de achtereenvolgende beslissingen. |
| koopafwegingen.csv en koopafspraken.csv | De door Freiburg overwogen contracten en het uiteindelijk gekozen bod voor elk van de twee afzonderlijke speeldagen in S3. Een lege keuze wijst op een speler die niet voor die voorwaarden werd gehuurd. |
| inschrijving.csv | Aparte controle op ochtenden met een ontbrekende inschrijving of een herstart, met de mogelijke eigen jeugd, vergunning en zichtbare huurkandidaten. |
| proefcode.csv | De SHA-256 van het oorspronkelijke spel en de gebruikte wereldmotor per vergelijking. De kolom gelijke_wereld geldt voor de volledige jaarovergang. |
| laatstedepot.json | De afgesproken levering van Antoine Michel, de boekingen in het depot van ADO Den Haag, de opheffing bij Heist en het vrijkomen van de speler. |
| vos.jsonl | Drie uitvoeringen op dezelfde openingsdag van Vitesse. De geldbedragen zijn omgerekend naar euro’s. Onder cut staan per seizoen de kas, tegenvallende en gunstige kas, inkomsten, loon, vaste kosten, termijnen, voorwaardelijke bedragen en optielast. |

## De controle herhalen

`python3 -B tests/uitspraken27.py` controleert de samenhang van deze bewaarde uitkomsten zonder een spelwereld opnieuw te laden. De getelde gevallen zijn eigenschappen van deze vaste reeks. Ze vormen geen ondergrens of bovengrens voor andere uitkomsten.

Een volledige herhaling gebruikt de vertrouwde lokale opnamen van proef 121 en de hieronder genoemde, afzonderlijk geëxporteerde versies van het spel. De grote spelstanden en de verschillende spelversies horen niet bij deze tabellen. Gebruik voor `src` de meetmap met de bestanden `before-*.v8.gz`, `after-*.v8`, `continuity-*.jsonl.gz`, de jaarrekeningen en de overige jaargegevens. De variabelen voor de versies wijzen naar de bijbehorende map `dist/site`. De identificatie in de tabel en in de uitvoer van de huurproef gaat vóór de bestandsnaam.

| Shellvariabele | Begin van de SHA-256 | Verschil dat hier wordt onderzocht |
|---|---|---|
| basis | 99e825dc | Oorspronkelijke meting met de bijbehorende jaarovergangen |
| vergelijk | 57059b25 | Latere versie met de correctie voor verdwijnende rechten bij pensionering |
| gekoppeld | 3eb4ae82 | Bestaande betalingen bij hetzelfde promotiebesluit meegenomen |
| voorhuur | 4c12a4eb | Vóór de correctie voor een huur zonder kosten |
| nahuur | 75b9f541 | Dezelfde proef met de aangepaste beoordeling |
| bank | 06d51abd | Hercontrole met de latere bankbeoordeling |

De volgende opdrachten gebruiken een lege tijdelijke map en laten de bewaarde meting ongemoeid. Ze vereisen de invoervariabelen uit de tabel en `src`. De herhaling van het depot kost meer tijd dan het opvragen van een bestaande ochtend, omdat ook de twee competitieronden in het tijdvak opnieuw gespeeld worden.

```bash
set -eu
work=$(mktemp -d)
out="$work/posten"
node tools/jaaruitspraken27.mjs "$src" "$work/register" 5
node tools/slotposten27.mjs "$src" 5 >"$work/slot.jsonl"
python3 -B tools/eerstesignalen27.py "$src" "$work/register" "$out" "$work/slot.jsonl"
python3 -B tools/loonverklaring27.py "$src" "$out"
for y in 3 4 5
do
  SSL_SITE="$basis" node tools/nabetaling27.mjs "$src" "$y" basis >"$work/bewaar-basis-$y.json"
  SSL_SITE="$vergelijk" node tools/nabetaling27.mjs "$src" "$y" vergelijk >"$work/bewaar-vergelijk-$y.json"
done
SSL_SITE="$basis" node tools/promotiekoop27.mjs "$src" basis >"$work/huur-basis.jsonl"
SSL_SITE="$vergelijk" node tools/promotiekoop27.mjs "$src" vergelijk >"$work/huur-vergelijk.jsonl"
SSL_SITE="$gekoppeld" node tools/promotiekoop27.mjs "$src" gekoppeld 22 >"$work/huur-gekoppeld22.jsonl"
SSL_SITE="$gekoppeld" node tools/toelating27.mjs "$src" >"$work/toelating.jsonl"
SSL_SITE="$bank" node tools/toelating27.mjs "$src" >"$work/nu-inschrijving.jsonl"
python3 -B tools/schuldproeven27.py "$src" "$work" "$out"
for site in "$voorhuur" "$nahuur" "$bank"
do
  SSL_SITE="$site" node tools/vos27.mjs "$src"
done >"$out/vos.jsonl"
SSL_SITE="$basis" node tools/laatstedepot27.mjs "$src" >"$out/laatstedepot.json"
for f in "$out"/*
do
  cmp "$f" "docs/meting-3.0/uitspraken-121/${f##*/}"
done
```

De versie voor de vergelijking van de jaarovergang verschilt ook op andere punten van het oorspronkelijke spel. De meetprogramma's toetsen of de drie oorspronkelijke eindwerelden exact overeenkomen, en vermelden daarnaast welke afzonderlijke gevallen bij de gewijzigde versie anders uitvielen. De proef op dag 22 van S3 begint steeds met de werkelijk aanwezige speler uit de eerdere huur. Dag 22 is een aparte keuze, geen doorlopend alternatief seizoen vanaf dag 1.
