# Clubrelaties bij een antwoord of een afgebroken koop

## Wanneer een afzender van gedachten verandert

**De Graafschap nodigde Heracles uit en wees daarna een te laag bod van Heracles af.** De computerclub kon bij het antwoord van een andere computerclub nog van de samenwerking afzien. Een menselijke ontvanger kon dezelfde uitnodiging alsnog aannemen zonder herbeoordeling door De Graafschap. De oude tussenversie `d4e6bda7` gaf dan een tip over Yari Mertens. Een tip leverde geen speler, korting of recht op een huur op.

De [vijf gerichte proeven](../../../../tests/partnerantwoord49.test.mjs) gebruikten Heracles als startclub in reeks 23901. In de eerste dagronde stuurt De Graafschap zelf de uitnodiging. De volgende punten zijn op tussenversie `65ec2c1b` gecontroleerd.

1. Heracles biedt € 1.000 voor Niels Blom met een contract voor twee seizoenen en vraagt vandaag antwoord. De Graafschap wijst het bod af. De onderlinge band gaat van 0 naar −0,119. Op dag 1 ziet De Graafschap af van samenwerking in drie vergelijkingen. We laten Heracles zelf antwoorden, laten de automatische vertegenwoordiger van Heracles antwoorden en leggen in een derde kopie een voorstel van Heracles aan De Graafschap voor. Zonder het onderbod komt in alle drie de gevallen een afspraak tot en met seizoen 2 tot stand. De proef verwisselt alleen de wijze van antwoorden of de richting van het voorstel.
2. **Herstel zonder partnerschap** lukt in dit geval door op dag 4 Bram van der Meer voor de actuele vraagprijs van € 240.000 te kopen. De band wordt positief. De clubs mogen opnieuw overleggen en bereiken op dag 5 een akkoord. Een latere opzegging wist de ervaring met de koop niet.
3. De afzender houdt rekening met andere lopende afspraken en eigen voorstellen. Een ongevraagde uitnodiging van een derde club legt geen beslag op zijn aandacht. De uitnodiging waarop hij antwoord krijgt, telt geen tweede keer mee.
4. Een afzonderlijk ingericht verlengingsvoorstel in seizoen 2 wordt na een nieuw transferverbod ingetrokken. De afspraak tot en met seizoen 2 loopt door. Zonder verbod volgt in deze situatie verlenging tot en met seizoen 3.
5. Bij een overstap naar De Graafschap kan de nieuwe trainer het open voorstel aan Heracles zelf intrekken of laten staan. De computer legt de trainer geen eigen oordeel op. De trainer kan ook niet namens Heracles antwoorden.

Bij de [mobiele proef](../../../../tests/partnerantwoord49.py) is het bod ingevoerd via de transfermarkt en het gesprek met Niels Blom. Na het openen van de oorspronkelijke uitnodiging en de keuze **Akkoord gaan** geeft de clubkaart de reden voor de intrekking. Na opslaan en herladen staat één bericht voor Heracles in de inbox. De oude uitnodiging vraagt geen actie meer. De relatie blijft negatief en de kassen en selecties zijn ongewijzigd. De proef slaagde op bediening `ac0f08e9` met bijgewerkte stijl `dc01a21a` bij zeven schermformaten en dubbele tekstgrootte. De eerder te kleine uitlegknop **Wat telt mee?** heeft nu een minimale hoogte van 44 pixels.

Naast de vijf nieuwe spelproeven slaagden alle twaalf bestaande proeven voor [partnerschappen](../../../../tests/clubpartners49.test.mjs) en beide proeven voor [clubrelaties en betaalrisico](../../../../tests/clubrelatie49.test.mjs).

## Huurervaring bij een later belangenconflict

**De huur van Jonas Dahl bij Beveren is uitgevoerd, ook als de verplichte koop daarna vervalt.** In de eerdere tussenversie `65ec2c1b` ging bij een later belangenconflict de ervaring met de gespeelde minuten verloren wanneer de koop op een vaste datum moest plaatsvinden. Bij de Europese voorwaarde bleef de sportieve ervaring al behouden. De geregistreerde redenen waren respectievelijk een voortijdig einde en een gewone afronding. Een eerste controle bij PSV en Feyenoord met een meerderheidsbelang van 51% liet hetzelfde verlies zien. De vaste herhaling gebruikt een kleiner belang bij twee andere clubs.

De [twee proeven met acht varianten](../../../../tests/huurervaring49.test.mjs) starten bij Fulham in reeks 23901. We gebruiken de oorspronkelijke selecties, spelers, kassen en aandeelhouders. Fulham huurt Jonas Dahl met 75% loonbijdrage, 75% beloofde speeltijd en een volledige storting van de koopsom in depot. De huursom is € 26.000 en het depot € 532.000. Er is geen partnerschap.

- Voor een vaste vergelijking zetten we tien inzetbare wedstrijden in de minutenregistratie, met ofwel 0 ofwel 810 van 900 minuten gespeeld. Voor het geval met een Europese voorwaarde nemen we aan dat Fulham zich voor Europa heeft geplaatst.
- In één kopie koopt dezelfde persoon via de gewone aandelentransacties 1% in elke club. We vullen alleen het privévermogen voor die aankopen aan. In de proef met een vaste koopdatum kosten de belangen € 746.000 en € 135.000. De andere kopie heeft geen dubbele belangen.
- We verwerken de verplichte koop op de optiedag of aan het einde van het seizoen. We herhalen de verwerking om een tweede boeking uit te sluiten en controleren het spelersdossier, de kassen en de bestemming van de speler.

| Uitkomst in tussenversie `6d958e6f` | Zonder belangenconflict | Met belangenconflict |
| --- | ---: | ---: |
| Huurervaring bij 0 van 900 minuten | 1, vertrouwen −0,445 | 1, vertrouwen −0,445 |
| Huurervaring bij 810 van 900 minuten | 1, vertrouwen +0,374 | 1, vertrouwen +0,374 |
| Mutatie clubkas Fulham | −€ 558.000 | −€ 26.000 |
| Mutatie clubkas Beveren | +€ 558.000 | +€ 26.000 |
| Eindbestemming en reden | Fulham, verplichte overname | Beveren, belangenconflict |

Het huurvertrouwen is hier de beoordeling van de afgeronde verhuur door Beveren. De totale clubrelatie kan ook door de werkelijk uitgevoerde koop veranderen. Een belangenconflict blokkeert die koop. Het depot gaat dan terug en de ervaring met de huur blijft gelden. Beide afhandelingsmomenten slaagden voor beide minutenstanden.

Deze gevallen tonen de beslissingen bij bekende omstandigheden. Ze geven geen frequentie van conflicten of van samenwerking in een lange loopbaan. De kalender en de wedstrijdgegevens zijn voor de gerichte vergelijkingen apart ingesteld. Er is geen nieuw seizoen doorgerekend.

## Herhalen vanuit de projectmap

Voer na een volledige bouw de volgende opdrachten uit. De genoemde versies hierboven zijn tussenstanden. De browserproef gebruikt standaard de Pages-ZIP en ondersteunt voor een los proefpakket de omgevingsvariabele `SSL_SITE`.

```sh
node --test --test-concurrency=1 tests/clubpartners49.test.mjs tests/clubrelatie49.test.mjs tests/partnerantwoord49.test.mjs tests/huurervaring49.test.mjs
python3 -B tests/partnerantwoord49.py
```
