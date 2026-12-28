# Wat is een speler waard voor déze club?

### Waarde, vraagprijs, bod en contract

De geschatte waarde geeft een indicatie bij het zoeken. De informatie van een scout kan onjuist zijn. Leeftijd, contractduur, eerdere prestaties, belangstelling, vergelijkbare verkopen en de medische geschiedenis kunnen de schatting veranderen. Een nieuwe overeenkomst kan meteen een andere waardering opleveren. Daardoor zegt de waarde die je ná een transfer ziet weinig over de verhouding tussen de prijs en de schatting vooraf.

De verkopende club weegt mee wat vervanging kost, wie al klaarstaat, hoe lang ze het loon nog verschuldigd is, hoeveel speeltijd ze kan bieden en hoe dringend ze geld nodig heeft. Bij langdurige uitval tellen resterende inzetbaarheid en doorbetaling mee. Bij een grote achterstand kan zelfs afstand doen zonder vergoeding aantrekkelijk zijn. Een werkgever die iemand hard nodig heeft kan vasthouden aan een hoge prijs of het gesprek afbreken. De gebruiker kan zelf een prijs publiceren, ook nul.

De koper schat zelfstandig in wat hij kan uitgeven en voor welke speler hij zo ver zou gaan. Zijn staf ziet alleen de eigen schatting van een blessure. Bij de inschatting van waarde voor de ploeg tellen inzetbaarheid, verwachte rol, een naderend vertrek, alternatieven, tactiek en inschatting van groei mee. Een rijke club met een vacature kan bereid zijn veel van haar beschikbare middelen in een jonge opvolger te steken. Een andere club kan precies dezelfde speler overslaan. De nieuwe beoordeling vervangt ook de oude begrenzing voor een buitenlandse koper, die maximaal zijn eigen waardeschatting maal een factor kleiner dan twee kon overwegen.

### Bieden en reageren

Vroeger zat de eerste inzet van een club uit de acht landen dicht bij het laagste van de gevraagde prijs en het aankoopbudget. De buitenlandse koper koos een bedrag tussen 78 en 100% van de vraag. Nu gebruiken de kopers dezelfde afweging. Hoe geduldig is de directie, hoeveel plaatsen wachten op invulling, hoe verhoudt het toekomstige loon zich tot de middelen, is de speler aangeboden en hoeveel contract resteert? Zichtbare belangstelling kan een koper die snel wil handelen ertoe brengen al bij de opening extra te bieden. Een volger doet daarmee nog steeds geen bod.

Voor een serieuze tegenvraag vraagt de verkoper zich af wat een ander uitvoerbaar voorstel oplevert. Er is een verschil tussen direct ontvangen en betaling in termijnen. Bij de binnenlandse afhandeling worden eerst de aanbiedingen afzonderlijk getoetst op werkgever, speler, financiën en geldigheid. Een hogere vraag kan de koper laten afhaken. De koper krijgt geen toegang tot de loonstrook of het budget van de concurrent. Een toezegging om mee te werken aan een stap hoger kan een verkoper soepeler maken. Ook bij buitenlandse verkoop wegen eerdere uitvoerbare biedingen mee bij een nieuwe vraagprijs. Bij gelijktijdige voorstellen kan er direct beslist worden. Geen bieder heeft recht op een extra ronde.

De speler houdt zijn eigen stem. Een hoger bedrag voor zijn werkgever verhoogt zijn eigen loon niet. Hij kan een sportief aantrekkelijker baan kiezen of een voorstel weigeren. Een clausule regelt onder welke voorwaarden de huidige werkgever toestemming geeft. De keuze van de speler, de financiering en de inschrijving blijven afzonderlijke beslissingen.

### Vier controles met dezelfde uitgangssituatie

- Bij dezelfde speler en een vraag van € 4.278.000 opent een voorzichtig bestuur met € 979.000. Een ambitieus bestuur met een krappe selectie komt op € 3.791.000 en met een extra geïnteresseerde club op € 8.593.000. De laatste club volgt hem in dit experiment alleen.
- In de andere proef is er wel een tweede uitvoerbaar bod. Voor Endri Leka gaan twee clubs in gesprek met Ajax. De eerste biedt € 2.748.000 en de tweede € 4.248.000. Ajax vraagt de eerste club € 4.549.000. Die club gaat akkoord en Leka tekent. Dezelfde wereld met omgedraaide indieningsvolgorde geeft dezelfde uitkomst. Bij onvoldoende kas van de tweede bieder of een verlopen tweede voorstel blijft die tegenvraag uit.
- Alleen het veranderen van het waarderingssignaal met een factor drie verandert in de controle het gevraagde loon, de persoonlijke ondergrens, het openingsloon, het aankoopbudget en het openingsbod bij dezelfde vraagprijs geen van alle. Andere informatie over prestaties of beschikbaarheid kan wél gevolgen hebben.
- Een geschatte herstelduur van veertig dagen verlaagt de biedruimte in de blessureproef. Zonder aangepast medisch rapport blijft de koper dezelfde inschatting maken, ook wanneer de verkoper al weet dat het herstel zestig dagen duurt.

Deze gecontroleerde situaties uit `tests/biedruimte42.test.mjs` zijn geen uitkomsten van de tienseizoenencarrière. De proef wijzigt scenario-eigenschappen in het geheugen. Voor de echte carrière onderscheidt `tools/decision-audit.mjs` een verkende prijs, een voorstel aan de speler, een ingediend bod, een tegenvraag en een ondertekening. Het meetprogramma bewaart de referentie vlak voor het tekenen. De oudere teller bij registratie observeert de waarde ná het tekenen. Alle bedragen in de speladministratie blijven in duizenden euro's opgeslagen. Op het scherm vervalt het overbodige achtervoegsel bij hele euro's. Echte centen blijven zichtbaar en bestaande Nederlandse invoer blijft geldig.

### Contracten onderling blijven vergelijken

Een aanvullend voorcontract kan de looneis bij verlenging verhogen. Een eerder voorstel mag daardoor aantrekkelijker lijken. De maatstaf voor het vergelijken van precies dezelfde afspraken blijft gelijk. De controles in `compare-renew42.test.mjs` vonden een tweede invloed via de degradatieclausule. Nu tellen het eigen weekloon en het eigen tekengeld buiten de actuele concurrerende biedronde mee voor de inschatting van de waarde van de clausule. De onderhandeling houdt wel rekening met de werkelijke andere mogelijkheden.
