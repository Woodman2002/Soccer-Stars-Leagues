# Wanneer heeft opnieuw bellen zin?

## Het eerste contact en de handtekening

De bedragen in de tabellen met clubboeken zijn euro's. De ruwe spelregistraties gebruiken duizenden euro's. De twee proeven hieronder hebben verschillende versies, looptijden en tellers. Daarom staan ze apart.

### Opening op versie 3b230fc8, dag 0 tot en met 16

In 3.0 is de eerste markt met startwaarde 23901 dag voor dag uitgevoerd, telkens met de volledige wereld zonder eigen trainer. De controle gebruikt [dezelfde versie zonder meting](opening/basis.json). Na elke dag komt de controlewaarde van de volledige in JSON opgeslagen spelstand overeen met de [gemeten stand](opening/meting.json). De tabel beperkt zowel de zoekacties als de aankomsten tot de 272 speelbare clubs. De afzonderlijke externe werkgevers zijn wel actief.

| Stap | Aantal | Club en speler eenmaal | Speler eenmaal |
|---|---:|---:|---:|
| Speler bereikt het onderzoek van deze koper | 164.610 | 68.670 | 3.526 |
| Persoonlijke voorwaarden onderzocht | 6.597 | 2.690 | 611 |
| Persoonlijke voorwaarden haalbaar | 3.448 | 1.679 | 544 |
| Ook op het sportieve en financiële voorstel positief | 923 | 648 | 194 |
| Daadwerkelijk aangeboden voor directe koop of transfervrije komst | 227 | 226 | 83 |
| Ondertekend én ingeschreven via deze routes | 81 | 81 | 81 |

De interne teller `activity.bids` staat bij de vierde stap. Pas na vergelijking met de andere kandidaten en de huurroute kan zo'n plan een echt bod worden. Van de 227 voorstellen werden er 221 ter vergelijking aangehouden en zes direct behandeld. Alle 74 transfervrije aankomsten en zeven betaalde transfers zijn via persoon, club en dag op de ondertekening aangesloten. Bij elk was er een echt bod op of vóór de dag van ondertekening. Er waren bovendien 122 inkomende huurovereenkomsten. Eén huurling was eerder ook kandidaat voor een definitief contract bij die koper.

Antwerp verkende 785 verschillende kandidaten en rekende 59 keer de voorwaarden voor 28 spelers door. Daarvan waren 51 voorstellen persoonlijk haalbaar. Na de verdere afweging bleven 17 positieve berekeningen voor 13 spelers over. Drie daadwerkelijk ingediende biedingen leverden één transfervrije inschrijving op. De club huurde daarnaast een speler. De algemene teller voor handtekeningen laat ook andere contracthandelingen zien. Alleen de vastgelegde aankomst bewijst een inschrijving.

In de [afzonderlijke loopbaan bij Antwerp](opening/antwerp/meting.json) is de club vanaf de start in handen van de gebruiker. Zonder een gebruikersactie zijn alle eigen aankoopcijfers nul. Dit test de bevoegdheid van het kantoor. Het is geen geïsoleerde vergelijking van opbrengsten na een trainerswissel.

### Een andere teller in vier afgesloten seizoenen

De historische [vijf rijen van 2.43](../../../archief/markt44.md) tellen op tot 819.841 beoordelingen en 154.765 positieve uitkomsten, 18,9%. De vergelijkbare meting op versie 121, startwaarde 23901, telt de persoonlijke toets `aiDeal` van dezelfde koper voor dezelfde kandidaat opnieuw als nog een voorstel wordt behandeld. De noemer is dus smaller dan alle zoekacties. De historische individuele regels, waaronder de veertien nullen en de 25 beoordelingen bij Antwerp, zijn niet meegeleverd. De verschillende tijdvakken en versies verhinderen een uitspraak over het effect van één spelwijziging op deze percentages.

| Beginklasse | Beoordelingen | Unieke club, speler en seizoen | Positief | Herhaald | Bod koop of vrij | Alle instroom | Daarvan inzetbaar op dag 17 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 13.323 | 7.361 | 10.062 | 5.962 | 519 | 717 | 381 |
| 2 | 25.248 | 11.694 | 13.297 | 13.554 | 564 | 911 | 566 |
| 3 | 34.060 | 12.642 | 11.377 | 21.418 | 509 | 751 | 438 |
| 4 | 67.117 | 16.318 | 10.796 | 50.799 | 520 | 662 | 383 |
| Wachtkamer | 47.669 | 6.809 | 2.574 | 40.860 | 98 | 110 | 65 |
| Totaal | 187.417 | 54.824 | 48.106 | 132.593 | 2.210 | 3.151 | 1.833 |

In de nieuwe reeks was 25,7% positief. De instroom omvat ook huur, buitenlandse werkgevers en ingegane voorcontracten. De laatste kolom is beperkt tot wie op de inschrijfdag inzetbaar was. De [persoonlijke toetsen](markt44-trechter.csv) sluiten per seizoen voor alle 272 clubs aan op de [clubboeken](markt43-clubs.csv). Er waren 104 clubjaren zonder positieve uitkomst. In 60 daarvan was er wel een gesprek. Van de 44 clubjaren zonder gesprek op deze route begonnen er drie met een verbod en kregen er dertien toch een speler. Een ontbrekend inschrijfmoment zou een leeg veld opleveren. De controledag is hier in alle 1.088 clubjaren beschikbaar.

## Wat veranderde bij de volgende poging?

Van 132.593 herhaalde beoordelingen kwamen er 108.247 op een latere dag. In 2.200 gevallen volgde op een negatieve beoordeling een positieve, waarvan 1.973 op een latere dag. In 37.236 gevallen kwamen de getoetste prijs, duur, loonsom, tekenpremie, rol, afwijzing en uitkomst overeen. Bij 19.252 bleef ook de kas gelijk. Ontbrekende velden gelden in deze vergelijking als gelijk als ze beide keren ontbreken.

Bij 9.447 van die 19.252 waren wel andere gegevens veranderd. De lijst van contacten verschilde 9.158 keer, het rapport 1.036 keer, overige pakketgegevens 22 keer en de contractgegevens één keer. Er is overlap. De registratie van contacten bevat ook eerdere contacten. Zij bewijst op zichzelf geen geldig bod. Bij 9.789 latere beoordelingen en zestien herhalingen op dezelfde dag is in die velden geen verschil zichtbaar. Een verandering in andere voorwaarden zoals de resterende loondagen, dekking op de bank of beschikbare alternatieven kan dan nog steeds meewegen. Zie de [tweede telling](heroverweging.csv) en [gekoppelde beslissingen](voorbeelden.json).

## De kosten van het zoekgeheugen

Voor deze deelproef begint MVV met twee contractspelers en dezelfde vrije markt. Buitenlandse clubs zijn weggelaten en de andere club heeft geen kandidaten beschikbaar. Alleen op de vergelijkingskopie is de lijst met recent afgewezen vrije spelers vóór iedere nieuwe ronde geleegd. Beide kopieën starten met dezelfde gesprekken. De onderstaande tijden zijn medianen van zes herhalingen van vijf werkdagen na een opwarmronde. De volgorde is afgewisseld.

| Kas | Gesprekken zonder → met | Personen | Selectie na vijf dagen | Resterende kas | Processortijd |
|---|---|---|---|---|---|
| € 3.000 | 90 → 91 | 31 → 40 | 4 → 4 | € 3.000 → € 3.000 | 38 → 32 ms |
| € 20.000 | 88 → 92 | 31 → 41 | 5 → 5 | € 16.000 → € 11.000 | 24 → 37 ms |
| € 80.000 | 77 → 80 | 30 → 37 | 4 → 5 | € 66.000 → € 60.000 | 17,5 → 31,5 ms |

De club sprak steeds meer verschillende spelers. Dat kostte in twee proeven meer rekentijd en leidde in twee proeven tot hogere uitgaven. Er is geen algemene snelheidswinst. Het bestaande geheugen beïnvloedt de volgorde van telefoontjes. Bij een verandering van kas, loonruimte, rol, contact of beslisdatum kan ook een eerder afgewezen kandidaat weer vooraan komen. Als de lijst kort is, mag de club de speler ook zelf opnieuw benaderen. In het [meetbestand](geheugen.json) staan de afzonderlijke tijden en voorstellen.

## Drie doorbraken, drie verschillende uitkomsten

* **Jorge Blanco** wees op dag 16 van zijn tweede seizoen als 17-jarige het aanbod van Real Sociedad af. Die club bood € 6.044 per week, met minder dan een minuut geraamde speeltijd. Bij de tweede keuze op dag 21 had hij bij Las Palmas uitzicht op 1.152 minuten tegen € 7.907 per week. Real Sociedad bood nu € 6.093 en nog steeds nauwelijks speeltijd. Hij koos Las Palmas, debuteerde op dag 27 en speelde 1.220 minuten. Op dag 35 volgde zijn opleider hem al opnieuw. Valencia bracht in seizoen 3 een bod uit dat geen overstap opleverde. De nieuwe beoordeling door Real Sociedad op dag 107 van seizoen 4 kwam op € 7.607 per week bij € 2.775.000 transfersom. Dat was een haalbare berekening. Er is geen ingediend koopbod van die club gevonden. De speler koos een voorcontract in Ierland.
* **Lewis Johnson** koos West Brom boven Saint-Étienne en debuteerde tijdens een huurperiode bij Antwerp. Saint-Étienne onderzocht de voorwaarden in seizoen 4 elf dagen achter elkaar. De eerste tien keer strandde het pakket op de begroting. Op dag 14 werd € 4.435 per week bij € 1.604.000 haalbaar. Een hernieuwde beoordeling verplicht de speler en de club nergens toe. Hij ging op huurbasis naar Sparta Rotterdam en sloot daar een voorcontract.
* **Nacho Castro** koos in seizoen 1 voor Dynamo Dresden, debuteerde op dag 27 en speelde 1.350 minuten. In zijn tweede seizoen haalde hij bij Leixões op huurbasis nog eens 1.313 minuten. Terug in Dresden verlengde hij zijn contract. Bij deze eerste keuze was er maar één werkelijk bod. De twee afgewezen voorstellen van Blanco zijn daarom apart gevolgd.

In de [tegenproef met openbare wedstrijdgegevens](bereik.jsonl) zijn de werkelijke spelers op dag 164 en 172 vergeleken met een kopie die alleen hun openbare speelgegevens van vóór de eerste wedstrijd gebruikt. De speler, zijn kwaliteiten, de werkgever, de scouts, bestaande contacten en de dag blijven gelijk. Op dag 164 van het debuutjaar kon het netwerk van 160 in plaats van 73 clubs Blanco bereiken, 166 in plaats van 81 Castro en 104 in plaats van 73 Johnson. Bij Castro kwam ook opleider Real Oviedo in beeld. Dat betekent dat hij vindbaar was. Er is geen bod van Oviedo afgeleid uit de berekening. Het tweede meetmoment laat zien dat het bereik ook weer kan veranderen. De toets verklaart een mogelijkheid, geen rechtstreeks oorzakelijk verband met één specifieke bieding.

De afzonderlijke schermproef begint met het bekende bod van PSV op Tariq Kudus dat wacht op een verkoop. Dezelfde verkoop van € 9.800.000 gaat op beide kopieën door. Bij een openstaand bod wordt hij gekocht voor € 2.700.000 en € 8.000 tekengeld. Er resteert € 8.092.000. Na intrekken in de offline ZIP en opnieuw laden blijft hij bij Feyenoord en resteert € 10.800.000. Het bod staat als ingetrokken in het archief.

## Reproduceren

- Gebruik voor de openingsproef de worker met de volledige controlewaarde uit [meting.json](opening/meting.json). Draai `node tools/zoekronde49.mjs MAP basis` en daarna met `meting`. Voor Antwerp zijn de argumenten `MAP/antwerp meting 16 c211`. De [ruwe waarnemingen](opening/waarnemingen.json.gz) gebruiken per regel dag, club, speler, fase en de kenmerken van die fase in de volgorde in het script. De volgorde van de marktkantoren is niet gewijzigd.
- De [spelergebeurtenissen](spelers.json) en clubboeken horen bij reeks 121. Bereken ze met `tools/markt43.py`, `tools/marktkopie44.mjs` en `tools/markt44.py` op de eerste vier afgesloten jaren. Gebruik voor de kopieën `SSL_SITE` met de site van die reeks. Draai `python3 tools/heroverweging49.py SIMULATIEMAP BOEKEN UIT`, `python3 tools/nieuwcontact49.py SIMULATIEMAP BOEKEN UIT` en `node tools/doorbraakmarkt49.mjs SIMULATIEMAP`.
- De gecontroleerde vergelijking bij MVV gebruikt `node tools/zoekgeheugen49.mjs`. De deelproef doorloopt dezelfde zoekrondes met dezelfde vaste invoer voor het toeval. De volledige opening gebruikt het gewone spelverloop.
- Controleer de bestanden met `python3 tests/zoekronde49.py` en `python3 tests/nieuwcontact49.py`. Voor het voorbehoud gebruikt `python3 tests/voorbehoud49.py` dezelfde historische invoer als de test van verkopen vóór aankoop in `market.test.mjs`. De actieve spelregels komen uit de nieuwe ZIP.
