# Vier clubs rond de grens van vijf inzetbare spelers

De vier clubs begonnen **allemaal al onder vijf**. Ze hadden samen vijftien inzetbare spelers, geen geblesseerden of geschorsten in de selectie en twaalf open transferverzoeken. De drie clubs met een transferverbod mochten op deze ochtend zelfs niemand kosteloos huren. Voor Bari kwam één onbekende speler via een partner in aanmerking. Ook die huur liep bij de gewone vraagprijs vast.

## Vóór de eerste beslissing van dag 0

| Club | Selectie | Jeugd in lichting | Kas | Loon achterstallig¹ | Ruimte per week | Toezicht sinds |
|---|---:|---:|---:|---:|---:|---|
| Real Oviedo S7 · c125 | 3 | 2 | −111.001 | 160.809 | +2.360 | 6 · S6 dag 98 |
| Preußen Münster S8 · c101 | 4 | 1 | −89.173 | 264.695 | −4.230 | 6 · S7 dag 28 |
| Telstar S9 · c18 | 4 | 5 | −1.990 | 361.754 | −4.070 | 6 · S7 dag 77 |
| Bari S10 · c167 | 4 | 1 | −180.967 | 37.624 | −5.942 | 5 · S9 dag 154 |

¹ In euro’s, spelers en trainer samen. De weekruimte komt uit de personeelsplanning. Een positief bedrag heft het [transferverbod](../../../../src/world/licence.js) niet op. Bij Telstar verklaart € 27.000 overgangsgeld de stap van −€ 28.990 bij het jaarbesluit naar de openingskas. De club kreeg zes punten aftrek. Oviedo en Münster zaten in de wachtkamer. Jeugd in de lichting telt pas mee als de speler werkelijk aansluit.

Alle vijftien spelers staan op de brede lijst voor mogelijke verhuur. Ook de eigen club en de speler moeten nog instemmen. Geen van hen kwam zelf op huurbasis. De vier clubs hadden geen lopende transfertermijnen of vooraf geregistreerde overstap in `forward14` of `summer42`. De [dossiers](controle.jsonl) splitsen loon, verzoek, rol en looptijd per speler uit.

- **Oviedo** had drie transferverzoeken, één wegens degradatie en twee wegens uitblijvend loon. Partner VVV-Venlo had nog geen speler aan Oviedo uitgeleend volgens het huurverleden.
- **Münster** had vier verzoeken, twee wegens loon, één wegens degradatie en één wegens te weinig minuten. In het huurverleden stond één speler van Moreirense en geen van Norwich City.
- **Telstar** had vier verzoeken wegens loonachterstand en geen eerdere huur van PEC Zwolle.
- **Bari** had in S8 op dag 21 zowel Gentile als Wagner [medewerking aan een stap hoger](../../../../src/world/deals/contractverlenging.js) beloofd. Bij beiden ontbrak een geregistreerde schending. Alleen Gentile vroeg nog om een transfer. Wagners verzoek was afgesloten na nieuwe voorwaarden. Een huur vervult deze afspraak over een haalbare overstap niet. Van Udinese kwamen eerder twee huurspelers. De [mogelijke tip](../../../../src/world/market/partners.js) Fabio Mancini stond open voor Bari. Zonder koopoptie en bij 0% loonaandeel vroeg Udinese € 68.000. Onder toezicht was zelfs € 1.000 huursom of € 1 weekloon al te veel.

## Wat de bestaande waarnemingen laten zien

| Club | Eerder met tips | Eerder zonder | Later met tips | Later zonder | Eerste verschil tussen versies mét tips |
|---|---:|---:|---:|---:|---|
| Oviedo | 2 | 2 | 7+ | 2 | dag 1, 2 tegenover 3 |
| Münster | 7+ | 7+ | 4 | 4 | dag 7, 7+ tegenover 4 |
| Telstar | 7+ | 4 | 4 | 4 | dag 17, 7+ tegenover 4 |
| Bari | 7+ | 2 | 3 | 2 | dag 1, 3 tegenover 4 |

Het gaat om inzetbare spelers op dag 27 in de [gepaarde zomers](../../../../tools/partnermarkt49.mjs). Versies `dc394cfc` en `8a53ebac` legden op dag 0, 1, 7, 17, 18 en 27 alleen aantallen onder zeven afzonderlijk vast. Het eerste zichtbare verschil kan dus ná de beslissende transactie liggen. Bij Münster maakt de tipstand binnen iedere versie voor het eindgetal geen verschil. De schakelaar geldt voor de hele markt. Ook een club met een verbod op inkomende transfers kan een speler kwijtraken of behouden door [andere keuzes elders](../bank/README.md).

In de **oorspronkelijke carrière 257** gingen in Oviedo Aguirre en in Münster Brandt en Schmid op huurbasis weg. Telstar had tot en met dag 27 geen markttransactie. Op dag 17 stonden respectievelijk twee, twee en vier spelers klaar. Oviedo ging [later op die dag](../huurinstap/README.md) van toezicht 6 naar 1. Geen van deze drie clubs kreeg een [competitieduel](../roosters/README.md). Hun latere [faillissementen](../oorzaken/README.md) horen bij die oorspronkelijke reeks. Bari verhuurde Wagner en Gentile voor samen € 255.000, haalde vier spelers vóór dag 17 en nog twee daarna. Bari had op dag 17 acht inzetbare spelers en speelde alle veertien competitieduels.

## Reproductie

Het [meetprogramma](../../../../tools/huurvier49.mjs) leest de bewaarde zomerstanden van 23901 vóór de opwarmfase en de eerdere marktlogboeken. De [partnerafspraken](../clubpartners/README.md) komen uit een afzonderlijke reconstructie en zijn per jaar bytegelijk in beide vergelijkingen. Elke zomer start opnieuw in de oorspronkelijke carrière. De toets met de latere motor controleert de dag-nulstand vóór en na uitlezen op gelijkheid. Hij speelt geen dag en bewijst geen werkelijk gesprek of oorzaak van een latere mutatie.

```sh
d=docs/meting-3.0/duur257/huurvier
p=../scratch/controle327
SSL_SITE="$p/eindproef" node tools/huurvier49.mjs ../scratch/controle257/dist/sim-23901-20 "$p/getest" "$p/eindproef" | cmp - "$d/controle.jsonl"
```

