# Een lopend bod op een vrije speler

## Wat de eerdere wereld liet zien

In proefwereld 2.42R met seed 23901 begonnen 39 clubs met een gemiddelde rating onder 55. Alle 27 die na vijf gespeelde seizoenen nog minstens acht eigen spelers hadden, stonden toen hoger dan bij de start. Tussentijds daalde hun eigen vijftal wel 15 keer. Voor de hele groep van 39 hadden 168 van de 195 jaarovergangen aan beide kanten een volledig eigen vijftal. Daarvan stegen er 137, bleven er 9 gelijk en daalden er 22. Een onvolledig vijftal blijft buiten deze vergelijking.

Bij 17 clubs waren er samen 35 jaarovergangen met aan beide kanten minstens negen eigen spelers, een positieve kas die de schuld dekte, geen achterstand en een loonsom binnen de structurele ruimte. Hiervan stegen er 34. De gemiddelde winst van 1,62 punten bestond uit 0,24 bij blijvers, 0,64 via vrije spelers, 0,34 via voorcontracten, 0,24 via koop, 0,15 via eigen jeugd en 0,01 via de eigen bank. Elke nieuwkomer telt met zijn rating bij de volgende opening tegenover het gemiddelde van de vervangen plaatsen, gedeeld door vijf. Selecteren op dekking aan het einde kan de uitkomst beïnvloeden. Bij uitsluitend dekking vooraf stegen 68 van de 72 meetbare vijftallen.

Over alle 168 meetbare overgangen kwamen 104 spelers via de gewone vrije markt in het vijftal. Een speler kan in meerdere jaren meetellen. De herkomst was als volgt.

| Bij eerste waarneming | Wissels |
|---|---:|
| Vrij bij de opening van seizoen 1 | 21 |
| Prof in de acht landen | 28 |
| Prof bij een externe werkgever | 23 |
| Nieuwe jeugd bij de acht landen | 30 |
| Nieuwe jeugd buiten de acht landen | 2 |

Bij 30 van de 104 wissels tekende de speler zijn eerste profcontract. Bij de opleiding hadden deze 30 gemiddeld al 54,73 punten en bij ondertekening 55,63. De vervangen plaatsen hadden gemiddeld 51,39 punten. Van de 74 wissels met een vorig loon bedroeg het mediane nieuwe loon bij de volgende opening 107% van het oude. Dit zijn geselecteerde aanwinsten. Die cijfers bewijzen op zichzelf geen overmatige jeugdgroei of algemeen te lage looneisen.

## Waar de informatie verloren ging

In de hele wereld begon de eerste geregistreerde vrije biedronde per speler en seizoen 391 keer met een voorstel uit de acht landen waarover de speler op een latere dag wilde beslissen. In vier gevallen bood daarna ook een externe werkgever op een latere dag mee in dezelfde ronde. In omgekeerde richting gebeurde dat 16 keer bij 65 uitgestelde beslissingen. De markten verschillen in omvang, behoefte en middelen. Uit deze telling alleen valt de reden van een individueel bod niet af te leiden.

De code liet wel een concrete ongelijkheid zien. Alleen de acht landen registreerden bij het bekijken van vrije spelers tijdelijk interesse voor een terugbelverzoek. De dagelijkse opschoning verwijderde alle werkgevers buiten die landen. De zaakwaarnemer sloeg hen bij vrije spelers bovendien over en hun zoekroutine sloeg een teruggebelde vrije speler op een dag zonder gewone zoekopdracht opnieuw over.

## Hoe de belronde nu werkt

* Beide soorten werkgevers gebruiken de bestaande beoordeling van een bekeken vrije speler en dezelfde tijdelijkheid van belangstelling. Verlopen contacten en verdwenen werkgevers worden opgeruimd. Een scoutverslag alleen geeft geen recht op een uitnodiging.
* De zaakwaarnemer controleert of een werkelijk ingediend voorstel nog uitvoerbaar is. Een geïnteresseerd team krijgt alleen de identiteit van de vrije speler. Het bekijkt zelf zijn selectie, scoutinschatting en contractruimte en kan van een bod afzien. Een lopend eigen bod wordt niet verdubbeld.
* Beide zoekrondes horen over bestaande voorstellen. De buitenlandse zoekronde loopt in de code als eerste. Een nieuw bod uit die ronde telt meteen mee bij de keuze van de speler, maar levert de tweede zoekronde diezelfde dag geen extra terugbelkans op. Een zelfstandig gevonden tegenbod blijft mogelijk. Een al vóór de zoekrondes geactiveerd voorstel is voor beide kanten bereikbaar.
* De oorspronkelijke beslisdag blijft staan. De speler kan vandaag tekenen. De bestaande volglijst voor de manager en de eigenaar blijft werken. Er is geen wijziging in de generatie van spelers, beloning voor een oproep of verplicht aantal biedingen.

## Gerichte controle

De vier proeven in `tests/wereldcontacten42.mjs` werken met een historisch vrij spelersdossier. Ze vergelijken aanbiedingen door de manager en de computer, bewaren en herladen, verstrijken van interesse en bedenktijd, een ingetrokken of financieel onhoudbaar bod, een buitenlandse reactie buiten een geplande zoekdag en de volgorde van de twee markten. Een oud ongeldig bod mag geen nieuwe buitenlandse aanbieding voortijdig zichtbaar maken. De proeven zijn ook opgenomen in `tests/engine.test.mjs`.

Deze controles toetsen wat een werkgever kan weten en besluiten. Hoe vaak dit op langere termijn een transfer of de kracht van een club verandert, moet in gespeelde werelden worden gemeten. De cijfers hierboven dateren van vóór de aanpassing.

## Betalen op het juiste moment

De werkgevers buiten de acht landen ontvangen hun vaste jaarbaten bij de jaarafrekening. In de eerste proef moest daarnaast het hele jaarloon van een nieuwe speler direct op hun rekening staan. Een kleine kas kon daardoor zelfs een betaalbaar eerste contract zonder tekenpremie blokkeren. In wereld 23901, seizoen 5, dag 14 had Curaçao € 1.182 in kas en na de lopende lonen € 343.624 geraamde jaarruimte. Een aanbod van € 1.000 tekengeld en € 100 per week voor de resterende 47,75 loonweken paste. Het oude kasvereiste hield het tegen.

De beoordeling volgt nu de betaalmomenten.

- Transfersom en tekengeld zijn direct nodig. Bij de vergelijking van kandidaten houdt de werkgever ook rekening met bedragen voor lopende voorstellen.
- De lopende jaarrekening draagt het salaris vanaf de datum van indiensttreding. Een uitlenende werkgever betaalt tot de huur ingaat zelf het volle loon en verrekent daarna het afgesproken deel. Een ouder huurregister haalt de ingangsdag uit het spelerscontract.
- De rekening voor het volgende jaar bevat ook doorlopende contracten, terugkerende huurlingen en nieuwe voorcontracten. Ondertekening in het korte slot van het jaar kan een heel volgend loonjaar meebrengen.
- Het bestuur vergelijkt het structurele loon op jaarbasis bij de keuze tussen kandidaten. Een financieel uitvoerbare aanbieding kan sportief of strategisch onwenselijk blijven. De speler heeft een eigen afweging.
- Bij een transfervrije speler kan ook een buitenlandse werkgever de persoonlijke tegenvraag opnieuw beoordelen. De voorwaarden, beschikbare kas en eigen onderhandelingsruimte worden opnieuw getoetst. Dezelfde vraag kan dus uitlopen op een verbeterd bod of het einde van het gesprek.

Voor reproductie met de gebouwde bron volstaat `node --test tests/{foreign-funds42,foreign-counter42,buitenbeleid42,loan-choice42}.test.mjs`. De gerichte financiële proeven veranderen afzonderlijke omstandigheden en zeggen niets over de frequentie van transfers in een volledige carrière. Het buitenlandse model blijft één samengevoegde werkgever per land met een eigen opleidingsgroep en jaarrekening. Alleen de acht speelbare landen hebben een volledige clubkalender.
