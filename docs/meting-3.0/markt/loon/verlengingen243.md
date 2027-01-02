# H-M13 · Minder loon per week bij een langer contract

De twee percentages uit de vraag zijn teruggevonden. In de herhaling van 2.43 in de acht landen daalde het vaste weekloon in **849 van 1.332** verlengingen in seizoen 1 (63,7%) en in **146 van 982** in seizoen 2 (14,9%). Het gaat om handtekeningen. Een speler die voor de tweede keer bij dezelfde club verlengt, telt een tweede keer.

| Uitkomst bij een lager vast weekloon | Seizoen 1 | Seizoen 2 |
|---|---:|---:|
| Extra contractjaren | 849 | 146 |
| Tekengeld over de nieuwe looptijd maakt de verlaging goed | 93 | 32 |
| Weekbedrag inclusief gespreid tekengeld blijft lager | 756 | 114 |
| Minstens één voorwaardelijke premie | 581 | 121 |
| Nog te ontvangen basisloon plus tekengeld over het hele nieuwe contract lager dan het resterende oude basisloon | 0 | 0 |

De club betaalt het tekengeld bij het tekenen. De spreiding in de tabel dient alleen om de voorstellen te vergelijken. Voor het oude bedrag is de al verstreken tijd in het seizoen afgetrokken. Hetzelfde is gebeurd met het nieuwe bedrag. De berekening volgt het werkelijke deel van de loonweek. Een verlenging geeft meer tijd onder contract. Een lager weekloon kan nog steeds nadelig zijn voor een speler die elders betere voorwaarden zou krijgen. De vergelijking veronderstelt ongewijzigde basislonen en nakoming van beide contracten. Promotie, degradatie, een voortijdig einde en feitelijk verdiende variabele premies kunnen de uiteindelijke betaling veranderen.

## Waar komt de verschuiving vandaan?

**Ook zonder dubbele verlengingen blijft het verschil groot.** Bij alleen de eerste verlenging per speler en club per seizoen daalt het loon in 715 van de 1.179 en daarna in 119 van de 943 gevallen. De tweede verlengingen verklaren dus maar een deel van de percentages.

| Leeftijd bij ondertekening | Seizoen 1 | Seizoen 2 |
|---|---:|---:|
| Jonger dan 24 | 104 van 299 | 6 van 192 |
| 24 tot en met 29 | 310 van 500 | 27 van 332 |
| Vanaf 30 | 435 van 533 | 113 van 458 |

In het tweede seizoen zijn er verhoudingsgewijs meer dertigplussers onder de verlengers. Met de percentages van het eerste seizoen per leeftijdsgroep en de aantallen van het tweede zou de uitkomst **65,8%** zijn. De veranderde leeftijdsverdeling kan de daling dus op zichzelf niet verklaren.

**Het uitgangsloon en de loopbaan veranderen.** De startformule in 2.43 gebruikt onder meer de rol, leeftijd, ervaring met het contract en persoonlijke voorkeuren. Bij een verlenging spelen ook de markt, eerder loon, speelminuten, prestaties, de duur van de nieuwe zekerheid, vertrouwen en concurrerende biedingen mee. De voorgeschiedenis van een onderhandeling wordt zo onderdeel van de volgende. In seizoen 2 was bij de laatste waargenomen ondertekening in het eerste seizoen bij dezelfde club het loon bij 43 van 505 verlengingen lager. In de overige groep was dit bij 103 van 477 het geval. Een speler die al voor het eerst in seizoen 2 heeft bijgetekend valt bij de volgende verlenging in de overige groep.

In seizoen 2 kregen 7 van de 286 verlengers met gestegen sterkte een lager weekloon, tegenover 73 van de 493 met gelijk gebleven sterkte en 52 van de 119 met gedaalde sterkte. Voor de overige 84 handtekeningen ontbreekt ten minste één vergelijkbaar beginmoment. De vergelijking gebruikt de twee seizoensopeningen. Dat is een verband tussen ontwikkeling en loon in deze reeks, geen bewijs dat een bepaalde ratingverandering een loonsverhoging afdwingt.

## Wat kon de speler elders krijgen?

Bij negen verlagingen in het eerste seizoen en vier in het tweede was eerder dat seizoen, vóór de eerste verlenging bij die club, een voorcontract ingediend dat de eerste toets doorstond. In zes en drie gevallen bood minstens één andere werkgever meer per week. Twee voorbeelden uit de bewaarde beslissingen staan hieronder.

* Mario Peña tekende op dag 87 van seizoen 1 voor € 24.087 per week en € 82.000 tekengeld. Zijn oude loon was € 27.348. Op dag 86 waren voorstellen voor € 28.219 met € 265.000 tekengeld en € 25.592 met € 176.000 tekengeld ingediend.
* George Johnson ging op dag 91 van seizoen 2 van € 7.708 naar € 7.255 per week met € 27.000 tekengeld. Op dezelfde dag lag er eerder een voorstel van € 7.887 met € 87.000 tekengeld.

De oude waarnemer bewaarde het bedrag bij indiening. Hij bewaarde niet voor elke latere ondertekening of het alternatief op dat moment nog geldig was. Een voorcontract zou bovendien pas in de zomer ingaan. Voor de feitelijke keuze tussen geldige voorstellen gebruiken we daarom ook de huidige motorproeven. In `wachten-voorcontract42.test.mjs` kan het aanbod van de eigen club in hetzelfde gesprek winnen of verliezen door alleen het andere loon te wijzigen. Dat is getest voor de trainer en een afzonderlijke eigenaar. In `compare-renew42.test.mjs` mag een slechter voorcontract een acceptabele verlenging niet uitsluiten. Dezelfde toets geldt voor een externe werkgever.

## Andere loopbanen en grenzen

In [proef 121](controle121/loonverschil.csv) waren 756 van 1.196 verlengingen in het eerste jaar en 238 van 922 in het tweede goedkoper per week. Het beeld verandert dus per spelversie en beginsituatie. De [eerdere afzonderlijke loonvergelijkingen](README.md) tonen voor welke voorstellen geld tekortkwam, wat een extra jaar zekerheid deed en wanneer de rol of prestatiepremie meetelde. De gegevens rechtvaardigen geen vast kortingspercentage of verplichte loonstijging.

De [1.148 afspraken voor 26-18](overgang241.md) komen uit andere seizoenen en een andere versie. In deze herhaling bedragen alle geannualiseerde weeklonen bij de 1.332 ondertekeningen € 470.804.204 vóór en € 459.291.248 erna. Ook het aantal eerste verlengingen per speler en club wijkt af. De cijfers uit andere metingen worden nergens als vervanging voor die 1.148 dossiers gebruikt.

## Herhalen

Gebruik de 26 aaneengesloten blokken van `tools/herhaal243.mjs` voor de versie uit `cf67acc` en het bijbehorende hervatpunt op de eerste ochtend van seizoen 3. Startgetal 23901, PSV, twee minuten per helft (`perHalf=20`, via `durationFor` in `src/core/clock.js`). De SHA-256 van het hervatpunt gevolgd door alle blokken in speelvolgorde is `fae1f670995c739f02a7f0f9001ce9bd2119dc865630cc64f51576e1765b101a`.

```sh
node tools/loonsporen243.mjs "$herhaling" "$uit"
cmp "$uit/loon243.csv" docs/meting-3.0/markt/loon/loon243.csv
HIST="$herhaling" python3 -B tools/looncontrole243.py
```

[De uitsplitsing](loon243.csv) koppelt seizoen, dag, club, speler en ondertekend weekloon aan de persoonlijke gebeurtenis Verlenging. Ook afgesloten loopbanen, jeugd, vrije spelers en buitenlandse werkgevers zijn op de eerdere handtekeningen nagegaan. Alle 2.314 verlengingen bij clubs in de acht landen zijn gevonden. In acht en tien andere gevallen kwam de eerdere werkgever overeen, terwijl een vermelding als verlenging ontbrak. Die gevallen tellen niet mee. De cijfers in de verschillende uitsplitsingen overlappen.

## Onafhankelijke telling

De tweede telling gebruikt de oorspronkelijke kalender van 2.43 en exacte breuken voor een gedeeltelijke loonweek. Ze omvat 5.536 personen, onder wie 919 gestopte spelers. De 8 en 10 uitgesloten handtekeningen zijn als Contract geboekt. Beide tellingen vinden dezelfde verlagingen. Bij spreiding van het tekengeld over hele contractjaren zouden 772 en 121 verlagingen overblijven. Met alleen de nog betaalde weken zijn dat er 756 en 114. Het verschil van 16 en 7 betreft de vergelijking achteraf. Hieruit volgt niet hoeveel spelers bij een andere waardering anders zouden hebben gekozen.

## Wat er bij een echt aanbod in 3.0 misging

Een verlenging gaat meteen in. Als er dit seizoen al 26 loonweken verstreken zijn, betaalt de club bij een overeenkomst voor drie seizoenen nog 130 weken. Het kostenoverzicht hield daar al rekening mee. Bij de loonvraag, het vergelijken van voorstellen en de waardering van het tekengeld rekende de speler met 156 weken. Bij een overstap op dag 164 ontbraken juist de resterende weken vóór het eerste volledige seizoen. Daardoor kon de verdeling tussen loon en tekengeld de rangorde van twee geaccepteerde pakketten veranderen.

Het eerste deel van de looptijd volgt nu de betaalde weken, inclusief een deel van een week. Dit geldt ook voor de prijs van een clausule, de beoordeling van een tegenvoorstel door een club en de vergelijking met een eerder geweigerd jeugdcontract. Wie voor de zomer tekent, houdt alle volledige contractjaren. Een huursom is geen tekengeld. Bij de reeds afgesproken koopoptie wordt niet nog eens tekengeld betaald. De club boekt een tekenbedrag direct en één keer. Een voorwaardelijke premie blijft afhankelijk van wat er gebeurt.

In een proef met Nicolas Diomandé eindigde het seizoen op dag 172. PSV wilde verlengen en Manchester City had een geldig voorcontract aangeboden. Beide varianten van ieder bod van PSV waren betaalbaar en voldeden aan zijn loonondergrens. De tweede variant gaf per week € 2.000 minder, met direct € 208.000 voor 104 nog te betalen weken. De speler kon het bod van PSV vervolgens aanvaarden of afwijzen.

| Vast bedrag bij PSV | Alleen loon | Loon en tekengeld | Eerder zonder / met tekengeld | Nu zonder / met tekengeld |
|---|---:|---:|---|---|
| € 1.924.000 | € 18.500 | € 16.500 + € 208.000 | nee / nee | nee / nee |
| € 1.944.800 | € 18.700 | € 16.700 + € 208.000 | ja / nee | nee / nee |
| € 1.976.000 | € 19.000 | € 17.000 + € 208.000 | ja / nee | ja / ja |

De bedragen in de twee loonkolommen zijn per week, het bedrag na het plusteken is eenmalig. De loonvraag zelf wordt ook opnieuw berekend. Dat verklaart waarom de middelste rij twee afwijzingen geeft. Voorkeuren, de minimale beloning per week, zekerheid en risico blijven meespelen. Gelijke totale bedragen zijn geen algemene garantie op gelijke uitkomsten als een bod bijvoorbeeld onder de loonondergrens zit.

## Hercontrole op de spelmotor en het scherm

* `tests/contractkosten.test.mjs` vergelijkt 72 combinaties van startdatum, kalender en contractsoort met wat de club op de kostenstaat ziet. Vóór de aanpassing week de eerste verlenging op dag 14 al af.
* `tests/verlengweken49.test.mjs` toetst de lage en hoge bedragen, twee verlengingen van Bradley Dupont, zes verkopen, de koopoptie en het loon na de ondertekening. Dezelfde opdracht een tweede keer uitvoeren kost de club geen tweede betaling. Drie van elf tests slaagden op motor `e5d3c7c781f3`, alle elf op `25ef5df5b8c3`.
* `tests/uitstelweken49.test.mjs` controleert de dag van ondertekening tegenover de dag van indiening, ook voor de AI, een oudere afspraak en een herstelde back-up. De vier datumgroepen op dagen 24, 26, 163 en 164 gingen van nul naar vier geslaagde toetsen.
* Telkens hetzelfde contract is beoordeeld. De oude loopbanen zijn niet opnieuw uitgespeeld met de nieuwe weging. De meting over 2.43 blijft een historisch resultaat.
