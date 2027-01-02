# Wie vertrekt, wie neemt over en wie keert terug?

Onderzoek bij 17-17. [De volledige reeks per dienstverband](meting-3.0/trainers/ketens17.jsonl) legt 1.681 aanstellingen vast in twee verschillende versies van dezelfde spelwereld. De regels verwijzen naar elkaar via de trainer én via de werkgever. De uitkomsten van de twee versies horen afzonderlijk gelezen te worden.

## Grenzen van de historische controle

De [herhaling van alle tien seizoenen van 2.41](meting-3.0/trainers/241/README.md) met startwaarde 23901 telt 416 ontslagen met een opvolger op dezelfde dag, 184 directe overstappen en 637 tijdelijke overnames door een assistent in die tien seizoenen. Dat zijn de aantallen uit het teruggevonden verslag. Bij de jaarwisselingen kwamen er nog 138 ontslagen bij. Van de 554 ontslagen zijn er 382 gevolgd door een nieuwe baan bij een club of bond. De oorspronkelijke individuele registraties en telregels ontbreken. Zo is 637 óók het aantal registraties ‘Einde interim’ vóór de laatste jaarwisseling, met deels andere personen.

In 3.0 is de oudere proef met 992 aanstellingen in [trainers-3.0.md](trainers-3.0.md) afzonderlijk herhaald op dag 17 van seizoen 5 van controle 7. De gegevens stemmen volledig overeen met [sporen.json](meting-3.0/trainers/sporen.json). Een optelsom van meerdere simulaties met dezelfde startwereld zou veel gebeurtenissen dubbel tellen. Daarom staat ook de langere waarneming van controle 68 apart.

## Vergelijkbare meetmomenten

Beide reeksen begonnen met startwaarde 23901, 272 clubs en 87 landen. De eerste twee kolommen sluiten af op 5 juli 2028, de laatste op 5 juli 2030. De simulaties zijn eerder uitgevoerd. De aparte proeven met cursusafspraken hieronder gebruiken de gewijzigde spelcode.

| Gebeurtenis of toestand | 68 na 2 seizoenen | 121 na 2 seizoenen | 68 na 4 seizoenen |
|---|---:|---:|---:|
| Dienstverbanden inclusief de beginsituatie | 675 | 684 | 997 |
| Lopend bij afsluiting | 359 | 359 | 359 |
| Ontslagen | 103 | 107 | 208 |
| Waarvan opgevolgd door een assistent | 75 | 82 | 147 |
| Waarvan opgevolgd door een vaste trainer | 28 | 25 | 61 |
| Na ontslag op de vrije markt aangetroffen | 87 | 83 | 180 |
| Daarvan inmiddels weer aangesteld | 19 | 10 | 92 |
| Na ontslag een volgende clubfunctie | 35 | 34 | 109 |
| Na ontslag een volgende bondsfunctie | 0 | 0 | 11 |
| Na ontslag nog geen vervolg waargenomen | 68 | 73 | 88 |
| Overstap als geregistreerde vertrekreden, inclusief na contract | 58 | 63 | 111 |
| Andere werkgever op dezelfde datum | 47 | 56 | 81 |
| Andere werkgever bij de aansluitende seizoensopening | 19 | 14 | 43 |
| Totaal met aansluitend werk bij een andere werkgever | 66 | 70 | 124 |
| Tijdelijke aanstellingen | 148 | 157 | 280 |
| Afgesloten met einde interim | 135 | 146 | 263 |
| Nog tijdelijk werkzaam | 13 | 11 | 17 |
| Volgende interimperiode van dezelfde persoon bij dezelfde club | 25 | 33 | 110 |
| Tijdelijke aanstelling afgesloten als ontslag | 0 | 0 | 0 |
| Pensioen als geregistreerde vertrekreden | 1 | 1 | 4 |

Een overstap heeft twee mogelijke tellingen. In de lange reeks zijn er 111 expliciete overstapredenen. Daarvan liggen 81 op dezelfde datum en 30 tussen seizoensslot en de volgende opening. Bij nog eens negen ontslagen en vier vrijwillige vertrekken begon de trainer bij de eerstvolgende seizoensopening elders. Zo ontstaan 124 aansluitende banen, waarvan 43 tussen seizoenen. Van de 111 expliciete overstappen gingen er 104 van club naar club, zes van bond naar bond en één van bond naar club.

De vrije markt is op vaste meetdagen gecontroleerd. Zo zijn er in de lange reeks na 208 ontslagen 120 volgende functies gevonden. Bij 92 daarvan was de trainer tussendoor aantoonbaar beschikbaar. De overige 28 kunnen een kort of direct vervolg hebben gehad. Van de 88 zonder waargenomen vervolg waren er op de peildag nog 74 vrij. De andere 14 waren buiten beeld. Alleen een geregistreerd pensioen geldt als zodanig.

## De gebeurtenissen achter de telling

De nummers verwijzen naar veld `n` binnen de betreffende reeks.

- **121, Bayer Leverkusen.** Przemysław Zając ging na afloop van zijn contract naar Paris Saint-Germain (71 → 527). Assistent Nicolas Lechner nam van 5 tot 19 juli 2027 over (517). Jesse Vos was eerder ontslagen bij Go Ahead Eagles (9) en stond op 5 juli op de vrije markt. Hij begon 19 juli in Leverkusen en werd op 18 oktober ontslagen (534). Lechner nam opnieuw waar (583) tot Borja González op 1 november begon (603). Toen González na zijn contract vertrok, nam Lechner op 5 juli 2028 voor de derde keer over (660). De eerste twee interimperiodes eindigden bij een vaste benoeming. Vos had twee afzonderlijke ontslagen bij twee clubs.
- **121, twee directe overstappen.** Mees van der Heijden ging op 27 september 2026 van Excelsior naar Genk en op 22 november van Genk naar Everton (15 → 404 → 484). Bij Excelsior overbrugde Cho Jun-ho vier weken tot Sander Pedersen begon (15 → 401 → 440).
- **68, terugkeer na ontslag.** Chelsea ontsloeg Conor Thompson op 18 oktober 2028 (38). Hij stond op 16 december op de vrije markt en keerde op 25 oktober 2029 bij Chelsea terug (889). De oude aanstelling bleef afgesloten. Bij PSV volgde na het ontslag van Tygo van Vliet de assistent Oussama Kharbouch, daarna Marko Matić en na diens ontslag opnieuw Kharbouch (1 → 408 → 445 → 591). Van Vliet ging later naar West Brom (926).
- **68, landsploeg na clubbaan.** Pedro Silva verruilde Manchester United na zijn contract voor Liverpool (40 → 644). Na zijn ontslag op 6 september 2029 was hij in december aantoonbaar vrij. Op 5 juli 2030 begon hij bij Hongarije (987).
- **68, pensioen.** Jearl Celestina stopte na seizoen 3 bij Leicester City. Alfie Lloyd begon bij de volgende opening (63 → 792). Geen van de vier geregistreerde gepensioneerden keerde terug in de beschikbare periode.

## Controle van de registraties

Per moment zijn de lopende banen vergeleken met de aanwezige clubtrainers en bondscoaches. Geen trainer kwam tegelijk voor bij een werkgever, in de reservestaf of op de vrije markt. Ieder afgesloten dienstverband heeft in deze reeksen een opvolger bij die werkgever. Er is gecontroleerd op overlap per werkgever en per trainer en op wijzigingen in al gesloten dossiers.

De tijdelijke rol is afgeleid uit de aanstellingsgeschiedenis van de club en de waargenomen functie. De ontslagreden komt pas daarna in beeld. Van de 280 tijdelijke functies in de lange reeks waren 273 als assistent aangesteld, zes al tijdelijk actief bij de start en één een vervanger bij Boavista (835). De reeks bevat 170 verschillende personen in deze rollen. In de onderzochte werelden had de menselijke trainer geen dubbelrol. De afzonderlijke tests met een nationale functie staan bij [de banenmarkt](banenmarkt-3.0.md).

### Afwikkeling van een opleiding op de ontslagdag

De kalender verwerkte de les vóór het bestuursbesluit. Bij de AI kon een lopende afspraak na ontslag tot de volgende speeldag actief blijven. De oude clubafspraak eindigt nu wanneer het dienstverband sluit. Een eerder afgerekende vrijwillige overstap en een afspraak met de nieuwe club blijven intact. Bij ontslag volgt geen terugbetaling. De gevolgde les en de kosten van die les blijven staan.

Twee gecontroleerde proeven bij Bayern München gebruiken dezelfde verliesreeks voor de beoordeling van een menselijke trainer en een AI-trainer. De lesvervanger blijft eerst lid van de staf. Het werkelijke bestuursbesluit opent de interimperiode. Na aanstelling van de vaste opvolger keert de waarnemer terug naar de staf. In beide gevallen staan in het dossier één ontslag, één einde interim en één open dienstverband. De tests controleren lesgeld, eindloon, ontslagvergoeding, interimloon en de kosten van de opvolging in de kas en bij de trainer. Herladen en herhaling van de verwerking leveren geen tweede vertrek of afschrijving op.

Een afzonderlijke proef met een directe overstap op dag 91 gebruikte een les van € 175. De oude club betaalde € 88, de trainer € 87. Bij vrijwillig vertrek ontving de oude club eenmaal € 82 terug. De koper betaalde daarnaast de overeengekomen € 14.000 afkoop. De lesvervanger nam bij de achterblijvende club over. Deze gecontroleerde proeven toetsen de volgorde en boekhouding. Ze geven geen schatting van ontslagkansen.

### Oudere carrières

De offline Pages-ZIP importeerde twee standen van 2.48 uit startwereld 23901. Op dag 91 van seizoen 1 stonden 404 banen geregistreerd, waaronder 19 ontslagen en 17 afgesloten interimperiodes. Op de openingsdag van seizoen 2 waren dat 515 banen, 50 ontslagen en 66 afgesloten interimperiodes. In beide gevallen zijn de geïmporteerde en opnieuw geladen carrière geëxporteerd en met de bron vergeleken. Alle dienstverbanden, identiteit van trainers per werkgever, beschikbare assistenten, vrije trainers, clubkassen en het privévermogen bleven gelijk. Er zijn bij import geen inschrijvingen toegevoegd.

## Herhalen

In het JSONL-bestand begint iedere reeks met de volledige versiecode van de worker, de SHA-256 per bronbestand en de telling per seizoensopening. Daarna volgt één regel per functie. `coachPrev` en `coachNext` volgen de trainer. `employerPrev` en `employerNext` volgen de club of bond. `freeAt` verwijst naar de eerste waargenomen beschikbaarheid na deze functie. `now` geeft de toestand van de persoon bij de laatste meting. In de opdrachten hieronder zijn de mappen van de oorspronkelijke simulaties als omgevingsvariabele opgegeven.

```bash
node tools/ketens17.mjs "$CONTROLE68" 4 > /tmp/ketens17.jsonl
node tools/ketens17.mjs "$CONTROLE121" 2 >> /tmp/ketens17.jsonl
cmp docs/meting-3.0/trainers/ketens17.jsonl /tmp/ketens17.jsonl
python3 tools/build.py --release
node --test --test-concurrency=1 tests/{coach-*,opleiding49,owner-authority42,owner-replacement42,trainerskeuze49,opslag49,sollicitatie49,bondscoach44}.test.mjs
python3 tests/ketens17.py "$BASIS48/before-1-91.v8.gz" "$BASIS48/after-1.v8"
```
