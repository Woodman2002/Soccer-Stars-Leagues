# 05-29 · Wat er veranderde toen de twee trainers van club wisselden

**De gemelde 2,91 is reproduceerbaar.** Dat verschil hoort bij 141 duels uit versie 2.41 waarin de twee trainers minstens tien punten verschilden. Het is de verandering in gemiddeld doelsaldo van dezelfde club wanneer **beide** trainers wisselen. In de nieuwe meting met de motor van versie 3.0 kom ik bij dezelfde selectievoorwaarde uit op 1,02. Geen van beide getallen is een norm voor het spel.

## Bronnen en afbakening

Het oorspronkelijke verslag staat in *Onderzoek-2.41.html*, hoofdstukken 13 en 14. De SHA-256 van het ontvangen bestand is `aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde`. Het bevat de gepubliceerde totalen. Een bestand met alle oorspronkelijke paren ontbrak. Daarom heb ik de carrière opnieuw opgebouwd met de motor uit de distributie van commit `363bb09272d6951f9f367d74b38f03b110b285f7` en de eerste 128 reguliere competitiewedstrijden van elk van drie seizoenen vastgelegd. De afzonderlijke uitslagen in deze map komen uit die reconstructie. De onafhankelijke vergelijking met het verslag betreft onder meer de jaarcijfers en de uitkomsten van de wisselproeven.

Beide versies gebruiken startwaarde 23901, twee helften van 120 seconden en 128 wedstrijden op dag 27 van ieder jaar. Versie 2.41 begon bij PSV. Voor 3.0 komen de aanlopen naar die dag uit drie controlepunten van de [lopende carrièreproef](../../duur257/README.md) met een werkloze trainer bij aanvang. Op elk controlepunt is de ronde opnieuw voorbereid. De tegenproeven eindigen daar. Ze veranderen de wereld van het volgende seizoen niet. De drie jaren van 3.0 vormen dus geen afzonderlijk met de nieuwste build uitgespeelde carrière.

Ik volg in beide varianten steeds de ploeg die oorspronkelijk de hoger beoordeelde trainer had. De wissel verplaatst de volledige trainersprofielen en bijbehorende vakkennis tussen de clubs. De spelers, hun fitheid, de clubstijl, de tegenstander, de aftrap en de startwaarde blijven gelijk. De formatie en de latere besluiten mogen veranderen. Bij gelijke trainerscijfers is er geen hoger beoordeelde trainer. Die wedstrijden tellen wel mee voor de aftrapcontrole.

## Uitkomsten

| Versie en trainersverschil | Paren | Saldo vóór | Saldo na | Verschil per duel | Indicatieve marge | Gunstiger / gelijk / ongunstiger met oorspronkelijke trainers |
|---|---:|---:|---:|---:|---:|---:|
| 2.41 · ongelijk | 368 | +297 | −274 | +1,55 | ±0,43 | 214 / 46 / 108 |
| 2.41 · minstens 10 | 141 | +234 | −177 | +2,91 | ±0,66 | 104 / 12 / 25 |
| 3.0 · ongelijk | 366 | +104 | −43 | +0,40 | ±0,42 | 176 / 34 / 156 |
| 3.0 · minstens 10 | 150 | +91 | −62 | +1,02 | ±0,64 | 82 / 14 / 54 |

Het saldo is de **som** van de doelsaldi. De laatste kolom vergelijkt doelsaldi binnen een paar. Een 1–3 tegenover 0–5 telt als gunstiger. In de meetbestanden heten die kolommen `wins`, `equal` en `losses`. Voor de oude groep van 141 zijn de gemiddelden +234/141 en −177/141. Het verschil is 411/141 = 2,9148936. Pas na aftrekken afronden voorkomt een schijnbaar verschil van 2,92.

De marge is 1,96 maal de standaardfout van de gepaarde verschillen. Clubs komen in meerdere seizoenen terug. Deze benadering is indicatief. Laat telkens alle wedstrijden van één betrokken club weg, dan ligt het verschil bij minstens tien punten tussen 2,78 en 3,02 in 2.41 en tussen 0,90 en 1,14 in 3.0. In 2.41 zit de trainersrol van de gebruiker in één van de 368 paren en in geen van de 141. Zonder die rol is het verschil voor ongelijke trainers 1,57.

Als extra controle kwamen in jaar één 112 paren overeen op beide club-ID's, beide trainer-ID's, beide trainerscijfers, de aftrap en de wedstrijdseed. Van die 112 hadden er 47 minstens tien punten verschil. Daar is de uitkomst 140/47 = 2,98 in 2.41 en 55/47 = 1,17 in 3.0. Zelfs hier kunnen de spelers en de motor verschillen. Deze vergelijking is onvoldoende om de daling aan één codewijziging toe te schrijven.

## Opening en latere keuzes apart

Vier varianten per wedstrijd isoleren de rol van de opening. De tabel toont weer de **totale saldi**, steeds voor dezelfde ploeg bij minstens tien punten verschil.

| Versie | Gewone partij | Alleen bij het kiezen van de opening geruild | Pas na het kiezen van de opening geruild | Hele partij geruild |
|---|---:|---:|---:|---:|
| 2.41 | +234 | +221 | −145 | −177 |
| 3.0 | +91 | +78 | −89 | −62 |

In de oude proef scheelt alleen de andere opening gemiddeld 13/141 = 0,09. Met de oorspronkelijke opening en daarna gewisselde trainers is het verschil 379/141 = 2,69. In 3.0 zijn dat respectievelijk 13/150 = 0,09 en 180/150 = 1,20. De gevolgen van een andere keuze hangen af van het bord waarop die wordt gemaakt. In 134 van 141 oude en 146 van 150 nieuwe duels kun je de twee afzonderlijke verschillen niet optellen tot de uitkomst bij een volledige ruil. Het vervolg omvat onder meer schotkeuze, dekking, wissels en latere formaties.

### Wat gebeurde er bij de aftrap van Manchester United tegen Tottenham?

Het eerste duel van seizoen één is vooraf gekozen vanwege zijn positie in de reeks. Tottenham trapt af met een trainer van 77 tegen 63. We houden de opening vast en wisselen de trainers voor de eerste zet.

* In 2.41 gebruikt Filip Simić dezelfde tijd. Met de oorspronkelijke trainer richt hij onder 133,65° met volle kracht. Na de dubbele kaats komt de bal bij ongeveer (314, 263). Met de andere trainer richt hij onder 125,55° met 59% inzet. De bal eindigt bij (217, 441). Manchester United scoort in beide gevallen meteen, met een andere speler. Het wordt 4–4 en 7–1. Een volledige ruil, inclusief de opening, geeft 3–1.
* In 3.0 opent Kieran Sinclair op hetzelfde tijdstip binnen beide varianten. Hij legt de bal bij (58, 43) of bij (231, 213). In het tweede geval maakt Facundo Pereyra het volgende schot af. Het wordt 1–6 en 5–4. Na een volledige ruil wordt het 2–7. De betere trainer garandeert dus ook in dit voorbeeld geen groter doelsaldo.

De hoeken volgen de veldassen van de motor. Alle 149 oude en 155 nieuwe acties staan in de bestanden `spoor.jsonl.gz`. De vier uitslagen per versie zijn opnieuw vergeleken met de rondeworker.

### Telt de trainer dubbel?

Bij dezelfde openingsposities en een andere trainer veranderde in 2.41 de nauwkeurigheid waarmee de AI het veld inlas in 383 van 384 partijen. De inschatting combineerde 45% trainerskennis met 55% spelersinformatie en werkte door in de waarneming én de zoekruimte. Dat verklaart een mogelijkheid tot stapeling. Het geeft geen afzonderlijk percentage van de score.

In de huidige `src/core/ai.js` gebruikt `clubReading` de precisie en het inzicht van de vijf voor de plaatsbepaling. Tactisch vergelijken gebruikt 32% trainerskennis en 68% veldinzicht van de spelers. De andere trainer veranderde de resolutie van het beeld **nul** keer, het aantal begrote zoekpogingen 335 keer en de eerste uitgevoerde zet 240 keer. Bij minstens tien punten verschil veranderden 105 van 150 eerste zetten, 46 keer koos de trainer een andere speler. In 2.41 waren dat 121 van 141 en 63 andere spelers. De eerste voorbereidingstijd veranderde in geen van beide reeksen.

Voor elk paar heb ik ook beide gekozen acties met dezelfde speler, klok en richting aan beide trainers gegeven. Alle 1.536 vergelijkingen van het bord direct na lancering kwamen overeen. In 3.0 is daarnaast de omzetting van bedoelde naar uitgevoerde actie vergeleken. Ook die bleef gelijk. Dit sluit een rechtstreekse extra lancering door de trainer uit voor deze acties. De normale gevolgen van een andere keuze of wissel blijven bestaan.

In de afzonderlijke [kruisproef bij Roda](../trainerkruis.md) wijzigde slechts één trainer of alleen het vijftal. Bij dezelfde trainer en andere spelers veranderden onder meer de haalbare hoeken en het bereik. De [proef met 192 wedstrijden](../trainerzetten.md) veranderde vier vakvaardigheden tegelijk en gaf weer een andere uitkomst. Dat zijn verschillende vragen.

## Aftrap als afzonderlijke controle

Alle 384 oude basisuitslagen kwamen overeen met de opnieuw vastgelegde ronde. De korte en uitgebreide wedstrijdregistratie gaven bij twintig partijen per jaar per versie dezelfde aftrap, opstelling en score. Bij uitsluitend omdraaien van de aftrap veranderde in 2.41 bij 326 partijen minstens één formatienaam, bij 370 het geregistreerde raster en bij 372 de exacte schijfposities. De bal bleef steeds gelijk. De aanduiding ‘andere tactiek’ in het oorspronkelijke verslag is dus te onderscheiden van een andere plek van een schijf.

De oude uitslagcategorie veranderde 192 keer. Thuis won 167 keer bij eigen aftrap en 185 keer bij aftrap van de tegenpartij. Het verschil in thuissaldo is −0,22 ±0,39. In 3.0 veranderde de uitslagcategorie 225 keer en is het verschil −0,16 ±0,41. Beide reeksen laten veel invloed per partij zien. Een algemeen aftrapvoordeel blijkt hieruit onvoldoende.

## Narekenen

* `python3 tools/trainercontrole49.py` vergelijkt de opgeslagen jaargangen, basisuitslagen, openingscontroles en vier trajecten. `python3 tools/trainersaldo49.py docs/meting-3.0/veld/trainerproef/241/jaar?.jsonl` herberekent de [oude cijfers](241/saldo.json). Vervang 241 door 300 voor de [nieuwe cijfers](300/saldo.json).
* De oorspronkelijke motor is uit de Pages-ZIP van 2.41 gehaald. [De registratiewijziging](bewaar241.patch) zit uitsluitend in het meetprogramma. Met Node 24.22.3 liep `node tools/simulate.mjs --seed 23901 --half 20 --seasons 30 --workers 4 --audit --steps 28`. Op dag 14 in jaar twee en drie is ook het controlepunt bewaard. `trainerbron49.mjs` vergelijkt de volledige voorbereide opdracht van ieder team met de vastgelegde ronde.
* Gebruik bij de herhaling de bijbehorende bundel en `tests/bundle.mjs`. De meegeleverde meetset bevat de zes startbestanden en de twee paren workers. De vijf varianten worden alleen in de meetomgeving uitgevoerd. Per jaar zijn dit `trainerwissel49.mjs`, `traineropening49.mjs` en `trainereerste49.mjs`. Voor het eerste duel gebruikt `trainertraject49.mjs` dezelfde beginstand en de opgeslagen jaarrij.

### Controle na de wijziging aan scouting

Na de correctie van de reservering voor een scoutingsreis heb ik de drie controlestanden opnieuw ingelezen en alle 384 voorbereidingen vergeleken. De rondeworker is bytegelijk gebleven. De nieuwe wereldworker heeft een andere bestandshash. In 383 gevallen zijn alle gegevens van de wedstrijd gelijk. Bij één club in wedstrijd f285 van seizoen drie [veranderden de reis en de kas](300/verschil.txt). Er bleef € 520 meer beschikbaar. Alle 128 eerste zetten van dat seizoen bleven identiek. Bij het [opnieuw spelen van f285](300/hercontrole.jsonl) kwamen alle vijf uitslagen terug. De gewone partij en de dubbele trainerswissel eindigden allebei in 3–4. Deze controle zegt niets over de gevolgen van jarenlang andere scoutingbesluiten.
