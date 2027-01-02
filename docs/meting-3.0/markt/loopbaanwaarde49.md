# VID-33-01 · Spelerskaart na een overstap

Een speler die na zijn overstap op de bank bleef, ontbrak bij zijn nieuwe club op **Cijfers**. Onder **Clubs** stonden streepjes voor zijn wedstrijden en goals. De wedstrijdklok had zijn nul minuten al gemeten. In de [loopbaanregistratie](../../../src/world/deals/spelersloopbaan.js) ontstaat de regel van een nieuwe club pas bij een optreden of bij de [seizoensafsluiting](../../../src/world/deals/seizoensafsluiting.js).

De [spelerskaart](../../../src/ui/career/loopbanen.js) raadpleegt daarom ook de [officiële inzet per seizoen en club](../../../src/world/career.js). Een ontbrekende regel krijgt alleen nul duels, minuten en goals als er een officiële wedstrijd is vastgelegd met nul optredens en nul minuten. De bekende optredens moeten samen het loopbaantotaal verklaren. Eerdere rijen en gemeten optredens gaan voor. Een ondertekende transfer of oefenduel alleen volstaat niet. Nul optredens levert geen wedstrijdcijfer op.

De aanvulling bestaat alleen bij het tonen van de kaart. De chronologische clubperiodes, de ratinggrafiek en het opgeslagen dossier blijven gelijk. Bij een oud dossier zonder controleerbare inzet blijft de beperking bestaan.

## Proef

Voer vanaf de projectmap op een uitgepakte versie met de bijbehorende broncode uit.

```sh
SSL_SITE=dist/site node --test tests/loopbaanwaarde49.test.mjs
```

De [drie controles](../../../tests/loopbaanwaarde49.test.mjs) lezen de schermteksten uit de spelbundel vóór het openen van het venster. De proef zet de opstellingen, overstap en wedstrijdklokken gericht op. Het spel verwerkt de wedstrijden, overeenkomst en seizoensregels. Dit toetst de berekening en weergavetekst. De bediening op het scherm wordt afzonderlijk getoetst in [videos49.py](../../../tests/videos49.py).

* In de eerste clubwedstrijd speelde de speler 90 minuten. Na de overstap voor € 45.000 op dag 8 bleef hij 90 minuten op de bank. Bij de vorige bouw ontbrak de regel van de nieuwe club. In de proefbundel zien de eigen trainer en een andere trainer dezelfde cijfers, beide clubs, de datum en het bedrag. Het eerdere cijfer telt één keer. Het spelersobject blijft gelijk.
* Bij alleen een oefenduel, een onvolledige loopbaan of een reeds aanwezige seizoensregel verschijnt geen extra nulregel. Bij wisselen van seizoen blijft de nul bij het juiste jaar.
* De waardeproef hieronder gebruikt dezelfde speler uit dezelfde beginstand. Alle drie de controles slaagden op de afzonderlijke proefbundel.

## Waarom de ratinggrafiek geen historische marktwaarden oplevert

De bestaande [loopbaankaart](../../spelersloopbaan-3.0.md) toont gemeten vaardigheden en ratingverandering. De [groeigegevens](../../../src/world/deals/spelersontwikkeling.js) en het [archief](../../../src/world/deals/archief-en-prijzen.js) bevatten geen volledige reeks gedateerde marktwaarderingen. De [waardefunctie](../../../src/core/players/vaardigheden.js) gebruikt ook de resterende contractduur, fitheid, blessures, marktgegevens en recente inzet. Die invoer is niet per meetdatum bewaard.

| Beginstand 23901, eerste speler van c0 | Rating | Berekende marktwaarde |
| --- | ---: | ---: |
| Eén contractjaar | 79 | € 7.794.000 |
| Drie contractjaren | 79 | € 8.769.000 |

Alleen de contractduur wijzigt in deze vergelijking. De factor vóór afronding is 2 tot de macht 0,17. Het verschil van € 975.000 laat zien waarom terugrekenen vanuit dezelfde vaardigheden geen eenduidig antwoord geeft.

Een overeengekomen transfersom, een openbare vraagprijs en een waardering hebben elk een eigen betekenis. Alleen de bevoegde club ziet op deze kaart de actuele eigen waardering. De andere trainer ziet waar beschikbaar een openbare vraagprijs. Voor een betrouwbare grafiek in euro’s zijn echte waarderingen op bekende datums met de juiste inzagerechten nodig. Er zijn geen historische bedragen aangevuld en geen nieuwe metingen in de opslag toegevoegd.
