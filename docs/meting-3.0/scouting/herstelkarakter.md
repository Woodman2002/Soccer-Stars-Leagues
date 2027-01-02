# Invloed van een blessure op het zoeken naar spelers

## Karakter en aanbeveling

Naast de [medische raming](herstelkennis.md) kon een geïnteresseerde club via het **persoonlijkheidsfilter** al tijdens de eerste ziektedag afleiden dat een speler minstens twintig dagen zou missen. De speler stond vanaf de diagnose te boek als iemand met een extra langdurige blessure. Zijn behoefte aan zekerheid woog daardoor ook mee in de eigenschappen die zijn scout toonde.

De [vergelijking bij PSV](../../../tests/herstelkarakter49.test.mjs) gebruikt Sofiane Ferhat van Ajax, startgetal 23901, seizoen 1, dag 3. Dezelfde staf verwacht na een knieblessure een terugkeer over twee tot vier weken. In de eerste kopie volgt medische vrijgave na 19 dagen, in de tweede na 20.

| Op dag 3 in versie 275 | 19 dagen | 20 dagen |
|---|---:|---:|
| Tweede eigenschap | Professioneel | Zoekt zekerheid |
| Gevonden met ‘Professioneel’ | Ja | Nee |
| Gevonden met ‘Zoekt zekerheid’ | Nee | Ja |
| Interne score voor de volgorde van de aanbevelingen | 0,28 | −1,32 |

De filter en de volgorde gebruiken nu de twee gerapporteerde eigenschappen op de dag van het onderzoek. De eigen staf, een andere club, het jeugdscherm, het gesprek en de loopbaan gebruiken dezelfde telling van waargenomen langdurige uitval. Het bestaande vereiste van 48% informatie voor het externe karakterfilter blijft gelden. De persoonlijke afweging van een speler tijdens onderhandelingen valt buiten deze weergave.

Beide aanbevelingen beginnen nu met 0,28. Op dag 23 weegt de inmiddels aangetoonde langdurige uitval wél mee bij de tweede speler. Een volgende blessure laat die eerdere ervaring staan. De [schermproef](../../../tests/herstelkennis49.py) zoekt Ferhat vóór en na zijn vrijgave via de twee verschillende eigenschappen. De controle gebruikt afzonderlijk geopende standen om de invloed van de blessure te isoleren.
