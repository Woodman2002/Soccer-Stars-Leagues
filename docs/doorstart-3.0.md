# Na de doorstart in de wachtkamer

## De eerste betalingscyclus

Tubize, Deinze en Knokke beginnen deze gerichte proef in dezelfde Belgische wachtcompetitie. De proef gaat uit van de gewone opening 23901, zet het seizoensnummer op negen en lokt bij de drie clubs een echte uitspraak uit met een ongedekt tekort. De oude boedels staan nog open. Het volgende seizoen begint met zeven lokale semiprofs en € 5.000 krediet per club. De reguliere inschrijving levert ieder acht wachtduels en één bekerwedstrijd op.

Onderstaande cijfers komen uit de nieuwe rekenproef [zonder scouting](meting-3.0/doorstart-27.csv) en [met één betaalde opdracht](meting-3.0/doorstart-scout-27.csv). Deze herhaling gebruikt de latere motor van 3.0. De [eerdere meting](onderzoek-3.0.md) blijft als tussenstand beschikbaar. Ten opzichte van die meting liggen de eindsaldi in beide varianten bij Tubize € 20, bij Deinze € 24 en bij Knokke € 29 lager.

| Club | Jaarloon spelers | Opdracht en rapport | Kosten | Na week 52 met scouting | Eindkas zonder scouting | Eindkas met scouting |
|---|---:|---|---:|---:|---:|---:|
| Tubize | € 35.672 | dag 20 → 27 | € 442 | € 9.138 | −€ 3.364 | −€ 3.806 |
| Deinze | € 34.372 | dag 2 → 8 | € 419 | € 13.076 | € 994 | € 575 |
| Knokke | € 33.904 | dag 1 → 8 | € 442 | € 15.540 | € 6.143 | € 5.701 |

Beide proeven boeken werkelijke betaalweken, het trainersloon, de beschikbare thuisinkomsten en de vaste lasten. De financiële afrekening bevat € 2.000 aflossing en € 275 rente. De resterende hoofdsom is € 3.000 per club. Een prijs of een transferopbrengst is nergens verondersteld. Speluitslagen, trainerswissels en verdere marktkeuzes zijn in deze geïsoleerde proef buiten beschouwing gelaten. De laatste raming sloot in beide varianten bij alle drie de clubs op de euro aan. Een positieve bankstand na de laatste loonronde kon dus nog omslaan bij de eindafrekening.

## De laatste contractronde

Iedere opdracht kostte precies eenmaal geld en leverde een rapport met kennisniveau 52 op. Op een kopie na de laatste loonronde besliste het eigen bestuur op dag 172 over alle 21 contracten. De [beslissingen per speler](meting-3.0/slotronde-27.json) bevatten het oude en nieuwe weekloon, de looptijd, het tekengeld, de geraamde eindsaldi per besluit en de reden als geen contract tot stand kwam. Een tweede kopie zonder registratie van de beslissingen gaf dezelfde spelers, contracten en kas.

Tubize en Deinze verlengden ieder zes contracten. Bij Yari Verstraete en Lander Vandenberghe wilde het bestuur in seizoen 11 meer reserve houden. Knokke verlengde alle zeven. Het tekengeld was in deze concrete ronde nul. De oude boedel blokkeerde onderzoek en onderhandeling nergens. De getoonde afrekening en de contractronde zijn afzonderlijke takken. De proef bewijst geen promotie en loopt niet door tot de volgende inschrijving.

De oudere controles met Feyenoord en Arsenal strandden op de oorspronkelijke bouw ondanks betaling op kennis nul en nul beoordeelde contracten. De herhaling met de huidige motor levert kennis 52 en zeven beoordelingen per club. Een nieuwe, nog geldige blokkade blijft gelden na export en inlezen. Een eerder rapport heft haar niet op.

## Wanneer is een lager loon te duur?

Voor de ontbrekende voorstellen rond Loïs Dumont en Habib Bangoura zijn zoals bij de [eerdere begrotingscontrole](archief/budget-2.43.md) gelijkwaardige financiële kopieën gebruikt. Lucas Mercier en Olivier Kana staan voor de twee contractposities. De looptijd, het oude en nieuwe loon en de tekorten zijn gecontroleerde invoer. De proef toetst of het bestuur het voorstel toestaat. Instemming door de speler volgt daar niet uit.

| Positie | Weekloon | Overige verplichtingen | Jaar 1 zonder → met verlenging | Jaar 2 zonder → met verlenging | Besluit |
|---|---|---|---:|---:|---|
| Tubize | € 78 → € 55 | gewone proef | −€ 5.573 → −€ 4.377 | € 71.081 → € 69.417 | toegestaan met waarschuwing |
| Deinze | € 183 → € 183 | gewone proef | −€ 11.938 → −€ 11.938 | € 34.096 → € 24.580 | toegestaan met waarschuwing |
| Tubize | € 78 → € 55 | acht anderen vier jaar vast | −€ 5.573 → −€ 4.377 | € 1.353 → −€ 311 | geweigerd voor jaar 2 |
| Deinze | € 183 → € 170 | vier anderen vier jaar vast | −€ 11.938 → −€ 11.262 | € 6.996 → −€ 1.168 | geweigerd voor jaar 2 |

De [vergelijking per betaaldag](meting-3.0/verlengingen-27.csv) bevat 780 loonmomenten en vijftien afrekeningen. Voor jaar één zijn per variant ook twee afzonderlijke loonadministraties bijgehouden. Alle 416 saldi na verwerking van het loon sluiten op de euro aan. Dit zijn saldi na aftrek van eventueel nog niet betaald loon. De volgende jaren zijn ramingen op basis van de bekende vaste verplichtingen. Ook de geweigerde contracten zijn uitsluitend op een financiële kopie doorgerekend.

## Herhalen

Bouw met `python3 tools/build.py --release` en voer uit

```sh
node tools/restart-probe.mjs > doorstart-27.csv
node tools/restart-probe.mjs --scouting44 --slotronde27 slotronde-27.json > doorstart-scout-27.csv
node tools/betaaldagen27.mjs > verlengingen-27.csv
node --test --test-concurrency=1 tests/{afwikkeling27,budget43,restart43,herstart42}.test.mjs
```

Alle 29 tests slaagden bij de herhaling. Met en zonder de extra contractregistratie waren de twee oorspronkelijke uitvoerstromen van de scoutproef byte voor byte gelijk.
