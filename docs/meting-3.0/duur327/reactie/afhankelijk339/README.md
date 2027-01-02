# Hoe afhankelijk werden clubs van huur?

Een vrije loopbaan met startwaarde 23901 op rekenkern `c94c9ab7` is vergeleken met dezelfde start zonder clubpartners. De cijfers betreffen dag 27, ook voor clubs uit de wachtkamer. Het aandeel van de speelminuten komt uit de afzonderlijke opstellingen van alle gespeelde clubduels. Eén wedstrijd levert twee opstellingen. Eén speler kan bij een blessure weinig minuten maken en toch alle minuten spelen waarvoor hij beschikbaar was.

| Reeks | Clubs met 0 | 1 | 2 | 3 | 4 | Huurspelers | Van partner | Aandeel veldminuten |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Vrij, seizoen 1 | 191 | 68 | 11 | 2 | 0 | 96 | 0 | 6,04% |
| Geen partners, seizoen 1 | 196 | 63 | 9 | 3 | 1 | 94 | 0 | 5,98% |
| Vrij, seizoen 2 | 164 | 84 | 21 | 3 | 0 | 135 | 8 | Nog bezig op dag 153 |

In de vrije reeks hadden 507 van de 544 clubmomenten hooguit één huurspeler. De vijf clubs met drie huurlingen waren vijf verschillende clubs. Geen van die vijftien spelers kwam van een officiële partner op dag 27. Een overeenkomst op die dag bewijst overigens niets over wie het eerste contact legde.

## Uitschieters

* Bij Sparta en Nottingham Forest kregen de drie huurspelers samen 56,87% en 56,05% van de veldminuten. Elk van de zes speelde minstens 98% van zijn beschikbare tijd. Bij Sparta lag de gemiddelde rating van het beste vijftal op dag 27 op 67,6 tegenover 63,6 bij de vijf beste eigen spelers. Bij Forest was dat 84 tegenover 79,6. Beide clubs hadden in elke gemeten wedstrijd minimaal twee reserves. Bij de volgende opening hadden ze negen en tien spelers en lag hun jaarloon onder de geraamde capaciteit.
* Die keuzes kunnen gevolgen hebben voor eigen jeugd. De zeventienjarige Ibrahima Mendy van Forest speelde in seizoen 1 geen minuut. In seizoen 2 huurde Lorient hem. Daar speelde hij tot dag 153 al 1.350 van 1.470 beschikbare minuten bij een afspraak van 74%. Zijn rating steeg met één punt. De cijfers laten de volgorde zien. Ze bewijzen niet welke ontwikkeling zonder verhuur had plaatsgevonden.
* Het hoogste aantal kwam voor bij Alavés in de reeks zonder samenwerking. Vier spelers gehuurd en vier uitgeleend. De vier gehuurden speelden 64,10% van de veldminuten en stonden zeven van de zeventien keer samen in de basis. Eén huur eindigde na een half seizoen. In sommige wedstrijden was er maar één reserve. De club betaalde € 4.382.000 aan huursommen en ontving € 2.610.000. Het beste vijftal ging van 76 bij de start naar 78,8 op dag 27 en 76,8 bij de volgende opening. Toen waren er negen spelers, geen schuld of achterstand en € 731.460 in kas. Het jaarloon van € 4.160.000 lag toen € 275.306 boven de geraamde capaciteit. Dat risico verdient navolging. Ook andere transacties beïnvloedden de kas en selectie.
* Santa Clara huurde in seizoen 2 eerst Jorge Navarro (rating 67) en daarna twee spelers van 74. De eerste bleef bij zijn eerste gelegenheid op de bank. Sevilla haalde hem op dag 28 terug na nul van negentig minuten bij een afspraak van 70%. Sevilla hield een negatieve ervaring over. Bij Sassuolo speelde Destiny Gallo tot dag 153 slechts 63,83% tegen 82% beloofd, terwijl de twee andere gehuurden hun doelen tot die dag haalden.

## Vertrouwen en vervolg

Bij 91 enkelvoudige plaatsingen in seizoen 1 met een concreet doel en twee speelbare clubs eindigde de geregistreerde huurervaring 75 keer positief bij een gehaald doel en één keer negatief. Bij vijftien gemiste doelen was het saldo acht keer negatief en zeven keer positief. De beoordeling weegt ook groei en de verwachte speeltijd bij de eigen club. De cijfers betreffen de ervaring van de verhuurder, geen automatische prijsaanpassing of akkoord.

Twee extra toezeggingen na overleg in seizoen 1 bleven onder hun vervolgdoel. Zonder partners gold dat voor één van één. Op dag 153 van seizoen 2 lagen de vier lopende vervolgen onder hun nieuwe doel. Dit zijn geselecteerde gevallen met risico op teleurstelling. Volg deze kleine groep uitgebreider in de nieuwe duurproef. Controleer ook clubs die in meerdere jaren veel huren, hun bank, eigen jeugd, positie na terugkeer en financiële ruimte.

De cijfers wijzen niet op een structureel overschot door samenwerking. Daar valt na één gezamenlijke volledige jaarvergelijking nog geen algemene conclusie aan te verbinden. Een vaste bovengrens zou bruikbare keuzes zoals bij Sparta belemmeren. Houd VID-40-02 en VID-40-03 open tot de langere vergelijking op de actuele uitgave. De clubregels en de controle op beloften blijven afzonderlijke toetsvragen.

## Herhalen

Vanuit de projectmap draait de volgende controle zonder de spelstand te wijzigen.

```sh
python3 -B tools/afhankelijk339.py ../scratch/controle327/slot337@2-153 ../scratch/controle327/zonder337@1-172
```

De resultaten staan ook in `moment.txt`. Zonder het achtervoegsel met seizoen en dag verwerkt het hulpmiddel alle beschikbare zomers en de recentste opgeslagen dag. Het controleert de rekenkern, startwaarde, gelijke startclubs en de uitschakeling van partners in de tweede meetmap. Bij meerdere plaatsingen van hetzelfde paar is één uitkomst voor de relatie niet aan één huur toe te schrijven. Die paren blijven buiten de telling van enkelvoudige plaatsingen.

Voor versie `51f4e554` is dag 27 van seizoen 1 apart met `python3 -B tools/afhankelijk339.py ../scratch/controle327/slot339@1-27` gecontroleerd. De velden met clubs, koppels, huurspelers, afwikkelingen en verhuurbewegingen waren gelijk. De latere cijfers hierboven horen uitsluitend bij `c94c9ab7`.
