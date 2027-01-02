# Wat de club aan haar trainers betaalde en verschuldigd bleef

De tien jaren van proef 121 sluiten bij alle **2.720 clubjaren** aan tot en met de opening van S11. Aan het trainerswerk is € 639.371.252 toegerekend. De kasuitgaven aan trainers waren € 638.757.012. Het verschil bestaat uit € 235.442 nog te betalen bij de laatste opening en € 378.798 aan trainersvorderingen die naar boedels gingen.

## Welke post hoort waar?

In de [jaartabel](trainersjaren.csv) zijn kosten positief en bedragen in hele euro's. Twee rapporten beantwoorden verschillende vragen.

- **Kasboek.** De kolom `trainer` in `aansluiting44.csv` keert het teken van de kaspost `coach21` om. Loon en andere betalingen aan trainers zitten erin, evenals afkoopsommen tussen clubs. De betaalde aanstelling van een nieuwe trainer staat apart als `coach` en is in dit rapport verwerkt onder investeringen.
- **Arbeidskosten.** De kolom `trainer` in `vergelijking/clubs.csv` telt de aanstelling mee. Onderlinge afkoop gaat eruit door ontvangen afkoop bij de nettokosten op te tellen en betaalde afkoop eraf te trekken. Daarna tellen de nog open bedragen bij de afsluiting en in de boedel mee. Openstaande bedragen aan het begin van het jaar gaan eraf. Zo telt betaling van oud loon een jaar later niet opnieuw als arbeidskosten.

Bij 176 overstappen tussen clubs staat samen € 10.938.000 afkoop tegenover evenveel ontvangsten. Na die verrekening resteert uit `coach21` € 537.540.573 aan salaris en interimloon en € 94.833.439 aan andere betalingen aan trainers. Daar komt € 6.383.000 aan aanstellingen bij. In deze versie staat de aanstellingspost al in het jaar van betaling. De historische motor kon al voor de jaarwisseling betalen voor een trainer die daarna begon. De latere regeling met tekengeld dat bij opening verschuldigd wordt, kwam in deze proef niet voor.

**Leganés in S9.** Genoa betaalde op dag 154 € 64.000 voor Leo Benko. Het kasboek van Leganés liet daardoor € 135.717 netto trainersuitgaven zien. Zonder de ontvangst was € 199.717 aan trainers betaald. Met € 8.000 aanstelling en geen verandering in achterstanden kwam de arbeidslast op € 207.717.

## Bij welke club veranderde het teken?

De uitbreiding van de arbeidskosten met de post `coach` verschuift in 628 clubjaren de uitkomst van de vergelijking van reguliere baten en lasten. Bij drie clubs ontstond daardoor in die vergelijking een tekort. De geboekte kas en de betalingsdata zijn ongewijzigd.

| Club | Jaar | Zonder aanstelling | Aanstelling | Met aanstelling |
|---|---:|---:|---:|---:|
| PSV | 5 | € 7.965 | € 11.000 | −€ 3.035 |
| Leganés | 9 | € 1.855 | € 8.000 | −€ 6.145 |
| Tondela | 9 | € 980 | € 2.000 | −€ 1.020 |

## Op welke dag ontstond de achterstand?

De [118 clubjaren met verschillende meetmomenten of definities](verschillen.csv) bevatten ook verschillen die alleen het bedrag raken. Een leeg dagveld betekent dat het betreffende register de gebeurtenis niet waarnam. Dag 0 is de openingsdag. In de jaartabel tellen de laatste zeven kolommen clubjaren. De drie loonkolommen noemen eerst het dagslot, dan de toezichtsregistratie en ten slotte alle waargenomen momenten. De twee kredietkolommen onderscheiden de latere banktoets en de telling met de opening. De laatste twee kolommen tellen actieve maatregelen en nieuwe besluiten.

- **Loon.** De dagstanden geven 406 clubjaren met open loon. Het toezichtsregister vindt er 409. Het [register met het eerste signaal](clubjaren.csv) komt op 448. Ten opzichte van de dagstanden liggen 35 eerste achterstanden bij de jaarafrekening en verdwenen zeven andere diezelfde dag. In nog eens achttien gevallen is dezelfde dag betaald en begint het dagboek pas bij een latere terugval. Dit gaat over het eerste moment per clubjaar. Bij de eerste achterstand per club over de hele reeks zijn er acht betalingen op dezelfde dag.
- **Krediet.** Het toezicht registreerde 401 clubjaren met een negatieve toets. Mét de opening zijn het er 408. In zeven gevallen ontbreekt een latere negatieve toets, in drie verschuift de datum en bij Excelsior in S8 gaat het om een [ander bedrag op dezelfde dag](openingsdag.csv).
- **Maatregel.** In 505 clubjaren was een waarschuwing of zwaardere maatregel van kracht. Er waren 445 clubjaren met een nieuwe maatregel. De 60 andere komen allemaal uit eerder begonnen perioden. De eerste datum en reden van de 445 nieuwe maatregelen komen overeen.

Bij FC Volendam in S4 viel de eerste loonachterstand in beide registers op dag 96. Eerst stond € 6.357 open. Thuisduel f1284 bracht € 6.054 losse verkoop en € 1.698 handel op bij € 5.087 organisatiekosten. Van de € 11.767 netto opbrengst zat € 9.102 al in eerder verkochte seizoenskaarten. De € 2.665 nieuwe kasruimte verklaart precies de daling naar € 3.692 open loon.

## Controle

Gebruik de lokale meting van proef 121 en de uitvoermap van `tools/jaarboeken49.sh` met `bronnen` en `vergelijking`. Het script leest de oorspronkelijke kassen, betaaldagen en toezichtsmomenten, controleert elke club en volgt de schuld, het open loon en de kas naar het volgende jaar. De optie `--detail` schrijft ook de volledige tabel per clubjaar naar de eigen uitvoermap.

```bash
set -eu
d=docs/meting-3.0/signalen121
uit=$(mktemp -d)
python3 -B tools/trainersboek49.py "$src" "$jaarboeken" "$uit" --detail
cmp "$uit/trainersjaren.csv" "$d/trainersjaren.csv"
cmp "$uit/verschillen.csv" "$d/verschillen.csv"
python3 -B "$d/controle.py"
```

Deze aansluiting geldt voor proef 121. Ze vult de [ontbrekende historische dagboeken van 2.42AE](README.md) niet aan. De toets van wedstrijdparen, reglementaire uitslagen en andere transacties staat los van deze trainerscontrole.
