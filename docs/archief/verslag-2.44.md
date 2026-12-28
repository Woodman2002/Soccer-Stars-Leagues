# Herkomst en controle van Soccer Stars Leagues 2.46.1

[Zelf beslissen in het spel](keuzes-2.44.md) beschrijft de spelerskant. Deze tekst is bedoeld voor iemand die bedragen, beslissingen of de overdracht wil nalopen.

## Uitgangspunt

De bewaarde basis is 2.43 op `cf67acc8bcc8ad0e503b2cdbffc6aee8900d4dbd`. Het SHA-256 van het originele archief is `be106abda830f303ae6da4ccc634e6a6b2f29a0769b4ec5fa21974844b7b60ff`. De oorspronkelijke nulmeting staat in `3c2fc3d`. De vier bestanden `docs/archief/44/hercontrole-*.md` behandelen de 123 eerdere en 100 aanvullende eisen. De vijf bestanden `docs/archief/44/prioriteit-*.md` beantwoorden de 63 extra vragen en de negen eisen over krediet. De oorspronkelijke rapporttekst en de oude loopbaan per dag waren niet volledig beschikbaar. De eerdere club- en spelersvoorbeelden uit de opdracht, de oude projectdocumentatie en een eigen herberekening zijn daarom onderscheiden.

## Afzonderlijke versies

Op verzoek is de eerdere speelbare versie 2.44 op `804c5a1` afzonderlijk op GitHub bewaard. De zevende poging sloot één seizoen af met 2.252 uitslagen. De wekelijkse herstelkeuze, de kasruimte bij een schikking en de raming van speeltijd vroegen daarna om verbeteringen. Zie de [aanvullende gevallen X64 tot en met X70](44/aanvullend.md) en de [vergelijking met werkelijke opstellingen](44/minutenraming.md). De interne mapnaam `Onderzoek-2.44` en bestaande scriptnamen blijven behouden om de verwijzingen naar de originele meetgegevens geldig te houden. De daaropvolgende versie 2.45 is vóór poging acht onder `5371442` op GitHub bewaard.

Poging acht sloot S1 af en bereikte in het opgeslagen dagboek S2 dag 28. Bij de analyse van S1 bleek dat St. Pauli na de laatste speelronde nog rekening kon houden met de kampioenspremie. De wijzigingen in 2.45.1 betreffen de premie, de overige al bekende verplichtingen, de vooraf vastgelegde trainersopdracht en de weergave van de jaarprognose. De [vergelijkingen X71 tot en met X77](44/aanvullend.md) verwijzen naar de bewaarde begrotingen en bedragen. De bijbehorende proeven staan in `tests/eindstand45.test.mjs`, `tools/slotposten45.mjs` en in de map `controles/plaatsgeld` van de controlebestanden.

Poging negen op bc06e89 bereikte de opening van seizoen 3. De controle op de opgeslagen gegevens wees een bouwproject van Famalicão af. De 4.521 uitslagen van die versie blijven afzonderlijk bewaard. In 2.45.2 zijn de bouwrij en de herkenning van een eerder geannuleerde slotopdracht bij import hersteld. De [aanvullende bevindingen](44/aanvullend.md) behandelen ook de controle van de trainersafspraken, de begroting bij huur en de meldingen voor werkloze trainers. De oude jaarafsluitingen zijn op kopieën opnieuw doorgerekend met tools/slotbouw45.mjs. De oorspronkelijke ongeldige opening is als back-up in Chromium geladen met tests/bouwrij45.py.

Poging tien op 68e9785 eindigde na de opening van seizoen 4. Zie de drie afsluitingen, de bewaarde ochtend op S4 dag 6 en de 6.836 afzonderlijk bewaarde uitslagen in poging10. De oude afkoopprijs woog onvoldoende mee bij een nieuwe aankoop. Bij een tekort aan fitte spelers onderschatte de begroting bovendien het verlies op seizoenkaarten en miste de club een betaalbaar alternatief. De correcties in 2.45.3 zijn afzonderlijk herhaald met eerdere biedingen en de stand van Moreirense op S3 dag 35. De uitkomst van de eerdere loopbaan verandert daarmee niet. De nieuwe toetsing staat in X89 en volgende.

De test start nadat alle uitvoerbare controles op de nieuwe installatie zijn afgerond en `main` op GitHub en de lokale geteste revisie dezelfde commit hebben. De controle staat in `controles/github-start.txt`. Geen van de tien gestopte pogingen levert een stand, speler of uitslag aan een latere carrière.

Poging elf op a07294c omvatte vijf complete seizoenen, met 11.480 uitslagen en 1.360 gecontroleerde clubboeken. De eerste ochtend van seizoen 6 staat in de opgeslagen wereld. Het laatste afzonderlijke herstelpunt is S6 dag 10. De verkoopafweging van niet-ingeschreven clubs, loonbetaling uit bekerprijzen en het voorcontract van De Santis zijn op afzonderlijke kopieën onderzocht. Ook de late belangstelling voor Shane Quinn krijgt een eigen tegenproef. Zie X96–X101, `poging11` en `controles/verkoop45`. De ochtenden blijven apart van de nieuwe carrière.

## Vóór de eindproef

De aangeleverde geschiedenis loopt van de basisversie naar het huidige spel en vervolgens naar de uitwerking van het onderzoek. De geteste spelrevisie staat in `Onderzoek-2.44/controles/spelcommit.txt`. Wijzigingen voor het verslag zijn afzonderlijk te vergelijken met die revisie. Bij de start zijn de afgeleide beoordelingsbestanden, bronnen en meting tegen de opgeslagen controlesommen gecontroleerd. De twee distributiekopieën in de oorspronkelijke werkmap zijn byte voor byte vergeleken.

De volgende opdrachten controleren de installatie vanuit de bronmap.

```bash
python3 tools/build.py --release
python3 tools/build.py --check-release
bash tools/install.sh --test
node --test tests/engine.test.mjs
python3 tools/poort44.py --controle
```

De installatiescriptcontrole van een ontwikkelomgeving vereist de originele Git-geschiedenis en de bijbehorende basisversie. Het bouwen van de distributie werkt afzonderlijk. De logboeken, namen en exacte opdrachten van de extra controles staan in `Onderzoek-2.44/controles`. De map `definitief` bevat de controles bij de geteste bundel. De mapnamen die met `voor-` beginnen horen bij eerdere builds. De extra scripts gebruiken ook de originele basis-ZIP, oudere distributies en afzonderlijke bewaarde momenten uit de afgebroken proeven. Een losse seizoensovergang in een gebeurtenisproef bevat geen volledige extra loopbaan.

## Eén nieuwe wereld

De bewaarde opdracht is `controles/start44.sh`. Alleen in een nieuwe, afzonderlijke map zonder eerdere resultaten kan dezelfde proef opnieuw worden opgezet. Het lezen van de meegeleverde data vereist geen nieuwe simulatie.

```bash
node tools/simulate.mjs --seed 23901 --seasons 10 --half 20 --workers 4 --audit --decisions --observer
```

De invoer 20 gebruikt de bestaande tijdschaal van de motor. Een normale helft duurt 120 seconden. De waarnemer gebruikt een vrije trainer en controleert bij elke stap of alle clubs hun eigen beslissingen houden. De schermclub van de vrije trainer is geen werkgever. Parallelle verwerking geldt voor onafhankelijke wedstrijden. De kalender bepaalt de volgorde waarin het spel de gevolgen verwerkt. De probes voor de volgorde en de waarnemer staan in de controlegegevens.

## Een besluit terugvinden

1. Kies in het HTML-bestand de club en het seizoen. De clubcode blijft dezelfde bij promotie en degradatie. Controleer bij een doorstart eerst de uitspraak en de datum van de nieuwe rechtspersoon.
2. Bekijk bij `clubbeleid-geld44`, `clubbeleid-markt44` en `clubbeleid-veld44` de beschikbare middelen, overwogen spelers en feitelijke inzet. De basis op papier kan afwijken van de vijf die een wedstrijd beginnen.
3. Volg een speler op zijn identificatie in de marktbestanden. Het seizoen van een afspraak kan verschillen van dat van de inschrijving. Een voorcontract dat op dag 0 ingaat telt bij de overgang uit het vorige seizoen. Een aanbeveling, een voorstel en een voltooid contract zijn drie verschillende gebeurtenissen.
4. Raadpleeg in `dist/sim-23901-20` de dagboeken van het seizoen. De bestanden met extensie `.jsonl.gz` kunnen meerdere samengevoegde gzip-delen hebben. Gebruik bijvoorbeeld `gzip.open` in Python en lees regel voor regel. De spelcode bewaart veel geldbedragen in duizenden euro's. De leesbare tabellen gebruiken hele euro's tenzij een andere eenheid is vermeld.
5. Herstelpunten met voorvoegsel `before-` liggen bij de opening, de vroege markt, verdere vaste weekmomenten en vlak vóór de jaarafrekening. Een datum zonder apart herstelpunt kan via de voorgaande stand en de dagboeken worden gevolgd. De logboeken zijn geen kopie van ieder verworpen zoekresultaat. Een overwogen mogelijkheid zonder vastgelegde voorwaarden is geen bewezen aanbod.
6. `after-10.v8` is de originele toestand bij de opening van seizoen 11. De speelbare back-up is het afzonderlijke JSON-gzipbestand. Gebruik in de browser alleen de spelersback-up. Verwerk uitsluitend vertrouwde V8-bestanden met dezelfde Node-versie als de meting.

## Het onderzoek opnieuw opbouwen

Pak de afzonderlijke gegevensarchieven uit met hun mappenstructuur. Elk archief met twee seizoenen bevat `UITLEG.txt`. Maak de meetbestanden daaruit terug met `node herstelpunten45.mjs S1.json /pad/naar/Soccer-Stars-Leagues/dist/sim-23901-20` en pas het nummer per jaar aan. De controle met `--check` in plaats van de doelmap vereist geen wegschrijven van het oorspronkelijke bestand. Gebruik voor dezelfde gzip-uitvoer Node 24.22.3 onder Linux. Er worden geen spelobjecten ingelezen bij het terugzetten. De afzonderlijke Zstandard-reeksen kunnen ook met zstd en een venster van 256 MiB opnieuw worden gelezen volgens de index. Alleen het maken van deze archieven gebruikt het lokale programma zstd. Het spel en de import van seizoen 11 hebben dit niet nodig.

De gegevensmap ligt naast de bronmap. De ruwe dagboeken, jaaropeningen en herstelpunten liggen in de bronmap. De onderstaande opdrachten lezen de uitgepakte gegevens. De nummers 43 in sommige bestandsnamen verwijzen naar de hergebruikte meetmethode. De twee expliciete paden voorkomen vermenging met de basisversie. Handgeschreven beoordelingen en de historische vergelijking zijn als bron meegeleverd.

```bash
d=dist/sim-23901-20
o=../Onderzoek-2.44/data
python3 tools/jaarcontrole44.py
node tools/dossier43.mjs "$d" "$o"
node tools/toernooi44.mjs "$d" "$o"
node tools/plaatsenboek44.mjs "$d" "$o"
node tools/tvboek44.mjs "$d" "$o"
node tools/herstelkopie44.mjs "$d" "$o"
node tools/marktkopie44.mjs "$d" "$o"
python3 tools/clubonderzoek43.py "$d" "$o"
python3 tools/competities43.py "$d" "$o"
python3 tools/markt43.py "$d" "$o"
python3 tools/markt44.py "$d" "$o"
python3 tools/posten44.py "$d" "$o"
python3 tools/economie44.py "$d" "$o"
python3 tools/weekbesluit45.py "$d" "$o"
python3 tools/loopbanen44.py "$d" "$o"
node tools/spelers44.mjs "$d" "$o"
python3 tools/opvolgers44.py "$d" "$o"
python3 tools/jeugdkeuze44.py "$d" "$o"
node tools/fondsboek44.mjs "$d" "$o"
node tools/tvmarkt44.mjs
python3 tools/duels44.py "$d" "$o"
python3 tools/bestuursgeld44.py "$d" "$o"
python3 tools/bestuurskeuzes44.py "$d" "$o"
python3 tools/bestuursveld44.py "$d" "$o"
python3 tools/marktgevolgen44.py "$d" "$o"
for y in {1..10}; do
  python3 ../Onderzoek-2.44/controles/jaar-herhaling.py "$d" "$y" > "../Onderzoek-2.44/controles/herhalingen-S$y.json"
done
python3 tools/biedhistorie44.py
python3 tools/verslag44.py
python3 tools/rapporttest44.py ../Soccer-Stars-Leagues-2.46.1-Onderzoek.html
```

Voor de zelfstandige HTML-uitgave gebruikt het project Python, Pandoc en de sjablonen in `tools/verslag44.*`. Het resultaat kan lokaal worden geopend. CSV-bestanden gebruiken een puntkomma als scheidingsteken. Afzonderlijke tabellen worden pas bij openen door de browser uitgepakt. De mobiele controle gebruikt Chromium en Playwright met aanraakbediening.

## Welke datum hoort bij het besluit?

Een betaalrisico in het marktlog hoort bij de datum van afweging. Bij jeugd is de antwoorddatum vaak later. De koppeling in marktgevolgen44 gebruikt de laatste geldige bieding en controleert het antwoord en de ondertekening. Bij iedere nieuwe toets na een afwijzing bevat het spelerslog ook de toen geldende loonindicatie. Een sportief positief oordeel over een jeugdspeler onder de 70 is afzonderlijk zichtbaar om een latere financiële afweging te kunnen verklaren.

De dagstand in het financiële dagboek hoort bij het einde van de dagelijkse spelhandelingen. De eerdere zitting blijft afzonderlijk geregistreerd voor clubs met een probleem. Een herstelde club kan diezelfde dag nog een verkoop of andere boeking hebben. De sluiting van het jaar en de opening erna zijn afzonderlijke meetmomenten. De cijfers van de zes afgebroken proeven staan los van de uiteindelijke cijfers. Onder meer waarnemerkopie44, herstelcasus44 en jeugddruk44 gebruiken momentopnamen uit de vijfde poging. De vergelijking van de jeugdbiedingen en voorcontracten na een weigering gebruikt de zesde poging.

### Licenties in 2.46

De controle van de spelwerking na poging elf is gevolgd door een volledige controle van de samengevoegde versie. De interne tussenbouw 2.45.4 is geen afzonderlijke carrière. De wijzigingen daartussen zijn beperkt tot de bediening, teksten, vormgeving, tests, documentatie en het versienummer. De bouwbestanden voor wereld en wedstrijden hebben dezelfde SHA-256. Zie X102–105 voor de toetsbare verschillen op het scherm. De browserproef controleert onder meer twee samenvallende maatregelen en de route vanaf de agenda bij verschillende schermformaten. De proeven meten geen leesbegrip bij echte spelers.

### Gelijke toegang tot huur in 2.46.1

De reeds gepubliceerde 2.46 is de basis van de correctie. De huurder krijgt een eigen toets op mogelijke wedstrijden. De verhuurder blijft benaderbaar zolang die over het contract mag beslissen. De afhandeling vraagt opnieuw om geld, toestemming en een plaats in de selectie. Zie X108, de acht voorbeelden in tests/huurdeelname46.test.mjs en de logs in controles/huur46. De oorspronkelijke tussenstanden staan bij poging 12 en tellen niet mee bij de uitkomsten van de nieuwe carrière.
