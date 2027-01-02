# Roodstand, noodverkoop en uitval onder in de piramide

De [uitsplitsing per jaar](meting-3.0/wachtbalans-27.csv) vergelijkt wachtclubs met vierdeklassers. De club telt in de groep waarin zij dat seizoen begon. Een verblijf van vier seizoenen levert vier clubjaren op. De onderliggende metingen gebruiken alle acht landen, dezelfde startwaarde 23901 en verschillende versies van de spelmotor. De reeksen zijn afzonderlijk beoordeeld.

| Proef | Groep | Clubjaren | Waarschuwing of zwaarder | Voorzieningen verkocht | Rood op slotdag | Formeel jaarherstel | Faillissement |
|---|---|---:|---:|---:|---:|---:|---:|
| 7, vier seizoenen | Vierde divisie | 256 | 53 | 21 | 16 | 6 | 0 |
| 7, vier seizoenen | Wachtkamer | 64 | 23 | 13 | 6 | 3 | 1 |
| 68, twee seizoenen | Vierde divisie | 128 | 21 | 8 | 7 | 1 | 0 |
| 68, twee seizoenen | Wachtkamer | 32 | 10 | 8 | 4 | 0 | 0 |

Een club met waarschuwing en later herstel kan in meer dan één kolom voorkomen. De officiële jaaruitspraak tot herstel verschilt van een tussentijdse opheffing. Rood op de slotdag gebruikt de werkelijke afrekening na het laatste verhaal op de club. Een negatieve kas kan gedekt zijn. Een positieve kas na verkoop van een stadion kan samengaan met een verhoogde jaarlijkse huur.

## De druk verdwijnt niet door een positief slot

Een wachtclub speelde in ieder meetjaar in beide versies mediaan vier officiële wedstrijden. Bij de vierdeklasseclubs lag de mediaan tussen 15 en 16. In de volledige reeksen tot de genoemde grens kwamen geen clubjaren zonder gespeeld officieel duel voor. Reglementaire uitslagen, oefenduels en interlands tellen niet mee. De doelbewust gemiste inschrijving van Oostende is een aparte beslisproef.

In S1 en S2 van proef 7 kregen zeven van de 32 wachtclubjaren een waarschuwing of zwaarder. Vier clubjaren kenden een verkoop van voorzieningen. In diezelfde twee seizoenen van proef 68 zijn het er tien en acht. Het verschil is een reden om verkoop en vervolgkosten apart te blijven volgen. De aantallen geven geen betrouwbare schatting van een langjarige faillissementskans. De clubs delen tegenstanders, marktpartijen en een deel van hun voorgeschiedenis.

In proef 68 begonnen vier wachtclubs S1 met een negatieve kas. Twee werkten het tekort weg, één andere club belandde tijdens S1 in het rood. Van de drie negatieve openingskassen in S2 eindigden er twee op of boven nul. De derde bleef negatief. Voor alle 32 wachtclubjaren sluit het begin, het aantal overgangen in beide richtingen en het einde aan. Ook een succesvolle verkoop stond niet garant voor duurzaam herstel. FC Den Bosch begon S1 als vierdeklasser en S2 als wachtclub. In S2 had die club op dag 42 na verkoop € 1.962 over en op dag 46 alweer € 1.716 loonachterstand.

## Afwikkeling en bijna-faillissementen

In [proef 7](meting-3.0/financien-7/toezicht.md) kwam van de 1.088 clubjaren alleen Boavista in S3 tot een uitspraak. De [tijdlijn en herhaling vanaf de eerste grote uitgave](krediet-3.0.md) onderscheiden dit geval van de oudere uitval in 2.42AE. Boavista speelde drie duels en had vijf contracten op de inschrijfdatum. De verkoop van het stadion, grote transferuitgaven, de tweede termijn en de huur werkten meer dan één seizoen door. Op de laatste dag stond € 36.971 tekort tegenover € 26.000 aan mogelijke dekking. Na verkoop van de laatste gebouwen resteerde € 27.971 schuld. In S4 sloot de doorstarter op € 19.981. Het nieuwe krediet en de oude vorderingen zijn afzonderlijk geboekt. In de [historische vergelijking](financiele-ontwikkeling-3.0.md) staat bij de oorspronkelijke AE-club juist het ontbreken van officiële wedstrijden op de voorgrond.

Proef 68 leverde in de eerste twee jaarrekeningen geen faillissement of laatste hersteltermijn op. Bij zeventien beoordelingen bleef het resterende tekort binnen de erkende dekking. De kleinste marges waren € 1.265.425 bij Brescia in S1 en € 462.175 bij Boavista in S2. Dit zijn geschatte mogelijkheden tot verhaal. Ze bewijzen geen tijdige betaling. Bij de 45 tussentijdse herstelbesluiten waren 38 verschillende clubs betrokken. De mediane tijd tot opheffing was elf dagen. Na opheffing begon twaalfmaal opnieuw toezicht bij zeven clubs. Op de meetgrens liepen negen zaken nog door.

## Welke bescherming is te verdedigen?

De onderliggende regeling koopt concrete diensten in. De landelijke licentieopbrengst financiert gedeelde administratie. Het hiervoor beschikbare deel van de rechten kan daarnaast vastgestelde exploitatie en basisonderhoud dekken. Alleen daadwerkelijk gebruikte diensten worden verrekend. Een gemiste inschrijving geeft geen rechten, een vervallen huurcontract geen inkomsten, een verkochte tribune geen aanspraak op gedeeld onderhoud. Zelfstandige verhuur kan wel doorgaan. Een club kan na een verkoop nog huur, service en afgesproken lonen verschuldigd zijn. Zie de [toets op echte opbrengsten](../tests/ground-income42.test.mjs), [controle op standonderhoud](../tests/speelbaar46.test.mjs) en [toets zonder inschrijving](../tests/finance-pending42.test.mjs).

Daarom blijft de verrekening van aantoonbare vaste lasten behouden. De verbeteringen aan de financiële herbeoordeling, de volgorde van betalen en de toegang tot de juiste onderhandelingen laten de gevolgen van uitgaven bij de club. Er is geen vast inkomen per gemist duel, vermogensdoel of limiet op het aantal uitspraken ingevoerd.

## Herhalen

Reeks 1 gebruikt de vier afgesloten jaarrekeningen uit spelmotor `d082b05b`, reeks 2 de eerste twee uit `d4ede470`. Voer per oorspronkelijke meetmap `node tools/jaaruitspraken27.mjs MEETMAP UITVOERMAP` uit. Vergelijk daarna met `python3 tools/wachtbalans27.py UITVOER.csv MAP7 MAP68 --laatste 2`. Laat voor een latere meting de jaargrens weg. Het script weigert dubbele clubjaren, afwijkende boedels en onvolledige meetjaren. De aantallen gelden alleen voor de onderzochte builds en afgesloten seizoenen.
