# Soccer Stars Leagues 2.39 · Fijn richten en counters voorkomen

## Wat merk je in een wedstrijd?

Met een fitte speler met precisie 95 verschilt de ene toegestane richting ongeveer 0,31° van de volgende. Op de schaal van de opname van Bayern tegen Helmond betekent dat bij een trekbeweging van 120 veldeenheden minder dan één videopixel per stap. Een kleine vingerbeweging kan zo een goede hoek overslaan.

**Probeer het op het oefenveld.** Trek de pijl tevoorschijn en houd je eerste vinger op zijn plek. Leg je tweede vinger op het geselecteerde schijfje. Schuif dwars op de pijl naar de kant waar de punt heen moet. De kracht blijft gelijk. Til je tweede vinger op om de richting vast te houden. Laat met de eerste vinger los om te schieten. Terugschuiven naar het vertrekpunt annuleert nog steeds je schot.

Bij dezelfde speler ligt er met dit gebaar ongeveer 7,2 videopixels tussen twee richtstappen. Op een ander scherm kan dat afwijken. De pijl toont de richting die de schijf kan nemen. Je bepaalt zelf het raakpunt, de hoek en de snelheid. Het gebaar gebruikt geen informatie over de bal, het doel of de tegenstander.

## Waar zat de tactische fout?

Een pass kan perfect lijken als de computer alleen kijkt waar de bal na een precies contact eindigt. Maar als de schutter onderweg eerst een andere schijf raakt, kan de bal bij de tegenstander blijven liggen. Een controle die alleen de bal iets verschuift, mist soms dat verschil.

Bij voldoende spelinzicht en bedenktijd controleert de computer bij de aftrap en de opbouw daarom ook twee iets andere aanlopen. Hij vergelijkt vier mogelijke afwijkingen met de uitgangspositie. Als een tegenstander in zo'n situatie nog kan reageren en een directe schietlijn heeft, weegt dat risico mee. De hoofdzet blijft het zwaarst wegen. De computer kan nog steeds bewust voor een lastigere pass kiezen.

In twee vastgelegde openingen tegen Barcelona had Bayern na de oorspronkelijke aftrap een tegengoal op de volgende beurt. Bij dezelfde uitgangspositie ziet de computer nu vooraf dat een van de vier varianten de tegenstander een vrije kans geeft. Beide nieuwe openingen bleven in deze test zonder tegengoal op de volgende beurt. In andere situaties blijft een counter mogelijk.

Vlak voor rust kan de hoofdzet alle tijd opmaken. Een kortere kaats kan de tegenstander nog wel een beurt geven. In de regressieproef met 275 klokstappen te gaan duurt de hoofdzet 373 stappen. Eén afwijking laat nog een tegenkans toe. Is zelfs voor de reactie geen tijd meer, dan rekent de computer ook geen gevaar meer voor die beurt.

**Wat blijft dynamisch?** In een carrière en bij *Clubtrainer* telt de combinatie van de huidige trainer en de inzetbare spelers. De verhouding van 45% voor de trainer en 55% voor de spelers uit 2.38 blijft staan. Wissels en fitheid werken tijdens de wedstrijd door. In de test met omgewisselde trainers en selecties gaat de uitgebreidere berekening mee van Bayern naar Helmond en verliest Bayern deze. De clubs houden hun eigen identiteit. Met weinig tijd kan dezelfde ploeg minder onderzoeken.

Er zijn geen nieuwe regels voor specifieke clubs, voor de menselijke speler of voor een gewenste marge. Een voorsprong, de resterende tijd en de opdracht in een tweeluik kunnen zoals voorheen aanleiding zijn voor andere tactische keuzes. De spelmotor voert elk gekozen schot op dezelfde manier uit. De berekeningen veranderen niets aan de kracht, massa, mogelijke richtingen of botsingen.

## Waarom geen grotere ingreep?

Een proef met een extra controle op tegenschoten via de band, ook na een gemist doelschot, voorkwam in 1.303 onderzochte situaties maar één tegengoal op de volgende beurt. De ploeg maakte zelf vijf goals minder. Deze variant is afgevallen. Ook bij de latere proef met een betere inschatting van de aanloop had een aparte extra controle op bandspel geen overtuigend voordeel. De bestaande mogelijkheden om via de band te schieten en om zulke antwoorden door te rekenen blijven beschikbaar.

Voor de correctie vlak voor rust is de eenvoudigere aanpak ook op alle 3.841 beurten van 96 andere partijen onderzocht. In 301 situaties koos de computer een andere zet. Op de eerstvolgende beurt van de tegenstander vielen 590 goals tegen, tegenover 617 in 2.38. De computer scoorde zelf 613 keer, tegenover 617. De tegenstander bleef voor deze vergelijking steeds die uit 2.38. Elke variant begon vanuit dezelfde veldpositie. Deze proef meet één zet en het eerstvolgende antwoord. De aantallen vormen geen voorspelling van de stand na een volledige wedstrijd.

Na de klokcorrectie volgde een nieuwe controle met 64 andere partijen. De vier combinaties waren Bayern–Barcelona, Roda–Helmond, Bayern–Helmond en PSV–ADO. Beide ploegen namen even vaak de eerste aftrap. De computer koos in 208 van 2.528 situaties een andere zet. De tegenstander scoorde op de volgende beurt 407 keer tegen 413 keer in 2.38. De ploeg aan zet scoorde 415 keer tegen 413 keer in 2.38. Van de 648 beurten met een voorspeld doelpunt bleef de keuze 646 keer gelijk. Het gemeten voordeel is klein en verschilt per reeks.

## Hebben de speler en de computer dezelfde mogelijkheden?

De invoer levert een schijfnummer, een richting en een kracht. De gewone wedstrijd en de simulatie verwerken die via dezelfde schotfunctie. Die controleert onder meer de beurt, de tijd, de inzetbaarheid van de schijf en de kracht tussen 3,5% en 100%. Dezelfde functie zet de gekozen richting op de toegestane richtstap van die speler bij de huidige fitheid. Ook voor wisselen en een beurt overslaan gebruiken beide kanten dezelfde spelregels.

- In vier korte wedstrijden zijn alle **40 computerschoten** met de aanraakbediening gereconstrueerd. De controlegetallen van de volledige baan en van het laatste moment van de beweging kwamen bij elk schot exact overeen. Na een doelpunt kan de computer voor de nieuwe aftrap een andere formatie kiezen. Als speler bepaal je zelf je opstelling.
- Andersom zijn voor beide speelrichtingen handmatige schoten met fijnregeling vergeleken met dezelfde opdrachten aan de wedstrijdworker. Dat gebeurde bij 3,5%, 12%, 53,7% en 100% kracht. Beide kanten kwamen op dezelfde score, veldposities en fitheid uit.
- Op dezelfde vrije schietlijn met dezelfde schijf en volle kracht ging de rechte bal erin. Ongeveer 3,2° verder naar beide kanten gingen de schoten mis. Dit gold voor beide speelrichtingen. Er is geen automatische correctie naar het doel.
- Bij 16 strafschoppen zijn de computerkeuzes voor de keeper overgenomen op de stappen van de menselijke schuifregelaars. De computertrap is met de aanraakbediening herhaald. De resultaten kwamen overeen.
- Dit zijn controles met precieze coördinaten. De nauwkeurigheid waarmee iemand een hoek en kracht op een fysiek scherm kan kiezen, hangt ook af van de schermgrootte en de handbeweging. De computer kan veel meer mogelijke botsingen doorrekenen dan een mens. De pijl verraadt de baan na een botsing niet.

## Wedstrijden met de clubtrainers

In de carrièreproef speelt elke club met de eigen trainer en selectie. Elk duel begon in een verse carrière met twee helften van twee minuten, afwisselend thuis en uit. Een ruime zege is minstens drie goals verschil. De volledige en snelle afhandeling van elk duel zijn vergeleken op de acties, wissels, eindposities, doelpunten en uitslag.

| Eerste ploeg tegen Helmond | Startwaarden | Winst | Gelijk | Verlies | Ruime zeges | Goals |
|---|---|---:|---:|---:|---:|---:|
| Bayern München | 23901–23964 | 60 | 2 | 2 | 48 | 425–80 |
| Bayern München | 23965–24028 | 62 | 1 | 1 | 54 | 415–67 |
| Roda JC | 23901–23964 | 40 | 11 | 13 | 10 | 128–74 |

Bayern won 122 van de 128 duels, waarvan 102 ruim. In de eerste 64 wedstrijden won Bayern in 2.38 nog 62 keer en Roda 41 keer. Er zijn dus ook partijen waarin de nieuwe keuze slechter uitpakt. De proef zegt vooral dat het niveauverschil groot is. De aantallen geven geen zekerheid over de volgende wedstrijd. Het spel kent deze tabellen niet.

## Wat doet fijn richten in een gespeeld duel?

Een afzonderlijke testspeler uit 2.38 beoordeelde vóór zijn keuze welke sleepbewegingen hij kon maken. Hij gebruikte de echte bediening van 2.39 en speelde thuis tegen de clubtrainer van Helmond. De twee reeksen hadden dezelfde startwaarden 23801–23864. De schatting van posities en de stappen per bewegingsas waren vier pixels op de schaal van de opname. Dit is een aanname voor de proef.

| Testspeler | Invoer | Winst | Gelijk | Verlies | Ruime zeges | Goals |
|---|---|---:|---:|---:|---:|---:|
| Bayern | Gewoon slepen | 45 | 5 | 14 | 30 | 254–113 |
| Bayern | Ook fijn richten | 56 | 4 | 4 | 34 | 277–90 |
| Roda | Gewoon slepen | 37 | 11 | 16 | 8 | 117–74 |
| Roda | Ook fijn richten | 36 | 12 | 16 | 9 | 115–69 |

Bij Bayern corrigeerde de testspeler 922 van 1.271 acties. Bij Roda waren dat 179 van 1.379. Een speler die al op de bedoelde richtstap uitkomt heeft geen extra correctie nodig. De testspeler kent de schaal van de pijl, onderzoekt soms meer dan honderd zetten en rekent geen extra tijd voor de tweede aanraking. Dit is geen meting van de winstkans van een mens.

Een eerdere proef tegen Barcelona liet zien waar de grens ligt. Met Bayern won dezelfde testspeler in de versie vóór de laatste klokcorrectie 10 van 64 wedstrijden met gewone invoer en 9 met fijnregeling. Ook met meer bereikbare hoeken kan een sterke tegenstander de betere keuzes maken. Hoe zwaar topclubs op een echte telefoon aanvoelen blijft een aandachtspunt.

## Terug naar de opname

De twee benaderde veldposities uit de opname zijn 96 keer per ploeg herhaald met meetvariatie van hoogstens één videopixel per as. Rond 30:51 scoorde Helmond 11 keer en Barcelona 53 keer. Rond 74:34 waren dat 37 en 89 keer. Die aantallen zijn gelijk aan 2.38. Het zijn reconstructies zonder het originele opgeslagen duel.

In de aparte proef met identieke schijven maakte elk van de drie vaste niveaus alle 64 vrije kansen af. Op afstand met een verdediger in de weg scoorden *Lerend*, *Ervaren* en *Expert* respectievelijk 22, 40 en 62 keer. Het verschil gaat dus ook over keuzes bij moeilijke kansen.

## Roda in Divisie 3

Roda begint met de laagste waarde van de acht clubs in Divisie 3. De andere clubs liggen tussen 53 en 58. Tegen Helmond is Roda met 51 tegenover 44 op papier favoriet. Dat zegt weinig over de zeven eigen divisiegenoten.

Als aparte proef zijn in de tussenversie vóór de klokcorrectie zes volledige ranglijsten doorgerekend met startwaarden 23991–23996. Alle clubs begonnen elk duel met hun uitgangssituatie. De testspeler uit 2.37.2 koos de zetten voor Roda. Daarna zijn uitsluitend de veertien duels van Roda per ranglijst met grovere invoer overgespeeld. De andere wedstrijden bleven identiek. Dit is een gevoeligheidsproef met de uitgangsselecties. Transfers en vermoeidheid tussen wedstrijden spelen hierin geen rol.

| Testinvoer | Plaatsen van Roda | Winst | Gelijk | Verlies | Gemiddelde punten uit 14 |
|---|---|---:|---:|---:|---:|
| 1° en twee procentpunten kracht | 5, 4, 7, 2, 7, 4 | 35 | 13 | 36 | 19,7 |
| 3° en vijf procentpunten kracht | 7, 8, 7, 6, 5, 2 | 28 | 10 | 46 | 15,7 |

De grovere invoer kostte gemiddeld vier punten. In twee reeksen eindigde Roda er juist hoger mee. De afronding zit uitsluitend in het meetprogramma. Ze verandert geen schot in het spel en is geen model voor alle verschillen in menselijk spelinzicht.

## Ontwikkeling in een echte carrière

In een doorlopende wereld van 272 clubs zijn alle 2.252 wedstrijden van seizoen één afgehandeld met de definitieve versie en startwaarde 23901. Geen enkele wedstrijd is administratief beslist. De controles van de administratie, clubgegevens en opgeslagen wereld slaagden, ook bij het ingaan van seizoen twee. De geregistreerde transfersommen aan beide kanten sloten op elkaar aan.

Er is op kopieën van de wereld ook gekeken hoe de clubtrainers dezelfde voorbereiding op een oefenduel aan het begin van beide jaren beoordelen. Daarvoor is iedere ploeg eenmaal als aftrapper bekeken met haar dan beschikbare spelers. De onderstaande getallen zijn het interne niveau voor het onderzoeken van zetten. Het is geen nieuwe clubrating en ook geen winstkans.

| Club | Eerste jaar | Tweede jaar | Waarneming |
|---|---:|---:|---|
| Helmond Sport | 43,83 | 45,08 | Dezelfde trainer en dezelfde vijf spelers bij de aftrap |
| Bayern München | 78,81 | 83,71 | Andere trainer, dezelfde vijf spelers |
| Roda JC | 50,01 | 53,03 | Dezelfde trainer en één andere speler |
| FC Barcelona | 87,32 | 82,29 | Andere trainer en één andere speler |

De wereldproef gebruikte twee helften van 30 seconden. In veertien competitieduels kwam Bayern tot 71 beurten, Barcelona tot 73 en Roda tot 71. Bayern en Barcelona werden zevende. Bayern handhaafde zich en Barcelona degradeerde. Roda werd tweede en promoveerde met acht zeges, waarvan zeven met één goal verschil. Bij de voetbalwereld uit de eerdere test voor de klokcorrectie, met startwaarde 23900, werd Roda vierde, Bayern derde en Barcelona vierde. Zowel de startwereld als de versie verschilde.

De opvallende plaats van de topclubs verdient aandacht. In enkele beurten kan een kleine voorsprong al beslissend zijn. Bij de langere carrièreproef van 64 onderlinge duels met twee helften van twee minuten won Bayern 22 keer van Barcelona, waren er 11 remises en won Barcelona 31 keer. Voor een oordeel over de verhoudingen na vele jaren zijn langere doorlopende carrières met verschillende wedstrijdlengtes nodig. De uitslagen hebben niet geleid tot speciale bescherming voor topclubs of een beperking voor Roda.

## Technische controle en herhaling

De installatie- en distributiecontrole omvatte 18 Python-tests. Alle 272 speltests onder Node 24.22.3 slaagden, inclusief vier tests die de mogelijkheden van de computer en de speler naast elkaar zetten. Een volledig duel met de elf oorspronkelijke zetten uit 2.38 leverde opnieuw dezelfde bewegingscontroles en dezelfde 1–1 op. Bij een nieuw duel kan de computer andere zetten kiezen.

De browsertests gebruikten de uitgepakte ZIP. De overstap van 2.38 naar 2.39 werkte met twee geopende vensters, offline hervatten, een bewaard wedstrijdverslag en het teruglezen van de oude back-up als aparte carrière. De mobiele tests in Chromium controleerden onder meer draaien van het scherm, afbreken van gebaren, een echte schotactie in de browser en het offline oefenveld. Bij 320 × 568, 568 × 320 en 390 × 844 bleef de getoonde inzet bij de fijne correctie 76%. De richting ging in beide richtingen ongeveer 1,08° en daarna terug naar de oorspronkelijke hoek. Dit is browseremulatie. Een fysieke telefoon is niet getest.

De ZIP heeft 535 bestanden met `index.html` in de hoofdmap. Het grootste bestand is 2.307.493 bytes. Dat past binnen de [grenzen voor slepen naar Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/direct-upload/) van 1.000 bestanden en 25 MiB per bestand. SHA-256 van het archief is `043f84144645f8b54a87fa48b63baa55dc2a44e30f8a4e77ce992d241b2d0acf`.

De volgende opdrachten gebruiken de hoofdmap van de checkout en de originele, uitgepakte versie 2.38 in `oud/site`. Stel de paden in op de eigen testomgeving. De meetprogramma's zitten buiten de spel-ZIP.

```bash
python3 tools/build.py --check-release
bash tools/install.sh --test
python3 tests/upgrade.py oud/Soccer-Stars-Leagues-2.38-Pages.zip
python3 tests/tempo.py
python3 tests/mobile.py --evidence dist/mobiel-239
node tools/career-balance.mjs 64 23901 c68-c33 c23-c33
node tools/career-balance.mjs 64 23965 c68-c33
node tools/career-balance.mjs 64 23901 c68-c102
node tools/counter-audit.mjs oud/site 64 24160
node tools/touch-balance.mjs oud/site 64 23801 4 c68 c33
node tools/touch-balance.mjs oud/site 64 23801 4 c23 c33
node tools/rail-audit.mjs
node tools/shot-audit.mjs
node tools/simulate.mjs --seed 23901 --half 6 --seasons 1 --audit
```
