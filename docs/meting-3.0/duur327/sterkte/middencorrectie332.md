# V-6.04 · Trekken ratings naar het gemiddelde?

**Bevinding.** Bij clubs met een lage beginsterkte stijgt de beste vijf in beide oude reeksen gemiddeld. Ruim 90% van de netto stijging zit in andere namen in die vijf. De onderzochte code en vier proeven op de nieuwere rekenkern geven geen aanwijzing voor een directe correctie van bestaande spelers of ploegen naar een doelrating. Een ingreep is op die grond niet onderbouwd.

## Welke grootheid beweegt?

* **Spelers.** `src/core/players/aanleg.js` berekent de afgeronde gemiddelde waarde van vier vaardigheden. Bij de aanmaak centreert `skills24` de vier afwijkingen op de eigen startwaarde van de speler. Daarna bepalen in `src/world/deals/spelersontwikkeling.js` extra training en jaarontwikkeling de wijzigingen. De groeiruimte per vaardigheid neemt af als de waarde 99 nadert. De grenzen 1 en 99, leeftijd, belasting, aanleg en afronding kunnen op zichzelf asymmetrie veroorzaken. De optimale uitdaging in de leerformule ligt vier punten boven de eigen vaardigheid. De oefenkans neemt aan beide kanten van dat optimum af. Een zwakkere tegenstander trekt de vaardigheid niet omlaag.
* **Omgeving.** Bij gespeelde wedstrijden telt de tegenstand op basis van werkelijk ingezette spelers en minuten. Voor geschatte activiteiten bij buitenlandse werkgevers levert hun marktpeil een schatting van de tegenstand (`src/world/abroad.js`, `outsideDay42`). Een andere omgeving kan zo via ervaring, begeleiding, inzet of kansen wel degelijk gevolgen hebben. Bij jeugd bepaalt ook het genoten onderwijs de instroomsterkte (`src/world/career.js`, `entryLevel42`). De vaste afwijkingen uit `teamFrom` gelden voor losse wedstrijden en eigen competities. Een reguliere carrière begint bij de opbouw van de selectie met de parameter `exhibition=false`.
* **Clubsterkte.** `quality` in `src/core/players/vaardigheden.js` neemt de hoogste vijf afgeronde spelersratings. Bij een tekort telt wat beschikbaar is, bij nul spelers is de waarde onbekend. Op het veld tellen de spelers die werkelijk meedoen. Potentieel, scoutingsramingen, publiekswaarde en reputatie zijn andere grootheden. De schatting van de markt kan doorwerken in onder meer de behoefte aan wisselspelers en de verwachte resultaten (`src/world/recruitment.js` en `src/world/finance.js`).
* **Een echte middeling.** In `src/world/market.js` beweegt `updateLeagues` de divisieraming 6,5% van het verschil richting het gemiddelde gespeelde niveau, op index 4 slechts 2,5%. De richting is van veld naar raming. De oude lokale variabele `anchor` in de jaarafrekening past geen rating aan. De reputatie wordt apart berekend uit de deelreputaties.

De bestaande onderzoeken in `duur327/grenzen` en `duur327/sterkte` behandelen onder meer startwaarden, jeugdgrenzen, vroegere topclubs en de veldbezetting. De bestaande tests `training49.test.mjs`, `development.test.mjs` en `doorbraak.test.mjs` behandelen andere ontwikkelingsfactoren. Hieronder staan uitsluitend de aanvullende controles.

## Vier proeven op de rekenkern

Geteste SHA-256 van `world/game-worker.js` was `f3a7e5e333368b78a9cac3d8650b3a750f99d7530821f949a4d63652361eb004`. Startwaarde 23901, geen wedstrijden doorgespeeld.

1. Voor alle 272 clubs bleef de herberekende sterkte bij dezelfde spelers gelijk, ook bij omgekeerde volgorde en extreme verschillen in clubgegevens. Bij gelijke opleiding en dezelfde individuele trekking bleef ook het instroomniveau van een jeugdspeler gelijk. Minder opleiding verlaagde de instroomwaarde in de afzonderlijke tegenproef.
2. Bij 96 spelers-ID’s, leeftijden 19 en 33 en niveaus 38, 66 en 92 zijn 576 gepaarde gevallen gemaakt. In twee omgevingen kregen alle medespelers en andere clubselecties, de divisieramingen, de clubratings, het prestige, de sportieve reputatie en de prognose van de speler waarde 20 of 95. De persoon, leraar, minuten en reeds gemeten tegenstand bleven per paar gelijk. De uitkomsten van zeven extra precisietrainingen en, afzonderlijk, de volledige jaarberekening met alle tussenstappen waren per paar gelijk. In 294 gevallen verbeterde de precisie. Van 96 jonge spelers op 92 stegen er 50, van 96 oudere spelers op 38 daalden er 32. Bij minder instructie daalde de uitkomst ten opzichte van de controle in 110 gevallen.
3. Bij één vaste identiteit, beide leeftijden en alle startwaarden 1 tot en met 99 zijn 792 vaardigheidsuitkomsten nagerekend met dezelfde toevalsgenerator en de persoonlijke werkhouding. De vereenvoudigde situatie heeft 900 minuten, 172 trainingsdagen zonder letsel, geen eerdere belasting en geen mentor. Groei en slijtage sloten binnen 10⁻¹⁰ aan. Na loting en begrenzing klopten alle eindwaarden exact. Dit toetst ook een eventuele vaste doelwaarde die in beide omgevingen gelijk zou blijven.
4. Met sterk afwijkende gespeelde niveaus 31 of 93 wijzigde de rekenkern de divisieramingen precies volgens de bovenstaande regel. Alle gegevens van alle 272 clubs en hun spelers bleven bij deze bewerking ongewijzigd.

## Metingen over tien jaar

De twee oudere reeksen 121 en 257 hebben dezelfde startwaarde 23901. De meetcode controleert de afzonderlijke workerhashes, het seizoen en dag nul. Per reeks worden elf openingen en tien spelersstanden voor de jaarovergang gekoppeld. De groepen zijn **analysekeuzes**, opnieuw ingedeeld bij aanvang van ieder jaar. Een team met minder dan vijf spelers op een van beide meetmomenten valt buiten de vergelijking. Dat betreft 83 en 93 van telkens 2.720 clubjaren.

| Reeks | Aanvang | Clubjaren | Stijgt | Daalt | Verschil per jaar | Zelfde spelers | Wisseling |
|---|---|---:|---:|---:|---:|---:|---:|
| 121 | <55 | 254 | 189 | 54 | +1,794 | +0,120 | +1,674 |
| 257 | <55 | 272 | 207 | 54 | +1,969 | +0,166 | +1,803 |
| 121 | 55 tot <85 | 2.210 | 1.315 | 721 | +0,190 | +0,106 | +0,085 |
| 257 | 55 tot <85 | 2.192 | 1.314 | 697 | +0,198 | +0,114 | +0,084 |
| 121 | ≥85 | 173 | 61 | 77 | −0,111 | −0,065 | −0,046 |
| 257 | ≥85 | 163 | 69 | 69 | −0,141 | −0,031 | −0,110 |

De laatste twee kolommen splitsen de totale verandering van de beste vijf uit. Verandering bij dezelfde namen aan beide uiteinden telt voor een vijfde mee. Het restant is de som van de ratings van de binnenkomers min die van de uitvallers, eveneens gedeeld door vijf. De aansluiting is exact vóór afronding. Tussenliggende verhuur, verkoop of terugkeer wordt hiermee niet afzonderlijk geduid. Een wisseling betekent evenmin automatisch een aankoop. Onder 55 zaten 52 van de 461 respectievelijk 51 van de 511 spelers die de beste vijf binnenkwamen al in de selectie bij aanvang.

Bij gelijke ratings bepaalt de speler-ID de volgorde. Als bij gelijkstand de eerdere vijf op het eind voorrang krijgen, of de latere vijf aan het begin, blijft de bijdrage van wisselingen onder 55 bij de drie telwijzen tussen 93,15% en 93,46% in 121 en tussen 91,52% en 91,75% in 257. Ook met de groepen vastgezet op de eerste opening stijgen de 37 vergelijkbare clubs onder 55 gemiddeld met 4,29 en 5,11 punten over het hele decennium. De elf vergelijkbare clubs vanaf 85 verliezen gemiddeld 1,51 en 1,11 punten. Geen van deze clubs had op beide eindpunten exact dezelfde vijf.

### Dezelfde personen volgen

Alle 26.034 en 25.648 spelerjaren bij een club op de openingsdag sluiten qua beginrating aan op het vastgelegde begin van de groeicyclus. De vier vaardigheden verklaren telkens de rating voor de jaarovergang. Tot dat moment komen uitsluitend gelijke of hogere ratings voor. Alle 982 en 974 stijgingen gaan samen met geregistreerde extra training. Dat is een waarneming op twee momenten, geen reconstructie per dag.

Bij de volgende opening zijn 24.886 en 24.510 spelerjaren terug te vinden bij een club, op de vrije markt of bij een buitenlandse werkgever. De overige 1.148 en 1.138 krijgen geen fictieve nul. Van de teruggevonden spelers jonger dan 22 met een beginrating vanaf 85 stijgen er 60 van 127 en 58 van 124, zonder dalers. Bij spelers vanaf 31 met een rating onder 55 dalen er 627 van 1.109 en 577 van 1.052. Beweging verder van het midden af komt dus regelmatig voor. Deze telling onder overblijvers kan door uitstroom vertekend zijn.

**Grenzen.** De ontleding is boekhoudkundig. Selectie van uitersten, leeftijdsopbouw, vervanging, echte financiële beperkingen en veranderde leerkansen kunnen de spreiding beïnvloeden. De historische metingen zijn geen twee onafhankelijke seeds of tien jaren op de nieuwere rekenkern. De gerichte proeven dekken de onderzochte routes en inputs. Ze bewijzen niet dat de sterkteverdeling op iedere termijn wenselijk is.

## Herhalen

Voer de opdrachten uit vanuit de projectmap. Ze gebruiken de genoemde bestanden in de meetmap en de ongewijzigde archieven onder `../scratch/controle{121,257}/dist/sim-23901-20/`.

```sh
map=docs/meting-3.0/duur327/sterkte
node --test "tests/middencorrectie332.test.mjs"
python3 -B "tools/middencorrectie332.py" ../scratch | cmp - "$map/middencorrectie332.json"
```

De Python-uitvoer bevat ongeronde sommen per groep. Voor de laatste drie kolommen deelt men `change`, `growth` en `rotation` door `5 × n`. `growth_next` en `growth_prior` zijn de gevoeligheidscontroles bij gelijke ratings. De scripts lezen uitsluitend de opgegeven rekenkern en de historische bestanden.
