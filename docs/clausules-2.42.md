# Afkoop en afspraken bij een klassewissel

## Wat kun je afspreken?

Open **Tekengeld, bonussen en clausules** in het contractgesprek. Vink een bepaling aan. De speler en de club krijgen dan een voorstel voor dat contract. Vul zelf een bedrag in hele duizenden euro’s in of laat het veld leeg om het voorstel te gebruiken. Controleer het pakket vóór ondertekening.

| Afspraak | Wanneer telt het bedrag mee? |
| --- | --- |
| Afkoopsom | Elke koper kan de speler benaderen. Bij volledige betaling ineens vervalt de vereiste toestemming van de verkopende club. De speler beslist zelf. |
| Bij degradatie | Als de club degradeert en het contract doorloopt, wordt de afgesproken afkoopsom actief. Als ook een gewone afkoopsom bestaat, geldt de laagste. |
| Bij promotie aan verkoper | De koper betaalt de andere club bij promotie. Deze rekening staat los van een eventuele persoonlijke promotiepremie. |
| Meewerken aan een stap hoger | Bij verlenging kan de club beloven een serieus, passend bod te faciliteren. De afspraak heeft geen prijs. Breekt de club haar belofte, dan kan zij het vertrouwen van de speler verliezen. |

Een al getekend contract met de vroegere procentuele degradatieclausule blijft geldig. Bij degradatie geldt daarvoor de afgesproken 75% van de marktwaarde op dat moment. Een al geactiveerd bedrag blijft staan. Nieuwe contracten leggen het bedrag vooraf vast.

## Hoe komen de partijen tot een voorstel?

De club en de speler beginnen met de gevraagde beloning voor de aangeboden looptijd, de verwachte speeltijd en het tekengeld. De club weegt mee wat ze in de speler investeert en hoe belangrijk continuïteit is. Bij een verlenging kan ook de nog recente aankoop meewegen. Voor de speler tellen onder andere ambitie, zekerheid en clubbinding. Bij de degradatieafspraak speelt bovendien mee hoe zwaar het loon op de kas zou drukken. De weergegeven marktwaarde is geen invoer voor deze bedragen.

Een bereikbare afkoopsom kan voor de speler een lager vast loon bespreekbaar maken. De zaakwaarnemer kan terugkomen met een lager bedrag om een loonverschil te overbruggen. Een degradatieclausule die duurder is dan de algemene afkoop levert geen tweede loonvoordeel op. De beoordeling en berekening zijn gedeeld voor de gebruiker en computergestuurde clubs.

De voorgestelde premie aan de verkoper hangt samen met de loonlasten en het beleid van de koper en de leeftijd van de speler. De verkoper waardeert haar op basis van de promotiekans en de vermoedelijke opbrengst bij promotie. Het prijsvoordeel neemt af bij steeds hogere beloften. Bij promotie blijft het **hele afgesproken bedrag** verschuldigd. De club kan zich dus financieel vergissen.

## Controle

De vaste bedragen staan in de offerte en de opgeslagen overeenkomst. Voor een nieuw persoonlijk akkoord moeten de bedragen van het gesprek kloppen. Bij de laatste controle kan een speler of club alsnog afhaken. De tweede berekening mag een overeengekomen bedrag niet stilzwijgend vervangen.

De zeven proeven in `tests/clausulebedragen42.test.mjs` controleren de invloed van de looptijd, een gewijzigde indicatieve marktwaarde, het tegenvoorstel van dezelfde zaakwaarnemer aan beide soorten bestuurders, herladen, oude en nieuwe degradatieafspraken, eenmalige betaling na promotie en ongeldige bedragen. Met een gebouwde versie zijn ze apart uit te voeren met `node --test tests/clausulebedragen42.test.mjs`.
