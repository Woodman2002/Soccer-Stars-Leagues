# Welk kantoor krijgt het scoutingsrapport?

Bij Magdeburg betaalde de club op dag 0 € 430 voor Ritsu Hashimoto. Daarna ging het belang van de eigenaar van 51% naar 50%. Via een nog openstaand kantoor kon de verwerking op dag 5 al beginnen. Bij het schrijven naar dat vervallen kantoor stopte de verwerking. De opdracht stond toen al als voltooid geregistreerd en de club miste het rapport.

De [controle](../../../tests/scoutwissel49.test.mjs) reproduceerde dit vóór de correctie. Nu ziet het oude kantoor geen opdrachten meer en kan het de order ook niet annuleren, starten of uitbetalen. In de rechtmatige clubadministratie komt het rapport op dag 5 één keer binnen. Het kost de club geen tweede betaling. Dezelfde controle is na een export en import herhaald. De trainer van PSV krijgt dit rapport niet.

## Verouderde rapporten

Het spel liet de inhoud al ieder seizoen met 18 informatiepunten afnemen. Een persoonlijk rapport begon op 52 punten, een gebiedsrapport op 39. In seizoen vier na een rapport uit seizoen één is die bijdrage bij beide nul. De oude registratie kon op zichzelf nog de doorslag geven bij de vraag of de club de speler kende. Een afzonderlijke lijst met historische rapporten hield dat effect ook bij het menselijke kantoor in stand.

Het actuele zoekadvies, de zoekopdracht en de afweging van de computer gebruiken nu dezelfde geldigheidsduur. Het dossier van de club blijft beschikbaar met de datum en het label **Verouderd**. De speler kan bekend blijven via bijvoorbeeld een lopende zoekactie, een openbare vraagprijs, de eigen shortlist of de contacten van de club. De [schermcontrole](../../../tests/scoutkaart49.py) bewaart een rapport van Rafael Nascimento en vergelijkt na drie jaar de huidige inschatting met de bewaarde inschatting. De oudere momentopname blijft leesbaar.

| Reeks en ochtend | Dossiers in alle clubs | Verlopen bij een speler van een andere club | Verschil door alleen dat oude dossier vóór en na | Via andere weg bekend |
|---|---:|---:|---:|---:|
| 257, seizoen 4 | 6.688 | 1.460 | 226 → 0 | 1.234 |
| 121, seizoen 5 | 8.533 | 3.614 | 511 → 0 | 3.103 |
| 121, seizoen 10 | 18.771 | 11.029 | 1.525 → 0 | 9.504 |

Dit zijn combinaties van een club en een speler. Eén speler kan bij meer clubs in het bestand staan. In de eerste reeks was het oude bezoek van FC Twente aan Johan Moreno zo'n doorslaggevend gegeven. De [herhaalproef](../../../tools/scoutverval49.mjs) verwijdert voor de vergelijking telkens één verlopen waarneming in het geheugen. Alle overige gegevens blijven gelijk. Hij herstelt de waarneming vóór de volgende vergelijking. De opgeslagen wereld blijft ongewijzigd.

Gebruik uitsluitend vertrouwde lokale uitvoer van de simulator.

```sh
node tools/scoutverval49.mjs "$PROEF257/before-4-0.v8.gz" "$PROEF121/before-5-0.v8.gz" "$PROEF121/before-10-0.v8.gz"
node --test tests/scoutwissel49.test.mjs tests/scout-handover42.test.mjs
python3 -B tests/scoutkaart49.py
```

Deze proef telt vindbaarheid. Ze zegt niet hoeveel spelers er na de gewijzigde zoekopdracht een bod of een transfer krijgen.

## Wie kent een bod of een voornemen?

De [proef met twee kantoren](../markt/kantoorprijs49.md) verplaatst het belang van de eigenaar en houdt de echte verkoopdossiers gelijk. Een vertrouwelijke openingssom via het andere kantoor verandert de eigen prijs dan niet. Een verboden of verlopen volger verdwijnt uit de gemelde belangstelling, de looneis en de prijs. De openbare contacten zijn ook uit te lezen wanneer de loonvoorstellen van derden ontoegankelijk zijn. Een inschatting van interesse bij een speler gebruikt de verwachte speeltijd, zichtbare beschikbaarheid en het verschil in sportief niveau. Een weigering blijft mogelijk. Een getekende overstap levert geen nieuwe interesse-inschatting op.

De [aanlegproef](aanleg49.md) behandelt het onderscheid tussen een waargenomen ontwikkeling en de verborgen aanleg. De hercontrole vond een concreet gevolg bij de Belgische werkgever met het eerdere clubbestand en startwaarde 23901. De scout zag bij Conor Walker eerst een mogelijke piek van 64 en na de correctie 66. Bij een kas van € 10 miljoen veranderde het voorstel van huur in koop. Het eindbod na een tegenvoorstel bedroeg € 1.896.000. Een afzonderlijke herhaling met alleen de oude inschatting van 64 herstelde de voorkeur voor huur. Bij een kas van € 5 miljoen verkoos de club ook bij 66 huur. De [vaste controle](../../../tests/wereldcontacten42.mjs) varieert Walkers verborgen aanleg tussen 52, 67 en 95. De scout behoudt in alle zes gevallen zijn inschatting. Binnen elke kaspositie blijven alle velden van het voorstel gelijk.

## Wanneer is pensioen bekend?

Een eigenaar kon de naam van een trainer al missen op basis van diens latere pensioenbesluit. Ook een vacature kon die beslissing voortijdig verraden. De openbare lijst gebruikt nu de aankondiging bij het wekelijkse overleg vanaf dag 105. Een trainer kan tijdens een gesprek over een langer contract al eerder zelf vertellen dat hij na dit seizoen wil stoppen. De aankondiging staat bij de persoon en blijft bij herladen bewaard.

Op dag 40 kon de eigenaar van PSV Leopold Reiter van Darmstadt benaderen. Reiter weigerde twee jaar. Zonder afschrijving of verandering van werkgever volgde een voorstel voor de rest van het seizoen. Dat accepteerde hij. Darmstadt stelde een interim-trainer aan. Afzonderlijke proeven volgen een aangekondigd vertrek, een ontslag vóór de aankondiging, een wisseling van werkgever, herladen en de uiteindelijke jaarwisseling. Een ontslag veroorzaakt op zichzelf geen pensioen.

De [gesprekken op 320 en 360 pixels](../../../tests/coach_owner.py) zijn in Chromium met aanraakbediening gecontroleerd. De [spelproef](../../../tests/pensioenbericht49.test.mjs) toetst de beslissingen en de geldstromen. De controles op [medische informatie](../../../tests/herstelkennis49.test.mjs) en [karakter](../../../tests/herstelkarakter49.test.mjs) behandelen de verschillen tussen een dossier en wat een andere club tijdens een zoekopdracht mag weten.
