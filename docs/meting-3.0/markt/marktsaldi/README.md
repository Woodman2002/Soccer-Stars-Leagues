# Wat verandert er door de aanstelling van trainers mee te tellen?

De twee historische reeksen begonnen met 23901. In beide waren de aanstellingen al betaald en geboekt. De vergelijking van reguliere baten en lasten telt die aanstellingen nu mee. Alle werkelijke kassen, schulden, inschrijvingen en uitspraken blijven gelijk. De reeksen delen een beginsituatie en zijn onderling afhankelijk.

| Reeks | Clubjaren met aanstellingen | Kosten | Regulier verlies eerst → nu | Mediaan eerst → nu |
|---|---:|---:|---:|---:|
| 68 · S1–4 | 280 van 1.088 | € 2.565.000 | 538 → 538 | € 7.061 → € 6.586 |
| 121 · S1–10 | 628 van 2.720 | € 6.383.000 | 1.683 → 1.686 | −€ 87.597,50 → −€ 88.015 |

[Alle niveaus](niveaus.csv) · [Aansluiting op trainerbetalingen en schulden](../../signalen121/arbeidskosten.md)

- In [68](../vergelijking18/README.md) wijkt één oude mediane uitkomst in de tekst af van de [oorspronkelijke tabel](../vergelijking18/niveaus.csv). Voor klasse 3 staat daar −€ 32.266,50 vóór correctie. De tekst meldde −€ 32.667. Met aanstellingen is de mediaan −€ 34.621. Bij Greuther Fürth in S3 wordt het tekort € 3.130 door € 1.000 aanstelling.
- In 121 verschuift het reguliere resultaat van positief naar negatief bij PSV in S5 en bij Leganés en Tondela in S9. Voor de vijfde klasse blijft het aantal verliezen 153 van de 167. In 68 blijft het 60 van de 64. De 320 begrotingen van de onderste twee niveaus in 68 en de 800 in 121 blijven gelijk.

## Wie telde mee in de ochtend?

De [ochtendmetingen](ochtenden.csv) horen bij de openingsklasse. In 121 waren er 161 openingen in de wachtkamer. Bij de inschrijving schoven vijf clubs door naar klasse 4 en kwamen elf clubs van hogerop in klasse 5 terecht. De jaarrekening per klasse telt daarom 167 clubjaren op het vijfde niveau, inclusief clubs die de inschrijving misten.

De oorspronkelijke [offertes](../inschrijving/README.md) van 68 S1–4 en 121 S1–3 bleven byte voor byte gelijk. Bij tien respectievelijk acht ochtenden daalt de resterende ruimte door de herziene jaarlast. Geen enkel eerder positief saldo wordt daardoor negatief. De ochtenden van dag 0 en 17 vergelijken dezelfde jaarlast. Tel die bedragen maar één keer per clubjaar.

In 121 was er bij 154 van de 161 openingen een vijftal in beeld. Na de overige reguliere lasten was de werkelijke jaaropbrengst 26 keer te laag om de vijf laagste weeklonen maal 52 te betalen. Op de ochtend van dag 17 was dit 29 keer. De vijf goedkoopste tijdige losse offertes van vrije spelers doorstonden 37 keer bij opening en 13 keer op dag 17 ook de gezamenlijke toets. Dit zijn afzonderlijke mogelijkheden met behoud van de bestaande contracten. Ze geven geen uitsluitsel over andere combinaties of het uiteindelijke akkoord van spelers.

Bij de [zeven gemiste inschrijvingen vanuit de wachtkamer](tekorten121.csv) werd geen losse vrije speler of eigen jeugdspeler toegelaten op die twee ochtenden. Van 2.814 combinaties van een club en een vrije speler op dag 0 strandden er 1.878 op gebrek aan belangstelling en 936 op het verbod. Op dag 17 ging het om 1.151 zonder belangstelling, 417 te late reacties en 208 weigeringen wegens het verbod. Per ochtend waren er ook vijf eigen jeugdspelers. Alle vijf werden financieel geblokkeerd. Deze telling omvat geen huur en geen tussentijdse veranderingen.

De [kruistelling voor alle 2.720 clubjaren](kruistelling121.csv) gebruikt de officiële registratie op dag 17, na de markt. Zo daalde de bezetting van Modena in S7 die dag van negen naar acht door de verhuur van Giovanni Ferrara (`overgangen49.csv`, speler `pd24e4z-1`). Van de 61 clubjaren met een openingsverbod hadden 15 toen minder dan vijf fitte spelers. In 14 ervan volgde een faillissement, tegen 2 van de 46 met genoeg spelers. Ook zonder openingsverbod strandden er drie bij de inschrijving. Die drie hadden op dag 17 inmiddels een verbod. Bij FC Volendam in S6 en Portsmouth in S8 was het openingsverbod juist opgeheven, maar de ploeg bleef te klein. Een openingsverbod alleen verklaart de afloop dus onvoldoende.

## Hoe sluit de huur aan op de kas?

In de [volledige huurjaren](../stadionjaren/README.md) stijgen de reguliere lasten bij [twaalf clubjaren](huurverschillen.csv). Het gaat om € 4.000 in drie van de achttien in 68 en € 17.000 in negen van de zestig in 121. De historische kolom `opbouw` van de stadionmeting corrigeert het betaalde spelersloon voor het moment waarop het verdiend is. De aanstelling blijft in die kasindeling onder investeringen staan. Daardoor zijn de oorspronkelijke tellingen op opbouwbasis reproduceerbaar.

Trekken we voor de vergelijking ook daar de aanstelling één keer af, dan blijft in 121 bij 54 van 60 huurjaren een tekort over. Zonder de oude service blijft dit 54. **Zonder de gehele huur** stijgt het van 50 naar 51 tekorten. Bij Cesena in S5 levert het weglaten van € 124.719 huur op een saldo van −€ 123.929 eerst € 790 op. Na € 2.000 aanstelling resteert −€ 1.210. In 68 blijven de drie aantallen 18, 18 en 16. Dit is een rekenproef. In de werkelijke kas wordt de betaling maar één keer geboekt.

De boekopening hoort bij het vorige boekslot. De kas bij het eerste marktbezoek kan lager zijn. Dat onderscheid is apart getoetst aan de overgang S1–2 van proef 257. Het veld `closing` van de stadionmeting leest de **ochtendkas** uit de opgeslagen wereld. Bij [20 van 272 clubs](opening257.csv) was toen al € 137.000 aan tekengeld betaald. PSV sloot af met € 9.495.777 en had na € 5.000 tekengeld € 9.490.777. Bij 68 en 121 viel de boekopening steeds samen met de ochtendkas.

## Herhalen

Gebruik per proef de eigen jaarboeken, met `$B68`, `$B121` en `$B257` als bovenliggende mappen van `bronnen` en `vergelijking`. De stadioncontracten voor 2.40 S1–7, 68 S1–4 en 121 S1–6 komen uit [de originele stadionmeting](../stadionjaren/README.md). De motor voor de losse offertes heeft SHA-256 `05b2c093a876e3cb524e2d040995d7160fe5183c46636d84070f0b1895089f0e`. De gespeelde kalender volgt telkens de eigen historische versie. De eerste 96 regels van 121 sluiten aan op de eerdere opname. De volledige ongecomprimeerde 322 regels hebben SHA-256 `bb3f8c3b7da8eacab1b0e8abe349e24086a01eada2ea88c9c3bb75cd83c22c73`.

```sh
M=docs/meting-3.0/markt
gzip -dc "$M/inschrijving/68/offertes.jsonl.gz" >68.jsonl
SSL_SITE="$OFFERTE_SITE" node tools/basisvijf49.mjs "$SIM121" 10 >121.jsonl
python3 tools/basisvijf49.py "$SIM68" "$B68/bronnen" "$B68/vergelijking" 68.jsonl markt68
python3 tools/basisvijf49.py "$SIM121" "$B121/bronnen" "$B121/vergelijking" 121.jsonl markt121
python3 tools/draagkracht49.py "$B68/vergelijking" niveaus68 "$B68/bronnen"
python3 tools/draagkracht49.py "$B121/vergelijking" niveaus121 "$B121/bronnen"
python3 tools/stadionjaren49.py jaren "$ARCHIEF240" "$B68/vergelijking" "$B121/vergelijking" huur
node tools/stadionlast49.mjs "$SIM257" "$SITE257" jaren 257 1 1
python3 tools/marktsaldi49.py "$M" "$B68/vergelijking" niveaus68 markt68 "$B121/vergelijking" niveaus121 markt121 huur controle jaren/257-1.json.gz "$B257/vergelijking"
python3 tests/marktsaldi49.py
```
