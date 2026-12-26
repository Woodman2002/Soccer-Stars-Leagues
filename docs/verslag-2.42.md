# Soccer Stars Leagues 2.42

## Selectie en vervanging

De basis voor de update is 2.41, commit `363bb09272d6951f9f367d74b38f03b110b285f7`. In een nieuwe carrière blijft de beoogde basissterkte behouden. De jongste bankspeler staat niet meer van tevoren vast. Een bewaarde wereld gebruikt de eigen namen, contracten, geboortedata en historie.

Een trainer bekijkt de bezetting van vijf plaatsen, de bank en de volgende inschrijving. Bij een aankoop telt welke speler plaatsmaakt, wie doorschuift en wat een gelijktijdige tweede wisseling kost. Een getekende toekomstige transfer behoort tot de planning voor de overdrachtsdatum. Een gerucht geeft de club geen extra speler. Aan een lege selectie kent het spel geen sterren, fictieve basisspeler of prestige als spelerskwaliteit toe.

| Gecontroleerde situatie | 2.41 | 2.42 |
| --- | ---: | ---: |
| Wervingsscore voor 80 bij 92, 86, 83, 72, 72 | −3,10 | +7,15 |
| Wervingsscore voor 62 bij 74, 68, 65, 54, 54 | −2,89 | +7,43 |
| Speelkans bij vijf gelijke concurrenten en vier reserves van 60 | 98,29% | 71,49% |
| Bij vijf concurrenten één punt sterker | 50,00% | 66,57% |
| Bij vijf concurrenten veertien punten sterker | 50,00% | 10,18% |

In 2.41 is de speelkans de toenmalige interne routewaarde. In 2.42 is het een aandeel van de beschikbare speelminuten. Geen van beide getallen is de kans op een handtekening. De scores horen bij de geïsoleerde startproeven met `tools/placement-probe.mjs` en `tools/contract-probe.mjs`. Het eerste geval geeft een toename van 81 naar 82,6 voor het vijftal en het tweede van 63 naar 64,6. Beide kandidaten moeten nog worden gevonden, passen in de begroting en instemmen. In de regressieproef levert een volgende kandidaat van 79 nog zeven punten op de resterende zwakke plek op. Een derde van 78 verbetert daarna alleen de bank. De som van de geraamde minuten over veertien volledige duels is 6.300, inclusief wissels en tussentijds herstel.

## Bevindingen uit de eerste meetversie

Bij de 35 meetbare clubs die onder 55 begonnen, was de groei +7,22. De 175 spelers die na tien jaar de vijf sterkste plaatsen bezetten, waren bij hun laatste binnenkomst gemiddeld al 54,79 bij een oorspronkelijke clubscore van 48,89. Nadien kwam daar +1,32 bij. Van hen kwamen er 102 uit een andere opleiding en 13 uit de eigen opleiding. Die uitkomst vroeg om onderzoek naar de markt en de rol van huur. Het is geen reden om de groeikansen van spelers bij kleine clubs te beperken.

- In de oude proef beoordeelde Feyenoord Finn Singh niet opnieuw bij een concreet bod van PSV. Nu meldt een transfervrije speler met een lopend voorstel zich bij eerder geïnteresseerde clubs. Een positieve beoordeling kan nog steeds stranden op selectiebeleid, de loonruimte of de keuze van de speler. Een manager krijgt op de volglijst een melding zonder vertrouwelijke bedragen.
- Bij een weekloon van €1.476 door PSV zag de zaakwaarnemer van Russo alleen een alternatief als de AI aan het roer stond. De andere club hoorde €1.338 of €1.429. Nu telt hetzelfde betaalbare bod aan beide loketten mee en is de indicatie in beide gevallen €1.429. De uiteindelijke vergelijking waardeert de ingediende pakketten afzonderlijk op de actuele omstandigheden. Een nieuwe vraagprijs wordt niet bij elke onderlinge vergelijking opnieuw in beide contracten verwerkt.
- De wedstrijdregistratie telt de minuten van spelers voor hun speelclub. Een laat aangetrokken huurling zonder wedstrijd veranderde bij RKC de geraamde rechten van €434.086 in €462.037. In de aangepaste proef blijft de raming €434.086. Een loonachterstand van €100.000 drukt de financiële reputatie van 54 naar 53,42. Door de afronding van het marktniveau hoeft het bedrag zelf nog niet te veranderen.
- Bij oudere saves worden beschikbare waarnemingen gebruikt. Een nieuwe selectie kan de ontbrekende speeldagen niet invullen. Als een club geen waarnemingen heeft, levert dat in de afgehandelde competitie geen fictieve score van nul op. De huidige selectiesterkte van een lege club ontbreekt ook bij gesprekken met een trainer.

## Verdieping

De letters A tot en met O onderscheiden de proeven tijdens de ontwikkeling van dezelfde spelversie 2.42. De laatste meetversie is O. In de eerste vier seizoenen van N zagen we dat een algemene bestuursgrens ook haalbare vroege verlengingen tegenhield. O weegt iedere speler, alternatieven en toekomstige verplichtingen afzonderlijk. M is apart bewaard voor de vergelijking met de loopbaan waarin clubs voorcontracten kunnen sluiten. De laatste beslisproeven en de achtergrond van de beginkas staan in [Marktwerking](marktwerking-2.42.md). De meetgegevens en het interactieve rapport staan buiten de distributie.

- [Oprichting, beslissingsrecht en persoonlijke eisen](zeggenschap-2.42.md) beschrijft de club van een eigenaar met en zonder aangestelde trainer en de grenzen van het mandaat.
- [Voorcontracten](voorcontracten-2.42.md) beschrijft de laatste 26 contractweken, het recht op verlengen, de tekenpremie en de overgang bij de jaarwisseling.
- [Selectiebeleid en scouting](aankoopbeleid-2.42.md) volgt de keuze tussen investeren en afzien.
- [Hoe een speler leert](doorbraak-2.42.md) behandelt ervaring, belasting, herstel, jeugd en de verschillende meetgroepen.
- [De internationale spelersmarkt](internationale-markt-2.42.md) volgt contacten, biedingen en de werking van werkgevers buiten de acht landen.
- [Opleidingslanden en nationale teams](landen-2.42.md) verklaart waar spelers vandaan komen en wie een oproep kan krijgen.
- [Clubgeld, prijzen en tijdelijke oplossingen](geld-wereld-2.42.md) licht toe welke lasten, alternatieven en financiële gevolgen een club beoordeelt.
- [Beslissingen op het veld](veld-2.42.md) laat zien welke bijdrage spelers en trainers hebben aan het inschatten van een situatie en het kiezen van een zet.

De volgende documenten behandelen ook de eerdere iteraties. De huidige grenzen en bevoegdheden staan hierboven.

- [Contracten, scouting, jeugdonderhandelingen en ambities](contracten-2.42.md) beschrijft de belangen van de drie partijen en de vergelijking met ongewijzigde startselecties.
- [Spelersontwikkeling, opleidingen en de startmarkt](ontwikkeling-2.42.md) scheidt de instroom van het effect van latere training. Een carrièreproef met vooraf vastgelegde minuten is een afzonderlijke gevoeligheidsmeting.
- [Begrotingen en huur](financien-2.42.md) laat zien hoe een koopverplichting, een aflopende huur en meerdere dure seizoenen verschillend doorwerken.

De spelcode gebruikt de indeling naar beginkwaliteit en de grenzen 70, 80, 85, 90, 93 en 95 nergens om uitkomsten bij te sturen. De analyse gebruikt ze om groepen te vergelijken. De klok en wedstrijdfysica zijn gelijk gebleven. Vanaf de veldproeven is het tactische onderzoek aangepast om de vaardigheden van de vijf op het veld en van de trainer apart te laten doorwerken. De bestaande vergelijkingen voor gespeelde en gesimuleerde wedstrijden, de trainerpool, arbeidsvoorwaarden, ontslag, interim en pensioen blijven van toepassing.

## Meetmethode

Op verzoek is de hertest beperkt tot één complete carrière met startwaarde 23901, vanaf de nieuwe startwereld. Zij begint bij c0. De vaste klokinstelling `--half 20` geeft twee helften van 120 seconden. Vier wedstrijdworkers voeren onafhankelijke duels op dezelfde speeldag uit. De carrière verwerkt de uitkomsten op kalendervolgorde. De opdracht stopt na de tiende financiële en sportieve jaarovergang op dag 0 van jaar 11. De eerste veertien dagen zijn als korte proef uitgevoerd en vanaf het gecontroleerde bewaarbestand hervat. Er is geen tweede carrière voor deze proef gestart.

De vergelijking gebruikt de meegeleverde onderzoeken naar 2.40 en 2.41 en de bewaarde uitkomsten van de eerdere 2.42 met commit `6ec28b8`. De extra deelproeven zijn bewaard bij het onderbreken. De lokale referentie van 2.41 kwam tot dag 140 van seizoen 10 en levert negen volledige seizoenen voor een vergelijking met dezelfde clubs. De herhaalde metingen in deze ene wereld zijn geen onafhankelijke steekproeven.


```bash
node tools/simulate.mjs --seed 23901 --seasons 10 --half 20 --workers 4 --audit --decisions
python3 tools/club-report.py dist/verslag 2.42=dist/sim-23901-20
python3 tools/decision-report.py dist/verslag 2.42=dist/sim-23901-20
node tools/generation-audit.mjs --out dist/verslag dist/sim-23901-20
```

Per versie is een afzonderlijke werkmap nodig. `--resume` gebruikt dezelfde Node-versie en de hashes van de spelworkers. Voor de controle van de oude startwereld accepteert `--initial` een vertrouwd, lokaal met Node V8 opgeslagen object met de ongewijzigde wereld in veld `w`, seizoen 1, dag 0. De testregistratie gebruikt geen trekkingen uit het spel. Een test met en zonder registratie vergelijkt alle velden van de carrière na de eerste onderhandelingen.

- Openingsvergelijkingen volgen de club-ID. De deadline is direct na de verwerking van dag 26. De aparte dag 28 kan al wedstrijden bevatten. Het laatste wedstrijdmoment, de afgerekende kas en de volgende opening staan apart. Een wachtcompetitie staat onder niveau 5.
- De basis in de vergelijkende tabellen is de hoogste vijf aanwezige ratings. Het gemiddelde van de werkelijk opgestelde vijf, hun effectieve kwaliteit en de beschikbare reserves komen uit de wedstrijdregistratie. Bij minder dan vijf spelers blijft het veld voor een volledig vijftal leeg. Bij een herstel over een tekort heen zijn alleen de twee bekende eindpunten gemeten. In de gebeurtenistabel staan gelijktijdige oorzaken samen. De proef scheidt waarneming van een verondersteld alternatief.
- Het groepenbestand telt alleen meetbare paren mee in de gemiddelde verandering. Het toont daarnaast het oorspronkelijke aantal clubs. De diepste terugval is ten opzichte van een eerder hoogtepunt. De herstelduur loopt vanaf de eerste zwakkere opening. De stroomtabel vergelijkt de speelclub op twee meetmomenten. Tussentijdse overstappen staan in de gebeurtenisbestanden. Geldbedragen in de onderliggende registraties staan in duizenden euro's.
- De generatiemeting telt profs inclusief vrije spelers per unieke ID. De grenscontrole onderscheidt toetreding, een stijgende of dalende bestaande speler en vertrek uit de groep. Een wisseling van werkgever op zich telt nergens als nieuwe topper. Een waargenomen piek is de hoogste waarneming tot nu toe. Veel laat ingestroomde spelers hebben hun loopbaan na tien seizoenen nog lang niet voltooid.

### Punten na promotie en degradatie

De archiefregel nam de positie uit de gespeelde competitie maar telde voor de punten opnieuw de resultaten van de clubs uit de volgende divisie. Daardoor konden bij veertien zeges en drie strafpunten slechts 33 punten zichtbaar blijven. De archiefberekening leest nu de deelnemers uit de afgeronde competitie. Dezelfde uitslagen en sanctie geven 39 punten. De rangorde, het recht op promotie en de wedstrijdresultaten waren al correct. Oude foutief getelde proefarchieven worden niet achteraf aangepast.

### Onderzoek van afgebroken biedingen

Bij `--decisions` registreert de observatie voor de binnenlandse onderhandeling de eerste afwijzing voor zover de club tot een poging komt. De club kan eerder afzien van een speler. De velden onderscheiden onder meer weigering door de speler, het uitblijven van een loonakkoord, directe kasdekking of licentie, mandaat en het meerjarenplan. Garanties omvatten later verschuldigde termijnen. Openstaande bedragen worden pas geregistreerd bij de betaaltoets. De meetgegevens staan buiten de opgeslagen carrière. De proef in `decision-audit.test.mjs` vergelijkt 32 beslissingen en de resulterende wereld met en zonder waarnemer.

## Controle na de tweede sluiting in proef I

Bijna alle oorspronkelijk kleine clubs waren sterker, ook bij minder huur. Bij 27 transfervrije profs uit de acht competities die bij die clubs in het eerste vijftal kwamen, waren er 21 zonder eerdere speelminuten in het voorafgaande seizoen. De mediaan bij hun nieuwe club was 1.219 clubminuten. Een grotendeels gelijk gebleven speler kan een nieuwe werkgever dus zichtbaar beter maken. Tegelijk daalde de gezamenlijke kas van de 39 kleinste clubs van € 20.459.314,00 tot € 8.247.453,00.

In J is een automatische verhoging op basis van geheime biedingen verwijderd. Alternatieven blijven beschikbaar tot de persoonlijke keuze en worden opnieuw financieel beoordeeld. De externe werkgevers vergelijken gelijktijdige voorstellen eerst en reserveren bij de jaarovergang alleen doorlopende en vernieuwde lonen. Een leerling telt vóór het eerste contract niet als een prof die de vacature al bezet. Bij geraamde bekerinkomsten weegt de bekende loting mee. Voor de rol van elk mechanisme en het onderscheid tussen begroting, betaald bedrag en geregistreerde spelers staan de gerichte controles in de afzonderlijke hoofdstukken.

## Controle na vijf seizoenen in proef J

De opening van het zesde seizoen legde een fout in de beoordeling van concurrerende buitenlandse voorstellen bloot. Twee vervallen loonbiedingen konden steeds naar elkaar verwijzen wanneer de speler opnieuw zijn alternatieven beoordeelde. De toets van een bestaand contractvoorstel vraagt nu geen reactie op een al te laag bod. Met dezelfde eerder vastgelopen situatie van Ondřej Novák kwam de carrière in de proef tot op dag 14. Verder gebruikte de begroting van een herstartende club zonder inschrijving geen veto voor het huidige contractjaar. Bij een aanvraag voor een enkel seizoen kon de financiële toets daardoor vervallen. Het mogelijke nettoresultaat van een tijdige inschrijving wordt nu afzonderlijk berekend. Inschrijving en beoordeling gebruiken dezelfde termijn.

## Controle na acht seizoenen in proef K

De kasraming bij de start van een nieuwe selectie kon het eerste tekengeld dragen terwijl de dag erna geen geld voor de licentie meer over was. Dit is nagegaan bij Heist en Dunkerque. Op de bewaarde vijfde jaarafsluiting zijn de eerste veertien marktdagen opnieuw verwerkt. Bij de drie herstartende clubs daalden de directe kosten van € 23.000,00 naar € 13.000,00, maar stegen de vaste jaarlonen van € 89.284,00 naar € 96.304,00. Ook het uitblijven van een verkoop bij een andere club had gevolgen. Die twee weken maken geen deel uit van de loopbaan van tien seizoenen.

## Technische controle

De 2.42M-export telt 535 bestanden met index.html in de hoofdmap. De grootste module is ui/game.js met 2.677.144 bytes. De gecontroleerde export heeft SHA-256 `5e5c2ac53d772a70a1df0603f6fd971289137fb7910be3252e424f730e75871f`. De wereldworker begint met `4d8eba5e4f2e` en de wedstrijdworker met `85449a252508`.

De installatiecontrole gebruikt 18 Python-tests, 596 Node-tests en de browsercontrole op de uitgepakte site. De extra browserproeven omvatten onder meer tests/upgrade.py met de oude 2.41-export, owner_office.py, coach_owner.py, heritage42.py, sponsors42.py, finance_plan.py, player_dialogue.py, international42.py, richting42.py en mobile.py. Gebruik voor de vergelijking tussen oude en nieuwe builds de dist/site-map van elke bijbehorende checkout. De proeflezer haalt de modulevolgorde daar op uit src/bundles.json.

### Vorige builds

Onderstaande controles en hash horen bij de eerste meetversie 6ec28b8. De aangepaste bouw heeft als ZIP-controlewaarde `4f9f9566463b9f055f893c1e135c1ff18b3cbeed13e249feb66983e2e6361867`. De controles op deze tweede bouw zijn op het moment van dit herstelpunt nog bezig. Het aparte tussenverslag geeft de teststand. De twee bouwversies mogen niet in dezelfde carrièreproef worden gecombineerd.

### Eerste meetversie

De releasecontrole van de uitgepakte 2.42-ZIP slaagde met 18 Python-tests, 365 Node-tests en de browsercontrole van alle spelvormen, offlinegebruik en een subpad. De aparte updateproef op dezelfde webomgeving hervatte een offline duel en bewaarde alle geregistreerde uitslagen bij import van een back-up van 2.41. Een extra mobiele proef doorliep onder meer de planning, de transfermarkt, de opstellingseditor, het oefenveld en een wedstrijd. De Galaxy A36-weergave in Chromium gebruikte 384 × 832 en 832 × 384 CSS-pixels. Op die afmetingen was er geen horizontale overloop of afgekapt label in de planningscontrole. Dit was browseremulatie. Een fysiek toestel is niet getest.

Een eerste test van trainerroulatie trof een selectie zonder de vereiste jonge reserve. De proef bevat nu expliciet een speler van 19 en een speler van 30 en controleert weer beide trainersvoorkeuren. De marktproef controleert het enkelvoud en meervoud van ‘bekende kandidaat’. De mobiele dialoogproef wacht na hervatten op het persoonlijk akkoord en de actieve verzendknop. De versie met die controles doorliep verlengen, bedenktijd, een tegenvoorstel, een belofte en een bod op een vrije speler. Bij de afzonderlijke huurproef werd alleen de geaccepteerde overeenkomst na herladen teruggevonden, het alternatieve bod bleef een berekening.

De ZIP bevat 535 bestanden met `index.html` in de hoofdmap. Het grootste bestand is 2.404.287 bytes. De gecontroleerde [Direct Upload-limieten](https://developers.cloudflare.com/pages/get-started/direct-upload/) bij slepen en neerzetten bedragen 1.000 bestanden en 25 MiB per bestand. SHA-256 van deze export is `4d45a7d98a8382aa225b8a93356bbb80e0bb04d1b8706fb18203057be7e14b90`.

## Latere controle van contracten, biedingen en bedragen

In de laatste prijsproef is de eerdere transferprijsband vervangen door een zelfstandige onderhandeling. De details, proeven en beperkingen staan in [bedragen](bedragen-2.42.md), [clausules](clausules-2.42.md) en [interesse over de grens](wereldcontacten-2.42.md). Een toezegging over een sportieve stap blijft gescheiden van alle financiële bedragen. De laatste browserproef wacht na de handtekening tot het opslaan is afgerond. Een eerdere tik op het nog niet beschikbare overzicht werd genegeerd.

De distributie met 535 bestanden is na deze wijzigingen gecontroleerd met 18 Python-tests, 691 speltests, de browsercontrole en de test van een uitgepakte ZIP. De twee mislukte vergelijkingsproeven voor de waarde van een ongewijzigd contractpakket zijn hersteld in de spelcode. De oorspronkelijke vergelijkingen zijn gehandhaafd. De nieuwe controle vergelijkt ook de precieze afgesproken som bij degradatie. Alle meetgegevens voor de tien seizoenen horen bij startwaarde 23901, worker `31e0db3e892e16ee7ec21cc8d03be9a89f9ecda2700bae6ab2e887d2e222693c`. De wedstrijdcode voor de rekenprocessen en de reguliere wedstrijdduur zijn gelijk gebleven tijdens deze prijsproef.

## Inzetbare wissels en continuïteit

Zie [de selectieplanning en de beoordeling van het transferverbod](wissels-2.42.md) voor de aanvullende controle van 2.42T. De planning staat los van de registratie en de wedstrijdmotor.

## Inzetbaarheid bij nieuw contact en na de zomer

De aanvullende [medische controles](letsel-2.42.md) beschrijven wanneer een speler die verder speelde alsnog kan uitvallen en wanneer een buitenlandse club het herstel begeleidt.

## Het beschikbare geld verdelen en de laatste contractdag

In 2.42V komt ook de beoogde bezetting van de bank terug bij de verdeling van de kas en de wekelijkse loonruimte. De [toelichting bij de wissels](wissels-2.42.md) beschrijft de afweging tussen één dure speler en verschillende betaalbare spelers, de datum waarop een international terug moet zijn, de registratie van tactische wissels en het uitgestelde verlengingsgesprek bij een onuitvoerbaar bod.
