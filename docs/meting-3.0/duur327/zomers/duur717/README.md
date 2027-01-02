# Wat verandert er als een partnerclub iemand noemt?

In twee seizoenen huurden de clubs met tips samen vier spelers meer bij de zomersluiting. Het aandeel van de speelminuten voor huurspelers lag iets lager. Bij beide spelvarianten huurde de meerderheid van de clubs niemand. De proef gaat over startwaarde 717, die juist is gekozen omdat bij een eerdere zomermeting meerdere aanbevelingen tot huur leidden.

| Seizoen | Aanbevelingen | Gehuurd | Clubs zonder huur | Clubs met vier of meer | Van partner | Aandeel speelminuten | Speeldoel gemist |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 | Aan | 88 | 202 | 0 | 4 | 5,72% | 8 van 79 |
| 1 | Uit | 88 | 203 | 0 | 0 | 5,77% | 8 van 79 |
| 2 | Aan | 130 | 176 | 0 | 5 | 8,11% | 8 van 114 |
| 2 | Uit | 126 | 178 | 1 | 2 | 8,20% | 13 van 107 |

## Wat wordt vergeleken?

De twee carrières begonnen bij dezelfde opening op rekenkern `f5e7e4cf`. Beide hebben vrijwillige samenwerkingen, zelfstandig zoekende clubs, de gebruikelijke contacten en dezelfde mogelijkheid om af te wijzen. In de tweede carrière levert alleen de functie die bij een lopende zoekvraag een naam van een partner aandraagt geen naam op. Dat is vastgelegd in de [bron van de tegenproef](zonder/bron.json). Een club kan langs een andere weg bij dezelfde speler uitkomen. Na het eerste afwijkende besluit lopen de werelden uiteen.

* Het aantal huurlingen is een telling per club op dag 27. De 218 respectievelijk 214 spelers kwamen van 210 en 206 verschillende combinaties van verhuurder en huurder. Een samenwerking op die dag bewijst op zichzelf geen doorverwijzing.
* Het aandeel in de speelminuten gebruikt de som van de werkelijk gespeelde clubminuten als noemer. Over beide seizoenen samen was dat 6,94% met tips en 7,01% zonder. We tellen een gemist doel alleen bij een beloofd percentage én inzetbare minuten. Eén huurling met tips speelde in seizoen 2 geen minuut. In de drie andere rijen speelde iedereen.
* Van de samenwerkingen bij de eerste jaarovergang werden er in het tweede seizoen 56 respectievelijk 62 verlengd. Bij de start van seizoen 3 waren er 75 en 86 actief, inclusief nieuwe verbanden. De meeste huur kwam van buiten een samenwerking.
* Op dag 27 van seizoen 2 had Barcelona in de eerste carrière nog maar zes contractspelers. [De vier verhuringen](../../krap/barcelona.md) laten de afweging per speler zien. In de tweede carrière zat in seizoen 1 één club onder zeven en in seizoen 2 geen enkele.
* Per carrière zijn 4.529 uitslagen, 544 clubjaarrekeningen en twee keer 87 externe werkgevers gecontroleerd. De jaarcontrole vond geen kasverschil, reglementaire uitslag of faillissement.

De [twaalf afzonderlijke zomers](../README.md) tonen verschillen tussen starts. Het kleine verschil bij 717 is onvoldoende om een algemeen effect op huur, vertrouwen of de ontwikkeling van individuele spelers vast te stellen. Latere wijzigingen in de samenstelling van de bank en de antwoordtermijnen zitten buiten deze vergelijking.

| Controle | Met aanbeveling | Zonder aanbeveling |
|---|---|---|
| Aantallen en terugkeer | [jaren](met/jaren.csv) | [jaren](zonder/jaren.csv) |
| Minuten per speler | [afspraken](met/afspraken.csv) | [afspraken](zonder/afspraken.csv) |
| Onderling verleden | [ervaring](met/ervaring.csv) | [ervaring](zonder/ervaring.csv) |
| Samenwerkingen | [partners](met/partners.csv) | [partners](zonder/partners.csv) |
| Spelminuten en bezetting | [markt](met/markt.csv) | [markt](zonder/markt.csv) |
| Jaarafsluiting | [boeken](met/seizoenen.csv) | [boeken](zonder/seizoenen.csv) |

Met de bewaarde site van deze proef en twee lege uitvoermappen is de simulatie te herhalen met het [meetprogramma](../../../../../tools/huurloop49.mjs).

```sh
node tools/huurloop49.mjs "$MET" 2 2 717 controle
node tools/huurloop49.mjs "$ZONDER" 2 2 717 controle zonder-tips
```
