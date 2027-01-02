# Wat leverde een huurspeler op in 2.41?

Bij 1.921 van de 2.720 clubmetingen stond op dag 28 minstens één huurling in de selectie. Het directe voordeel was vaak groot. Bij de volgende opening stonden slechts **47 van de 3.473 gehuurde spelers** nog bij de huurder. Dezelfde speler kan in verschillende jaren opnieuw voorkomen.

## Welk deel bleef over?

| Vergelijking bij huurclubs | Vergelijkbare clubjaren | Eerste meting | Tweede meting |
|---|---:|---:|---:|
| Opening → dag 28 met huur | 1.897 | 66,39 | 68,49 |
| Dag 28 zonder → met huur op dezelfde dag | 1.904 | 66,47 | 68,39 |
| Dag 28 met huur → volgende opening | 1.901 | 68,45 | 66,83 |
| Dag 28 zonder huur → volgende opening | 1.887 | 66,53 | 66,85 |
| Opening → volgende opening | 1.884 | 66,42 | 66,92 |

De gemiddelden betreffen de vijf hoogste ratings. Elke regel vergelijkt dezelfde clubplaatsen met op beide momenten minimaal vijf spelers. Bij het weglaten van huurlingen blijven uitgeleende spelers bij hun tijdelijke werkgever. Een alternatief aankoopbeleid is hier niet doorgerekend. Ook de jaarwisseling brengt andere wijzigingen mee, zoals opleiding, pensioen, einde contract en voorcontracten. De daling tussen zomer en jaarwisseling kan dus meerdere oorzaken hebben.

Met ook de clubs zonder huur zijn 2.688 complete vergelijkingen op dag 28 mogelijk. Het voordeel bedraagt gemiddeld 1,35945 punt, 462 keer ten minste drie punten. In 17 huurselecties waren er minder dan vijf eigen spelers op de club. In 16 daarvan vulde huur het vijftal aan. Slechts negen van die 17 begonnen het volgende jaar met minstens zeven spelers, drie zelfs met minder dan vijf.

Helmond Sport had in seizoen 5 ook mét Lucas Robert maar vier spelers. Modena kwam in seizoen 8 met één huurling op vijf. Beide speelden geen wedstrijd. Bezetting op één meetdag zegt dus weinig over toelating en de beschikbaarheid gedurende het seizoen.

## Plaats in de ploeg en werkelijke inzet

| Op dag 28 | Aantal | Basisplaatsen bij huurder | Vaak in basis¹ | Geen basisplaats | Nul minuten | Mediane minuten |
|---|---:|---:|---:|---:|---:|---:|
| Bij de eerste vijf | 2.643 | 38.409 | 2.523 | 22 | 7 | 1.350 |
| Overige spelers | 830 | 1.990 | 95 | 449 | 330 | 47,6 |

¹ Meer dan de helft van de geregistreerde wedstrijden van de huurclub. Er waren 34.908 basisplaatsen in de competitie op 40.399 in alle wedstrijden. De seizoenteller per speler bevat daarnaast 181 basisplaatsen elders. Voor de inzet bij de huurder zijn speler én club vergeleken met elke opstelling. De historische wedstrijdsimulatie bevatte ook snel gesimuleerde wedstrijden.

De geordende namen, sterktes en huurmarkeringen sluiten voor alle 2.720 zomerlijsten aan op het oorspronkelijke HTML-verslag. Bij een gelijke rating bepaalt daar het speler-ID de volgorde. Als alle gelijkwaardige keuzes op plek vijf vrij zouden zijn, zouden tussen 2.556 en 2.733 huurlingen in de lijst passen.

De bron gebruikt twee verschillende begrippen voor de beste vijf. Bij opening moet er een volledig vijftal zijn. De zomerlijst toont bij een tekort ook de losse namen. Van de 2.696 huurlingen zonder plek in een compleet openingsvijftal kwamen er 2.072 op zo'n zomerlijst. Met ook voor de zomer een eis van vijf zijn dit er 2.071. Vijf van de 2.696 zaten bij aanvang in een onvolledige selectie. Bij de volgende opening zaten er 341 in een volledig vijftal, 314 bij een andere club dan de huurder.

## Wie betaalde wat?

| Post voor de huurder | Bedrag |
|---|---:|
| Huursommen bij aanvang | € 409.545.000 |
| Restitutie bij terugroepen | −€ 16.250.695 |
| Netto huursommen | € 393.294.305 |
| Opgebouwd loonaandeel tijdens huur | € 623.434.999,25 |
| Latere aankoop, apart geboekt | € 290.551.000 |

De middelste huursom was € 52.000. Bij 754 transacties was de huursom nul. Het loon is toegerekend naar de overeengekomen verdeling en de werkelijk verstreken betaalweken, met deelweken op de start- en einddatum. Het spel rondt de loonadministratie af per club. De berekende last per speler is daarom geen bankafschrift. Eén huurder met een huurcontract hield in dat seizoen spelersloon open. Bij Helmond ging het om € 17.172 voor de hele club. Welk deel van de € 3.380 voor Lucas Robert nog openstond is niet herleidbaar.

Er waren 135 terugroepingen en zes teruggaven. Bij 3.229 spelers is een gewone afloop geregistreerd. Voor 57 spelers zonder bewaard eindbericht is hun huur op de slotdag bevestigd en zijn de seizoensminuten gebruikt. Zij hadden geen basisplaats elders. Verder zijn er 42 verplichte aankopen en vier gelichte opties. Ook één eerder teruggeroepen speler kwam weer bij de huurder. De overige spelers stonden bij de volgende opening 3.335 keer bij de eigenaar, 30 keer bij een derde club en 61 keer buiten de clubselecties.

## Controle en bestanden

De proef gebruikt de oorspronkelijke wereld 23901, seizoenen 1–10 en opening 11. De versie en bron worden met SHA-256 gecontroleerd. De loonafspraken komen uit de historische rekenkern. Per verhuur zijn speler, eigenaar, bestemming, datum, weekloon en huursom getoetst aan de opgeslagen markt. Terugbetalingen zijn onafhankelijk nagerekend op hele euro's. Alle aankoopbedragen inclusief de andere aankopen en minus restituties sluiten per clubjaar aan bij de boeken. Twee uitvoeringen gaven identieke tabellen.

- [Clubs op de drie meetdagen](clubs.csv)
- [Huurperiodes, geld en inzet](spelers.csv.gz)
- [Rekenscript](../../../../tools/huurkosten241.py)

Voor herhaling zijn de oude meetstanden en versie 2.41 nodig. Gebruik absolute paden voor de twee checkouts, de oorspronkelijke meetmap, een lege uitvoermap en het bronbestand. De archieven blijven buiten de uitgave.

```bash
for jaar in {1..10}
do
  (cd "$oud" && node "$nieuw/tools/huurloon241.mjs" "$standen" "$jaar") > "$uit/$jaar.json"
  if [ "$jaar" -ge 3 ]
  then
    node "$nieuw/tools/huurslot241.mjs" "$standen" "$jaar" > "$uit/slot-$jaar.json"
  fi
done
python3 "$nieuw/tools/huurkosten241.py" "$standen" "$uit" "$bron" "$uit/tabellen"
```
