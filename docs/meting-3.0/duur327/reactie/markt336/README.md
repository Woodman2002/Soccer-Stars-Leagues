# Biedingen, belangstelling en snelle doorverkoop

Alle drie historische vragen blijven deels open. **Geen functionele fout vastgesteld** op de tussenversie `0840afb0`. In de [gerichte controle](../../../../../tests/antwerp49.test.mjs) slaagden alle 25 proeven rond eerste belangstelling, de uiterste bieddag, mandaat, de vrije markt, Antwerp en Koster. De tests vergelijken de beslisdag bij een trainer, twee eigenaarsrollen en de AI. De cijfermatige uitkomsten hieronder gelden alleen voor startwaarde 23901 in deze versie. De volgende versie heeft onder meer andere huurafwegingen.

## H-M02

Met acht spelers, € 835.687 in kas en zonder transferverbod bekeek Antwerp op dag 0 zelf 109 kandidaten. Er waren 16 persoonlijke berekeningen, 15 gunstige, zeven positieve cluboordelen en één bod. Aurélien Coulibaly kreeg € 3.800 per week en € 21.000 tekengeld. Ook Werder Bremen diende een bod in. Coulibaly koos de volgende dag voor Antwerp. Als de gebruiker Antwerp beheerde en geen opdracht gaf, bleef dezelfde automatische route vóór de kandidaatselectie staan. De [controle](antwerp336.jsonl) herhaalde in beide gevallen de hele dag ook zonder waarnemer. De wereld was binnen elke vergelijking identiek. Bij de 272 zelfstandige clubs bleven er 176 buiten een actieve gewone koopronde, 15 keken zonder gesprek en 12 bereikten geen gunstige persoonlijke uitkomst. Huur heeft een eigen route.

De [oude reeksen](../../../markt/belangstelling49/README.md) bevestigen 12 van de 17 clubjaren. De 25 gunstige beoordelingen in S7 betroffen dertien personen en één bod. Inclusief de afzonderlijk herkenbare gebruikersperiode van PSV zijn er negen nullen bij gesprekken en elf bij gunstige uitkomsten. De kolom bij de oorspronkelijke veertien blijft onbekend. De vijf resterende clubjaren van S8 en S9 ontbreken. Een aanvankelijk verbod bewijst geen verbod tot en met dag 17.

## 12-29

De [herhaling](markt336-uit.json) reproduceerde alle 311 marktmutaties tot de ochtend van dag 27 in dezelfde volgorde als de [bewaarde stand](markt336-extra.json). Van de 79 getekende spelers die bij opening vrij waren hadden alle 79 een andere volger en 55 een andere bieder. Zes tekenden op de eerste bieddag zonder tweede bod. Bij drie van die zes was er minstens een dag eerder al een andere volger die op de bieddag actief was. Bij twee van die drie berekende zo'n club eerder een gunstig persoonlijk pakket. Heerenveen beoordeelde Florian Fuchs en Mainz beoordeelde Youssouf Mukau op dag 1. Op dag 2 tekende Fuchs bij Mainz en Mukau bij Heerenveen. De clubs konden hun interesse dus onderzoeken. Er was geen volgende dag om op het andere bod te reageren. De gewone persoonlijke berekening dekt geen afzonderlijke buitenlandse route. De terugbelwaarnemer zag alleen de buitenlandse module-aanroep en wordt buiten de telling gelaten.

Van dag 0 tot en met dag 20 tekenden 75 spelers en tot en met dag 21 waren het er 77. Geen einddag levert de oorspronkelijke 76 met 69 en 58 op. De [eerdere afbakeningen](../doorverkoop333.md) blijven evenmin een bron voor die exacte telling.

## H-M12

Felipe Militão tekende op dag 11 voor drie jaar bij Dordrecht na biedingen van Tubize, Dordrecht en Eindhoven. Dordrecht onderzocht hem op dag 0 en taxeerde hem op 46 bij 47% kennis. De werkelijke score was 44. De eerste zichtbare volgactie, prijs- en loonbeoordeling door Heist dateren van dag 21. Heist schatte hem op 49 bij 39% kennis. Eerdere kennis buiten deze acties is onbekend. Op dag 23 bood Heist € 103.000 bij € 106.000 gevraagd en € 168.000 eigen bovengrens. Militão tekende op dag 25 voor drie jaar. Het weekloon ging van € 360 naar € 440 en de ondergrens op de tekenmomenten bedroeg € 278 en € 325. Hij stemde beide keren in. Alle vier voorstellen strandden afzonderlijk bij wijziging van uitsluitend het loon naar € 1.

Dordrecht speelde tussendoor geen wedstrijd. Van de eerste € 52.000 bleef na € 1.000 tekengeld en 4⅓ betaalweken à € 360 **€ 49.440** over. Inclusief de vordering van € 51.000 op S2 dag 1 is het vaste saldo € 100.440. Nog € 5.000 hangt af van promotie van Heist. De twee toekomstige bedragen zijn op de bewaarde ochtend geen betaling. De verkopen van Dordrecht sluiten op € 158.000 inclusief Vos. De aankopen en huur van Heist sluiten op € 134.000 inclusief Davies. De tegenovergestelde termijnboekingen en het betaalde spelersloon sluiten bij beide clubs aan.

In 2.43 noemt de [historische tekst](../../../../archief/uitkomsten-2.43.md) enkel Koster. De zes herhaalde volledige seizoenen leveren negen snelle dossiers op. Van de dertien oorspronkelijke gevallen blijven twaalf niet identificeerbaar. Nieuwe vrije loopbanen kunnen dat historische tekort niet oplossen.

## Controle

Gebruik vanuit de projectmap `python3 -B tools/uitslag336.py` om de cijfers uit de bewaarde dossiers te toetsen. Voor de [oorspronkelijke proef](../../../../../tools/markt336.mjs) is de ongewijzigde rekenkern 0840afb0 nodig. De variant `node tools/markt336.mjs --herhaal` vergelijkt een nieuwe opening met alle 311 vastgelegde mutaties van de tussenversie. Alleen de eerdere proef bevat het oude betalingsjournaal. De [Antwerp-proef](../../../../../tools/antwerp336.mjs) controleert beide bestuursvormen los van elkaar.

## Opnieuw gecontroleerd op c94c9ab7

De [nieuwe openingsmarkt](markt337-uit.json) leverde dezelfde 311 mutaties op. De onderliggende waarnemingen van de biedingen, eerste beoordelingen en keuzes van de spelers kwamen ook overeen. Deze herhaling bevat geen eigen kopie van het oude betalingsjournaal. De uitgerekende nettobedragen hierboven blijven dus bedragen van de eerdere proef.

Ook [beide rollen bij Antwerp](antwerp337.jsonl) zijn herhaald. De waargenomen marktbeslissingen zijn per rol gelijk aan die op 0840afb0. De volledige spelwereld aan het eind van de dag verschilt tussen die versies. Binnen elke versie is de wereld met de waarnemer gelijk aan die zonder. De twee versies gelden hier samen als één beginsituatie.
