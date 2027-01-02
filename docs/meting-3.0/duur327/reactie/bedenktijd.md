# Wanneer de verhuurder eerst een wedstrijd wil afwachten

In [de eerdere vergelijking](vervolg.md#wat-blijft-er-over-de-daggrens) kon alleen een menselijke verhuurder een concreet huurvoorstel bewaren tot morgen. De automatische verhuurder kan nu ook wachten. Dat kan zowel bij een trainer of eigenaar die zelf een voorstel doet als bij een andere computerclub.

## Beslissing van de verhuurder

Op het moment van een haalbaar voorstel bekijkt de club of ze de speler nog nodig kan hebben voor een geplande wedstrijd. Daarbij telt ook een oefenwedstrijd. Zonder hem zou ze minder dan vijf spelers en twee wissels beschikbaar hebben. Zijn er nog minstens vijf inzetbaar, dan moet het bestuur de onmiddellijke inzet zwaarder wegen dan zijn risicobereidheid. Zeven is het bestaande streefgetal voor een wedstrijdgroep. Vijf blijft het minimum voor deelname.

De club wacht alleen als er na die wedstrijd tijdig iemand terug kan zijn uit de ziekenboeg, na een schorsing of van interlanddienst, of als een al vastgelegde versterking aansluit. Bij een blessure gebruikt ze de eigen medische inschatting. Een losse onderhandeling telt niet als vervanging. Een club die direct geld nodig heeft volgens de bestaande verkoopbeoordeling wacht evenmin. De club krijgt geen kennis van een toekomstig hoger bod.

De eerstvolgende verwachte terugkeer of aansluiting bepaalt de antwoorddag. Dezelfde berekening als bij een menselijke verhuurder begrenst de looptijd op grond van het geduld van de speler, de sluiting van de markt, de resterende wedstrijden en eventueel het moment van de koopoptie. De antwoorddag kan eerder liggen dan de uiterste dag. Er volgt geen automatische verlenging.

## Wie kan nog kiezen?

De eerdere bespreking telt mee in de gewone vergelijking van de antwoorddag. De speler, beide clubs en de financiële ruimte moeten nog steeds passen bij de ingediende voorwaarden. Een andere club mag winnen. Er is geen extra zoekronde voor de aanvrager en een onhaalbare aanvraag hoeft een ander al besproken voorstel niet te blokkeren. Bij een eerdere transactie met die speler sluiten de wachtende dossiers. Geld, plaats in de selectie en inschrijving blijven tot akkoord vrij.

Een eigen voorstel staat bij **Transfers → Huur** en **Verstuurd**. De kalender verwijst op de verwachte antwoorddag naar deze voorstellen. De huurder kan tot de beslissing intrekken. De bevoegdheid hoort bij het kantoor dat de aanvraag deed. Een aanvraag van een trainer gaat niet als eigen voorstel naar zijn opvolger. De afspraken en antwoorddag worden bewaard in dezelfde lijst als de aanvragen aan een menselijke verhuurder.

## Gecontroleerde gevallen

Op de samengevoegde tussenversie met worker `eab32188` en bediening `892ae33e` slaagden acht [spelproeven](../../../../tests/huurbedenktijd49.test.mjs) en de [mobiele proef](../../../../tests/huurbedenktijd49.py).

- **Dezelfde situatie, drie aanvragers.** In de opening van reeks 23901 plannen we op dag 2 een oefenduel tussen Sporting CP en Fulham. Twee andere spelers van Sporting zijn geschorst tot dag 3. Het bestuur krijgt een lage risicobereidheid en hecht veel belang aan inzetbaarheid. De computerclub krijgt één te bespreken naam. Voor trainer en eigenaar dienen we dezelfde aanvraag in. In alle drie varianten wacht Sporting met Gustavo Oliveira tot dag 3. Het voorstel blijft uiterlijk geldig tot dag 7. Op dag 1 zijn er geen kas- of selectiemutaties. Op dag 3 verhuist hij eenmaal voor € 111.000 met 75% loonbijdrage en 82% beloofde speeltijd.
- **Direct tekenen.** Bij één schorsing minder, meer risicobereidheid, een te late terugkeer of het ontbreken van de wedstrijd gaat de haalbare huur in deze situatie direct in.
- **Concurrentie en uitval.** Fulham wint op de antwoorddag ook als Borussia de eerste aanvrager was. We keren de indieningsvolgorde om. In beide gevallen is er één overeenkomst. In een aparte tegenproef verliest Borussia de optie op Oliveira door een blessure en huurt het de die ochtend al besproken Karl Sow. Bij een eerdere verkoop testen we de afsluiting vanaf de overdrachtsboeking. De verkooponderhandeling zelf is daar niet nagespeeld.
- **Bevoegdheid en financiële controle.** Dezelfde aanvraag vervalt onder meer bij verlies van het mandaat, een transferverbod of onvoldoende geld. Een veranderd afschrift kan de echte aanvraag niet intrekken. Een koopoptie behoudt de oorspronkelijke prijs en het overeengekomen loon. De zomergrens op dag 26 en de seizoensgrenzen op dag 172 en 320 kunnen de termijn inkorten. Een laatste antwoorddag garandeert geen handtekening.
- **Eigen loopbaan bij Fulham.** In een afzonderlijke start met Fulham als eerste club kiest de huurder voor 50% loonbijdrage. Het voorstel voor € 170.000 met 76% beloofde speeltijd overleeft export en import. Na doorspelen met de wedstrijd op dag 2 gaat de huur op dag 3 in. In de mobiele tegenproef voeren we het voorstel via het spelersprofiel in, openen het vanuit de kalender en trekken het na herladen weer in. De kassen en de spelers van beide clubs blijven gelijk. De voorwaarden passen op zeven schermformaten en bij dubbele tekstgrootte.

Deze gerichte proeven laten zien wanneer wachten kan en wat er daarna met een voorstel gebeurt. De combinatie van wedstrijd, schorsingen en bestuursvoorkeur is bewust gekozen. We meten hiermee niet hoe vaak dit bij normale marktcontacten voorkomt of welke partij over een seizoen financieel beter af is. De eerdere vergelijking van twee verschillende dagen blijft een voorbeeld van de invloed van timing. Een mens kan om andere redenen wachten of eerder tekenen dan de computerclub.

Na een volledige bouw zijn de proeven vanuit de projectmap te herhalen.

```sh
node --test tests/huurbedenktijd49.test.mjs
python3 -B tests/huurbedenktijd49.py
```
