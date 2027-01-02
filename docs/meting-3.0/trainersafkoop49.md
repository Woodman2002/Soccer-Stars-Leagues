# Vergoeding bij een getekende overstap

## PSV naar AZ

De onderhandeling in de gecontroleerde proef begint op seizoen 1, dag 40, met startgetal 13. AZ heeft een interim-trainer. Op dag 44 accepteert de trainer van PSV het voorstel voor aankomend seizoen. Zijn huidige verbintenis bij PSV loopt nog een jaar door. De proef vergelijkt dezelfde afspraken en kasbedragen met en zonder de oude afkoopsom. De wedstrijden in de overgangsproef hebben vaste scores om de gevolgen van één clausule afzonderlijk te meten.

| Bedrag bij AZ | Vóór de correctie | Na de correctie |
|---|---:|---:|
| Clubkas bij de handtekening | € 582.163 | € 582.163 |
| Gereserveerd | € 2.000 | € 11.000 |
| Vrij na reservering | € 580.163 | € 571.163 |
| Afrekening met PSV bij de jaarwisseling | € 9.000 | € 9.000 |
| Werkelijke sluitingskas | € 130.577 | € 130.577 |
| Tekengeld voor de trainer op de eerste dag | € 2.000 | € 2.000 |
| Clubkas na aanvang | € 128.577 | € 128.577 |

De oorspronkelijke afrekening tussen beide clubs was juist. De raming liet AZ in de tussentijd wel € 9.000 te veel vrije kas gebruiken. Na de correctie is de clubsom in het jaarplan opgenomen bij de afsluiting en komt het tekengeld bij de opening van het volgende seizoen. De periode tot de slotdag, de laatste betaaldag en de datum van indiensttreding zijn in beide kopieën per euro naast elkaar gelegd. Een tweede vergelijking betreft het moment dat een verlenging al in het volgende begrotingsjaar valt. De vertrekkende trainer ontvangt zelf nooit de vergoeding tussen de clubs.

Bij een contract dat afloopt of een ontslag dat de overname overbodig maakt, vervalt de clubsom. De directe indiensttreding blijft een eigen geval. Als de nieuwe werkgever tegelijkertijd de vorige trainer tegen het resterende salaris moet ontslaan, telt alleen het salaris ná het vertrek mee in diens vergoeding. Voor vertrek ná dit seizoen zijn de huidige salarisweken immers al afzonderlijk begroot. Bij twee resterende jaren van € 24.000 is de extra reservering € 48.000. De werkelijke afrekening na het laatste loon gaf hetzelfde verschil. Bij een schikking kan de werkelijke uitgave lager zijn dan de aanvankelijk afgedekte contractuele vergoeding.

## Controle

`tests/trainersafkoop49.test.mjs` bevat de handtekening, herladen, eigen rekening, beide werkgeverrekeningen, directe of uitgestelde vervanging, ontslag, contractafloop, begroting, betaalmomenten en slottelling. In de offlineversie op 320 en 390 pixels stond na herladen in Contract en in Gesprekken dat AZ bij de jaarafsluiting € 9.000 aan PSV betaalt, tenzij de trainer wordt ontslagen. De kaart vermeldde afzonderlijk € 2.000 bij aanvang en de clausule van € 73.000 voor een eventueel later vertrek bij AZ.

De waarnemingen zijn gedaan met de spelmotoren `3fe5ce8` en `b1d874e`. De laatste proef met beide mobiele schermen gebruikte interface `c4a2123`. De bedragen illustreren deze concrete afspraken. Ze voorspellen geen latere keuze van de club.
