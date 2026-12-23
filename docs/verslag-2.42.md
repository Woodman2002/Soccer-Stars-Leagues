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

## Verdieping

- [Contracten, scouting, jeugdonderhandelingen en ambities](contracten-2.42.md) beschrijft de belangen van de drie partijen en de vergelijking met ongewijzigde startselecties.
- [Spelersontwikkeling, opleidingen en de startmarkt](ontwikkeling-2.42.md) scheidt de instroom van het effect van latere training. Een carrièreproef met vooraf vastgelegde minuten is een afzonderlijke gevoeligheidsmeting.
- [Begrotingen en huur](financien-2.42.md) laat zien hoe een koopverplichting, een aflopende huur en meerdere dure seizoenen verschillend doorwerken.

De spelcode gebruikt de indeling naar beginkwaliteit en de grenzen 70, 80, 85, 90, 93 en 95 nergens om uitkomsten bij te sturen. De analyse gebruikt ze om groepen te vergelijken. Er is geen wijziging aan de wedstrijdfysica, de klok of het schotonderzoek van de trainer. De bestaande vergelijkingen voor gespeelde en gesimuleerde wedstrijden, de trainerpool, arbeidsvoorwaarden, ontslag, interim en pensioen blijven van toepassing.

## Meetmethode

De vijf gekozen startwaarden zijn 23901, 24211, 24223, 24237 en 24251. De normale carrière begint bij c0. De vaste klokinstelling `--half 20` geeft twee helften van 120 seconden. Een wedstrijdworker voert de bestaande wedstrijden uit. De carrière verwerkt de uitkomsten op kalendervolgorde. De opdracht stopt per wereld na de tiende financiële en sportieve jaarovergang op dag 0 van jaar 11. De eerdere korte technische proef telt niet mee.

```bash
node tools/simulate.mjs --seed 23901 --seasons 10 --half 20 --workers 1 --audit --decisions
python3 tools/club-report.py dist/verslag 2.42=dist/sim-23901-20
python3 tools/decision-report.py dist/verslag 2.42=dist/sim-23901-20
node tools/generation-audit.mjs --out dist/verslag dist/sim-23901-20
```

Per versie is een afzonderlijke werkmap nodig. `--resume` gebruikt dezelfde Node-versie en de hashes van de spelworkers. Voor de controle van de oude startwereld accepteert `--initial` een vertrouwd, lokaal met Node V8 opgeslagen object met de ongewijzigde wereld in veld `w`, seizoen 1, dag 0. De testregistratie gebruikt geen trekkingen uit het spel. Een test met en zonder registratie vergelijkt alle velden van de carrière na de eerste onderhandelingen.

- Openingsvergelijkingen volgen de club-ID. De deadline is direct na de verwerking van dag 26. De aparte dag 28 kan al wedstrijden bevatten. Het laatste wedstrijdmoment, de afgerekende kas en de volgende opening staan apart. Een wachtcompetitie staat onder niveau 5.
- De basis in de vergelijkende tabellen is de hoogste vijf aanwezige ratings. Het gemiddelde van de werkelijk opgestelde vijf, hun effectieve kwaliteit en de beschikbare reserves komen uit de wedstrijdregistratie. Bij minder dan vijf spelers blijft het veld voor een volledig vijftal leeg. Bij een herstel over een tekort heen zijn alleen de twee bekende eindpunten gemeten. In de gebeurtenistabel staan gelijktijdige oorzaken samen. De proef scheidt waarneming van een verondersteld alternatief.
- Het groepenbestand telt alleen meetbare paren mee in de gemiddelde verandering. Het toont daarnaast het oorspronkelijke aantal clubs. De diepste terugval is ten opzichte van een eerder hoogtepunt. De herstelduur loopt vanaf de eerste zwakkere opening. De stroomtabel vergelijkt de speelclub op twee meetmomenten. Tussentijdse overstappen staan in de gebeurtenisbestanden. Geldbedragen in de onderliggende registraties staan in duizenden euro's.
- De generatiemeting telt profs inclusief vrije spelers per unieke ID. De grenscontrole onderscheidt toetreding, een stijgende of dalende bestaande speler en vertrek uit de groep. Een wisseling van werkgever op zich telt nergens als nieuwe topper. Een waargenomen piek is de hoogste waarneming tot nu toe. Veel laat ingestroomde spelers hebben hun loopbaan na tien seizoenen nog lang niet voltooid.

## Technische controle

De releasecontrole van de uitgepakte 2.42-ZIP slaagde met 18 Python-tests, 365 Node-tests en de browsercontrole van alle spelvormen, offlinegebruik en een subpad. De aparte updateproef op dezelfde webomgeving hervatte een offline duel en bewaarde alle geregistreerde uitslagen bij import van een back-up van 2.41. Een extra mobiele proef doorliep onder meer de planning, de transfermarkt, de opstellingseditor, het oefenveld en een wedstrijd. De Galaxy A36-weergave in Chromium gebruikte 384 × 832 en 832 × 384 CSS-pixels. Op die afmetingen was er geen horizontale overloop of afgekapt label in de planningscontrole. Dit was browseremulatie. Een fysiek toestel is niet getest.

Een eerste test van trainerroulatie trof een selectie zonder de vereiste jonge reserve. De proef bevat nu expliciet een speler van 19 en een speler van 30 en controleert weer beide trainersvoorkeuren. De marktproef controleert het enkelvoud en meervoud van ‘bekende kandidaat’. De mobiele dialoogproef wacht na hervatten op het persoonlijk akkoord en de actieve verzendknop. De versie met die controles doorliep verlengen, bedenktijd, een tegenvoorstel, een belofte en een bod op een vrije speler. Bij de afzonderlijke huurproef werd alleen de geaccepteerde overeenkomst na herladen teruggevonden, het alternatieve bod bleef een berekening.

De ZIP bevat 535 bestanden met `index.html` in de hoofdmap. Het grootste bestand is 2.404.287 bytes. De gecontroleerde [Direct Upload-limieten](https://developers.cloudflare.com/pages/get-started/direct-upload/) bij slepen en neerzetten bedragen 1.000 bestanden en 25 MiB per bestand. SHA-256 van deze export is `4d45a7d98a8382aa225b8a93356bbb80e0bb04d1b8706fb18203057be7e14b90`.
