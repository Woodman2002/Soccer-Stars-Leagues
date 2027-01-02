# Wie zat er op de tribune?

Via Geld → Jaarplan, sponsors en publiek → Verkoop en bezoekers kun je de verdeling per thuiswedstrijd openen. De eigenaar heeft rechtstreeks toegang tot dit blok. De wedstrijduitslag gebruikt dezelfde opgeslagen cijfers. Bij een ouder verslag blijven onbekende gegevens weg. Een latere verbouwing of verhuizing verandert het verslag niet.

## Rekening van een thuisduel

Bij de gecontroleerde verbouwing waren van 35.000 plaatsen 1.800 tijdelijk gesloten. De 8.399 abonnementen lieten 24.801 plaatsen beschikbaar voor losse verkoop. Daarvan werden 16.402 verkocht voor € 11 per stuk. De 940 niet gebruikte abonnementen gingen geen tweede keer in de verkoop.

| Plaats | Aantal |
| --- | ---: |
| Aanwezig in thuisvakken | 23.700 |
| Aanwezig in het uitvak | 161 |
| Abonnementhouder afwezig | 940 |
| Niet verkocht | 8.399 |
| Gesloten | 1.800 |
| Totaal | 35.000 |

Losse verkoop bracht € 180.422 binnen. Van het eerder ontvangen abonnementsgeld werd € 61.193 aan deze wedstrijd toegerekend. De controle heeft de overige thuisduels laten vervallen en de resterende vooruitbetaling geheel teruggedraaid. De kasproef rekent ook de omzet, de inkoop van daadwerkelijk verkochte shirts en sjaals, de horecamarge en de organisatiekosten na. Een tweede aanroep van dezelfde afrekening boekte niets.

## Wat de raming wel en niet meet

De totale vraag naar losse kaarten bevat de aantrekkingskracht van de tegenstander al. Daarbinnen concurreert de reizende achterban met de thuisaanhang om werkelijk verkochte kaarten. Voor de bereidheid om te reizen telt de aanhang, steun, wedstrijdsoort, rivaliteit en de prijs ten opzichte van het gewone prijsniveau van de uitclub. Omdat betrouwbare reisafstanden ontbreken gebruikt de berekening als kostenaanname twee lokale toegangsprijzen voor een reis binnen het land en drie voor een internationale reis. Een sterkere rivaliteit maakt het publiek bereid verder te reizen. Deze schatting bepaalt de verdeling binnen de losse verkoop. Zij voegt geen tweede opbrengst, reiskostenpost, schotvoordeel of verandering in fitheid toe.

Voor een gewoon thuisduel ziet de eigenaar de reactie op een prijsverandering vooraf. In de prijsproef leidde € 98 tot de waarschuwing voor mogelijke protesten en € 5 tot geen verwachte klacht. De prijs van topduels staat apart. Zelfs bij een Europese derby in een knock-outronde wordt de gekozen toeslag één keer berekend. Een club zonder ingeroosterde thuisdatum verkoopt vooraf geen abonnementen. De offerte maakt dan duidelijk dat een raming voor een los thuisduel voorwaardelijk is.

In een gecontroleerde vergelijking bij dezelfde tegenstander en prijzen gaven zes zeges 26.869 aanwezigen en zes nederlagen 22.763. Na verandering van alleen de klasse na die verliezen kwam de schatting op 20.323. Deze proef isoleert de invloeden van resultaten en niveau. Een echte titelrace en een daaropvolgend seizoen hebben meer invloeden, waaronder vernieuwde abonnementen en vertrokken spelers.

## Herhalen

- tests/publiek49.test.mjs bevat vijf proeven met de spelmotor. De oude offerte toonde bij nul thuisduels ten onrechte abonnementen. De oude prijsraming miste de reactie. Beide fouten traden op vóór de correctie en zijn opnieuw getoetst.
- tests/publiek49.py opent een oude en een nieuwe registratie via de uitgepakte offline ZIP op 320, 390, 844 en 1280 pixels. De eerste toont alleen de twee bekende aantallen. De tweede toont alle vijf. In het duel met Feyenoord sluit 21.799 + 3.785 + 655 + 6.961 + 1.800 aan op 35.000.
- tests/sponsors42.py controleert de eigenaar, de wijziging, opslaan, onderhandelen en offline hervatten. Ook de 64 gecombineerde controles van bezoek, comfort en accommodatie en de 66 van inkomsten, begrotingen en sponsorbesluiten zijn apart uitgevoerd. De reeksen overlappen met andere controles.

## Dezelfde telling op de tribune

De eerste proef wees uit dat een lege tribune en een volle tribune in de tekening dezelfde mensen hadden. Bij nul bezoekende supporters kon ook uit het uitvak voluit gejuich klinken. De livewedstrijd gebruikt nu de bezetting van de toegankelijke vakken en het aandeel bezoekers uit de bestaande kaartberekening. Ook na een goal verschijnt er geen extra publiek. De tribune telt maximaal 276 getekende personen. Het aantal figuren is een afgeronde verbeelding, de verkochte aantallen in het kasboek blijven exact.

| Gecontroleerde invoer bij 33.200 plaatsen | Bezoekers | In uitvak | Figuren | Waarvan uit |
| --- | ---: | ---: | ---: | ---: |
| Leeg | 0 | 0 | 0 | 0 |
| Lage bezetting | 2.000 | 200 | 17 | 2 |
| Aantallen van de eerdere verbouwing | 23.861 | 161 | 198 | 1 |
| Vol zonder bezoekend vak | 33.200 | 0 | 276 | 0 |
| Vol met een kwart uitpubliek | 33.200 | 8.300 | 276 | 69 |
| Opnieuw leeg | 0 | 0 | 0 | 0 |

`tests/tribune49.py` gebruikt op één oefenbord deze zes invoeren rechtstreeks bij de tekenfunctie. Dezelfde teams en balposities maken een precieze pixelvergelijking mogelijk. De benaming ‘derby’ in de proefcode is een weergavekeuze in een test. De clubs van het oefenduel zijn geen gereconstrueerde derby. In het speelgebied was er geen pixel verschil. Vier aanraakpunten gaven bij alle weergaven dezelfde veldcoördinaten. Terugschakelen naar leeg leverde het oorspronkelijke beeld op. De eerste controles vergelijken zelf opgeslagen aantallen uit een carrièredag met de verkoopregistratie.

[Lege tribune](meting-3.0/beelden/tribune-leeg.png) · [Tijdens de verbouwing](meting-3.0/beelden/tribune-verkoop.png) · [Groot uitvak](meting-3.0/beelden/tribune-derby.png)

## Geluid uit beide vakken

`tests/tribune49.test.mjs` vergelijkt een stadion met 2.000 bezoekers op 4.000 plaatsen. Voor 0, 200, 800 en 2.000 bezoekers in het uitvak ging de versterkingsfactor van de uitreactie in de proef van nul naar 0,113, 0,226 en 0,428. Het fluitsignaal bleef op 0,21. Dit zijn instellingen van de menging, geen decibels op een telefoon. Het gejuich volgt het aantal supporters met de wortel van hun aandeel in de bezetting. Uitgespeelde toernooien of losse partijen zonder publieksverdeling houden hun vertrouwde mix.

Een tweede proef gebruikt Helmond Sport thuis, Roda JC uit. De voorgrond wisselt tussen eigen gezang en het uitvak. De kans op een bijdrage volgt het aandeel supporters. Het aantal beschikbare opnamen per club geeft geen groter aandeel. Er is hoogstens één clublied tegelijk. Bij een bezoekersaantal van 2.400 en nul uitpubliek startte uitsluitend Helmond. Bij 600 uitfans startte 110 keer Helmond en 39 keer Roda, waaronder de trommel en het klappen. Bij uitsluitend uitfans startten alleen de vijf beschikbare bijdragen van Roda. In geen van deze gevallen klonk de Roda-goaltune. Hiervoor gebruikt de proef per situatie 24.000 tellen van een nagebootste audioklok met klankbronnen van twaalf seconden. Dit meet de verdeling en gelijktijdigheid van de bronnen. Het is geen luistertest.

Als Roda thuis speelt controleert `tests/audio.test.mjs` de lage versterking en de start van de goaltune na 0,35 seconde, afbreken bij een tegendoelpunt, wisselen van club en afzonderlijke volumeregelaars. De browserproef `update_recovery.py` installeert de ZIP vanaf 2.48 en gebruikt via `clubgeluid38.py` de werkelijke bestanden in een offline Chromium-profiel. De thuisgoal startte één goaltune en één publieksreactie, de tegengoal uitsluitend een uitreactie. De geluiden blijven via het optionele pakket beschikbaar.
