# Hogerop willen, blijven en opnieuw tekenen

**Van de 89 kerncontracten na degradatie liepen er 41 gewoon door, 13 spelers tekenden bij.** Van de 15 spelers met een harde eis over het competitieniveau tekende niemand bij. Negen van deze vijftien stonden na de jaarwisseling nog bij hun club onder contract. Een sterke selectie in een lage divisie bewijst op zichzelf dus weinig over de bereidheid om daar opnieuw te tekenen.

We volgen de vijf sterkste eigen spelers bij de opening na elk van de 19 degradaties van Genk, Como, Lorient en Union SG in [beide carrières](README.md). De volgorde bij gelijke rating volgt de speler-ID. Van de 95 plaatsen vervallen er zes met een nieuw contract op dag nul. Het gaat om 89 situaties met 54 verschillende speler-ID's. De twee reeksen delen de beginsituatie. De aantallen zijn geen onafhankelijke steekproef van alle degradanten.

## Het contract na een jaar

| Persoonlijke afweging op de eerste ochtend | Doorlopend | Bijgetekend | Verkocht | Voorcontract elders | Gestopt | Vrij |
|---|---:|---:|---:|---:|---:|---:|
| Wil op dat moment niet hogerop | 12 | 9 | 8 | 3 | 6 | 0 |
| Wil hogerop, zonder harde eis | 20 | 4 | 8 | 2 | 0 | 2 |
| Eist een hoger niveau | 9 | 0 | 3 | 2 | 1 | 0 |

De [89 dossiers](afweging.csv.gz) verbinden de opening met de markt, de handtekening en de eerstvolgende openingsstand, inclusief spelers zonder club, buiten de speelbare competities en gestopten. Verkoop gaat voor als iemand daarna nogmaals overstapt of stopt. Huur is apart gevolgd. Bij alle 41 doorlopende contracten bleef precies één jaar minder over. Van de 23 aflopende contracten werden er acht vernieuwd, drie verkocht, zeven elders vastgelegd en twee liepen zonder nieuwe werkgever af. Drie spelers stopten. De vijf overige verlengingen kwamen bij nog twee lopende contractjaren tot stand.

De [567 verlengingsbeoordelingen](verlenging.csv.gz) betroffen 55 situaties. Er waren 24 positieve plannen en 14 handtekeningen bij de oorspronkelijke club, gecontroleerd tegen de loopbaan. Jorge Rubio verlengde bij Como in proef 121, seizoen 8, twee keer. Op dag 0 ging hij van €15.681 naar €15.103 per week voor twee jaar en op dag 164 naar €12.744 voor drie jaar. De €14.273 bij de volgende opening bevat de aanpassing na promotie. Voor Ollie Barnes bij Como in proef 257, seizoen 10, waren er vijf positieve plannen tussen dag 45 en 51. Hij tekende geen daarvan en kwam vrij na onenigheid over zijn rol.

## Waar stopt de belangstelling?

Een prijsverkenning is een berekening van de kopende club. Een persoonlijke toets is een oproep van `aiDeal`. Ook een positieve uitkomst kan nog stranden op financiering, de plaats op de kandidatenlijst of een ander aanbod. We hebben de gesprekken en bedragen in [7.871 combinaties van speler, seizoen, proef en mogelijke werkgever](clubs.csv.gz) gescheiden van de handtekeningen.

* Bij 87 spelers kwam ten minste één prijsverkenning voor. De 26.652 berekeningen betreffen 7.865 combinaties met een andere club. Een club kan meer dagen terugkomen. Registratie als volger vereist een niet-negatieve eerste sportieve score.
* Bij 45 spelers volgde een persoonlijke toets, in totaal 1.310 keer. Van de 277 positieve berekeningen profiteerden 38 spelers. Negatief waren budget (449), loon (429), bezwaar van de speler (146) en toestemming (9). Bij 19 spelers volgde een verkoop.
* Bij nog 15 spelers zonder die persoonlijke toets was er wel een geregistreerde poging via een voorcontract of de buitenlandse markt. Alle routes samen leverden 25 beoordelingen van een transferaanbod op, waarvan negen voorstellen tijdelijk bleven staan. Daarnaast waren er 20 ingediende voorcontracten voor tien spelers. Zeven kregen een andere werkgever. Van 25 internationale pogingen strandden er 21 expliciet op de vergoeding en drie op de wens de speler te houden. Deze route omvat ook tijdelijke overstappen.
* Bij de overige 29 spelers ontbreken zowel de persoonlijke kooptoets als deze biedpogingen. Vijf van hen stonden wel op een huurselectie, drie gingen werkelijk op huurbasis weg. Daarmee blijven 24 gevallen zonder een van die signalen over. Dit is een grens aan wat in de bewaarde marktlog zichtbaar is.

Voor spelers met een bereikbaar niveauverschil van minstens tien punten zijn het **17 van de 54** zonder deze signalen. Het verschil volgt `step41`. De maat vergelijkt de sterkte van de huidige divisie met het hoogste bereikbare niveau in eigen land, begrensd door de spelersrating. De motor combineert daarvoor de competitiegegevens en waar beschikbaar de werkelijk waargenomen sterktes. Tien is hier een onderzoeksgrens. Van de 17 bleven er negen onder hun bestaande contract, zeven verlengden en één stopte.

### Drie verschillende oorzaken

**De club houdt de deur dicht.** Nathan Perrin bij Genk in 121 en Benjamin Girard bij Union SG in 257 hadden in seizoen 8 geen geregistreerde reguliere prijsverkenning. Hun werkgever sloot de normale zoekroute op alle zeven [meetdagen](ochtenden.csv.gz) uit. De berekening vereiste steeds een vervanger, op sommige ochtenden liet de club de verkoop al eerder afvallen. Er was geen afzonderlijke afspraak voor een stap omhoog. De controles betreffen dag 0, 17, 19, 22, 27, 164 en 172. Tussen die dagen is een tijdelijke opening niet uitgesloten.

**De prijs ligt hoog.** Bij 24 van de 29 bleef elk geregistreerd aankoopplafond beneden de volledige vraagprijs. Bij Thibaut Lemaire, Genk in 257 seizoen 6, kwamen 55 volgers en 104 prijsberekeningen door 68 clubs. Zelfs de gunstigste verhouding was €15.435.000 tegenover €36.807.000. Hij verdiende €15.048 tegenover €12.282 als referentie. Tunde Okeke had 97 volgers en 368 prijsberekeningen door 131 clubs. Het dichtst bij de vraag kwam €11.404.000 tegen €11.951.000. Twee huurselecties zetten hem achter een andere optie. Beiden bleven onder hun tweejarige contract. Een vraagprijs kan omlaag, een koopsom kan gespreid worden en de verkoper kan andere voorwaarden stellen. Zo kwam Tommaso Ferrari bij Como in proef 257 seizoen 3 wel tot een persoonlijke toets terwijl het hoogste plafond maar 96,78% van de vraagprijs haalde.

**Betaalbaar, maar sportief minder aantrekkelijk.** Bij de overige drie lag minstens één plafond hoog genoeg. We herhaalden vier beslissingen met de toenmalige motor op een kopie. Voor en na de herhaling sloten uitslagen, transfers, kas, geldstromen, selecties, contracten, huur en bouwprojecten aan op de opgeslagen gegevens.

| Club en speler (proef 121 tenzij vermeld) | Vraagprijs | Plafond | Resultaat |
|---|---:|---:|---|
| Freiburg, Raphaël Mendy van Genk, seizoen 3 dag 18 | €5.413.000 | €7.518.000 | De score 0,984 bleef onder 2,788 voor de laagst gerangschikte van de drie bestaande alternatieven. |
| Crystal Palace, Tobias Seidel van Genk, seizoen 6 dag 20 | €5.424.000 | €7.390.000 | De sportieve score was −3,152. De club had vier alternatieven, de laagste op 0,291. |
| [Lyon, Tobias Seidel van Genk](laat-121.json), seizoen 6 dag 12 | €4.308.000 | €17.037.000 | De club kon €6.670.000 ineens betalen. Met 5,844 kwam hij net onder de derde kandidaat op 6,132. |
| [Borussia Dortmund, Youssouf Roux van Union SG](laat-257.json), proef 257 seizoen 8 dag 170 | €20.037.000 | €21.311.000 | De volle vraagprijs paste. De sportieve score was −2,019 terwijl de drie plekken nog vrij waren. |

Elke herhaling verklaart de genoemde beslissing. Voor Roux was de concurrentie met andere kandidaten op dat moment dus geen noodzakelijke verklaring. Hij had bij aanvang van dat seizoen voor twee jaar bijgetekend. Er volgde geen bod dat hij kon weigeren.

## Welke keuze maakte de speler?

* **Drie geldige bieders.** Gabriele De Santis verliet Como op dag 0 in seizoen 3 van proef 257. Inter, Aston Villa en Juventus boden elk €3.071.000. In de eerste vastlegging boden ze respectievelijk €26.000, €26.000 en €28.500 per week. In de herhaling van die ene dag waren de definitieve bedragen €27.500, €26.000 en €29.000. De laatste pakketwaardering kwam uit op 0,0643, −0,0142 en −0,0011. De speler vergelijkt loon, tekengeld en verwachte bonussen met zijn eigen waardering van elke baan. Die referenties waren ongeveer €27.885, €27.040 en €29.397. De hogere speelverwachting bij Juventus maakt dat aanbod dus niet automatisch de winnaar. De oorspronkelijke vergelijking, werkgever Inter en handtekening van €27.500 voor twee jaar sluiten aan. De tussenliggende scores zijn gereconstrueerd.
* **Hogerop met of zonder nieuwe handtekening.** In Genks zesde seizoen van proef 257 hadden Alfie Lloyd en Even Sørensen allebei een harde niveau-eis. Lloyd had één jaar over. Hij ging op dag 9 naar Troyes op huurbasis en koos op dag 92 de aanbieding van 1. FC Köln voor €11.400 per week. Sørensen had twee jaar over. Zes clubs bekeken persoonlijke voorwaarden. Hij speelde tijdelijk bij Roda JC en keerde terug met nog één jaar contract. Bilal Trabelsi had een minder harde wens. Eén kandidaat kreeg een persoonlijke afwijzing vanwege de verwachte speeltijd, een andere berekening was positief. Hij bleef zonder nieuwe handtekening.
* **Afwachten kan ook eindigen zonder baan.** Bij Genk, proef 257 seizoen 10, stelde Sørensen zijn vertrek uit. Vier voorcontractbeslissingen vermelden expliciet dat hij een geloofwaardiger perspectief op speeltijd afwachtte. De overeenkomst liep af en hij begon het volgende seizoen zonder werkgever.

## Loyaliteit, familie, loon en vertrouwen

De [ochtendtoets](ochtenden.csv.gz) vergelijkt twee onafhankelijke kopieën met de historische worker en met tussenversie `8ad180ca`. De individuele vertrekdruk, de wens om hogerop te spelen, de sportieve eisen en de reactie op een afzonderlijk besproken promotieplan kwamen bij alle 89 openingen overeen. De algemene prijs zonder aangewezen koper week bij 23 van de 89 openingen af. De oorspronkelijke biedingen worden dus niet als nieuwe marktuitkomsten gepresenteerd.

* Bij het afzonderlijk weglaten van loyaliteit op de openingsdag veranderen tien afwegingen in een wens om hogerop te gaan. De persoonlijke loyaliteit staat in `binding` in het spelersbestand en in `loyaal` in de ochtendtoets. De bredere hechting telt onder meer geduld en gespeelde minuten mee.
* Bij 50 contracten drukt loon boven de referentie de vertrekdruk en bij 39 doet het omgekeerde zich voor. Voor Giovanni Bianco bij Como in 121 seizoen 4 gaat het om €16.246 tegen €13.727. Alleen die loonterm weglaten brengt 2,8400 naar 3,0751, boven de grens van 3. In werkelijkheid kocht Bologna hem op dag 15 voor €3.719.000.
* Geen van de 89 had een geregistreerd familieland. We controleerden daarom [16 andere situaties met zulke gegevens](familie.csv.gz), eveneens onder de eerste vijf na degradatie. In twee gevallen bij Bastia veranderde het minimum voor Matisse Desmet licht. Voor de vier geselecteerde buitenlandse vergelijkingen veranderde de waardering, de bereidheid om te tekenen bleef steeds gelijk. Zo vroeg Freddie Bennett bij Feyenoord in de controle met `8ad180ca` minimaal €9.882 met familie in Nederland en €9.961 zonder die informatie. Hij betwijfelde in beide gevallen of zijn rol haalbaar was. De proef gebruikt drie jaar en rol 6. We tonen per speler naast zijn eigen werkgever de eerste buitenlandse eersteklasser waar het weglaten van het familieland de waardering veranderde, indien aanwezig. Dit zijn gerichte vergelijkingen, geen historische aanbiedingen.
* Op de openingsdag lag er nog geen promotietoezegging bij deze spelers. Via de normale gespreksroute op losse kopieën verminderde een intentie het aantal spelers met vertrekwens van 51 naar 45 en een vaste toezegging naar 36. Alle vijftien harde eisen bleven staan. In de [werkelijke afspraken op dag 164](promotie.csv.gz) vinden we negentien promotiegesprekken terug, zeventien vaste toezeggingen en twee intenties. Negen verzoeken waren gepauzeerd. Van deze negen verlengden vier spelers, vier hielden hun bestaande overeenkomst en één kwam vrij. Bij alle vier verlengingen kwam na de gemiste promotie opnieuw een vertrekwens in de loopbaan. De twee intenties bij Union SG werden nagekomen. De andere zeventien afspraken werden als gemist geregistreerd.
* Op dag 164 kon een sportief al onhaalbare toezegging nog meetellen. De [aparte controle van de correctie](../../duur327/afweging/README.md) laat bij Hugo Bertrand zien hoe dat de voorwaarden veranderde. De historische loopbanen zijn ongemoeid gelaten.

## Controleer de meting

Gebruik de twee oorspronkelijke mappen met seed 23901, twintig beurten per helft en hun eigen worker, de [spelersregels](spelers.csv.gz) en voor de eerdere vergelijking worker `8ad180ca`. Het eerste commando leest bewaarde toestanden en marktregels. De vijf optionele herhalingen gebruiken respectievelijk twee, drie, één, zeventien en acht dagen van een losse historische kopie.

```bash
python3 -B tools/afweging327.py ../scratch/controle257/dist ../scratch/controle121/dist ../scratch/controle327/definitief docs/meting-3.0/duur257/genk
node tools/afweging327.mjs ../scratch/controle121/dist 19 3 17 pzcu7vj-3
node tools/afweging327.mjs ../scratch/controle121/dist 22 6 19 pet9vgr-1
node tools/afweging327.mjs ../scratch/controle257/dist 1 3 0 p2e9rkj-2
node tools/afweging327.mjs ../scratch/controle121/dist 17 6 0 pet9vgr-1
node tools/afweging327.mjs ../scratch/controle257/dist 172 8 164 p1r4s6gq-4
```

Koppel op proef, jaar en speler-ID. `topclub` hoort bij de grootste verhouding tussen aankoopplafond en positieve vraagprijs, `dekking` telt de berekeningen die de volle prijs halen. Bij afzonderlijke voorwaarden staan dag, positief of negatief, eventuele afwijzingsgrond, direct te betalen som, weekloon en voorgesteld weekloon. Bedragen in de tabellen zijn euro's. In de ruwe herhalingen staan prijzen en beloningen van de motor in duizenden euro's, behalve `final` met het getekende weekloon in euro's. Nul op een afgewezen berekening kan een afwezig bedrag aanduiden. De dossiers tonen geen onzichtbare alternatieven die vóór de eerste vastgelegde verkenning afvielen. De selectiedrempels en de bewuste keuze van de vier clubs laten geen uitspraak over de frequentie in de hele spelwereld toe.

