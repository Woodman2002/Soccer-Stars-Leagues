# Van belangstelling naar een bod

In opdracht 12-29 gaat het om 69 van 76 spelers met andere belangstelling en 58 ondertekeningen op dezelfde dag zonder tweede bod. De afzonderlijke namen en het onderzochte tijdvak bij die 76 ontbreken. We kunnen daarom de oorspronkelijke uitspraken nog niet op persoonsniveau bevestigen.

Voor elke vergelijking hieronder volgen we iedereen die bij de jaaropening vrij is tot het eerste contract uiterlijk op dag 26. De vaste startwaarde is 23901 met twintig beurten per helft. De uiteindelijke werkgever telt nooit mee als andere club. Dezelfde speler kan terugkomen bij verschillende spelversies. Tel de rijen daarom niet bij elkaar op.

| Proef | Vrij | Getekend | Andere volger | Al vóór tekendag | Uitnodiging later | Daarna voorwaarden bekeken | Ander bod | Ander bod geldig | Snel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2.41 · jaar 1 | 64 | 39 | 35 | 34 | 0 | 0 | 13 | 9 | 18 |
| 2.41 · jaar 2 | 173 | 38 | 31 | 28 | 0 | 0 | 3 | 1 | 24 |
| 2.42 · eerste proef | 64 | 39 | 36 | 31 | 0 | 0 | 9 | 4 | 19 |
| 2.42 · hertest | 64 | 43 | 38 | 34 | 17 | 16 | 15 | 15 | 26 |
| 2.42H | 135 | 110 | 103 | 91 | 68 | 64 | 57 | 57 | 40 |
| 2.42O | 135 | 111 | 97 | 86 | 67 | 65 | 64 | 63 | 31 |
| 2.42AE | 100 | 89 | 87 | 79 | 71 | 69 | 58 | 56 | 13 |

Een uitnodiging is een vermelding in de lijst voor heroverweging op een latere dag dan het eerste voorstel. Een uitnodiging bevat geen geheim loonbod. Een losse contractberekening is nog geen ingediend bod. Een ingediend bod kan voor de keuze afvallen. Snel betekent hier dat de speler op de eerste bieddag tekende zonder dat een tweede club een voorstel had ingediend. In de eerste twee jaren van 2.41 en de eerste 2.42-proef bestond de extra terugmelding aan volgers nog niet.

## Wat verandert bij een ruimere definitie?

Als we de dag van het winnende voorstel nemen en alleen nog een tweede geldig bod als concurrentie tellen, komen er in 2.41 samen 46 snelle ondertekeningen uit. De strikte telling is 42. Dit zijn twee metingen van dezelfde 77 personen. Beide blijven onder de gevraagde 58.

In de vijf afzonderlijke 2.42-versies blijft ook de ruimere telling per eerste zomer onder de gevraagde 58. Het hoogste aantal is 40. Zelfs een kleinere selectie uit zo’n venster kan de 58 onder dezelfde tijdsdefinitie dus niet verklaren. Dat sluit een andere periode of andere proef niet uit.

## Hoe deze cijfers zijn gecontroleerd

Voor 2.41 zijn alle 994 transactieregels van beide zomers in de oorspronkelijke volgorde vergeleken met de seizoenregisters. Daarnaast zijn alle 77 beslissingen over wachten doorgerekend met de toenmalige persoonlijke afweging. Bij elke getoonde 2.42-versie zijn de volledige werelden met en zonder meelezen gelijk bij aanvang, op dag 14 en op dag 27. De aparte bestandstoets wijst acht opzettelijk veranderde kopieën af, waaronder een verzonnen bieder en een verwisselde werkgever.

Het bestand [personen.csv](tabellen/personen.csv) noemt de individuele uitkomsten. De kolommen vanaf Volgers tot en met Geldige andere bieders tellen per speler hoeveel verschillende andere clubs de desbetreffende stap bereikten. De laatste kolom is 1 bij een snelle ondertekening en anders 0. De volledige dossiers, meetwijze en scripts blijven apart beschikbaar.

## Wanneer had een club echt tijd?

In de twee zomers van 2.41 hadden 66 van de 77 ondertekenaars een andere volger. Bij 62 was zo’n volger er al vóór de tekendag. Van de 42 snelle ondertekenaars zonder ander bod hadden 27 al een dag eerder of langer een belangstellende club. Voor 25 van hen was zo’n club bij het bod nog actief. Een lopend contact gaf destijds geen extra reactie op een nieuwe aanbieding. Bij Rafael Leite viel de mogelijkheid om te wachten op de oude zomergrens zelfs weg, ondanks vijf andere actieve volgers.

De eerste hertest van 2.42 voegde een terugmelding toe. De gecontroleerde vergelijking met Finn Singh laat zien dat een club bij een uitvoerbaar bod van PSV opnieuw kan kijken zonder zelf te bieden. Bij een verlopen contact, een onbetaalbaar bod, te weinig loon of een ontbrekend bod bleef die terugmelding uit. In twintig situaties zijn de werelden na de marktbeslissing ook zonder de extra waarneming doorgerekend en vergeleken.

### Afzonderlijke proef zonder eigen club

In de [neutrale proef 257](proef257.md) waren er 1.002 combinaties van een ondertekenaar en een andere club met een latere uitnodiging. In 610 gevallen kwam de eerste uitnodiging na het bod pas op de tekendag. In 853 combinaties bekeek de club daarna de voorwaarden. In 220 gevallen slaagde ten minste één berekening. Er volgden 41 ingediende biedingen en 39 daarvan bleven geldig. Bij beide afgevallen biedingen had de club intussen een jeugdcontract gesloten.

De [spelerslijst](tabellen/personen257.csv) en de [combinaties per andere werkgever](tabellen/contacten-v257.csv) horen bij datzelfde onderzoek. Voor [2.42AE](tabellen/contacten-e653bd9.csv) staat de overeenkomstige telling apart. Een uitnodiging garandeert geen bod. De volgorde op één speeldag is geen bewijs dat een club op de hoogte was van het bod van diezelfde dag. Er is geen bod of extra wachtdag aan de simulatie toegevoegd.

## De vergelijking herhalen

Voer vanuit de hoofdmap met Python 3 en Node de volgende opdracht uit.

```sh
python3 -B docs/meting-3.0/markt/terugmelding/controle.py
```

Deze controle maakt de tabellen opnieuw in een tijdelijke map. Zij gebruikt de vastgelegde gebeurtenissen, controlesommen en het afzonderlijke vergelijkingsscript voor de eerste 27 dagen van proef 257. De controle werkt offline en vereist geen oude carrièrebestanden. Met `--bewaar /pad/naar/nieuwe-map` blijft de uitvoer bewaard. Zie [meetwijze en bronherhaling](meetwijze.md) om de oorspronkelijke spelversies zelf opnieuw te laten rekenen. Daarvoor zijn de desbetreffende versies en jaaropeningen nodig. De brontabellen en de oude groep van 76 mogen niet worden samengevoegd.
