# Contractbedragen in 3.0

## Welk bedrag hoort bij welke datum?

Bij een verlenging vervangt het nieuwe contract de resterende duur meteen. Een nieuwe winteraanwinst vanaf dag 164 krijgt het resterende deel van dit seizoen én het overeengekomen aantal seizoenen. Voor een overstap komende zomer begint het loon in het volgende seizoen. Een huurder draagt alleen zijn loonaandeel. De internationale offerte en de feitelijke afhandeling vragen dezelfde beslisdatum op. Bij een later antwoord kan die datum wijzigen. Een voorstel boekt geen geld.

De uitklapregel in de offerte toont het loon bij gelijkblijvende voorwaarden per week, per volledig seizoen van 52 weken, per werkelijk betrokken seizoen en over de looptijd. Het vaste totaal omvat de onmiddellijke betaling en eventuele tweede termijn. Premies per duel van minstens 20 minuten, doelpunt, promotie, titel en Europees ticket staan apart. Hetzelfde geldt voor een optioneel extra jaar en een afgesproken loonstap bij promotie of degradatie. Als afkoop minder opbrengt dan de betaalde som plus tekengeld vergelijkt het scherm de loonvraag met en zonder de afspraak. Het gaat om twee vraagprijzen onder verder gelijke omstandigheden, zonder een afgedwongen overstap of een verborgen ondergrens te tonen.

Bij een tegenbod blijven het eigen voorstel en het ontvangen voorstel naast elkaar staan. Een aangepast concept laat ze ongemoeid. De aparte samenvatting noemt alleen gewijzigde onderdelen. Een aanvullende proef vond dat bij een wijziging in het pakket een ingeleverde premie buiten deze samenvatting kon vallen. De vergelijking gebruikt nu dezelfde normalisatie als het spelersgesprek. Het contract tussen clubs, de rol en het loon van de speler blijven te onderscheiden.

## Controles

- In `tests/contractkosten.test.mjs` zijn korte en lange kalenders, vijf data inclusief de overgang 163–164, aankoop en verlenging vergeleken met de daadwerkelijk getekende duur. Ook een internationale aankoop, wijziging van uitsluitend premies of clausules en meerdere soorten tegenbod zijn nagerekend.
- `tests/contractkosten.py` toont bij € 15.123 per week vanaf halverwege het jaar € 393.198 plus € 786.396 aan loon. Met € 7.000 tekengeld wordt dat € 1.186.594. De € 1.000 per doelpunt staat daarbuiten. Bij afkoop voor € 1.000 meldt het scherm € 6.000 verschil met het tekengeld en de twee loonvragen. Het tekort blokkeert de handtekening in het ongedekte voorbeeld. In de betaalbare variant tekent Bradley Dupont voor € 15.848 per week tot 24 december 2027. De gewijzigde einddatum is in de selectie gecontroleerd en de duur en het loon zijn teruggelezen uit de export.
- `tests/huuraandeel.py` controleert een overeengekomen verdeling van € 25.000 bij de werkgever PSV en € 75.000 bij de huurclub Feyenoord aan beide kanten. De toegangscontrole staat bij de contractpartijen. De proef gebruikt een bestaande huur met een aangepaste verdeling. Beide schermproeven lopen in een offline Chromium-installatie van de ZIP op zeven vensterformaten en ook met dubbele tekst op het smalste venster.
- `tests/voorstel.py` controleert de vrije invoer, de loonvraag en de keuzes 5%, 10% en 15% daaronder, de tegenvraag en een gesplitste aankoop. Een weekloon gebruikt hele euro’s. Clubsom en tekengeld volgen de bestaande biedstap van € 1.000.
- `tests/premiepad.test.mjs` controleert betaling bij 19,999 en 20 minuten, twee doelpunten, een kort bekeroptreden en uitsluiting van oefenduels en interlands bij een eigen en een gehuurde speler. Bij de jaarovergang zijn voor zes clubs de divisietitel, promotie en toewijzing van een Europees ticket tegen de afgesloten grootboekpost gecontroleerd, ook bij aflopende contracten. Na sluiting is de nieuwe lopende post leeg. Een afkoopsom bij degradatie werkt alleen na de degradatie bij een doorlopend contract.
- `market.test.mjs`, `afkoop45.test.mjs`, `clausulebedragen42.test.mjs`, `huurpremie45.test.mjs` en `termijnkeuze44.test.mjs` dekken onder meer doorverkoop over winst, opeenvolgende verkopen, ondeelbare termijnen, eerder betaald voorschot, voorwaarden bij promotie en degradatie en de kosten van een lager afkoopbeding.

## Wat betekent een jaar erbij? · 13-06

Bij je eigen speler kies je de extra jaren. In het gesprek met Boaz Kuipers van PSV loopt het oude contract tot 24 december 2027. Eén jaar erbij loopt tot 24 december 2028, twee tot 24 december 2029. In beide gevallen vervangt het afgesproken weekloon het oude loon vanaf de ondertekening. Het privévermogen van de trainer verandert daardoor niet.

| In de proef | Loon per week | Tekengeld voor de speler | Kas van PSV na ondertekening |
| --- | ---: | ---: | ---: |
| Oude afspraak | € 14.800 | Geen nieuwe betaling | € 7.100.774 |
| Eén jaar erbij | € 13.000 | € 41.000 | € 7.059.774 |
| Twee jaar erbij | € 12.500 | € 48.000 | € 7.052.774 |

Dit zijn afzonderlijke overeenkomsten vanuit dezelfde uitgangspositie. De offline proef heropent ze na export en import. In het contractenoverzicht staan de nieuwe datum, het loon en de melding dat de speler vandaag getekend heeft. Een kortere looptijd, dezelfde einddatum, een gewijzigde aanbieding bij de handtekening en onmiddellijk opnieuw tekenen worden ook aan de onderhandelingstafel geweigerd. Op de volgende dag kan de trainer de bestaande afspraken overnemen in een verlenging die echt later eindigt. Het lopende jaar en de vijf toekomstige seizoenen van de begroting vormen de planningshorizon.

- In de gerichte proef op dag 163 koos Lars Brouwer bij PSV voor één seizoen extra, een kleinere rol en € 8.000 per week in plaats van € 8.300. Hij kreeg € 19.000 tekengeld. De test bewaart de nieuwe rol en controleert het saldo na laden.
- Bij twee concurrerende voorstellen verhoogde de speler zijn looneis. Het verlengingsbod van € 24.300 kon hij nog wel verkiezen boven het andere pakket. Na een al getekend voorcontract in een andere proef stond de speler nog op de oude loonlijst. Ook een dubbel zo hoog loon voor twee, drie of vier jaar kon die afspraak na laden niet meer verbreken.
- Herhaal met `tests/looptijd49.py`, `tests/doorstroom42.py` en de Node-proeven `player-dialogue`, `precontract42`, `compare-renew42` en `resterend-loon42`. De gerichte proeven plaatsen het gesprek op de genoemde dag. Ze simuleren geen volledig seizoen.

Voor trainers gelden aparte ingangsdata. Zie [zelf verlengen](meting-3.0/trainertermijnen49.md) en [een trainer aanstellen of behouden als eigenaar](meting-3.0/aanstellen-eigenaar49.md).
