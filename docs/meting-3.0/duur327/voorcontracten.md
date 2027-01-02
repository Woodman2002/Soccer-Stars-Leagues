# Waarom verdween de bijdrage van voorcontracten?

De oude vergelijking zette aankomsten op dag 0 bij het volgende onderzoeksjaar. De nieuwe aanwinst stond dan al in de openingsselectie. Als de club hem behield, kon hij een jaar later als blijver of doorgeschoven reservespeler tellen. Op het moment waarop hij voor het eerst in de beste vijf kwam, vond de vergelijking zijn overgang juist niet.

Dat probleem is reproduceerbaar met de [historische indeling](../../../tools/casussen43.py) en twee bewaarde carrières. In beide was het resultaat nul vóór afronding. Het oorspronkelijke cijfer +0,14 van +0,55 uit de opdracht is met deze andere spelversies niet opnieuw vast te stellen. Daarvoor ontbreken de volledige oorspronkelijke individuele registraties. De oude uitkomst blijft een historische melding. De correctie hoort in de meting. Er is geen reden om de spelregels voor een voorcontract te veranderen.

## Stap voor stap

De groep bestaat uit alle clubs die begonnen met een gemiddelde onder 55 bij de sterkste vijf eigen spelers en in de tien jaren geen faillissementsuitspraak kregen. Beide openingen van een overgang moeten ten minste vijf eigen spelers hebben. De volgorde bij gelijke rating blijft voor deze vergelijking gelijk aan die in het oudere programma. Het [onderzoek met andere keuzes bij gelijkspel](../duur241/wissels/README.md) laat zien waarom aantallen per bron kunnen verschillen.

| Bijdrage voorcontract aan gemiddelde vijfsterkte per meetbare jaarovergang | Proef 121 | Proef 257 |
|---|---:|---:|
| Clubs na uitsluiting van doorstarts | 25 | 27 |
| Meetbare jaarovergangen | 237 | 261 |
| Voorcontract volgens oude jaarcode | 0 | 0 |
| Als overig geboekt, allemaal voorcontracten | 55 | 70 |
| Als opleiding of na huur geboekt, ook voorcontracten | 11 | 26 |
| Na koppeling met de registratie op dag 0 | 57 | 91 |
| Met eerdere werkgever buiten de acht landen daarnaast | 9 | 5 |
| Totaal na het apart zetten van herkomst en contractvorm | 66 | 96 |
| Hoger, gelijk, lager dan de verdrongen speler | 58 / 1 / 7 | 83 / 2 / 11 |
| Winst in individuele ratingpunten | +320 | +418 |
| Verlies in individuele ratingpunten | −38 | −72 |
| Bijdrage per overgang na herleiding | +0,238 | +0,265 |
| Totale verandering per overgang | +0,792 | +0,860 |

Bijvoorbeeld in 257 is de bijdrage van voorcontracten (418 − 72) gedeeld door vijf spelers en 261 vergelijkbare jaren. De tegenvallers heffen de winst slechts gedeeltelijk op. De restpost van de historische methode toegepast op deze groep zou 251 / 1.305 = +0,192 zijn. De overige 95 punten van het saldo van voorcontracten zaten bij andere herkomsten. Er was dus zowel een verkeerde jaargrens als een voorrangsregel voor externe herkomst.

## Sluit de rekensom ook bij de andere clubs?

Over alle clubs en tien jaar zijn er 2.637 en 2.627 complete overgangen. De meting omvat 3.182 en 3.298 nieuwe namen in het vijftal ten opzichte van de vorige opening. In de eerste proef kwamen 643 spelers in de oude restgroep terecht, in de tweede 691. Alle 1.334 waren aantoonbaar op dag 0 geregistreerd na een voorcontract. Geen van de nieuwe namen bleef onverklaard. Voor de kleine groep sluit het totaal als volgt.

| Som van ratingpunten | 121 | 257 |
|---|---:|---:|
| Dezelfde spelers in de vijf | +135 | +245 |
| Doorgeschoven uit de eigen selectie | −305 | −283 |
| Eerste profcontract | +201 | +178 |
| Gewone vrije inschrijving | +580 | +533 |
| Voorcontract | +282 | +346 |
| Koop | +46 | +103 |
| Totaal | +939 | +1.122 |

Een wissel tussen twee eigen spelers kan een achteruitgang zijn, ook als de invaller zelf beter werd. Een terugkeerder na huur telt al mee bij zijn werkgever zolang hij eigendom bleef. Het afzonderlijke [overzicht van alle drie de fasen](routes.md) volgt ook de feitelijk aanwezige vijf, de volledige selectie, tijdelijke huur, terugkeer en doorstarts. De twee rekenwijzen zijn niet optelbaar.

## Herhalen

Het [controleprogramma](../../../tools/rang328.py) toetst alle inschrijvingen na een voorcontract tegen het oorspronkelijke transactieregister, inclusief die bij de laatste opening. Het volgt de absolute ratingverandering van iedere blijver en koppelt de nieuwe namen op rang aan de verdrongen spelers. De uitkomst moet voor elke volledige overgang op de echte som van de vijf uitkomen. Een ontbrekende naam of onvolledige aansluiting breekt de controle af.

| Proef | Nieuwe namen en drie indelingen | Som per club en opening |
|---|---|---|
| 121 | [Spelers](routes121/rangwissels.csv.gz) | [Overgangen](routes121/rangtotalen.csv.gz) |
| 257 | [Spelers](routes257/rangwissels.csv.gz) | [Overgangen](routes257/rangtotalen.csv.gz) |

```sh
python3 -B tools/rang328.py meetmap docs/meting-3.0/duur327/routes257
```
