# Wat verandert de keuze of de baan van de bal?

De tegenstander mag bij een achterstand meer risico nemen. Na het loslaten moeten een schijf en de bal met dezelfde invoer dezelfde baan afleggen. Daarom zijn de beslissing, de spreiding bij loslaten en de botsingen apart vergeleken.

## Score en eerdere resultaten

`tests/reeksen49.test.mjs` bevat zes gecontroleerde opstellingen. Vrij schot, dun contact, via een tweede speler, richting eigen doel, afgeschermd doel en zachte inzet. Per opstelling zijn zestien startwaarden van 23901 tot en met 23916 gebruikt, op beide speelhelften en voor zowel directe invoer als de computer met zijn uitvoeringsvariatie.

Voor elk van die 384 uitgangspunten is een kopie met drie doelpunten achterstand en een kopie met vier voorsprong gespeeld. Tegelijk wisselden clubnaam, reputatie, papieren clubsterkte, aanhang, ongeslagen reeks, gelegenheid, tegenstandergegevens en de tien voorafgaande acties. De vijf spelers zelf bleven gelijk. Alle **768 vergelijkingen** gaven dezelfde lancering, alle beginsnelheden, bal- en schijfeindposities vóór de aftrap, treffers, wedstrijdstatistieken en kansinschattingen. De tegenproef bevat zowel treffers als missers. De vrije lijn en de duw via een tweede speler leverden elk 64 treffers op. De zachte zet leverde er 6 op. Geen van de 64 geblokkeerde pogingen werd een doelpunt voor de schutter. Dit zijn gekozen oefeningen en geen voorspelde wedstrijdpercentages.

De computer vond op het vrije bord een rechte zet met ongeveer 40% inzet. In een aparte proef is juist die losgelaten zet tachtig keer herhaald. De teller en de score liepen op, voor elke herhaling zijn dezelfde schijfposities en fitheid teruggezet. De tachtig schoten gaven tachtig doelpunten en identieke beginsnelheden. Een echte wedstrijd heeft na een doelpunt een andere aftrap. De proef is bedoeld om een afgedwongen misser bij gelijke invoer te kunnen ontdekken.

## Ervaring, inzicht en beslisruimte

Op de positie met dun contact zijn vier kopieën gemaakt. De zoekruimte is het aantal te onderzoeken mogelijkheden in het eerste zoekbudget. De overige waarden in deze tabel zijn interne metingen om de verschillen te verklaren. Ze worden geen aanvullende spelerseigenschappen.

| Enige wijziging tegenover de eerste rij | Waarneming | Tactische beoordeling | Zoekruimte | Beschikbare tijd in stappen van 1/120 seconde |
| --- | ---: | ---: | ---: | ---: |
| Onervaren veldspelers, risicovoorkeur 50, beslisvaardigheid 45 | 72,88 | 66,75 | 40 | 1.139 |
| Alle vijf hebben 8.000 geregistreerde minuten | 72,88 | 69,07 | 42 | 1.139 |
| Risicovoorkeur 90 | 72,88 | 66,75 | 40 | 1.139 |
| Beslisvaardigheid 90 | 72,88 | 72,79 | 45 | 1.139 |

De risicovoorkeur verschoof de berekende druk van −0,144 naar −0,052. De schiethoek, normale tijd en losgelaten inzet bleven in deze vier gevallen gelijk. Bij een aparte vergelijking met laag en hoog spelinzicht van de spelers steeg de waarneming van 61,52 naar 79,12 en de beurtlimiet van 967 naar 1.232 stappen. Bij dezelfde invoer en voldoende tijd bleven de fysieke precisie, maximale snelheid, vaste richtstap, spreiding en werkelijk uitgevoerde richting en kracht gelijk. Meer tijd kan wel helpen als de ploeg die tijd gebruikt. De speler krijgt geen extra correctie bij het loslaten. Eenzelfde constante teruggetelde tijd geeft in de uitvoeringsproeven een ander resultaat zodra de speler werkelijk vermoeider is.

## Tijd en verborgen informatie

De regressiereeks is te herhalen met `node --test --test-concurrency=1 tests/{ai-play,club-reading,uitvoering,schotkeuze,equal-play,tempo,tactics}.test.mjs`. Daarin slaagden 56 proeven. De controles omvatten onder meer een geheim rustplan, reeds vastgelegde bekerduiken, latere loting, een afgeschermde uitslag van dezelfde speelronde en gelijke lancering bij dezelfde handmatige invoer. Dezelfde opdracht ‘houd de stand vast’ en ‘winst nodig’ liet een trainer op een eindbord respectievelijk 1.162 en 99 van maximaal 1.162 tijdstappen gebruiken. De geplande tijd en de werkelijke tijd zijn afzonderlijk gevolgd in de browser. Zie [scorebord en camera](scorebord-3.0.md). De aanvullende tests `reeksen49` en `niveau49` slaagden alle tien.

Het publiek verandert het kaartinkomen en de sfeer. De vier gemeten schermcoördinaten en alle veldpixels bleven gelijk toen alleen de tribunevulling wisselde. De overgebleven beeldverschillen lagen langs de zijlijnen. In de code voor waarneming, uitvoering en beweging is geen reisafstand, publieksbonus, compensatie voor een grote achterstand of voorspelde slotuitslag ingevoerd. Zie ook [de afzonderlijke publieksproef](publiek-3.0.md) en [de technische metingen per niveau](meting-3.0/veld/README.md).

## De tegenzet vanaf de eigen achterwand

Er waren twee oorzaken voor een vermijdbare tegenkans. De zoekopdracht voor een tegenstander noemde de kaats via het zijnet, maar leverde die mogelijkheid uitsluitend aan de trainer die zelf aan zet was. Verder hield de trainer vast aan de eerste selectie van aantrekkelijke zetten, ook als hij na elk ervan een direct tegendoelpunt verwachtte. De vorming van een kaats via twee wanden geldt nu ook voor het antwoord. Als elke overgebleven optie een doelpunt tegen lijkt op te leveren, kan de trainer nog eens kijken naar de posities uit zijn eerdere berekening. Een legale zet die lang genoeg doorrolt kan de volgende beurt wegnemen. Een dekkingsactie moet de herkende dreiging doorstaan en wordt daarna nog aan een nieuwe vrije tegenzet getoetst.

De trainer kent geen echte toekomstige zet. De proef gebruikt zijn eigen waarneming, vaardigheden, resterende tijd, de kracht van de betreffende spelers en de normale botsingsberekening. Ook overgeslagen verdedigers, verkeerd gelezen hoeken en een nieuwe aanval van de tegenpartij blijven mogelijk. Per aanvullende tak is ruimte gereserveerd voor de gebruikelijke eerste lijst antwoorden. De resterende zoekruimte begrenst de aanvullende herhalingen. De normale risicoproeven bij die tak kosten ook rekentijd.

### Zelf proberen

Breng in een oefenpartij de bal rechts van de linker doelmond, iets beneden het midden. Gebruik een eigen schijf links op het veld, schuin boven de bal. Mik eerst achter de bal langs richting het eigen net. Een kaats tegen achterwand en zijnet kan de bal naar de overkant sturen. Verschuif de schijf iets of zet aan de overkant een verdediger in de lijn. Hetzelfde schot kan dan al stuklopen. Kijk daarna wat een verdediger kan doen als hij de bal zelf niet meer haalt.

Voor een exacte herhaling gebruikt `tools/tegenzet49.mjs` twee bestaande ploegen met startgetal 123. De bal ligt op (45, 285) en de betreffende schijf op (84, 222). Vanaf dezelfde horizontale positie zijn vijftien hoogten bekeken, telkens bij voldoende aan een gelijkspel of bij verplichte winst. De opgegeven richtingen en inzet zijn als handmatige invoer verwerkt. Hier is geen extra uitvoeringsafwijking getrokken. De tegenstander koos pas na uitrollen op het resulterende bord. Bij elk besluit leverde de gewone motor dezelfde opdracht als de afzonderlijke wedstrijdworker.

| Geval | Voor | Na |
| --- | ---: | ---: |
| Dezelfde vaste richting en volle inzet, gelijkspel volstaat | 5 van 15 raak | 5 van 15 raak |
| Opnieuw richten, gelijkspel volstaat | 15 van 15 raak | 15 van 15 raak |
| Opnieuw richten, winnen nodig | 14 van 15 raak | 14 van 15 raak |
| Direct antwoord raak na een verdedigende keuze bij voldoende aan gelijkspel | 9 van 15 | 8 van 15 |
| Direct antwoord raak bij benodigde winst | 13 van 15 | 13 van 15 |

Op hoogte 221 bij voldoende aan gelijkspel ziet de trainer bij negen aanvankelijk gekozen acties een scorend antwoord. Een terugzakkende negende schijf met circa 46% inzet weet de lijn bij (666, 291) te sluiten. Dezelfde tegenschutter scoort na de aanvallender keuze met de zesde schijf als winst nodig is. Bij hoogte 222 wordt zelfs bij verdedigen nog gescoord. Er is geen ingestelde afwisseling of beloning voor een gelijkspel. De verandering helpt in deze kleine doelgerichte proef bij één van de dertig verdedigende keuzes. Dit is geen representatieve steekproef van alle wedstrijden.

Bij 250 stappen tot het fluitsignaal vond de trainer ook een zet met een geschatte duur van 247. Voor het eerstvolgende antwoord waren 43 reactiestappen nodig. Bij de uitvoering kwam er geen antwoord meer en bleef het gelijk. In `tests/achterwand49.test.mjs` faalden op de ongewijzigde kopie twee van de drie controles. Alle drie slagen nu, inclusief de tegenvoorbeelden.

### Tijd en herhaling

Vergelijk de [oorspronkelijke zetten](meting-3.0/tegenzet/voor.jsonl) met de [herhaling](meting-3.0/tegenzet/na.jsonl). Lees `goal` en `after` als zijde 0 of 1, met −1 voor geen doelpunt. De [tijdmeting](meting-3.0/tegenzet/rekentijd.json) wisselde de volgorde van beide versies af, met een opwarmronde en drie gemeten herhalingen van elk van de vijftien verdedigingsborden waarop gelijkspel volstaat. De mediane processortijd was 23,73 en 24,07 ms. Bij de zes borden waar de nieuwe controle werkelijk werd uitgevoerd was de mediaan 24,71 en 26,62 ms. De mediane verstreken tijd ging van 59,66 naar 66,74 ms. Er zijn grote uitschieters door de gelijktijdige belasting. Er is geen extra speeltijd toegekend.

Gebruik `node tools/tegenzet49.mjs` en `node tools/tegenzet49.mjs --tijd PAD_NAAR_EERDERE_SITE`. De vorige rondeworker begint met `61dcb330`, de nieuwe met `9f1c13a1`. De [eerdere metingen](meting-3.0/voor-tegenzet/) zijn bewaard. De [herhaling met dezelfde trainers](veld-3.0.md#herhaling-na-de-aangepaste-verdediging) gebruikt de nieuwe versie.

Bij 45 tegen 45 lagen er 134 uitvoerbare vrije schotlijnen na een beurt van de tegenpartij, bij 90 tegen 90 waren dat er 255. Van het verschil van 121 ontstonden er 112 pas door het verschil tussen de bedoelde zet en de uitvoering. Een vrije lijn vereist hier dat de speler vanuit die positie ook daadwerkelijk kan scoren op een kopie. Daarmee telt mee dat betere aanvallers moeilijkere lijnen benutten. Bij 90 tegen 90 zouden bovendien 43 van de voorgenomen zetten zelf een doelpunt hebben opgeleverd. Het laten liggen van een blokkade kan dus een afweging zijn. De telling bewijst op zichzelf geen slechtere verdediging. Zie [de twee afwikkelingen](meting-3.0/zicht.md). In de herhaalde reeks van 256 partijen waren alle vastgelegde borden, zetten, scores en overige tellingen identiek na weglating van de rekentijd.

## Waarom soms voluit?

In `src/core/ai.js` test de trainer de volledige inzet bij directe lijnen, banden en snijhoeken. Eerst met volle inzet nagaan of een lijn haalbaar is, levert veel harde opties op. Daarnaast berekent hij een passende snelheid voor de aanloop en de afstand die de bal na het contact moet afleggen. Het bereik na een botsing hangt ook af van de massa’s en de contacthoek. Het afwegen van een scorende optie gebruikt naast het resultaat de gevoeligheid voor een afwijking, eigen doel, resterende tijd, vermoeidheid en bereik. Dezelfde snelle poging kan daarom ook afvallen. Er is geen teller voor het gewenste aantal harde of zachte schoten.

Bij de [354 herhaalde keuzes](meting-3.0/keuzes.jsonl) viel de voorgenomen inzet in 109 gevallen op 100%. Dat cijfer is sterk afhankelijk van het gekozen bord. Op het vrije bord was het 0 van 73, op het afgeschermde 11 van 73, bij dun contact 41 van 73 en op het drukke bord 51 van 73. Van de 62 aftrappen gingen er zes voluit en zes met minder dan halve inzet. De borden zijn bewust gekozen oefeningen. Tegenover de [eerdere versie](meting-3.0/tegenzet/keuzes-voor.jsonl) veranderde de vergelijking van alternatieven in 47 gevallen en de uiteindelijke opdracht bij twee aftrappen. Op leesniveau 51 werd het een dieptepass met circa 47% inzet en op niveau 69 een iets andere hoek met circa 56%. In geen van deze gevallen volgde onmiddellijk een doelpunt.

In `ai-play.test.mjs` vergelijkt een ploeg uit de hoek een zachte zet met een voluit uitgevoerde lijn van dezelfde speler. Het volgende schot moet ook na een uitvoerbare reactie passen binnen de beschikbare tijd. Bij nog één stap tot het fluitsignaal verdwijnt die vervolgwaardering. Een andere proef met Ajax en AZ leverde 24 verschillende zetten van drie verschillende aftrappers uit 36 beginsituaties. `ruimtekiezen49.test.mjs`, `tactics.test.mjs`, `club-reading.test.mjs` en `achterwand49.test.mjs` wisselen onder meer de dekking, veldspelers, taak en bekende tegenstander. De geheime opdracht van de tegenpartij mag niet meetellen.
