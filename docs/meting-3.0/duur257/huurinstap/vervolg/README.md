# Welke drie spelers spreekt Fortuna?

**De club gaat in gesprek met drie spelers die naar Sittard willen. De huur komt niet rond.** Zelfs het laagste gevraagde bedrag van € 1.000 past niet in de jaarbegroting. Fortuna vindt bij deze herhaling geen vijfde speler op de laatste dag en mist de inschrijving.

De [oorspronkelijke meting](../README.md) laat zien dat een club met geld in kas en een geldige licentie toch geen ruimte kan hebben voor de huursom of het loon. Nu gebruikt de club ook de gunstigste jaaruitkomst die zij bij een kosteloze plaatsing met een eigen scoutrapport mag verwachten. Bij een laatste vacature tellen eventuele inschrijfinkomsten mee. Als zelfs die berekening negatief is, verkent de club eerst een huur waarbij de verhuurder baat kan hebben bij extra speeltijd en ontwikkeling. Een mislukte poging blijft in dezelfde zoekperiode bekend. De volgorde wordt opnieuw bekeken bij een andere selectie, trainer of financiële situatie.

## Dezelfde dag, dezelfde markt

| Eerder | Huursom | Nu | Huursom |
|---|---:|---|---:|
| Adrián Fernández, Leganés | € 676.000 | Rens de Graaf, TOP Oss | € 29.000 |
| Tyler Brown, Leganés | € 628.000 | Sem van Beek, De Graafschap | € 2.000 |
| Gonzalo Martín, Leganés | € 504.000 | Tiago Neves, FC Emmen | € 1.000 |

De tabel vergelijkt alle zes bij 0% overname van het loon, zonder koopoptie. De oorspronkelijke drie kandidaten wezen de bestemming af. De drie nieuwe spelers staan ervoor open. Bij geen van de zes kon Fortuna de gevraagde huursom betalen. De club kent de prijs en de uiteindelijke bereidheid pas na contact.

Onder 176 gerangschikte spelers is Vincent Bissouma van Heist de enige bij wie de controle achteraf een positief oordeel van alle drie partijen én financiële toestemming vindt. Zijn plaats verandert van 142 naar 42. Zijn werkgever wil bij dit voorstel alle kosten dragen. Bij een eigen bijdrage van € 36 per week kan Fortuna ook hem niet meer betalen. De club kan niet weten dat de speler op plaats 42 de enige haalbare is. De beschikbare gesprekstijd, de begroting en de inschrijfdeadline blijven voor iedereen gelijk.

## Controle

- [Dag](dag.csv), [inschrijving](fasen.csv), [bedragen](dagbedragen.csv) en [beslissingen](dagspelers.csv). Vergelijk de vier bestanden met hun gelijknamige voorgangers. Onder de 715 opgeslagen combinaties van speler en voorwaarden veranderen uitsluitend wie is benaderd, de rang en de volgorde.
- Op de volledige wereld uit proef 257, seizoen acht, ochtend van dag 17, is het spel één dag doorgezet. De nieuwe proef gebruikt rekenkern `a8fadd22`. Voer `node tools/huurinstap49.mjs PAD_NAAR_PROEF dag UITVOERMAP` uit met die wereld en de gewenste versie.
- [Zeven kleine herhalingen](../../../../../tests/huurverkenning49.test.mjs) toetsen ook een verschuldigde transfertermijn, herstel van de kas, een anders gesorteerde kandidatenlijst, een verborgen salaris en de wedstrijdinkomsten van een wachtclub. Met vier eigen spelers, een kas van € 450.000 en een nieuwe vijfde speler verschuift de gunstige raming van −€ 45.049 naar € 35.979. De inschrijving telt precies één keer mee.
