# Wat leveren clubpartners op?

Aan het eind van het tiende seizoen hadden **208 van de 272 clubs** samen 123 afspraken. Daarvan waren er 60 binnen hetzelfde land en 63 tussen verschillende landen. In 29 gevallen speelden de twee clubs op hetzelfde divisieniveau. Dit zegt iets over hun plaats in de nationale piramide. Het zegt weinig over het niveauverschil tussen twee competities.

De [proef](../../../../tools/clubpartners49.mjs) volgt alleen het overleg tussen de clubs. De selecties, inkomsten, speelminuten en eerdere huurervaringen komen uit de [bewaarde carrière 23901](../README.md). De afspraken blijven over tien seizoenen doorlopen. Het spel kreeg op dag 0, 17, 27, 164 en 172 van elk seizoen de bijbehorende historische stand. Tussen die dagen bleven die gegevens gelijk en ging alleen de overlegkalender vooruit. Een gewijzigde selectie kan daardoor later in beeld komen dan in een gespeelde carrière.

## Willen beide partijen verder?

Van 2.217 voorstellen om te beginnen leidden er 474 tot een afspraak. Van 659 verzoeken tot verlenging kregen er 306 instemming. Over beide soorten voorstellen samen waren er 2.096 afwijzingen. In de volgende seizoenen verliepen 339 afspraken, stopten er 7 eerder en vielen er 5 weg bij doorstarts. De telling sluit aan op de eindstand van 123. De toets sluit ook per jaar de beginstand, alle wijzigingen en de eindstand op elkaar aan.

| Seizoen | Nieuw | Verlengd | Verlopen | Gestopt of doorstart | Lopend | Clubs met partner | Zonder partner | Tips op dag 17 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 48 | 0 | 0 | 0 | 48 | 95 | 177 | 27 |
| 2 | 66 | 23 | 0 | 1 | 113 | 199 | 73 | 65 |
| 3 | 44 | 46 | 25 | 0 | 132 | 220 | 52 | 61 |
| 4 | 41 | 39 | 42 | 1 | 130 | 220 | 52 | 75 |
| 5 | 43 | 42 | 50 | 0 | 123 | 212 | 60 | 74 |
| 6 | 42 | 27 | 37 | 2 | 126 | 215 | 57 | 60 |
| 7 | 54 | 23 | 57 | 0 | 123 | 201 | 71 | 48 |
| 8 | 48 | 24 | 46 | 0 | 125 | 210 | 62 | 62 |
| 9 | 62 | 39 | 52 | 2 | 133 | 218 | 54 | 73 |
| 10 | 26 | 43 | 30 | 6 | 123 | 208 | 64 | 62 |

De eerste afspraken lopen tot en met het volgende seizoen. Pas vanaf seizoen drie kunnen ze dus regulier aflopen. Vanaf dat moment hadden op de laatste dag steeds 201 tot 220 clubs een partner, met maximaal drie partners per club op die meetdagen. Dat maximum kwam uit de afwegingen in deze proef. Er is geen vaste grens van drie. Het betrekkelijk grote aandeel clubs met een partner en de weinige voortijdige opzeggingen verdienen aandacht in een nieuwe volledige carrière. Voor een vergelijking met het echte voetbal ontbreekt hier een betrouwbare referentiereeks.

## Krijgt de huurder een nieuwe naam?

Op elk van de tien inschrijfdagen haalden we de normale huurlijst op. We keken bij alle clubs welke naam de [partnerfunctie](../../../../src/world/market/partners.js) kon noemen als de huurder ruimte had voor een contact. Er waren 607 mogelijke tips, telkens een speler van hooguit 22 jaar die de huurder nog niet kende. Per dag geteld ging het om 577 verschillende spelers. Eenzelfde speler kon dus bij meer dan één club in beeld komen.

Daarna herhaalden we alleen deze selectie zonder eerder bekende namen uit te sluiten. Van de 1.267 mogelijke tips waren er dan 882 al bekend. Door die namen weg te laten kreeg de club in 222 gevallen een andere, onbekende kandidaat. In 660 gevallen bleef het contact beschikbaar voor de gewone zoektocht. Een bekende speler blijft via de gewone route bereikbaar. Een openbaar spelersprofiel bekijken staat los van een club die contact met de speler heeft gehad.

Een tip is pas bruikbaar als de club ook werkelijk zoekt en nog tijd heeft. In [de markt](../../../../src/world/recruitment.js) gaat één gebruikte tip van het bestaande aantal contacten af. De proef telt mogelijkheden op één datum per jaar. Ze voorspelt geen aantal gesprekken, contracten, betaalde huursommen of speelminuten. Op elk van de 50 standen controleert het programma dat de kas, rechten, huurcontracten, fitheid, scoutopdrachten en eerdere clubervaringen gelijk blijven. Een tip gaat hier nooit door naar een onderhandeling.

## Wat als er wél een speler verhuist?

In de [gerichte spelproeven](../../../../tests/clubpartners49.test.mjs) krijgt Hannover 96 bij aanvang een gunstige eerdere ervaring met PSV. Op dag 1 komt de negentienjarige Wout de Vries in beeld. Met en zonder formele samenwerking kost de huur € 266.000 en betaalt elke club de helft van zijn weekloon van € 4.800. Het rapport van Hannover houdt dezelfde zekerheid van 62%. De voorwaarden van de getekende huur en beide kassaldi zijn na ondertekening gelijk. Als PSV de samenwerking opzegt, blijven de huur en de betalingen overeind.

In een aparte controle krijgen alle zeven spelers van Hannover een score van 95 op de vier spelereigenschappen. Bij die concurrentie wil De Vries blijven. Een transferverbod of een bezette laatste inschrijfplaats verhindert eveneens een overstap. Twee zelfstandig bestuurde clubs die na de uitnodiging allebei alleen willen huren, sluiten geen afspraak. Ook een uitstekende relatie zonder jonge kandidaten levert geen akkoord op.

## Herhalen

Gebruik Node 24 vanuit de projectmap met de gewenste uitgepakte site in `SSL_SITE` en de ongewijzigde bestanden van proef 257 in `REEKS257`.

```sh
export SSL_SITE=dist/site
export REEKS257=../scratch/controle257/dist/sim-23901-20
node tools/clubpartners49.mjs "$REEKS257" > /tmp/clubpartners49.json
node --test --test-concurrency=1 tests/clubpartners49.test.mjs tests/clubrelatie49.test.mjs tests/huurdekking11.test.mjs tests/bench-planning42.test.mjs
```

Voor een aansluitende marktproef kan na `"$REEKS257"` een uitvoermap worden opgegeven. Daarin bewaart het programma `1.json` tot en met `10.json`. Elk bestand bevat alleen de stand van het overleg aan het begin van de betreffende zomer, na het verwijderen van afspraken bij doorstarts en vóór het eerste overleg op dag 0.

[Alle uitkomsten](controle.json) vermelden de SHA-256 van de afzonderlijk gebouwde testworker en van de 50 gecomprimeerde invoerbestanden achter elkaar in seizoen- en dagvolgorde. Bij een latere bundel kan de workerhash verschillen. Vergelijk dan ook de afzonderlijke regels onder `rows`. De bron van `partners.js` had bij deze proef SHA-256 `c33af821f1fd3722d049b9a91b01238ec3fcfdceb7c4560333375539729eb54a`.
