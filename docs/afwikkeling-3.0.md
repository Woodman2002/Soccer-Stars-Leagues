# Wat er bij een faillissement gebeurt

Deze controles volgen de intrekking, de oude boedel en de eerstvolgende indeling afzonderlijk. De tussentijdse tekorten hieronder zijn opzettelijk te groot om met verkoop te dichten. Ze testen de afwikkeling en zeggen niets over de kans op faillissement in een gewone loopbaan. [Boavista in een gewone kalender](krediet-3.0.md) geeft daarvan een afzonderlijk voorbeeld.

## PSV en AZ op dezelfde dag

De proef begint met wereld 23901. Na de inschrijving en de abonnementenverkoop verhuurt PSV op dag 26 een speler aan een Argentijnse ploeg. Het eigendom blijft in Eindhoven. De competitie levert drie gespeelde thuisduels op, waaronder PSV tegen AZ. In een aparte bekertak verdient PSV één premie. De volgende bekerronde ligt nog in de toekomst.

- Op dag 56 geeft de bond beide clubs tot dag 70. Ook op dag 69 zijn de vergunningen nog geldig.
- Op dag 70 vervallen de resultaten voor de stand. Het gespeelde onderlinge duel blijft als één uitslag bewaard. Een tegenstander die alleen tegen PSV speelde gaat van één geteld duel naar nul. De geschrapte wedstrijden komen elk eenmaal in de afwikkeling.
- De verdiende bekerpremie blijft staan. Het geannuleerde duel betaalt niets. Van de oorspronkelijke € 550.500 aan abonnementen staat na drie thuiswedstrijden € 314.571 open. De curator verwerkt de terugbetaling één keer.
- De verhuurde speler verdwijnt uit de Argentijnse selectie. Alle eigen spelers staan elk eenmaal op de vrije markt. De jeugdspeler krijgt aan de jaargrens een eigen besluit en komt eenmaal vrij. De aparte huurproef binnen de acht competities in herstart42 controleert zowel de inhuur als de verhuur.
- De hoofdtrainer van AZ keert eenmaal terug in de kandidatenlijst. De gebruiker bij PSV krijgt één einde van het arbeidscontract en één ontslag in de loopbaan. Het gekochte procent in AZ vervalt zonder privéstorting.
- De medische uitbreiding eindigt bij de sluiting. De reeds verstreken hulp, het onderhoud en de loonvorderingen blijven bij de oude club. Opnieuw inlezen en de zitting herhalen levert geen tweede betaling, abonnemententeruggave of uitspraak op.

## Personeel tot de dag van intrekking

Bij een tussentijdse uitspraak berekende de curator de personeelskosten opnieuw met de ongeronde marktformule. De normale jaarbegroting en de jaarafrekening gebruiken het vastgestelde jaarbedrag. Nu gebruikt de curator de fractie tot de uitspraak van diezelfde jaarlast, bepaald vóór de trainerswissel. Bij drie afzonderlijke begrotingen op dag 70 is de afwijking in beide richtingen verdwenen.

| Club | Eerder berekend | Volgens de begroting | Nu geboekt |
|---|---:|---:|---:|
| PSV | € 21.416 | € 21.250 | € 21.250 |
| AZ | € 14.332 | € 14.303 | € 14.303 |
| Boavista | € 286 | € 409 | € 409 |

## Wie ontvangt latere betalingen?

Een tweede kopie bevat wederzijdse termijnen van € 13.000 en € 7.000. Beide claims verwijzen na de uitspraken naar de juiste andere boedel. Een niet verdiende promotiebonus van € 23.000 wordt geen vordering. Een derde club betaalt op dag 71 € 5.000 en op dag 73 € 3.000. Het openstaande trainersloon overtreft deze ontvangsten. Het bedrag komt op die twee dagen bij de trainer terecht. De nieuwe clubkas blijft buiten deze afwikkeling. Na de eerste betaling is de carrière geëxporteerd en opnieuw ingelezen.

Een derde kopie gebruikt een opgerichte club uit wereld 24211. De oprichter betaalt het startkapitaal, neemt zes vrije spelers aan, stelt een trainer aan en regelt medische begeleiding. De oprichter heeft daarnaast een eigen arbeidsovereenkomst bij PSV. Bij intrekking verliest de oprichter zijn aandelen. De zes contractspelers komen vrij en de trainer keert terug in het aanbod. Er is geen nieuw krediet, geen nieuwe kern en geen plaats in de volgende indeling. Het oude dossier blijft in het archief en de persoonlijke arbeidsovereenkomst blijft apart bestaan.

Na de seizoenswissel en opnieuw laden komt op dag 3 van het tweede jaar € 1.000 bij de oude curator binnen. De inmiddels vertrokken trainer ontvangt zijn resterende € 930. De overige € 70 verminderen de openstaande spelerslonen. De oprichter krijgt niets uit de boedel. Een andere proef sticht daarna met eigen geld een nieuwe club en controleert dat de oude bekeruitslag bij de vroegere club blijft.

## De uitzondering bij doorstart

Bij een oorspronkelijke club kunnen de vorderingen jaren open blijven terwijl de club in de wachtkamer speelt. Een doorstart vereist de uitspraak én de bijbehorende nog niet behandelde boedel. De selectie mag leeg zijn door die afwikkeling. Het krediet komt als hoofdsom op de nieuwe rekening en heeft een eigen rentelast van 5,5%.

De proef met acht landen controleert zeven lokale jaarcontracten per echte doorstart, gemiddeld binnen twee punten van niveau 32. Het weekloon is positief en maximaal € 260 in deze proef. De werkelijke eerste betaling en de jaarlast over 52 weken sluiten op de contracten aan. Een lege selectie, een gemiste inschrijving, een gewoon tekort in de wachtkamer of het inlezen van een oude uitspraak veroorzaakt geen aanvulling. Na een tweede faillissement zijn er twee afzonderlijke boedels en veertien verschillende spelersidentiteiten over twee doorstarts. De eerste zaak blijft ongewijzigd.

## Controles herhalen

Bouw met `python3 tools/build.py --release`. Voer vervolgens uit

```sh
node --test --test-concurrency=1 tests/{afwikkeling27,herstart42,restart43,budget43,archive,prioriteit-fin44,hersteldag44,oprichting30,precontract42,market,media44,bekertickets44,competitie49,tvmarkt44,veldhuur44,vermogen28,coach-dismissal,preparation42,half-pay42}.test.mjs
```

Dezelfde selectie zonder de vier nieuwe gevallen slaagde 174 keer vóór de wijziging. Na de wijziging slaagden 178 tests. De nieuwe toets van het personeel faalde eerst op alle drie bedragen. De proef van de latere betaling van € 1.000 is afzonderlijk herhaald met de werkelijke verdeling over trainer en spelers.
