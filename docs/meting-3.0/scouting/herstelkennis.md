# Wat de staf over een lopende blessure kan weten

## Bevinding bij H-A07

Bij **Scouting → Zoeken → Bod → Scoutadvies → Blessures** stond in de geteste versie 275 op de eerste dag al ‘Knieblessure 20 dagen’. De medische staf zei dat de terugkeer over twee tot vier weken te verwachten was. Het spel gebruikte bij de planning de precieze datum en bij de inschatting voor volgend jaar al het gegeven dat de speler minstens twintig dagen zou missen.

De [motorproef](../../../tests/herstelkennis49.test.mjs) begint bij PSV met startgetal 23901. Tyrese Janga van Feyenoord krijgt op dag 3 van seizoen 1 in twee kopieën dezelfde diagnose. Alleen de fysieke duur verschilt. De staf van PSV en die van Feyenoord ramen beide keren twee tot vier weken. Een van de competitieduels van Feyenoord staat voor de proef op dag 22. Dat is precies de dag waarop één versie van de speler alweer mag spelen.

| Op dag 3 in versie 275 | 19 dagen uitval | 20 dagen uitval |
|---|---:|---:|
| Ondergrens van de schatting voor schotkracht bij PSV | 64 | 62 |
| Inschatting van het risico dat vervanging nodig is bij Feyenoord | 0,500 | 0,526 |
| Geraamde bezetting bij Feyenoord | 6,529 | 6,503 |
| Geraamde beschikbare competitieduels | 14 | 13 |
| Geraamde minuten | 939 | 872 |

De bezetting is een gewogen verwachting. Deze proef meet de afweging van de AI en schrijft geen transfer voor. In een aanvullende situatie met gelijk ritme en gelijk vertrouwen verscheen bij **Karakter** zelfs ‘Stabiel’ of ‘Kwetsbaar’ afhankelijk van de verborgen duur.

## Herstel en grensgevallen

- De eigen staf en de belangstellende club gebruiken elk hun eigen medische raming. Bij dezelfde staf blijft de eerste bandbreedte het vertrekpunt. Verstreken dagen tellen mee. Zolang de speler nog geblesseerd is, kan hij op zijn vroegst morgen terugkeren. Een nieuwe staf of andere medische mogelijkheden kunnen tot een ander oordeel leiden.
- Het spel registreert de fysieke blessure bij het ontstaan. De afweging over opvolging en de groeiverwachting rekenen pas na twintig waargenomen dagen met langdurige uitval. Het oude dossier blijft behouden. De terugkeer zelf volgt de werkelijke vrijgave.
- Heeft een oude carrière alleen een vrijgavedatum, dan bewaart het spel bij de eerste opening de resterende duur als basis voor de staframing. Het vult geen historische diagnose of begindatum in. Ook na export en opnieuw openen gebruikt de staf ditzelfde vertrekpunt.
- Van dag 3 tot en met 21 zijn de medische ramingen en de uitkomsten van de personeelsplanning in de gepaarde proef gelijk. De proef controleert iedere kalenderdag afzonderlijk met verder gelijke omstandigheden. Op dag 22 mag de eerste speler terugkeren. De tweede mag pas op dag 23 spelen. Bij een afzonderlijke uitval van 27 dagen telt langdurige uitval aantoonbaar vanaf de twintigste verstreken dag. Een tweede vergelijking met 224 en 225 dagen doorloopt de zomerbehandeling.

## Herhalen

Na het bouwen van de site en de ZIP vanuit dezelfde bron zijn de opdrachten in de projectmap

```sh
node --test tests/herstelkennis49.test.mjs
python3 tests/herstelkennis49.py
```

De [offline schermproef](../../../tests/herstelkennis49.py) importeert een proefcarrière in Chromium, opent het advies op 320 beeldpunten breed en controleert de blessureregels bij gewone en dubbele lettergrootte. De lopende knieblessure toont alleen de staframing. Bij de eerdere voetblessure blijft ‘2 dagen’ staan. Na export en een afzonderlijke heropening op de echte vrijgavedag staat ook ‘20 dagen’ bij de knie. Een tweede speler heeft uitsluitend een oude vrijgavedatum. Ook bij hem is alleen de raming zichtbaar.

Alle negen motorproeven vielen door op de oorspronkelijke bundels van 275 en slaagden na de wijziging. De oorspronkelijke Pages-ZIP had SHA-256 `4a1be1511dbb728510d25a61bda20285456ddbe29360533eddc8e8338b98a306`. De schermproef reproduceerde de voortijdige vermelding op die ZIP en slaagde op de herbouwde ZIP. De controles leggen de medische route bij scouting, opvolging en selectieplanning vast. Andere onderwerpen van H-A07, zoals privébiedingen en verlopen waarnemingen, vereisen eigen bewijs.
