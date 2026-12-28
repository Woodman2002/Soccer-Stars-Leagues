# Wat kost blijven? De financiële toets in 2.43

**Een club met een geraamd tekort kan nu een verlenging overwegen die haar betaalproblemen verkleint of gelijk laat.** Een nieuwe betaling vandaag, een tekort onderweg en de kosten ná afloop van het oude contract blijven afzonderlijke risico’s. Open in het jaarplan of bij een aanbod **Meerjarenbegroting / Na betaling en reserveringen → Betaaldagen**. Bekijk daar de ruimte op de eerste loonronde, het eerste tekort, de laagste ruimte, het eerste herstel en de eindkas. Bij een voorstel zie je ook de bedragen zonder akkoord en het opgebouwde verschil.

## Reconstructie van de fout

In [de bron van AE](https://github.com/Woodman2002/Soccer-Stars-Leagues/blob/e653bd94fbc897fd7470ec72a15bf99ad95e792a/src/world/finance.js) rekende `commitment42` bij een verlenging het resterende loonverschil al uit. De afwijzing keek vervolgens naar het geraamde eindsaldo na ondertekening plus het deel van de meevallers dat het bestuur wilde meetellen. Bleef die som negatief, dan stond het besluit al vast. Alle volgende seizoenen konden positief zijn. Hetzelfde bezwaar trof een verlenging met ongewijzigd loon en zonder tekengeld. Een afzonderlijke vergelijking met doorbetaling tot de bestaande einddatum ontbrak.

De opdracht bevat de geraamde eindsaldi van Loïs Dumont en Habib Bangoura in S11. De volledige oude beslismomenten en de voorstellen van de overige twaalf semiprofs ontbreken bij deze proef. De cijfers uit S11 dienen daarom als referentie. De proef hieronder gebruikt echte clubs in de openingswereld van S1, startwaarde 23901. Het zijn rekenvoorbeelden met andere spelers, belangen en inkomsten. Voor beide ploegen zetten we de eerste zeven contracten op één jaar en de risicobereidheid van het bestuur op nul om de vaste last te isoleren. Het akkoord vergt geen tekengeld.

| Gecontroleerde invoer en raming | Tubize, Lucas Mercier | Deinze, Olivier Kana |
|---|---:|---:|
| Kas op dag 0 | € 34.070 | € 9.050 |
| Oud en nieuw weekloon | € 78 → € 55 | € 183 → € 183 |
| Looptijd inclusief S1 | 4 jaar | 3 jaar |
| Eindkas S1 zonder akkoord | −€ 5.573 | −€ 11.938 |
| Eindkas S1 met akkoord | −€ 4.377 | −€ 11.938 |
| Verandering tijdens S1 | +€ 1.196 | € 0 |
| Eerste tekort, met akkoord | S1 afrekening dag 172 | S1 afrekening dag 172 |
| Diepste tekort, met akkoord | S2 dag 1, −€ 6.377 | S2 dag 1, −€ 13.938 |
| Eerste geraamde herstel | S2 dag 13 | S2 dag 36 |
| Geraamde eindkas S2 met akkoord | € 69.417 | € 24.580 |
| Geraamde eindkas S3 met akkoord | € 149.607 | € 61.098 |
| Geraamde eindkas S4 met akkoord | € 229.797 | – |
| AE, dezelfde ingevoerde club | Afgewezen bij afrekening | Afgewezen bij afrekening |
| 2.43, dezelfde ingevoerde club | Begroting laat toe met waarschuwing | Begroting laat toe met waarschuwing |

Bij € 23 besparing gedurende 52 weken is de winst € 1.196. Na het eerste jaar vervalt het oude loon volledig. Vervolgens kost de verlenging € 55 per week of € 2.860 per seizoen extra. In het tweede geval kost geen enkele betaaldag in S1 iets extra. Vanaf S2 is de meerprijs € 183 per week of € 9.516 per seizoen. De oorspronkelijke S11-prognoses van +€ 18.519, +€ 42.525 en +€ 67.586 voor Tubize en +€ 8.538 en +€ 30.124 voor Deinze zijn met de beschikbare gegevens niet onafhankelijk te reconstrueren. Instemming van de speler, een geldige licentie en de sportieve keuze van het bestuur blijven nodig. Uit deze proeven volgt geen verklaring per speler voor de 74 vertrekken in eerdere seizoenen.

## Welke toets beslist?

| Vraag | Route en gevolg |
|---|---|
| Wat ligt al vast? | [finance.js](../../src/world/finance.js) gebruikt via `horizon42` de resterende looptijden, uitgeleende spelers, getekende transfers, voorcontracten en verplichte overnames. De reguliere vervangingsraming staat apart. |
| Wat verandert er vandaag? | Een directe betaling komt één keer ten laste van de clubkas. De ruimte houdt rekening met achterstallige lonen en opeisbare facturen. Borg, voorschot en latere termijnen blijven gescheiden. Vorderingen, verwachte verkoop en geschatte marktwaarde zijn geen vrij besteedbaar geld. |
| Wat verandert er op de betaaldagen? | `paymentCalendar43` rekent de vervaldata en alle resterende loonrondes door. De nieuwe rekensom gebruikt de overeengekomen ingangsdag, het oude en het nieuwe loon, de duur van een huur en de omslag bij verplichte koop. Bij iedere cumulatieve boeking trekt de club het eerder verwerkte bedrag af. |
| Mag een bestaand tekort blijven? | Als het huidige tekort de gewone bestuurstoets blokkeert, vergelijkt de club de twee routes. Bij een ongewijzigd of lager loon zonder directe kosten is de resterende last per betaaldag gelijk of lager. Bij tekengeld controleert de club ook of er een tussentijds tekort ontstaat of verergert. Alleen de jaren waarin het oude contract al liep kunnen op bestaande lasten worden beoordeeld. |
| Wat gebeurt er na contracteinde? | Het volledige nieuwe jaarloon, vaste termijnen, aflossing, rente en exploitatie drukken op dezelfde doorlopende kas. Het bestuur weegt zijn gewenste buffer en risico. Het kan een technisch uitvoerbare verlenging alsnog afwijzen. Overgedragen loonachterstanden blijven na afsluiting één keer drukken op de beschikbare middelen. |
| Wie beslist? | [deals.js](../../src/world/deals.js) geeft via `renewPermit11` de uitkomst van het salarisplafond, [licentie en toezicht](../../src/world/licence.js) en de eigen begroting. De [interface](../../src/ui/accounts.js) vraagt diezelfde controle op, inclusief het gewicht van een basisspeler. De eigenaar kan een beleidsrisico zelf aanvaarden. De werkgever kan de instemming van de speler niet afdwingen. |
| Wat staat nog open? | Een indicatie, open bod, voorwaardelijke premie of ongebruikte cluboptie is nog geen betaling. Bij de afhandeling in [market.js](../../src/world/market.js) toetst de club opnieuw met de actuele kas en verplichtingen. De geldige betaling of het nieuwe salaris wordt vervolgens zichtbaar voor het volgende voorstel. |

### Betekenis van de kalender

Een punt op de kalender is **geraamde ruimte na opeisbare bedragen**. Een negatieve uitkomst kan zowel roodstand als onbetaalde lonen omvatten. De kalender voegt geen kasmutaties, rente of schuld toe. Binnen het lopende seizoen tellen het vaste recht, de opgebouwde stadionhuur en bevestigde loondekking mee. Het gegarandeerde deel van een sponsor telt vanaf de actieve verkoopperiode. De jaarafrekening past vervolgens de gewone prognose toe met de nog openstaande kosten en de inschattingen voor recettes, deelname en sportieve opbrengsten. De loonronde op de laatste dag en de jaarafrekening hebben aparte meetpunten.

De volgende jaren gebruiken de huidige divisie als uitgangspunt. De kalender verdeelt de geraamde vaste inkomsten en lonen over de 52 betaalweken en verwerkt de licentie op dag 1. De resterende begrotingsposten staan bij de afrekening. Een promotie, degradatie, nieuwe sponsor, transferopbrengst, bouwbesluit, clausule of tegenvallende opkomst kan het werkelijke verloop veranderen. De prognose volgt het bestaande rentemodel, dat uitgaat van de huidige roodstand tot het einde van het jaar. De werkelijke rente volgt de gerealiseerde eurodagen. De kalender voorspelt geen nieuwe kredietlijn, verkoop, aandeelhoudersstorting of uitkomst van een licentietoets. Raming en uitbetaling blijven gescheiden.

## Proeven met tegenvoorbeelden

- **Tekengeld.** In de Tubize-proef mag € 1.000 bij de oorspronkelijke openingskas. Met € 2.500 in kas is dezelfde afspraak betaalbaar op dag 0 en voordelig aan het einde van het jaar. Na de licentie op dag 1 resteert echter −€ 500 tegenover +€ 500 zonder akkoord. Het voorzichtige bestuur weigert. De eigenaar kan het risico nemen. Toezicht op niveau 5 verhindert de positieve directe betaling ook voor de eigenaar. Een bedrag van € 35.000 past zelfs zonder de extra beperking niet in de oorspronkelijke kas.
- **Latere termijn.** Een extra vaste termijn van € 75.000 laat het voordeel in S1 intact. De eindkas van S2 wordt negatief. De club weigert om de toekomstige last. Bij een loonsverhoging van € 1 per week grijpt ook een bestaand salarisplafond in. Een voorstel om de huidige last te verlagen blijft afzonderlijk toetsbaar.
- **Halverwege een loonweek.** Bij ondertekening op dag 8 blijven de al geboekte twee loonrondes staan. De resterende vijftig betaaldagen zijn vergeleken met de echte spelers- en trainersboekingen, zonder wedstrijden of andere transacties. De toegestane afrondingsafwijking in de proef is één euro per meetpunt.
- **Loonbijdrage.** Bij een gecontroleerde bijdrage van de helft van de gemaakte lonen daalt de tegemoetkoming met € 598 als de loonsom € 1.196 daalt. De club houdt dan € 598 over. Het volgende seizoen valt de huidige toekenning weg.
- **Klassewisseling.** Bij een weekloon van € 55 en de afgesproken aanpassing van 12% legt de echte klassewisseling € 62 vast na promotie, € 48 na degradatie en € 55 bij behoud. De promotiepremie van € 3.000 gaat uitsluitend bij promotie van de kas. De afkoopprijs van € 17.000 wordt alleen bij degradatie actief. Een mogelijke afkoop geldt pas als opbrengst bij een echte verkoop. De ongebruikte optie blijft apart.
- **Twee voorcontracten.** Feyenoord biedt op dag 110 aan Boaz Kuipers en Bradley Dupont van PSV ieder € 17.000 tekengeld. Beide aanbiedingen zijn los mogelijk. Op dag 111 tekent bij € 33.999 alleen Kuipers en resteert € 16.999. Bij € 34.000 tekenen beiden en resteert € 0. Dezelfde uitkomst blijft bij omgekeerde indiening en herhaalde verwerking. PSV betaalt nog het hele lopende contract. De nieuwe lonen drukken pas vanaf S2 op de koper.

### Veertien semiprofs en de volgorde van besluiten

Een tweede proef gebruikt twee echte doorstarts in de spelmotor. Op een kopie van de openingswereld kregen Tubize en Deinze een ongedekt tekort voor de toets op dag 21 en 35. De normale jaarovergang volgde zonder verdere wedstrijden. Beide clubs begonnen het volgende seizoen met € 5.000 schuld, € 5.000 kas en zeven nieuw gegenereerde semiprofs. We bekeken een tweejarig contract inclusief het lopende seizoen tegen het bestaande loon en zonder tekengeld. In de pakketproef verandert na een positief financieel oordeel alleen de veronderstelde looptijd op de proefkopie. Dit is een toets van gezamenlijke betaalbaarheid. De spelers hebben geen werkelijk akkoord gegeven.

| Club | Weeklonen in selectievolgorde, euro | Los toegestaan | Samen in selectievolgorde | Samen in omgekeerde volgorde |
|---|---|---:|---|---|
| Tubize | 132, 102, 109, 85, 72, 67, 63 | 7 | 7, eindkas volgend jaar € 3.655 | 7, eindkas volgend jaar € 3.655 |
| Deinze | 175, 114, 111, 137, 90, 80, 62 | 7 | 6, laatste van € 62 geweigerd | 6, laatste van € 175 geweigerd |

Bij Deinze zou het volledige zevental uitkomen op −€ 6.686 in de volgende afrekening. Met de eerste zes in selectievolgorde accepteert het bestuur nog een risico bij −€ 3.528. In omgekeerde volgorde ramen de eerste zes +€ 2.348. Het verschil volgt uit de toegezegde lonen. Het bestuur beoordeelt iedere volgende afspraak opnieuw, inclusief de veranderde contractzekerheid van de groep. Dit zijn afzonderlijke testkopieën van S2. Zonder de ontbrekende S11-openingen kan het oorspronkelijke pakket van veertien aanbiedingen niet worden getoetst.

## Herhalen

Bouw met `python3 tools/build.py` en voer `node --test tests/budget43.test.mjs` uit. De tien proeven bevatten de precieze invoer, bedraggrenzen en toets op gelijkheid van spelworker en scherm. Het gewone jaarplan of een contractvoorstel laat alleen afgeleide gegevens zien. Er is geen extra opslag in de carrière nodig.

Aanvullende bestaande controles staan in [finance-plan](../../tests/finance-plan.test.mjs), [half-pay42](../../tests/half-pay42.test.mjs), [precontract-finance42](../../tests/precontract-finance42.test.mjs), [reserve-termijnen42](../../tests/reserve-termijnen42.test.mjs), [renew-deadline42](../../tests/renew-deadline42.test.mjs), [option42](../../tests/option42.test.mjs), [clausulebedragen42](../../tests/clausulebedragen42.test.mjs) en [finance-freedom](../../tests/finance-freedom.test.mjs). Samen dekken ze onder meer late overstap, huurcontracten, de dag van een al geboekte termijn, het samenvallen van aflopende contracten, voorwaardelijke bedragen, reserves en persoonlijke toestemming.
