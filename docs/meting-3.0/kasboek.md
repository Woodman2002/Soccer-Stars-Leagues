# Wat is betaald en wat kan de club nog doen?

Alle bedragen zijn euro’s. De [openingsvergelijking](clubgeld.md) gebruikt de eerste dag van een carrière. De proef hieronder volgt andere beslissingen na die dag in de meetwereld met startwaarde 23901. Een gerichte foutproef met een aangepaste club is als zodanig benoemd.

## 420–425, 427, 433, 434 · 25-01, 02, 10, 17 · S-084, 089, 091 · H-E02

Bij de controle ontbraken bij enkele geldstromen de tegenposten in het getoonde overzicht of het gedownloade verslag, terwijl de simulatie ze wel verwerkte. Boekhouding, verslagen en export gebruiken nu dezelfde lijst voor die periode. Een oud, ontbrekend gegeven blijft herkenbaar. Een gebruiker van een andere club kan de gepubliceerde kas, historische uitkomsten en toezichtmaatregel bekijken. Lopende betaaldata, reserves en de interne raming blijven bij de club.

### Proef 52, seizoen 1

* PSV opende met 6.965.714. De positieve posten tellen op tot 11.841.058, de negatieve tot 13.550.034. Voor de afrekening was nog 6.144.548 aanwezig. De resterende boekingen van −887.810 brachten de bank op 5.256.738. De volgende opening is precies hetzelfde. De afrekening zit al in de posten. Het slotvermogen bedroeg 31.653.738.
* De [bronposten](clubkas52/bronposten49.csv) zijn de werkelijke kasmutaties per rubriek na verrekening. De totalen zijn dus geen omzetcijfers. Een lening, aflossing en rentelast zijn afzonderlijk na te rekenen in de [journaalregels](clubkas52/postenregels44.csv). Sassuolo nam 74.000 op, loste 19.000 af en hield 55.000 schuld. De 3.999 leningrente en 29 roodstandsrente zijn kosten. Aflossing vermindert tegelijkertijd de schuld. Een depot blijft bezit van de koper tot de overdracht.
* [Per club](clubkas52/clubkas49.csv) staan beschikbare kas na direct te betalen bedragen en krediet naast elkaar. Een toestemming van de eigenaar, een lening die nog aangevraagd moet worden of een nog niet verkochte speler verhoogt het banksaldo niet. `schuld_open` en `schuld_slot` betreffen de banklening. `verplichtingen` is de bredere schuldkant bij sluiting, inclusief roodstand, overlopende posten en loonachterstand.

| Club in volgorde van openingskas | Kas open | Kredietruimte | Direct beschikbaar | Thuis | Kas / beschikbaar per thuisduel | Slotkas | Verplichtingen slot |
|---|---:|---:|---:|---:|---:|---:|---:|
| Brest, 1 | −1.351.283 | 0 | 0 | 8 | −168.910 / 0 | 0 | 980.102 |
| Sint-Truiden, 136 | 511.108 | 474.000 | 511.108 | 8 | 63.888 / 63.888 | 982.216 | 508.000 |
| Valladolid, 137 | 533.198 | 226.000 | 533.198 | 9 | 59.244 / 59.244 | 185.158 | 0 |
| Paris Saint-Germain, 272 | 42.877.035 | 5.265.000 | 42.877.035 | 7 | 6.125.291 / 6.125.291 | 45.545.367 | 0 |

Bij deze vier was de openingslening per jaar en per gespeeld officieel thuisduel nul. De bedragen per wedstrijd zijn alleen verhoudingsgetallen. Bij nul gespeelde thuisduels meldt de controle ‘geen thuisduels’. In Brest bestond de slotschuld uit 932.102 spelersloon en 48.000 trainersloon. De kas nul liet daar geen vrije aankoop toe.

### Gerichte controles

* In `tests/kasboek49.test.mjs` sluit een afzonderlijke rekening op de euro aan. 10.001 + 27.760 − 26.243 geeft 11.518 in zowel scherm als export. Daarin zitten onder meer horeca, herstel, tekengeld, termijnen, depot en loon. Een beschadigde oude export met ontbrekend openingssaldo krijgt ‘Onbekend’.
* In `tests/kasboek49.py` zijn in Chromium de HTML-verslagen van twee afgelopen seizoenen en het lopende seizoen elk tweemaal gedownload. Per paar is de inhoud byte voor byte gelijk. Bij controle 75 waren de horecaopbrengsten 73.976 in S1 en 78.438 in S2. De export bevat geen carrièreback-up. In de aparte back-up na afloop waren kas, geschiedenis en jaarrekening ongewijzigd. De openbare clubpagina blijft openbaar bij doorklikken naar toezicht.

### Het kasboek na een contractverlenging of vertrek bij PSV

De proef in `tests/kasboek49.mjs` gebruikt één echt gesimuleerde thuiswedstrijd per jaar en een vooraf opgegeven eindstand. Dit is een controle van de jaarafrekening, zonder een volledig seizoen na te spelen. Bij de start van het tweede jaar loopt het contract bij PSV tot en met dat seizoen. Het bestuur heeft een optie voor nog een jaar.

* In de oorspronkelijke proef van controle 75 eindigde het tweede thuisduel in 3–3. De directie lichtte de optie bij een vertrouwen van 61.
* In controle 216 verliest PSV het tweede thuisduel met 2–3. Het vertrouwen van 29 ligt onder de grens van 30 voor het lichten van de optie door dit bestuur. De loopbaan vermeldt **Einde contract**. Er is geen ontslag. De clubcode blijft in de carrière staan, maar geeft geen recht meer op het kasboek.
* In een kopie begint de trainer op de openingsdag van seizoen twee een gesprek over verlenging. Beide partijen tekenen voor seizoen drie en vier tegen een jaarsalaris van € 227.000, zonder nieuwe tekenpremie. Wedstrijduitslag, vertrouwen en beide afgesloten jaarrekeningen blijven gelijk. Bij de opening van seizoen drie is de trainer nog in dienst.

| Boekjaar in de herhaling | Beginsaldo | Eindsaldo | Horeca |
|---|---:|---:|---:|
| 1 | € 6.650.838 | € 6.187.555 | € 73.976 |
| 2 | € 6.187.555 | € 6.859.241 | € 78.441 |

Bij de eerste proef kwamen er 26.759 bezoekers naar het tweede thuisduel. In de herhaling waren dat er 26.760. Ook de reputatie van PSV was iets anders. De wedstrijd bracht € 3 meer op aan horeca. De controle volgt de horecaopbrengst van de wedstrijd via de kasboekregel tot het gesloten boekjaar. Daarna vergelijkt `python3 -B tests/kasboek49.py` de bijbehorende rij op het scherm en in elk gedownload HTML-bestand met het bedrag in de jaarrekening. Het huidige verslag bevat ook de laatst afgesloten rekening. Bij de oud-trainer controleert dezelfde proef dat het menu geen toegang tot Geld of de export geeft.

De twee loopbanen zonder extra onderhandeling zijn opnieuw doorgerekend met [de eerdere motor](kasboek/75.json) en [de latere motor](kasboek/216.json). De bewaarde gegevens bevatten per spelversie het controlegetal van de programmabundel, de uitslag, het bezoekersaantal, het bestuursbesluit en de afzonderlijke vierwekenproef. In deze bestanden staan bedragen in duizenden euro’s. De rang die het bestuur gebruikt komt uit de gespeelde wedstrijden. De vooraf opgegeven eindstand dient voor de jaarovergang.

Voor de vergelijking wijst `site` naar de eigen gearchiveerde map `dist/site`, met het bronbestand `src/bundles.json` in dezelfde projectmap. De laatste twee opdrachten controleren de actuele versie.

```bash
SSL_SITE="$site" node tools/kasboekstand49.mjs
python3 -B tests/kasboek49.py
node --test tests/kasboek49.test.mjs
```

## 426 · 25-03, 04, 17, 18 · V-7.01

De maandweergave vergelijkt opeenvolgende meetpunten van 28 speldagen. Oude standen krijgen geen verzonnen tussenstand. In de eerste vierwekenproef van `kasboek49.test.mjs` steeg de kas bij PSV van 6.965.714 naar 7.492.001. De kasmutatie +526.287 gaat samen met een resultaat van −34.214. Bij herhaling in controle 216 steeg de kas van 6.650.838 naar 7.176.917. De kasmutatie was +526.079 en het resultaat −34.422. Het verschil van 208 in beide mutaties valt precies samen met de verandering in betaald spelersloon van 690.992 naar 691.200. De andere kasboekregels over deze vier weken waren gelijk. In beide metingen vergelijkt de proef het vermogen apart en trekt ze de kapitaalinleg van 10.001 uit het resultaat. Een afboeking van de gebouwde bezitting bij verkoop is afzonderlijk getoetst in `kasmoment49.test.mjs`. De verkoop bracht 681.000 op en de gebouwde bezittingen namen 4.729.000 af. Het spel heeft hiervoor een boekwaarde en een verkoopprijs, geen apart lineair afschrijvingsschema.

`tests/boeking49.py` maakt de financiële modules van de uitgepakte ZIP in een tijdelijke proefpagina beschikbaar. Twee tabbladen openen dezelfde stand. Bij herhaalde bevestiging wordt één huur van 355.000 verwerkt bij beide clubs. Een update uit de achterhaalde tab wordt geweigerd. De proef breekt ook een echte IndexedDB-transactie af. Na herstel, opnieuw afhandelen en import is er één loonboeking. Op dag 3 klopt 6.610.714 + 76.501 − 86.374 − 4.654 = 6.596.187. De afzonderlijke proef `finance_plan.py` doorloopt het gebruikersscherm, opslaan en herladen zonder netwerk.

Hele euro’s bij de offerte, vaste spatie na het euroteken, Nederlandse groepering, + en − voor mutaties, nul zonder minteken en zo nodig centen bij een oud bedrag zijn getest in `euros42.test.mjs` en `kasboek49.test.mjs`. `kasmoment49.test.mjs` behandelt ook de cumulatieve afronding per loonweek. Bij negen spelers leverden de proeven met 1 en 0,50 per week na 52 wisselende loonfacturen respectievelijk 468 en 234 op. De zeven weergaveproeven met grotere tekst in `kasboek49.py` en `kasmoment49.py` controleren onder meer de regels voor geld en de uitklapbare betaaldagen. De offerte is in `finance_plan.py` gecontroleerd op 320 × 568, 412 × 915 en 915 × 412.

## 428–432 · 25-05, 06, 07, 14 · S-082, 085 · H-023, 042, 049, 051, 098, F15, E04, A11

**Raming en realisatie.** In de eerste divisies lag het gemiddelde van de vergelijkbare inkomsten op 12.273.995 bij een jaarprognose van 11.535.293. Het verschil van +738.702 per club bestaat afgerond uit basis −54, thuispubliek +228.571, sponsor +13.551, positie −25.554 en premies +522.188. De voorspelling is geen kasgarantie. De oude afwijking van 1.787.990 is hiermee niet gereproduceerd. In de complete meting kwamen alle 16 wachtkamerwedstrijden voor. Bij FC Dordrecht veranderde de raming tussen de eerste stand en vastlegging. Het verschil van −3.469 staat afzonderlijk in de kolom `vroeg`. De zes verklarende kolommen tellen per club op tot het gerapporteerde verschil.

PSV raamde voor dezelfde posten 7.275.531 en ontving 7.092.491. Hier geeft +10.447 publiek, −20.138 sponsor, −293.349 voor de eindstand en +120.000 premies precies −183.040. De spelerslast was 4.198.660 tegenover 4.491.448 begroot, met negen spelers op dag 0 en acht vlak vóór afsluiting. De jaaropbrengst in de bedrijfsbegroting, de onderhandelingsruimte en de mogelijke vervolgscenario’s zijn afzonderlijke grootheden. De voorzichtige, normale en gunstige vervolgvariant bedroegen bij PSV 3.928.280, 7.250.691 en 7.412.383.

| Club | Raming | Realisatie | Loon geraamd / werkelijk | Scouting | Voor afrekening | Afrekening | Slot |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tubize | 201.547 | 185.931 | 93.860 / 150.740 | 1.525 | 85.704 | −40.403 | 45.301 |
| Knokke | 204.799 | 208.823 | 108.940 / 171.534 | 915 | 93.223 | −2.383 | 90.840 |
| Deinze | 165.235 | 171.198 | 71.708 / 80.205 | 320 | 37.024 | −35.347 | 1.677 |

De scoutingkosten zaten in alle drie de gevallen al in de stand voor afsluiting. Een gunstig inkomstenverschil bij Deinze neemt de laatste betalingsdruk dus niet weg. Zonder inschrijving toetst `archive.test.mjs` de echte jaarafsluiting met loon en een bewaard financieel verslag zonder sportieve eindstand. `finance-pending42.test.mjs` en `herstel44.test.mjs` toetsen het verschil tussen een open inschrijving, missen van de deadline en terugbetalen van voorwaardelijke rechten. Een vaste deelnemer en debutant krijgen in `eurobegroting44.test.mjs` bij gemiste plaatsing geen veronderstelde herhaling als zekerheid.

**Wanneer knelt het?** De genoemde combinatie van 2.391.383 kas, 113.912 weekloon en 199.167 tekort kwam bij drie nieuwe PSV-starts in zowel 2.48 als de hier getoetste 3.0 niet voor. Zonder bijbehorende carrière en afspraken is de exacte situatie niet vast te stellen. Nieuwe starts met 123, 23901 en 23903 leverden in beide versies respectievelijk 2.302.289, 6.965.714 en 846.069 openingskas. Bij 23903 was de eerste negatieve verwachting dag 46 met −18.796 en het geraamde jaareinde −2.808.043. De betaling van dag 3 paste toen nog.

Bij een afzonderlijk ingestelde PSV-proef met 500 openingskas, lage lonen en een licentiefactuur van 2.000 is de geraamde slotkas +3.231.088. De eerste minstand is al dag 1 met −1.500. Op dag 3 komt de club weer op +69.447. De proef vergelijkt beide bedragen met de daaropvolgende echte boekingen. Doorrekenen in 52 gelijke delen zou het acute probleem verhullen. Het scherm Prognose toont deze datum en verwijst naar Toezicht. In een aparte stand met transferverbod leidt Selectie via Planning naar de uitspraak, herbeoordeling op dag 21 en contractkeuzes. In `kasmoment49.py` openden eigenaar en trainer jaarplan, financiering, sponsor en kaarten. De betaalagenda gebruikt bestaande afspraken en wordt bij raadpleging berekend.

## 430–432 · 25-08, 09, 15, 16 · S-053, 090 · H-027, 063, 074, 095, F07 · V-7.04, 06 · X-12

* **Eén offerte.** In de mobiele proef `finance_plan.py` houdt PSV na de huur van Joey Visser voor 355.000 zonder eigen loonaandeel 6.610.714 vrij. Het alternatieve voorstel van 123.000, waarvan 61.000 later, met 7.000 tekengeld zou 6.835.714 vrijlaten na betaling en reservering. Het loon van 1.337 per week is 69.524 per heel jaar. Alleen de gekozen huur werd getekend. `finance-plan.test.mjs` en `reserve-termijnen42.test.mjs` toetsen looptijd, betaalweek, termijnen, optie en tekenen na uitstel. De betaalagenda toont betalingen per seizoen. Bij een eerdere afwijzing met gewijzigd mandaat volgt in `markt-hercontrole44.test.mjs` geen uitvoering op oud akkoord.
* **Afspraken.** In `kasboek49.py` is 127.000 vast verschuldigd, 11.000 afhankelijk van promotie en vandaag 0 opeisbaar. Bij voortijdige terugkeer is de restitutie van 4.000 apart gekoppeld aan de huursom. De vergoeding van 2.000 wisselt van richting afhankelijk van wie de huur beëindigt. Een andere transactie in `kasboek49.test.mjs` laat de 90.000 van de koper exact bij de verkopende club en eerdere rechthebbende terugkomen als 75.000 en 15.000.
* **Samenloop.** In `samenloop49.test.mjs` kost de huur 113.000 met 3.592.000 verplichte koop onder volledige zekerheid. De andere speler kost 2.586.000 plus 7.000 tekengeld. Zowel eerst huren als eerst kopen lukt met 6.298.000, met 6.297.999 slaagt alleen de eerste overeenkomst. Zowel bij open bod als na iedere handtekening is opnieuw geladen. Weigering laat alle drie de kassen intact. Bij de overname wordt het depot niet opnieuw geïnd. `finance-freedom.test.mjs` toetst daarnaast vier vormen van zekerheid inclusief ongedekte gevallen. `open-places42.test.mjs` rekent vervangers apart. De prijs van de vertrokken ster wordt geen verplichte reserve.
* **Beslissingsrecht.** In `kasmoment49.test.mjs` krijgt een AI-bestuur met hetzelfde mandaat dezelfde tijdreeks en weigering als een werknemer. Bij 45.000 weekloon resteert in het vierde jaar 2.104.323 maar de gewenste reserve wordt gemist. De actieve eigenaar kan na de waarschuwing tekenen. Bij delegatie geldt het bestuursbesluit. Bij 33.000 en 4.600.323 over stemmen alle vier toe. Een onbetaalbare eerste factuur wordt steeds geweigerd. `budget43.test.mjs` vergelijkt Tubize en Deinze bij roodstand, besparing, tekengeld en een nieuwe ongedekte termijn. `marktbetalingen44.test.mjs` toetst de eerstvolgende loonronde bij meerdere voorstellen en `reserve-termijnen42.test.mjs` de ruimte voor Liverpool bij volledige dekking. Een toegezegde netto-opbrengst met leverdatum dag 164 staat in `herstel44.test.mjs` pas op die dag in de bank.

## 25-11 t/m 13 · KV-12

Aanvulling op [dezelfde 34 clubstarts en koopkracht](clubgeld.md). De onderstaande cijfers zijn de jaarprognose bij aanvang van seizoen 1. KV verdeelt tv en sponsor over 14 afgeronde rondes. Trek die en de geraamde afgeronde recettes in de eigen financiële prognose af om de verwachte wedstrijdpremies te isoleren. Deze regel omvat geen eindafrekening. Bij SSL lopen premie voor eindklassering en verwachte bekeropbrengst apart. De geraamde thuisinkomsten zijn daar netto competitiebaten, inclusief directe kosten. Geen van beide spellen boekt op grond van deze vergelijking een fictieve winstpremie.

| Club | KV thuis / premie | SSL thuis / eindstand / overige verwachte premies |
|---|---:|---:|
| PSV | 2.380.000 / 1.164.800 | 2.294.984 / 436.349 / 0 |
| ADO | 420.000 / 107.800 | 300.035 / 70.309 / 0 |
| TOP Oss | 308.000 / 60.900 | 85.998 / 27.016 / 19.370 |
| MVV | 0 / 0 | 7.986 / 0 / 14.001 |

Het verschil bij MVV komt mede doordat KV geen ingeroosterde thuiswedstrijd heeft waar SSL een thuiswedstrijd in de wachtkamer verwacht. De KV-begrotingsruimte in dezelfde meting was 6.123.000 bij PSV, 567.000 bij ADO, 331.000 bij TOP Oss en 122.000 bij MVV. Ze wijkt af van de bank en is geen toegekende kredietlijn. In de getoetste versie van KV was geen rechtstreeks vergelijkbaar leenaanbod te meten.

In een afzonderlijke tijdelijke KV-proef met een opgelegde beginsituatie voerde ik de bestaande schuldbeoordeling uit. Bij vijf clubs met 3% van de jaaromzet in het rood ging geen club failliet. Bij vijf clubs die na drie slechte jaren weer positief stonden, viel de schuldteller terug. Van 24 clubs met schuld ter grootte van driemaal de omzet na zes slechte jaren volgde bij 18 faillissement. Dit is een grensproef met verschillende clubs en geen schatting van een carrièrekans. In SSL zijn rente en daadwerkelijk gebruikte kredietruimte bij Sassuolo hierboven te volgen. `herstel44.test.mjs`, `krediet44.test.mjs` en `restart43.test.mjs` behandelen tijdelijke roodstand, herstel na betaling, echte beperkingen en twee afzonderlijke boedels. De uitkomsten zijn nergens op percentages uit het andere spel afgestemd.

## H-T07 · afbakening en herhaling

In [de getoetste jaarstand](clubkas52/totalen49.csv) sluiten 272 van 272 clubrekeningen aan. De 2.252 uitslagen bevatten 1.808 van 1.808 vereiste competitieparen en geen reglementaire uitslagen. Alle 648 [overgangen en de gekoppelde afrekeningen](clubkas52/overgangen49.csv) zijn uit de spelersdossiers herleid. De tabel bevat ook de zes huurafrekeningen en de overgangen zonder betaalstroom tussen eigen clubs en het buitenland. Van de 97 externe journaalregels kwam 25.779.000 binnen en ging 4.071.000 uit. De som van verkopen min aankopen over alle clubs is ook 21.708.000. De [jaarcontrole](clubkas52/postenjaren44.csv) koppelt alle 100 termijnregels in het journaal en laat 87 [toekomstige facturen](clubkas52/postenfacturen44.csv) openstaan. Bij [de clubcontrole](clubkas52/postenboeken44.csv) zijn nul verschillen gevonden. Zonder boedel in dit seizoen doet deze meting geen uitspraak over afwikkeling in een later jaar. De langdurige controle hoort bij 40-18.

Voor een lokale, vertrouwde proef met de juiste versie van de wereldmotor staat de map met meetbestanden in `BRON` en een lege doelmap in `UIT`. De scripts controleren de versie van de wereldmotor. Vergelijk ook de lijst met afwijkingen, niet alleen de totalen.

```sh
node tools/clubkas49.mjs "$BRON" "$UIT"
python3 tools/clubkas49.py "$BRON" "$UIT"
node tools/dossier43.mjs "$BRON" "$UIT"
python3 tools/posten44.py "$BRON" "$UIT"
```

De scripts lezen de proef. In de spelcarrière wordt hiervoor geen extra financieel dagboek opgeslagen.
