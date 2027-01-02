# Wat betekende nul bij Antwerp?

**H-M02 en de zoekvraag uit 12-04.** Een club kan geen enkel persoonlijk voorstel laten doorrekenen en toch spelers aantrekken. In proef 121 gebeurde dat in 70 van de 441 clubjaren zonder zo'n berekening tot en met dag 17. Welke van de veertien oude nullen zo ontstonden, is met het bewaarde materiaal niet per club vast te stellen.

## Wat uit 2.43 valt te reconstrueren

Het [oude overzicht](../../../archief/44/hercontrole-markt.md) noemt veertien nullen onder zeventien clubjaren. De [beschrijving van §5a](../../../archief/markt44.md) vermeldt voor Antwerp in seizoen 7 tot en met dag 17 **25 positieve beoordelingen**. Antwerp speelde dat seizoen geen duel en ging het jaar daarop met twee fitte spelers alsnog failliet. De [financiële reconstructie](../../../archief/financiele-voorgeschiedenis-2.44.md) telt ook zeventien gevallen met minder dan vijf fitte spelers, waarvan twaalf met een verbod op de eerste ochtend. Alleen als het om precies dezelfde zeventien gevallen gaat, moeten negen tot twaalf van de veertien nullen een openingsverbod hebben gehad. Dat volgt uit de vijf plekken zonder zo'n verbod. De gelijke groepsgrootte bewijst de koppeling niet. Bovendien kan een verbod vóór dag 17 veranderen.

**De gebruiker staat apart.** PSV had in seizoen 3 als gebruikersclub twee spelers en € 18.585.830 bij opening. De speler achter het bureau gaf geen opdracht. De latere terugkeer van PSV onder een clubbestuur levert geen automatische zoekactie in die eerdere periode op. De stukken labelen de veertien afzonderlijke rijen niet met rol, clubnummer of maatstaf.

De bewaarde code van 2.43 in `cf67acc` maakt de volgende verschillen controleerbaar.

* In `tools/decision-audit.mjs` registreert `negotiation` de uitkomst van `aiDeal`. Ook loon, toestemming, mandaat en betaalbaarheid tellen mee. Eén speler kan meermaals terugkomen. Het woord ‘gesprek’ hieronder betekent steeds één zo'n berekening.
* De teller `activity.bids` in `src/world/recruitment.js` gaat pas omhoog na de verdere kas- en sportieve afweging. Daarna volgt nog de vergelijking met alternatieven. Een voorstel bereikt `hold28` pas bij indiening. De contractregistratie staat daar weer los van.
* In de [historische financiële analyse](../../../../tools/clubonderzoek43.py) is de teller wel te herleiden. De [uitvoerinstructie van 2.43](../../../archief/verslag-2.43.md) noemt deze rapporteur. Voor `vroeg` telt hij iedere regel `negotiation` met dagnummer tot en met 17. Voor `vroeg_positief` telt hij daarvan de positieve antwoorden op. Dat is het aantal geslaagde persoonlijke en financiële toetsen. Een latere sportieve afweging, aanvraag of handtekening verandert dit aantal niet. Het veld `kandidaten` telt de verschillende personen over het hele seizoen. Het veld `duels` telt de bewaarde opstellingen, zonder reglementaire uitslagen.

**Dezelfde nul heeft verschillende oorzaken.** De [proef met de volledige rapporteur](../../../../tests/antwerpteller49.py) gebruikt afzonderlijke kunstmatige gegevens zonder invloed op de wereldmeting. De financiële tabel krijgt één rij per club uit de opening. Een club zonder gespreksregels, een club met alleen volgactiviteit en een club met een bieding en handtekening zonder zo’n regel hebben elk nul vroege gesprekken en nul positieve antwoorden. Een weigering op dag 17 en een akkoord op dag 18 geven één vroeg gesprek en nul vroege positieve antwoorden. Vijfentwintig geslaagde berekeningen voor één persoon zonder bod geven 25 positieve beoordelingen. Dit laatste is een toets van de teller. Het aantal mensen bij Antwerp is daar niet uit af te leiden.

Het onderscheid met ontbrekende gegevens hangt af van de bron. Als een clubverwijzing ontbreekt, slaat de financiële rapporteur de gebeurtenis over. Een wel gekoppeld gesprek zonder uitkomst of een ontbrekende inschrijvingsregel stopt de berekening. De aparte [jaarrapporteur](../../../../tools/decision-report.py) maakt bij het ontbreken van alle clubregels geen rij. Die rekent een ontbrekend veld `accepted` bij een aanwezig gesprek als nul positieve antwoorden en telt ook de dagen na 17. Het verschil tussen deze twee rapporten kan dus niet worden opgelost door alle lege velden als nul in te vullen.

De oorspronkelijke clubregels van §5a ontbreken. De herkomst van de kolommen van de financiële analyse staat vast. Een vergelijking van de ontbrekende uitvoerrijen met de samenvatting is nog niet mogelijk. Het blijft per geval nodig te controleren of de organisatie bevoegd was, een actieve zoekronde begon, een kandidaat bereikte, diens voorwaarden haalbaar vond en een handtekening kreeg.

## Wat rechtstreeks in de twee vroegste herhaalde seizoenen staat

De [voortgezette historische herhaling](doorlopend/README.md) verbindt deze openingen aan de wedstrijdresultaten en aan de kas van Antwerp. Voor seizoen 3 laat ze ook zien waarom een lege zoekagenda bij PSV en 410 afgewezen Antwerpse berekeningen hetzelfde aantal positieve uitkomsten gaven.

De [herhaling van 2.43](vroeg.csv) begint met startwaarde 23901. Gebruikersclub PSV bleef in beide perioden zonder gesprek of ingediend bod. Bij de overige 542 clubjaren waren er 138 zonder gesprek, 48 met uitsluitend ongunstige uitkomsten en 356 met minstens één gunstige uitkomst. Alle cijfers lopen tot en met dag 17.

| Antwerp | Kas bij opening | Spelers bij opening | Gesprekken | Verschillende personen | Positief | Verschillende personen positief | Ingediend | Aangekomen |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Seizoen 1 | € 1.060.171 | 9 | 50 | 20 | 48 | 19 | 2 | 1 transfervrij en 1 huur |
| Seizoen 2 | € 144.366 | 13 | 0 | 0 | 0 | 0 | 0 | 0 |

Dit herleidt het openingsbedrag uit het oude verslag. De herhaling reikt niet tot seizoen 7. De nul in seizoen 2 toont uitsluitend het uitblijven van geregistreerde beoordelingen op deze route bij een ruime selectie. Geen van de 138 wordt hier automatisch aan één oorzaak toegeschreven.

## Biedingen, concurrenten en beheer

De [opening van proef 284](heden/README.md) volgt de keuze uit zes positief beoordeelde mogelijkheden tot aan de inschrijving van Aurélien Coulibaly bij Antwerp. Daarbij zijn ook een passieve gebruiker, 15 clubs die wel zochten maar geen persoonlijke berekening haalden en tien inschrijvingen via huur afzonderlijk gecontroleerd.

In de onafhankelijke [marktopening op 3b230fc8](../heroverweging/README.md) liep de meting door dag 16. Antwerp kwam op 51 gunstige persoonlijke toetsen, 17 gunstige totaalbeoordelingen voor 13 personen en drie ingediende biedingen. De koppeling op spelersnummer geeft de uitkomst.

| Speler | Dag van het bod | Dag van inschrijving | Club |
|---|---:|---:|---|
| Íñigo Vázquez | 0 | 2 | Southampton |
| Lander Peeters | 2 | 2 | West Brom |
| Bright Bello | 3 | 3 | Antwerp |

Daarnaast kwam een huurling. In de [aparte loopbaan bij Antwerp](../heroverweging/opening/antwerp/meting.json) zonder opdracht van de gebruiker bleef het eigen bureau stil. Ook daar is de rol vastgelegd. De winnaars van de twee andere biedingen bewijzen dat de kandidaten elders tekenden. De doorslaggevende voorkeur volgt daar niet uit.

## Tien seizoenen zonder gebruikersclub

[Proef 121](clubs.csv) gebruikt 23901 en motor 99e825dc. De telling stopt op dag 17 inclusief de besluiten van die dag. De voorcontracten die al bij opening zijn ingegaan staan apart. Aanwas omvat ook huur en eerste profcontracten. De laatste kolom telt clubjaren met ten minste één nieuwkomer die bij de controle inzetbaar was en bij opening elders stond.

| Persoonlijke toets | Clubjaren | Gesprekken | Positieve uitkomsten | Ingediend voor koop of transfervrij | Clubjaren met aanwas | Met nieuwe inzetbare speler |
|---|---:|---:|---:|---:|---:|---:|
| Geen gesprek | 441 | 0 | 0 | 5 | 70 | 69 |
| Geen akkoord | 520 | 69.446 | 0 | 5 | 71 | 70 |
| Minstens één akkoord | 1.759 | 206.194 | 68.727 | 2.695 | 1.575 | 1.560 |

* Bij de 441 clubjaren zonder gesprek waren er 123 met volgactiviteit, 65 met een jeugdbod en 30 met een positief beoordeelde binnenlandse huurlijst. Er is overlap. Bij 208 ontbreekt elk van de negen bekeken signalen. Geen daarvan kende nieuwe aanwas. Wel begonnen 61 ervan met een binnengekomen voorcontract. Verkennende vragen die geen lijst of positieve beoordeling opleveren, kunnen buiten beeld blijven.
* De tien biedingen zonder positief gesprek vielen in acht clubjaren op dag 0. Het buitenlandse contract van de speler liep af. De eerder gedane aanbieding werd toen actief. Koppeling op speler, koper en dag bevestigt alle tien. Acht spelers kwamen daadwerkelijk bij die club, zeven waren op dag 17 inzetbaar.
* Bij 21 clubjaren waren er precies 25 positieve beoordelingen. Vier daarvan hadden geen bod voor koop of een transfervrije komst. Estoril, FC Barcelona en Werder Bremen huurden elk één speler en Union Berlin drie. Geen van deze gevallen verklaart de historische keuze van Antwerp.
* [Antwerp in seizoen 7](gevallen.csv) begon met dertien fitte spelers. Het bureau deed 118 berekeningen voor 53 personen, 46 positief. Het diende op dag 5 één transfervrij bod in. Op dag 6 kwam een huurling en op dag 7 tekende de vrije speler. Bij de controle waren er veertien fit. Ook een ruime selectie sloot zoeken of handelen dus niet uit. De cijfers alleen zeggen weinig over de noodzaak van elke aanwinst.

De eerste 1.088 clubjaren sluiten per club en jaar aan op de [eerdere telling](../heroverweging/markt44-trechter.csv) voor gesprekken, positieve uitkomsten, biedingen, inzetbare selectie en vergelijkbare aankomsten tot dag 17. Die laatste telling neemt ingegane voorcontracten mee en laat de afzonderlijk getelde jeugdcontracten weg. De eerdere 44 nullen met dertien keer instroom betroffen **hele seizoenen**.

## Is een haalbare kandidaat gemist?

**Antwerp, seizoen 6.** De club begon met elf fitte spelers. Acht beoordelingen betroffen vijf personen. De begroting blokkeerde vijf pogingen en twee spelers wilden bij drie pogingen liever op een andere club wachten. De acht werkelijk beoordeelde voorstellen staan met datum in [gevallen.csv](gevallen.csv). Op de openingsstand, dus vóór de eerste van deze gesprekken, zijn voor dezelfde vijf transfervrije kandidaten alle vier de looptijden afzonderlijk onderzocht. Zowel de [motor van 121](vroeger.jsonl) als de [nieuwere motor b361f12f](nieuwer.jsonl) wees twaalf voorstellen af wegens dreigend tekort bij de jaarafrekening en acht wegens de voorkeur van de speler. Lonen verschillen. Jahmali Pinnock kreeg voor één jaar in de proefberekening € 4.249 respectievelijk € 4.500 per week. Op de echte dag 1 rekende de oude motor met € 4.230. De proef laat bij deze vijf geen gemiste kans door alleen de looptijd zien. Andere spelers, latere kaswijzigingen en andere voorwaarden blijven mogelijk.

**Alle achttien tekorten op dag 17.** Geen van deze clubjaren kende een persoonlijke kooptoets of aanwas. In elf waren er wel positieve inschattingen voor jeugd. Geen jeugdbod kon worden teruggevonden. De [toezichtsregistraties](toezicht.csv) bevatten de opening, de wijzigingen tot en met dag 16 en de officiële controle van dag 17. In dertien clubjaren bleef niveau 6 van kracht. Vitesse in seizoen 5, Willem II in seizoen 6 en VVV-Venlo in seizoen 8 gingen op dag 7 van 4 naar 6. FC Volendam in seizoen 6 en Portsmouth in seizoen 8 gingen op diezelfde dag van 6 naar 5. Vanaf dag 8 zijn bij deze laatste twee 1.968 en 2.595 volgregistraties zichtbaar.

Op alle waargenomen niveaus was een nieuwe koop of een transfervrij contract met extra weekloon uitgesloten. Bij niveau 4 en 5 kan huur zonder huursom of loonaandeel de licentietoets nog wel doorstaan. Bij niveau 6 valt ook die mogelijkheid weg. De clubs en speler moeten daarnaast zelf instemmen. De afzonderlijke [huurgesprekken](../../huurcontact/README.md) en [kredietproef voor Portsmouth](../../acht121/README.md) laten de beperkingen zien. Een eerder herstel of andere verhuurder is niet volledig uitgesloten. Er is in deze controles geen concrete legale en tijdige aanwinst aangetoond die door de teller of de marktlogica verloren ging.

## Herhalen

De compacte toetsen gebruiken de hier opgenomen gegevens en de oudere meting. De controle van de rapporteur leest ook een afzonderlijk invoervoorbeeld met een ontbrekende uitkomst, een ontbrekende club, alleen volgactiviteit en een voorstel buiten de periode. Dat voorbeeld telt nergens mee in de seizoensuitkomsten.

```sh
python3 -B tests/antwerp49.py
python3 -B tests/antwerpteller49.py
oud=$(mktemp -d)
git show cf67acc:tools/clubonderzoek43.py >"$oud/clubonderzoek43.py"
python3 -B tests/antwerpteller49.py "$oud/clubonderzoek43.py"
python3 -B tests/zoekronde49.py
node --test --test-concurrency=1 tests/antwerp49.test.mjs
```

Gebruik bij herberekening de [eerste twee herhaalde seizoenen](../aansluitingen/slot.md#herhalen), de vertrouwde 121-bestanden en een aparte uitvoermap. [herhaling.csv](herhaling.csv) bevat de SHA-256 per uitgepakt invoerblok. De tweede berekening op dezelfde opgeslagen ochtend is alleen exact reproduceerbaar met de desbetreffende motor. De volledige motorcodes staan op elke regel van de twee bestanden.

```sh
python3 -B tools/antwerp243.py "$WERK/herhaling" "$uit"
python3 -B tools/antwerp49.py "$bron" "$uit"
python3 -B tools/antwerpvergunning49.py "$bron" "$uit"
SSL_SITE="$site121" node tools/antwerpgesprek49.mjs "$bron" >"$uit/vroeger.jsonl"
SSL_SITE="$siteNieuw" node tools/antwerpgesprek49.mjs "$bron" >"$uit/nieuwer.jsonl"
```

Volgen vereist een geregistreerde niet-negatieve beoordeling. De waarnemer van 121 groepeert herhaalde beoordelingen per combinatie van club en persoon binnen een meetblok. Het aantal acties is daardoor niet rechtstreeks met de volgregistratie van 2.43 te vergelijken. De negen signalen in de telling zonder gesprek zijn volgen, een huurlijst, een buitenlandse beoordeling of aanbieding, een positieve jeugdinschatting, een ingediend jeugdbod, een beoordeeld jeugdaanbod, een koopbod en een transfervrij bod. In [clubs.csv](clubs.csv) horen ‘eerste’ en ‘laatste’ bij de marktsignalen buiten de jeugd. Een leeg dagveld betekent geen dergelijk signaal. In [gevallen.csv](gevallen.csv) betekent ‘positief’ bij een gesprek een gunstige uitkomst, bij een aankomst inzetbaarheid op dag 17. Een leeg veld is niet van toepassing of niet geregistreerd. De bedragen zijn euro's.
