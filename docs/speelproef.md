# Speelproef op een telefoon

Dit is een uitvoerplan. Er zijn voor dit document geen fysieke telefoons of vijf proefpersonen getest. Houd metingen op een toestel, nagebootste schermen, automatische controles en ervaringen van mensen afzonderlijk bij.

## Eén ronde op een echt toestel

Gebruik een kopie van een carrière. Noteer versie, toestel, systeem, browser of geïnstalleerde webapp, beschikbare ruimte, verbinding, club, seizoen en startdag. Houd helderheid en geluidsniveau gelijk, koppel de lader los en noteer begintijd en accupercentage. Vergelijk versies op hetzelfde toestel vanuit dezelfde beginsave.

1. **Start online.** Meet van aantikken tot de eerste werkende knop en tot ‘Gereed voor offline spelen’. Noteer de getoonde MB voor kern en liederen apart. Open de geïnstalleerde app eerst één keer online als je die gebruikt.
2. **Speel tien dagen vooruit.** Kies een datum tien dagen verder. Tik tijdens de verwerking op ‘Stop na deze dag’. Noteer de laatste verwerkte dag en de hervatdatum. Handel verplichte keuzes af en ga verder tot de gekozen datum. Meet totale tijd en eigen bedenktijd apart. Let op haperingen, gemiste tikken of een overgeslagen dag.
3. **Speel één heel duel.** Kies vijf spelers, sleep een schijf, annuleer een schot en schiet opnieuw. Wissel, speel door tot de uitslag en open het verslag. Controleer effecten, geluid uit en aan en aanrakingen aan de schermrand. Noteer de uitslag en laatste geslaagde opslag.
4. **Herstart offline.** Sluit het spel, schakel vliegtuigstand in en open dezelfde app of hetzelfde webadres. Controleer datum, uitslag en verslag zonder liederen. Onderbreek daarna online de optionele download en herhaal de offline start. Rond de download af en controleer offline ook een beschikbaar clublied.
5. **Noteer belasting.** Schrijf eindtijd, accudaling in procentpunten, merkbare warmte, vertraging en eventuele waarschuwingen op. Stop bij een warmtewaarschuwing. Eén ronde voorspelt geen accuduur.

Controleer aanvullend op 320, 390 en 412 CSS-pixels, liggend en op desktop. Herhaal met 200% tekst. Blijven bedrag, termijn, bevestigen en terug bereikbaar, ook met open toetsenbord? Controleer contrast, meldingen zonder kleur, minder beweging, toetsenbordfocus en voorleesvolgorde met TalkBack of VoiceOver. Noteer of knoppen van circa 44 × 44 pixels ook in de praktijk raakbaar zijn.

## Vijf mensen zonder uitleg

Laat ieder afzonderlijk beginnen op Overzicht. Gebruik per opdracht een verse kopie met dezelfde club, rechten en haalbare uitgangssituatie. Vergelijk 2.46.1 en 2.47. Laat drie mensen met de oude versie beginnen en twee met de nieuwe. Wissel de taakvolgorde per persoon. Geef alleen de opdracht links, zonder menunamen, demonstratie of hints. De ingebouwde uitleg mag de speler gebruiken of overslaan.

|Opdracht voor de speler|Wat de waarnemer controleert|
|---|---|
|Vervang een basisspeler door een reserve en bewaar je vijf.|De gekozen speler staat na heropenen in de basis.|
|Probeer de genoemde speler van een andere club te kopen binnen je budget.|De speler begrijpt prijs en loon en heeft een bod verstuurd. Akkoord van de verkoper is geen vereiste.|
|Probeer de genoemde aflopende speler langer te houden.|De juiste speler krijgt een verlengingsvoorstel met herkenbare looptijd en kosten.|
|Zoek uit waarom er straks te weinig geld is en wat jij vandaag kunt doen.|Bedrag, uiterste datum en een haalbare actie passen bij het mandaat.|
|Begin zelf aan het duel van vandaag.|Het speelveld opent met de bedoelde ploeg en het duel is niet gesimuleerd.|

Noteer per versie, persoon en taak zelfstandig gelukt, afgebroken of hulp nodig, tijd, eerste keuze, verkeerde tikken en waar iemand vastliep. Vraag pas daarna wat diegene verwachtte. Rapporteer aantallen op vijf en tijden per taak. Benoem leereffecten bij de tweede versie. Leg geen echte privégegevens vast.

## Wat vertalen vergt

De [schermkaart](schermkaart.md) laat zien welke teksten gedeeld zijn. In [de navigatie](../src/ui/career/navigatie.js) sturen Nederlandse namen als ‘Rapporten’ ook de route. Scheid eerst vaste sleutels van vertaalbare labels. Behoud opgeslagen waarden, eigennamen en bestaande berichten. Geef nieuwe zinnen, meldingen, voorleesteksten en meervouden één vertaalbare vorm met invulvelden.

[Bedragen en aantallen](../src/ui/shared.js) gebruiken Nederlandse scheidingstekens. Stem invoer en weergave per taal op elkaar af. Behoud euro’s, de interne rekeneenheid en exacte contractbedragen. Controleer ook datums, sorteren en zoeken. Probeer eerst langere proefteksten op smalle schermen en controleer of hetzelfde bedrag en dezelfde actie terugkomen na opslaan en openen. Er is geen vertaling ingevoerd.
