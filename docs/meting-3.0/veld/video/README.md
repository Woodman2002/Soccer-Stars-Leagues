# Hoe vaak eindigt een duel tussen twee zwakke clubs in 0–0?

**Helmond Sport en Roeselare speelden 18 van de 128 keer 0–0.** Bij twee clubs met sterkte 35 bleef zelfs één op de vier wedstrijden doelpuntloos. Bij Roda JC tegen TOP Oss waren het er drie. De zorg uit de schermopname is dus vooral herkenbaar helemaal onderaan. Aan de andere kant leverde een wedstrijd tussen twee topteams gemiddeld ruim negen goals op. Of dat leuk is voor iemand op een telefoon vraagt een speelproef met mensen.

## Acht clubparen in de gewone losse wedstrijd

Per rij 32 startwaarden, beide veldkanten en beide aftrappen. Elke wedstrijd duurde 2 × 120 seconden met de gebruikelijke computerkeuzes, klok, vermoeidheid, uitvoering en wissels van beide teams. Beide ploegen tellen mee voor de gemiddelden. De uitslagkolom geldt voor de eerstgenoemde ploeg. De getallen tussen haakjes zijn de gepubliceerde clubsterktes. De spelers, trainers en gekozen opstellingen mogen per startwaarde verschillen. Alle achterliggende aantallen staan in [duels.csv](duels.csv).

| Clubs | W–G–V | Pogingen | Op doel | xG | Goals | 0–0 | Minstens 5 goals |
|---|---:|---:|---:|---:|---:|---:|---:|
| Oostende–Boavista (35–35) | 42–45–41 | 5,08 | 2,70 | 1,22 | 1,25 | 32 | 0 |
| Helmond–Roeselare (44–34) | 72–32–24 | 6,47 | 3,61 | 1,68 | 1,81 | 18 | 2 |
| MVV–Eindhoven (45–45) | 50–29–49 | 7,66 | 4,53 | 2,32 | 2,38 | 9 | 13 |
| Roda–TOP (51–46) | 63–26–39 | 8,38 | 5,14 | 2,76 | 2,84 | 3 | 21 |
| Charleroi–Sint-Truiden (68–68) | 63–7–58 | 12,09 | 8,42 | 5,56 | 5,56 | 0 | 91 |
| Bayern–Barcelona (94–94) | 59–8–61 | 14,93 | 11,93 | 9,03 | 9,15 | 0 | 127 |
| Arsenal–PSG (95–96) | 50–9–69 | 15,64 | 12,21 | 8,93 | 9,08 | 0 | 128 |
| Barcelona–Roeselare (94–34) | 126–2–0 | 14,10 | 10,81 | 7,70 | 7,76 | 0 | 117 |

Er is ook bij 35–35 vaak gevaar. Slechts vier keer kwam geen van beide ploegen tot een poging op doel. De motor telt ook een doelreddend blok mee bij pogingen op doel. Bij Helmond–Roeselare kwamen er in 46,49 gespeelde zetten per duel 1,88 grote kansen (minstens 0,40 xG). Bij Bayern–Barcelona waren dat 9,84 grote kansen in 37,70 zetten. Bij de eersten raakte 78,8% van de zetten de bal, bij de laatsten 98,2%. Dekking of terugzakken kan nuttig zijn zonder balcontact.

## Welke rol speelt kracht?

We herhaalden Helmond–Roeselare driemaal met dezelfde startwaarden, spelers en trainers. Daarbij kregen alle spelers aan beide kanten, inclusief de bank, tijdelijk twintig punten extra voor één of twee vaardigheden, met een plafond van 100. De computer bleef zelf plannen en loslaten. Een gewijzigde vaardigheid kan ook de beoordeling van het veld, de klok en het vervolg van de partij veranderen. Dit is een proef over hele wedstrijden. De spelwaarden zijn ongewijzigd.

| Proef | Vrij bereik | Richtstap | Pogingen | Op doel | xG | Goals | 0–0 uit 128 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Gewone selecties | 54,3% | 2,06° | 6,47 | 3,61 | 1,68 | 1,81 | 18 |
| Alleen kracht +20 | 75,2% | 2,06° | 9,14 | 5,59 | 3,07 | 3,13 | 6 |
| Alleen precisie +20 | 54,3% | 0,95° | 6,75 | 3,91 | 2,03 | 1,95 | 18 |
| Beide +20 | 75,2% | 0,95° | 9,70 | 6,53 | 3,85 | 3,91 | 2 |

Vrij bereik is de gemiddelde uitrol bij volle inzet zonder botsingen, als percentage van de veldlengte. Net als de kleinste richtstap is dit gemeten bij de tien starters. De [spelersregels](../../../../src/core/players/vaardigheden.js) bepalen dit via startsnelheid, beschikbare fitheid en precisie. Kracht had in deze proef het duidelijkste afzonderlijke effect. Alleen kracht gaf gemiddeld **1,31 extra goals** per wedstrijd (verkennend 95%-interval +0,90 tot +1,72). Alleen precisie gaf +0,13 (−0,23 tot +0,48). De proef geeft geen onderbouwing om twintig punten cadeau te doen aan alle zwakke spelers. Dat zou ook veranderen wat ze tegen een uitgesproken favoriet kunnen.

De [verschillen](verschillen.csv) houden elk viertal met dezelfde startwaarde bijeen. De intervallen komen uit 5.000 trekkingen met teruglegging uit de 32 viertallen, met dezelfde getrokken starts voor de twee betrokken varianten. Bij Helmond–Roeselare liep het aandeel 0–0 van 7,8% tot 21,1% in het middelste 95% van die trekkingen. Als een score helemaal niet voorkomt, kan die in zo'n herhaling ook niet opduiken. Nul waarnemingen betekent geen garantie. De acht gekozen clubparen vertegenwoordigen evenmin alle clubs van hun niveau.

## Welke kansen ziet de computer met dezelfde spelers?

Voor de eerste acht startwaarden van Oostende–Boavista en Helmond–Roeselare speelden we de oorspronkelijke 64 duels opnieuw. Na voorbereiding en wissels lieten we op dezelfde borden ook de bestaande instelling ‘Ervaren’ een zet kiezen. De partij ging steeds verder met de keuze van de clubtrainer. Alle 64 eindstanden en de xG van beide ploegen bleven gelijk. De alternatieve zetten veranderden geen speler, klok, spelregel of aanname over de afwijking bij het loslaten. ‘Ervaren’ verandert zowel de inschatting van posities als de omvang van het zoekwerk.

| Twee zwakke clubs | Zetten buiten de aftrap | Grote kansen clubtrainer | Grote kansen Ervaren | Alleen clubtrainer | Alleen Ervaren |
|---|---:|---:|---:|---:|---:|
| Oostende–Boavista | 1.425 | 46 | 78 | 5 | 37 |
| Helmond–Roeselare | 1.347 | 47 | 82 | 6 | 41 |
| Samen | 2.772 | 93 | 160 | 11 | 78 |

Bij 72 van de 78 extra grote kansen kwam geen zet van minimaal 0,40 xG voor tussen de zetten die de clubtrainer op zijn ingeschatte veld als treffer voorspelde. Omgekeerd koos de clubtrainer slechts eenmaal voor minder dan 0,10 xG terwijl daar zo'n grote kans tussen zat. De [uitsplitsing per club](zoekwerk.csv) geeft de opgetelde xG in duizendsten. Voor de controle van de kandidaten is de kans op het werkelijke bord pas na de computerkeuze gemeten.

De [vervolgproef met extra richtingen](lijnen.md) onderzoekt of de trainer bij kort bereik meer haalbare lijnen vindt met dezelfde waarneming en dezelfde uitvoeringsfouten. Een zet kan ook bedoeld zijn om een tegenaanval te voorkomen. Deze vergelijking rekent geen alternatieve tegenzet of volledige alternatieve partij door.

## Wat lieten eerdere proeven zien?

De bijgevoegde bronnen gebruiken dezelfde rondeworker. We houden ze apart wegens andere wedstrijdvoorbereiding en gedeeltelijk overlappende startwaarden.

- [Oefenduels uit de carrière, bouw 324](324-echt.jsonl.gz). Bij 16 starts en twee veldkanten per paar bereidde de carrière elk duel zelf voor. Over 32 wedstrijden per rij gaf Roda–Helmond 2,72 goals en eenmaal 0–0, Roda–TOP 3,06 en nulmaal 0–0, Real–Barcelona 9,03 en nulmaal 0–0. Bayern won er 30 tegen Helmond en speelde tweemaal gelijk.
- [Niveaureeks, bouw 321](321-standaard.jsonl.gz). Met carrièreselecties op een nieuw veld en beide aftrappen gaf Roda–TOP 3,11 goals en tweemaal 0–0 in 64 duels. Real verloor twee van de 64 wedstrijden tegen MVV. De favoriet kan verliezen.
- [Gekoppelde reeks](321-koppels.jsonl.gz) en [aanvulling](321-aanvulling.jsonl.gz). Met bij alle spelers vier gelijke vaardigheden op 70 kwamen beide ploegen samen tot 5,78 goals per duel en geen 0–0 in 320 partijen. Bij 73 tegen 67 won de eerstgenoemde kant er 169 en verloor er 122. Bij 67 tegen 73 won ze er 121 en verloor er 171. De uitkomsten bewegen mee met de spelers. De trainers bleven bij hun eigen club.

## Is 0,23 xG veel voor een bandstoot?

Op 01:40 in opname 123115 staan bij Barcelona één poging en 0,23 xG na in totaal twee zetten. Roda trapte af. De aftrap telt niet mee. De goal van Fermín Oyarzabal bij 05:32 was toen de enige gemeten zet. De speler heeft het getal dus goed gelezen. Bij een **afzonderlijke zet** is dit de geschatte kans op een goal vóór het schieten. Bij het **teamtotaal** worden de kansen van alle gemeten zetten van die ploeg opgeteld, ook wanneer ze mislukken. Het spel telt eerst de waarden in duizendsten op en rondt daarna af. Drie kansen van 0,075, 0,050 en 0,100 kunnen ook samen 0,23 op het scherm geven. Het is dan geen kans van 23% op minstens één goal. Een totaal kan boven één uitkomen.

De meter rekent vóór het loslaten 40 of 120 varianten van de gerichte zet door. Bij 9 treffers uit 40 is de interne waarde 0,225 en toont het scherm 0,23. De aanval van Fermín Oyarzabal uit de opname laat zich zonder het opgeslagen bord en de exacte invoer niet reconstrueren. Voor een bredere controle speelden we [768 bestaande partijen](../richten/na.jsonl.gz) met de vastgelegde opdrachten terug. Alle scores, xG-waarden en aantallen zetten via de lange band kwamen overeen.

Van 24.469 uitgevoerde zetten buiten de aftrap kregen er 547 de schermwaarde 0,23. Allemaal hadden ze intern 0,225. Daarvan leverden 130 een doelpunt op voor de actieve kant (23,8%). Zie [uitsplitsing naar selecties](kansen.csv) en [de bandproef](band.csv). Bij een uitgesproken moeilijke goal kan de kijker zich vooral de treffers herinneren. Daarom omvat de vergelijking ook alle missers.

| Vooraf bekende keuze bij 0,23 | Zetten | Goals voor | Verwacht |
|---|---:|---:|---:|
| Bal via band | 38 | 4 | 8,55 |
| Schijf via band | 11 | 3 | 2,48 |
| Dubbele band | 11 | 4 | 2,48 |
| Drie soorten samen | 60 | 11 | 13,50 |
| Daarvan bal op eigen helft | 43 | 9 | 9,68 |

De steekproef voor specifiek ‘bal via band’ is klein. Over **alle** kanswaarden scoorde de actieve ploeg bij die keuze 524 keer uit 532,43 xG. Voor de drie soorten samen waren het 788 goals uit 796,63 xG. Een te hoge inschatting voor bepaalde smalle openingen blijft mogelijk.

### Hoe nauwkeurig zijn de veertig proeven?

Bij elk van de zestig bandplannen met schermwaarde 0,23 kwamen precies 9 van de 40 varianten binnen. We rekenden [elke zet opnieuw door met 2.048 uitvoeringen](bandproeven.csv). Een andere reeks hoek- en krachtfouten gebruikt dezelfde spreiding, dezelfde spelers en de echte baan met botsingen. Deze fijnere berekening kwam gemiddeld op **21,84%** uit, met per zet een uitkomst van 19,53% tot 24,61%. Voor alleen ‘bal via band’ was het 21,87%. De eerste 1.024 uitvoeringen gaven samen gemiddeld 21,89%. De 40 proeven schatten het gemiddelde hier dus 0,66 procentpunt hoger in. Een bandstoot door een smalle opening kan binnen dit spel zo'n kans hebben. De feitelijke 11 treffers op 60 zetten blijven een afzonderlijke controle.

De extra berekening gebruikt een Halton-reeks met grondtallen 2 en 3 en de Box-Muller-transformatie, zoals de aparte controle in [xg-audit.mjs](../../../../tools/xg-audit.mjs). Gelijke lanceerrichtingen en krachten tellen even vaak mee als ze voorkomen. De vergelijking meet de nauwkeurigheid van de bemonstering binnen het model. Ze bewijst niet dat de spreiding van een menselijke vinger op een telefoon overeenkomt met de in het spel gekozen waarden. Het aantal zetten blijft zestig.

Achteraf werkelijk een lange band geraakt bij 0,23 leverde 65 goals op uit 343 zetten (19,0%). Bij een bal die op eigen helft begon waren het er 58 uit 280. Die selectie is vertekend. Een misser kan na het passeren van het doel alsnog de band raken, terwijl een treffer de zet beëindigt. Een gepland schot via de band kan bij de uitvoering ook langs een andere weg binnenvallen. Bovendien kan een als snijbal gekozen zet de band gebruiken. Selecteren op het vooraf bekende plan voorkomt dat de afloop zelf de indeling bepaalt. De partijen bevatten verwante starts en computerzetten. Ze meten geen menselijke handvaardigheid.

## Past de computer zich aan?

De [proef met de posities uit de filmpjes](situaties.md) onderzoekt de hoek bij PSG, het open doel, de teruggeplaatste schijf van Peeters, de bewegingen voor de eigen lijn en de snelheid bij een vereiste winstmarge.

[De spelplannen](spelplan.csv) tonen het oordeel bij het loslaten in dezelfde 768 duels, buiten aftrappen. De periode ‘laatste kwart’ is een deel van ‘alle’. De klok telt 120 stappen per seconde. Gelijke stand en achterstand kunnen andere borden en tijdstippen betreffen.

- Bij gelijkspel koos Helmond tegen Bayern 226 keer ‘Afsluiten’ en 103 keer ‘Balans houden’. Tegen Roda koos Helmond bij gelijkspel 968 van de 1.019 keer voor balans.
- Bij Helmond tegen Real en Bayern en MVV tegen Real samen werd bij achterstand in het laatste kwart 1.209 van de 1.209 keer ‘Druk zetten’ gekozen. De gemiddelde voorbereiding was daar 1,24 seconde, tegen 3,70 seconde bij gelijkspel over de hele wedstrijd. De drie underdogs haalden bij die late jacht gezamenlijk 167 pogingen uit 1.209 zetten. Van 281 zetten zonder balcontact waren er 87 als dekking gekozen en vier als terugzakken. De bedoeling van de individuele zet van Maxime Peeters in de video blijft onbekend.
- Bayern koos bij een late voorsprong tegen Helmond in 553 zetten steeds ‘Afsluiten’ en kwam nog tot 373 pogingen en 206 goals. Dat plan laat ruimte voor een snelle afronding. Uit de naam van het plan volgt niet waar de schijven daarna staan.

De aparte tests voor de competitiestand en tactiek slagen alle 21. De carrière rekent met de reeds bekende uitslagen, actuele score, mogelijke en zekere plaatsing, benodigd doelsaldo en het heenduel. Een carrièreoefenduel heeft een eigen risicovoorkeur. In dezelfde proefstelling met 2,50 seconden over laat de computer bij genoeg aan één punt de tijd verstrijken. Moet hij winnen of staat hij 1–0 voor en heeft hij twee goals verschil nodig, dan plant hij een zet na 99 klokstappen (0,825 seconde). Bij 0–4 is dat 43 stappen (0,36 seconde). Dit toetst deze situaties. Of hij in een concrete wedstrijd de aantrekkelijkste actie vindt, blijft een afzonderlijke beoordeling.

## Herhalen

De duelbestanden gebruiken Node 24.22.3 en bouw 324. De rondeworker heeft SHA-256 `12300f6493807a2adfc4ce815659f1aaa4bdbb60febad40d6e3adf610ba15b06`, de wereldworker `dec383ecf6c1f091b808523c809a8cb307546b3b1751cf6213aa76046f2cd003`. Gebruik voor een exacte vergelijking de twee workers van die bouw via `SSL_SITE`. De standaardmap is `dist/site`. Een gewijzigde wereldworker wijzigt ook de kopregel. Alle 44 wedstrijden bij startwaarde 23901 zijn nogmaals gespeeld. Bij een volgende wereldworker met dezelfde rondeworker bleven de gegevens van alle 44 wedstrijden eveneens gelijk.

```bash
set -euo pipefail
d=docs/meting-3.0/veld/video
uit=$(mktemp -d)
for begin in 23901 23917
do
  node tools/videoduels49.mjs "$begin" 16 | cmp - <(gzip -dc "$d/duels-$begin.jsonl.gz")
done
python3 -B tools/videoverslag49.py "$uit"
node tools/videoband49.mjs "$uit"
node tools/videokansen49.mjs | cmp - "$d/zoekwerk.csv"
for naam in duels verschillen kansen band spelplan bandproeven doelzone
do
  cmp "$d/$naam.csv" "$uit/$naam.csv"
done
node --test --test-concurrency=1 tests/stakes-play.test.mjs tests/tactics.test.mjs
```

De eerdere bestanden zijn ongewijzigde, gzip-gecomprimeerde uitvoer. De niveaureeksen bevatten ook variabele rekentijden. Vergelijk bij een nieuwe uitvoering de zetten en uitslagen onafhankelijk van die tijden.

```bash
node tools/oefenveld49.mjs 23901 16
node tools/niveaureeks.mjs 23901 16
node tools/niveaureeks.mjs 23901 16 gekoppeld
node tools/niveaureeks.mjs 23917 64 gekoppeld
```
