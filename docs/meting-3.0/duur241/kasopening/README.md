# H-F17 · Van de eerste ochtend naar de inschrijving

**Annecy, Lommel en Tubize kwamen op dag 17 van seizoen 11 in proef 257 spelers tekort.** De andere 269 clubs werden toegelaten. De vijf clubs uit het oudere verslag hadden er nu elk minstens elf inzetbaar. De oude aantallen van 23 negatieve kassen, vijf kleine selecties en vier overlappingen horen bij de tienjaarsproef van 2.43. Die eindigde vóór het besluit van seizoen 11.

## Dezelfde peildatum, drie verschillende proeven

| Opening S11 | Kas onder nul | Minder dan vijf eigen spelers | Beide |
|---|---:|---:|---:|
| 2.41, oorspronkelijke HTML en archief | 6 | 11 | 3 |
| 2.43, zoals gerapporteerd | 23 | 5 | 4 |
| 257, opgeslagen opening | 26 | 4 | 3 |

Voor 2.41 sluiten de kassen en aantallen eigen spelers van alle 272 clubs uit de oorspronkelijke HTML op het archief aan. [Het verslag van 2.43](../../../archief/uitkomsten-2.43.md) noemt de vijf clubs en de grens van de meting. De [financiële terugblik](../../../archief/financiele-voorgeschiedenis-2.44.md) en [marktcontrole](../../../archief/markt44.md) geven hun bedragen en maatregelen. De vier overlappingen zijn daaruit na te tellen. De volledige kaslijst van 2.43 en de inschrijvingsbesluiten van dat S11 zijn hier niet beschikbaar. Telstar had precies nul euro en valt buiten de negatieve kassen.

| Club | 2.43 eigen | 2.43 kas | 2.43 maatregel | 257 eigen bij opening | 257 kas bij opening | 257 inzetbaar op dag 17 |
|---|---:|---:|---|---:|---:|---:|
| Fortuna Sittard | 4 | −61.577 | Jaarverbod | 7 | 17.000 | 12 |
| Telstar | 3 | 0 | Puntenaftrek | 10 | 13.834 | 11 |
| FC Emmen | 4 | −15.986 | Jaarverbod | 11 | 75.433 | 11 |
| Sheffield United | 3 | −10.594 | Toezicht | 12 | 73.847 | 12 |
| Famalicão | 4 | −7.551 | Puntenaftrek | 10 | 61.154 | 11 |

De bedragen zijn in euro’s. Bij Famalicão speelde voor de toelating één gehuurde kracht mee. De tien eigen inzetbare spelers waren al voldoende. [De vijf clubregels](vijf.csv) bevatten ook de vergelijking met 2.41.

## Welke clubs misten de inschrijving in proef 257?

Op een kopie van de opgeslagen opening zijn alleen de dagen 0 tot en met 17 afgehandeld. De beslissende telling valt **na** de laatste contractbesluiten en terugroepacties op dag 17. Tussen die ochtend en de toets veranderde bij 21 clubs het aantal inzetbare spelers. De uitkomst is direct na de toets en opnieuw op de ochtend van dag 18 gecontroleerd.

| Club onder vijf bij opening | Eigen spelers bij opening | Kas bij opening | Inzetbaar bij toets | Kas bij toets | Open loon bij toets | Besluit |
|---|---:|---:|---:|---:|---:|---|
| Annecy | 4 | −98.377 | 3 | −39.183 | 198.066 | Gemist |
| Lommel | 2 | −64.084 | 2 | −66.084 | 253.127 | Gemist |
| Tubize | 4 | −33.785 | 4 | −22.166 | 9.487 | Gemist |
| Farense | 4 | 27.509 | 9 | 5.389 | 0 | Toegelaten |

Bij de drie afgewezen clubs gold een transferverbod. Alle drie beschikten over de noodzakelijke voorzieningen. De directe reden voor afwijzing was het tekort aan inzetbare spelers. De gegevens bewijzen niet welke versterking zonder verbod bereikbaar was geweest.

**Westerlo** stond bij de controle precies op vijf dankzij één huurling naast vier eigen spelers. De vier andere clubs die bij de toets nog rood stonden, Heracles Almelo, Bari, Lierse en Boavista, werden toegelaten. Een negatieve kas alleen was geen grond voor afwijzing.

## De tien voltooide seizoenen van proef 257

| Toestand op dag nul | Clubjaren | Toegelaten | Gemist |
|---|---:|---:|---:|
| Onder vijf en kas negatief | 30 | 5 | 25 |
| Onder vijf en kas nul of positief | 19 | 16 | 3 |
| Minstens vijf en kas negatief | 189 | 189 | 0 |
| Minstens vijf en kas nul of positief | 2.482 | 2.482 | 0 |
| **Totaal** | **2.720** | **2.692** | **28** |

Van de 49 kleine selecties completeerden er dus 21 op tijd de vijf. Bij de toets zelf stonden 77 clubs rood, waarvan 16 ook te weinig inzetbaren hadden. In alle 28 gemiste clubjaren ontbraken spelers. Geen club miste bij de toets een vereist stadion, trainingsveld of medische voorziening. In zes toegelaten clubjaren leverde huur de benodigde aanvulling. Alle toegelaten clubs kwamen in de officiële opstellingen terug. Eén club kan meermaals voorkomen. De getallen zijn geen onafhankelijke kansen op afwijzing.

Binnen de vijf historische voorbeelden miste **Fortuna Sittard** in 257 de inschrijving in S8, S9 én S10. In S8 had Fortuna € 139.119 bij de opening en nog steeds vier spelers bij de toets. **Telstar en Famalicão** misten de inschrijving in S9. **Sheffield United** ging in S10 van vier naar negen. **FC Emmen** miste geen van de tien inschrijvingen. Dit laat zien waarom de uitkomst per club en seizoen apart moet worden beoordeeld.

## Bronnen en herhaling

[Het controlescript](../../../../tools/kasopening241.py) vergelijkt de twee historische bronnen met de opgeslagen openingen van 257. Het toetst per club de inzending aan het besluit, de stand van de wachtkamer en vierde divisie op ochtend 18 en de officiële opstellingen over het voltooide jaar. Een speler telt bij de club waar hij geregistreerd is, met een lopend contract en zonder tijdelijke noodplaats. Blessures en schorsingen die op dag 17 nog doorlopen vallen af. Uitgeleende spelers tellen alleen bij de huurder. De kolom met open loon omvat spelers en trainer.

Voor S11 leest de controle de [272 vastgelegde besluiten](inschrijving11.csv) met controlesom. [De aanvullende kopiecontrole](../../../../tools/kasopening241.mjs) leest de bewaarde stand `world.v8` met SHA-256 `677abf72b897ca2fc0c8b3ebf6f19cbe1d4d962b3fe02fadf62849b7538c0980`. Zij gebruikt dezelfde spelmotor als de voorgaande tien jaren, SHA-256 `b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f`, met wereldcode 23901 en `--half 20`. De kopie krijgt geen opdrachten van een trainer en de opgeslagen wereld blijft ongewijzigd. De berekening eindigt op de ochtend van dag 18, vóór de afhandeling van die dag. Dit meet de toelating in de bewaarde proef. De latere ontwikkelversie is niet door deze meting gedekt.

Vanuit de projectmap werkt de eerste opdracht met de bewaarde S11-tabel. De tweede maakt die tabel opnieuw op de oorspronkelijke versie van proef 257 met Node 24.22.3. Voer daarna de eerste opdracht nogmaals uit om de vergelijking met de andere jaren te controleren.

```sh
archief=../scratch/controle257/dist/sim-23901-20
python3 -B tools/kasopening241.py ../SSL-3.0-werk/oorspronkelijk/SSL-originele-bronnen.zip \
  ../scratch/trainer241/dist/sim-23901-20 "$archief"
SSL_SITE=../scratch/controle257/dist/site node tools/kasopening241.mjs "$archief"
```

[Alle jaren](jaren.csv) · [Kleine selecties en gemiste inschrijvingen](tekorten.csv) · [Elf meetmomenten voor de vijf voorbeeldclubs](voorbeelden.csv)
