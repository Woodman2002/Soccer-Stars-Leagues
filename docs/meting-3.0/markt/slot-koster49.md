# H-M12 · Afrekening na de tweede zomer

Na twee volledige seizoenen met de programma’s van 2.43 zijn er in de herhaling **14 verkopen na een vrije handtekening in hetzelfde seizoen, waarvan drie binnen 26 kalenderdagen**. Op de eerdere [ochtend van dag 126](vrijewinst243.md) waren dat acht en drie. De vier volgende blokken leveren dus zes andere verkopen op. De herberekening uit 26 blokken geeft exact dezelfde snelle dossiers van Mukau, Ngamaleu en Koster, inclusief de vastgelegde toestemming, clubinformatie, afgewezen alternatieven, lonen en nettoresultaten bij de tien ondertekende overeenkomsten. De namen zijn niet gebruikt om die drie snelle dossiers uit de blokken te kiezen.

Het [oude verslag](../../archief/uitkomsten-2.43.md) noemt dertien op 71 in tien seizoenen en beschrijft alleen Koster individueel. De twaalf overige oorspronkelijke dossiers zijn niet beschikbaar. Een gelijke naam of een gelijk totaal bewijst niet dat de oorspronkelijke beslissingen overeenkomen. De vergelijking met die twaalf dossiers blijft open.

## Hoeveel verdienden Fulham en Nottingham Forest nog aan promotie?

De beide afspraken uit [het eerdere rekeningoverzicht](koster-rekeningen.json) bleven na de volgende doorverkopen open. De nieuwe divisie van de koper telt. De nummers in de tabel beginnen bij 1 voor de hoogste klasse.

| Verkoper | Koper | Afspraak | Klasse bij koop | Klasse bij nieuwe indeling | Extra opbrengst |
|---|---|---:|---:|---:|---:|
| Fulham | Nottingham Forest | € 97.000 | 2 | 3 | € 0 |
| Nottingham Forest | Brentford | € 116.000 | 2 | 2 | € 0 |

De [uitvoer](kosterafronding49.json) vergelijkt twee kopieën van de echte ochtend van seizoen 3, dag 0. De controlekopie verwijdert uitsluitend deze twee facturen. Beide kopieën voeren de oude boeking van dag 0 en van dag 1 uit, met alle overige facturen. De ontvangsten en uitgaven van die andere dossiers veranderen de kas van alle drie de clubs. Het verschil tussen de kopieën is per club precies € 0, zowel in de kas als op de termijnrekening. Op dag 1 zijn de afspraken vervallen en een tweede verwerking op diezelfde dag verandert geen van beide rekeningen. Het gaat om de afzonderlijke factuurverwerking op basis van de werkelijke indeling. Er is hiervoor geen derde seizoen doorgerekend. De factuurbedragen in het bronbestand zijn in duizenden euro’s. De kolommen voor de kas, de termijnrekening en het verschil zijn in euro’s.

[Het transferresultaat van Koster](koster.md) blijft dus ongewijzigd. De twee periodes bij Brentford leverden samen € 434.266 op, inclusief het verlies bij de terugkoop. De eerdere werkgever had bij de laatste stap recht op 10% van de winst. Bij verkoop voor € 788.000 na aankoop voor € 1.120.000 was er geen winst waarover dat aandeel kon worden berekend.

## Wat de nieuwe versie toetst

In bouw 237 kreeg de gecontroleerde terugkoop onder dezelfde voorbeeldvoorwaarden een voorstel van € 865.000 voor de afkoopsom zonder vaste aankoopprijs, tegenover € 2.580.000 mét de aankoopprijs. De oude berekening gaf in beide gevallen € 865.000. De daadwerkelijk ondertekende oude afspraak van € 788.000 blijft in de historische rekening staan. Dit is een vergelijking van de berekening bij gelijke uitgangspunten. Een nieuwe volledige loopbaan kan andere biedingen, deelnemers en uitkomsten geven.

De afzonderlijke proef met twee werkgevers op dag 24 en dag 26 gebruikt een bewaarde beginstand. De speler weigert het te lage loon bij de nieuwe werkgever. Beide clubs behouden dan hun kas. Met de aanvaarde voorwaarden gaat de verkoop door, inclusief een tweede tekengeldbetaling en de koopsom van € 775.000. Herhaalde verwerking boekt niets dubbel. Er geldt geen verplichte wachttijd of maximaal toegestane winst.

## Reproduceren

De volgende controles gebruiken de meegeleverde bestanden en de gebouwde versie van het spel. Voor de vergelijking met de oude berekening verwijst `SSL243_SITE` naar de twee uitgepakte programma’s uit [2.43](vijfroutes.md#herhalen).

```sh
python3 -B tests/vrijewinst49.py
python3 -B tests/koster49.py
python3 -B tests/slotkoster49.py
SSL243_SITE="$WERK/oud" node --test --test-concurrency=1 --test-name-pattern='H-M12|vrije speler kan twee' tests/koster49.test.mjs tests/marktgrens44.test.mjs
```

Gebruik voor de volledige herhaling Node 24.22.3 en een lege werkmap of een eerder hervatpunt van dezelfde herhaling. Wie de 26 blokken en het hervatpunt bij het **begin van seizoen 3** al heeft, kan de eerste regel overslaan. Bewaar een kopie van oudere hervatpunten als die ook nog nodig zijn. De controlegetallen van de blokken zijn berekend op de uitgepakte regels. Het controlegetal van het hervatpunt geldt voor het gebruikte gecomprimeerde bestand.

```sh
SSL_SITE="$WERK/oud" node tools/herhaal243.mjs "$WERK/herhaling" 2
python3 -B tools/vrijewinst49.py "$WERK/herhaling" "$WERK/twee.json" --tot 3 0
python3 -B tests/slotkoster49.py --volledig "$WERK/twee.json"
SSL_SITE="$WERK/oud" node tools/kosterafronding49.mjs "$WERK/herhaling/hervat.v8.gz" "$WERK/twee.json" > "$WERK/afrekening.json"
cmp "$WERK/afrekening.json" docs/meting-3.0/markt/kosterafronding49.json
```
