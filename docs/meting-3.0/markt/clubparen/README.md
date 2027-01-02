# Welke club doet dienst als vergelijking?

Bij Europese kwalificatie kan de keuze van de andere club een groot verschil maken voor de geschatte groei van de gewone inkomsten. Een club die Europees gaat spelen en in de hoogste klasse blijft, heeft na de zomer een ander inkomstenpakket dan een degradant. Dat verschil optellen bij de Europese premies zou de indruk kunnen wekken dat het hele voordeel uit Europees voetbal komt.

Twee bewaarde reeksen met startgetal 23901 zijn opnieuw doorgerekend. [Reeks 68](68-S4/gevoeligheid.csv) telt vier seizoenen en drie overgangen. [Reeks 121](121-S3/gevoeligheid.csv) telt drie seizoenen en twee overgangen. Het zijn verschillende spelversies. Eenzelfde club kan in meerdere jaren en bij meer dan één gebeurtenis voorkomen. De 353 en 240 waarnemingen zijn dus geen aantallen onafhankelijke clubs.

## Europees voetbal apart houden

We nemen de verandering bij de onderzochte club en trekken daar de verandering bij de andere club van af. De tabel toont de mediaan van deze verschillen in euro. Voor beide kolommen met gewone baten zijn de onderzochte clubs en jaren precies dezelfde.

| Reeks | Europese deelnemers erbij | Ander paar bij loslaten van de divisie-eis | Gewone baten bij gelijke latere divisie | Gewone baten zonder die eis | Europese premies en netto thuissaldo |
|---|---:|---:|---:|---:|---:|
| 68 | 60 | 30 | 71.365,50 | 1.560.216 | 5.301.236 |
| 121 | 46 | 16 | 510.392,50 | 1.175.574,50 | 5.197.361 |

De gewone baten omvatten rechten, inkomsten op de eigen locatie, sponsor, reguliere thuiswedstrijden en de vergoeding voor de eindstand. De laatste kolom bevat de Europese premies plus de netto opbrengst van de Europese thuiswedstrijden. Die kolom blijft bij beide vergelijkingen gelijk doordat de andere clubs in beide jaren geen Europese wedstrijden speelden. Het is geen winstberekening. Ook de gewone inkomsten van de twee clubs ontwikkelden zich vóór kwalificatie soms al verschillend.

* In reeks 68 bleef Manchester United in de hoogste klasse. Naast Newcastle United lag de verandering in gewone baten € 791.195 lager. Naast het gedegradeerde Tottenham lag diezelfde verandering € 4.665.181 hoger.
* In reeks 121 leverde de vergelijking van RB Leipzig met Eintracht Frankfurt een verschil van € 484.480 op. Na vervanging van Frankfurt door het gedegradeerde Borussia Dortmund werd dat € 6.995.852.

Bij verlies van Europees voetbal is de vergelijkingsgroep kleiner. In 68 bleven bij de ruimere vergelijking twee van de 28 waarnemingen ongepaard en in 121 vier van de veertien. Een lege vergelijkingswaarde is geen nul. Bij een eis van eenzelfde latere divisie waren dit er respectievelijk vijf en zes.

## Promotie, degradatie en de licentie

De eerste stap laat uitsluitend het latere faillissement van een vergelijkingsclub buiten de selectiecriteria. Geen van de 593 waarnemingen kreeg daardoor een andere tegenpartij. De tweede stap laat ook de eis aan de latere divisie los. De dichtstbijzijnde tegenpartij bij promotie en degradatie bleef in deze proeven dezelfde. De club die ter vergelijking dient, blijft hier bij de jaarovergang op haar eigen niveau. De rechterkolom gebruikt alle geschikte clubs uit hetzelfde zoekgebied. We trekken dan per onderzochte club de mediaan van hun veranderingen af.

| Reeks | Gebeurtenis | Gevallen | Vergelijking buiten eigen land | Verschil gewone baten bij beste overeenkomst | Verschil bij alle geschikte clubs |
|---|---|---:|---:|---:|---:|
| 68 | Promotie | 132 | 20 | 553.874 | 578.411,50 |
| 121 | Promotie | 90 | 10 | 595.764,50 | 615.411 |
| 68 | Degradatie | 132 | 0 | −769.508 | −677.495,50 |
| 121 | Degradatie | 90 | 0 | −770.870 | −822.775,50 |

De verschillen na degradatie en promotie konden al eerder in dezelfde richting wijzen. Voor de 86 degradaties van 68 met een voorafgaand jaar is de mediaan van het verschil in verandering voordien −€ 109.428,50, erna −€ 762.896,50. Voor de 46 van 121 is dit −€ 141.733,50 en −€ 886.988. Voor de twee uitkomsten binnen elke reeks gebruiken we dezelfde clubparen.

Na de geweigerde hogere licentie van Boavista in S3 van 68 is het faillissement in S4 zichtbaar gebleven. De dichtstbijzijnde beschikbare club met toegestane promotie was Helmond Sport, in een ander land en met € 58.689 openingskas tegenover € 6.175 bij Boavista. Het verschil in groei van de gewone baten was −€ 186.214. Tegen de hele vergelijkingsgroep was het −€ 652.646,50. Eén geval met zo'n afwijkende uitgangspositie is onvoldoende om de financiële schade van de weigering afzonderlijk vast te stellen.

## Controle

[Alle paren van 68](68-S4/paren.csv) en [van 121](121-S3/paren.csv) bevatten ook onbekende waarden, gevallen zonder passend paar en de eerdere naam van de vergelijkingsclub. Voor de keuze tellen openingskas, jaarloon, sterkte van de vijf en selectiegrootte. De afstand per kenmerk is het absolute verschil gedeeld door de som van beide absolute waarden. Twee nullen geven afstand nul. Bij één ontbrekende waarde telt de maximale afstand en bij twee ontbrekende waarden nul. De vier afstanden worden kwadratisch samengenomen. Eerst wordt in hetzelfde land en op hetzelfde niveau gezocht. Bij gebrek aan een geschikte club mag een vergelijking over de grens. Bij promotie of degradatie is de overgang zelf een criterium, bij Europees voetbal de deelname in de twee betrokken jaren. Een later faillissement verwijdert geen eerdere waarneming uit de ruimere vergelijking.

In de tabellen met gevoeligheid staan de kolommen met `eerst` en `zelfde` voor de paren waarvoor beide berekeningen konden plaatsvinden. `paar` en `veld` gebruiken elke beschikbare waarneming in de ruimere vergelijking. `voor` en `na` beperken de vergelijking tot de paren met een volledig voorafgaand jaar. Deelgroepen kunnen elkaar overlappen. Conclusies gelden voor deze waarnemingen, zonder waarborg dat een club dezelfde opbrengst had gehaald onder andere omstandigheden.

Na de oorspronkelijke berekening met `tools/economischegevolgen49.py` maakt `python3 tools/vergelijkclubs49.py BRONNEN VERGELIJKING UIT` de tabellen. De controlesommen in elke map horen bij de invoer na de aangegeven jaargang. Controleer de geleverde tabellen met `python3 tests/vergelijkclubs49.py`.
