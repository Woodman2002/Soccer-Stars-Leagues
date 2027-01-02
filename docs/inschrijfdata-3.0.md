# Selectie, contracten en beide inschrijfdata

## Wat de trainer ziet

Vóór de eerste inschrijving kon je in Selectie → Planning per naam zien wie er meetelde. Voor de volgende zomer bleef slechts een samenvatting over. De waarschuwing met afvallers verscheen alleen bij minder dan zeven inzetbaren. Dat verborg bijvoorbeeld een open verlengoptie bij een ploeg met negen contracten, waarvan er zeven doorliepen.

De tweede datum heeft nu een eigen uitklapbare lijst in hetzelfde overzicht. Ook bij brede selecties staan de naam, verwachte plaats en toelichting bij de juiste datum. De huidige dag en de zomer gebruiken elk hun eigen hersteltermijn, schorsing, afspraken en terugkerende huurlingen. Een open koopoptie kan de bezetting veranderen. Bij een open vertrekwens blijft het lopende contract meetellen totdat er daadwerkelijk een overdracht is. Een doodgelopen gesprek blijft geen actief verzoek. Alleen de verzoeken van eigen spelers op de loonlijst worden hiervoor bekeken. De berekening, het tijdstip van de bondstoets en het gedrag van de markt zijn ongewijzigd.

## Controle op de telefoon en een breed scherm

`tests/inschrijfdata11.py` opent een geïnstalleerde Pages-ZIP zonder netwerk. PSV begint deze afgebakende variant op dag 2 met negen spelers. Twee hebben dezelfde naam, twee een aflopend contract waarvan één met een verlengoptie. Een speler revalideert en een andere is geschorst. Een van de naamgenoten wil vertrekken en bij de andere is een eerder verzoek gesloten. De controle op het tweede inschrijfoverzicht faalt op de eerdere ZIP.

Op de gewijzigde ZIP komen alle negen spelers bij beide data ieder eenmaal voor, ook de twee met gelijke naam. Het scherm vermeldt de vertrekwens alleen bij de juiste speler. Op dag 17 van het huidige seizoen is het herstel nog onzeker en is de geschorste speler afwezig. Bij de volgende inschrijving worden beide verwacht. Het aflopende contract en de verlengoptie staan daar buiten de zeven doorlopende contracten. Na export zijn de dag, kas, spelersnummers en contractduren ongewijzigd. De tekstcontrole op horizontale overloop slaagt bij 320 × 568, 390 × 844, 844 × 390, 820 × 1.180 en 1.440 × 900.

De afzonderlijke toets `tests/inschrijving27.py` gebruikt twee spelers met de naam Arthur Jacobs bij Oostende. De rugnummers en leeftijden onderscheiden de contracten. Dag 17 vóór de bondstoets biedt nog een mogelijkheid. Na het besluit staat op het scherm dat de inschrijving voor dat seizoen is gesloten. Met een transferverbod wordt de keuze beperkt tot wat reglementair mogelijk is. `tests/continuity43.py` volgt ook de eigen club van een werkloze eigenaar bij Magdeburg en controleert het jaarplan en de betaaldagen. De financiële raming volgt steeds de geselecteerde club.

De eerste controle van Bournemouth bleef steken op een oude tekst over het einde van een interlandperiode. Het scherm noemde inmiddels de uiterste datum en de kans op een eerdere terugkeer per persoon. De aangepaste proef zoekt alle vijf namen op de afzonderlijke regels met ‘kan eerder terugkeren’ en controleert daar de juiste einddatum. Daarna volgen de echte terugkeer op dag 45 en de verplaatsing van het clubduel van dag 41 naar 46. Alle vier de varianten van `late_inschrijving.py` slaagden bij herhaling.

## Beschikbare alternatieven

De prijs van één speler maal drie kan de benodigde middelen zowel onderschatten als overschatten. De afzonderlijke offertes in `tests/markt44.test.mjs` vergen samen € 649 per week. Drie keer het laagste loon is € 354 en drie keer het hoogste € 1.116. De looptijden zijn één, twee en drie jaar, met samen € 10.000 aan tekenpremies. In de variant met een koop voor € 25.000 in twee termijnen is € 23.000 direct nodig en € 12.000 later. Eén weigering, een dubbele naam op hetzelfde spelersnummer of een antwoord na de deadline laat het tekort bestaan. Het spel toetst ook een groep die de club zelf samenstelt, de volgorde, offertes bij concurrenten en het verband met al beloofde betalingen. Bij wachten op de vijfde speler na een huur kan zelfs een eerst geldige inschrijving uitlopen op een reglementaire nederlaag. De proeven met Huesca en Nwosu staan in `tests/risicos46.test.mjs` en `tests/late-inschrijving.test.mjs`.

Voor de actuele toets van semiprofs maakt `node tools/pakketten44.mjs <uitvoermap>` op een afzonderlijke kopie twee doorstarts. De vooraf ingestelde insolventie dient om de contracttoets te bereiken. Dat zegt niets over de kans op faillissement in een gewone carrière. De proef onderzoekt alle zeven nieuwe spelers bij Tubize en alle zeven bij Deinze apart, in twee volgorden en telkens met één mogelijke weigeraar. Alle veertien verlengingen passen afzonderlijk bij gelijk loon. Bij Tubize past de volledige groep, met € 4.848 geraamde kas in het volgende seizoen. Bij Deinze passen in beide volgorden zes spelers. De zevende verschilt door de volgorde, Mattéo Bertrand of Cédric Claes. Bij de werkelijke slotronde op afzonderlijke kopieën komen vijf verlengingen bij Tubize en vier bij Deinze tot stand. De automatische onderhandeling bepaalt zelf duur, loon en uitkomst. Een aangeboden contract telt pas bij acceptatie.

De veertien huidige spelers komen uit deze twee nieuwe doorstarts. In het archief staat de omvang van de eerdere onderzoeksgroep, maar de individuele voorstellen van de oude proef zijn niet teruggevonden. Een bewering dat dezelfde veertien spelers onder dezelfde voorwaarden zijn herbeoordeeld zou onjuist zijn. Zie ook `archief/44/hercontrole-fin.md`, rij 026.

De hercontrole uit 2.44 rapporteerde vijf en drie handtekeningen in haar eigen slotronde. Het verschil met de huidige vijf en vier is geen vastgestelde verbetering. De uitvoer van de afzonderlijke slotronde bevat de getekende duur. Het gecontroleerde weekloon uit de kolom vóór de beslissing is geen toezegging dat het nieuwe salaris gelijk blijft.

## Herhalen

- Bouw de ZIP met `python3 tools/build.py --release`.
- Draai `python3 tests/inschrijfdata11.py`, `python3 tests/inschrijving27.py`, `python3 tests/continuity43.py` en `python3 tests/late_inschrijving.py`.
- Draai `node --test --test-concurrency=1 tests/{groepsraming,planning43,inschrijfstop49,inschrijving27,bankminuten44,bankdekking44,bankkeuze,selectierisico,bench-retention42,heroverwegen42,renew-deadline42,markt44,risicos46,late-inschrijving,bench-planning42}.test.mjs`.
- Draai `node tools/pakketten44.mjs dist/contractgroepen`. Het bestand `pakketten44.csv` bevat de 252 regels van de begrotingstoetsen en slotronde.
