# Welke huurlingen komen echt aan spelen toe?

**Vier van de 170 huurlingen speelden geen minuut in een officieel duel waarvoor ze beschikbaar waren.** Drie van de vier werden teruggehaald. Bij Real Betis bleef Matthias Wagner het seizoen uit. De club huurde hem op dag 20 als negende speler voor € 660.000 plus de helft van zijn loon. De scout schatte zijn rating op 79. Achteraf blijkt die 78. Dortmund en Betis spraken 7% speeltijd af. Van 1.440 beschikbare minuten speelde hij er nul. Een huurder mag dus investeren in een reserve en zich daarin vergissen.

## Eerst de keuze van de club

Dezelfde startwaarde 23901, geen menselijke club, alle 272 clubs. De eerste kolom gebruikt de eerdere afweging. De tweede betrekt het risico van overschatting in een al bezette selectie en de resterende ruimte voor eerdere beloften. Een opvolger voor volgend seizoen kan nog steeds een goede aankoop zijn. Iemand die vóór de vacature terug moet, vult die plek niet.

| In de eerste zomer | Eerder | Met herziene afweging |
|---|---:|---:|
| Huurlingen op dag 27 | 232 | 170 |
| Hurende clubs | 139 | 123 |
| Eenmalige huursommen | € 113.577.000 | € 75.088.000 |
| Met een speeldoel | 227 | 164 |
| Op dag 27 minder tijd verwacht dan afgesproken | 55 | 29 |
| Een nieuwe huur drukt minstens één eerdere huurprognose onder het doel | 30 | 10 |
| Eerdere toezeggingen die zo onder de grens komen | 32 | 11 |
| Nieuwe huurafspraken die minstens één eerdere belofte moeilijker maken, ook bij een bestaand tekort | 46 | 15 |

De laatste drie regels gebruiken de verdeling over de toenmalige selectie, met en zonder de nieuwe speler uit het scoutrapport. Ze meten mogelijk verlies bij een afzonderlijk besluit. Dezelfde eerdere belofte kan bij verscheidene aanwinsten geraakt worden. Het zijn geen aantallen gebroken afspraken. De hele markt beweegt mee zodra een club anders kiest. De twee kolommen vergelijken geen identieke groepen spelers.

## Daarna de werkelijke minuten

| Verwachting op dag 27 | Doel gehaald | Doel gemist |
|---|---:|---:|
| Genoeg speeltijd verwacht | 125 | 10 |
| Te weinig speeltijd verwacht | 7 | 22 |

Alle 170 kregen ten minste één officiële speelkans in de zin van beschikbaarheid. Zes hadden geen doel. Van de 164 met een doel haalden 132 het en 32 niet. De raming van de club op dag 27 maakt gebruik van de geplande wedstrijden. Afrekening gebeurt uitsluitend over de beschikbare officiële minuten tot het einde van de eigen huur. Een oefenwedstrijd telt niet als vervulling van een toezegging.

Voor het seizoensslot waren acht spelers teruggehaald, één ging in overleg terug en 23 huurcontracten eindigden regulier. Bij het laatste fluitsignaal liepen er nog 138. Op de openingsdag van seizoen twee stonden 153 van de oorspronkelijke 170 bij de verhuurder, twee bij de voormalige huurder en tien bij een andere club. Vijf stonden buiten de 272 selecties. De plaats op de volgende peildatum is geen bewijs van een koopoptie.

Augsburg had op dag 27 zes eigen spelers en vijf huurlingen. Real Betis had vijf eigen spelers en vier huurlingen. Geen van die negen kwam van een partnerclub. Beide clubs startten het volgende seizoen met tien eigen spelers. Dat herstel is hier gemeten. Bij een andere transfermarkt kan dezelfde werkwijze nadelig uitpakken.

## Herhalen

- [Individuele keuzes](keuzes.csv), [peildata](momenten.csv), [speeltijd per periode](minuten.jsonl.gz) en [volgende opening](vervolg.csv).
- De ongewijzigde uitvoer van `tools/huurverdringing49.mjs 23901` is bewaard voor [de eerdere beoordeling](getest.json.gz), [de carrière met de gewijzigde afweging](eindproef.json.gz) en [de aanvullende begrotingstoets](laatstespel.json.gz). Voor deze ene zomer zijn alle 170 afzonderlijke beoordelingen in de laatste twee bestanden exact gelijk. De versies verschillen.
- De werkelijke minuten komen uit `tools/huurloop49.mjs`, rekenkern `8a53ebac`, 2 × 120 seconden, 2.252 gespeelde duels inclusief overige toernooien en oefenwedstrijden. De compacte gegevens staan buiten de spel-ZIP. De eerdere versie is hier alleen tot dag 27 gevolgd.
- `python3 tools/huurverwachting49.py eerder.json herzien.json carrière uitvoer` leest de twee uitgepakte beoordelingsbestanden en de seizoensmetingen. De codes in [versies.txt](versies.txt) zijn de SHA-256-waarden van de twee rekenkernen.

## Twee volledige seizoenen met dezelfde clubs

Ook de tweede zomer is in de tussenversie gevolgd tot de opening van het volgende seizoen. De meting omvat de **spelers die bij de zomersluiting bij een van de 272 clubs gehuurd waren**. Een uitgaande huur naar een externe competitie telt hier niet mee. De tienjaarsproef met de volgende versie heeft een eigen verslag.

| Bij de 272 clubs | Seizoen 1 | Seizoen 2 |
|---|---:|---:|
| Gespeelde duels in de volledige wereld | 2.252 | 2.277 |
| Clubs zonder huurling | 149 | 124 |
| Met één tot drie huurlingen | 121 | 146 |
| Met vier of meer | 2 | 2 |
| Huurlingen op de selectielijst | 170 | 241 |
| Van een partner op de peildatum | 1 | 9 |
| Met afgesproken speeltijd | 164 | 222 |
| Daarvan onder het doel | 32 | 48 |
| Zonder speelminuten ondanks inzetbaarheid | 4 | 4 |
| Minder dan zeven spelers aan het eind van de zomer | 0 | 1 |
| Minder dan zeven bij de volgende seizoensopening | 2 | 13 |

In het tweede seizoen hadden Almería en Marseille elk vier huurlingen. Ze begonnen het volgende seizoen met tien en twaalf eigen spelers. In geen van deze twee zomers kwamen er huurlingen van een partner bij de vier grootste huurders. De vier betrokken clubs hadden samen vier gevallen waarin het minutendoel werd gemist. Bij de start van seizoen drie kwamen vooral kort aflopende contracten en het vertrek van eigen spelers in beeld. De omvang van de hele selectie en het aantal spelers dat op een bepaalde dag direct kan spelen zijn verschillende tellingen.

**Een samenwerking beschermt niet tegen een slechte ervaring.** Bij Inter en Atlético Madrid haalde Samuel Acheampong eerst 963 van de 1.080 beschikbare minuten bij een doel van 24%. Het volgende seizoen kreeg Andrea Bruno in de eerste 180 minuten geen speeltijd bij een doel van 60%. Inter haalde hem op dag 35 terug. Bij deze twee clubs stond inmiddels een samenwerking geregistreerd. De gewogen som van de ervaringen bij Inter ging van positief naar negatief. De peildatum van de samenwerking bewijst niet dat de eerste huur die samenwerking veroorzaakte.

Van de 411 gevallen kwamen er vijf van een externe werkgever. De overige 406 zijn verdeeld over 401 combinaties van seizoen, verhuurder en huurder. De toename van het aantal ervaringen bij de verhuurder klopte in al die combinaties met het aantal huurperiodes met inzetbare minuten. In seizoen twee hadden dertien van de 233 combinaties een eerdere ervaring in dezelfde richting. Een spelregel die een volgende deal voorschrijft, zou een heel andere relatie tussen contact en huur veronderstellen.

[Seizoenen](jaren.csv) · [Afzonderlijke huurperiodes](afspraken.csv) · [Samenwerkingen](partners.csv) · [Overdracht van ervaringen](ervaring.csv) · [Selecties met veel huur of weinig spelers](selecties.csv)

Herhaal dit deel met `python3 tools/huurjaren49.py carrière uitvoer`. De [controle na de wijziging van het huuroverleg](overleg.json.gz) gebruikt rekenkern `a8fadd22`. Alle 170 huurbeslissingen in de eerste zomer kwamen opnieuw overeen met de gegevens van de tussenversie. Het vervolg van de seizoenen kan veranderen door nieuwe gesprekken.

De [eerste achttien dagen van seizoen drie](inschrijving.md) laten zien hoe Juve Stabia elf eigen spelers kon inschrijven en waarom Hannover en Vitesse buiten de competitie vielen.
