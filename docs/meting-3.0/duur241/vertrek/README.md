# 40-28 · De vertrekwens na degradatie

**Alle 898 gevallen uit 2.41 sluiten aan.** De oude motor heroverwoog de sportieve voorkeur al op de openingsdag en bij het beoordelen van de speeltijd. Daardoor kon de markering verdwijnen terwijl de speler nog in dezelfde lagere divisie speelde. Een verlenging of een promotieafspraak was daarvoor geen vereiste. Er is geen aanwijzing dat het openen van een seizoen alle verzoeken wiste.

## Dezelfde speler over drie meetmomenten

De [898 regels](overgangen.csv) betreffen 682 personen. We volgen per seizoen S2–S10 de spelers met `sport41` in de selectie van een club die sinds de vorige opening een divisie lager staat. Bij alle 898 stond ook een transferverzoek. De bewaarde herhaling van 2.41 bevat geen afzonderlijke reden per verzoek. De lagere indeling bewijst dus op zichzelf geen persoonlijk motief. De indeling volgt de definitieve divisie, inclusief eventuele administratieve wijzigingen.

| Registratie op dag 28 | Aantal | Volgende opening bij dezelfde club |
|---|---:|---:|
| Elders | 243 | 87 |
| Zelfde club, sportieve markering | 415 | 331 |
| Zelfde club, markering verdwenen | 240 | 209 |

* Van de 243 stonden er 93 op huurbasis elders ingeschreven met de oorspronkelijke club als eigenaar. Alle 87 terugkeerders zaten in die groep.
* De 240 betreffen 216 personen. Op dag 28 hadden acht nog een transferverzoek, vier daarvan met een promotieafspraak. In de zomer waren 28 verlengingen en 210 dossiers zonder geregistreerde contract- of clubwissel. Tweemaal had de speler de club daadwerkelijk verlaten. Tom Harris ging in S5 van Villarreal naar PSV en werd op dag 7 teruggehuurd. Fulham verkocht Harry Roberts op dag 3 van S7 en kocht hem op dag 20 terug.
* Bij de volgende opening stonden 209 opnieuw bij de oorspronkelijke club. Van hen hebben 208 geen tussentijdse overstap in het dossier. Bij 165 ontbreekt een verzoek, 33 hebben weer een sportief transferverzoek, negen alleen een transferverzoek en twee vragen om verhuur. Bij alle 16 gevallen van verdere degradatie keerde de sportieve markering terug. Van de 93 zonder divisiewijziging kregen 17 die markering terug. Bij de 100 gepromoveerden gebeurde dat geen enkele keer.
* De andere 31 bestaan uit 21 vrije spelers na contracteinde, vijf gestopte spelers, vier transfers en de terugkeer van Harris bij PSV.

## Waar de markering verdween

Met de [oorspronkelijke afweging](afweging.csv) op de 898 openingsstanden zou de 2.41-motor 130 keer direct afzien van het sportieve verzoek. Daarvan staan er 25 op dag 28 elders en **105** bij de oude club zonder markering. Bij alle 415 die de markering hielden, gaf de openingsberekening opnieuw een vertrekwens.

De bron van 2.41 roept in `src/world/market.js` eerst `movement11` aan, actualiseert daarna de niveaus van de competities en vermindert vervolgens de resterende contractduur. In `src/world/deals.js` vergelijkt `levelChoice41` de uitkomst met 3, tenzij een harde eis geldt. `reviewLevel41` toetst bij de divisiewissel, opnieuw bij `planWindow20` op dag 0 en ook bij een promotieafspraak. Als de keuze omslaat verdwijnt `sport41`. Bij nul lopende onvrede verdwijnt ook het verzoek. Bij `track17` kan de sportieve markering eveneens verdwijnen na een herbeoordeling van de speeltijd en het perspectief. Bij verlenging aan dezelfde club bewaart `sign17` de oude stemming. Bij een andere club maakt het spel een nieuwe aan.

Voor 74 van de 105 hebben we beide berekeningen. In alle 74 zakt de uitkomst tot 3 of lager. Ze lag bij de eerdere beoordeling boven 3. Er gold geen harde eis. Bij 70 krimpt het geschatte niveauverschil en bij alle 74 neemt de resterende looptijd met een jaar af. Bij Mehdi Alaoui van Fortuna Sittard (S4, `p1nocfnm-1`) gaat het niveauverschil van 11,65 naar 10,23 en de totale afweging van 3,535 naar 2,922. Dit verklaart een omslag vóór nieuw wedstrijdmateriaal. Meerdere factoren veranderen tegelijk.

Voor de andere **135** stond de wens bij de openingsberekening overeind. Twee wisselden tussentijds van werkgever. Van de overige 133 hadden op dag 28 89 een promotieafspraak en 44 geen promotieafspraak. Alle 240 stonden voor dag 28 precies één keer op het wedstrijdblad van die club, 62 bij de beker op dag 18 en 178 bij de competitie op dag 27. Ook de beoordeling bij dat duel kon de voorkeur wijzigen. Het eindarchief van 2.41 bewaart geen tijdstip of afzonderlijke motivering van deze verwijdering. De belofte alleen bewijst de aanleiding niet.

Een afzonderlijke controle in S2 en S3 volgt 82 van de 240. Op dag 14 ontbrak de markering bij precies de 31 spelers voor wie de openingsberekening al negatief uitviel. De 51 anderen hadden de markering nog. Bij de aftrap van de eerste competitieronde zijn 54 van deze spelers individueel teruggevonden. Bij 18 ontbrak de markering al, 36 hadden die nog en raakten haar vóór de meting op dag 28 kwijt. Van deze 36 hadden er op dag 28 precies 28 een promotieafspraak en acht geen afspraak. Deze waarneming begrenst het tijdstip. Ze scheidt de wedstrijd en de gesprekken erna niet.

## Latere dossiers en controle van de huidige regels

In de [twee volgende archieven](latere_proeven.csv) is iedere verdwenen markering bij dezelfde club te koppelen aan één geregistreerde afsluiting vóór dag 28.

| Proef | Gemarkeerd bij opening | Elders | Markering behouden | Markering weg | Redenen voor afsluiting |
|---|---:|---:|---:|---:|---|
| 121 | 877 | 338 | 492 | 47 | 32 sportief perspectief, 14 nieuwe voorwaarden, 1 getekende latere overstap |
| 257 | 808 | 290 | 456 | 62 | 28 sportief perspectief, 32 nieuwe voorwaarden, 2 verkocht en teruggehuurd |

Bij de 46 verlengingen staat ook de afspraak over een stap hoger in het dossier. Van de spelers met behouden sportieve markering hadden er 103 in proef 121 en 96 in proef 257 geen actief transferverzoek. Alle 199 hadden een vastgelegd uitstel én een promotieafspraak. Deze proeven hebben dezelfde startwaarde en verschillende spelversies. Hun aantallen zeggen niets over het effect van één afzonderlijke codewijziging.

De [huidige beoordeling](../../../../src/world/deals/sportieve-ambitie.js) houdt verzoek, stemming, uitstel en afsluitreden apart. Bij een onveranderde terugslag door degradatie volstaat betere inzet alleen niet. [Ondertekening](../../../../src/world/deals/ondertekening-en-inzet.js) en promotie kunnen wel een aantoonbare reden geven voor afsluiting.

In de [gerichte controle](mechanisme.csv) krijgt één speler per versie 30 keer een inzetwaarneming van 90 uit 90 minuten, zonder kalenderverloop. Dirk Jansen (2.41) verliest de markering bij de zesde waarneming en staat weer open voor hetzelfde verlengingsvoorstel. Bij Brenden Freeman in de huidige bundel zakt de onvrede naar nul, maar het sportieve verzoek blijft open en hij wijst gewone verlenging af. Pas na de afzonderlijk ingevoerde promotie sluit het dossier met ‘Het sportieve perspectief voldoet weer’ en is dat voorstel bespreekbaar. De contracten blijven ongewijzigd. Dit zijn twee afzonderlijke controles van een mechanisme, geen wedstrijdsimulaties of vergelijking van identieke spelers.

## Herhalen

Gebruik de bijbehorende lokale bronmappen van de drie archieven met startwaarde 23901, 20 seconden per helft en Node 24.22.3. Het eerste argument is de bronmap van 2.41, het tweede de afzonderlijk bewaarde opening van S3. De overige bronmappen horen bij 121 en 257. Het [meetprogramma](../../../../tools/vertrekreden241.py) vergelijkt de workerkenmerken en controleert de dag, speler-ID, club, contractduur, loon, rating en verzoeken. De volledige openingsstanden voor S2 en S3 zijn apart bewaard. Voor S4–S10 wordt uitsluitend de administratieve overgang vanuit de gespeelde eindstand van dag 172 herhaald en vergeleken met de vastgelegde openingsrapporten van alle 272 clubs. De herbeoordeling gebruikt de openingsstand, zonder latere marktbeslissingen. De lege slotvelden van S2 en S3 en ontbrekende tussenstanden blijven leeg.

```sh
python3 -B tools/vertrekreden241.py ../scratch/trainer241 \
  ../scratch/beker48/kas40/acht121/verleng241/na-2-0.v8.gz \
  ../scratch/controle121 ../scratch/controle257 \
  --uit docs/meting-3.0/duur241/vertrek
```

In de tabellen staat 1 voor ja en 0 voor nee. `keuze_dag0` is de opnieuw berekende voorkeur. `vlag14` en `vlag_aftrap27` zijn daadwerkelijk bewaarde markeringen. `blad` vermeldt dag, wedstrijdtype en basisplaats. `einde` is het eventuele laatste seizoen in het spelersarchief. De kolommen `slot_` en `start_` onderscheiden de afweging tijdens de divisiewissel en op de openingsstand. De controle gebruikt uitsluitend de lokale spelbundels en vertrouwde archieven, zonder nieuwe seizoenssimulatie of wijziging van een bewaard spel.

