# Waarom koopt een club een speler die kort daarvoor vrij was?

In proef 257 vonden we **acht snelle doorverkopen na een vrije overeenkomst**. Coventry City en FC Utrecht hadden dezelfde speler kort daarvoor al een geldig aanbod gedaan en verloren. Vijf andere kopers komen pas na de vrije handtekening in de onderzochte acties in beeld. Hannover 96 kende de speler al bij zijn vorige werkgever. Niemand kreeg een automatisch recht op de speler.

Dit onderzoek bij H-M12 volgt de eerste overeenkomst, de verkoop en de latere betalingen. De [acht afrekeningen](dossiers.csv) laten zien dat de twee grootste verkopen samen 92,14% van het vaste saldo uitmaken. Een enkele terugkoop verderop in de loopbaan kan meer kosten dan de eerste verkoop opleverde.

## Wat is er over van de dertien oudere gevallen?

De oorspronkelijke teller in `cf67acc:tools/markt43.py`, regels 307–312 en 471–481, onderscheidt de aansluiting na een voorcontract van een nieuwe vrije handtekening. Hij telt de eerstvolgende verkoop door die werkgever in hetzelfde seizoen. Huur onderbreekt de reeks niet. Hoogstens 26 dagen tussen beide stappen is de onderzoeksgrens. Een verkoop op dag 164 kan daar dus ook onder vallen.

| Bron | Periode | Doorverkoop na vrije handtekening | Daarvan binnen 26 dagen |
|---|---|---:|---:|
| [Oorspronkelijk verslag 2.43](../../../archief/uitkomsten-2.43.md) | S1–10 | 71 | 13 |
| [Herhaling met de 2.43-programma’s](../../markt/slot-koster49.md) | S1–2 | 14 | 3 |
| [Proef 121](../../markt/vrijeverkoop121.md) | S1–10 | 52 | 19 |
| [Proef 257 per seizoen](tellingen.csv) | S1–10 | 42 | 8 |

De bewaargegevens begrenzen de vergelijking. De oude tekst is byte voor byte gelijk aan `cf67acc:docs/uitkomsten-2.43.md`. Alleen Levi Koster staat daar bij naam. De oude Pages-ZIP bevat de programma’s en spelmiddelen. In de bestanden van die commit, de aangeleverde bronnen van 2.41 en 2.42AE en de lokale herhalingen zijn geen tien seizoenen met de dertien oorspronkelijke beslisdossiers aangetroffen. De langste bewaarde herhaling van 2.43 heeft 26 blokken tot S3 dag 0. De broncontrole las alle 26 opnieuw en vergeleek de hashes en alle drie contractketens met de eerdere meting. De twee andere spelers daarin zijn Mukau en Ngamaleu. Of ze ook in de oorspronkelijke dertien stonden, is onbekend.

Bij [Koster](../../markt/koster.md) stemmen naam, clubs, twee dagen, € 3.000 tekengeld en € 775.000 verkoopprijs overeen. In de herhaling was Brentford de enige eerste bieder. Fulham kwam op dag 2 in beeld. Na € 1.359,33 loon resteerde € 770.640,67 voor Brentford. Inclusief de verliesgevende terugkoop en nieuwe verkoop bleef € 434.266 over. De twee promotiebetalingen vervielen. De eerste bieders en lonen uit de herhaling zijn geen teruggevonden individuele gegevens van de oude proef.

**De dertien snelle registraties in 257 zijn toevallig even talrijk.** Van 63 doorverkopen na een registratie zonder overdrachtssom volgden 21 op een voorcontract. Daaronder waren vijf snelle registraties, van Wouters, Radić, Tazi, Ndiaye en Schouten. De [oorspronkelijke koppels](overgangen.json.gz) en de [marktwaarnemingen](waarnemingen.json.gz) scheiden de vijf van de acht nieuwe overeenkomsten. De cijfers uit verschillende versies zeggen op zichzelf niets over de kans in een nieuwe carrière.

## Welke informatie hadden de clubs?

De [twintig ingediende voorstellen](keuzes.csv) bevatten ook de vier verloren vrije biedingen. De inschatting en het kennispercentage komen uit het eigen rapport bij het voorstel. Bij wachten tot de beslisdag zijn het beginnende en het uiteindelijke weekloon apart opgenomen. De eerste waargenomen actie van de koper betreft volgen, een prijsbeoordeling of een onderhandeling in dat seizoen. De registratie sluit eerdere kennis of belangstelling buiten die waarnemingen niet uit.

| Speler | Tussenclub, schatting en kennis | Koper, schatting en kennis | Eerste actie koper | Vrij getekend → verkocht | Vast saldo tussenclub |
|---|---|---|---:|---:|---:|
| Saman Jahanbakhsh | Lens 71 · 70% | Coventry City 72 · 67% | 5 | S3 dag 6 → 9 | € 1.665.125 |
| Morgan Wood | Arsenal 89 · 89% | Roma 88 · 79% | 14 | S4 dag 10 → 14 | € 25.746.500 |
| Fernando Hernández | Porto 66 · 83% | Bologna 66 · 82% | 20 | S4 dag 5 → 20 | € 996.125 |
| Kieran Sinclair | Crystal Palace 87 · 78% | Villarreal 88 · 97% | 17 | S7 dag 9 → 26 | € 44.808.000 |
| Nacho Iglesias | Sassuolo 67 · 65% | Marseille 66 · 76% | 22 | S8 dag 4 → 22 | € 1.068.770,83 |
| Fernando Delgado | Granada 68 · 53% | FC Utrecht 66 · 67% | 1 | S9 dag 1 → 10 | € 845.666,67 |
| David Navarro | Vitória SC 67 · 64% | Granada 69 · 53% | 11 | S9 dag 1 → 12 | € 1.384.666,67 |
| Mattéo André | Bastia 56 · 50% | Hannover 96 57 · 28% | 6 | S10 dag 139 → 164 | € 58.100 |

Bij de zestien getekende contracten staat telkens een aanvaardbare persoonlijke onderhandeling. Bij zeven volgde voor ondertekening ook een geldige herbeoordeling op de markt. Negen gingen rechtstreeks door. Alle acht tweede werkgevers bereikten een persoonlijk akkoord. Zeven betaalden de afkoopsom. De achtste, Villarreal, bereikte ook een akkoord over de verkoopprijs en een winstaandeel. Bij dezelfde speler kan een beoordeling meermaals voorkomen. Bij Hannover staan twee inhoudelijk gelijke positieve beoordelingen tegenover één ingediend bod en één handtekening.

### Waarom Coventry en Utrecht eerst misgrepen

Coventry bood de vrije Jahanbakhsh € 8.400 per week en € 10.000 tekengeld. Lens verhoogde het weekloon van € 7.400 naar € 7.500 en bood € 112.000 tekengeld. De speler koos Lens. Beide aanbiedingen waren driejarig voor de rol van jeugdspeler. Bij de overstap op dag 9 bood Coventry € 9.600 per week en de rol van toekomstig talent. De inschatting bleef 72 bij 67% kennis. De afkoopsom van € 1.784.000 paste binnen de eigen limiet van € 2.912.000. Een veranderd scoutrapport verklaart deze stap dus niet.

Bij Delgado waren op de ochtend van dag 1 nog drie werkgevers in de race. We herhaalden dag 0 en 1 van S9 met de motor van 257. Direct vóór de definitieve keuze zijn de drie voorstellen op afzonderlijke kopieën beoordeeld met de historische worker en met de latere werkversie `8ad180ca`. De [persoonlijke beoordeling](keuzes.jsonl) viel voor beide versies gelijk uit.

| Club | Laatste weekloon | Jaren | Tekengeld | Rol | Afkoop | Voorkeur speler |
|---|---:|---:|---:|---|---:|---:|
| Granada | € 3.500 | 4 | € 17.000 | Toekomstig talent | € 872.000 | 1,041 |
| Girona | € 3.550 | 3 | € 16.000 | Jeugdspeler | Geen | 1,028 |
| FC Utrecht | € 3.500 | 4 | € 19.000 | Jeugdspeler | € 1.314.000 | 0,980 |

Granada begon op € 3.000, Girona op € 3.300. De keuze volgt de [waardering van het hele pakket](../../../../src/world/deals/contractvoorstel.js). Alle drie waren geldig, Granada had de hoogste score. Bij uitsluitend € 1 per week verviel in beide versies elk voorstel. Op dag 10 was het oude vrije aanbod van Utrecht voorbij. De transfer voor € 872.000 bleef € 20.000 onder de koperslimiet. Utrecht bood als enige een vast overnamevoorstel en Delgado tekende voor € 3.350 per week en € 9.000 tekengeld. De oude registratie bevestigt deze tweede overeenkomst. De proef op twee versies betreft bij Delgado uitsluitend de eerdere keuze.

### Een datum buiten de eerste marktperiode

Hannover bekeek André op dag 6, 61 en 107 nog bij La Louvière. Bij de vraag van € 164.000 waren de limieten € 0, € 134.000 en € 118.000. Het contract werd op dag 137 met wederzijds goedvinden voor € 0 beëindigd. Bastia legde hem twee dagen later vast. Hannover betaalde op dag 164 de nieuwe afkoopsom van € 69.000. De speellijsten tonen André bij Bastia op dag 139 en 146 zonder minuten. De eerdere belangstelling betrof dus een ander contract.

Ook de volledige bieddag 164 is in de oude wereld herhaald. Beide versies keurden het voorstel van € 1.000 per week, € 2.000 tekengeld en drie volle seizoenen goed. Bij € 1 per week weigerden beide het. De oude motor boekte de verkoop eenmaal. Het resterende deel van S10 telt bij deze kalenderdatum mee, zodat het spelersregister vóór de jaarwisseling vier contractjaren aangeeft en daarna drie. In de [eerstvolgende opening](overgangen.json.gz) was het weekloon na promotie € 1.120. De promotieafspraak van € 5.900 en de verhoging tellen buiten het pakket bij ongewijzigd aanvangsloon. Eerste worden in de wachtkamer geeft geen recht op de titelpremie voor een gewone divisie.

## Wie hield welk bedrag over?

| Rekening bij overdracht | Bedrag |
|---|---:|
| Verkregen transfersommen | € 78.091.000 |
| Tekenpremies bij de tussenclubs | € 1.083.000 |
| Verschuldigd loon tot verkoop | € 435.045,83 |
| Vast saldo van de tussenclubs | **€ 76.572.954,17** |
| Spelers tot en met de tweede tekenpremie | € 1.855.045,83 |
| Kopers inclusief koopsom, tekengeld en resterende duur tegen aanvangsloon | € 103.080.175 |
| Latere uitbetaling aan een tussenclub | € 9.100 |

De mediaan van het vaste saldo is € 1.226.718,75. Vijf spelers kwamen uit een opleiding, twee na contractafloop en één na ontbinding. De eerdere werkgever of opleiding ontving in deze acht gevallen geen som voor de vrijgave of verkoop. Bij Wood waren de eerdere werkgever en de tussenclub allebei Arsenal. De bruto aanvangskosten van de kopers staan los van de opbrengst van de tussenclubs. Een eerdere uitdiensttreding, niveauclausule of premie kan de werkelijke uitgave wijzigen.

De rekeningen gebruiken breuken van de 52 betaalweken en de getekende lonen. Bij alle acht zijn nul wedstrijdminuten en nul verdiende wedstrijdpremies bij de tussenclub gevonden. De acht eerste verkopen bevatten geen gespreide betaling, voorwaardelijke factuur of afdracht aan een eerdere club. De bedragen zijn op centen getoond en vóór afronding opgeteld. De berekening omvat de directe rechten en verplichtingen. Zij waardeert geen gemiste sportieve bijdrage, vervanging, rentekosten of later vrijgekomen selectieplaats.

- **Sinclair.** Op dag 17 bedroeg de vraag van Palace € 207.023.000 tegen een limiet van € 20.792.000. Op dag 25 waren dat € 47.059.000 en € 82.656.000. Intussen was [Paz terug](../negen/terugkoop.md). Villarreal bood € 45.544.000 en 10% van een volgende winst. Het voorstel bleef geldig op dag 26. De [afrekening](overgangen.json.gz) toont in S10 op dag 3 de verkoop voor € 45.635.000 aan AC Milan. Van de meerwaarde van € 91.000 kreeg Palace precies € 9.100. Inclusief die betaling hielden de acht tussenclubs samen € 76.582.054,17 over aan de onderzochte transacties.
- **Wood.** Arsenal betaalde in S6 op dag 3 zelf € 53.426.000 om Wood terug te halen. Dat is precies de clausule die Roma in S4 had afgesproken. De aan- en verkoopsommen samen zijn voor Arsenal dan € 27.217.000 negatief. De club had wel de speler terug. De eerste verkoopwinst zegt weinig over de hele loopbaan.

## Bewijs en herhaling

De [lezer](../../../../tools/snel257.py) koppelt de wereldwijde transferlijst bij opening S11 aan de registraties van voorcontracten, de marktdagen, de opstellingen en de boekingen in het [jaarboek](../tien/README.md#controle-herhalen). De regelnummers in de CSV verwijzen naar de ongecomprimeerde gebeurtenisbestanden per jaar, vanaf 1. De ruwe bedragen in de waarnemingen en de twee herhalingen staan in duizenden euro's. De boekingen in het jaarboek en de bedragen in de CSV-tabellen zijn euro's. De [gerichte proef](../../../../tools/snel257.mjs) gebruikt de oude motor voor het voorafgaande verloop en alleen een kopie voor de latere herbeoordeling. Ze laat de nieuwere motor niet zelfstandig de eerdere markt reconstrueren.

De eerste controle werkt met de meegeleverde bestanden. De tweede leest alle bronnen opnieuw, inclusief de 26 eerdere blokken. De map van 257 bevat de tien seizoenen en de opnamen vóór dag 0 van S9 en dag 164 van S10. De bijbehorende site ligt ernaast. Het jaarboek bevat `bronnen/overgangen49.csv.zst`. Voor een nieuwe tabeluitvoer is `--schrijf` beschikbaar.

```sh
set -eu
d=docs/meting-3.0/duur257/snel
python3 -B tools/snel257.py
python3 -B tests/vrijeverkoop121.py
python3 -B tests/koster49.py
python3 -B tests/vrijewinst49.py
python3 -B tests/slotkoster49.py
python3 -B tools/snel257.py --archief "$PROEF257" "$JAARBOEK" --site "$SITE8ad" --herhaling243 "$BLOKKEN243"
export SSL_SITE="$SITE8ad"
uit=$(mktemp)
for jaar in 9 10
do
  node tools/snel257.mjs "$PROEF257" "$jaar" >> "$uit"
done
cmp "$uit" "$d/keuzes.jsonl"
SSL243_SITE="$SITE243" node --test --test-concurrency=1 --test-name-pattern='H-M12|vrije speler kan twee' tests/koster49.test.mjs tests/marktgrens44.test.mjs
```

De drie gerichte regressies tegen de werkversie slaagden, inclusief de afwijzing en de eenmalige betaling na een later aanvaard voorstel. In de onderzochte gevallen is geen defect aangetoond dat een winstplafond of verkoopverbod rechtvaardigt. De twaalf overige individuele dossiers uit de oorspronkelijke proef blijven buiten bereik van het beschikbare archief.
