# Van een volger naar een bod

Deze controle hoort bij opdracht 12-29. De opdracht noemt 69 van 76 spelers met andere belangstelling en 58 ondertekeningen op dezelfde dag zonder tweede bod. In de eerste historische bijlage staan 42 van 448 onderzochte eindbeslissingen met meerdere bieders. In de tweede staat een andere telling van 179 aanwinsten zonder tweede geregistreerd bod onder de 234 die de eigen vijf van een van 39 clubs bereikten. Dezelfde noemer of een herleidbare spelerslijst voor de 76 ontbreekt. De controles hieronder houden de groepen uit elkaar.

## De bronversies

- De opdracht staat in het aangeleverde Word-bestand in de rij 12-29. De bijlagen zijn Onderzoek-2.41.html en SSL-2.42AE-Overdracht.md.
- In bron/bron.txt staan per vroegere uitgave commit, naam van het publicatiebestand en de volledige SHA-256 van het bestand en van de carrièremotor erin. De twee vroegste 2.42-versies zijn de meting vóór en na een extra terugmelding aan belangstellende clubs. Het bijbehorende voorbeeld staat in a654648 bij docs/verslag-2.42.md, regel 23, en tests/free-agent42.test.mjs. De oorspronkelijke spelers staan in de latere tests/free-fixture42.mjs.
- De volgende metingen zijn H, met een gezamenlijke beslisdatum, O, vóór de herziening van de berekening van de vrije startmarkt, en de laatste AE. O is herkenbaar aan de SHA-256 die b58cfbc in tests/openingO42.mjs noemt. AE heeft de SHA-256 van de overdracht.
- De controle van de actuele afhandeling gebruikt het apart geteste publicatiebestand van proef 310. De twee invoerbestanden voor deze proef staan in src/bundles.json en tests/free-fixture42.mjs van de gebruikte versie. Dit is een afzonderlijke controle van een eerder voorbeeld met de destijds bekende vrije spelers.

## Wanneer meldt een club zich opnieuw?

De opstelling uit de historische test springt naar dag 51. Dit is een gecontroleerde vergelijking. De wereld is niet eerst in 51 stappen doorgerekend. PSV biedt een contract aan Finn Singh. Feyenoord volgt hem. De gewone zoekopdracht staat in beide oude versies op die dag uit.

In de eerste ZIP 6ec28b8 beoordeelt Feyenoord hem niet opnieuw. In a654648 krijgt Feyenoord bij een uitvoerbaar PSV-bod één uitnodiging en bekijkt het hem eenmaal. Het komt niet tot een eigen contractberekening of bod. Als de belangstelling verlopen is, het salaris ontoereikend is, de koper geen middelen heeft of een bod ontbreekt, volgt geen terugmelding. Iedere rij heeft na de zoekronde dezelfde volledige wereldhash als een afzonderlijke herhaling zonder de teller.

Bij proef 310 is er op deze dag ook al een reden om de markt te bekijken door de aflopende contracten. Daarom meet het script zowel de echte uitgangssituatie met de historische kandidaten als een tweede kopie waarin de contracten bij Feyenoord nog drie jaar lopen. Deze tweede keuze volgt uitsluitend de bestaande regressieproef die de terugmelding afzonderlijk meet. De prijs, de keuzes van clubs en speler en de reactie zijn niet ingevuld. Het script registreert per situatie de gewone zoekintentie, de uitnodiging, de beoordeling, een eventuele contractberekening, het voorlopige akkoord en de daadwerkelijke indiening.

Bij proef 310 heeft Feyenoord in beide varianten met een lopend contact én uitvoerbaar PSV-bod één herbeoordeling en één geslaagde eerste contractberekening, gevolgd door nul ingediende biedingen. De vier overige situaties leveren bij beide zoekinstellingen nul uitnodigingen op. Alle twintig doorlopen over de drie speluitgaven zijn nogmaals zonder meetcode uitgevoerd. De volledige wereld is iedere keer bij vergelijking gelijk.

## Wat de eerste seizoenen van 2.41 uitsluiten

Voor de zeven afgesloten seizoenen van 23901 staan alle geregistreerde transfervrije overgangen en de beide vroege vrijelijsten in bewijs/vensters241.jsonl. De opgeslagen foto is van dag 28. Voor de vergelijking tot en met dag 26 wordt de registratiedag zelf gebruikt. De ondertekeningen op dag 27 zijn afzonderlijk herkenbaar aan het verschil. De eigenlijke 2.41-meting is voortgezet vanuit de oorspronkelijke spellenwereld en betreft 272 clubs.

| Jaar | Vrij bij opening | Ander werk t/m dag 26 | Op dag 28 bij een club | Vrije overstappen hele jaar | Bij de 39 clubs | Bij volgende opening in eerste vijf plaatsen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 64 | 39 | 40 | 55 | 9 | 7 |
| 2 | 173 | 38 | 39 | 91 | 19 | 14 |
| 3 | 257 | 48 | 50 | 119 | 19 | 12 |
| 4 | 402 | 90 | 90 | 177 | 18 | 16 |
| 5 | 518 | 131 | 131 | 236 | 30 | 22 |
| 6 | 501 | 113 | 115 | 214 | 31 | 24 |
| 7 | 491 | 118 | 118 | 244 | 41 | 28 |

Dit zijn de 39 clubs die bij de eerste opening minder dan 55 scoorden op hun beste vijf. Bij een gelijke waardering blijft de volgorde van de openingsfoto behouden. In jaar vijf betreft één aanwinst een onvolledige selectie bij de volgende opening. In jaar zeven zijn het er twee. Een meetpunt bij de volgende opening bewijst geen basisplaats in gespeelde wedstrijden.

Om de telling van de eerste twee zomers verder te onderzoeken volgt terug241.mjs precies die vensters. De eerste wereld wordt met de oorspronkelijke 2.41-motor opgebouwd. De tweede begint bij de bewaarde opening onmiddellijk na seizoen 1. De controle gebruikt de bestaande hoofdproef zonder de extra vastlegging van marktbesluiten. Van iedere transactie tot en met dag 26 moeten de registratiedag, identiteit, betrokken clubs, transactiesoort, prijs en overige opgeslagen velden in dezelfde volgorde overeenkomen. Daarna worden de daadwerkelijk ondertekende vrije contracten afzonderlijk vergeleken. Dit is een controle van de transacties. De meting over 2.41 gebruikt geen volledige wereldhash van de oorspronkelijke stand op dag 27, aangezien die stand niet werd opgeslagen.

In jaar 1 en 2 zijn alle 469 en 525 transactieregels van de zomer zonder één verschil in dezelfde volgorde gekoppeld. Van de 39 vrijen met een contract hadden er 35 een andere volger, 34 al vóór hun keuze. Dertien hadden een andere indiener, maar bij negen was er nog een ander geldig bod. Achttien spelers tekenden direct zonder andere indiener. Bij 13 van hen had een andere club hen op een eerdere dag gevolgd. Bij 12 was zo'n eerder contact nog actief bij indiening. De tweede zomer telt 38 contracten, waarvan 24 direct zonder andere indiener. In de eerste twee zomers hadden 66 van 77 verschillende personen belangstelling van minstens één andere club. Voor 62 was die er al vóór de keuze. Er waren 42 snelle ondertekeningen zonder tweede indiener. Bij 16 was er ten minste één andere indiener en bij 10 was ten minste één ander bod in de laatste ronde geldig. De oude 69 van 76 met 58 snelle keuzes is hiermee niet teruggevonden.

Een concreet verschil is Luca Kaiser. FC Volendam bood op dag 0 € 3.081 per week. Stoke City bood op dag 1 € 2.959. Op dag 2 slaagde alleen de eindcontrole van Stoke City. Het verschil in loon alleen is hier onvoldoende om de keuze te verklaren. De waarneming legt geen oorzaak vast voor de ongeldigheid van het Volendamse bod. Ook bij Lisandro Palacios, Rayan Girard en Jordan Morel verviel het eerste aanbod in de definitieve vergelijking.

Het afzonderlijke script snel241.mjs reconstrueert de oude afweging van geduld, ambitie en het aantal nog actieve andere contacten bij het eerste voorstel. Daarvoor gebruikt het de oorspronkelijke leeftijd en de normale verjaardagsfunctie. Bij alle 77 dossiers uit beide zomers klopt de voorspelde keuze voor wel of geen wachtrij. Twee spelers kregen pas op dag 26 een eerste bod. Voor Mattéo Fofana was de uitkomst van de eigen afweging al direct tekenen. Rafael Leite had vijf andere actieve volgers en zou op grond van zijn eigen afweging willen wachten. In 2.41 viel die mogelijkheid voor een vrije speler op dag 26 weg. Hij tekende bij RKC Waalwijk. Vanaf a654648 maakt de kalender deze uitzondering op de zomergrens alleen voor gebonden spelers. Daarmee is bij een concrete speler de betekenis van de regel zichtbaar. Hoe hij onder alle overige gewijzigde omstandigheden zou kiezen staat niet vast.

## Wat de andere proeven meten

De langere proef gebruikt telkens dezelfde startwaarde 23901, PSV als eigen club, twintig beurten per helft en de normale computerkeuzes uit de betreffende ZIP. Alleen de eerste ondertekening uiterlijk op dag 26 van ieder bij de opening vrij persoon telt mee. Een terugkeer na de eerste overeenkomst komt niet in deze telling. De vroege versies hebben elk 64 beginspelers. H en O hebben er elk 135 en AE 100. Twee gelijke aantallen betekenen nog geen gelijke contracten of beslissingen.

Er is een losse doorloop zonder meetcode. Het instrument in observer.mjs leest waarden op de plaats waar ze in de simulatie ontstaan en roept de oorspronkelijke keuze één keer aan. De spelbestanden op schijf blijven intact. De vastgelegde wereld bij het begin en na dag 13 en 26 moet per versie dezelfde SHA-256 opleveren als de volledige wereld zonder meetcode. Voor iedere ondertekening worden de nieuwe werkgever en de dag vergeleken met de boeking in de spelershistorie. Alleen een rij met vergelijking waar is aan de herhaling getoetst.

Elke persoon heeft een eigen volgorde van records. Een volgnummer beschrijft de verwerkingsvolgorde binnen de motor. Dat is geen bewijs dat een club die technisch later wordt verwerkt al van de voorstellen van dezelfde dag kon weten.

| Code | Waarneming |
| --- | --- |
| f | De zoekactie heeft de belangstelling echt opgeslagen. De einddag hoort erbij en is inclusief. |
| c | De club kwam in de uitnodigingen voor herbeoordeling. De uitnodiging is geen loonvoorstel en bewijst nog geen reactie. |
| a of x | Berekening van persoonlijke voorwaarden bij een club in het spel of bij een externe werkgever. Ook een positieve berekening kan worden opgevolgd door een andere keuze. |
| b | Het aanbod kwam werkelijk bij de speler. Een direct akkoord kan zonder wachtrij worden gesloten. Het volgregister op dat moment wordt apart bewaard. |
| r | De oorspronkelijke eindcontrole heeft de voorstellen opnieuw beoordeeld. Per bieder is de geldigheid leesbaar. Alle biedingen kunnen wegvallen. |
| s | Ondertekening met salaris en werkgever, gekoppeld aan de afzonderlijke registratie van het dienstverband. |

De kolommen over eerdere dagen negeren activiteiten op de dag van het eerste voorstel of van de ondertekening. Een eerdere volger kan op dat moment alweer zijn afgehaakt. Een actieve volger is daarom ook afzonderlijk geteld. De daadwerkelijke uitnodiging, heroverweging na die uitnodiging, indiening en eindgeldigheid zijn afzonderlijke gebeurtenissen. De genoemde alternatieven betreffen uitsluitend andere spelers uit dezelfde openingsgroep. Het ontbreken van zo'n alternatief betekent niet dat een club geen huur, transfer of andere investering overwoog. Het eerdere vijftal en de timing van de inzet van personeel geven op zichzelf geen bewijs voor een motief.

## Bevestigde AE-meting

Aan het begin en op dag 14 en 27 levert de volledige carrière exact dezelfde SHA-256 op met en zonder meelezen. Van de 100 beschikbare spelers tekenden er 37 uiterlijk op dag 2, precies zoals het oorspronkelijke verslag vermeldt. Uiterlijk op dag 26 waren dat er 89. Er was bij 87 iemand anders die interesse toonde, bij 79 al op een eerdere dag. Voor 58 diende een andere club een bod in. Bij 56 bleef daarvan minstens één bod geldig in de slotronde. Er waren 13 snelle ondertekeningen zonder een tweede indiener. Zeven van hen hadden een andere belangstellende die hen op een eerdere dag gevolgd had en nog actief was bij het eerste voorstel.

Bij 71 van de 89 tekenden we op een latere dag een uitnodiging aan een andere club op. Bij 69 berekende zo'n club daarna nog de voorwaarden. Bij 28 volgde vanuit zo'n club ook een daadwerkelijk ingediend en geldig bod. Anders geteld gaat dit om 623 verschillende combinaties van een speler en een andere club, 491 met een latere contractberekening en 39 met een geldig bod. De uiteindelijke werkgever is telkens uitgesloten. Een club kan op dezelfde dag ook uit eigen beweging zoeken. De tijdsvolgorde bewijst geen oorzakelijk verband. Deze 69 en 58 zijn andere tellingen dan die in de oorspronkelijke vraag.

- Bij Ben Jackson kregen vier andere clubs op dag 4 en 5 een uitnodiging. Geen van de vier berekende daarna nog zijn contract. Beide daadwerkelijke bieders, Kaiserslautern en Stoke City, waren geldig. Stoke won.
- Bij Hugo Dubois vond Valladolid op dag 1 de voorwaarden nog haalbaar en een dag later niet meer. Er lag uiteindelijk één bod, van Amiens.
- Bij Patrick volgden na het eerste voorstel van Leixões vier andere geldige aanbiedingen. Willem II, FC Volendam, Feirense en Lommel kregen op dag 1 allemaal een uitnodiging. FC Volendam werd de nieuwe werkgever. Van deze vier tellen er daarom drie mee in de telling van de andere clubs.
- Stopira Duarte had twaalf andere volgers voordat De Graafschap zich op dag 17 met een concreet voorstel meldde. Zeven van de twaalf contacten liepen toen nog. Hij tekende diezelfde dag. Een eerder contact gaf de andere zeven geen extra dag na het voorstel.

## Aparte controle zonder eigen club

In [proef257.md](proef257.md) staan de afzonderlijke vergelijking van de oorspronkelijke 3.0-meting, de toets van 1.014 velden en drie voorbeelden uit die proef. De werkelijke uitnodiging na een uitvoerbaar bod staat bij deze proef los van een algemeen contact. In tabellen/keten.txt verwijst elk paar naar het aantal ondertekenaars en het aantal koppels van speler en andere werkgever per stap. De stappen zijn uitnodiging, voorwaarden bekeken, ingediend en geldig. Iedere indiening in die keten heeft aantoonbaar een passende eerdere uitnodiging en aansluitende positieve contractberekening bij dezelfde club. tabellen/contacten-e653bd9.csv en tabellen/contacten-v257.csv geven de tijdstippen en uitkomsten per combinatie. In de bestanden slaan dagen op de datums van de motor, vanaf dag 0. De uitvoer in tabellen/personen.csv en tabellen/personen257.csv is apart gehouden.

## De vastgelegde gegevens opnieuw tellen

De opgetekende resultaten zijn voor alle vermelde spelversies zonder nieuwe simulatie te toetsen. Vanuit de projectmap controleert dit commando de gegevens in `bron/`, herstelt het de afzonderlijke registraties in een nieuwe map en vergelijkt het iedere tabel byte voor byte.

```sh
python3 -B docs/meting-3.0/markt/terugmelding/controle.py
```

Naast de twee zomerregisters van 2.41 zijn de opgetekende uitkomsten van de volledige carrièrevergelijkingen uit 2.42 bewaard. De bestanden van 257 bevatten ook 9.678 oorspronkelijke regels uit de afzonderlijke marktregistratie. De namen en loonafspraken van drie jeugdspelers staan in een aparte uitsnede, samen met de regelnummers van de besluiten. Bij de controle worden de verklaringen uit de twee afzonderlijke korte herhalingen getoetst aan die registratie. Acht opzettelijke beschadigingen gebeuren alleen in het werkgeheugen.

## Opnieuw simuleren met de oorspronkelijke spelversies

Hiervoor zijn de Git-geschiedenis met de zes genoemde spelversies, de 2.41-simulatie met startwaarde 23901 en twintig beurten per helft, de afzonderlijke proefmappen van 257 en 310 en dezelfde versie van Node als de oorspronkelijke V8-bestanden nodig. De doorlopen zijn uitgevoerd met Node 24.22.3. De V8-bestanden, publicatiebestanden en de complete lange simulaties staan buiten deze kleine meetmap. Bij deze commando’s is `SIM` de 2.41-map waarin onder meer `after-1.v8` staat. `Z` en `N` verwijzen naar de projectmappen van respectievelijk proef 257 en 310 met de oorspronkelijke scripts en uitvoer. De laatste map heeft de geteste ZIP als `getest.zip`. De controledigest hiervan staat in `bron/controle310.txt`.

Gebruik een lege map. De spelbestanden worden alleen gelezen. De aanpassing van de waarnemingen gebeurt uitsluitend in het werkgeheugen van de proef. Vergelijk bij een nieuwe uitvoering de bronidentiteit vóór het uitvoeren van historische spelcode.

```sh
set -eu
SRC=$PWD
D=$SRC/docs/meting-3.0/markt/terugmelding
: "${SIM:?pad naar de simulatie van 2.41}"
: "${Z:?pad naar proef 257}"
: "${N:?pad naar proef 310}"
WERK=$(mktemp -d)
cp "$D"/scripts/* "$WERK"/
cd "$WERK"
mkdir bewijs
for rev in 363bb09 6ec28b8 a654648 2b79a90 3715973 e653bd9
do
  python3 -B pak.py "$SRC" "$rev" --bewaar
done >bewijs/bron.txt
cmp "$D/bron/bron.txt" bewijs/bron.txt
node opening.mjs --open 6ec28b8 a654648 2b79a90 3715973 e653bd9 >opening.jsonl
python3 -B vensters241.py "$SIM" >bewijs/vensters241.jsonl
MEET=ja node terug241.mjs "$SIM" 1 2 >bewijs/meet241.jsonl
python3 -B controle241.py "$SIM" >bewijs/uitslag241.jsonl
node snel241.mjs "$SIM" 1 >bewijs/geduld241.jsonl
node snel241.mjs "$SIM" 2 >bewijs/geduld241s2.jsonl
node singh.mjs >bewijs/singh.jsonl
python3 -B nieuw.py "$N"
test "$(cut -d' ' -f3-4 controle310/controle.txt)" = "$(cut -d' ' -f3-4 "$D/bron/controle310.txt")"
node singh.mjs controle310 >bewijs/singh310.jsonl
python3 -B checksingh.py
node vrij.mjs e653bd9 2b79a90 3715973 a654648 6ec28b8 >bewijs/basis.jsonl
bash meet.sh
python3 -B kansen.py
python3 -B definities.py v241s1 v241s2 e653bd9 2b79a90 3715973 a654648 6ec28b8 >bewijs/definities.txt
python3 -B controle-bewijs.py >bewijs/afwijkingen.txt
python3 -B overzicht.py
node neutraal257.mjs "$Z"
python3 -B "$Z"/tools/mededinging49.py "$Z"/dist/sim-23901-20 "$PWD"/bewijs/v257-regulier.json.gz
node neutraal257.mjs "$Z" oorzaken
node neutraal257.mjs "$Z" kas
python3 -B uitsnede257.py "$Z"
python3 -B jeugd257.py "$Z"
node controle-dossiers.mjs --kas
python3 -B controle257.py
python3 -B controle-terugmelding.py >bewijs/keten.txt
python3 -B contacten.py >bewijs/contacten.jsonl
for tabel in "$D"/tabellen/*
do
  cmp "$tabel" "bewijs/$(basename "$tabel")"
done
```
