# Begroting en huur in 2.42

## Voor het tekenen

Open **Financiën → Overzicht → Meerjarenbegroting** of klap **Na ondertekening** uit bij een voorstel. Elke seizoenregel laat de vaste lasten zien. Bij een tegenbod verandert de raming mee met de transfersom, het weekloon en het tekengeld. Het eerste jaar beslaat alleen de resterende periode. Wanneer meerdere basisspelers tegelijk vertrekken, staat er een waarschuwing boven de begroting.

Een eigenaar kan de gevolgen op de eigen transferbalie bekijken. Een trainer ziet dezelfde begroting bij zijn voorstellen. De financiële toestemming, de bereidheid van de speler en het akkoord van de andere club blijven afzonderlijke beslissingen.

## Wat de bedragen betekenen

- De **vrije kas** begint met het huidige saldo. Een eerder gestort depot is al van de rekening af. Directe uitgaven, nieuwe vaste termijnen, achterstallige lonen en bestaande termijnen verminderen de vrije ruimte. De geldstroom per seizoen boekt iedere verplichting op de werkelijke betaaldatum.
- De **loonruimte** is een jaarbedrag na de overige lasten. De prognose houdt rekening met de huidige divisie, exploitatie, onderhoud, geplande opleveringen, staf, trainer, licentie, schuld en aflossingen. Bedragen in het model zijn duizenden euro's. Een volledig loonjaar telt 52 weken. Het scherm toont euro's.
- De **kas zonder nieuwe deals** volgt de ondertekende afspraken en het bekeken voorstel. Voor de volgende seizoenen veronderstelt de raming een middenpositie, een deel van de normale thuisinkomsten en dezelfde divisie en loontarieven. Zij rekent zonder nieuwe promotie, toekomstige verkopen en nieuwe Europese en bekerpremies. De tweede kasregel laat ook onzekere recettes, plaatsgeld en nieuwe sponsoring weg.
- **Opties en bonussen** staan apart. Een koopverplichting vergt direct een depot. Een koopoptie kan ongebruikt aflopen. De verschuldigde variabele premies per wedstrijd en doelpunt hangen af van werkelijk spel.
- De **vervangingsraming** schat wat het jaarlijks kost om de vrijgevallen plekken en de diepte te herstellen. Per open basisplaats zoekt de club een beschikbare eigen speler, terugkeerder of getekende aanwinst. Elke speler kan eenmaal doorschuiven. Het vergelijkingsloon komt uit de arbeidsmarkt of, bij gebrek aan waarnemingen, de gebruikelijke loonschaal. Een onbekende lege plek krijgt geen fictieve rating. Vergoedingen aan verkopers en tekengeld zijn pas bekend bij een concreet voorstel.
- Het bestuur weegt de kosten van lege plaatsen, een zwakkere opvolger en het herstel van de bank naar eigen ambitie, financieel beleid en risicobereidheid. Reserves kunnen een tekort opvangen. Het volgende seizoen begint dan met minder ruimte. De vervangingsraming leidt op zichzelf tot geen enkele betaling of registratie.

De prognose loopt tot het einde van de betreffende spelerscontracten en opties, met ten minste één volgend seizoen. De club kan later andere beslissingen nemen. Daardoor kan een afrekening sterk verschillen van de eerdere prognose.

## Huur

De speler heeft één actieve registratie. Het afgesproken loonaandeel van de huurclub kan ook nul zijn. Geen huursom en geen loonlast zijn twee afzonderlijke afspraken. De verhuurder weegt onder andere de verwachte minuten, de resterende contractduur, de leeromgeving en eerdere ervaringen mee. De huurder vergelijkt de tijdelijke bijdrage met de kosten, de verdrongen eigen speler en de bezetting na terugkeer.

Bij **Transfers → Huur** kun je de gemaakte afspraken en de feitelijke minuten bespreken. Bij een terughaalrecht kan de verhuurder tussentijds stoppen en het ongebruikte deel van de huursom terugbetalen. Bij terugsturen door de huurclub blijft de huursom staan. De gemaakte loonkosten blijven bij de juiste club. Een lopende schorsing verdwijnt niet door de terugkeer.

## Gerichte vergelijking

Dit zijn gecontroleerde varianten met startwaarde 23901. De tests veranderen met opzet alleen contractduur of huurstatus binnen dezelfde selectie. De bedragen zijn geen voorgeschreven speluitkomst.

Bij PSV op dag 5 leverden in 2.41 contracten van één en vier jaar dezelfde jaarlijkse loonruimte en hetzelfde positieve antwoord op een voorstel van € 28.000 per week op. De kortetermijncontrole hield al rekening met de jaarafrekening. Bij de nieuwe toets is ook het inkomen over de resterende contractjaren van belang. De proef in `tests/finance-plan.test.mjs` vergelijkt die twee loonreeksen en controleert afzonderlijk wat er gebeurt bij een kleine en een ruime kas.

Bij AZ bleef in 2.41 de jaarlijkse loonraming identiek wanneer vier basisspelers met 100% loonaandeel waren gehuurd of in eigendom waren. In 2.42 blijft het lopende loon eveneens gelijk. Na terugkeer vervallen de vier lonen. De begroting toont dan vier vacatures en vier verschillende interne opvolgers. Bij dezelfde vijf met slechts één reserve blijven er drie plekken open. Een lege selectie houdt vijf open plekken.

De aanvullende controles behandelen onder meer gesplitste koopsommen, tekengeld, voorwaardelijke premies, optionele en verplichte overnames, het doorlopen van een schorsing, voortijdige terugkeer, bewaren en het opnieuw openen van een carrière. De mobiele controle in `tests/finance_plan.py` gebruikt Chromium met touch-emulatie en de offline opgeslagen inhoud van de opgegeven Pages-ZIP.

## Dezelfde beslissing met de oude en de nieuwe start

`node tools/finance-probe.mjs` schrijft de waarnemingen als JSON naar de standaarduitvoer. Met `SSL_SITE` kies je de gebouwde spelmotor. Met `SSL_REFERENCE` kun je de startwereld van een andere gebouwde versie gebruiken. De registratie bevat de controlesommen van beide workers, spelers-ID's, eigendom, speelclub, bedragen, alternatieven en uitkomsten. De bedragen daarin zijn in duizenden euro's.

De volgende vergelijking gebruikt drie doorlopen van deze korte proef. Een jaartal in de tabel verwijst naar een **prognose**. De proef speelt zelf geen wedstrijden.

| Besluit | 2.41 met oude start | 2.42 met oude start | 2.42 met nieuwe start |
| --- | --- | --- | --- |
| PSV, alle bestaande contracten één jaar, zelfde voorstel van vier jaar | Financieel mogelijk | Financieel mogelijk | Financieel mogelijk |
| PSV, alle bestaande contracten vier jaar | Financieel mogelijk | Bestuur weigert wegens lasten S4 | Bestuur weigert wegens lasten S4 |
| AZ, jaarloon direct na terugkeer van vier huurlingen | Geen afzonderlijke vervolgprognose | € 961.740 | € 914.784 |
| Eibar, twee aflopende basiscontracten en één reserve | Geen uitsplitsing per vacature | Eén open plek | Eén open plek |
| Helmond Sport zonder selectie | Geen uitsplitsing per vacature | Vijf open plekken | Vijf open plekken |

PSV kende voor de vrije speler een geschatte rating van 73. De werkelijke rating was 74. Bij de oude start en doorlopende contracten is er in S2 € 5.757.804 aan spelersloon verschuldigd, inclusief het bekeken voorstel. Lopen alle andere contracten af, dan resteert € 1.456.000 aan vast loon en schat de club € 4.271.615 extra jaarloon voor vervanging. Het bestuur kan besluiten een deel van die vervanging achterwege te laten. De toets zegt alleen iets over financiële haalbaarheid. De speler heeft nog geen akkoord gegeven.

Bij AZ zijn in alle drie de doorlopen dezelfde vier speler-ID's gehuurd. Bij de nieuwe start omvat de vervangingsraming € 705.721 voor herstel van de bank en € 775.862 als geschat loonverschil bij het doorschuiven. Die bedragen bepalen geen toekomstige aankopen of kwaliteit.

Een aparte huurproef gebruikt startwaarde 123. De huurclub heeft vier spelers, beide besturen hechten sterk aan opleiding en de verhuurder heeft bij terugkeer nog drie contractjaren. Op dezelfde oude start daalt de gevraagde huursom bij een halve loonbijdrage van € 74.000 naar nul. De verwachte inzet stijgt bij de verhuizing van ongeveer 7% naar 100% in het op dat moment beschikbare programma. Na terughalen op dag 54 blijft in beide versies € 17.095 aan spelersloon voor de verstreken huurperiode bij de huurder. De schorsing tot dag 60 blijft gelden.
