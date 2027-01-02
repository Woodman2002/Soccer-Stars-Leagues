# Welke contracten kunnen na de jaarzitting nog worden verkocht?

Heist had in seizoen 4 van reeks 121 een tekort van € 160.408. De club kon volgens de eerdere berekening twee spelers verkopen. Van die twee stopte Ibrahim Koné diezelfde avond. Zijn contract leverde de club geen verkoopbare rechten meer op. Zo kon Heist eerder met € 117.000 aan overgebleven rechten en een niet meer inbare € 45.000 toch verder.

| Overgang naar seizoen 5 | Tekort | Eerdere dekking | Nieuwe dekking | Uitspraak |
|---|---:|---:|---:|---|
| Heist | € 160.408 | € 162.000 | € 117.000 | Faillissement en herstart in de wachtkamer |
| Virton | € 138.561 | € 85.000 | € 85.000 | Faillissement en herstart in beide proeven |

De jaarzitting valt na de laatste wedstrijd en de ontwikkeling van alle spelers. Vanaf dat moment gebruikt de beoordeling dezelfde pensioenbeslissing als de daaropvolgende verwerking van de contracten. De dagelijkse prognose en het tussentijdse toezicht blijven hiervan gescheiden. Ook een al ondertekend voorcontract weegt mee bij de keuze om door te spelen.

Bij faillissement blijft elke beëindigde inschrijving in het dossier staan. Achterstallig loon blijft verschuldigd. De club heeft geen toekomstige loonverplichting of verkoopbare rechten meer voor iemand die stopt. Van de acht spelers van Heist kwamen er zes vrij en stopten er twee. De vijf spelers van Virton kwamen vrij. Beide clubs tekenden bij de herstart zeven spelers.

## Controle

We herhaalden van twee reeksen de eerste vier jaarzittingen vanaf de werkelijk afgesloten competitie. Elke oorspronkelijke herhaling moest op de hele wereld overeenkomen met de opgeslagen ochtend van het nieuwe seizoen. Vervolgens herhaalden we dezelfde zittingen met alleen de gewijzigde regels. Ook de volledige proefversie is voor beide vierde seizoenen doorgerekend. Alle achttien werelden doorstonden de opslagcontrole vóór en na omzetting naar een spelbestand.

| Reeks | Meegetelde contracten | Daarvan bij stoppers | Vervallen spelerwaarde | Gewijzigde uitspraak |
|---|---:|---:|---:|---:|
| 68 | 334 | 12 | € 5.126.000 | 0 |
| 121 | 371 | 9 | € 3.085.000 | 1 |

Onder de 705 contracten van 93 clubbeoordelingen waren 21 contracten van spelers die op de werkelijke volgende ochtend al in het archief stonden. In twintig beoordelingen veranderde de spelerwaarde. De jongste stopper was 25 jaar. Andere spelers van boven de 35 speelden door. Door onder meer achterstallige bedragen, gebouwen en eerder herstelbeleid kan de totale erkende dekking afwijken van de waarde van de spelers.

De tabellen betreffen jaarzittingen met meegetelde spelerrechten. Een faillissement tijdens het seizoen, zoals dat van Boavista in reeks 68 op dag 35, valt daarbuiten. Deze controle zegt niets over de frequentie van faillissementen na tien seizoenen.

## Herhalen

Gebruik de bijbehorende oorspronkelijke versies, de afgesloten en heropende seizoenen en de gebouwde proefversie. Het script stopt bij een afwijkende versie van het archief, een niet-passend bronfragment of een ongeldige wereld.

```sh
mkdir -p proeven
for reeks in 68 121
do
  d="$BRON/controle$reeks/dist"
  for jaar in 1 2 3 4
  do
    f="proeven/$reeks-$jaar"
    node tools/slotrechten49.mjs "$d/sim-23901-20" "$d/site" "$f-basis.json" "$jaar"
    node tools/slotrechten49.mjs "$d/sim-23901-20" "$d/site" "$f-proef.json" "$jaar" "$PROEF"
    if [ "$jaar" = 4 ]
    then
      node tools/slotrechten49.mjs "$d/sim-23901-20" "$d/site" "$f-actueel.json" "$jaar" "$PROEF" volledig
    fi
  done
done
python3 tools/slotrechten49.py proeven docs/meting-3.0/markt/slotrechten
python3 tests/slotrechten49.py
node --test tests/slotrechten49.test.mjs
```

[Herkomst](bron.csv) · [Jaarzittingen](zittingen.csv) · [Rechten per speler](rechten.csv) · [Afhandeling van de twee boedels](uitstroom.csv)
