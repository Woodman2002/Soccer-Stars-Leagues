# Wie krijgt een contract en wie maakt minuten?

Bij de eerste sluiting van de zomermarkt telden we in de tussenmeting 96 huurspelers bij 76 clubs. In het vorige onderzoek met dezelfde startselecties waren dat er 262 bij 141 clubs. Het verschil is geen streefgetal. Het onderzoek telt spelers per club en weegt daarnaast alle werkelijke minuten. Ook een vroege terugkeer, een speler zonder minuten en een contract na de eerste markt komen zo in beeld.

## Dezelfde peildag in drie eerste seizoenen

| Spelversie in de proef | Vrij op dag 0 | Vrij op dag 27 | Clubs met 5 of 6 spelers | Precies 7 | Minstens 8 | Huurspelers op dag 27 | Huurminuten over het seizoen |
|---|---:|---:|---:|---:|---:|---:|---:|
| [121](121/markt.csv) | 86 | 1 | 0 | 17 | 255 | 205 | 12,27% |
| [257](257/markt.csv) | 79 | 1 | 2 | 29 | 241 | 262 | 14,53% |
| [8ad180ca](nieuw/markt.csv) | 79 | 1 | 0 | 14 | 258 | 96 | 6,08% |

In de nieuwe tussenmeting hadden 77 van de 79 vrije spelers op dag 27 een baan bij een van de 272 clubs. Dat is een andere telling dan het aantal vrije spelers op die dag. Nieuwe werkzoekenden kunnen erbij komen en 87 andere werkgevers spelen ook mee. Op de volgende openingsdag werkten van de oorspronkelijke 79 spelers er 69 bij een speelbare club en één bij een externe werkgever. De overige negen kwamen niet in deze drie registers voor. Pensioen en andere uitstroom zijn daarin niet verder gesplitst.

Bij de [vier huurspelers van Aston Villa](../villa/README.md) ging het om drie vaste krachten en een reserve. De laatste miste zijn doel. Bij zeven spelers die volgens een vergelijking met gelijke belasting bij het sluiten van de markt buiten de vijf vielen, werd het doel in alle zeven gevallen gemist. Bij 69 doelen van spelers binnen de vijf gebeurde dat vier keer. De werkelijke belasting, het scoutingsrapport en de keuzes tijdens een wedstrijd kunnen hiervan afwijken. De club kent ook niet alle latere aankopen op het moment van haar eerste gesprek.

## Wie moet wachten?

In [121](121/wachttijd.csv) duurde de zoektocht voor 17 van de 131 vrije spelers bij zomersluiting in seizoen 10 al minstens een jaar. In [257](257/wachttijd.csv) gold dat voor 27 van de 140, van wie zeven al minstens twee jaar wachtten. Het register volgt de lopende zoektocht per peildatum, in speljaren. Spelers die meteen werk vonden, tellen daarna niet meer mee voor de mediaan. De [eerste periodes van de afzonderlijke spelers](../../duur257/vrijemarkt/README.md) volgen ook wie werk vindt of stopt.

In 257 steeg het aantal vrije spelers in de eerste vier jaren van 79 naar 548. Opleidingen leverden netto 267 vrije spelers op en de externe markt 248. Daarna daalde het aantal naar 324, vooral door netto 464 nieuwe banen bij de speelbare clubs en 254 spelers die zonder baan stopten. De 87 externe werkgevers hadden bij de eerste opening 1.106 spelers met inbegrip van hun jeugd en bij de tiende 835. Dat is een reden om de markt buiten de speelbare landen te blijven volgen. De [eerdere twee reeksen](../../duur257/breedte/README.md) en de nieuwe tussenmeting hebben verschillende looptijden.

## Waar loopt een overstap vast?

* Een drukke vrije markt voorkomt geen lokaal tekort. Bij de [28 onderbezette clubjaren](../../duur257/huurinstap/README.md) telden onder meer toezicht, het loon, de vergoeding, de speelruimte en de keuze van de verhuurder. [Alle 272 clubs](../../markt/toegang/README.md) kregen dezelfde eerste speler ter beoordeling.
* Bij [89 kerncontracten na degradatie](../../duur257/genk/belangstelling.md) is de weg van verkenning naar voorwaarden en uiteindelijke inschrijving gevolgd. Een prijsberekening, een gesprek, een bod en een getekend contract zijn vier verschillende gegevens. [Meerdere bieders](../../markt/belangstelling49/README.md) kunnen wel of geen tijd hebben om zelf te handelen. Voor sommige oudere aanvragen ontbreekt de precieze afhaakreden.
* De [proef met 791 mogelijke aanbiedingen](../../markt/toegang/topclubs.md) toetst haalbaarheid afzonderlijk. Afwijzingen in die proef zijn geen geregistreerde biedingen in een echte carrière.

## Herhalen

[Meetprogramma](../../../../tools/marktomvang329.py). Iedere rij gebruikt de eigen broncode uit de vermelde proef. De registers controleren op dezelfde speler-ID, dubbele inschrijving, werkgever, aantal huurspelers en actuele datum. De oudere proef noemt dag 27 de deadline, de nieuwe gebruikt die naam voor dag 17. Daarom is de werkelijke datum bepalend. De huurminuten van alle spelers zijn gedeeld door de officiële minuten bij clubs. Interlands en geraamde minuten bij buitenlandse werkgevers tellen niet mee. De tien afzonderlijke jaartotalen in 257 sluiten aan bij de eerder getelde [wedstrijdopstellingen](../../duur257/breedte/clubs.csv) binnen 0,000061 minuut door afronding.

```sh
python3 -B tools/marktomvang329.py ../scratch/controle257/dist/sim-23901-20 uitvoer
```
