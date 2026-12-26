# Een bod tussen de transferperiodes

## Wanneer ziet de koper de premie?

Een betaalde transfer met een latere overstap en een voorcontract met een speler die binnenkort uit contract loopt zijn verschillende afspraken.

Bij een betaalde transfer staan de vaste transfersom en het tekengeld vanaf de handtekening in depot. Het loon bij de nieuwe club gaat in bij aansluiting. Spreken de clubs daarnaast een premie bij promotie van de koper af, dan staat het volledige bedrag vanaf ondertekening als risico bij de koper. Ook bij het beoordelen van de volgende kandidaat. De aparte risicopost verlaagt het kassaldo niet. De verkoper kan de premie nog niet uitgeven.

Op de dag van aansluiting verdwijnt de reservering voor de transfer uit het register. De voorwaardelijke betaling staat dan één keer bij de facturen. Bij annulering vervalt de premie en komt het depot vrij. De definitieve indeling bij de jaarovergang bepaalt of de premie verschuldigd is. Een nieuwe trainer, de speelminuten van de speler en de datum van zijn debuut veranderen de bestaande afspraak tussen de clubs niet.

### Onderhandelen

De computerclub beoordeelt eerst een bod zonder promotiepremie. Ze kan de verkoper een deel van de mogelijke opbrengst van promotie bieden in ruil voor een lagere vaste som. Ze betrekt haar eigen waardering van de speler, het tegenvoorstel, financiële reserves, ambities en risicobereidheid bij die afweging. Bij een door de gebruiker gepubliceerde vraagprijs kan de club een lager openingsbod aanvullen met een premie. De gebruiker beoordeelt dat pakket zelf.

Beide clubs kunnen de sportieve kans op promotie inschatten uit de openbare reputatie, de competitie en de resultaten. Zodra de eindstand en de beslissingswedstrijd bekend zijn, telt de feitelijke sportieve uitkomst. Een later licentiebesluit kan de indeling nog wijzigen. Wie sportief al is gepromoveerd moet in de afweging over een nieuw bod de hele premie tegenover de besparing zetten. Er geldt geen vaste verhouding tot de marktwaarde of de transfersom. De gebruiker houdt de mogelijkheid om zelf een bedrag af te spreken.

## Van belangstelling naar een voorcontract

Een eerder gesprek met een speler van een externe werkgever onder voorbehoud van contractafloop is nog geen bindend aanbod voor het volgende seizoen. Gaat de speler nadenken over een voorcontract, dan kan zijn zaakwaarnemer eerdere gegadigden op de hoogte brengen. De melding onthult geen andere bieders of bedragen. Iedere club beslist zelf of zij een bod wil doen. Zij moet hetzelfde onderzoek naar de rol, voorwaarden en betaalbaarheid doorlopen.

Een aanbod van een andere partij levert geen extra beslisdag op. De speler kan direct tekenen. Bij een lopende bedenktijd kan een computerclub reageren op een eerder gesprek, ook zonder aanvullend scoutingsrapport. De trainer of eigenaar met datzelfde eerdere contact krijgt een melding. Bij het uitbrengen van een voorcontract vervalt het eigen eerdere voorbehoud. Directe transfers, huur, een aangeboden verlenging en het tijdelijk afzien van een akkoord blijven afhankelijk van de betrokken partijen en het moment in het seizoen.

## Controles

- `tests/clausulebedragen42.test.mjs` vergelijkt een volgend bod met en zonder eerdere premie. De test bewaart de ondertekende transfer, herlaadt, annuleert of laat de speler aansluiten en controleert de afrekening.
- `tests/payment-choice42.test.mjs` toetst onder meer een identiek openingsbod, een tegenvraag, een afkoopprijs, betalingsruimte, risico en de uitkomst van een play-off.
- `tests/expiring-callback42.test.mjs` controleert een eerdere voorwaardelijke inschrijving met een club binnen en een werkgever buiten de acht landen. Dezelfde speler wordt bekeken als trainer en als eigenaar. Een ingetrokken bod, een verkeerd seizoen en een inmiddels andere werkgever leveren geen uitnodiging via dat oude dossier op.

## Wie heeft al een rol afgesproken?

De voorstelling van het volgende seizoen volgt per speler de getekende afspraak. De koper kent na ondertekening zowel het loon als de rol. Hij blijft voor de kwaliteiten van een aanwinst aangewezen op de scouting. Iemand die pas in het volgende venster komt kan vandaag geen geblesseerde speler vervangen.

Een speler die na huur terugkeert, telt bij zijn werkgever mee met de daar geldende rol. Bij een bindende koop telt hij bij de koper met de nieuw afgesproken rol. Bij een open optie blijft het onzeker of er een permanente overstap komt. De prognose rekent de speler in dat geval tot de terugkerende spelers bij zijn contractclub. De echte registratie blijft tot aan de overdracht ongewijzigd.

De werkgever kan nog altijd verschillende spelers een grote rol aanbieden. De speler weegt bij zo'n aanbod mee hoeveel vertrouwen hij heeft in de toezeggingen en hoeveel speeltijd anderen op dat moment al verwachten. De computer en de gebruiker beslissen zelf over een bod. De belofte verandert geen opstelling of wedstrijdresultaat en dwingt niemand om te tekenen.

Voor externe werkgevers gelden dezelfde afwegingen over beloofde rollen. Hun kalender bevat geschatte lokale speeldagen waarop beschikbare spelers ervaring kunnen opdoen. Een schorsing, blessure of oproep kan een deel daarvan kosten. Het spel houdt die schatting apart van gespeelde officiële wedstrijden.

De controle in `tests/role-book42.test.mjs` vergelijkt een latere overstap met een voorcontract, wisselt de rol zonder de speler te wijzigen, controleert de thuiskomst, de verplichte koop en het einde van een contract en toetst een externe werkgever op dezelfde afweging.
