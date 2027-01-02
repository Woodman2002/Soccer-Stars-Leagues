# Wie speelt er na een wisseling in de selectie?

## Wat is gemeten

Dit zijn twee afzonderlijke metingen met dezelfde startwaarde 23901, 272 clubs en normale wedstrijdverwerking met 20 per helft. De manager is werkloos. De proeven gebruiken verschillende versies van de motor. Ze tellen daarom niet als twee onafhankelijke lotingen.

* Proef 121, worker `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`, seizoen 1 en 2 tot en met de opening van 3.
* Proef 68, worker `d4ede470668f3ab5aa01de540b22fe5dcb7bcd2855ff663a388a206de0d6de79`, seizoen 1 tot en met 4 en de opening van 5. Deze eerdere variant heeft een langer vervolg.

De tellingen beschrijven de motoren in die proeven. De gewijzigde koopafweging is hier nog niet in verwerkt. De proef met een eigenaar van MVV is een afzonderlijke kopie.

**Terugvinden en controleren.** Gebruik een bronmap uit `tools/simulate.mjs --audit --observer --decisions --compact`, met bijbehorend `../site`, de meetstanden en seizoensbestanden. Zet in de volgende opdrachten `bron` op die bronmap, `uit` op een eigen map per proef en `n` op het laatste volledig verwerkte seizoen. Gebruik dezelfde Node-versie als de opgeslagen werelden. De controle stopt bij ontbrekende standen of verschillende motoren.

```bash
node tools/selectiepunten11.mjs "$bron" "$uit" "$n"
python3 tools/selecties11.py "$bron" "$uit" "$n"
python3 tests/selectiemeting11.py "$bron" "$uit" "$n"
python3 tools/selectiegebruik11.py "$uit"
```

De programma's gebruiken de werkelijke speler-ID, de waargenomen club en de datum. Ze schrijven gecomprimeerde bestanden buiten de meetwereld. De opstellingsgegevens vormen één regel per speler en clubwedstrijd, inclusief de afwezigen. Een clubwedstrijd telt per team. Alleen daadwerkelijk gespeelde clubduels zijn opgenomen. Een interland is geen extra wedstrijd van de club. Bij een noodgedwongen ondertal kan de som van de minuten lager zijn dan vijf hele wedstrijden. De meting controleert dan of er een geregistreerde blessure zonder vervanger is. De wedstrijdminuten worden onafhankelijk opgeteld en vergeleken met de jaarboeken, op minder dan 0,001 minuut na.

## Inschrijving en jaarwisseling

De telling op dag 17 gebruikt twee momenten. De eerste is de ochtendraming van de afgesproken speelrechten, de tweede de inschrijving na de besluiten van die dag. Eén verhuur verandert de beide clubs. Er verandert dan niets aan het aantal spelers in de hele wereld.

| Proef en seizoen | Verwacht in de ochtend | Ontbreken bij die club | Toegevoegd | Ingeschreven | Op het slot | Volgende opening |
|---|---:|---:|---:|---:|---:|---:|
| 121 · 1 | 2.477 | 7 | 6 | 2.476 | 2.620 | 2.603 |
| 121 · 2 | 2.675 | 11 | 9 | 2.673 | 2.742 | 2.672 |
| 68 · 1 | 2.477 | 7 | 6 | 2.476 | 2.623 | 2.597 |
| 68 · 2 | 2.669 | 12 | 10 | 2.667 | 2.753 | 2.685 |
| 68 · 3 | 2.762 | 15 | 14 | 2.761 | 2.868 | 2.701 |
| 68 · 4 | 2.768 | 11 | 12 | 2.769 | 2.923 | 2.680 |

Elke rij volgt uit de leden van de twee verzamelingen per club. Terugkeer uit huur en een andere werkgever worden afzonderlijk bijgehouden. Het slot en de volgende opening zijn nieuwe tellingen na eventuele mutaties. De kolommen tellen geregistreerde contracten, inclusief een tijdelijk geblesseerde. Zo telt proef 68 in S2 bij de inschrijving 2.667 spelers, van wie 2.666 direct inzetbaar. Zie `inschrijving.csv.gz` voor de namen van de clubs en de nummers van de spelers en `aansluiting.csv.gz` voor de individuele rechten op de drie momenten.

**V-2.04.** Op S1 dag 17 verwachten FC Twente en FC Groningen ieder tien spelers. Groningen huurt die dag Tyrone Fer (`pkgm65k-3`) voor € 255.000. Twente schrijft negen spelers in en Groningen elf. Fer speelt in beide proeven zestien keer vanaf het begin en keert bij de nieuwe opening terug. In proef 121 gaat het om 1.411,76 minuten. In de eerdere proef 68 zijn het 1.437,65. De voorspelling kon die ochtend de nieuwe huurovereenkomst nog niet meetellen.

**H-037.** In de [historische dossiers](meting-3.0/AE.md) gaat Juve Stabia van acht naar één, met het voorcontract van De Santis en zes andere vertrekken. Boavista gaat juist van vijf naar negen met vier korte contracten en verkoopt later voor € 7.000 en € 4.000. Bordeaux begon al onder vijf en kende geen uitspraak in S7. Bij Eupen zijn 1.573 begrotingsafwijzingen op 1.866 beoordelingen verdeeld over 256 kandidaten. Het verschil tussen € 603.460 loon en € 296.649 jaarlijkse ruimte bedraagt € 306.811. De toenmalige kas van € 201.824 is eenmalig beschikbaar. De oorspronkelijke volgorde van de afzonderlijke onderhandelingen ontbreekt. Zie ook [de grenzen van die reconstructie](archief/planning-2.43.md).

In beide nu gelezen proeven schrijft Brest zeven spelers in. Het contract van Mina, Petit en Legrand loopt dat seizoen af. Alle drie spelen bij de opening van S2 elders. In 121 gaan twee naar andere speelbare clubs en één naar de buitenlandse werkgever in Zuid-Afrika. In 68 gaat één naar een andere speelbare club en twee naar een buitenlandse werkgever. De vier overgebleven spelers zijn dus dezelfde, de nieuwe werkgevers verschillen. Tot en met dag 6 verhuurt Brest Richard, Einarsson en Pedersen. Op dat moment blijft alleen Lambert over. De club komt in 121 terug op negen door één eigen jeugdcontract, vijf transfervrije contracten en twee inkomende huurovereenkomsten. De laatste aanwinst is Julien De Backer, die op dag 17 alsnog tekent. De ochtendraming is dan acht. Bij proef 68 tekenen drie eigen talenten, vier transfervrije spelers en één huurling. In beide gevallen komt de bezetting tot stand via concrete overeenkomsten.

**H-012 en H-030.** De [brontabel met zeventien eerste uitspraken](meting-3.0/overgang/README.md) bevestigt per club de stap van dag 172 naar de jaaropening. Van 123 spelers werden er 61 vrij, tien tekenden elders en drie stopten. Er kwam bij de overgang niemand bij en er bleven 49 spelers. De 74 vertrekkers bestonden uit 65 van de 75 aanvankelijk aflopende contracten en negen van de tien tussentijdse aanwinsten. De eerdere zeven verkopen zaten al in de stand van 123. De volledige spelersnummers ontbreken voor de oude proef.

De nieuwe meting maakt die uitsplitsing wél. In 121 S1 zijn er bijvoorbeeld 284 aflopende eigen contracten op de inschrijfdag. Op het seizoensslot zitten er 251 nog bij dezelfde club, 139 daarvan ook bij de nieuwe opening. Van de 33 anderen is er één bij de opening terug. Daarnaast staan bij het slot 406 spelers bij een club waar ze op de inschrijfdag niet stonden, van wie 316 ook bij de volgende opening. Een tussentijdse komst die vóór het slot weer eindigt staat alleen in de mutaties. De controle weigert een dubbel geregistreerde speler en controleert dat een verdwenen actieve speler een volgende registratie heeft, zo nodig als gestopt. De zeven nieuwe spelers bij de doorstart van Boavista in 68 komen uit de proeftraining van de nieuwe rechtspersoon. De eerdere club had bij de afwikkeling geen spelers meer.

## Wie kwam er op het veld?

### 192 en H-M08

De volgorde hieronder is de actuele spelerssterkte van de geregistreerde groep vóór het duel. Bij gelijke waarden geeft de registratievolgorde de doorslag voor deze telling. De trainer kan een ander opstellen. Een speler die alleen inviel telt mee bij inzet. Er is geen vaste norm voor het aantal minuten.

| Proef | Rang | Waarnemingen | Inzetbaar | Basis | Ingezet | Blessure | Landenploeg | Minuten |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 121 | 5 | 8.558 | 8.490 | 6.529 | 8.020 | 34 | 34 | 591.489,4 |
| 121 | 6 | 8.558 | 8.521 | 2.187 | 5.069 | 20 | 17 | 227.788,2 |
| 121 | 7 | 8.558 | 8.528 | 662 | 2.044 | 16 | 14 | 68.001,4 |
| 68 | 5 | 17.254 | 17.061 | 13.241 | 16.032 | 71 | 122 | 1.186.668,6 |
| 68 | 6 | 17.203 | 17.105 | 4.318 | 10.407 | 29 | 69 | 462.498,1 |
| 68 | 7 | 17.198 | 17.105 | 1.538 | 4.544 | 23 | 70 | 157.423,5 |

In proef 68 ontbrak op 51 clubwedstrijden een zesde en op 56 een zevende speler. Afwezigheid van een bestaande speler staat daar los van. De twee reeksen telden respectievelijk één en twee gevallen met een blessure zonder vervanger. Geen reglementaire uitslagen in de opstellingsbron. Een gemiste inschrijving kan leiden tot helemaal geen ingeroosterde competitie.

Voor huurders op de plaatsen 5, 6 en 7 worden in proef 121 respectievelijk 817, 590 en 234 clubwedstrijden waargenomen. Van de 64 op dag 27 actieve huurperiodes met een eerdere terugkeerdatum werd de speler daarna in alle 64 gevallen in een clubduel van zijn eigenaar geregistreerd en geen enkele keer opnieuw bij de huurder. Registratie omvat ook bank en afwezigheid. In proef 68 geldt dit voor 178 van 178. Bij de overige 473 huurperiodes op de meetdag in 121 is de werkgever op de volgende opening 467 keer de eigenaar, drie keer de huurder en drie keer een andere club. De bestemming is zonder de overeenkomst geen bewijs van een koopoptie.

### 11-20 en H-C05

De regels in `mutaties.csv.gz` bevatten per wijziging de oude en nieuwe plaats, leeftijd, eigenaar, brutoweekloon, contractsduur, eventuele transfersom, laatste rol en tevredenheid, een verzoek, minuten en een eventuele verkoop door dezelfde eigenaar. Dezelfde speler kan bij meerdere wijzigingen terugkomen. Tel die minuten dus niet bij elkaar op. De eerste periode loopt tot de eerstvolgende uitdiensttreding of uitleenbeurt. Een verkoop kan later volgen, ook na een verhuur. Tevredenheid komt van het dichtstbijzijnde beschikbare meetpunt vóór de wissel en de laatste waarneming erna in die periode. Ook resultaten, gesprekken, loon en andere omstandigheden kunnen deze beïnvloeden.

De strengere vergelijking gebruikt één aanwinst tegelijk, geen gelijktijdig vertrek of waardeverandering, geen gedeelde vijfde plaats en geen terugkerende huurling. Daarna wordt gekeken wie van vijf naar zes ging, ook als die speler in werkelijkheid blijft starten. De lijst `wissels.csv.gz` verwijst per groepsnummer naar de volledige spelersgegevens en volgt de aanwezige spelers van maximaal twintig jaar met hun eigen minuten.

| Waarneming | 121 | 68 |
|---|---:|---:|
| Verschoven van vijf naar zes | 403 | 860 |
| Daarvan met een latere wedstrijd bij de club | 323 | 702 |
| Daarvan met jongere van maximaal twintig jaar in de eerdere groep | 235 | 502 |
| Met latere wedstrijd en latere verkoop | 41 | 171 |
| Geen minuten ondanks inzetbaarheid | 47 | 72 |
| Tevredenheid vóór en na bekend bij de gevolgde groep | 309 | 653 |
| Daarvan gedaald | 253 | 519 |
| Mediane verandering op de tevredenheidsschaal | −23 | −22 |

Bij alle 323 respectievelijk 702 waarnemingen met een vervolgwedstrijd is ook het latere loon bekend. Een afzonderlijke spelerskaart en het rolgesprek verklaren de wijziging vanuit de huidige concurrentie, wat afgesproken is en hoeveel inzet nog haalbaar lijkt. Zie ook [het rolgesprek en de schermproef](rolgesprek-3.0.md). Die inschatting is geen garantie op minuten.

Een concreet voorbeeld uit 121 is de komst van Destiny Ricci op de openingsdag van FC Dordrecht. Hij komt transfervrij, verdient € 986 per week en staat tweede in sterkte. Hij start in alle 35 gevolgde duels. Thijs Vos (€ 282 per week) gaat van vijf naar zes. In de zestien volgende duels krijgt hij geen minuten, zijn tevredenheid daalt van 66 naar 36 en zijn verkoop op S2 dag 3 brengt € 51.000 op. Ferdinand Ramdin is zeventien, verdient € 67 en schuift van negen naar tien. Ook hij speelt nog geen minuut in de 35 gevolgde wedstrijden. Meer jonge spelers onder contract betekent hier geen extra speeltijd. Bij de eerdere versie 68 kreeg Vos na diezelfde eerste wijziging 218,34 minuten en werd hij voor € 60.000 verkocht.

Na een enkel vertrek uit de vijf, zonder gedeelde grens of gelijktijdige andere mutatie, schuift in 121 de nummer zes 92 keer op, waarvan 64 keer gevolgd door een basisplek. In 68 zijn het 256 en 191. Bij Sassuolo is de negentienjarige Seppe Michiels op S1 dag 171 in proef 68 voor € 6.735.000 verkocht. Rodrigo Díaz stijgt van zes naar vijf, krijgt twee basisbeurten in vijftien duels en wordt later voor € 927.000 verkocht. Het gemiddelde van de beste vijf daalt bij het eerste vertrek met 2,2 punten. De rangorde voorspelt dus niet de definitieve opstelling.

In 68 komen 239 waargenomen aanvragen binnen in 96 clubjaren na promotie. De registratie kan meerdere aanvragen voor dezelfde speler bevatten. Na de promotie van Nantes van 3 naar 2 liggen voor de achttienjarige Christ Tuanzebe twee biedingen van € 408.000 en € 458.000. Hij vertrekt op S2 dag 3 voor het tweede bedrag. Bij Raphaël Mendy wijst de verkoper op S2 dag 169 een bod van € 1.141.000 af.

Met `node tools/vrijwillig11.mjs "$bron68" c32 2 2` is de keuze bovendien onder menselijke zeggenschap getoetst. Alleen voor deze kopie van S2 dag 0 is privévermogen toegevoegd om een belang van 51% in de gepromoveerde club MVV te kunnen kopen. De verkoper ontvangt € 797.000 en de clubkas blijft gelijk. Het bod van Boavista van € 75.000 op Jens Kok ontstaat via de gewone markt. Bij weigeren blijven de acht spelers en beide kassen gelijk. Bij accepteren gaat Kok naar Boavista, blijven er zeven spelers over en stijgt de kas van MVV met € 75.000. De koper betaalt hetzelfde bedrag. Dit is een afzonderlijke beslisproef, zonder bewijsclaim over de normale bereikbaarheid van het privévermogen.

### V-3.02

Per land worden de twee sterkste clubs uit de hoogste klasse bij opening gevolgd. Bij een gedeelde waarde op de grens tellen alle gelijken mee. Het criterium is het gemiddelde van de vijf hoogste beoordelingen. De vergelijking loopt tot de afsluiting van dat seizoen. Gehuurde en verhuurde spelers tellen bij de club waar ze op dat moment ingeschreven staan.

Bij 11 van de 32 clubjaren in 121 ontbreekt bij het slot ten minste één van de vijf oorspronkelijke spelers. In negen van deze elf gevallen staat een nieuwe speler direct in de vijf. Zeven clubs sluiten met een hogere waarde, vier met een lagere. Zo gaat Club Brugge in S1 van 78,0 naar 80,8 en in S2 van 79,6 naar 79,0. In proef 68 gaat het om 26 van 64 clubjaren. Daarvan hebben 22 een nieuwe speler in de vijf en worden er 19 sterker, twee blijven gelijk en vijf worden zwakker. De vergelijking toont vervanging én achteruitgang. Ook ontwikkeling van de zittende spelers kan het gemiddelde veranderen.

## Leeftijden, debuten en eerdere ervaring

### H-097

De directe importproef H13 sorteert bij gelijke sterkte op spelersnummer. Die grens verschilt licht van de doorlopende meting met de oorspronkelijke registratievolgorde. Onderstaande vier groepen komen uit de importproef. Het verleden is de geschatte ervaring bij aanmaak. Een oude opslag zonder die schatting krijgt geen fictief aantal gespeelde minuten.

| Start en groep | Personen | Jonger dan 21 | Gemiddelde leeftijd | Eén, twee, drie en vier resterende jaren | Bereik eerdere minuten |
|---|---:|---:|---:|---|---:|
| 2.46.1 eerste vijf | 1.360 | 130 | 26,82 | 481, 414, 315, 150 | 0–23.957 |
| 2.46.1 daarachter | 1.088 | 223 | 25,50 | 445, 365, 221, 57 | 0–22.484 |
| 3.0 eerste vijf | 1.360 | 126 | 26,83 | 457, 420, 319, 164 | 0–25.371 |
| 3.0 daarachter | 1.037 | 217 | 25,23 | 399, 343, 217, 78 | 0–27.288 |

De eerste vijf, overige spelers, leeftijd, resterende jaren, beoordeling en het bekende of ontbrekende speelverleden blijven na export en import per persoon gelijk. H9 toetst afzonderlijk de buitenlandse jaarregistratie. In V8 kunnen spelers op dezelfde leeftijd en met gelijke aanleg en inzet zich verschillend ontwikkelen. De testreeksen zijn uitgevoerd op de werkversie met de bijgewerkte begroting.

```bash
node --test --test-concurrency=1 --test-name-pattern='^H9 |^H13 |^V8 ' tests/hercontrole-spelers44.test.mjs tests/prioriteit-spelers44.test.mjs
node --test --test-concurrency=1 tests/retirement42.test.mjs tests/generation-audit.test.mjs
```

Vier en zeven tests geslaagd. De toetsen op het einde van een loopbaan omvatten een speler met een stopbesluit en recht op tekengeld, een veranderende inschatting na meer speelminuten en een tijdelijk contract. Overgangen van jeugd, vrije spelers en buitenlands personeel tellen apart.

### H-067 en H-P01

Bij aanvang zijn er 2.397 spelers van 17 tot en met 41 jaar bij de speelbare clubs, gemiddeld 26,14. In de doorlopende meting zijn de eerste vijf gemiddeld 26,88 jaar met 2,14 contractjaren. De nummers zes en zeven zijn 25,46 met 1,98 contractjaren en de verdere groep is 24,84 met 1,97. De mediane eerdere ervaring bedraagt 3.528, 2.169 en 1.932 minuten. Respectievelijk 169, 94 en 99 spelers beginnen zonder zulke minuten. Van deze oorspronkelijke groep startten in 121 in de eerste twee jaren 1.824 spelers minstens eenmaal, 118 vielen alleen in en 455 hadden nog geen minuten bij een speelbare club. In 68 over vier jaren leveren die groepen 1.954, 94 en 349 op.

De volgende tabel volgt alleen eerste contracten bij speelbare clubs vanaf de bevestigde contractdag. De duur per groep verschilt. Een speler kan nog debuteren na de laatste meting. Een speler met alleen buitenlandse inzet heeft hier nog geen waargenomen binnenlandse minuten.

| Proef | Eerste contract | Aantal | Leeftijd bij ondertekening | Gemiddeld | Ooit gestart | Alleen ingevallen | Geen binnenlandse minuten | Gestopt |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 121 | S1 | 192 | 17–20 | 18,16 | 138 | 10 | 44 | 0 |
| 121 | S2 | 156 | 17–20 | 18,52 | 51 | 5 | 100 | 0 |
| 68 | S1 | 197 | 17–20 | 18,14 | 171 | 8 | 18 | 1 |
| 68 | S2 | 163 | 17–21 | 18,56 | 108 | 6 | 49 | 0 |
| 68 | S3 | 131 | 17–21 | 18,69 | 73 | 4 | 54 | 0 |
| 68 | S4 | 149 | 17–21 | 18,89 | 60 | 8 | 81 | 0 |

De clubopstellingen van proef 121 sluiten aan op de minuten bij 5.257 spelersjaren met een opstelling in een bestand van 8.615 spelersjaren. Bij 68 gaat het om 11.049 van 17.975. Een ongebruikte speler kan met nul minuten in het jaarboek staan. Per transferdatum, speler, nieuwe club en prijs zijn in 121 alle 1.300 marktaankomsten bij speelbare clubs aangesloten. In 68 zijn het 3.347. Een genomen koopoptie van een zittende huurling is geen tweede komst. De 3.109 en 7.133 selectiewijzigingen omvatten ook andere routes en de volgende jaaropening.

Inclusief eerste contracten elders sluiten de contractdag en werkgever tussen de onafhankelijke waarnemingen bij 376 respectievelijk 716 ondertekeningen aan. De leeftijd is die op de werkelijke ondertekeningsdag, met een afzonderlijke controle op de geboortedag. Voor 121 zijn 207 binnenlandse debuten uit deze opleidingsgroepen vastgesteld, ook voor wie eerst buiten het speelbare gebied tekende. De debuutleeftijden lopen van 17 tot 21. Voor 68 gaat het om 441 van 17 tot 23. De leeftijd, club en dag van het eerste duel met minuten zijn onafhankelijk gecontroleerd in de opstellingen en het spelerslogboek.

Bij de oudere proef 68 zijn van de 2.397 oorspronkelijke clubspelers 346 gestopt, tussen 23 en 41 jaar. Van de daarna bij speelbare clubs gecontracteerde opleidingsgroepen is er één gestopt. Javier González debuteert als zeventienjarige voor Racing Santander, komt via Rennes en Union SG onder meer uit voor Dender en maakt in totaal 2.383,65 minuten in 32 binnenlandse duels. In S4 volgt ook buitenlandse inzet. Bij de afsluiting valt het lot van 0,00508% onder de berekende stopkans van 0,01638%. Hij stopt op zijn 21e. `node tools/vroegestop11.mjs "$bron68" 4 pebeqnx-3` herhaalt de jaarwisseling en vergelijkt de volledige loopbaanregel met de bewaarde uitkomst. Het meetprogramma verandert de trekking niet.

Er zijn weinig volledige jeugdloopbanen. De zeven eerdere gevallen op 1.888 pensioneringen zijn een andere meetgroep. Een algemene pensioenleeftijd van opgeleide spelers volgt noch daaruit noch uit deze tussentijdse metingen. De jongste lichting heeft bovendien veel minder kans gehad om al in te vallen dan de eerste. Er is geen vaste leeftijdsverdeling opgelegd.
