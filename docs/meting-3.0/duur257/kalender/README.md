# De markt, het speeljaar en de contractafloop

**Welke clubs je kunt meten verandert de conclusie.** In de laatste vijf seizoenen daalde de gemiddelde sterkte van alle complete vijftallen met 0,16 punt per jaar. Wie telkens dezelfde meetbare clubplaatsen volgt, ziet juist een stijging van 0,22 punt. Nieuwe, weggevallen en opnieuw toegelaten selecties verschillen sterk van clubs met een doorlopend compleet vijftal.

Per clubplaats zijn steeds dezelfde vier momenten gebruikt. De opening valt op dag 0. De markt loopt tot de ochtend van dag 27. De slotstand komt van dag 172 vóór de jaarwisseling. Daarop volgt de opening van het volgende seizoen, inclusief die van seizoen 11. Een ploeg telt mee bij vijf spelers op het rooster. Dat zegt op zichzelf niets over blessurevrij of speelgerechtigd zijn.

| Periode | Markt | Daarna tot slot | Jaarwisseling | Heel jaar, dezelfde plaatsen | Heel jaar, alle meetbare plaatsen |
|---|---:|---:|---:|---:|---:|
| Seizoen 1 | +1,043 | +0,223 | −0,317 | +0,953 | +0,918 |
| Seizoenen 1–5 | +0,886 | +0,118 | −0,512 | +0,493 | +0,499 |
| Seizoenen 6–10 | +0,850 | +0,113 | −0,758 | +0,224 | −0,158 |
| Seizoen 10 | +1,046 | +0,182 | −0,759 | +0,485 | +0,181 |

De eerste vier kolommen meten het verschil bij clubs met op beide peildagen vijf spelers. De betrokken clubs kunnen per fase verschillen. De drie fases mogen daarom niet zomaar worden opgeteld. De laatste kolom vergelijkt alle complete vijftallen per peildag. De cijfers per tijdvak zijn berekend over clubjaren.

- In seizoen 1 stegen 182 van de 272 clubs tijdens de markt, 83 bleven gelijk en zeven daalden. Op de slotdag waren 142 eigen spelers met een laatste contractjaar over. Geen van hen zat bij de volgende opening nog in dezelfde selectie. Ook alle 199 overgebleven huurlingen waren weg. Na instroom misten we één compleet vijftal.
- Over seizoenen 1–5 zijn 1.329 volledige jaarparen meetbaar. Bij de jaarwisselingen verdwenen 1.674 spelers met een aflopend contract en 1.033 huurlingen uit hun selectie. In deze periode vielen drie faillissementen.
- Over seizoenen 6–10 zijn er 1.298 volledige jaarparen, 2.080 verdwenen spelers met een aflopend contract, 793 vertrokken huurlingen en 19 faillissementen. In het tiende seizoen zijn er 265 complete selecties bij de opening en 268 bij de volgende. Slechts 262 zijn op beide momenten compleet.

Een speler die op twee peildagen ontbreekt is daarmee niet aantoonbaar gestopt. Een doorstart kan dezelfde clubplaats gebruiken. Voor de gevoeligheid zijn ook de uitkomsten zonder het jaar van faillissement en voor clubs die in de hele proef nooit failliet gingen toegevoegd. Deze laatste keuze sluit kwetsbare clubs achteraf uit.

[Alle combinaties en afzonderlijke seizoenen](momenten.csv) · [10.880 overgangen per club](verloop.csv.gz) · [Berekening](../../../../tools/kalenderparen257.py)

Twee uitvoeringen van `python3 tools/kalenderparen257.py <meetmap> <uitvoermap>` op [proef 257](../README.md) gaven identieke bestanden. De onafhankelijke [jaartelling](../breedte/jaarparen.csv) bevestigt de aantallen, richting en gemiddelde wijziging per volledig jaar. Dit meet de vroegere versie van 3.0 met startwaarde 23901. De nieuwe afwegingen voor huur en samenwerkingen zitten nog niet in die proef.

## Wat verandert bij dezelfde clubs?

Volg de clubplaatsen bij de eerste, zesde en elfde opening. Van de 272 zijn er 263 op alle drie de ochtenden meetbaar. Daaronder zitten 17 plaatsen met een faillissement en doorstart. Ze houden hun plek in de telling. Een tweede vergelijking sluit die clubs voor de hele looptijd uit.

| Keuze van de clubplaatsen | Aantal | Opening 1 | Opening 6 | Opening 11 |
|---|---:|---:|---:|---:|
| Op alle drie meetbaar | 263 | 67,51 | 69,58 | 69,03 |
| Op alle drie meetbaar en nooit failliet | 246 | 68,25 | 70,53 | 70,57 |
| Op alle 31 peildagen meetbaar en nooit failliet | 231 | 68,89 | 71,14 | 71,35 |

De laatste groep had in de eerste markt gemiddeld +0,975 punt, daarna tot de laatste speeldag +0,174 en bij de eerste jaarwisseling −0,316. Er vertrokken op dat laatste moment 118 eigen spelers met een aflopend contract. De marktmeting op dag 27 verschilt één dag van de peiling in [het landenonderzoek](../landen/README.md).

Bij de 263 vaste clubplaatsen stegen er in de eerste vijf jaar 190 en daalden er 68. In de tweede periode stegen er 131 en daalden er 127. Vijf bleven telkens gelijk. Meer stijgers dan dalers kan samengaan met een negatief gemiddelde doordat sommige dalingen groter zijn.

- Van 32 vaste plaatsen onder 55 bij de start stegen er 25 en daalden er zeven. De groep won gemiddeld 5,51 punten in de tien jaar.
- Van elf vaste plaatsen vanaf 85 bij de start stegen er drie en daalden er acht. De groep verloor gemiddeld 1,11 punt.
- In de middelste twee groepen stegen 142 van de 220, bleven twee gelijk en daalden 76.

### Nieuwe spelers in de beste vijf

In de vaste groep zijn er per keer 1.315 plaatsen in de vijf hoogste ratings. Bij gelijkstand bepaalt het speler-ID de volgorde. Van de spelers op die plekken bij opening 6 waren er 856 al op een clubrooster bij opening 1. Bij opening 11 resteerden er 525 uit de eerste lichting. Er waren toen 429 spelers voor het eerst gezien bij opening 2–6 en 361 bij opening 7–11. Een speler die al bestond als vrije speler of in het buitenland kan later voor het eerst op een van deze roosters staan. Voor het onderscheid naar geboortegeneratie en werkgever is er [een afzonderlijke telling](../aanvoer/README.md).

Bij diezelfde 263 plaatsen daalde het aantal spelers onder 23 in de vijf van 253 via 226 naar 148. Vanaf 30 jaar steeg het aantal van 361 via 541 naar 558. Ouderdom van de kern en het verdwijnen van een club uit de telling zijn daarmee afzonderlijk te volgen.

### Welke clubs ontbreken?

Over alle elf openingen hadden 41 clubs op minstens één ochtend geen vijftal. Bij 38 werd later weer minstens één complete opening gezien. In totaal waren er 40 terugkeren. De negen uitvallers voor de drie vaste meetmomenten zijn bij opening 6 Lokeren, Heist, Knokke, Oostende en Portimonense, en bij opening 11 Annecy, Lommel, Tubize en Farense. Alle vijf van opening 6 kwamen later weer terug in de telling. Een meetbaar vijftal zegt nog niets over de feitelijke inschrijving.

[Alle clubplaatsen, afwezigheid en terugkeer](plaatsen.csv) · [Leeftijden en instroom](vaste.csv) · [Uitsplitsing naar oorspronkelijk niveau en sterkte](verandering.csv)

Twee berekeningen met `python3 tools/vasteclubs257.py <meetmap> <uitvoermap>` gaven identieke bestanden. [Het meetprogramma](../../../../tools/vasteclubs257.py) gebruikt de elf oorspronkelijke openingen en de cijfers uit deze map.
