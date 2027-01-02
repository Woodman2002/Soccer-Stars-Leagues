# Wat kon de computer doen in de getoonde situaties?

**De bal zat voor PSG niet noodzakelijk vast.** Rond 02:48 in de eerste opname lag hij tussen twee schijven van Roda. Op een benadering van die positie lukte het bij 30 van de 32 selecties om de bal te raken. Bij Roeselare kon één richtstap het verschil maken tussen de bal missen en hem zacht verplaatsen. De automatische melding over de teruggeplaatste schijf hoort bij de vorige zet.

De [opnamen](../../video/README.md) tonen de gevolgen. De oorspronkelijke invoer, zoekactie, gemeten posities, exacte versie en laatst gebruikte spelers ontbreken. Voor deze proef zijn de middelpunten uit de beelden overgenomen, met het speelveld rechtop. De [invoer en berekening](../../../../tools/videoborden49.mjs) bevatten alle elf posities. Elk bord kreeg 32 nieuwe selecties bij de startwaarden 23901–23932. De vijf starters zijn in een vaste volgorde aan de vijf posities toegekend. Er is geen gespeelde voorgeschiedenis, extra vermoeidheid of wissel nagebootst. Ook in het antwoord speelde de clubtrainer. Een andere invoer kan een andere zet opleveren. De proeven zijn illustraties van wat de huidige computer kan in vergelijkbare situaties.

## De open goal en de twee kansen van PSG

[De borden](borden.csv) met Roda JC tegen PSG uit opname 114323 zijn afzonderlijk beoordeeld. De klok is ingesteld bij aanvang van de beurt. Alle getallen in de laatste drie kolommen zijn aantallen op 32.

| Beeld | Geprobeerde zet | Bal geraakt | Pogingen | Goals |
|---|---|---:|---:|---:|
| 01:21 · H1 rond 10′ | PSG ruimt bij 0–1 | 32 | 18 | 3 |
| 01:29 · H1 rond 13′ | Roda profiteert van de ruimte | 32 | 28 | 10 |
| 01:47 · H1 rond 18′ | PSG straft de fout af bij 1–1 | 29 | 29 | 27 |
| 02:48 · H1 rond 41′ | PSG met de bal links van Roda's doel bij 1–2 | 30 | 24 | 11 |

- Bij de eerste actie speelt PSG in de opname de bal weg en schuiven beide verdedigers voor het eigen doel mee naar voren. In de proef hield PSG na de 29 zetten zonder goal 27 keer minstens één schijf in de doelzone. Die zone is de achterste 20% van het veld tussen de denkbeeldig doorgetrokken palen. Een lege zone zegt nog niets over elke mogelijke schietlijn. Vanaf het **daaropvolgende bord uit de opname** vond Roda bij 17 selecties een grote kans, gemiddeld over alle 32 was de gekozen zet 0,32 xG waard. De twee rijen zijn afzonderlijke starts.
- Bij Roda's fout raakt de schijf achter de eigen lijn. Rond 01:46 wordt hij automatisch teruggezet. De bal zelf blijft vlak voor doel liggen. PSG scoort de 1–2. In de proef leverde dit gemiddeld 0,89 xG op en zonder uitvoeringsafwijking 32 treffers. Het is dus aannemelijk dat hier heel veel meer gevaar was dan bij het open doel op afstand.
- In de hoek kiest Adrien Koné in de opname een korte beweging naar links met 10% inzet. Er is geen balcontact te zien. Op het benaderde bord koos de computer geen enkele keer een inzet tot en met 15%. Bij verschuiving van alleen de bal met een halve beeldpixel naar links of rechts waren er respectievelijk 29 en 28 contacten, tien treffers per rij en samen één zo'n lichte inzet. De helft liep bijna af. Een betere speelroute is voorstelbaar. We kunnen niet vaststellen welke alternatieven de oorspronkelijke trainer zag of wat Roda daarop had gedaan.

## Maxime Peeters en de doellijn

In opname 121038 speelt Helmond rond 05:45 een schijf van Roeselare achter diens doellijn. De tekst bij 05:47 komt van de [automatische terugplaatsing](../../../../src/core/physics.js) wanneer het veld stilvalt en het midden van een schijf achter de eigen doellijn ligt. De [melding](../../../../src/ui/live.js) benoemt de partij van de schijf. Roeselare krijgt daarna de beurt.

Rond 05:50 beweegt Peeters bij 100% inzet vrijwel horizontaal naar de linkerband en terug. De bal blijft liggen. Op het benaderde bord koos de computer 12 keer ‘schijf via band’. Bij zeven van die twaalf bleef de bal onaangeraakt. De andere twintig zetten raakten de bal. Geen van de 32 acties leverde een poging op. Bij de bedoelde hoek en kracht, zonder de uitvoeringsfout, waren er al vier missers. Er kan dus zowel bij de inschatting als bij het loslaten iets misgaan.

In een extra proef met kracht 37, precisie 23 en 96% fitheid vóór het schot is het vrije bereik 51%, zoals in beeld. De horizontale stoot via de linkerband mist de bal. Eén beschikbare richtstap van 3,75° meer richting het aanvalsdoel verplaatst hem circa 15 veldeenheden, minder dan een baldiameter. Beide zetten zijn 0 xG waard. Dit toont hoe gevoelig de baan is. De bedoeling van de speler in de opname blijft onbekend.

De [volledige partijen](doelzone.csv) geven ook antwoord op de wens om bij voorsprong schijven terug te halen, genoemd in 123115 rond 03:20. Van 3.177 gewone zetten bij voorsprong in het laatste kwart hielden er 2.178 het veld in spel. Daarbij bewoog de gekozen schijf 55 keer minstens een diameter achteruit en eindigde hij tussen de palen binnen één diameter van de eigen lijn, twaalf keer zonder balcontact in die zet. Automatische terugplaatsingen van de gekozen schijf zijn daarbij uitgesloten. Van 1.908 bezette doelzones bleven er 1.762 bezet. Van 270 lege zones werden er 44 opgevuld. De computer kan dus uit zichzelf terugvallen en ook ruimte weggeven. Botsingen tellen mee voor de eindpositie. De 55 bewegingen zijn geen 55 bewezen bedoelingen om tijd te rekken.

## Wanneer is haast nuttig?

Voor de vergelijking staat PSG op precies hetzelfde hoekbord in minuut 85. De vereisten voor het resultaat zijn hier expliciet ingevoerd. De [toets op echte standen](../../../../tests/stakes-play.test.mjs) controleert apart hoe de carrière de vereisten afleidt, ook bij parallelle wedstrijden, doelpunten voor en een return. Het zoekbudget is de omvang die de planner als uitgangspunt gebruikt. Extra controles en het aantal unieke mogelijkheden kunnen per bord verschillen.

| Wat heeft PSG nodig? | Wachttijd | Afsluiten | Druk zetten | Zoekbudget | Gem. xG |
|---|---:|---:|---:|---:|---:|
| Eén achter | 1,32 s | 0 | 32 | 36,7 | 0,053 |
| Gelijk, geen verdere eis | 3,46 s | 0 | 27 | 59,6 | 0,367 |
| Eén voor | 8,41 s | 32 | 0 | 60,1 | 0,190 |
| Gelijk, een punt volstaat | 8,41 s | 32 | 0 | 70,7 | 0,473 |
| Gelijk, winst nodig | 1,32 s | 0 | 32 | 43,1 | 0,053 |
| Eén voor, twee verschil nodig | 1,32 s | 0 | 32 | 43,1 | 0,054 |

De [klok](../../../../src/core/clock.js) laat minder voorbereiding toe bij een dreigend tekort. Dat kost hier kwaliteit. Bij winstplicht vond de computer op dit bord geen grote kans, bij genoeg aan één punt 24. De [planner](../../../../src/core/ai.js) gebruikt de beschikbare voorbereiding voor het zoekwerk en de waarneming. De opdracht beïnvloedt ook het gewicht van een tegenaanval. De proef houdt die effecten samen en meet alleen de gekozen zet en hoogstens één antwoord. Meer tijd overhouden kan alsnog gunstig uitpakken in de resterende wedstrijd. Het effect op de eindstand is hiermee onbekend. Extra haast over de hele linie verdient daarom geen aanbeveling op grond van dit voorbeeld.

### Carrière en veranderende sterkte

We gebruikten in elk van de 32 werelden de door de carrière samengestelde ploegen van Barcelona en Roeselare, op het Peeters-bord in minuut 60 bij 0–0. Voor dezelfde selecties, posities en trainers veranderde alleen de wedstrijdcontext. Roeselare koos 21 keer ‘Afsluiten’ met de context van een carrièreoefenduel, 25 keer zonder context zoals in een los duel en 32 keer in een bekerfinale. De gemiddelde voorbereiding was in alle drie de gevallen 3,63 seconden. Het [wedstrijdtype](../../../../src/world/stakes.js) stuurt in deze vergelijking de voorzichtigheid. Een los duel in het menu krijgt geen vaste oefenwedstrijdcontext. De concrete noodzaak om te winnen of een voorsprong te behouden werkt wél rechtstreeks door in de tijd.

Bij het omwisselen van alleen de vier vaardigheden van de vijf veldspelers per kant in de oefenwedstrijd schoof de gemeten veldsterkte van Roeselare van 29,3 naar 92,2. De computer koos 31 keer ‘Druk zetten’ en geen enkele keer ‘Afsluiten’. De [veldsterkte](../../../../src/core/strategy.js) gebruikt de actuele kracht en massa. Voor het inschatten van een zet tellen onder andere precisie, fitheid en de trainer mee. Bij de openingsopstelling is ook bekende informatie over de selectie beschikbaar. De proef wisselt vaardigheden en volgt geen meerjarige ontwikkeling van dezelfde carrière. De [volledige wedstrijden van gelijkwaardige topclubs](README.md) en de [controle van gewisselde namen en logo's](../../../../tests/niveau49.test.mjs) vullen dit aan.

## Hoe de proef te lezen en te herhalen

Elke regel in borden.csv telt 32 starts bij elkaar op. Voorbereiding staat in 120 klokstappen per seconde. Veldsterktes zijn opgeteld in honderdsten, druk en xG in duizendsten. De drukwaarde loopt per proef van −1 tot 1. De aanduiding 'open85' betekent dat PSG bij wijze van vergelijking aan zet is op het bord waarop Roda in de opname mocht schieten. De controle van geschatte kansen bij alternatieve proefdoelpunten kijkt achteraf op het exacte proefbord. Dit is een beperkte selectie, geen bewijs voor de beste zet. De beslisser krijgt deze cijfers nooit te zien.

De controle gebruikt dezelfde rondeworker als in [de volledige partijen](README.md). De wereldworker levert de actuele carrièreselecties. Een verandering aan de opbouw van een selectie kan dus het resultaat veranderen. Met de gebruikte bundels en Node 24.22.3 kan de controle als volgt worden herhaald.

```bash
set -euo pipefail
d=docs/meting-3.0/veld/video
node tools/videoborden49.mjs | cmp - "$d/borden.csv"
uit=$(mktemp -d)
node tools/videoband49.mjs "$uit"
for naam in band spelplan bandproeven doelzone
do
  cmp "$d/$naam.csv" "$uit/$naam.csv"
done
node --test --test-concurrency=1 tests/stakes-play.test.mjs tests/tactics.test.mjs tests/niveau49.test.mjs
```
