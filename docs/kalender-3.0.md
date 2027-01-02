# Kalender en tijdsverloop in 3.0

## Een drukke week

In de browserproef `tests/kalender.py` valt de oorspronkelijke competitiedatum op 29 augustus 2026, dag 55. De bond verplaatst het duel naar 31 augustus. De oude dag bevat een verwijzing en de nieuwe dag één wedstrijd met de vorige datum. Beide deelnemers gebruiken hetzelfde wedstrijdnummer. De trainer kan een officieel duel nergens zelf verplaatsen.

Op 31 augustus volgt ook de laatste dag van het tegenbod van een speler van PSV. Ga naar **Kalender → Agenda → Acties**, open het contract en sluit het zonder te tekenen. Via **Maand** blijft het verplaatste duel speelbaar. Na de simulatie is het nog 31 augustus. De bestuursbeoordeling na vier competitieduels is verwerkt. Het contract ligt er nog. **Volgende dag** waarschuwt en opent het gesprek van de bedoelde speler. De herstelprognose van een geblesseerde ploeggenoot begint op dezelfde dag die de medische berekening aanwijst.

De proef zet de onderhandeling en verplaatsing vooraf klaar en gebruikt daarna de echte schermen, opslag en wedstrijdsimulatie. De twee uitkomsten van een Europees beslissingsduel en de controle op dezelfde datum voor beide clubs hebben een aparte regelproef.

## Bewijs per opdracht

| Nummers | Uitvoering en controle |
| --- | --- |
| 34-01, 34-02 · 598–601, 612 | Vandaag, morgen, volgend duel, volgende gebeurtenis, dagkeuze en maand staan bij elkaar. De persoonlijke agenda gebruikt de wereldwedstrijden en voegt onder meer herstel, betaling, beoordeling en antwoordtermijnen toe. Verjaardagen staan apart. `kalender.py` en `beslisagenda.py` controleren de navigatie, keuze van rol en een drukke datum. |
| 34-03, 34-11, 34-12 · 607 · S-042 | Eén planner voor Tactiek en Kalender. Blader per 21 dagen. Vraag voor thuis of uit nu of morgen antwoord, accepteer, weiger, wijzig, trek in of zeg tijdig af. De vergelijking markeert uitsluitend afwijkende velden. Een open verzoek boekt nog geen dag. De antwoorddag, definitieve boeking, wijzigingen in de bezetting van beide clubs, latere bekerloting en verplaatsing worden opnieuw gecontroleerd. `oefenplanner.test.mjs`, `kalenderconflicten.test.mjs` en `oefenplanner.py` volgen deze routes inclusief offline hervatten en de maand na een uitnodiging. |
| 34-04 · 607, 608 | `oefenplanner.test.mjs` speelt beide wedstrijdtypen met dezelfde simulatie en voegt gecontroleerd een blessure toe. Beide belasten spelers en sluiten de geschorste speler uit. Een oefenduel krijgt een aparte inzetregistratie. Alleen het officiële duel verandert recette, clubkas en officiële wedstrijd- en loopbaancijfers. Dubbele verwerking wordt geweigerd. `dagen44.test.mjs` controleert de dagverwerking. De proef meet geen afzonderlijk causaal langetermijneffect van één oefenduel op talentgroei. |
| 34-05 · 598, 609 · S-055 | `kalenderconflicten.test.mjs` controleert 32 divisies met 1.792 wedstrijden. Elke club speelt 14 keer, waarvan zeven thuis, nooit drie thuis of uit op rij. Bij drie internationals verschuift dag 96 naar 102. Wint de ploeg op dag 100 een Europees beslisduel, dan wordt dag 102 opnieuw nodig en gaat de competitie voor beide clubs naar 104. Bij uitschakeling blijft 102 staan. Een afzonderlijke tak test de oefenafspraak op 103. Opnieuw afwikkelen verandert niets. `loopbaandatum44.test.mjs` controleert late oproepen en herladen. De uitslagen van de beslisproef zijn bewust gekozen om beide takken te bereiken. |
| 34-06, 34-13 · 601, 611 · S-054 | De kalender kent onder meer spelerstermijnen, voorcontracten, terughalen na verhuur en schikking na ontslag. `kalenderdagen.test.mjs` laat de klok stoppen op de laatste gespreksdag en controleert tekenen, vervallen en een schikking zonder baan. `dagpauze.test.mjs`, `kalender.py` en `beslisagenda.py` toetsen het eigen duel, beantwoorden, ongeldige selectie, inschrijving en de juiste eigenaarstafel. Een keuze die is afgehandeld veroorzaakt geen tweede waarschuwing. |
| 34-07 · 600, 610 | De voortgang toont hoeveel dagen klaar zijn en welke dag het laatst af is. Bij stoppen wordt de werkdag afgemaakt. `kalenderdagen.test.mjs` vergelijkt de hele wereld na dag 28–32 in één keer, één dag per keer en met een pauze na twee dagen plus opnieuw laden. Ook twee keer aankomen op dezelfde ochtend geeft exact dezelfde toestand. Het loopbaanoverzicht werd voorheen op verschillende momenten bijgewerkt. Dit gebeurt nu per dag. `dagpauze.py` onderbreekt en hervat offline vanuit een echte opslag. |
| 34-08 · 601 | `huurdeelname46.test.mjs` en `beslisagenda.py` controleren het verschil tussen de open en afgesloten inschrijving, ook op dezelfde kalenderdag. `kalender.py` controleert de volgorde van spelen, beoordelen en antwoorden. Het spel werkt met dagfasen. Er zijn geen aparte simulatie-uren. |
| 34-09, 34-14 · 602–606, 608 · S-056 | `kalenderdagen.test.mjs` gebruikt een vastgelegde eindvolgorde om de daadwerkelijke wisseling te isoleren. Het contract gaat van drie naar twee jaar, de oude jaargang gaat naar de historie, de blessure houdt acht dagen over en de schorsing vijf. Een tweede herstel- of verjaardagscontrole op dezelfde dag verandert niets. De nieuwe competitie bevat 14 dagen per club. Een afzonderlijke proef volgt 31 december, 1 januari, opnieuw 1 januari en 2 januari. `kalender.py` controleert de verjaardagsweergave. De volledige financiële afrekening en sportieve verschuivingen zijn geen uitkomst van deze geïsoleerde proef. |
| 34-10, 34-15 · 599, 612 | `kalender.py` controleert een vrije trainer met bondsploeg, eigenaar zonder duel, een ongeldige selectie met toegang tot de uitleg en de drukke week hierboven. De navigatieclub van een vrije trainer biedt geen onbevoegde planning of eigen clubtermijnen aan. |

## Welke rust telt mee?

De standaardkalender begint op 5 juli. De eerste mogelijke kwalificatie valt op dag 18 en de competitie opent op dag 27, 1 augustus. Dag 172 is in het eerste seizoen 24 december 2026. Tot 5 juli 2027 verstrijken 193 dagen, waarvan 192 volledige tussenliggende dagen. De winter en de eerste helft van de zomer vallen in deze bestaande seizoenpauze. Er is geen afzonderlijke ingevoegde winterronde. Het medische systeem rekent met deze datumafstand. Voor een ploeg waarvan de laatste wedstrijd eerder valt is de werkelijke wedstrijdpauze groter. Dit is dus geen uniforme rustduur voor iedere speler.

Voor wachtgroepen van 3 tot 96 clubs controleert `kalenderconflicten.test.mjs` de verdeling en unieke dagen. Tot en met 30 clubs is minstens één tussendag getoetst. In de grootste kunstmatige groepen passen niet altijd rustdagen tussen alle rondes. De regelproeven voor beker, Europa en interlands zijn afzonderlijk gericht op de conflicten. Ze leveren geen garantie dat één ploeg alle denkbare finaletrajecten tegelijk heeft doorlopen.

## Vergelijking KV-05

Lokale Chromium-proef met aanraakbediening op 390 × 844. In Kaatsvoetbal 17.0 b1 is een nieuwe loopbaan van ADO Den Haag hervat. In SSL is het opgeslagen openingsscenario van PSV met uitnodiging hervat. De tijden komen uit één automatische proef op een gedeelde machine.

| Handeling | Kaatsvoetbal | SSL |
| --- | --- | --- |
| Hervatten na herladen | 1 tik, 566 ms | 1 tik, 764 ms |
| Kalender openen | 1 tik, 339 ms | 1 tik, 157 ms |
| Terug naar startoverzicht | Terug opende Competitiecentrum in 467 ms. Een extra tik op Home kostte 269 ms. | 1 tik, 207 ms naar Overzicht |
| Eerste kop met prioriteiten | Op 1.432 px, buiten het eerste scherm | Op 170 px, direct zichtbaar |
| Volgende dag | 1 tik | 1 tik |

De verwachte terugkeer in Kaatsvoetbal vroeg één herstelactie. Bij SSL bleef de route naar het oorspronkelijke overzicht behouden. De dagknop in Kaatsvoetbal reageerde in 691 ms en de datum was bij de controle erna gewijzigd. In SSL werd gewacht tot het hele overzicht na de dagverwerking terug was, 11.826 ms. De meetgrenzen verschillen. Deze cijfers zijn geen vergelijkbare rekentijden. Een script kent zijn doelen al. Menselijke zoektijd en foutkans zijn hiermee niet gemeten.

## Reproduceren

Bouw met `python3 tools/build.py`. Voer de regelproeven uit met `node --test --test-concurrency=1 tests/kalenderdagen.test.mjs tests/kalenderconflicten.test.mjs tests/oefenplanner.test.mjs tests/dagpauze.test.mjs tests/huurdeelname46.test.mjs`. Start de vier browserproeven vanuit de projectmap met `python3 tests/kalender.py`, `python3 tests/oefenplanner.py`, `python3 tests/dagpauze.py` en `python3 tests/beslisagenda.py`. De kalenderproeven gebruiken vooraf voorbereide loopbanen en controleren de uitkomst opnieuw in het opgeslagen spel. De planner en relevante dagweergaven zijn ook op kleine schermen gecontroleerd. Dubbele tekstgrootte is apart getest in de planner en beslisagenda.

## Laatste inschrijfdag en interlandreis

**X-13, 34-08 en 11-13.** De korte huur van Tariq Nwosu van NAC Breda naar Huesca maakt vier inzetbare spelers tot vijf. De eerdere prognose zag geen duels bij een club die nog op toelating wachtte. Dezelfde selectie zou met zijn handtekening direct een kwalificatieduel op dag 18 en twee wachtwedstrijden op dag 153 en 157 krijgen. De nieuwe raming gebruikt dezelfde datums als de indeling en neemt voor een korte huur alleen dag 18 mee. Als hij op dag 86 terugkeert, zijn er volgens deze contracten nog vier spelers voor het volgende duel. Dat risico staat bij het voorstel. Bij een blessure, schorsing, ontbrekende voorziening, drie huidige inzetbaren of een gesloten inschrijving geldt deze voorwaardelijke aanvulling niet. Het bekijken ervan wijzigt geen saldo of wedstrijd.

Op dag 16 en op dag 17 vóór controle betaalde Huesca één keer € 9.000 en kreeg NAC hetzelfde bedrag. Dezelfde speler kon op dag 18 in de beker aantreden. Bij een blessure na ondertekening kon de bond Huesca alsnog weigeren. De getekende huur bleef van kracht. Zonder handtekening vóór het besluit konden club en speler op diezelfde dag en de volgende dag geen huur voor die geweigerde club meer afronden. NAC kon de speler daarna wel aan Helmond Sport verhuren.

De AI gebruikt dezelfde informatie. Bij Plymouth zijn op de openingsdag 175 kandidaten beoordeeld. Nuno Mendes komt in aanmerking voor koop en huur. De verhuurder rekent zijn ontwikkelkans mee en vraagt in dit voorbeeld geen huursom bij volledige loonovername. De bestaande €430 per week blijft gelijk.

In de eerdere proef 121 leidde bij één sterk eerder huurtraject het oorspronkelijke voorstel bij koop tot de sterrol. De koopscore 11,596 woog toen net zwaarder dan huur 11,588. Het nieuwe roladvies geeft een basisplaats bij dezelfde speler en dezelfde €204.000 voor de koop. Nu weegt huur 11,589 net zwaarder dan koop 11,550. Een eerdere huur met minder goede opvolging geeft een andere uitkomst. Hiermee verschillen twee eerdere ervaringen in kwaliteit zonder het aantal te wijzigen.

| Eerdere verhuur | Voorgestelde koop | Koopscore | Huurscore | Aangesloten via huur | Wedstrijden na de ronde |
| --- | ---: | ---: | ---: | --- | ---: |
| Geen | €212.000 | 11,453 | 10,604 | Nee | 0 |
| Eén, gematigd positief | €206.000 | 11,525 | 11,235 | Nee | 0 |
| Eén, sterk positief | €204.000 | 11,550 | 11,589 | Ja | 3 |
| Twee, sterk positief | €202.000 | 11,574 | 11,989 | Ja | 3 |

De scores vergelijken voorstellen op dezelfde speeldag. Een koopvoorkeur is geen getekende aankoop. De oorspronkelijke vier gevallen zijn opnieuw uitgevoerd met de bijbehorende test op de bewaarde werker van proef 121.

### Na de herziening van de koopafweging

Op dezelfde opening uit 2.46.1 en na de [herwaardering van meerdere seizoenen](koopafweging-3.0.md) verandert ook *welke* koop het beste alternatief voor de huur vormt. Zonder eerdere samenwerking kost het driejarige voorstel voor Mendes in totaal € 282.732. Dat omvat € 212.000 aan rechten, € 1.000 tekengeld en 156 weken van € 447. Het eenjarige voorstel voor Marco Hofmann kost € 103.920, met € 80.000 voor de rechten en 52 weken van € 460.

Met dezelfde offertes, sportieve waardering en kas verandert het grootste deel van de investering dat de club wellicht voor andere verplichtingen en vervanging nodig heeft. Bij Mendes stijgt die raming van € 17.528 naar € 125.158 en bij Hofmann van € 0 naar € 18.123. De raming van de vervanging loopt nu door van jaar tot jaar. Bij de afweging van Mendes daalt de score van 11,453 naar 10,874. Bij Hofmann daalt die van 11,084 naar 10,900. Dit verklaart de nieuwe nummer één. Bij de drie varianten met een eerdere samenwerking worden de rechten voor Mendes weer goedkoper. De huurder krijgt ook meer vertrouwen in een tijdelijke afspraak.

| Eerdere verhuur | Voorkeur bij koop | Koopscore | Huurscore van Mendes | Aangesloten | Wedstrijden na de ronde |
| --- | --- | ---: | ---: | --- | ---: |
| Geen | Hofmann, € 80.000 | 10,900 | 10,616 | Hofmann, koop | 3 |
| Eén, gematigd positief | Mendes, € 206.000 | 10,928 | 11,247 | Mendes, huur | 3 |
| Eén, sterk positief | Mendes, € 204.000 | 10,946 | 11,601 | Mendes, huur | 3 |
| Twee, sterk positief | Mendes, € 202.000 | 10,965 | 12,002 | Mendes, huur | 3 |

In alle vier de nieuwe runs sluit precies één speler aan. Bij koop verlaat Hofmann zijn eerdere werkgever, tekent hij voor één jaar en heeft Plymouth na inschrijving € 80.000 minder in kas dan bij huur. Bij huur blijft het eigendom bij de verhuurder en neemt Plymouth € 430 per week over. Er zijn bij elk van deze vier metingen 175 kandidaten bekeken. De test bewaakt de feitelijke concurrentie, de eerdere lonen, een werkelijk geregistreerde overstap, de koop- en huurafweging, de speelkalender en de kas. Geen enkele aanwerving is gegarandeerd. De eerdere meting en de aparte blessure- en deadlinegevallen bij Huesca laten zien hoe toelating kan mislukken.

**S-073 en 34-05.** In de openingsselectie van Bournemouth uit wereld 23901 werden vijf spelers opgeroepen. Op de laatste reisdag, dag 44, stonden ze onder Interlands → Oproepen. De competitie verschoof van dag 41 naar 46. De oorspronkelijke dag in de maand was vrij. Na een gewone stap naar dag 45 bevatte het terugkeerbericht alle vijf namen. De actieve oproepen waren leeg en de verplaatsing bleef zichtbaar. Er zijn voor deze proef geen extra internationals aangewezen. De eerdere uitslagen zijn ingevuld om alleen het vertrek, de datumcontrole en de terugkeer te toetsen.

Herhaal met `node --test --test-concurrency=1 tests/late-inschrijving.test.mjs tests/huurdeelname46.test.mjs tests/huurinitiatief46.test.mjs tests/wait-plan42.test.mjs` en `python3 tests/late_inschrijving.py`. In de geïsoleerde 3.0-proef zijn ook de bredere huur-, markt-, wervings- en kalendercontroles uitgevoerd. Deze groep bevatte 145 geslaagde tests, inclusief de genoemde regelproeven. De browser heeft bovendien de twee geldige momenten, de gesloten inschrijving en de interlandreis offline doorlopen.

## Van de laatste wedstrijd naar de volgende voorbereiding

De verkorte kalender heeft één aaneengesloten seizoenspauze. In de huidige loopbaan begint de voorbereiding op 5 juli, de competitie op 1 augustus en de pauze na 24 december. In de winter is er dus geen tweede stop binnen een lopende competitie. Het spel verwerkt de vrije maanden tot de zomer in één stap. Het telt de verstreken dagen voor herstel en de leeftijd op de nieuwe datum. Het laat het wedstrijdritme afnemen. Er zijn geen extra trainingsblokken in die stap. Loon en contractduur volgen het contractjaar.

De afsluiting meldde tot deze controle ten onrechte 28 dagen herstel. Kalender en afsluiting gebruiken nu dezelfde datumfunctie. Met de eerdere ZIP is de fout op het scherm vastgelegd. De aangepaste ZIP geeft op 320 en 390 pixels ook de volgende begindatum. Op 320 pixels is de uitleg opnieuw met dubbele tekstgrootte gecontroleerd. De browserproef gebruikt drie voorbereide afsluitingen. In een oudere kalender die op 21 juni eindigt is het verschil slechts 14 dagen. Een apart tijdsverschil voor ieder kalenderformaat voorkomt dat een geïmporteerde loopbaan 193 dagen krijgt.

### Vier echte wisselingen in wereld 23901

De [meetregels](meting-3.0/kalender/jaarwisselingen68.jsonl) zijn van proef 68. Per seizoen zijn de stand vlak voor verwerking en de eerste dag erna uit hetzelfde spelbestand vergeleken. Afstanden zijn kalenderdagen tussen datums. De kolom clubrust loopt van de laatste **gespeelde** clubwedstrijd tot de opening op 5 juli. De laatste interland is voor de volledige wereld gemeten. Voor een individuele international geldt zijn eigen laatste speeldatum.

| Afsluiting | Tot 5 juli | Clubrust | Na laatste interland | Ander niveau | Blijvers | Loonswijziging | Verjaardag in de pauze |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2026 | 193 | 204–219 | 199 | 92 | 2.283 | 177 | 1.205 |
| 2027 | 194 | 205–220 | 198 | 86 | 2.297 | 182 | 1.216 |
| 2028 | 193 | 204–219 | 199 | 86 | 2.328 | 301 | 1.212 |
| 2029 | 193 | 204–347 | 195 | 88 | 2.296 | 284 | 1.221 |

Alle 1.088 clubjaren sluiten met hun oude en nieuwe divisie aan op het archief. In seizoen vier speelde Boavista na de [gemiste toelating](laatste-inschrijfdag-3.0.md) geen duel. Daar staat geen rustduur ingevuld. Oliveirense kwam voor het laatst op dag 18 in actie. Het verschil tot 5 juli is daardoor 347 dagen. In de drie beschikbare volgende competities staan telkens 1.792 wedstrijden voor 256 deelnemende clubs. Geen van deze clubs staat op dezelfde dag dubbel in de competitie. De vierde wisseling is tot en met de openingsdag gevolgd.

De 9.204 waarnemingen betreffen contractspelers bij dezelfde werkgever, zonder huur op een van beide meetmomenten. De cijfers tellen spelerjaren. De resterende duur van doorlopende contracten en het weekloon zijn opnieuw berekend. 8.260 lonen bleven gelijk. Alle 944 wijzigingen volgen uit de overeengekomen 12% bij niveauwisseling. Boaz Kuipers ging bij PSV van drie naar twee jaar en van € 11.310 naar € 9.953 per week.

Bij 75 spelers steeg de fitheid tijdens de pauze. Zestien spelers waren op de laatste dag geblesseerd. De einddatum van iedere blessure en schorsing is onafhankelijk naar de nieuwe dagtelling omgerekend. Voor de precieze fitheid is dezelfde herstelfunctie op een kopie aangeroepen. Eerst vindt de jaarbeoordeling plaats. Bij Rhys Stevens daalde het uithoudingsvermogen daar van 66 naar 65. Op basis van 66 voorspelde de controle 71,17% fitheid. Met de werkelijke volgorde werd dit 71,10%, met 57 dagen blessure over na de 194 dagen tussen de seizoenen. Een herhaald vakantieherstel en een tweede verwerking op dag nul veranderden de gecontroleerde waarden niet.

### Oefenwedstrijden en training

In de drie openingen zonder aangestelde menselijke trainer waren er geen geboekte oefenwedstrijden. Een afzonderlijke proef speelt daarom het oefenduel en de competitie met dezelfde uitgangsselectie. De werkelijke minuten, belasting en het ritme veranderen in beide. Bij de opstelling weegt ontwikkelruimte voor jonge spelers zwaarder in de oefenwedstrijd. Die minuten staan in de eigen categorie en blijven buiten de officiële jaarminuten, basisplaatsen en gemeten tegenstand van officiële duels. Oefeninterlands hebben hun eigen registratie. De schorsing van een ontbrekende speler, medische gevolgen, recette en verwerking bij een tweede klik staan in de afzonderlijke plannerproef.

Een tweede proef volgt een blok van vier weken vanaf de openingsdag. Op dag 8 staat een oefenduel, dag 12 is vrij gepland. Dezelfde selectie speelt de eerste competitiewedstrijd vóór de rapportage. Dubbele verwerking op elk van de 28 dagen verandert training, fitheid en belasting niet. Het rapport telt de werkelijk gevolgde sessies en het blok wordt één keer afgeboekt.

Herhaal met `node --test tests/voorbereiding49.test.mjs tests/kalenderdagen.test.mjs tests/oefenplanner.test.mjs` en `python3 tests/seizoenspauze49.py`. Voor gearchiveerde seizoenen gebruikt `SSL_SITE=... node tools/jaarovergang49.mjs MAP 1 4` de bijbehorende spelversie. Het programma weigert een afwijkende versie.

## KV-05 opnieuw met Kaatsvoetbal 18.0 b2

In de herhaling op 390 × 844 kon ADO vanuit de kalender met één tik terug naar het overzicht. De extra herstelactie uit 17.0 was hier verdwenen. De proef volgde daarna het eerste contract. Bij SSL speelde de trainer van PSV met een bestaande afspraak. De situaties hebben dezelfde bedieningstaak en verschillende inhoud. In de extra proef op 320 × 660 ging het in SSL om een tegenvoorstel van Feyenoord dat verliep vóór de uitnodiging van FC Twente.

| Taak | Kaatsvoetbal 18 | SSL vóór wijziging | SSL na wijziging |
|---|---:|---:|---:|
| Carrière hervatten | 1 tik · 18 ms | 1 tik · 8 ms | 1 tik · 10 ms |
| Kalender openen | 1 tik · 57 ms | 1 tik · 16 ms | 1 tik · 35 ms |
| Terug naar overzicht | 1 tik · 11 ms | 1 tik · 34 ms | 1 tik · 10 ms |
| Dag doorgaan | 1 tik · 102 ms | 1 tik · 14 ms | 1 tik · 65 ms |
| Bewust de verkeerde ingang kiezen | 1 tik · 13 ms | 1 tik · 13 ms | 1 tik · 13 ms |
| Terug na die fout | 1 tik · 12 ms | 1 tik · 29 ms | 1 tik · 12 ms |

De milliseconden zijn de geautomatiseerde zoektijd tot het bedieningsdoel werd gevonden. De wachttijd tot voltooiing is apart vastgelegd. De volledige dagactie duurde in deze belaste proef respectievelijk 1.955, 20.046 en 26.183 ms. Een vaste volgorde en verschillende wereldberekeningen maken dit ongeschikt als snelheidsoordeel. Het script testte één opzettelijke vergissing per spel. Het meet geen spontane vergissingen, leesduur of zoektijd van spelers.

In Kaatsvoetbal bleven datum en contracttermijn na terugkeer uit de inbox gelijk. Bij SSL bleef op de route Kalender → Acties → Inbox → Terug de inhoud van de actielijst alle drie de keren gelijk. Op het startscherm verwees de oude versie naar FC Twente tot 18 juli, terwijl Feyenoord uiterlijk 13 juli een antwoord nodig had. Het dagvenster zelf waarschuwde wel op tijd. SSL toont nu op de hervatkaart de vroegste reactie, het aantal andere reacties met die termijn en bij samenloop ook de wedstrijd. De titel wordt uit de loopbaan opnieuw bepaald als een oudere opslag nog de vorige voorrang hanteert. De oude kaart wordt daarbij alleen gelezen. Het wegschrijven van een nieuw spel bewaart direct de bijgewerkte titel.

Na bewust laten verlopen verscheen de uitnodiging van FC Twente opnieuw. Na accepteren en offline herladen stond de thuiswedstrijd tegen Feyenoord op 14 juli op de kaart. Tekst op dubbele grootte, de bestaande kaart zonder gewijzigde opslag en een tweede werkgever zijn apart gecontroleerd.

Herhaling met een lokale map van de gebruikersversie en de eerdere SSL-export via `tests/vergelijkbediening49.py --kaatsvoetbal MAP --before ZIP` en `tests/reactietijd49.py --before ZIP` met Python. Zonder de eerdere export voert de tweede proef beide nieuwe uitkomsten uit. De regelcontroles staan in `tests/startkaart49.test.mjs`.

[Gemeten bediening](meting-3.0/bediening/bediening.txt) en [hervatten met twee concurrerende termijnen](meting-3.0/bediening/voorrang.txt) geven de taken, doelen, zoektijden en herlaaduitkomsten in volgorde.

## KV-05 opnieuw gecontroleerd op 3cad5fe5

Bij het herhalen van de eerdere kalenderproef verwachtte de test op 14 juli nog altijd de uitnodiging van FC Twente. De actuele PSV-carrière bevat inmiddels twee biedingen met andere antwoorddagen. De eerste kaart hoort bij de vroegste nog open reactie. De export en de transferlijst tonen het bod op Milan Hoekstra tot en met 15 juli. De uitnodiging van FC Twente loopt tot en met 18 juli en het bod op Boaz Kuipers tot en met 20 juli.

De test volgt nu het bod op Hoekstra naar Transfers en wijst alleen dat bod af. De kaart toont bij opnieuw openen de uitnodiging voor 18 juli. Het andere bod blijft met dezelfde speler, beide clubs, prijs en termijn beschikbaar. De 272 kassen en selecties zijn vergeleken. Het accepteren van het eerdere tegenvoorstel van Feyenoord levert in de andere proef precies één thuisduel op 14 juli op. Deze aanpassing betreft de test en de bewijsvoering. De prioriteitsregel in de spelcode bleef gelijk.
