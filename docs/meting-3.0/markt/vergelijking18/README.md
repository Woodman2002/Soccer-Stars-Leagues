# Kan een wachtclub rondkomen?

Dit is de oorspronkelijke vergelijking. Zie de [hertoets met alle aanstellingen](../marktsaldi/README.md) voor de herziene medianen, de correctie voor klasse 3 en Greuther Fürth en de aanvullende tien seizoenen van proef 121.

Een club kan haar rekeningen nu betalen en tegelijk haar selectie voor volgend jaar te duur hebben gemaakt. De vier voltooide seizoenen van de SSL-proef laten dat vooral na degradatie zien. Bij 60 van de 64 wachtclubjaren bleven de gewone inkomsten achter bij de gewone lasten. Er was één faillissement in de hele proef van 1.088 clubjaren. De veronderstelling in de adviesnotitie dat bijna alle clubs failliet gaan, wordt hier dus niet bevestigd. Langere trajecten blijven van belang.

## Wat er echt is gemeten

- SSL 3.0, proef 68, 23901, werkloze waarnemer zonder club of eigendom, acht landen, 272 clubnummers, seizoenen 1–4, twee helften van 120 seconden. De tabellen vermelden de volledige hash van de spelmotor. Een doorstart behoudt het clubnummer. Bij de vergelijking van werkgevers stopt de oude werkgever op de uitspraak.
- Kaatsvoetbal 18.0 build 2, twee aparte mobiele starts bij ADO Den Haag met een scherm van 390 bij 844. In de draaiende versie zijn de kasregels voor de twee wachtclubs, de rekenregels van de 34 Nederlandse clubs en de sportieve indeling afzonderlijk uitgevoerd. De aangeleverde notitie noemt ook lange reeksen en oudere wijzigingen. Die reeksen zijn hier niet herhaald.
- Vergelijkbare taak voor het bestuur van MVV en Helmond is de loonrekening tijdens het wachten. Beide spellen hebben twee wachtplekken in de onderzochte openingssituatie. De aantallen speelrondes, de kasbedragen en de verdere voetbalwereld verschillen. Uitkomsten uit beide spellen zijn nergens samengevoegd.

## Dezelfde uitgave op de juiste betaaldag

In Kaatsvoetbal zijn op de wachtlijst per speelronde de tv-gelden, sponsor, salarissen, rente en andere kasposten geboekt. Hieronder staan de bedragen in duizenden euro's. De veertien termijnen zijn gecontroleerd tegen het weekloon van de ploeg vóór de betaling. Bij verdere werving veranderde dat loon in drie van de vier gevallen. Bij de afzonderlijke wedstrijd werd geen tweede competitiesalaris berekend.

| Start en club | Begin | Tv | Sponsor | Salarissen | Overig incl. rente | Na ronde 14 |
|---|---:|---:|---:|---:|---:|---:|
| A · MVV | 120 | 182 | 182 | 125 | 0 | 359 |
| A · Helmond | 98 | 182 | 210 | 149 | −81 | 260 |
| B · MVV | 125 | 182 | 224 | 150 | −5 | 376 |
| B · Helmond | 84 | 182 | 210 | 146 | −11 | 319 |

De eindkolom betreft uitsluitend de onderzochte rondes. De jaarlijkse exploitatie en de rest van de kalender ontbreken. Hieruit volgt dus geen jaarwinst. Bij de eerste start zou alleen het aanvangsloon van Helmond een jaarbedrag van 120 hebben gegeven. De 29 extra kwamen uit een gewijzigd weekloon.

De proef voerde in de actuele versie ook vier combinaties van de wachtlijst door. De ingevoerde 2–0 en 0–1 gaven een 2–1 over twee duels. Zowel de ene als de andere club kon rechtstreeks promoveren. De verliezer kon vervolgens winnen of verliezen tegen de zevende van de vierde divisie. In alle vier gevallen hield de indeling 34 unieke clubs en acht deelnemers in de vierde divisie. Dit test de stand en de plaatsverdeling met gegeven uitslagen, voorafgaand aan de licentiecontrole.

De geldregels van de geladen versie vullen de adviesnotitie aan.

- In `game-core.js` gebruikt `k82Parachute` 20% van het verschil tussen de financiële grondslagen. Het betreft een eenmalige bijdrage bij een daling. Het looncontract zelf loopt door.
- `k81AffordableAI` houdt ook rekening met de bestuursstijl. `realism10.js` geeft bij bepaalde beslissingen ruimte om reserves aan te spreken. Bij dezelfde 34 clubs en kassen van nul tot acht keer de omzet bleef de werkelijke exploitatie gelijk. De ruimte bij het plannen veranderde bij alle 34. De extra heffing op reserves stond uit.
- Voor de maatregel bij schulden tellen de duur en het verloop mee. Met een actuele schuld van één jaaromzet en vier jaar schuld gaf `k17Maatregel` bij 10.000 gelijkmatig verdeelde invoerwaarden 110 uitspraken tot faillissement bij gehalveerde schuld, 305 bij gelijke schuld en 818 bij verdubbelde schuld. Dit zijn uitkomsten van de beslisregel onder die aannames. Het zijn geen aantallen failliete clubs in een carrière.

SSL betaalt vaste rechten en sponsorbedragen naar verstreken loonweken. Wachtclubs kunnen een deel van de administratie en het terreinbeheer delen. Daar gelden de werkelijk toegelaten deelnemers, beschikbare middelen en facturen voor. Een ongebruikte dienst wordt geen kasinkomst. De overgangsbijdrage in SSL gebruikt 15% van het verschil in de marktgrondslag bij degradatie en 10% bij promotie. Het seizoen sluit eerst af op het gespeelde niveau. Na de licentiecontrole wordt de overgang eenmalig verrekend. Afgewezen inschrijving, achterstallige lonen en de verkoop of verhuur van gebouwen verdienen daarom een afzonderlijke beoordeling. Er is geen reden om een tweede geldstroom of dezelfde sanctiekansen toe te voegen.

## SSL per niveau

Het reguliere resultaat telt rechten, locatie, sponsor, gewone wedstrijden en plaatsingsgeld. Daar gaan het opgebouwde spelersloon, de trainer, staf, exploitatie, onderhoud, rente en licentie af. Beker, Europees voetbal, overgang, handel en financiering staan daarbuiten. Bij kas gaat het juist om werkelijke betalingen. De laatste kolom laat in de kas alleen de betaalde en ontvangen spelerstransfers, termijnen, huurboetes en uitdelingen weg. De werkelijke selecties en lonen blijven gelijk. Daarmee is te zien hoe gevoelig de kas is voor handel. Er is geen tienseizoenenproef met uitgeschakelde markt gedraaid.

| Niveau | Clubjaren | Regulier verlies | Mediaan regulier | Negatieve eindkas vóór doorstart | Negatief zonder spelershandel |
|---|---:|---:|---:|---:|---:|
| 1 | 256 | 41 | € 1.108.248 | 1 | 0 |
| 2 | 256 | 127 | € 6.803 | 0 | 13 |
| 3 | 256 | 143 | −€ 32.667 | 7 | 19 |
| 4 | 256 | 167 | −€ 45.542 | 21 | 48 |
| Wachtkamer | 64 | 60 | −€ 173.236 | 11 | 26 |
| Totaal | 1.088 | 538 | € 7.061 | 40 | 106 |

Zonder alleen de uitgegeven aankoopsommen bleven 22 kassen negatief. Zonder opbrengst uit afstoting van activa waren dat er 74. Bij deze laatste rekensom blijven ook latere huur, capaciteit en afkoop gelijk. Een echte keuze om een gebouw te houden zou ook die posten veranderen.

## Lonen na degradatie en promotie

Voor twee volle vervolgjaren liggen de gebeurtenissen vast in seizoen 1 en 2. Het jaar van de overgang gebruikt nog het oude niveau. Een club kan twee keer voorkomen. Elke verhouding is eerst voor de club afzonderlijk berekend. Tegenover de spelerslonen staan dezelfde reguliere baten als hierboven.

| Route | Overgangsjaar | Een jaar later | Twee jaar later |
|---|---:|---:|---:|
| 89 degradaties van 87 clubs, mediaan | 74,4% | 124,3% | 106,1% |
| Daarvan spelersloon boven alle reguliere baten | 9 van 89 | 60 van 89 | 48 van 88 |
| 89 promoties van 89 clubs, mediaan | 80,9% | 72,7% | 83,8% |
| Daarvan spelersloon boven alle reguliere baten | 18 van 89 | 7 van 89 | 25 van 89 |

Bij Boavista ontbrak na twee jaar een normaal afgesloten boekjaar. De oude club bleef in de telling van faillissementen. Ook een onmiddellijke terugkeer of volgende degradatie blijft in deze groep zichtbaar.

Met **één** volledig vervolgjaar komen de overgangen van seizoen 3 erbij. Alle 132 degradanten verloren reguliere baten, met een mediane daling van € 598.401. In 76 gevallen steeg het spelersloon. De mediane daling bedroeg bij rechten € 362.184, sponsor € 95.030 en wedstrijdbaten € 130.556. Het plaatsingsgeld steeg mediaan € 27.500. Deze afzonderlijke medianen zijn niet optelbaar. Na alle 132 promoties stegen de baten, 104 keer steeg ook het loon en 44 keer bleef een regulier tekort over. Bij 60 nieuwe Europese deelnames namen in 43 gevallen de uitgaven aan spelers toe en in 42 gevallen die aan investeringen. Dat bewijst geen zelfstandig effect van het toernooi.

## Wat als terugkeer uitblijft?

Per opening is de eigen meerjarenraming opnieuw opgevraagd met uitsluitend de toen vastgelegde afspraken. Voor het eerste en de vier volgende begrotingsjaren is telkens de kas nagerekend. Drie aannames over aflopende contracten maken veel verschil.

| Begroting | Vierde divisie, 256 openingen | Wachtkamer, 64 openingen |
|---|---:|---:|
| Niet-negatieve kas na vijf begrotingsjaren zonder vervanging | 256 | 61 |
| Na geraamde uitgaven voor opvolgers | 169 | 14 |
| Met minimaal de loonsom van het openingsjaar | 161 | 13 |

De tweede en derde regel zijn alternatieven. Iedere regel toetst de laatste stand. Het saldo op eerdere betaaldagen kan negatief zijn geweest. In de planningen staat geen verdiend promotiegeld. De eigen verwachtingen van het bestuur over latere sportieve kansen zitten wel in de bestaande meerjarenraming. De volgende voorbeelden geven de jaarlijkse slotstanden met geraamde vervanging.

| Club en opening | Jaar 1 | Jaar 2 | Jaar 3 | Jaar 4 | Jaar 5 |
|---|---:|---:|---:|---:|---:|
| Helmond Sport S1 | € 65.813 | € 86.347 | € 106.243 | € 125.612 | € 145.327 |
| Brescia S2 | −€ 25.655 | € 20.202 | € 70.739 | € 121.276 | € 171.813 |
| Greuther Fürth S1 | −€ 404.838 | −€ 588.747 | −€ 730.958 | −€ 873.333 | −€ 994.657 |
| Boavista S1 | −€ 104.919 | −€ 168.088 | −€ 231.136 | −€ 294.115 | −€ 357.351 |

Helmond kon met de toenmalige lasten en de raming al rondkomen. Werkelijk sloot de club het eerste jaar af met € 85.929 en promoveerde. Bij Brescia was het eerste geraamde tekort tijdelijk. Met € 85.000 aan spelersverkopen tegen € 16.000 aan betalingen sloot de club dat jaar met € 29.728 en promoveerde. Greuther Fürth en Boavista konden alleen met andere keuzes of omstandigheden de geraamde terugval keren.

## Herhaalde noodverkoop

Alle 118 verkopen bij 42 clubs en vier serviceafkopen zijn afzonderlijk op de kas aangesloten. De 54 betrokken clubjaren omvatten acht clubs met twee verkoopjaren en twee met drie. Bruto kwam € 14.172.000 binnen. Na € 232.846 afkoop en € 1.816.176 direct betaald loon steeg de kas bij deze transacties samen € 12.122.978. In 18 gevallen verhuisde de club naar een kleiner stadion. Van 38 verkoopjaren met een vervolgjaar volgden er negen met een nieuwe verkoop en tien met een negatieve eindkas vóór doorstart. Selectie op nood maakt dit geen schatting van het effect van verkopen.

**Greuther Fürth** hield 16.500 plaatsen. Verkoop van training en jeugd in seizoen 1 leverde na onmiddellijk loon € 125.249 op en verlaagde de jaarlijkse rekening op dat moment met € 27.623. In seizoen 2 volgde de medische voorziening voor netto € 15.263 en in seizoen 3 scouting voor € 33.000. De reguliere tekorten daalden van € 126.255 via € 93.628 naar € 2.130. Het spelersloon daalde tegelijk van € 676.540 naar € 545.377. De kas werd positief in seizoen 3 bij € 24.000 resterende lening en € 49.000 overgangsgeld. Na promotie volgde een regulier overschot van € 85.121 en toch opnieuw degradatie.

**Boavista** verkocht in seizoen 1 het trainingsgebouw voor € 7.000 en het stadion voor € 1.289.000. Na afkoop van service voor € 109.644 en € 2.282 loon steeg de kas bij deze transacties € 1.184.074. Het stadion kromp van 28.500 naar 3.000 plaatsen, met € 70.895 huur per jaar. De jaarlijkse rekening daalde door beide verkopen en de afkoop samen € 16.249. Er gingen tegelijk zaalinkomsten verloren. Na € 695.000 spelersaankopen en promotie bleef € 212.249 kas over. Na degradatie resteerde € 6.175. In seizoen 3 hielpen de verkoop van medische voorzieningen en de jeugdopleiding voor netto € 13.659 onvoldoende tegenover een regulier tekort van € 98.941. De club begon het volgende jaar op −€ 78.534, miste de inschrijving en ging op dag 35 failliet. Op het moment van de uitspraak bedroeg de kas −€ 92.202. Het latere krediet van € 10.000 hoort bij de doorstart.

## Herhalen en controleren

De bron voor de vergelijking is de aangeleverde ZIP met SHA-256 `239728f41b2695570a53e410e7514c331853b497cd9e79fe0654a3e80c7aa14a`. De notitie heeft SHA-256 `31b80d7f954d4097791a2cfc9c4b07db8db775d4137057b12d188fbb82525e36`. Open de tests vanuit de projectmap. Gebruik voor SSL de eigen, vertrouwde controlepunten en de bijbehorende historische spelmotor. De twee startbestanden bewaren de werkelijk aangetroffen bedragen. Een nieuwe start kan andere bedragen opleveren.

```sh
python3 tools/wachtvergelijking18.py "$KAATS18_ZIP" "$UIT/start.json"
bash tools/jaarboeken49.sh "$SITE68" "$PROEF68" "$UIT/boeken" 4
python3 tools/draagkracht49.py "$UIT/boeken/vergelijking" "$UIT/controle" "$UIT/boeken/bronnen"
python3 tests/draagkracht49.py
```

[Start A](start-a.json) · [Start B](start-b.json) · [Per niveau en seizoen](niveaus.csv) · [Individuele routes](routes.csv) · [Gebeurtenissen met vervolg](vervolg.csv) · [Meerjarenplannen](begrotingen.csv) · [Noodverkopen](activa.csv)
