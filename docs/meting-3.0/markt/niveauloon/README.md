# Loon na promotie of degradatie

Een niveauclausule geldt uitsluitend als de afspraak doorloopt. Het weekloon verandert bij de echte indeling en wordt per speler op de hele euro afgerond. Het meerjarenoverzicht en de afweging over een nieuw contract gebruiken nu dezelfde berekening. Bij een open uitkomst staat er welk loon de club voorlopig gebruikt. Vóór de licentievergadering kan de sportieve indeling nog wijzigen. Een veronderstelde daling van loon kan vóór die beslissing geen hoger bankkrediet opleveren.

## Zes afzonderlijke herhalingen

Op de ochtend van dag 164 van seizoen 1 tot en met 6 is telkens dezelfde eerdere carrière opnieuw geopend. De enige verandering tussen de twee werkers is de berekening van het loon bij een niveauwisseling. De loting, dagduur, omzet, lopende jaarrekening, bestaande termijnen, exploitatie en totale ruimte vóór spelersloon waren per club gelijk. De 1.632 vergelijkingen zijn geen zes ononderbroken jaren met de nieuwe spelregels.

| Sportieve situatie | Clubjaren | Andere loonlast | Verschil volgend jaar | Getekend eerder | Getekend nu |
| --- | ---: | ---: | ---: | ---: | ---: |
| Promotie | 275 | 152 | +€ 26.362.544 | 522 | 519 |
| Degradatie binnen de vier competities | 213 | 122 | −€ 30.997.512 | 307 | 326 |
| Naar de wachtkamer | 61 | 31 | −€ 2.386.384 | 5 | 6 |
| Zelfde klasse | 1.078 | 0 | € 0 | 2.041 | 2.041 |
| Geen sportieve indeling | 5 | 0 | € 0 | 0 | 0 |

Bij 17 dalers kwam de geraamde slotkas van het volgende seizoen op of boven nul. Bij twee stijgers werd die negatief. De markt liet op die ochtend 22 nieuwe verlengingen, 5 vervallen verlengingen en 13 veranderingen in weekloon, tekengeld, looptijd of niveauafspraak zien. Dat zijn getekende afspraken. Een latere verkoop, andere licentie of gewijzigde keuze in het vervolg blijft mogelijk.

* Huesca daalt sportief van klasse 4 naar de wachtkamer. In seizoen 6 scheelt de berekening over negen afspraken € 116.636. De geraamde slotkas gaat van −€ 26.648 naar +€ 89.988. Alleen in de tweede proef tekende Ahmet Çetin voor vier jaar tegen € 3.100 per week.
* PEC Zwolle stijgt sportief na seizoen 4. De zes afspraken vragen € 62.348 meer. De geraamde slotkas wordt −€ 52.340.
* Pau kon in seizoen 5 bij een stap van klasse 3 naar 4 € 91.208 minder loon verwachten. De geraamde slotkas ging van −€ 33.263 naar +€ 57.945.
* Bij de meeste afdalers naar de wachtkamer bleef het aantal getekende contracten gelijk. De financiële uitkomst hangt ook af van uitgaven en inkomsten die met een andere wedstrijdkalender veranderen.

## Onafhankelijke controle op uitvoering

In de oorspronkelijke proef 121 zijn afzonderlijk de contracten vlak voor de jaarovergang op dag 172 gekoppeld aan de volgende opening. Er waren 950 stijgers met een doorlopend beding en 993 dalers met een doorlopend beding. Alle 1.943 weeklonen klopten tot op de euro met 112 of 88 procent van het oude tarief na afronding. Vergeleken met hetzelfde loon op jaarbasis ging het om +€ 27.927.276 en −€ 36.045.776. Bij 35 andere gevallen was de ondertekening veranderd of ontbrak dezelfde speler bij de werkgever. Die tellen niet mee. De oorspronkelijke uitvoering op dag 172 kan andere contracten of niveaus bevatten dan de raming op dag 164.

## Herhalen

Gebruik de twee gebouwde sites en de opnamen van 121. De identificaties staan in [bronnen.csv](bronnen.csv). De bestanden van contractbasis49.mjs horen bij de oorspronkelijke proef en bevatten de werkelijke contracten per peildatum.

```sh
node tools/niveauloop49.mjs ARCHIEF OUDE_SITE NIEUWE_SITE PAREN 1 6
python3 tools/niveauproef49.py PAREN CONTRACTBASIS UIT
node --test tests/niveauloon49.test.mjs
python3 tests/niveauloon49.py --archive PAGES_ZIP --shots SCHERMEN
python3 tests/niveauproef49.py
```

[Per seizoen en groep](bewegingen.csv) · [Afwijkende clubramingen](clubramingen.csv) · [Veranderde handtekeningen](tekensessies.csv) · [Afzonderlijke uitvoeringsproef](uitvoering.csv)

De schermproef importeert offline een geconstrueerde stand met één afspraak en test de open en sportief vaststaande situatie bij 320 en 390 pixels met gewone en dubbele tekstgrootte. De export moet het nog ongewijzigde loon bewaren.
