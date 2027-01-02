# Wie zet de eerste stap bij huur?

Bij **Selectie → speler → Huurclubs zoeken** kun je een speler zelf aanbieden of hem later van de huurlijst halen. Andere clubs kunnen ook zelf een speler benaderen die ze al kennen. Op de huurlijst zetten is geen akkoord. Bij **Transfers → Ontvangen** zie je het bedrag, de verdeling van het loon, eventuele speeltijd, terughaalrechten, een eventuele koopafspraak en de uiterste dag. Vanuit de inbox of kalender bereik je hetzelfde voorstel. De overeenkomst kan doorgaan, vervallen of worden afgewezen.

## Sporting CP en Rennes

Bij startwaarde 23901 bood Sporting CP vier spelers aan. Rennes vroeg op dag 15 om Pedro Teixeira. Bij een herhaling zonder advertentie kwam precies hetzelfde voorstel. In beide gevallen koos de AI zelf het tijdstip, de speler, de financiële voorwaarden en de speelafspraak. De proef onderbrak het doorspelen op de betreffende ochtend. Het voorstel bleef tot en met dag 20 geldig.

| Afspraak | Voor ondertekening | Bij akkoord | Bij weigering |
|---|---:|---:|---:|
| Kas Sporting CP | € 1.489.928 | € 1.493.928 | € 1.489.928 |
| Kas Rennes | € 1.654.041 | € 1.650.041 | € 1.654.041 |
| Spelers bij Sporting CP | 9 | 8 | 9 |
| Spelers bij Rennes | 9 | 10 | 9 |

Rennes beloofde 77% van de minuten waarvoor Teixeira inzetbaar zou zijn. De club nam € 9.675 van het weekloon van € 12.900 voor haar rekening. Beide clubs mochten de huur voortijdig beëindigen met teruggave voor de resterende duur. Er was geen koopafspraak. De verstreken dagen en bedragen zijn spelgegevens. De beslissing op beide kopieën en een tweede antwoord na herladen zijn in de echte spelcode getoetst. De twee vroege metingen geven op zichzelf nog geen uitsluitsel over het nakomen van de belofte.

[Met advertentie](start-met.json) · [Zonder advertentie](start-zonder.json) · [Meetprogramma](../../../../tools/huuraanloop328.mjs)

## Hoe bepaalt een club met wie ze praat?

De eerste versie keek bij huur uitsluitend naar namen op de openbare lijst. Dezelfde club kon de speler al kennen en in de algemene zoekronde hebben bekeken. Bij huur viel hij toch weg. Na het herstel telt een rechtstreekse benadering mee in de bestaande gespreksruimte. Alleen een bekend contact of een advertentie kan tot een bespreking leiden. Een aanbeveling gebruikt ook zo'n contact. Geld, belangstelling voor koop en de wensen van de speler blijven van belang.

In de eerste twee varianten namen aantrekkelijke namen zonder aanwijzing dat ze zouden mogen vertrekken relatief veel tijd in beslag. De laatste variant gebruikt bij bekende spelers zonder advertentie de openbare recente minuten of, bij gebrek aan wedstrijden, de omvang van de selectie. De risicobereidheid van de koper telt mee. Een club kan nog steeds een sterk bezette basisspeler benaderen. Bij volledige financiering door de verhuurder telt het mogelijke verschil in speeltijd al mee in de afweging over ontwikkeling. Dat wordt daar geen tweede keer toegepast.

| Zomer 1, startwaarde 23901 | Gesprekken | Daarvan herhaald | Voorstel dat voor de club mogelijk leek | Gehuurd bij sluiting |
|---|---:|---:|---:|---:|
| [Bekende contacten toegevoegd](proef-1.json.gz) | 3.900 | 804 | 62 | 50 |
| [Eerst nieuwe namen na afwijzing](proef-2.json.gz) | 3.830 | 328 | 72 | 59 |
| [Ook beschikbaarheid meewegen](proef-3.json.gz) | 3.933 | 351 | 129 | 96 |
| [Controle van de spelversie](gesprekken.json.gz) | 3.933 | 351 | 129 | 96 |

Een herhaling is opnieuw dezelfde speler bij dezelfde verhuurder voor dezelfde club. De kolom voorstellen telt mogelijke overeenkomsten vóór concurrentie met andere aanbiedingen en definitieve controle. De laatste twee metingen hebben dezelfde contacten, huurtransacties en selectieaantallen. De drie ontwerpvarianten zijn tussenstappen en leren niets over de ideale hoeveelheid huur. Zodra een club anders kiest, veranderen ook latere kandidaten en kansen.

Van de 96 bij sluiting gehuurde spelers kwamen er 84 uit de openbare lijst, tien langs rechtstreekse benadering en twee van externe werkgevers. Die laatste twee liepen via de bestaande internationale route. De nieuwe versie telde daarnaast 87 verhuurde spelers bij externe werkgevers. Onder de 272 speelbare clubs hadden 196 clubs geen gehuurde speler, 64 één, zes twee, vier drie en twee vier. De twee grootste huurders waren Aston Villa en Arouca. Geen van die acht spelers kwam van een officiële partner.

## Waarborgen en herhaling

- [Initiatief](../../../../tests/huurinitiatief49.test.mjs) controleert contact, bekendheid, concurrerende gesprekken, toestemming en een geldig koopbod.
- [Voorstellen](../../../../tests/huuraanvraag49.test.mjs) controleert onder meer twee kantoren, verlies van de meerderheid, een later bod, intrekken van de advertentie, blessure, contractwijziging, kas, verlopen, dubbel antwoorden, import en een echte koopoptie. De huurder kan het optierecht later gebruiken. De koopprijs wordt bij het ondertekenen van zo'n optie niet afgeboekt.
- [Mobiele bediening](../../../../tests/huurvoorstel49.py) opent een afzonderlijk voorbereide aanvraag vanuit de inbox en kalender. Getoetst in Chromium als trainer en als eigenaar, inclusief de huurlijst en opnieuw laden. De test gebruikt gesimuleerde schermformaten.
- De [registratie van de gesprekken](../../../../tools/huurinitiatieven327.mjs) legt achtereenvolgens dag, huurder, verhuurder, speler, openbare vermelding, resultaat van de bespreking en eerder contact vast. Het instrument voegt geen kandidaten toe.

```sh
node tools/huuraanloop328.mjs met
node tools/huuraanloop328.mjs zonder
SSL_SITE=dist/site node tools/huurinitiatieven327.mjs 23901
node --test --test-concurrency=1 tests/huurinitiatief49.test.mjs tests/huuraanvraag49.test.mjs
python3 tests/huurvoorstel49.py
```
