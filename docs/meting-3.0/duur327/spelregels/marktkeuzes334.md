# Welke huuropties overwegen de clubs zelf?

**In de tien nieuwe proeven kozen clubs zelf voor een koopplicht bij een titel, een koopplicht bij één gespeelde wedstrijd en een gedeeltelijk of volledig voorschot.** De keuze voor een voorschot kan achterstallig loon helpen betalen. Een waarborg blijft geblokkeerd. Ook na bewaren en laden kan de verhuurder het voorstel weigeren. De brede opdrachten 12-03, H-M15 en 40-03 blijven open voor de overige vergelijkingen hieronder.

## Versie en herhaling

De uitgangsversie 3.0 had rekenkern `28a89cf1`, bediening `649a9d60` en Pages-ZIP `b1d94b1f`. De [tien nieuwe proeven](../../../../tests/marktkeuzes334.test.mjs) slaagden samen met rekenkern `dc51b0a8` en bediening `4a049bcd`. De korte codes zijn de eerste acht tekens van de SHA-256 van het bestand.

```sh
SSL_SITE=../scratch/controle327/zeker335/dist/site SSL_MARKET_BENCH=1 node --test tests/marktkeuzes334.test.mjs
```

Laat `SSL_SITE` weg voor de opgebouwde versie in `dist/site`. Laat `SSL_MARKET_BENCH` weg om de tijdmeting over te slaan. De proeven wisselen de beslisser bij dezelfde club in een kopie van dezelfde spelwereld. De trainer, financiën en spelers blijven daarbij gelijk. Het zijn gerichte voorvallen met overgeslagen kalenderdagen. Er is geen volledig seizoen gespeeld. Een gekozen club als contact geeft alle spelers van die club mee. De zoekronde kiest zelf met wie ze praat, wat ze biedt en of ze doorgaat. Dat zegt nog niets over de kans dat de club in een open wereld juist deze tegenpartij vindt.

## Wie ziet welke prijs?

Bij de [openbare verhuur van Rúnar Skúlason](../../../../tests/marktkeuzes334.test.mjs#L322) zag Everton een rapport met 83% informatie. Het rapport wees op ruim € 10.300 per week. Op de openbare kaart stond het afgesproken loon van € 8.700 per week en een huursom van € 318.000 bij volledige loonovername zonder koopoptie. De eerste AI-rangschikking gebruikte voorheen ook bij een advertentie de loonschatting. De [zoekronde](../../../../src/world/deals/verhuur.js) gebruikt nu na de sportieve selectie de openbare huursom voor deze twee clubs plus het loon over de resterende weken. Bij een privécontact blijft het rapport de eerste bron. Als een club alleen een volledig door de verhuurder betaalde huur kan onderzoeken, vergelijkt ze de sportieve mogelijkheden daarvan. Everton sprak in de vrije rangschikking met drie andere spelers. De advertentie koopt dus geen plaats in de gesprekken.

Van 1.059 namen van andere clubs leverden 1.056 een openbare standaardprijs op. De rechtstreeks berekende prijs en het loon kwamen voor alle 1.056 overeen. Bij 349 van de 1.059 namen gaf een losse berekening zonder beide clubs een andere huursom. Een kaart met koopoptie kan ook duurder zijn. De prijs zonder optie is geen toezegging van de speler of de verhuurder.

| Vergelijking voor Everton | Alleen rapport | Zonder de clubs | Standaardprijs met beide clubs | Kaart met koopoptie |
|---|---:|---:|---:|---:|
| 51 namen met sportieve belangstelling | 0,13 ms | 0,03 ms | 1,93 ms | 12,90 ms |
| Alle 1.059 namen | 3,87 ms | 0,37 ms | 44,37 ms | 229,66 ms |

Mediaan van vijf metingen na een opwarmronde met telkens een nieuwe tijdelijke verzameling clubgegevens. Dit is de tijd voor de genoemde berekening op deze machine. De verdere onderhandelingen en het verwerken van een hele speldag vallen daarbuiten.

## Wanneer telt de koopplicht mee?

Op startwaarde 23901, dag 26, bespreekt Everton uit divisie 2 een huur bij Chelsea. De [vergelijking bij dezelfde speler](../../../../tests/marktkeuzes334.test.mjs#L151) voegt een andere betaaltermijn van € 1.200.000 toe op dag 1 van het volgende seizoen. In de uitgangsversie kon een lage koopbereidheid ertoe leiden dat de club bij het wegen van de betalingsdruk de kans op één optreden op nul zette. De verwachte inzet was wel positief. Ook de titel en een Europees ticket telden hier voor nul. De drie controles op dit risico, de definitieve uitslag en de bekerplaats faalden op de oorspronkelijke rekenkern.

| Voorwaarde bij hetzelfde spelersdossier | Vooraf op de nieuwe rekenkern |
|---|---:|
| Minstens één officieel optreden | 93,77% |
| Minstens twaalf officiële optredens | Minder dan 0,001% |
| Titel in de eigen divisie | 11,65% |
| Europees ticket | 2,95% |

Dit zijn interne verwachtingen. De [sportieve berekening](../../../../src/world/loans/koopkans.js) bepaalt geen uitslag. Bij één optreden is er in dit voorbeeld € 1.159.250 te weinig ruimte voor de toekomstige betaling. Het risico drukt nu de waardering. De club kan de verplichting nog steeds aangaan. [Titel en Europees ticket](../../../../tests/marktkeuzes334.test.mjs#L395) worden apart beoordeeld. Bij [één resterende plaats](../../../../tests/marktkeuzes334.test.mjs#L411) is ook getest of de bekerwinnaar al een plaats heeft. Daarvoor kregen enkele hoger geëindigde clubs in de proef een licentieweigering.

**Hetzelfde contract bij drie beslissers.** In de [proef met Chelsea en Everton](../../../../tests/marktkeuzes334.test.mjs#L240) handelen eerst beide clubs zelf. Daarna beantwoordt de gebruiker het verzoek voor Chelsea. Ten slotte vraagt de gebruiker als Everton om dezelfde voorwaarden. Alle drie leveren € 703.000 huursom, 0% van het loon voor Everton, een doel van 6% speeltijd en € 3.803.000 koopsom na één officieel optreden op. Ook de ingangsdag, rechten, het latere loon en beide kassen komen overeen. Op dag 26 kan Chelsea nog weigeren. Na die dag, bij een lege kas van Everton of bij een tweede poging na akkoord volgt geen nieuwe betaling.

De proef voert de wedstrijdklok en opstelling in bij de gewone speelminutenregistratie. Een oefenwedstrijd telt niet mee. Na een ongebruikte reserveplaats gaat de speler terug. Na een officieel optreden volgt eenmaal de aankoop bij de afrekening. De ingevoerde opstelling bewijst geen spontane keuze van de wedstrijdcoach.

**Een titel als voorwaarde.** In de [proef met Inter en Leeds](../../../../tests/marktkeuzes334.test.mjs#L433) heeft Inter al de opdracht om eerste te worden. Zonder uitval huurt de club niemand uit dit aanbod. Bij negen dagen uitval van Alessandro Parisi kiest ze Taiwo Akinola, 50% loon, een huursom van € 314.000 en een aankoop voor € 1.901.000 bij de titel. De gewone afrekening krijgt vervolgens in afzonderlijke kopieën plaats één en plaats twee. Alleen in de eerste kopie volgt de aankoop. In de oude zoekronde ontbrak de titel als zelfstandig voorstel.

## Voorschot, waarborg en bedenktijd

Voorheen kende de automatische keuze wel een waarborg en geen voorschot. De [vergelijking bij € 1.250.000 onbetaald loon](../../../../tests/marktkeuzes334.test.mjs#L179) begint met een gekozen titelvoorwaarde en vier afspraken. Een half of volledig voorschot helpt de lonen meteen betalen. Een half of volledig depot blijft vaststaan. Bij de eindafrekening hangt de netto prijs in alle vier de varianten af van dezelfde eindrang. Het bedrag van een voorschot kan dus terugbetaald moeten worden.

In de [proef met twee zelfstandig handelende clubs](../../../../tests/marktkeuzes334.test.mjs#L484) verschuift een deel van Chelsea's geld naar een echte open ontvangst op dag 125. De loonafrekening op dag 25 beloopt € 1.731.133. De voorzichtige jaarverwachting blijft positief. Er is die dag nog geen bod. Na de eerdere contacten kiest Everton op dag 26 zelf de speler, de huur en de betaalvorm.

| Latere ontvangst | Nog te betalen loon | Huursom | Koopsom | Vooruitbetaald |
|---|---:|---:|---:|---:|
| € 4.500.000 | € 431.090 | € 129.000 | € 3.803.000 | € 1.902.000 |
| € 6.500.000 | € 1.731.133 | € 129.000 | € 3.478.000 | € 3.478.000 |

Beide keren kan Chelsea het resterende loon betalen. Op dag 125 komt de verschoven ontvangst binnen. Zonder officieel optreden volgt teruggave van de speler en het voorschot. Na herhaalde afrekening blijft alleen de huur betaald. Beide varianten eindigen met hetzelfde saldo per club.

**Zelf antwoorden na laden.** Bij [Chelsea onder eigen beheer](../../../../tests/marktkeuzes334.test.mjs#L525) is er geen openbare verhuuradvertentie. Everton kent de speler, dient al op dag 25 een verzoek in en geeft Chelsea tot en met dag 26. Het zijn andere voorstellen dan in de tabel. De halve vooruitbetaling is € 2.143.000 op € 4.286.000. De volledige vooruitbetaling is € 4.059.000. De proef schrijft en leest het echte reservebestand voor en na tekenen. Ze vergelijkt de aanvraag, de loonachterstand, de kassen en het contract. Weigeren of laten verlopen verandert geen kas of spelerslijst. Aanvaarden op de laatste dag boekt eenmaal. Opnieuw aanvaarden lukt ook na laden niet.

Voor beide vormen weigeren de antwoordcontrole en de controle van de opgeslagen wereld zes afwijkingen. Getest zijn een ontbrekende zekerheid in de vorm van `none`, een onbekende vorm, € 1.000 meer of minder voorschot, € 1.000 extra depot en € 1.000 extra uitgestelde betaling. Het geldige verzoek blijft bereikbaar. Dit toetst de opgeslagen gegevens en de spelregels. Het openen en bedienen van deze verzoeken op een telefoon is hiermee nog niet nagegaan.

## Buitenlandse verhuur

Bij [Inter op startwaarde 327](../../../../tests/marktkeuzes334.test.mjs#L24) zoekt de Belgische werkgever zelf een speler zonder aangereikte naam of club. Voor Bruno Araújo zijn de huursom van € 1.007.000, de helft van het loon en de beslisdag 3 gelijk bij eigen beheer en AI-beheer. Een direct voorstel van de gebruiker in de omgekeerde richting van contact levert dezelfde voorwaarden. Een afwijzing, een verstreken termijn of onvoldoende geld bij afwikkeling geeft geen overgang. De loonlasten, de terugkeer, de herhaalde verwerking en de jaarafsluiting zijn vergeleken. Voor Inter is uitsluitend bij de laatste looncontrole het nog ontbrekende bedrag aangevuld. De proef slaat ook kaartverkoop en tv-geld over en doet geen uitspraak over de financiële gezondheid van Inter.

## Reikwijdte van 12-03, H-M15 en 40-03

De [eerdere inventarisatie](README.md) en de bestaande tests hieronder zijn gelezen. Alleen de tien proeven hierboven zijn in deze controle samen gedraaid.

| Route | Beschikbaar bewijs | Wat de vergelijking nog niet aantoont |
|---|---|---|
| Zelf een speler aanbieden | AI-advertenties, inkomende aanvragen, [bedenktijd](../reactie/bedenktijd.md), [terugbetaling vóór de eerste speelkans](../reactie/waarborg334.md) en de Belgische aanvraag hierboven | Een actief gericht uitgaand verhuurvoorstel door een AI-verhuurder is een andere stap dan adverteren of antwoorden. Die stap is hier niet aangetoond. |
| Samenwerking, tips en relaties | [Reactietermijn, opvolging en herstel na verandering](../reactie/partner334.md), [afwijzen, verlengen en stoppen](../../../../tests/clubpartners49.test.mjs) | Het langetermijneffect op de hoeveelheid gehuurde spelers volgt niet uit een enkel voorstel. |
| Kopen en verkopen | [Open prijs en eerste bod](../../../../tests/verkoopbod49.test.mjs), [laag bod](../../../../tests/laagbod49.test.mjs) en [eerst verkopen](../../../../tests/eerstverkopen49.test.mjs) | De AI probeert één voorwaardelijke aankoop tegelijk. De gebruiker kan meer spelers benaderen. Een gelijke betaaltoets bewijst geen gelijke keuze bij meerdere gelijktijdige voorstellen. |
| Vrije speler en voorcontract | [Beslisdag en betaling](../../../../tests/free-clock42.test.mjs), [zoekronde](../../../../tests/precontract-search42.test.mjs) en [toezegging bij een voorcontract](../../../../tests/voorcontractbelofte49.test.mjs) | De afzonderlijke voorbeelden dekken niet elke combinatie van concurrerend bod, uitstel en wisseling van werkgever. |
| Verlenging en gesprek | [Spelersbeloften](../../../../tests/spelersbelofte49.test.mjs) en [clausulebedragen](../../../../tests/clausulebedragen42.test.mjs) | Een premie opnemen in een bod en die premie als argument gebruiken zijn afzonderlijke keuzes. |

**Vervolgcontrole voor het gesprek.** In een losse vergelijking op rekenkern `dc51b0a8` reageerde Nélson Oliveira bij Marítimo (startwaarde 23901, `c254`, `p9wjt0i-4`) op een verlenging van drie seizoenen met zijn huidige rol. Bij € 1.225 vast per week, € 540 wedstrijdpremie en € 930 doelpuntenpremie vroeg hij met het algemene argument € 1.375 terug. Met het specifieke premieargument vroeg hij € 1.350 terug. De gewone gespreksfunctie en de AI-gespreksfunctie gaven per argument dezelfde tegenvraag. De [automatische opening](../../../../src/world/deals/contractverlenging.js) kiest dit specifieke [premieargument](../../../../src/world/player-dialogue.js) zelf nog niet. Een rechtstreeks bod zonder gesprek kreeg in dit voorbeeld óók € 1.350 terug. Dat toont een verschil in het gesprek aan. Een aantoonbaar financieel nadeel tegenover de directe route of een misgelopen contract volgt daar nog niet uit.
