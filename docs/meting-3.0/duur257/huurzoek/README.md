# Waarom zoekt een club met vijf huurlingen een zesde?

Valladolid en Udinese hadden allebei elf inzetbare spelers. Toch huurden ze op dag 19 een zesde speler. **De aanleiding lag bij de bezetting van het volgende seizoen.** Bij beide clubs zette de personeelsplanning de zoektocht van die ochtend in gang. Een gewone huur kon die toekomstige vacature niet oplossen.

## Twee echte marktdagen

We hervatten [proef 257](../README.md) op de ochtend van dag 19 in seizoen 1 en seizoen 2. Beide dagen hadden geen wedstrijden. In de [oude motor](dag257.csv) en de [versie vóór de aanpassing](dag-voor.csv) kozen Valladolid en Udinese dezelfde spelers. De onderstaande scores komen uit de tweede versie.

| Club | Inzetbaar | Daarvan gehuurd | Tekort nu | Verwacht tekort later | Gewone aandacht | Huurlijst bekeken | Nieuwe huur |
|---|---:|---:|---:|---:|---|---|---|
| sc Heerenveen, S1 | 11 | 5 | 0 | 0,87 | Nee | Ja | Geen |
| Valladolid, S1 | 11 | 5 | 0 | 0,96 | Nee | Ja | Christ Touré |
| PSV, S2 | 8 | 4 | 0 | 0 | Nee | Nee | Geen |
| Udinese, S2 | 11 | 5 | 0 | 0,80 | Nee | Ja | Tihomir Velkovski |

De drie clubs met elf spelers hadden elk één kort huurcontract en zeven inzetbare spelers volgens de contracten voor de volgende inschrijving. Die zeven tellen ook terugkerende spelers mee. De verwachting voor later houdt daarnaast rekening met onder meer vertrekrisico en wedstrijdlast. De uitkomst is uitgedrukt in spelers. Een breuk betekent hier een verwachting.

In [recruitment.js](../../../../src/world/recruitment.js) keek de staf bij een risico voor de bezetting automatisch naar de markt. We berekenden apart of dezelfde staf op dezelfde datum ook zonder die aanleiding zou kijken. De functie `attention14(w,t,'markt',false)` gebruikt daarvoor een eigen loting met vaste invoer. Bij alle vier de clubs gaf die controle nul. De gewone spelbeslissing bleef intact. Bij Valladolid en Udinese gaf `watchCover42` wél aanleiding om te zoeken. Daardoor werd ook de huurlijst bekeken.

Valladolid hield één huurkandidaat over. Touré tekende voor € 7.000 en 75% van zijn weekloon voor rekening van Valladolid. Zijn eindscore was +0,839. Udinese hield twee huurkandidaten over. Velkovski tekende voor € 528.000 en 50% van zijn weekloon. Zijn eindscore was +0,267. Beide clubs legden een speeldoel van 79% vast. Bij de afsluitende vergelijking lag voor geen van beide nog een koopbod op tafel. Dat zegt alleen iets over de haalbare biedingen van deze ochtend.

De [afwikkeling](../../../../src/world/deals/verhuur.js) houdt een club die al een huurspeler aantrok buiten de volgende toewijzing van dezelfde dag. Ze controleert na verplaatsingen opnieuw de betrokken selecties. Op een volgende dag kan opnieuw een kandidaat in beeld komen. De bestaande huurlingen tellen dan mee voor de huidige bezetting. Hun gewone terugkeer kan tegelijk het verwachte tekort voor later vergroten. In de gemeten versies sloeg `missedMinutes42` in [loans.js](../../../../src/world/loans.js) eerdere huurders over bij het berekenen van verloren ontwikkeling en rolafspraken.

## Eerste proef met de aangepaste zoektocht

Bij [herhaling met de aanpassing](dag-na.csv) bleef de controle op de toekomstige bezetting actief. Valladolid en Udinese bekeken die ochtend geen huurkandidaten meer. Beide bleven op vijf huurlingen. Ook Heerenveen sloeg de huurlijst over. PSV had al geen aanleiding om te kijken.

Drie extra clubs uit seizoen 1 laten zien wanneer de huurroute openblijft. Ze zijn gekozen op drie verschillende aanleidingen bij een daadwerkelijke huur in de oude proef. We vergelijken hier de versie direct vóór de aanpassing met die erna.

| Club | Aanleiding | Uitkomst in beide versies |
|---|---|---|
| Westerlo | Tien spelers, twee huurlingen en uitsluitend later een tekort. Ook gewone aandacht voor de markt. | Óscar Zubimendi wordt de derde huurling voor € 12.000 en 100% van zijn weekloon. |
| Arouca | Acht spelers en nu al een verwacht tekort van 0,185 speler. Geen gewone aandacht voor de markt. | Gianluca Esposito wordt de tweede huurling voor € 74.000 en 50% van zijn weekloon. |
| Manchester United | Gewone aandacht voor de markt zonder verwacht tekort. | De club bekijkt de huurlijst en houdt één voorstel over. Er volgt geen huurcontract. |

De waardering van Zubimendi daalde van +0,720 naar +0,201. Die van Esposito bleef +1,962. De gewijzigde versie beoordeelt ook bestaande speelafspraken. De twee dagen laten zien of de club de huurlijst nog opent en wat ze die dag doet. Om de gevolgen voor een hele zomer te meten zijn doorlopende marktdagen nodig.

## Geld, selectiegrootte en uitleen

De [verdeling](verdeling.csv) telt alle lopende huurcontracten op dag 27 van elk van de tien zomers. We rangschikken de 272 clubs ieder jaar opnieuw op de kas aan het begin van de zomer. Elke groep heeft dus 680 waarnemingen. Vier of meer tegelijk is een grens voor dit onderzoek.

| Kas bij de start | Gehuurde spelers | Clubseizoenen met minstens vier | Daarvan ook zelf spelers verhuurd |
|---|---:|---:|---:|
| Laagste kwart | 192 | 3 | 1 |
| Tweede kwart | 458 | 13 | 6 |
| Derde kwart | 968 | 56 | 42 |
| Hoogste kwart | 961 | 63 | 59 |

Bij 119 van de 135 gevallen met minstens vier huurlingen lag de openingskas in de bovenste helft. Ingedeeld op de som van de vijf hoogste spelersratings aan het begin van de zomer waren de aantallen per kwart 6, 19, 61 en 49. Bij minder dan vijf spelers telt alleen de aanwezige sterkte. Bij een gelijke som blijft de volgorde uit de bewaarde stand gelden.

Van die 135 begonnen er 133 met minstens zeven spelers. Op dag 27 hadden 118 nog minstens vijf eigen spelers op de lijst en verhuurden 108 zelf een of meer spelers. Bij 90 ging ten minste één nog lopende verhuur al in vóór de vierde nog lopende huur. De [huurbeoordeling](../../../../src/world/loans.js) weegt de vergoeding en het loonaandeel af tegen de beschikbare middelen. Eenzelfde bedrag weegt daardoor lichter bij meer financiële ruimte. Ook sterkte, selectie en vraag verschillen tussen clubs. De tabel is geen geïsoleerde proef van het effect van geld.

In seizoen 1 hadden Heerenveen en Valladolid op dag 27 ieder zeven huurlingen. In seizoen 2 hadden PSV en Udinese er vier en zes. Alle vier hadden toen nog vier eigen spelers in de selectie. Dat is uitzonderlijk, ook binnen de groep met veel huurlingen. Geen van deze 24 contracten had een koopoptie of koopplicht.

## Wat ziet de scout?

Op de tien meetdagen schatten we opnieuw hoe de huurder zijn aanwinsten van buitenaf zou beoordelen. Bij 1.693 van de 2.579 huurlingen lag die schatting boven de werkelijke rating, bij 586 even hoog en bij 300 lager. Het gemiddelde verschil was +1,10. Vanaf de vierde huurling was dit +1,08 bij 205 spelers. Een controle met dezelfde speler en dezelfde zekerheid, maar de waarnemer van een andere club, gaf over alle spelers +0,05. Daarvoor schuift de waarnemer steeds 137 plaatsen op in de vaste clubvolgorde, na de laatste club weer vanaf het begin.

Gunstige beoordelingen komen vaker door de selectie. Deze vergelijking gebruikt uitsluitend spelers die daadwerkelijk gehuurd zijn en op dag 27 nog bij de club speelden. Het is geen bewijs dat scouts alle spelers te hoog inschatten. De gegevens op dag 27 kunnen afwijken van die bij de onderhandeling.

De [vijf afzonderlijke beoordelingen](schatting.csv) gebruiken daarom ook eerdere ochtenden. De eerste berekening gebruikt het rapport van de club. Voor de tweede vullen we achteraf de werkelijke vier eigenschappen in met het bijbehorende profiel en indicatieve loon. De spelsimulatie krijgt die extra kennis nooit. We gebruiken in beide berekeningen de historische huursom en loonverdeling, zonder tussentijdse transacties van andere clubs.

- Gonzalo Ortiz stond bij sc Heerenveen op dag 19 volgens het rapport tweede met 86% verwachte speeltijd. Bij de controle was dat tiende met 10%. Hij tekende op dag 20.
- Christ Touré verschoof op dag 19 bij Valladolid van de tweede naar de zevende plek. De verwachte speeltijd ging van 96% naar 39%. Zowel hier als bij Ortiz viel de belangstelling weg. Een lege score betekent dat de kandidaat niet door de beoordeling kwam.
- Mamadou Diatta bleef bij Heerenveen in beide berekeningen tweede en behield een positieve score.

De losse beoordeling van Touré gaf +0,151. De volledige marktdag gaf +0,839 na alle andere beslissingen. Alleen de volledige marktdag laat zien welk contract echt tot stand komt.

## Tweede proef met onzekerheid in het scoutsoordeel

De tweede versie vergelijkt bij een gedekte wedstrijdgroep de verwachte winst ook met een ongunstiger schatting. De marge komt uit de publieke speelervaring en de kennis van de scout. De club krijgt geen toegang tot de werkelijke eigenschappen. Haar bereidheid om risico te nemen blijft meewegen.

We leggen de [losse beoordelingen uit de eerste proef](schatting-zoekreden.csv) naast [dezelfde dossiers met marge](schatting-marge.csv). Beide versies wegen bestaande speelafspraken mee. Het gaat steeds om de regels met `bron=rapport` en de prijs van de historische huur. In de controleregels veranderen alleen de vier eigenschappen, het profiel en de loonschaal. De veronderstelde zekerheid blijft dus gelijk.

| Speler | Club | Eerste proef | Tweede proef |
|---|---|---:|---:|
| Yeferson Advíncula | Valladolid | +2,034 | +1,504 |
| Gonzalo Ortiz | sc Heerenveen | +0,620 | −0,279 |
| Christ Touré | Valladolid | −0,388 | Geen belangstelling |
| Mamadou Diatta | sc Heerenveen | +0,758 | +0,062 |
| Tihomir Velkovski | Udinese | +0,097 | −0,154 |

De marge kan een twijfelgeval doen afvallen. Ook Diatta, wiens plek de scout goed inschatte, houdt nog maar een kleine positieve score. Dit maakt de afweging zichtbaar bij vijf geselecteerde dossiers. Het vertelt ons nog weinig over alle gemiste versterkingen en alle voorkomen miskopen.

Op de [twee herhaalde marktdagen met marge](dag-marge.csv) komen Valladolid en Udinese opnieuw niet aan een zesde huur toe. Arouca legt Esposito onder dezelfde voorwaarden vast. Westerlo blijft de lijst bekijken en houdt één kandidaat over, maar tekent ditmaal geen derde huurling. Manchester United bekijkt de lijst en houdt geen voorstel over. Over één specifieke afwijzing kunnen ook de andere clubs en de speler meebeslissen.

## Eindcontrole

De [laatste herhaling](dag-eind.csv) bevat ook de gewijzigde beoordeling van speelbeloften door de speler. Bij alle zeven clubs op de twee marktdagen bleven de 25 meetvelden na de identificatie van de worker gelijk aan de tweede proef. De CSV met vijf afzonderlijke beoordelingen en hun controles bleef byte voor byte gelijk aan [schatting-marge.csv](schatting-marge.csv). Dit bevestigt de uitkomsten op deze dagen. De nieuwe beoordeling kan bij andere toezeggingen wel verschil maken.

## Herhalen

Gebruik vanuit de projectmap Node 24, de oorspronkelijke bestanden `before-jaar-dag.v8.gz` en een uitgepakte site met `world/game-worker.js`. [Het script](../../../../tools/huurzoek49.mjs) schrijft CSV naar de standaarduitvoer. De SHA-256 van de worker en die van de samengevoegde gecomprimeerde invoerbestanden in leesvolgorde gaan naar de foutuitvoer.

```bash
export REEKS257=../scratch/controle257/dist/sim-23901-20
export SSL_SITE=../scratch/controle257/dist/site
node tools/huurzoek49.mjs "$REEKS257" verdeling > /tmp/verdeling.csv
node tools/huurzoek49.mjs "$REEKS257" dag > /tmp/dag257.csv
export SSL_SITE=../scratch/controle327/getest/worker
node tools/huurzoek49.mjs "$REEKS257" schatting > /tmp/schatting.csv
node tools/huurzoek49.mjs "$REEKS257" dag > /tmp/dag-voor.csv
export SSL_SITE=../scratch/controle327/poging
node tools/huurzoek49.mjs "$REEKS257" dag > /tmp/dag-na.csv
node tools/huurzoek49.mjs "$REEKS257" schatting > /tmp/schatting-zoekreden.csv
export SSL_SITE=../scratch/controle327/marge
node tools/huurzoek49.mjs "$REEKS257" dag > /tmp/dag-marge.csv
node tools/huurzoek49.mjs "$REEKS257" schatting > /tmp/schatting-marge.csv
export SSL_SITE=../scratch/controle327/eindproef
node tools/huurzoek49.mjs "$REEKS257" dag > /tmp/dag-eind.csv
node tools/huurzoek49.mjs "$REEKS257" schatting > /tmp/schatting-eind.csv
diff -u <(cut -d, -f2- /tmp/dag-marge.csv) <(cut -d, -f2- /tmp/dag-eind.csv)
cmp /tmp/schatting-marge.csv /tmp/schatting-eind.csv
```

De paden verwijzen naar de bewaarde proefomgeving. Vervang `SSL_SITE` door de map van de gewenste uitgepakte site om een andere versie te toetsen. De bestanden van proef 257 zijn afzonderlijke onderzoeksgegevens. De herhaling begint steeds op dezelfde datum met de volledige bewaarde wereld. Een andere versie heeft dus geen eerdere dagen onder haar eigen regels doorlopen.

| Bestand of reeks | SHA-256 |
|---|---|
| Proef 257 | `b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f` |
| Vóór aanpassing | `dc394cfc5215616a21864ab1a8672388a6325a6d7879b7586f6a3ec2071da34a` |
| Eerste proef | `ffffcb180ebfa7850c90603dc31ecc9e3f58010d2a56abf3dda16e128701bab1` |
| Tweede proef | `2abf2894b5bbac5be38d3eb238a27d614a0efea2acaeb3e8f1e5b8146677b6e9` |
| Eindcontrole | `8a53ebace45c5303cece51b35b35a6a1c8a31584ab4cd8021bd166bf06f98202` |
| Invoer dag | `eb5f7b4c80dceb4111e88217522999b5a0edcba7d6b48a98ed6a13683d972d77` |
| Invoer verdeling | `c51b971b8f483a954573f42a67369ee43c21fce59455fd010ce22d57b740bdd7` |
| Invoer schatting | `45c9ac3c89398393eeefae0ee8fddc6088eacdec6911afb44ae236cde03573ff` |
