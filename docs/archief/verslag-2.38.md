# Soccer Stars Leagues 2.38 · Spelinzicht van de tegenstander

In een los duel met **Clubtrainer** en in de carrière telt bij elke computerbeurt wie er op het veld staat en wie de ploeg traint. Een betere trainer kan meer oplossingen herkennen met dezelfde spelers. Een zwakkere ploeg kan een vrije kans nog steeds benutten.

## Wat er verandert

Voorheen lagen de zoekniveaus van trainers dicht bij elkaar. Zelfs met weinig bedenktijd kon een ploeg buiten de eerste selectie van zetten veel lastige raakpunten uitrekenen. Elke trainer schatte het veld bovendien even nauwkeurig in. Vooral bij een lange bal via de band leverde dat soms verrassend trefzekere keuzes op.

Het actuele zoekniveau komt voor 45% uit het tactische profiel van de trainer en voor 55% uit de precisie, fitheid en het spelinzicht van de inzetbare spelers op het veld. Dit zijn gewichten voor de beoordeling van een zet. Ze zeggen niets over de kans om te winnen. Als speler bepaal je zelf waar je mikt en hoe hard je schiet.

- Betere ploegen onderzoeken meer alternatieve hoeken, gedoseerde passes, antwoorden en vervolgen. Bij de beoordeling van combinaties kunnen ze ook de aanloop naar het eerste contact extra controleren.
- Vooraf schat de computer de posities één keer in. Een kleine fout in de inschatting van het raakpunt werkt bij een lange bal sterker door dan bij een intikker. Na de keuze voert de gewone spelmotor de zet uit. De besturing, richtstappen, kracht, massa en botsingen zijn ongewijzigd.
- Een trainerswissel, betere of slechtere veldspelers en vermoeidheid kunnen het niveau veranderen. Er zijn geen vaste niveaus per club, voorgeschreven uitslagen of correcties om een ploeg te laten winnen. De bestaande tactische reactie op stand en speeltijd blijft behouden.
- In een los duel is **Clubtrainer** de standaard. Wie zelf **Lerend**, **Ervaren** of **Expert** kiest, krijgt voor het zoekniveau precies 40, 65 of 92. Het oude verschil met het algemene trainerscijfer kon dezelfde instelling per club anders laten werken.

De [technische beschrijving](../architectuur.md#beslissingen-van-de-clubtrainer-vanaf-238) geeft de berekening. De tabellen hieronder tonen uitkomsten van proeven. Geen van deze getallen gaat terug het spel in.

## Bayern en Roda tegen Helmond

In de carrièreproef speelden beide clubtrainers met de gewone startselecties twee keer twee minuten. Elke wedstrijd begon in een nieuwe carrière, afwisselend thuis en uit. Onderstaande 64 duels per combinatie gebruiken startwaarden 23901–23964. Een ruime zege betekent minstens drie doelpunten verschil.

| Ploeg tegen Helmond | Winst | Gelijk | Verlies | Ruime zeges | Goals voor en tegen |
|---|---:|---:|---:|---:|---:|
| Bayern München | 62 | 1 | 1 | 54 | 410–73 |
| Roda JC | 41 | 10 | 13 | 10 | 129–73 |

In de eerste 32 duels won Bayern 32 keer. In de tweede reeks won het 30 keer, speelde het één keer gelijk en verloor het één keer. De uitslagen zijn soms hoog. Bayern maakte gemiddeld 6,4 doelpunten per wedstrijd en hield 16 keer de nul. Een ruime zege kan dus ook een duel met tegengoals zijn.

Voor de vergelijking tussen versies zijn de eerste 32 startwaarden per combinatie gebruikt. Beide versies gebruikten dezelfde trainers en spelers. De volledige en verkorte afhandeling van elk duel zijn vergeleken op onder meer acties, wissels, eindposities en score.

| Eerste ploeg tegen tweede ploeg | 2.37.2 W–G–V | 2.38 W–G–V | 2.38 goals |
|---|---:|---:|---:|
| Bayern – Helmond | 21–5–6 | 32–0–0 | 221–32 |
| Virton – Bayern | 8–8–16 | 1–1–30 | 41–191 |
| Roda – Helmond | 19–8–5 | 21–7–4 | 69–35 |
| Roda – ADO | 15–4–13 | 17–1–14 | 80–65 |
| Roda – PSV | 12–3–17 | 3–0–29 | 47–154 |

## Een vaste testspeler aan de knoppen

Voor de thuiskant in een los duel koos steeds dezelfde computer uit 2.37.2 op niveau 65 de zet. De proef rondde het mikken af op hele graden en de inzet op twee procentpunten. De testspeler gebruikte geen eigen wissels. De tegenstander gebruikte de eigen clubtrainer. Elke rij bevat 64 duels per versie met startwaarden 23801–23864.

| Testspeler tegen clubtrainer | 2.37.2 W–G–V | 2.38 W–G–V | Ruime zeges van de testspeler oud → nieuw |
|---|---:|---:|---:|
| Bayern – Helmond | 34–13–17 | 47–6–11 | 13 → 24 |
| Bayern – Barcelona | 11–9–44 | 7–2–55 | 3 → 4 |
| Roda – Helmond | 32–13–19 | 44–9–11 | 6 → 14 |
| Roda – ADO | 26–12–26 | 17–13–34 | 9 → 5 |
| Roda – PSV | 22–6–36 | 15–11–38 | 5 → 1 |

Dit is een vergelijking binnen elke combinatie. De testspeler bedenkt de zet al op een toegestane richting. Bij fijnere richtstappen kan het afronden daarom een grotere invloed hebben. Zonder extra afronding won Bayern tegen Helmond in beide versies 46 van 64 duels. Het aantal ruime zeges nam dan toe van 20 naar 25. Geen van beide proeven meet hoe vaak een mens op een telefoon zal winnen.

## De competitiestart van Roda

Roda begint in Divisie 3 met 51, de laagste beginwaarde van acht clubs. De andere clubs starten tussen 53 en 58. Helmond begint met 44 in de Wachtkamer. In de gewone competitieopzet speelt de nummer zeven om handhaving en degradeert de nummer acht. Bijzondere omstandigheden zoals een wegvallende inschrijving kunnen de afwikkeling veranderen.

Met de vaste testspeler speelde Roda tegen alle zeven divisiegenoten thuis en uit in zes startwerelden. Elk duel begon met de uitgangssituatie van die wereld. In 2.37.2 waren er 39 zeges, 13 gelijke spelen en 32 nederlagen. In 2.38 waren dat **33 zeges, 17 gelijke spelen en 34 nederlagen**. Roda won 14 van de 84 duels met minstens drie goals verschil. Het aantal zeges per reeks van 14 varieerde van 3 tot 8.

### Wat als je minder nauwkeurig richt?

Voor de zes werelden 23991–23996 zijn ook alle andere competitieduels uitgespeeld. In een tweede berekening bleven die uitslagen gelijk en stuurde de testspeler Roda met grovere stappen aan. De richting werd op 3° afgerond en de inzet op vijf procentpunten. Deze afronding zit alleen in het meetprogramma. De gebruikelijke competitiestand leverde de volgende plaatsen op.

| Invoer testspeler | Eindplaatsen van Roda in dezelfde volgorde | Gemiddelde punten uit 14 |
|---|---|---:|
| 1° en twee procentpunten | 4, 4, 6, 3, 7, 4 | 19,3 |
| 3° en vijf procentpunten | 7, 6, 6, 6, 7, 4 | 15,5 |

De grovere invoer kostte gemiddeld punten. Eén keer werd een vierde plaats een zevende plaats. In twee andere werelden haalde de testspeler juist meer punten met de grovere invoer. In deze beperkte proef eindigde Roda nooit achtste. Dit zijn afzonderlijke wedstrijden bij dezelfde startsterkte, zonder doorlopende vermoeidheid, transfers, play-offs of ontwikkeling. Ze geven geen individuele degradatie- of promotiekans.

## De twee kaatsen uit Bayern – Helmond

In de opname maakte Vermeulen de 0–1 en de 2–2 via de rechterband. Bij de gelijkmaker lag de bal dicht bij die band en bleef er ruimte langs de achterste verdediger. Die lijn is fysiek haalbaar. Een herhaling uit het spel ontbrak. Per moment zijn de posities afgeleid uit de opname en per as maximaal één videopixel verschoven. De uitgangswaarden van de schutter zijn benaderd. De overige spelers en de trainers zijn per startwaarde gegenereerd.

| Positie | Helmond 2.37.2 | Helmond 2.38 | Barcelona 2.37.2 | Barcelona 2.38 |
|---|---:|---:|---:|---:|
| 30:51, bij 0–0 | 21 | 11 | 23 | 53 |
| 74:34, bij 2–1 | 92 | 37 | 74 | 89 |

De getallen zijn goals uit 96 nauw verwante varianten van dezelfde beurt, via alle routes samen. Bij een aparte proef met dezelfde Helmond-spelers en vaste trainersvoorkeuren zijn alleen de vier wedstrijdvaardigheden van de trainer gevarieerd. Op 35, 65 en 95 vond Helmond bij de gelijkmaker respectievelijk 19, 55 en 92 keer een treffer. Bij de eerdere, moeilijkere kans waren het er 0, 22 en 25. Ook met een sterke trainer blijft de positie veel uitmaken.

## Herhalen

Gebruik Node 24, bouw de huidige site en pak de vorige Pages-ZIP uit in een afzonderlijke map. In de voorbeelden is die map `oud`. Met `SSL_SITE=oud` vóór een meetcommando wordt de eerdere versie als tegenstander geladen. Voor de vaste testspeler blijft het eerste argument altijd de oude site.

```bash
python3 tools/build.py --check-release
node tools/career-balance.mjs 32 23901
node tools/career-balance.mjs 32 23933 c68-c33 c23-c33
node tools/match-balance.mjs oud 64 23801
SSL_EXACT=1 node tools/match-balance.mjs oud 64 23801 c68-c33 c23-c33
node tools/match-balance.mjs oud 6 23991 roda-league
node tools/match-balance.mjs oud 6 23991 roda-table
node tools/rail-audit.mjs
node tools/rail-audit.mjs --coach
node tools/shot-audit.mjs
```

## Spelregels, opslag en distributie

- Alle 260 Node-tests en 18 Python-tests slaagden. Bij de omwisseling van de namen, clubcodes, beginwaarden en het prestige van Virton en Bayern bleef de zet van dezelfde spelers en trainer in drie werelden gelijk. De controles omvatten de interface en beide workers, wissels, uitvallers, de achterwand, de aftrap en de grens van de beurtklok.
- De schotproef vergeleek 2.304 beurten. Een vrije intikker lukte bij ieder van de zes instellingen 64 van 64 keer. Met dezelfde schijfjes op 72 en een verre bal met een verdediger in de weg scoorden Lerend, Ervaren en Expert respectievelijk 22, 40 en 62 van de 64 keer.
- De nieuwe AI kan in dezelfde uitgangssituatie een andere zet kiezen. De drie oorspronkelijke aftrappen van 2.37.2 worden ook apart met hun oude invoer en controlesommen nagespeeld. De hoekproef vergelijkt de mogelijkheden van 40 gegenereerde teams in dezelfde veldsituatie. Een gedoseerde pass moet een speelbaar vervolg kunnen geven. Welke ploeg die ziet en kiest, kan verschillen.
- De uitgepakte ZIP is in Chromium getest op offline starten, spelen, opslaan, herladen, touchbediening, een vertraagde trainerszet en een wissel. De overstap vanaf 2.37.2 behield het gespeelde verslag, hervatte het offline duel en kon een oude back-up als tweede carrière openen. De aparte mobiele controle draaide met scherm- en aanraakemulatie. Er is geen fysieke telefoon gebruikt.
- Een wereld met 272 clubs en korte wedstrijden is met startwaarde 238 naar seizoen twee gebracht. De seizoenscontrole miste de verwijzing naar de stadionmodule. Na herstel van het testhulpmiddel slaagde de controle bij de jaarovergang, inclusief clubrekeningen, transfers en opslag. Deze wereld begon op een tussenversie van 2.38. De definitieve spelmotor hervatte een kopie vanaf dag 126, behield de 1.771 gespeelde uitslagen en bereikte seizoen twee na in totaal 2.253 wedstrijden. Dit zegt weinig over de verdeling van promoties over vele seizoenen.
- De ZIP telt 535 bestanden met `index.html` in de hoofdmap. Het grootste bestand is 2.305.575 bytes. Dit valt binnen de [grenzen voor slepen naar Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/direct-upload/) van 1.000 bestanden en 25 MiB per bestand.

SHA-256 van `Soccer-Stars-Leagues-2.38-Pages.zip`
`1a8ed4b5a2152bd6de0a336ea5042c0da9e864005c0700968013034810e6785f`
