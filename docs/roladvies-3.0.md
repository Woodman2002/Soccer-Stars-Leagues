# Wat de trainer belooft en wat de ploeg kan leveren

**11-09, 11-19, 13-13, 190–196.** Een club met precies vijf fitte spelers laat ze bij gebrek aan wissels waarschijnlijk alle vijf negentig minuten spelen. Dat maakte ieder van hen ook automatisch de voorgestelde sterspeler. Bij latere versterkingen en terugkerende huurlingen kwamen veel beloften naast elkaar te staan.

## Twee beslissingen bij een contract

- De wedstrijdprognose verdeelt de vijf plaatsen over de beschikbare spelers per speelperiode. De bestaande opstellingskeuze en berekening van minuten zijn behouden.
- Het roladvies weegt ook de positie binnen de groep mee. Daarvoor gebruikt het dezelfde vergelijking met de andere spelers als bij de eerste contracten. Die vergelijking houdt bij eigen spelers rekening met recente inzet en vorm. De staf beoordeelt een nieuwe speler op het scoutingsrapport. De speler heeft een eigen oordeel.
- Bij meer rolaanspraken dan plaatsen vergelijkt het advies de haalbare aandelen naar verhouding. Per periode tellen alleen gelijktijdige aanspraken. Een vertrekkende huurling en iemand die daarna terugkomt zitten daardoor niet samen in één verdeling. Bij verlenging telt de oude afspraak van diezelfde speler niet nog eens mee. Een zwaardere persoonlijke afspraak voor een paar wedstrijden en een toegezegde start zijn afzonderlijk te zien in de planning.
- Het advies blijft een voorstel. De gebruiker mag iets anders bieden, de speler kan weigeren en de club kan desondanks te veel toezeggen. De bestaande afspraken en de gekozen aanvoerder blijven ongewijzigd. Een aangeboden rol geeft geen spelbonus.

## Vergelijkingsproeven

Voor elk geregistreerd en inzetbaar groepslid in de ochtendkopie van dag 17 is afzonderlijk advies gevraagd. De overige afspraken blijven bij elke vraag dezelfde. De kolommen met advies tellen die losse antwoorden bij elkaar op. In deze vergelijking heeft niemand een nieuw contract getekend.

| Seizoen | Inzetbaar | Oorspronkelijk boven 450′ | Gemiddelde roldoelen | Bij advies vóór en na, clubs boven 450′ | Bij advies vóór en na, gemiddelde minuten |
|---|---:|---:|---:|---:|---:|
| 1 | 2.478 | 66 | 410,56 | 13 → 0 | 409,46 → 379,74 |
| 2 | 2.647 | 145 | 463,73 | 35 → 4 | 419,54 → 384,74 |
| 3 | 2.754 | 171 | 485,39 | 51 → 5 | 424,93 → 386,36 |

Voor alle 7.879 beoordelingen waren de geraamde minuten, het aandeel en de wedstrijdtelling per speler identiek. De standen vertegenwoordigen oude besluiten uit de autonome proef 23901. In S2 kregen 689 van de 1.291 actieve spelers met een ondertekening uit S1 een sterrol. Van die 689 stonden er 77 volgens de toenmalige raming buiten het eerste vijftal. Mafra had in S2 744 minuten aan richtwaarden en in S3 al 826. Het spel verandert geen afgesloten contract met terugwerkende kracht.

**Werkelijke besluiten.** In twee zelfstandige kopieën van een nieuwe wereld met beginwaarde 23901 is de volledige periode vanaf dag 0 tot de ochtend van dag 2 doorgerekend. De groepen zijn gelijk bij vertrek uit de beginstand. Op dag 2 hadden vóór de aanpassing 438 dan inzetbare spelers een nieuwe overeenkomst en daarna 436. Daarbij waren respectievelijk 249 en 131 sterrollen. Hun gezamenlijke weekloon was €2.932.370 en €2.873.026. Van de 272 clubs zaten er negen en zes boven 450 minuten. De hoogste optelsom kwam uit op 561,6 en 525,6 minuten. Dit is een korte gekoppelde proef. Zij kan de uiteindelijke omvang, het loon of de tevredenheid over meerdere jaren niet voorspellen.

## Vragen die tot een andere overeenkomst leiden

- Arsenal heeft vier spelers van 88, een van 80 en drie van 64. Alle acht is in deze opzettelijk te krappe situatie de sterrol toegezegd. De club kan Nunes (84) als negende ster tekenen. Het advies luidt belangrijke rotatiespeler. De verwachting blijft 97% van de minuten. Bij het kiezen van de sterrol loopt de totale vraag op van 609 tot 640 minuten. De speler accepteert €20.862 per week en €111.000 tekengeld. Alle bestaande rollen zijn behouden. Bij acht bestaande jeugdrollen verdwijnt de waarschuwing en verschuift het advies naar basisspeler. De geraamde minuten van Nunes blijven identiek.
- Bij PSV met vier spelers tekent de dure ster nog steeds voor €59.302 per week en €872.000 tekengeld. In de tweede tak tekenen Mujić, Leite en Evans als basisspeler voor samen €22.869 per week en €169.000 tekengeld. Bij de derde groep tot rating 68 tekenen Peeters en Cools na drie expliciete stervoorstellen. Bij een herhaling met het nieuwe advies en bijbehorende weekloon tekent ook Dahl. Een derde open voorstel garandeert geen handtekening.

## Herhaalbaarheid

Gebruik `node tools/roladvies.mjs <site-vóór> <site-na> <simulatiemap> 1 2 3 start:23901` met dezelfde bewaarde ochtendstanden. Zonder standen volstaat `-` als map en alleen `start:23901` als laatste argument voor de tweedaagse proef. Vergeleken workers in de deelproef waren `a44882f52f9dd9e825db8cb0ef84f7174f1f2294560899fb50bdb5ef03190167` en `6e91a39c0ba9794aaba03343f64a634e331c63e07a6b15f57e372b16c79f5b8c`. Latere gecombineerde builds hebben een andere controlesom.

De gerichte controles staan in `roladvies.test.mjs`, `bankkeuze.test.mjs`, `selectierisico.test.mjs`, `groepsraming.test.mjs`, `role-book42.test.mjs` en `selectieproef.py --only druk basis`. De continue verdeling van de beschikbare speelminuten blijft apart getoetst in `minutenraming44.test.mjs`.
