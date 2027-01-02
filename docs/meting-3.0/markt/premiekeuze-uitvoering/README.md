# Premie of vast loon bij transferbiedingen

De club mag een pakket met wedstrijdpremie of doelpuntenpremie vergelijken met een offerte voor dezelfde rol, looptijd, tekengeld en overige bepalingen. De waardering steunt op voor beide partijen beschikbare gegevens. De speler of zaakwaarnemer kan weigeren. Pas de ondertekening maakt een voorstel bindend. Een onzekere wedstrijdpremie kan geen ontbrekende kasdekking leveren. De boekhouding betaalt de werkelijk gemaakte afspraak als de speler aan de voorwaarde voldoet.

## Zeven ochtenden, elk met dezelfde beginstand in beide proeven

Bij de twee nieuwe spellen en vijf afzonderlijk heropende ochtenden zijn in de aangepaste proef 729 positieve beoordelingen van voorstellen met een premie gezien. De afweging kreeg 356 keer een positieve waardering. Dezelfde kandidaat kan vaker worden beoordeeld. De telling van echte biedingen en handtekeningen gebruikt de combinatie van club, speler en dag.

| Meting | Eerder | Met afweging | Gewijzigd |
| --- | ---: | ---: | ---: |
| Werkelijk voorgelegd | 478 | 478 | 14 |
| Getekend, inclusief verlengingen | 2.116 | 2.116 | 5 |

De vijf verschillende handtekeningen kozen in de tweede proef voor het vaste loon. De volgende grenzen vergelijken de nominale loonverschillen vanaf dag 0 met de contractueel overeengekomen premies. Ze veronderstellen volledige contractduur en hetzelfde niveau. Het blijven vergelijkingen, de wedstrijdvoorwaarde kan ook nooit optreden.

| Speler en club | Oude offerte | Nieuwe offerte | Wanneer het verschil in vast loon is ingehaald |
| --- | --- | --- | --- |
| Josh Ellis bij Wolves | € 22.000 per week en € 9.100 per duel | € 22.500 per week, 1 jaar | 3 duels |
| Christian Mukau bij West Ham | € 9.000 en € 6.400 per goal | € 9.200, 3 jaar | 5 goals |
| Dani Fernández bij Lille | € 12.900 en € 8.500 per goal | € 13.100, 3 jaar | 4 goals |
| Lars van der Heijden bij Felgueiras | € 680 en € 420 per goal | € 680, 1 jaar | Bij nul goals al gelijk |
| Piotr Wróbel bij Leicester City | € 5.500 en € 2.275 per duel | € 5.800, 2 jaar | 14 duels |

Bij Fernando Ortiz en Louis Michel kwam het eerdere voorstel met premie alsnog op tafel. Na andere markttransacties wordt de betaalbaarheid opnieuw beoordeeld. De loonreservering van hetzelfde aanbod wordt daarbij vervangen zodra het bedrag wijzigt.

## Afzonderlijke vervolgproef

De eerste drie dagen van seizoen 4 zijn opnieuw gespeeld. Dag 0 overlapt met de tabel hierboven. Er waren 161 tegenover 162 voorstellen en 438 tegenover 439 handtekeningen. In beide proeven verschenen 13 voorstellen en 8 contracten met gewijzigde voorwaarden. De extra handtekening van Sander van den Heuvel bij Borussia Mönchengladbach op dag 2 betrof € 813.000 transfersom, € 4.000 tekengeld en € 2.075 per week voor drie jaar zonder wedstrijdpremie. Zijn eigen vraag en het sportieve oordeel waren gelijk. Een open offerte aan Callum Balogh was de dag ervoor gewijzigd van € 5.600 met € 2.200 per duel naar € 5.800 vast. De extra aankoop valt onder de gezamenlijke marktuitkomst. Hieruit volgt geen afzonderlijk bewijs dat een hoger vast loon elders die koop veroorzaakte.

## Herhalen

Gebruik de gebouwde sites uit [de ochtenden](ochtenden.csv) en de oorspronkelijke, ongewijzigde opnamen in ARCHIEF. Per ochtend zijn de bron en de beginsituatie vergeleken. Na iedere herhaling is de spelwereld direct en na een JSON-rondgang gevalideerd. Voor iedere ondertekening moeten het vaste weekloon en beide premiebedragen van de speler overeenkomen met het getekende pakket.

```sh
mkdir -p a b c
for key in 2-19 3-0 4-0 5-0 6-0
do
  node tools/vergelijkpremies49.mjs OUDE_SITE basis "$key" a ARCHIEF
  node tools/vergelijkpremies49.mjs NIEUWE_SITE geldig "$key" b ARCHIEF
done
for key in 23901 23904
do
  node tools/vergelijkpremies49.mjs OUDE_SITE basis "$key" c
  node tools/vergelijkpremies49.mjs NIEUWE_SITE geldig "$key" c
done
SSL_DAYS=3 node tools/vergelijkpremies49.mjs OUDE_SITE basis 4-0 c ARCHIEF
SSL_DAYS=3 node tools/vergelijkpremies49.mjs NIEUWE_SITE geldig 4-0 c ARCHIEF
python3 tools/vergelijkpremies49.py a b c UIT
python3 tests/vergelijkpremies49.py
```

[Gewijzigde of opnieuw afgewogen voorstellen en overeenkomsten](keuzes.csv)
