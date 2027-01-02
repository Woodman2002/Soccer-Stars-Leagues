# Richten en doseren in 3.0

De afgifte van een schijf hangt af van de gekozen richting, de inzet, precisie en fitheid van de speler en zijn schotkracht. Een verschil in een fractie van een graad kan bij dun balcontact een heel andere baan opleveren. Dezelfde opdracht loopt via dezelfde spelregels door de wedstrijd en de herhaling. Een mens bedient het scherm. Voor de computer modelleert het spel de beweging van de hand. Hoe moeilijk die beweging voor een mens voelt, moet nog met spelers worden getoetst.

## Zachte tik en volle kracht

De eerste zoekronde van de computer kwam bij het doseren van de afstand niet onder 10% uit. De lijst met algemene zetten hanteerde 8% en voorstellen op dezelfde hoek belandden soms door afronding op een heel procent bij elkaar. De schijf zelf mag al bij 3,5% vertrekken. Juist een sterke schutter kon de bal daardoor onbedoeld te ver verplaatsen. De zoektocht gebruikt nu dezelfde ondergrens als de wedstrijd. Ze vergelijkt kleine verschillen in kracht tot op een honderdste procentpunt. Bijstellen op een al gekozen lijn blijft mogelijk.

De [opbouwproef](opbouw.csv) toont negen gerichte posities waar een computer echt zo'n zachte tik koos. In de eerste ligt de bal op (670, 12) en staat Rubén Marín er acht veldeenheden vanaf. De AI probeert 159 zetten. De gekozen 7,03125% wordt bij het uitvoeren 7,83827%. De bal komt tot x = 697,41. Met dezelfde lijn en een ondergrens van 10% kwam hij tot x = 731,38. Het antwoord van de tegenpartij, de stand en het vervolg bleven vrij. In geval 19 bleef een gelijkmaker uit, in 47 ging een extra goal verloren en in 137 miste de zachte tik de bal. De laatste kolommen zijn standen na hoogstens vier zetten, geen wedstrijduitslagen.

Bij [negen andere borden](contacten.jsonl) zijn ook de feitelijke contacten uit de herhalingen gecontroleerd. De voorgeschreven rechte bal scoort bij vrije doorgang. Met een halve blokkade kiest de AI een andere schijf. Een zijdelingse afstand van 36,9 geeft contact en 37,1 mist. De proef omvat een medespeler, de bovenband, een retour via een verdediger en een eigen doelpunt. Bij die laatste positie zou de beoogde snijbal vóór hebben gescoord. De uitgevoerde beweging kwam in het eigen doel. De aanvallende ploeg heeft in dit bestand nummer 0, de andere ploeg 1 en zonder doelpunt staat er −1.

## Kan dit ook op een telefoon?

De oude aanraakbediening kon bij precies de minimale afstand van 22 een fractie onder de grens uitkomen. Twee van acht gebaren kwamen toen aan. Nu zijn dat acht van acht, ook bij volle inzet. Een gebaar dat werkelijk te kort is blijft ongeldig. Na het optillen van de tweede vinger voorkomt de bediening dat een klein verschuivinkje een zojuist ingestelde hoek wist. De tests bestrijken ook het opnieuw bijstellen, loslaten en afbreken.

De [acht nagebootste vingerbewegingen](vinger.jsonl) voeren het echte plan van Marín en de echte AI-afgifte elk vier keer in. De offline browser hervat de uitgangspositie en ontvangt een aanraking op de schijf, een sleepbeweging en het loslaten. Hij krijgt geen kant-en-klare opdracht. Op 320 × 568, 390 × 844, 568 × 320 en 844 × 390 blijven beide richtingen op de juiste hoekstap. De banen duren steeds 88 en 104 simulatietikken. Het grootste positieverschil van alle schijven en de bal blijft onder 0,002 veldeenheid. De stand en xG blijven gelijk. De hoek op het scherm draait mee met het veld. Bovenin de herhaling is 0° recht omhoog.

De [twaalf afzonderlijke inzetten](inzet.log) vergelijken de korte en lange afstanden, beide partijen en vier randen van het veld met de opgeslagen film. Voor een klein positief bereik onder 1% toont de film nu ‘<1%’. Bij de getoonde inzet blijft 3,5% te onderscheiden van 4%. De bediening is in Chromium nagebootst. De nauwkeurigheid van een vinger op een fysiek toestel is daarmee nog onbekend.

## Wanneer is volle kracht zinvol?

De [eerste vier beginwaarden voor de aanpassing](voor-96.jsonl.gz) en [dezelfde 96 losse duels erna](na-96.jsonl.gz) zijn nogmaals uitgesplitst. Aftrappen ontbreken hieronder. Het gaat om besluiten vóór de afgifte.

| Keuze na de aanpassing | Aantal | Volle inzet |
|---|---:|---:|
| Alle zetten | 3.074 | 1.300 |
| Snijbal | 1.129 | 605 |
| Bal via de band | 260 | 160 |
| Dieptepass | 114 | 3 |
| Plaatsen | 87 | 0 |
| Gecontroleerde poging | 148 | 0 |
| Dekking | 90 | 0 |

Bij een lange kaats en een dun contact gaat veel snelheid verloren. De zoekronde probeert bij snijballen ook volle kracht om de doellijn te bereiken. Bij een keuze tussen geslaagde lijnen tellen de reserve aan snelheid bij het doel, de inspanning en de kans dat de bal bij kleine afwijkingen nog goed valt. Het spel legt geen verhouding op. 570 van de 3.074 beurten hadden een proef onder 10% en tweemaal won zo'n voorstel. De gerichte opbouwproef laat zien waarom de optie er ook bij een lage frequentie toe doet.

## Onzekerheid bij de keuze

De [gepaarde proef](lijnen.jsonl) vergelijkt twee beslissingen op exact dezelfde positie. Alleen in de tijdelijke kopie telt het risico van de eigen handbeweging niet mee bij het rangschikken van kansen en het wegen van een eigen doelpunt. Beide varianten beoordelen de onzekere posities van de schijven. Geen van beide kent bij de keuze de toekomstige beweging van de hand. De uitvoering gebruikt één afgifte en de gewone fysieke afronding. Er volgt geen toets die een geldige goal afkeurt wegens gebrek aan precisie.

De proef omvat 48 duels met Real tegen Helmond, Roda tegen Helmond en Real tegen Barcelona. De beginwaarden lopen van 62813 tot en met 62816 met beide speelrichtingen en beide aftrappen. Elke variant bepaalt in 24 duels het vervolg. In 216 van 1.555 reguliere zetten verschilde de opdracht. Bij 97 daarvan bleef de speler en richting gelijk en veranderde alleen de inzet. Voor elk verschillend paar zijn 256 extra handbewegingen per optie doorgerekend. Elke optie binnen een paar kreeg dezelfde afwijkingen in standaardafwijkingen. Die herhalingen staan los van de echte wedstrijd.

| Direct resultaat van de verschillende keuzes | Met risico meegewogen | Zonder |
|---|---:|---:|
| Doelsaldo bij exact het bedoelde schot | 136 | 142 |
| Doelsaldo bij de ene werkelijke afgifte per positie | 119 | 91 |
| Doelpunten vóór in de 55.296 herhalingen | 29.346 | 22.284 |
| Eigen doelpunten in die herhalingen | 401 | 628 |

Bij 156 keuzes was het gemiddelde directe doelsaldo beter, bij 19 gelijk en bij 41 slechter. Het verschil bleef positief per groep van beginwaarden, per tegenstander en voor de twee manieren van doorspelen. De [uitsplitsing](lijnen.csv) laat ook zien dat er bij beginwaarde 62816 méér eigen doelpunten vielen met de afweging. In dezelfde proef staan lijnen die ook zonder de afweging al 224 van de 256 keer of vaker scoren en een tegengesteld voorbeeld bij 62814, Real uit tegen Helmond, Real aan de aftrap, na twintig beurten. Daar scoorde de gekozen kaats maar 16 keer tegen 120 voor de andere optie.

De meting ondersteunt het behouden van de bestaande afweging. Ze zegt niets over het vervolg na de beoordeelde zet. De 216 posities zijn gekoppeld. De gewone afgiftes delen 117 combinaties van beginwaarde, helft en beurt. De externe herhalingen gebruiken 216 afzonderlijke reeksen. De meting is geen kalibratie van een menselijke speler en geen gewenst verschil in doelpunten.

## Herhalen

Voer dit uit vanuit de projectmap met de gecontroleerde site in dist/site. Via SSL_SITE kan een afzonderlijk uitgepakte ZIP worden gekozen. De proeven op aanraakschermen gebruiken de ZIP zelf.

```sh
node --test tests/zachtetik49.test.mjs tests/shot-input.test.mjs tests/lancering46.test.mjs
node tests/opbouwtik49.mjs
node tests/kaatskeuze49.mjs
python3 -B tests/opbouwinvoer49.py
python3 -B tests/inzetfilm49.py
python3 -B tests/gebaardrempel49.py
python3 -B tests/vasthouden49.py
python3 -B tests/tegenpartij49.py
node tools/lijnrisico49.mjs 62813 4 > /tmp/ssl-lijnen.jsonl
cmp /tmp/ssl-lijnen.jsonl docs/meting-3.0/veld/richten/lijnen.jsonl
python3 -B docs/meting-3.0/veld/richten/lijnen.py
```

## Opnieuw zelf gekozen tegen Helmond

Bij beginwaarde 63117 speelde ik Real in een oefenwedstrijd met de carrièselecties, met per helft 120 seconden. Ik koos zelf achttien opdrachten met vijf seconden speeltijd per beurt. De invoer bestond uit [coördinaten en inzet](real63117.txt), op basis van afgeronde veldposities. Geen menselijke speelproef. Pas na de laatste zet zijn de alternatieven uitgerekend. De 36 zetten kwamen toen [ongewijzigd terug](real63117.log).

**Real Madrid 1–3 Helmond Sport.** De eerste twee pogingen via de band raakten de bal niet. Bij de aftrap na de openingsgoal bleef hij opnieuw liggen. Helmond scoorde bij de vijfde en zevende zet. Bij de vijfde ging de combinatie zelfs bij elk van acht geteste kleine hoekwijzigingen in het doel. Real scoorde bij zet 16 na de kaats via de zijband. Helmond maakte bij zet 25 de 1–3 na een kort balcontact in de buurt van Reals eigen doel. Real had vijf pogingen en Helmond vier. Beide teams schoten driemaal op doel. Real kwam tot 1,092 xG en Helmond tot 3,342.

Op [exact de bewaarde posities](real63117.jsonl.gz) mocht de wedstrijdcomputer na afloop telkens één beurt opnieuw kiezen. Aftrappen ontbreken. De posities lopen na zo'n proef niet door. Er is dus geen nieuwe eindstand. In de tweede kolomgroep kreeg alleen het vijftal aan zet de schotkracht, precisie, massa en conditie van de tegenpartij, per opstellingsplek. De trainer, identiteit, fitheid, stand en tijd bleven gelijk.

| Team aan zet | Beurten | Eigen kwaliteiten, treffers | Gemiddeld doorgerekende zetten | Andere kwaliteiten, treffers | Gemiddeld doorgerekende zetten |
|---|---:|---:|---:|---:|---:|
| Real Madrid | 14 | 3 | 133,0 | 0 | 24,4 |
| Helmond Sport | 16 | 3 | 23,1 | 9 | 112,0 |

De snelle tegenstander van een zelf spelende gebruiker krijgt geen extra zoekronde. De proef laat wel zien dat Helmond een gemakkelijke combinatie goed kan afmaken en dat verkeerde keuzes met Real gevolgen hebben. Op de laatste twee borden had de computer voor Real kansen met 0,95 en 0,675 xG. Op zet 34 scoorde de computer voor Real. Op zet 36 miste hij. Een moeilijk te lezen kaats over de band is niet nodig om het niveauverschil te toetsen.

**Zelf proberen.** Kies bij een los duel Real en Helmond. Vergelijk bij een vrij schot op gelijke afstand hoeveel bereik er over is met dezelfde inzet. Leg daarna bij een schuine lijn je tweede vinger op de gekozen schijf, houd de eerste vast en schuif de tweede haaks op de pijl. Vergelijk de hoekstappen bij een precieze en een minder precieze speler. Om een lastige kaats te herhalen, open de zet in het verslag en kies ‘Oefen vanuit dit beeld’ als de opname de beginstand en fitheid bevat. Het spel geeft geen voorspelling van de balbaan. De beoordeling van speelgemak op een echt toestel staat open.

```sh
d=docs/meting-3.0/veld/richten
node tools/veldproef.mjs c103 c33 5 63117 --verslag --controle --vijf <"$d/real63117.txt" >/tmp/real63117.log 2>/tmp/real63117.jsonl
cmp "$d/real63117.log" /tmp/real63117.log
gzip -dc "$d/real63117.jsonl.gz" | cmp - /tmp/real63117.jsonl
```

## Twee extra manieren om een schot te beoordelen

Een keeper of de rand van een schijf kan een lijn kwetsbaar maken. Zou de computer bij zijn laatste afweging ook de geschatte plaatsen van bal en schutter moeten variëren? Of juist andere combinaties van hoek en kracht moeten testen? De werkversie probeert bij die afweging vier afwijkingen in hoek of kracht. De [eerste proef](samen.jsonl) beoordeelt er acht met gelijktijdige afwijkingen in positie, hoek en kracht. De [tweede](gedraaid.jsonl) draait de vier oorspronkelijke proefpunten 22,5 graden. De spreiding per as blijft bij deze draai gelijk. Beide varianten bestaan alleen in het onderzoeksprogramma.

Per variant zijn 48 losse partijen doorlopen met zes koppels, twee startwaarden en beide kanten en aftrappen. Voor elke beurt kregen de alternatieven hetzelfde bord. Welke keuze vervolgens het vervolg van de partij bepaalde, wisselde tussen partijen. Alleen bij een andere keuze zijn na afloop van het kiezen voor beide plannen 256 dezelfde variaties in uitvoering op het echte bord doorgerekend. Die extra kennis bereikte geen van beide tegenstanders. De vergelijkingen zijn onafhankelijk herhaald met identieke keuzes en uitkomsten.

| Proef | Beurten buiten de aftrap | Keuze anders | Minder gunstig | Gelijk | Gunstiger | Verschil in verwacht doelsaldo over de onderzochte zetten |
|---|---:|---:|---:|---:|---:|---:|
| Plaats en uitvoering samen | 1.530 | 275 | 114 | 69 | 92 | −7,18 |
| Proefpunten gedraaid | 1.536 | 147 | 63 | 39 | 45 | −2,24 |

In beide gevallen nam het aantal eigen doelpunten in de extra berekeningen af. In de eerste proef scheelde dat 218 treffers op 70.400 mogelijke uitvoeringen. Tegelijk gingen er 2.055 treffers aan de andere kant verloren. Het verschil in de laatste kolom is de som van alle veranderingen in directe scoringskans min die in eigen doelpunten, dus bij de eerste proef (218 − 2.055) / 256. De proef zegt weinig over de positie na een misser, de reactie van de tegenpartij of een heel seizoen. Ook zijn beurten binnen een wedstrijd afhankelijk van eerdere keuzes. Op grond van deze [metingen](varianten.json) is geen van beide wijzigingen in het spel opgenomen.

```sh
node tools/lijnrisico49.mjs 74123 2 samen > /tmp/ssl-samen.jsonl
node tools/lijnrisico49.mjs 74123 2 gedraaid > /tmp/ssl-gedraaid.jsonl
python3 -B tools/variantentoets49.py /tmp/ssl-samen.jsonl /tmp/ssl-gedraaid.jsonl
```

## Benodigde rekentijd

In [de tijdmeting](rekentijd.jsonl) kreeg elke versie twee keer precies dezelfde 481 keuzes in twaalf duels. Om beurten rekende de oude of nieuwe versie als eerste en als laatste. In 472 situaties gaven beide dezelfde opdracht. De mediaan van de per situatie gemiddelde processortijd steeg van 14,895 naar 15,867 milliseconden. Het gemiddelde steeg van 26,852 naar 28,198 milliseconden. Dit is gemeten met Node op de testmachine. Een aanraakscherm of een telefoon kan anders reageren. De tijd in de wedstrijd zelf verandert door deze meting niet.

## 768 gekoppelde partijen per versie

[Voor](voor.json) en [na](na.json) de wijziging aan zachte tikken speelt elk koppel 64 keer een los duel en 64 keer met selecties uit een nieuwe loopbaan. Per startwaarde van 23901 tot en met 23916 spelen beide ploegen aan beide kanten en trappen ze elk aan beide kanten een keer af. Een helft duurt 120 seconden. Er is geen inhaaleffect of doelpuntenlimiet toegevoegd. De [controle per paar](paren.json) eist dezelfde speler-ID’s en fysieke eigenschappen, basisratings, trainerscores, veldkant en aftrap. De 128 uitkomsten per koppel delen uitgangssituaties. Het zijn geen 128 onafhankelijke schattingen van een winstkans.

| Eerstgenoemde ploeg | Voor, W/G/V | Nu, W/G/V | Gemiddeld saldo voor | Gemiddeld saldo nu | Kleinste tot grootste saldo nu |
|---|---:|---:|---:|---:|---:|
| Real Madrid tegen Helmond Sport | 122/3/3 | 123/3/2 | +6,04 | +5,92 | −1 tot +13 |
| Bayern München tegen Helmond Sport | 124/3/1 | 126/1/1 | +5,55 | +5,68 | −2 tot +11 |
| Real Madrid tegen MVV | 125/2/1 | 125/2/1 | +5,80 | +5,84 | −1 tot +12 |
| Roda JC tegen Helmond Sport | 73/23/32 | 75/22/31 | +0,80 | +0,80 | −3 tot +4 |
| Roda JC tegen Ajax | 16/9/103 | 16/9/103 | −2,61 | −2,76 | −9 tot +4 |
| Real Madrid tegen Barcelona | 56/7/65 | 60/4/64 | −0,11 | +0,05 | −9 tot +11 |

De grote verschillen tussen deze teams bestonden al vóór de verruiming van de inzet. De nieuwe versie leverde in 412 van de 768 paren een ander spelverloop en in 337 een andere uitslag op. Het saldo van Real tegen Helmond ging iets omlaag, dat van Bayern juist iets omhoog. De ruime overwinningen zijn dus niet aan de zachte tik toe te schrijven. Ook moeten we uit deze vergelijking tussen twee computerteams geen winstkans voor iemand met een aanraakscherm afleiden.

Alle 160 beurten van de vier nederlagen van de uitgesproken favorieten zijn [opnieuw gespeeld](verlies.jsonl). De acties, tussenstanden en bewegingen sloten aan. De opgegeven xG zijn de kansen van de ploegen in deze partijen, inclusief de pogingen die misgingen.

| Startwaarde en partij | Uitslag | Pogingen | xG | Wat gebeurde er? |
|---|---:|---:|---:|---|
| 23905, los, Real tegen Helmond | 4–5 | 10–5 | 4,767–3,033 | Real miste onder meer op zet 6 en 41. Helmond benutte vijf pogingen. |
| 23908, los, Bayern tegen Helmond | 1–3 | 10–3 | 3,975–1,100 | De geplande lijn op het door Bayern ingeschatte veld ging op zet 31 naar het goede doel. Op het werkelijke veld leidde de uitvoering tot een eigen doelpunt. |
| 23903, loopbaan, Real tegen MVV | 1–2 | 9–3 | 2,500–1,533 | Op zet 37 liep een schot bij 1–1 verkeerd af. Bij dezelfde 256 afwijkingen in uitvoering ging de bal op het ingeschatte bord nooit in eigen doel, op het echte bord 65 keer. |
| 23915, loopbaan, Real tegen Helmond | 2–3 | 7–5 | 1,725–2,250 | Helmond kreeg hier zelf de beste kansen. Na de gelijkmaker op zet 31 ging de aftrap van zet 32 rechtstreeks in het doel. Die telde niet. Zet 38 was de winnende treffer. |

De aanvullende 256 pogingen per onderzocht schot horen bij een afzonderlijk experiment na de keuze. Een klein verschil bij een botsing kan andere contacten uitlokken. Dat één specifieke afwijking de uitkomst veroorzaakte, is hiermee niet vastgesteld.

```sh
d=docs/meting-3.0/veld/richten
python3 -B tools/veldbeeld49.py "$d/voor.jsonl.gz" | cmp - "$d/voor.json"
python3 -B tools/veldbeeld49.py "$d/na.jsonl.gz" | cmp - "$d/na.json"
python3 -B tools/veldparen49.py "$d/voor.jsonl.gz" "$d/na.jsonl.gz" | cmp - "$d/paren.json"
node tools/veldverlies49.mjs "$d/na.jsonl.gz" | cmp - "$d/verlies.jsonl"
```

## Wat telt als fout?

De [volledige vergelijking](uitslagen16.csv) telt 31.431 afgiftes vóór en 31.424 na de aanpassing. Van de 5.560 respectievelijk 5.550 kansen vanaf 0,400 xG werden er in beide reeksen 4.145 benut. De gemiddelde absolute afwijking van de geplande richting was 0,6841° en 0,6871°. Bij de inzet was dat 2,3144 en 2,3102 procentpunt. De laatste kolom in de tabel is de mediaan van de verstreken tijd op de testmachine in milliseconden per duel, gemeten tijdens de keuze inclusief eventuele wissel, zonder uitrol van het gespeelde schot. Zie de afzonderlijke processortijdmeting voor een vergelijking onder dezelfde omstandigheden.

- Een directe counter is een poging direct na een poging aan de andere kant, binnen dezelfde helft. Dat gebeurde 1.055 en 1.060 keer. Een eigen doelpunt kwam 71 en 73 keer voor.
- Bij 2.639 en 2.602 zetten bleef de bal onaangeraakt. Van de 2.602 waren er 604 gepland als dekking. Verder koos de computer in beide versies drie keer vrijwillig voor overslaan. Die beurten zijn apart geteld.
- Bij de [teruglezing](terug.csv) van alle 768 nieuwe duels bleken er 66 gevaarlijke balverliezen. In 28 gevallen volgde onmiddellijk een doelpoging. Bij 24 daarvan registreerde het spel een persoonlijke fout omdat de tegenpartij scoorde of de poging minstens 0,100 xG had. In 15 gevallen viel een doelpunt.
- In de 96 losse duels per versie met volledige opdrachten ging het aantal gevaarlijke balverliezen van tien naar negen. Beide steekproeven hadden vier persoonlijke fouten en twee directe tegentreffers. De overige 672 oudere duels bevatten geen complete opdrachten voor dit specifieke detail. We kunnen dus niet zeggen dat het aantal persoonlijke fouten over alle paren daalde.

Buiten de aftrap koos de computer bij 24 van de 24.469 afgiftes minder dan 10% inzet. Dat betrof zestien dekkingszetten, zes zachte tikken en twee keer terugzakken. Van alle afgiftes kwam er zeven keer precies 3,5% uit de uitvoering. Geen van die zeven raakte de bal. Het laagste gekozen plan was 5,46875%. De ruimere keuze betekent dus niet dat de kleinste instelling in deze partijen aantoonbaar de beste zet was.

De [tweede controle](koppeling.py) leest de twee wedstrijdarchieven rechtstreeks en controleert de 96 gedetailleerde paren ook tegen de grotere reeks. De [teruglezing](../../../../tools/veldterug49.mjs) verifieert de opdrachten via de wedstrijdmotor en vergelijkt de werkelijke contacten met de gebeurtenissen per speler. Hierbij wordt alleen bij een overgeslagen beurt nagegaan of de computer werkelijk afzag van spelen.

```sh
python3 -B docs/meting-3.0/veld/richten/koppeling.py
node tools/veldterug49.mjs | cmp - docs/meting-3.0/veld/richten/terug.csv
```

## Ziet de computer een andere kans als de spelers gelijk blijven?

Een computer met Real Madrid vond in acht partijen tegen Helmond Sport **56 keer het doel in 149 beurten** buiten de aftrap. Op dezelfde velden, met dezelfde spelers en dezelfde tijd, maakte Real **30 keer** een doelpunt als alleen de inschatting van de computer veranderde. Dertig keer scoorde alleen de oorspronkelijke keuze, vier keer alleen de andere keuze. Bij de overige 115 beurten scoorden beide of geen van beide. Bij zet 35 van het losse duel met startwaarde 23901 miste de oorspronkelijke snijbal. De andere keuze via twee banden ging erin.

[Alle beurten](lezen.jsonl.gz) · [Vier vergelijkingen per ploeg](lezen.csv) · [Plannen per stand](veldplan.csv)

### Wat is er veranderd?

De proef volgt 48 complete partijen uit de 768. Voor elk van de zes koppels zijn de eerste vier startwaarden genomen in beide spelvormen. Per spelvorm en koppel komt elke combinatie van kant en aftrap één keer voor. De keuze volgt uit de startwaarde en de spelvorm, ongeacht de uitslag. De oorspronkelijke partij speelt steeds door met de oorspronkelijke opdracht. De extra keuzes worden op kopieën uitgespeeld tot de bal en schijven stilliggen. De volgende beurt begint daardoor steeds op het oorspronkelijke bord.

Per beurt zijn vier keuzes onderzocht. De eerste twee houden de eigen vijf volledig gelijk. Bij de derde en vierde neemt alleen de ploeg aan zet per positie de schotkracht, precisie, massa en conditie van de andere vijf over. De tegenstander blijft staan. Speler, actuele fitheid, trainer, klok, beginposities en het gespeelde verleden blijven behouden. De massa van de bewegende schijf hoort bij de nieuwe spelerseigenschappen.

Binnen elk van die twee paren verandert alleen de invoer voor het lezen van het veld en het tactisch zoeken. Deze twee waarden komen uit de normale berekening met de eigen of met de overgenomen kwaliteiten. De eigen trainer telt in beide berekeningen mee. Het gaat dus ook bij Real om de inschatting van de eigen ploeg met andere spelerseigenschappen. Een ander tactisch zoekniveau kan het aantal onderzochte zetten veranderen. Bij dezelfde keuze binnen een paar bleven uitvoering, doelpunten en xG gelijk.

Bij de vergelijking **tussen** de paren veranderen meer zaken. De vier kwaliteiten beïnvloeden ook het wedstrijdplan, de beoordeling van het gevaar en de uitvoerbaarheid van een zet. Op 343 van de 1.532 borden veranderde zelfs het gekozen wedstrijdplan. De verschillen mogen daarom niet bij elkaar worden opgeteld als afzonderlijke effecten op de uitslag.

### Dezelfde eigen spelers met twee inschattingen

| Wedstrijd | Aan zet | Beurten | Onderzochte zetten gemiddeld, eigen / andere | Goals eigen / andere | Alleen eigen / alleen andere |
|---|---|---:|---:|---:|---:|
| Real – Helmond | Real | 149 | 171,58 / 66,56 | 56 / 30 | 30 / 4 |
| Real – Helmond | Helmond | 103 | 23,75 / 84,70 | 9 / 14 | 1 / 6 |
| Bayern – Helmond | Bayern | 147 | 167,74 / 65,93 | 56 / 29 | 32 / 5 |
| Bayern – Helmond | Helmond | 103 | 24,92 / 88,17 | 6 / 12 | 1 / 7 |
| Real – MVV | Real | 143 | 172,27 / 64,49 | 56 / 30 | 33 / 7 |
| Real – MVV | MVV | 102 | 26,05 / 91,63 | 8 / 12 | 1 / 5 |
| Roda – Ajax | Roda | 122 | 50,91 / 85,16 | 10 / 13 | 3 / 6 |
| Roda – Ajax | Ajax | 138 | 113,09 / 72,59 | 30 / 25 | 14 / 9 |
| Roda – Helmond | Roda | 158 | 50,47 / 32,44 | 12 / 10 | 6 / 4 |
| Roda – Helmond | Helmond | 160 | 27,62 / 39,48 | 9 / 8 | 1 / 0 |
| Real – Barcelona | Real | 101 | 165,60 / 165,24 | 30 / 32 | 3 / 5 |
| Real – Barcelona | Barcelona | 106 | 171,54 / 169,40 | 39 / 38 | 4 / 3 |

Meer zoeken is op zichzelf geen bewijs van een betere zet. Tegen Roda zocht Helmond bij de andere inschatting verder en maakte het één doelpunt minder. Bij Barcelona veranderden 52 van de 106 keuzes. Het aantal doelpogingen bleef 54. Het verschil was één doelpunt. De kolom ‘tegen bij eigen beurt’ in de gegevens telt een tegendoelpunt tijdens de beurt van de schutter. De persoonlijke boeking van een eigen doelpunt wordt afzonderlijk getoetst.

### Gedrag bij een gelijke stand en bij een achterstand

Real koos bij gelijke stand tegen Helmond veertien keer voor druk zetten in veertien beurten. Daar zaten twaalf doelpogingen bij. Tegen Barcelona koos Real bij gelijke stand dertig van de dertig keer voor balans. Helmond koos tegen Real vijf keer voor afsluiten en zeven keer voor balans. In het laatste kwart bij achterstand zette Helmond in alle 27 gemeten beurten druk. Daaruit kwamen vier pogingen en twee goals.

Roda koos bij gelijke stand tegen Ajax op 27 van de 40 borden voor afsluiten. Tegen Helmond waren het 65 keer balans en zeven keer druk zetten. Laat in de wedstrijd bij achterstand zette Roda tegen Ajax in alle twintig beurten druk en kwam het tot vijf pogingen. De indeling geeft het plan vóór de keuze. Een aanvallend plan garandeert geen vrij schot. Dezelfde club kan van aanpak wisselen door de tegenstander, de stand en de tijd. De drukwaarde heeft invloed op de keuze, zonder aanpassing aan het schot na loslaten.

### Onafhankelijke controle en grenzen

Bij een eerste proef kreeg de ploeg met vier andere kwaliteiten op 1.485 borden een andere tijdslimiet. Bij zes daarvan was de oorspronkelijke bedenktijd daardoor al voorbij. Alle 48 wedstrijden zijn opnieuw onderzocht met de tijdslimiet die al vastlag toen de beurt begon, net zoals bij een wissel. Geen van de zes borden is weggelaten. De partij zelf en alle eerder vergelijkbare keuzes met de oorspronkelijke kwaliteiten bleven gelijk. Het herlezen zonder nieuwe zoekactie bevestigt de tijd, het wedstrijdplan, de berekening van beide inschattingen, 6.126 uitgevoerde schoten en twee keer overslaan over de vier varianten.

Beurten in één wedstrijd hangen samen. Deze uitsplitsing verklaart wat er op deze borden kon gebeuren. Wie de hele partij anders speelt, krijgt ook andere kansen. Gebruik voor uitslagen de volledige wedstrijdreeksen hierboven. Wat een menselijke speler zelf merkt, vraagt een afzonderlijke speelproef.

```sh
d=docs/meting-3.0/veld/richten
node tools/veldlezen49.mjs "$d/na.jsonl.gz" > lezen.jsonl
gzip -dc "$d/lezen.jsonl.gz" | cmp - lezen.jsonl
python3 -B "$d/veldkeuze.py" | cmp - "$d/lezen.csv"
node tools/veldplan49.mjs "$d/na.jsonl.gz" "$d/lezen.jsonl.gz" | cmp - "$d/veldplan.csv"
python3 -B "$d/plancontrole.py"
```
