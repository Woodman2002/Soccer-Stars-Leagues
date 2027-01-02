# Welke verkoopwaarde telt na sluiting van de laatste markt?

VVV-Venlo had op de zitting € 578.939 tekort. Met één contract ter waarde van € 640.000 leek er € 61.061 over. De eerstvolgende verkoopkans kwam pas toen Pedro Ferreira 26 was en zijn contract nog één jaar liep. Hetzelfde recht telde bij de opening voor € 578.000. Er ontbrak dus € 939.

## Een bod op de slotdag en een verkoop na de zomer

Op de laatste speelbare dag kan een club nog een geldig bod aannemen en de opbrengst boeken. Die dag houdt de speler zijn bestaande leeftijd en contractduur. Dat geldt ook voor de controle van de actuele loondekking tijdens het seizoen.

Na de marktsluiting volgt de jaarzitting. De markt gaat pas na de contractafloop en de verjaardagen weer open. De commissie kijkt daarom voor een verkoop op zijn vroegst bij de volgende opening naar de resterende looptijd en naar de leeftijd op die datum. De overige spelersgegevens blijven op de stand van de beoordeling. Er wordt geen verlenging, kwaliteitsverandering of kopersinteresse verondersteld. De prognose onthult geen besluit om te stoppen. De zitting zelf kan een gestopte speler wel uitsluiten.

Een aflopend contract zonder uitgeoefende optie levert geen recht voor de zomer op. Een uitgeleende speler bij de huurder en een elders vastgelegde speler tellen evenmin als vrij te verkopen eigendom. De bestaande vraagprijs en afkoopgrens blijven een bovengrens. Een opgebouwde aanspraak van een vroegere club gaat van de opbrengst af.

Bij een vastgelopen hersteltraject kan de commissie bewijs van een uitvoerbaar slotbod vragen. Een opnieuw getoetst bod houdt de oude bovengrens en het direct beschikbare nettobedrag. Van het recht en het bod geldt het hoogste nettobedrag. Alleen het meerdere boven eerder gebruikt bewijs kan opnieuw meetellen bij de aangescherpte toets. Een latere termijn vormt geen onmiddellijk geld. Zonder verkoop blijft de kas gelijk.

## Vergelijking op dezelfde stand van seizoen 9

De [29 financiële beoordelingen](zomerrechten.csv) betreffen twee volledige jaarovergangen van dezelfde [opgeslagen stand van proef 121](opnamen.csv). De twee hier vergeleken spelversies verschillen alleen in deze correctie. De kas en het aantal verkoopbare rechten vooraf kwamen bij alle 272 clubs overeen. De 29 beoordelingen bevatten samen 175 rechten. Bij 27 clubs daalde de nettowaarde. Het totaal ging van € 95.676.500 naar € 89.842.900. De feitelijke tekorten en de overige dekking bij de zitting bleven gelijk. De tabel toont bedragen in euro's bij de eerste toets, vóór een eventuele gedwongen verkoop van gebouwen.

| Club | Tekort | Waarde vóór | Waarde na | Besluit vóór | Besluit na |
|---|---:|---:|---:|---|---|
| VVV-Venlo | 578.939 | 640.000 | 578.000 | Hogere licentie geweigerd | Faillissement |
| Greuther Fürth | 512.968 | 378.000 | 378.000 | Faillissement | Faillissement |
| Académico Viseu | 632.280 | 0 | 0 | Faillissement | Faillissement |
| FC Emmen | 211.963 | 87.000 | 81.000 | Faillissement | Faillissement |

Bij Greuther Fürth begrensde een vertrekclausule van Leon Lowe de verkoop op € 378.000. Die grens lag onder de afkoopsom van € 1.004.000. Beide berekeningen kwamen op de lagere grens uit. Académico Viseu had geen verkoopbaar recht over.

Alleen voor VVV veranderde de uitspraak. Voor de correctie begon die club het volgende seizoen met één speler en € 128.429 roodstand. In de tweede berekening werd de boedel bij de jaarzitting gevormd. Het tekort van € 578.939 omvatte € 442.510 voor spelers en € 8.000 voor de trainer naast de roodstand. De doorstart opende met zeven spelers en € 17.000. Het recht van € 578.000 is niet als opbrengst geïncasseerd.

De [oorspronkelijke loop van proef 121](vvv.md) blijft apart staan. Daar kwam de uitspraak pas op dag 35 van seizoen 10. De twee vergelijkingen hierboven gebruiken allebei latere spelregels. Zo bedroeg het recht van FC Emmen in de oorspronkelijke [jaarafrekening](zitting.csv) € 76.000. De herhaling toont het effect op deze ene overgang en zegt niets over het aantal faillissementen na een volledig nieuw seizoen.

## Controles op de grens

- Een echte slotverkoop bracht de verkoper € 100.000 op. Na de sluiting kon hetzelfde nog aangeboden bod geen verkoop meer opleveren. De koper en verkoper hielden dan hun geld.
- Bij een bod van € 185.000 en 10% winstaandeel boven € 180.000 bleef € 184.500 aan bewijs over. Dat bedrag lag boven de resterende waarde. De kas veranderde met € 0. Bij een betaling van € 50.000 nu en € 50.000 later en een eerdere aanspraak van € 500 bleef € 49.500 direct beschikbaar.
- Bij dekking tot op de euro bleef de club bestaan. Met € 1 extra tekort viel de uitspraak anders uit. Beide gevallen zijn voor een menselijke trainer en een AI-trainer gecontroleerd. Een verlenging in het nieuwe seizoen veranderde het eerdere besluit niet.
- Op 5 juli telt de verjaardag van die dag mee. Een verjaardag op 6 juli telt nog niet mee. De proeven omvatten ook de oude kalender met 320 dagen en een speler zonder vastgelegde geboortedatum.

## Herkomst

De invoer is `before-9-172-close.v8.gz`, direct vóór de jaarovergang. De SHA-256 staat in de opnamentabel. De waarnemingen zijn gedaan aan weerszijden van het aanroepen van de licentiecommissie en bij de daaropvolgende opening. De tests staan in `tests/zomerrechten49.test.mjs`, `tests/herstel-biedingen44.test.mjs`, `tests/prioriteit-fin44.test.mjs`, `tests/slotrechten49.test.mjs`, `tests/prijsdekking49.test.mjs` en `tests/depottoets49.test.mjs`.

| Worker | SHA-256 |
|---|---|
| Vóór de correctie | `f3629e3d7e41d7b993563ccecc4b65716a0cfc9b961f24c6cb3aaa817dc67f01` |
| Na de correctie | `ee3fc3bc6a538f113d4470341ce08d1831cc48bec2d1d54bc77f507b1b5e7da8` |
