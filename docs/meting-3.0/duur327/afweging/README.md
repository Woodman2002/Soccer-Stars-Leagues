# Een promotiebelofte nadat de ploeg is uitgeschakeld

**Waarom deze controle?** Bij vier van de dertien verlengingen in het [onderzoek na degradatie](../../duur257/genk/belangstelling.md) volgde na de gemiste promotie opnieuw een vertrekwens. Een speler kan van mening veranderen. Wel bleek de motor bij de onderhandeling op dag 164 nog voordeel toe te kennen aan een sportief al onhaalbare toezegging.

## Eén speler, twee eindsituaties

Hugo Bertrand (`paxausm-2`) speelde in beide tweede seizoenen voor Lorient (`c182`). Een ploeggenoot met dezelfde naam heeft een andere ID. Lorient besprak de promotie op dag 27. Bij de start van dag 164 was er geen duel meer te spelen en lag de eindplaats vast. De definitieve indeling na de licentiebeoordeling moest nog volgen. In de oorspronkelijke log tekende Bertrand die dag voor vier jaar tegen €9.211 per week in 121 en €9.100 in 257. In beide oorspronkelijke carrières werd de belofte op dag 172 als gemist geregistreerd.

We lazen elke ochtend opnieuw in en riepen alleen `planWindow20` aan, de gewone beoordeling van verkoop en verlenging. De [voor- en nameting](bertrand.json) bevat per proef drie varianten. De middelste verandert in het geheugen uitsluitend de bijdrage van de promotiebelofte aan de vertrekdruk van Bertrand wanneer zijn promotieraming op deze ochtend nul is. Dit is een controle van de oorzaak voor deze twee beslissingen.

| Archief en sportieve plaats | Variant | Verlaging van de druk door de belofte | Druk vóór onderhandeling | Nieuw weekloon | Overstapafspraak |
|---|---|---:|---:|---:|---|
| 121, zevende | Eerst, 8ad180ca | 2,7372 | 0,3330 | €9.200 | Nee |
| 121, zevende | Alleen de bijdrage weggelaten | 0 | 3,0702 | €9.400 | Ja |
| 121, zevende | Na correctie, 858d17b9 | 0 | 3,0702 | €9.400 | Ja |
| 257, vijfde | Eerst, 8ad180ca | 3,7363 | −1,8776 | €9.300 | Nee |
| 257, vijfde | Alleen de bijdrage weggelaten | 0 | 1,8587 | €9.400 | Nee |
| 257, vijfde | Na correctie, 858d17b9 | 0 | 1,8587 | €9.400 | Nee |

De uitkomsten van de controle en de correctie zijn voor alle vastgelegde individuele velden gelijk. In 121 komt de afweging boven de vertrekgrens van 3. Het oude verzoek stond gepauzeerd. De speler krijgt nu bij het verlengen de afspraak dat de club meewerkt aan een stap hoger (`step42`). In 257 blijft de druk onder de grens. In alle zes beoordelingen gaat zijn contract van twee naar vier jaar. De verklaring voor het verschil zit in de voorwaarden van de verlenging. Er is geen bewijs dat deze correctie op zichzelf tot meer transfers leidt.

## Het sportieve oordeel en de latere afrekening

In de voorgaande versie beoordeelde `levelChoice41` wie de belofte deed en voor welk seizoen. Die afweging gebruikte de belofte ook nog toen de ploeg al was uitgeschakeld. Bij de correctie onderscheidt `promotionResult49` een sportief onmogelijke, open en al behaalde promotie. Een raming van nul op de openingsdag kan bij een zwakke ploeg samengaan met een volstrekt open seizoen. Een zevende plaats kan nog wel een duel tegen degradatie opleveren, terwijl de tweede plaats uitzicht op promotie geeft. De datum van de laatste beroepszitting, gepubliceerde rangschikking, het soort nacompetitieduel en de uitslag bepalen wat de speler op dat moment kan weten.

Een oude belofte blijft bewaard voor de officiële beoordeling. Na de definitieve indeling behandelt `movement11` de afspraak. Herhaald bekijken, opnieuw laden en opnieuw controleren leverden in de geteste gevallen steeds één beoordeling op. Opnieuw beoordelen van het vertrekverzoek veroorzaakte geen tweede wijziging van vertrouwen, de vastgelegde afspraak, het oordeel over de trainer of het gewicht van een eerdere mislukking. Van de eerste elf gerichte controles vertoonden zeven het probleem op 8ad180ca. De dertien controles in `tests/promotiekans49.test.mjs` slaagden op 858d17b9.

## Herhalen vanuit de projectmap

De twee mappen met `before-2-164.v8.gz` komen uit de oorspronkelijke reeksen met seed 23901 en twintig beurten per helft. Het meetprogramma controleert de kenmerken van de workers. De eerdere tussenversie levert ook de afzonderlijke controle. In `bertrand.json` staat `initial` voor de geladen ochtend inclusief de bewaarde status van het verzoek. `decision` is de toestand na de beoordeling op diezelfde dag. Een open promotiebelofte op dat moment is nog geen oordeel over nakoming.

```bash
for v in 121 257
do
  node tools/afweging327.mjs "../scratch/controle$v/dist" ../scratch/controle327/definitief 2 164 paxausm-2 --vooruitzicht
  node tools/afweging327.mjs "../scratch/controle$v/dist" ../scratch/controle327/belofte/dist/site 2 164 paxausm-2 --vooruitzicht
done
SSL_SITE=../scratch/controle327/belofte/dist/site node --test --test-concurrency=1 tests/promotiekans49.test.mjs
```

