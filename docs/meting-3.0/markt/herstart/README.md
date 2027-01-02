# Virton en Heist na het einde van seizoen 4

Deze proef begint bij de [jaarbeoordeling](../slotrechten/README.md) van reeks 121. We spelen vanaf die zitting met de gecorrigeerde contractrechten en bestuursgegevens. De oorspronkelijke reeks loopt afzonderlijk door. Daar kon Heist nog door met de rechten op een speler die dezelfde avond stopte. In deze proef gaan beide clubs failliet.

## Wat blijft er achter?

| Club | Schuld in de oude boedel | Waarvan achterstallig spelersloon | Waarvan trainersloon | Einde inschrijving |
|---|---:|---:|---:|---|
| Virton | € 138.561 | € 117.012 | € 2.154 | Vijf spelers vrij |
| Heist | € 160.408 | € 122.729 | € 8.462 | Zes spelers vrij, twee gestopt |

De proef controleert of alle oude inschrijvingen in de [boedels](boedel.csv) terugkomen en of de twee gestopte spelers buiten het speelveld en de markt blijven. Elke nieuwe ploeg begint met zeven spelers, € 5.000 kas en € 5.000 schuld. Op de negentiende ochtend staan beide ingeschreven in de wachtkamer.

| Ochtend 19 | Spelers | Clubkas | Open loon | Loon per jaar bij huidige afspraken | Geraamde loonruimte per jaar |
|---|---:|---:|---:|---:|---:|
| Virton | 9 | € 35.898 | € 0 | € 31.252 | € 41.113 |
| Heist | 8 | € 2.140 | € 0 | € 35.204 | € 33.374 |

Heist heeft dan € 1.830 meer aan vast spelersloon op jaarbasis dan de geraamde ruimte. Deze twintig [ochtendstanden](herstart.csv) bewijzen geen herstel voor het volle seizoen.

## Waarom raakt Heist al op de derde dag in de problemen?

Heist kiest uit [vijf voorstellen](afweging.csv). Aurélien Fournier kost € 3.000 direct, € 2.000 op dag 1 van het volgende seizoen en € 44 per week voor drie jaar. De vaste kosten zijn € 11.864. Alleen bij promotie ontvangt de verkoper nog eens € 3.000. Tomás Teixeira was goedkoper met € 1.000 direct, € 1.000 later en € 19 per week. In de vergelijking staat Fournier sportief hoger. Robbe Van Damme had het hoogste sportieve oordeel, maar ook het grootste verwachte tekort.

De licentie kost op dag 1 de resterende € 2.000. Van de eerste € 735 aan lonen is € 651 door ontvangsten gedekt. De resterende € 84 staat de volgende ochtend nog open. De betaaltoets had de achterstand bij alle vijf loonrondes voorzien.

| Betaaldag | Zonder koop volgens de betaaltoets | Voorzien tekort met Fournier | Werkelijk open op de volgende ochtend |
|---:|---:|---:|---:|
| 3 | € 2.960 | € 84 | € 84 |
| 7 | € 2.922 | € 166 | € 166 |
| 10 | € 2.882 | € 250 | € 250 |
| 13 | € 2.843 | € 333 | € 333 |
| 17 | € 2.804 | € 416 | € 416 |

Op ochtend 19 is de achterstand ingelopen. De kolom zonder koop is een berekening op de beslisdatum. De [betaaldagen](betaaldag.csv) leggen naast die raming ook de echte kas en het open loon bij koop vast.

### Invloed van het bestuur

Krépin Keïta hecht veel belang aan directe versterking en is bereid een vroeg tekort te riskeren. We hebben voor dezelfde vijf offertes alleen het gewicht van het vroegste betalingsrisico veranderd. Hiervoor namen we de risicobereidheid en het financiële belang van alle 272 aanwezige besturen. De kandidaat, sportieve waardering, selectie, contracten en overige criteria bleven gelijk. De uitkomst van deze [vergelijking](gevoeligheid.csv) is 99 keer Fournier, onder wie het bestuur van Heist, en 173 keer Teixeira, waaronder dat van Virton. Dit is een gevoeligheidstoets van één keuze. De proef zegt alleen iets over de voorkeur van Heist bij een andere houding tegenover vroege tekorten.

## Herhalen

Het archief is het bewaarde sluitpunt `before-4-172-close.v8.gz` van reeks 121. Gebruik een eigen uitvoermap. `SITE` verwijst naar de geteste code van deze proef. De SHA-256-controlesommen staan per dag in [opslag](opslag.csv). Een andere codeversie is een nieuwe proef.

```sh
node tools/herinschrijving49.mjs "$PUNT" "$SITE" "$UIT/direct.json"
node tools/herhaalcontrolegeld49.mjs "$PUNT" "$SITE" "$UIT/paar.json"
node tools/keuzeboedel49.mjs "$PUNT" "$SITE" "$UIT/offertes.json"
python3 tools/boedelstart49.py "$UIT/direct.json" "$UIT/paar.json" "$UIT/offertes.json" "$UIT/tabellen"
python3 tests/boedelstart49.py
```

Na de jaarzitting wordt een tweede wereld gemaakt via een volledige JSON-omzetting. Op alle twintig ochtenden is de inhoud van beide spelwerelden vergeleken. Tot en met ochtend 18 zijn ook de uitgeschreven bestanden bytegelijk. Op ochtend 19 verschilt de tekst, maar de volledige objectvergelijking vindt dezelfde waarden. De proef met afzonderlijke offertes komt op ochtend 1 overeen met de gekoppelde herhaling. De losse herhaling tot en met ochtend 19 bereikt dezelfde eindtoestand. De echte opslagcontrole is uitgevoerd bij de openingsstand en op ochtend 17, 18 en 19.
