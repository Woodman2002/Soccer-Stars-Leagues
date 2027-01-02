# Onafhankelijke controle van de opdracht en videowensen

Momentopname van `docs/werkopdracht.md` met SHA-256 `cd89477c560bd9e21cffc95df97f9aec20eb9aecb81bda404dc183aa1982de9e`. De lijst in de repository blijft leidend. Deze controle gebruikt de plaatselijke bronstukken en proeven. De zes films en de volledige historische conversatie zijn niet opnieuw beoordeeld.

## Bronnen en telling

De originele DOCX heeft SHA-256 `44de5670c8a953afd87c7a7e8ab8813cec0552e7dcffa5baf066f5a3f522fd74`. Alle 3.258 niet-lege alinea’s, inclusief tabellen, zijn op volgorde en inhoud gelijk na normalisatie van de opmaak. Alle 2.067 tags hebben dezelfde tekst en rubriek. De vijf clubopdrachten zijn intact. De 2.118 artikelen onder `#list` in de HTML zijn integraal gelijk aan de overeenkomstige Markdown-regels, inclusief status en bewijs.

| Herkomst | Getoetst | Bezig | Open | Buiten opdracht |
|---|---:|---:|---:|---:|
| Word | 1.869 | 23 | 174 | 1 |
| Clubwissels | 5 | 0 | 0 | 0 |
| Video en latere gebruikerswensen | 39 | 5 | 2 | 0 |
| Totaal | 1.913 | 28 | 176 | 1 |

Er zijn zes beantwoorde regels in `docs/vragen.txt` en geen beslissingen die nu een keuze van de maker vragen. De afgezonderde 664 valt onder de uitsluiting in 37-10. Bij H-022 zijn de twee functies geïdentificeerd en apart getest. De oorspronkelijke losse patch blijft onzeker. De historische afwijkingen 12-29 en H-M02 staan terecht nog in onderzoek. Ook de algemene G-regels en de eindcontrole blijven afzonderlijk nodig.

De controle is herhaalbaar met de XML-lezer in `docs/meting-3.0/video/broncontrole.md`. Lees voor de actuele lijst de bestanden uit `docs` in plaats van het oude Git-object. Sla bij de vergelijking met Word behalve CL ook de koppen `#### Aanvullingen uit de schermopnames` en VID-regels over. Neem deze regels wel mee bij de vergelijking met HTML. Gebruik voor de controle van de vijf clubregels en de woordelijke volgorde `tools.voortgang.read`. Op deze stand gaf `python3 -B tests/checklist.py` vier geslaagde controles, inclusief zonder scripts en filterherstel op 320 pixels. De SHA-256 van de 46 groepen, codes en labels van de VID-regels in lijstvolgorde, telkens tabgescheiden met LF, is `fd03f815b2e2809794998f0973f17d82d1b5caa4fb14bcd9cf5b7ead9d2e36bf`. De generator accepteert iedere geldige deelverzameling VID-regels. Een verdwenen VID-regel zou daardoor op zichzelf geen foutmelding veroorzaken.

## Zes opnamen

De vier teksten `../scratch/video-{eerste,markt,wedstrijden,laatste}.md` zijn letterlijk opgenomen in `docs/meting-3.0/video/README.md`. Ze bevatten 10, 22, 36 en 8 tijdvensters. Samen 76 vensters. De 46 aanvullende controles in 26 rubrieken bundelen gedeelde wensen, latere aanvullingen en terugkerende onderwerpen.

| Opname | Vindplaatsen onder VID en oorspronkelijke lijst |
|---|---|
| 114323 | Offline geluid 38, wedstrijdsituaties 05, uitrand en geluidsbalans 07, start 17, inschrijving 11, oefenverzoek 34, speler en bod 12–13. |
| 115550 | Kennis, schatting en filters 14, voorzieningen 20, opstellingen 04, clubbezoek 19 en behoud menu 35. |
| 120254 | Clubgegevens 19, noodverkoop 20, betalingen 25, scouting en contracten 12–14, jeugd 15, selectie 11, aandelen 29, trainerszaken 16–17 en wereldnieuws 35. |
| 121038 | Tempo, wedstrijdbelang, tactische acties en duels tussen zwakke clubs 05, rangnummers 22. Werkelijke veldsterkte en menselijke moeilijkheid ook in 40-25, 05-20 en N-16. |
| 123115 | Hoek, doellijn, risico en tempo 05, xG 06, uitrand 07, agenda en inschrijving 25 en 11, variatie in doelen 21, aandelen en oprichting 29–30, overzicht 35. |
| 134137 | Clubpartners en clubbezoek 19, spelerskaart 12–14, cijfers en marktwaarde 33, bereik 08, training 09, dagknop 34, lege schermen en vormgeving 35. |

In de dossiers staat bijvoorbeeld de gewone openingsuitnodiging bij een start als clubtrainer, afhankelijk van vrije datum en geschikte tegenstander. Bij een vrije start volgt die niet. Zie `src/world/career.js` en `tests/oefenplanner.test.mjs`. De proef bij VID-05-02 wisselt de vaardigheden op hetzelfde bord. Die proef toont de reactie op een ander vijftal en laat de meerjarige vraag bij VID-40-01 open. De geopperde waardegrafiek is onderzocht in `docs/meting-3.0/markt/loopbaanwaarde49.md`. Historische marktwaarden zijn niet altijd bewaard.

## Oordeel en resterende dekking

- De mobiele proeven voor 35-08, X-01 en VID-13-03 waren in Chromium uitgevoerd. Na de terugmelding staan deze op Bezig, met het eerdere bewijs behouden. Een echte Android-terugtoets, start op een telefoon en schermtoetsenbord blijven te toetsen. Zie ook `docs/bediening-hercontrole-3.0.md`, slotparagraaf met meetbeperkingen. Open of lopend blijven ook VID-07-02 voor de mix op een toestel en VID-35-01 voor begrijpelijkheid, lege schermen en visuele samenhang.
- VID-11-03 en VID-40-01 tot en met 03 vragen nog metingen onder de actuele regels. De eerste-huurcontrole onder VID-12-04 dekt zowel alle tekorten op de tien peildagen van 257 als een daadwerkelijk herhaalde marktdag bij Fortuna. De gedocumenteerde controles voor eerdere spelmotoren bewijzen geen uitkomst op de nieuwe motor.
- De nieuwste vrijwillige huurlijst, de benadering van bekende spelers zonder advertentie en het akkoord van de menselijke verhuurder staan in de voortgangstekst en `docs/meting-3.0/duur327`. Het bewijs bij H-A03 gaat over een bestaand contract op dag 85 en bij VID-13-02 onder meer over huur uit het buitenland. Verbind bij de hertoets de aanvullende binnenlandse route ook met `tests/huurinitiatief49.test.mjs`, `tests/huuraanvraag49.test.mjs` en `tests/huurvoorstel49.py`, bij voorkeur bij 12-17, 12-18 of VID-13-02. De algemene controles 12-03 en H-M15 op gelijkheid van initiatief, informatie en bevoegdheid blijven afzonderlijk van kracht.

De brontelling geeft geen reden om een onderdeel uit Word of een opname geheel als verloren te behandelen. Ze is geen verklaring dat elk afzonderlijk vinkje al opnieuw op de laatste ZIP is getest.
