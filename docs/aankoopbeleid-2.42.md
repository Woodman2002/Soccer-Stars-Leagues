# Wanneer zoekt een club met geld versterking?

## Controle van de uitgangssituatie

Een volle bank drukte de belangstelling voor de markt, ook als het geld en de noodzaak voor opvolging aanwezig waren. Daarnaast projecteerde de planner een tekort op de **huidige** loonsom over alle jaren van de aankoop, boven op de financiële raming die de echte contractdata al verwerkt. Dat kon een betaalbaar bod tegenhouden. Aan de andere kant kan veel geld samengaan met weinig goede mogelijkheden.

Onderstaande tegenproef gebruikt één opgeslagen opening van seizoen 2 in een tussenversie (23901, international242). Dezelfde selecties en hetzelfde geld zijn door beide versies van de zoekbeslissing beoordeeld. De telling betreft mogelijke aankopen binnen de acht competities. Voor deze diagnose zijn rapporten opgevraagd van alle andere selecties van ten minste vijf spelers, zonder huurlingen. De computer heeft in de carrière zelf een beperkter aantal contacten.

| Club | Kas mln € | Eerste schatting boven vijfde basisspeler | Gesprek open | Vraagprijs uit kas na verplichtingen | Binnen eigen waardering | Voorlopig pakket mogelijk | Daarvan al bekend |
|---|---:|---:|---:|---:|---:|---:|---:|
| Atlético Madrid | 65,960 | 132 | 122 | 58 | 12 | 7 | 7 |
| Manchester United | 50,233 | 135 | 124 | 34 | 22 | 18 | 16 |
| FC Barcelona | 141,758 | 16 | 14 | 2 | 0 | 0 | 0 |

Bij Atlético ging de berekende kans om op een dag mét marktaandacht ook actief te zoeken van 18% naar 70%, bij Manchester United van 38% naar 87%. Dat volgt uit de omstandigheden van die clubs op die dag. Bij Barcelona viel de volledige vraagprijs van de laatste twee spelers buiten de eigen waardering. De telling sluit een tegenbod, huur of betaling in termijnen niet uit. Ze bewijst geen definitieve spelerskeuze en meet geen ontwikkeling over meerdere seizoenen.

## Wat de computer nu afweegt

1. **Opvolging per plaats.** De club vergelijkt elke basisspeler met de beschikbare vervanger onder contract, inclusief getekende aanwinsten en terugkerende spelers. Leeftijd, fitheid, blessures, een aflopend contract en vertrekwens tellen mee. Het gewicht voor veroudering loopt geleidelijk op rond 35 jaar, met schaal 2,15 jaar. Een laatste contractjaar vermenigvuldigt de resterende zekerheid met 0,60 en een vertrekindicatie met 0,35. Dit zijn aannames van de planner, geen pensioenbesluit of voorspelling van de echte vertrekfrequentie. Een gewone huurling keert in de raming terug. Een verplichte koop telt als vastgelegd.
2. **Aanleiding tot zoeken.** De club gaat bij oplopend risico verder de bank af. Na een bij elkaar opgetelde open plaats komt de volgende reserve aan bod. De aandacht groeit met het risico en het kwaliteitsverlies bij vervanging. De beschikbare kas na verplichtingen en de loonruimte wegen elk voor de helft mee ten opzichte van een aankoop en een salaris op het huidige niveau van de vijfde speler. De combinatie van middelen, ambitie, voorzichtigheid en inzicht kan ook bij een volle bank aanleiding geven tot een zoektocht.
3. **Onderzoek en prijs.** Binnen het bestaande aantal contacten kunnen onbekende buitenlandse profs opvallen. Het eerste rapport gebruikt dezelfde onzekerheid als op het menselijke bureau. Voor uitgebreider onderzoek blijven geld, capaciteit en tijd nodig. Ook zonder direct geschikt bod kan zo'n onderzoek volgen. De club kan bij een te hoge vraagprijs tot haar eigen grens bieden. De verkoper beslist opnieuw.
4. **Alternatieven vergelijken.** De waarde voor de basis, voor de bank en bij een later vertrek wordt afzonderlijk berekend. Een aankoop dekt hoogstens één toekomstig gat. Directe winst wordt daarvan afgetrokken en tijdelijke huur krijgt geen blijvende opvolgingswaarde. De beoordeling van de kosten gebruikt het laagste geraamde saldo tot en met de contracttermijn. Andere open biedingen en lonen blijven meetellen. De bestaande financiële toestemming, onderhandelingen en spelerskeuze blijven van kracht.

## Gerichte regressieproeven

Na een build voert `node --test tests/recruitment-policy42.test.mjs` drie controles uit.

- Bij dezelfde kas en belasting wordt elk van de vijf basisspelers afzonderlijk van 25 naar 36 jaar gezet. Een kandidaat die niemand direct verdringt krijgt op alle vijf plaatsen meer opvolgingswaarde. Voor huur blijft de score gelijk. Een getekende reserve vermindert de noodzaak. Minder geld verlaagt de zoekkans.
- Op dag 164 bij € 7 miljoen in kas en aflopende lonen is een aanbod van € 3.000 per week voor vier jaar betaalbaar ondanks een krap huidig loonplan. Dezelfde bestaande lonen voor vier jaar of een ongedekt concurrerend bod blokkeren de aankoop.
- In een markt met alleen voorheen onbekende buitenlandse profs vindt de club kandidaten. Het rapport komt per speler exact overeen met het eerste rapport op het menselijke bureau, zonder eerdere dossierkennis. Eventueel vervolgonderzoek kost geld en tijd.

Deze proeven onderbouwen de veranderde beslissing. De uiteindelijke aankopen, mislukte opvolging en duurzame gevolgen moeten in de gespeelde werelden afzonderlijk worden gemeten.

## Betalen bij ondertekening of in twee termijnen

Bij een prijs boven een derde van de kas onderzoekt een bestuur dat openstaat voor financiering eerst een termijnbod als de verkoper geld heeft en er geen verplichte directe betaling is. De indicator voor die houding is de bestaande schuldvoorkeur boven 0,4. Een betalingsprobleem, een overschreden betaalgrens of een te hoge tegenvraag kan ook de andere betaalvorm in beeld brengen. De verkoper beoordeelt het oorspronkelijke voorstel opnieuw met de gewijzigde betaalwijze. De koper gebruikt bij afwijzing de genoemde tegenprijs binnen het eigen mandaat. Hij kent het interne minimum niet als biedbedrag.

De eerste uitvoerbare, passend bevonden keuze komt eenmalig op de kandidatenlijst. Een individuele weigering of een afgewezen loonbod lokt geen nieuwe poging via de betaalwijze uit. De afkoopsom bij een clausule kan alleen ineens worden betaald. Uitgestelde transfers staan geen gesplitste betaling toe. Voor een oneven aantal duizenden betaalt de koper het grotere deel direct en het restant later. Beide delen blijven meetellen in de investering. De technische controles staan in `tests/payment-choice42.test.mjs`, `tests/decision-audit.test.mjs` en `tests/market.test.mjs`.
