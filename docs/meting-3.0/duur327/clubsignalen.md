# Welke betekenis heeft de naam van een club?

Een trainer vertelde de eigenaar van een zwakkere ploeg dat die meer kwaliteit had zodra we alleen de economische reputaties van MVV en Real Madrid verwisselden. In dezelfde proef veranderden de spelers en de handelingen op het veld niet. De tekst gebruikte een andere maatstaf dan de wedstrijd. De [voorbeschouwing](../../../src/world/coach-market/voorbeschouwing.js) vergelijkt nu aan beide kanten het gemiddelde van de beste vijf zoals op de clubpagina. Is er geen vijftal, dan doet de trainer die vergelijking niet. Een concrete uitslag die voor plaatsing nodig is blijft voorrang krijgen. Blessures uit het verborgen dossier van de tegenstander worden nergens opgevraagd.

## Gelijke omstandigheden

[Proef met echte spelvelden](../../../tests/clubsignalen49.test.mjs), startwaarde 23901, MVV thuis tegen Real Madrid. Dezelfde selectie, datum, trainer, aftrap, opstelling, kalender en wedstrijdcode. In de eerste reeks gebruiken we een afzonderlijk archief met twee voorgaande seizoenen. We wijzigen per herhaling één gegeven. De naam en afkorting veranderen samen. Andere varianten wijzigen het reputatieklassement in het archief, de eerste geregistreerde divisie, de vorige eindplaats, het aantal achtereenvolgende wedstrijden zonder verlies of het aantal opeenvolgende titels.

* De plaats in het reputatieklassement verandert aantoonbaar bij de ingreep in het archief. De bevoegdheid om de club te besturen, de selectie, de kas, de geschatte clubwaarde, de inkomsten, het oordeel over de trainersbaan en alle opgevraagde voorwaarden bij vrije spelers blijven in deze zes herhalingen gelijk.
* De proef vergelijkt voor beide ploegen de plannen, de opstelling, alle geregistreerde acties, statistieken en de uitslag. Die blijven ook gelijk als we de vier onderstaande economische velden afzonderlijk aanpassen. De [andere proef met een omgekeerde ranglijst](../../../tests/prestige.test.mjs) controleert daarnaast beide simulatiepaden. Bij [N-10](../veld/README.md) wisselen de clubkenmerken zelf van kant. De snelheid van het schot volgt de speler.
* De startdivisie bepaalt bij het aanmaken van een carrière wél welke tegenstanders een club krijgt. De vorige eindstand kan recht geven op een ticket of ander niveau. De test houdt de eenmaal toegekende rechten en de huidige competitie gelijk. Een archiefwijziging achteraf speelt geen seizoen over.
* De actuele stand bepaalt welke marge vandaag telt. In de [proef met de titelstrijd](../../../tests/stakes-play.test.mjs) moest de achtervolger een verschil van vier overbruggen. De koploper kon met drie doelpunten verschil verliezen. Eerdere uitslagen wijzigen dit vooruitzicht. Toekomstige uitslagen en al afgewerkte duels van dezelfde speeldag zijn geen voorkennis. Het vooruitzicht bepaalt welk risico de trainer wil nemen. De lancering en de botsingen volgen de gewone fysica.

## Waar reputatie iets kan veranderen

Aparte gevoeligheidsproef vanaf de echte start. Per regel krijgt uitsluitend het onderzochte veld de waarde 90. Dat is een gecontroleerde ingreep in een kopie. Het is geen natuurlijke carrière en het spel hanteert geen doel van 90. De laatste kolom telt spelers die na een aanvraag van drie jaar in dezelfde rol openstaan voor verdere onderhandelingen. Een eigen loonvraag kan wijzigen. Dit zijn geen getekende contracten.

| Gewijzigd gegeven | Clubwaarde | Aanhang bij de start | Open voor gesprek |
|---|---:|---:|---:|
| Geen | € 2.114.000 | 3.624 | 18 |
| Historische reputatie | € 2.102.000 | 14.946 | 18 |
| Internationale reputatie | € 2.129.000 | 3.624 | 18 |
| Economische reputatie | € 2.424.000 | 14.946 | 20 |
| Sportieve reputatie | € 2.145.000 | 3.624 | 18 |

De lagere clubwaarde bij een grote historische aanhang volgt uit de [waardering](../../../src/world/deals/clubwaarde.js). De commerciële waarde neemt met ongeveer € 10.461 toe. De verwachte netto-opbrengst bij thuiswedstrijden stijgt van € 7.986 naar € 21.433. De [exploitatie](../../../src/world/finance.js) bevat ook dienstverlening aan die grotere achterban en gedeelde kosten. De exploitatiekosten stijgen van € 4.964 naar € 42.908. Na alle posten neemt het geraamde tekort met € 22.737 toe. De totale waardering sluit in beide gevallen aan op bezittingen, kas, verplichtingen, tekort en vooruitzicht. Een bestaande club met al vastgelegde aanhang houdt dat aantal.

Een [kandidaat-trainer](../../../src/world/jobs.js) beoordeelt het perspectief via de sterkte van de ploeg, het niveau van de competitie en de economische en sportieve reputatie. Voor spelers wegen ook [andere belangen](../../../src/world/deals/baanperspectief.js) mee. Internationale bekendheid veranderde hier hun afweging maar bracht niemand over de grens om te onderhandelen. De bevoegdheid van de bestuurder volgt in alle varianten uit de functie en het aandelenbelang.

## Een kampioen die kampioen blijft

Bij de [afsluiting](../../../tests/clubvrijheid44.test.mjs) ging het sportieve oordeel zowel bij de eerste als bij de dertigste titel van 78 naar 79,8. De inkomstenberekening kwam voor beide op dezelfde waarde uit. Plaats acht na 29 titels gaf 76,2. De telling van opeenvolgende titels en ongeslagen wedstrijden is in de spelbron terug te vinden bij het bijwerken van records. De beoordeling gebruikt de daadwerkelijke prestatie tegenover de verwachting. Sterkere tegenstanders, andere trainers of een veranderde selectie kunnen de volgende uitslag beïnvloeden.

De historische percentages in de metingen zijn geen invoer van deze vergelijkingen. De vaste startwaarde 23901 komt in de spelbron ook voor bij de uitleg van de bediening voor een herhaalbare oefensituatie. Deze controles sluiten geen fout uit in een nog niet onderzochte combinatie van spelregels.
