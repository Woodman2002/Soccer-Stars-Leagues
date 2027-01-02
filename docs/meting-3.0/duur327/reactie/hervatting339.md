# Wat gebeurt er met mijn belofte als ik een speler verhuur?

## Een speler meteen terughalen

Bij Fulham teken je met Alfie Brown voor vier jaar. Je belooft een basisplaats. Je verhuurt hem aan St. Pauli en haalt hem terug voordat hij daar één officiële speelkans heeft gehad. In de eerdere versie c94c9ab7 kregen beide clubs hun oorspronkelijke geld terug. De belofte was weg. Ook met een rolafspraak kon de club zo een eerdere misser uit de laatste twaalf dossiers verdringen.

Op versie 51f4e554 blijft de oorspronkelijke afspraak bij Fulham staan. Een basisplaats, minuten, begeleiding of rustig terugkomen na een blessure tel je in inzetbare wedstrijden. Die teller pauzeert. De kalender voor een gesprek over bijvoorbeeld de rol loopt wel door. Je ziet de afspraak bij het voorstel en bij terughalen. De andere club kan de privéafspraak niet inzien.

Zodra de speler daar in een officiële clubwedstrijd inzetbaar is, vervalt die persoonlijke afspraak bij Fulham. De bank telt mee. Een schorsing of oefenwedstrijd volstaat niet. Een definitieve koop en het vertrek van de trainer sluiten de persoonlijke afspraak ook. Bij een trainerswissel blijft een door de eigenaar gedane toezegging geldig. De belofte van de hurende club aan de verhuurder heeft haar eigen doel en beoordeling. Er ontstaat door de onderbreking geen nieuw doel.

## Een al gevoerd gesprek

De tussenversie 8013f167 behield de afgesproken minuten. Toch kon je nog vijf keer hetzelfde ongewijzigde loon beloven te bespreken en telkens direct verhuren en terughalen. Het vertrouwen ging van 50 naar 90 en de beoordeling van het trainerswoord van 0 naar 4,1. De huursom kon zelfs nul zijn.

De club onthoudt nu welk loon die jaargang is besproken. Een andere trainer kan zelf met de speler praten. Dat maakt het loon niet nieuw. Bij een gewijzigd loon is een nieuw gesprek mogelijk. De al verdiende waardering voor het onderwerp blijft meetellen. De feiten achter eerdere complimenten, de datum van het gesprek en de afgesproken vervolgdatum blijven bij een directe terugkeer bij dezelfde trainer bewaard. Een gewisselde trainer krijgt de persoonlijke vervolgafspraak niet in zijn agenda.

## Controle

* [Op dezelfde ochtend](../../../../tests/huurgespreksgeheugen338.test.mjs) met vijf kosteloze verhuringen, een echte speelkans, een tegenvoorstel, een nieuwe trainer, dezelfde trainer die later terugkomt, een gesprek op dag zeven en eerder gemaakte afspraken. Ook ontbrekende en beschadigde opslagvelden zijn beproefd.
* [Een echte contractverlenging](../../../../tests/huurhervatting337.test.mjs), een eerdere gemiste belofte, een geblesseerde of geschorste speler, een basisplaats, een plek op de bank en definitieve koop. Bij dertien keer direct terughalen blijft de gemiste afspraak bewaard.
* [Mobiele bediening](../../../../tests/huurhervatting337.py). De opgave begint op 9 van 68 minuten met twee duels over. Na € 293.000 huursom, ondertekening, laden, terughalen en opnieuw laden is de opgave nog 9 van 68 minuten met twee duels over. De twee clubs hebben hun oorspronkelijke saldo terug. Dit is een gerichte proef in een aanraakbrowser op 320 bij 650 pixels.

Oudere carrières zonder deze tijdelijke gespreksgegevens blijven bruikbaar. De inhoud van een gesprek dat in een eerdere versie al verloren is gegaan, wordt niet achteraf ingevuld. De eerste versies van de proef blijven apart in de meetgeschiedenis.

## Hercontrole op de spelcode

De zestien tests rond het onthouden van gesprekken leverden op 8013f167 drie geslaagde en dertien falende proeven op. Eén van de dertien betrof de controle van het nog ontbrekende tijdelijke geheugen. Op 51f4e554 slaagden alle zestien, waaronder vijf terugkomsten bij een huursom van nul en een terugkomst na drie dagen. De afzonderlijke proef met echte aanraakbediening gebruikt een huursom van € 293.000. De toestelgrootte is nagebootst.
