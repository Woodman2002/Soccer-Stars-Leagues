# Drie richtingen bij een bereikbare bal

**Advies om deze proefwijziging niet over te nemen.** De computer onderzocht meer richtingen en liet de bal minder vaak liggen. Bij dezelfde uitgangsposities vond hij geen extra grote kansen. In volledige partijen steeg het aantal doelpuntloze wedstrijden bij twee van de drie zwakste koppels.

## Wat verandert er?

Bij een vrije bal kiest de computer onder meer richtingen waarlangs een schijf de bal schuin kan raken. Hoeveel extra richtingen hij onderzoekt, hangt onder andere af van het tactisch inzicht, de beschikbare voorbereiding en de ruimte voor het doel. Bij de kleinste zoekruimte kan dat aantal nul zijn. Gewone pogingen rechtstreeks op doel, via de band en ter verdediging blijven ook dan beschikbaar.

In een tijdelijke kopie van de rondeworker onderzochten we **minimaal drie richtingen bij de eerste geschikte schijf**, voor zover de richtstap dat toelaat. Het spel rangschikt de kandidaten op afstand en mogelijke hindernissen. Het gebruikt de eigen waarneming van de computer en het vrije bereik van de actieve schijf. Bij de eerste geschikte schijf liggen de drie bemonsterde richtingen verspreid over de mogelijke raakboog, zodat een centrale en twee schuine treffers in beeld komen. De bestaande methode verdeelt de richtingen opnieuw over die boog. Bij een stijging van twee naar drie kunnen dus twee andere hoeken worden gekozen.

Het gaat alleen om de zoekactie voor de eigen zet buiten de aftrap, de beslissende precisieschoten en de noodsituatie vlak voor het eigen doel. De schatting van een antwoord van de tegenpartij verandert niet. Voor iedere club en speler geldt dezelfde regel. Clubnamen, sterkte, gewenste uitslag of achterstand zijn geen voorwaarde in de proefwijziging. De richting moet passen op de bestaande richtstappen van de schutter. De gebruikelijke waardering, fouten bij loslaten, krachtgrens, tijd en fysica blijven gelden. Een mogelijke hoek garandeert geen balcontact.

## Opzet

Elke motor speelde alle 384 partijen met beide veldkanten en aftrappen. We kozen de zestien volgende startwaarden na de eerste acht uit de [analyse van grote kansen](README.md), dus 23909 tot en met 23924. Beide motoren begonnen op exact dezelfde borden en kozen vervolgens zelf iedere zet. Per duel controleert de proef de spelers, het beginbord, de score, het aantal geregistreerde zetten en beide xG-totalen van de basismotor tegen de bestaande meetgegevens.

Twee afzonderlijke processen draaiden elk op één processorkern. De uitvoeringsvolgorde van de twee motoren wisselde per combinatie van start, veldkant en aftrap. De meting omvat de volledige computersimulatie vanaf de voorbereide wedstrijd tot en met het laatste uitrollen. De rekenkosten komen uit de opgetelde gebruikers- en systeemprocessortijd in Node. Beide motoren kregen vooraf een opwarmwedstrijd. Andere tests liepen op dezelfde machine. Kleine tijdverschillen kunnen meetruis zijn en de absolute tijden voorspellen geen wachttijd op een mobiele telefoon.

## Volledige duels

Elke cel met twee aantallen geeft de basis en vervolgens de proef over 64 wedstrijden. In [lijnen.csv](lijnen.csv) staan ook de schoten op doel, de uitslagen, de rekenkosten en de onzekerheid per combinatie. De 64 wedstrijden per clubpaar zijn een deel van de 128 uit het hoofdonderzoek.

| Duel | Pogingen | Grote kansen | Goals | 0–0 | CPU per wedstrijd in ms¹ |
|---|---:|---:|---:|---:|---:|
| Oostende–Boavista | 326 → 382 | 88 → 120 | 73 → 93 | 18 → 13 | 309 → 320 |
| Helmond–Roeselare | 426 → 428 | 132 → 138 | 130 → 122 | 4 → 6 | 338 → 338 |
| MVV–Eindhoven | 494 → 491 | 163 → 169 | 156 → 134 | 3 → 9 | 392 → 391 |
| Roda–TOP | 552 → 562 | 210 → 215 | 190 → 183 | 0 → 0 | 427 → 419 |
| Charleroi–Sint-Truiden | 763 → 762 | 364 → 366 | 353 → 352 | 0 → 0 | 785 → 765 |
| Barcelona–Roeselare | 887 → 917 | 557 → 563 | 494 → 508 | 0 → 0 | 824 → 851 |
| Alle zes | 3.448 → 3.542 | 1.514 → 1.571 | 1.396 → 1.392 | 25 → 28 | 512 → 514 |

¹ Gemiddeld. Over alle zes paren kostte de variant 0,36% meer processortijd. Bij de onderste twee paren samen was dat 1,85%. In 61 van de 64 duels op niveau 68 bleven alle geregistreerde zetten gelijk. Hun tijdsverschil van −2,55% is een aanwijzing voor de ruis in de meting. Barcelona won in beide reeksen alle 64 duels tegen Roeselare. De totaalscore verschoof van 460–34 naar 469–39.

Voor Oostende–Boavista leverde de proef gemiddeld 0,38 xG extra per duel op. Bij Helmond–Roeselare was het verschil minder dan 0,002 xG. De twee laagste koppels samen haalden gemiddeld 0,09 goal meer (verkennend 95%-interval −0,20 tot +0,38). Hun aandeel 0–0 zakte 2,34 procentpunt (−9,38 tot +4,69). Over alle zes paren bleven de pogingen op doel vrijwel gelijk, 2.251 tegen 2.254. De intervallen komen uit 5.000 trekkingen met teruglegging uit de zestien startwaarden. Alle veldkanten, aftrappen en clubs met dezelfde start blijven bijeen.

## Dezelfde positie terug op het bord

In [24 partijen](lijnen-keuzes.jsonl) kozen beide computers opnieuw vanaf hetzelfde bord. Elke volgende beurt kwam uit het gewone spel. Het testprogramma vergeleek de waargenomen posities, de tactische kennis, de tijd om te kijken en het spelplan. Die bleven telkens gelijk. Bij alle aftrappen bleef ook de uitgevoerde zet gelijk. In elk van de zes koppels namen we de eerste vier startwaarden uit de vervolgproef en per start een andere combinatie van veldkant en aftrap.

Buiten de aftrap kregen de 921 beurten in totaal 49.318 onderzochte zetten in de basis en 50.981 in de proef. In 127 gevallen veranderde de voorgenomen zet. In vijf gevallen resulteerde het anders verdelen van de hoeken in minder berekeningen. Er waren 184 tegen 171 zetten zonder balcontact, 79,614 tegen 79,389 xG en beide keren 82 goals voor de spelende partij. Dezelfde 90 zetten boden een kans van ten minste 0,40 xG. Het verschil in volledige wedstrijden hangt dus ook samen met de andere posities die latere beurten opleveren.

## Wat zou een volgende proef moeten aantonen?

De meerwaarde bij de allerzwakste clubs is onvoldoende consistent voor een algemene aanpassing. Een nuttige vervolgvraag is of de computer een vrije, haalbare schotlijn soms helemaal overslaat wanneer een andere schijf dichter bij de bal ligt. Meet dan op dezelfde borden welke legale lijnen passen binnen het actuele bereik en de eigen waarneming. Houd de reeds onderzochte richtingen intact en meet ook hoeveel tegendreiging een andere keuze oplevert. Toets een eventueel verschil vervolgens op nieuwe volledige duels met dezelfde rekenkosten. Deze proef geeft geen reden om de spelregels, schotkracht of uitslagen bij te sturen.

## Herhalen

De proef gebruikt de rondeworker uit het [hoofdonderzoek](README.md). De wereldworker voor deze reeks heeft SHA-256 `353eeca001c72c5c6d3a768554274d06c539bf3acc406c8f0970149504d347bd`. De twee tekstfragmenten in de kopregel van de meetbestanden tonen de volledige tijdelijke wijziging in de rondeworker. De permanente spelcode blijft ongewijzigd.

```bash
set -euo pipefail
d=docs/meting-3.0/veld/video
uit=$(mktemp -d)
for begin in 23909 23917
do
  node tools/videolijnen49.mjs "$begin" 8 > "$uit/lijnen-$begin.jsonl"
  python3 -B - "$d/lijnen-$begin.jsonl" "$uit/lijnen-$begin.jsonl" <<'PY'
import json, sys
def read(path):
    with open(path, encoding="utf-8") as file:
        head, *games = map(json.loads, file)
    for game in games:
        for key in ("base", "changed"):
            assert game[key].pop("us") > 0
    return head, games
assert read(sys.argv[1]) == read(sys.argv[2])
PY
done
node tools/videolijnen49.mjs 23909 4 keuzes | cmp - "$d/lijnen-keuzes.jsonl"
python3 -B tools/videolijnen49.py | cmp - "$d/lijnen.csv"
```
