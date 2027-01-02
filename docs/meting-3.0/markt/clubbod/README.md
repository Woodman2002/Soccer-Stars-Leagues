# Wat veranderde er als Virton één dag wachtte?

Reeks 121, wereld 23901, tweede seizoen, ochtenden 19 tot en met 27. Vier clubs probeerden de transfervrije Hamza Amrani te halen. Bij twee herhalingen vanaf ochtend 19 veranderde telkens één afweging over die ene speler. Alle andere biedingen, lonen en vervolgkeuzes bleven vrij.

| Keuze | Amrani tekent op dag 20 bij | Aanwinst van Virton | Geld in kas op ochtend 27 | Loon op jaarbasis | Berekende loonruimte | Gemiddelde beste vijf |
|---|---|---|---:|---:|---:|---:|
| Oorspronkelijk | Virton | Amrani voor € 1.326 per week | € 109.617 | € 293.852 | € 240.248 | 51,2 |
| Virton slaat dag 19 over | VVV-Venlo | Rossi voor € 1.854 per week | € 113.797 | € 321.308 | € 247.219 | 52,4 |
| VVV-Venlo slaat dag 20 over | Virton | Amrani voor € 1.307 per week | € 109.655 | € 292.864 | € 240.248 | 51,2 |

**Eén dag wachten leverde een duurdere aanwinst op.** Virton bood op dag 20 alsnog op Amrani. VVV-Venlo won het duel. Virton huurde Mattia Rossi op dag 22 voor € 12.000 en nam diens volledige loon op zich. Er bleef op ochtend 27 € 4.180 meer in kas. Het loon op jaarbasis lag vervolgens € 27.456 hoger dan bij de oorspronkelijke keuze. De tien spelers kostten samen op die basis € 74.089 meer dan de club had geraamd. Bij de oorspronkelijke ploeg was dat verschil € 53.604.

**Ook de concurrentie had een prijs.** Bij het wegvallen van het bod van VVV-Venlo veranderde voor Virton het weekloon van Amrani met € 19. Het verschil in kas op ochtend 27 was € 38. Op jaarbasis scheelde dat € 988.

## Grenzen van de vergelijking

* De enige ingreep is het overslaan van één gunstig beoordeeld bod. In de eerste variant deden Felgueiras en VVV-Venlo zelf ook andere voorstellen. De vergelijkingen meten de gevolgen van het nieuwe marktverloop. Een ander spelverloop kan bij dezelfde speler een andere uitkomst geven.
* De stand op een ochtend volgt op de voorgaande speeldag. Het tekengeld in de tabel met biedingen is het aanbod op die dag. De handtekening staat in een afzonderlijke tabel.
* Het loon op jaarbasis is 52 keer het actuele weekloon inclusief het werkelijk gedragen huuraandeel. De duur van een huur kan korter zijn dan het contract van de speler bij zijn eigen club. De loonruimte is een raming. Geen van de vier clubs had op de 108 gemeten ochtenden achterstallig loon.
* De beste vijf zijn de vijf hoogst beoordeelde spelers. Dit zegt niets over de opstelling, de minuten die iemand zal maken of de uitslag. De vergelijking eindigt op ochtend 27. De latere degradatie en het faillissement in de oorspronkelijke reeks kunnen hiermee niet aan één bod worden toegeschreven. [Vervolg in de oorspronkelijke wereld](../divisies/README.md).

## Controle

Gebruik de ongewijzigde rekenversie en opgeslagen ochtenden van 121. Elke uitvoering controleert het startpunt en de versies. De herhaling zonder ingreep moet op de ochtenden 22 en 27 exact overeenkomen met de volledige opgeslagen wereld.

```sh
mkdir -p amrani
for club in - c230 c28
do
  dag=19
  if [ "$club" = c28 ]
  then
    dag=20
  fi
  node tools/clubbod49.mjs "$ARCHIEF" "$SITE" "amrani/boek-$club.json" 2 19 27 p196u2ls-6 c230,c28,c224,c262 "$club" "$dag"
done
python3 tools/clubboek49.py amrani docs/meting-3.0/markt/clubbod
python3 tests/clubboek49.py
```

[Herkomst](bron.csv) · [Vier clubs per ochtend](clubs.csv) · [Openingsbiedingen](biedingen.csv) · [Getekende afspraken](contracten.csv) · [Lonen van alle spelers bij vertrekpunt en eindpunt](lonen.csv)
