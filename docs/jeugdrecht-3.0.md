# Eerste profcontracten bij overdracht van de club

Een voorstel voor een eerste profcontract kon na het intrekken van een jeugdmandaat en verkoop van de meerderheid alsnog automatisch getekend worden. De controle keek alleen of de huidige eigenaar nog moest bevestigen. Zodra de eigenaar verdween, leek het oude voorstel op een geldig aanbod van een zelfstandig bestuurde club. Op de slotdag kon daarnaast een onbeantwoord voorstel ten onrechte verschijnen als een afwijzing door de speler.

Bij het overdragen van de zeggenschap vervallen de voorstellen die nog toestemming van de oude eigenaar of diens persoonlijke machtiging vereisen. De nieuwe directie kan opnieuw onderhandelen. Een door de eigenaar bevestigd aanbod blijft staan tot de speler beslist. Een al getekend contract blijft geldig. Andere gegadigden behouden hun voorwaarden en de oorspronkelijke beslisdag. Een ontbrekende bevestiging geldt niet als een afwijzing door de speler.

## Vergelijking bij dezelfde speler

`tests/jeugdrecht31.test.mjs` vergelijkt Magdeburg onder drie beslissers in wereld 23901. In elke proef begint de club met € 2.479.000. Het bedrag is als testvoorwaarde gelijkgezet. De eerste aanbieding van € 5.750 per week is twee seizoenen geldig.

| Beslisser | Uitkomst op dag 3 | Tekengeld | Clubkas daarna |
|---|---|---:|---:|
| Eigenaar | Philipp Zimmermann tekent | € 19.000 | € 2.460.000 |
| Trainer met persoonlijk jeugdmandaat | Philipp Zimmermann tekent | € 19.000 | € 2.460.000 |
| Zelfstandig bestuurde club | Philipp Zimmermann tekent | € 19.000 | € 2.460.000 |

Bij € 1 per week weigerde hij in alle drie de gevallen. Hij bleef bij de opleiding en de kas bleef ongewijzigd. De proeven vergelijken het gevolg van dezelfde keuze. Zij schrijven een zelfstandig bestuurde club geen vaste uitkomst voor.

Hetzelfde bestand toetst ook een verlopen mandaat, een gepauzeerde beslissing, een tweede club die € 7.500 per week biedt en een door de eigenaar goedgekeurd voorstel. Bij de verkoopsituaties is de minimale bezitsduur als verstreken ingevoerd om de jeugdlichting gelijk te houden. Een aparte proef op dag 26 leest de opgeslagen beslissing terug en spoelt door naar dag 27. In dat geval ontbrak de handtekening van de eigenaar. De speler werd geen prof, kreeg geen weigering in zijn dossier en veroorzaakte geen uitgave.

## Jaarafsluiting na pauzeren en laden

`node tools/jaaroverdracht31.mjs PAD/naar/before-1-172.v8.gz` leest het herstelpunt van de bestaande wereldproef. Het script wijzigt de invoer nooit. Een optioneel tweede pad schrijft een nieuwe startkopie voor een vervolgproef. De keuze volgt uit beschikbare leerlingen, de clubwaarde, de vergunning, de vraag van de speler en de betaalbaarheid. Er is geen vaste speler of uitslag in het script.

In de geïsoleerde aftakking van proef 68 kon op de laatste dag van seizoen 1 een belang van 51% in FC Twente voor € 32.555.000 worden gekocht. Dat bedrag was privétestkapitaal. De clubkas veranderde bij de aankoop niet. Na intrekking van het mandaat bleef de kalender staan op dag 172. Dezelfde opgeslagen staat is tweemaal geopend.

| Vervolg van de eigenaar | Kas bij hervatten | Kas na beslisdag | Registraties Lirim Vojvoda bij de profs op S2 dag 0 |
|---|---:|---:|---:|
| Doorgaan zonder bevestiging | € 2.581.924 | € 2.581.924 | 0 |
| Persoonlijk bevestigen | € 2.581.924 | € 2.580.924 | 1 |

Het getekende contract bleef drie seizoenen en € 146 per week. In beide gevallen bleef de meerderheid bestaan en was de machtiging in het nieuwe seizoen vervallen. Beide werelden doorstonden de opslagcontrole. De proef gaat over het beslismoment en de jaargrens. De testinleg is geen voorbeeld van verdiensten in een normale loopbaan.
