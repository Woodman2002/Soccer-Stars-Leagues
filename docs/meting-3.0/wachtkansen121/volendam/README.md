# FC Volendam kon met krediet op tijd vijf spelers opstellen

Op dag 7 van seizoen 6 kreeg FC Volendam voor het eerst een passend aanbod van de bank. In de oorspronkelijke proef 121 wees het bestuur de lening af. Met drie spelers haalde de club de inschrijving niet. Bij een herhaling van dezelfde vergadering koos het bestuur zelf voor € 45.000 krediet. Op de ochtend van dag 10 telde de selectie vijf inzetbare spelers. De eerste versterkingen waren **Rasmus Lehtinen en Elias Verstraete**. Beide namen stonden bij de opening op de lijst met vrije spelers.

## Hoe de keuze ontstond

- De derdeklasser begon met vier spelers, € 15.874 roodstand, € 82.943 te betalen spelersloon en € 27.692 te betalen trainersloon. De bank kon het tekort van € 126.509 toen niet financieren.
- Op dag 5 bracht de [verhuur van Riechedly Floranus](../../markt/verkoopboek.md) € 81.000 op. De achterstand zakte van € 128.039 naar € 47.039. De club hield drie spelers over. Oliveirense nam het loon van Floranus over. De weeklast van de overige spelers was € 2.955.
- Tijdens de vergadering op dag 7 stond er na de ontvangsten en loonronde € 44.679 open. De bank en het bestuur wisten dat het tien dagen voor inschrijving nog aan twee spelers ontbrak. De rente voor de hele looptijd bedroeg € 8.039, waarvan € 2.374 in het eerste seizoen. De eerste aflossing was € 12.000.
- In de oorspronkelijke proef telden bij de afweging alleen vaste voorkeuren van het bestuur mee. Ook zonder krediet maakte het transferverbod op dag 7 plaats voor een uitgavenbeperking. De loonachterstand bleef staan. Op dag 14 wees het bestuur ook € 37.000 af. Bij de inschrijving was er nog € 31.923 open. Een [afzonderlijke proef met twee gesprekken over huur](../../huurcontact/README.md) op die laatste ochtend leverde geen voorstel op. Volendam speelde dat jaar geen officieel duel en ging failliet.

## Welke spelers telden werkelijk mee?

Bij de herhaling van dag 7 keek het bestuur ook naar de verwachte gevolgen van een gemiste inschrijving. Het verschil tussen de twee jaarbegrotingen na financiering was € 526.897. Eigen leerlingen Niels Verhoeven en Dirk Prins konden samen voor € 16.142 loon en zonder tekengeld worden benaderd. Ook na aftrek van dit loon en de volledige rente bleef er € 502.716 verschil over. Voor dit bestuur woog de kans om nog in te schrijven toen zwaar genoeg om de lening te aanvaarden.

Geen van beide leerlingen had op dat moment getekend. Na de aflossing van de loonachterstand bleef € 321 in kas. Op de ochtenden van dag 8 en 9 telde de ploeg nog drie spelers. Op dag 10 stonden de namen Lehtinen en Verstraete op het formulier. Op de ochtend van dag 11 stond Verhoeven erbij en op de ochtend van dag 12 ook Koen Meijer.

Op de ochtend van dag 13 was de kas gedaald tot **€ 83**. Een tweede krediet was op dag 14 uitgesloten door de lopende lening. Bij de inschrijving op dag 17 had FC Volendam negen spelers. Na afloop stonden er veertien wedstrijden op het programma. Op de volgende ochtend was er € 4.812 in kas, zonder open loon en met de hele € 45.000 nog af te lossen. De herhaling stopt daar. De wedstrijden en de jaarafrekening vallen buiten deze proef.

## Wat is herhaald?

De [opnamen van de negentien ochtenden en twee vergaderingen](volendam.jsonl) bewaren kas, schuld en open loon in euro's. Alleen de geneste gegevens in `offerte` en `afweging` gebruiken de oorspronkelijke rekeneenheid van duizend euro. De opnamen leggen namen vast. De openingscontrole zoekt beide versterkingen terug in de vrije spelers en toetst dat er geen naamgenoot in een clubselectie zat. De identificatie na ondertekening is op naam. De werkelijke looptijden van hun contracten zijn in deze herhaling niet opgeslagen.

De oude wereld liep vanaf de opening tot het overleg op dag 7. De nieuwere motor nam de bestuursvergadering voor alle clubs over. De rest van die dag werd met de oude motor afgerond. Vanaf dag 8 liep de hele wereld met de nieuwere versie. De kas en beide loonachterstanden sluiten bij de wissel aan op de oorspronkelijke meting. Eerdere marktbeslissingen zijn hier gelijk gehouden. De gevolgen na het krediet hangen ook af van latere keuzes van alle clubs en spelers.

De eerste controle vergelijkt de opgeslagen resultaten met de [oorspronkelijke clubdagen](../dagstappen.csv) en [banktoetsen](../bank.csv). Geef desgewenst ook de map `src` met de vertrouwde lokale opnamen van proef 121 mee. Dan worden onder meer de opening, bestuurskenmerken, huur, jeugd en oorspronkelijke offertes uit de bron getoetst. De laatste drie regels herhalen de proef met de bronmotor naast die opnamen en de gebouwde versie in `site`. Beide SHA-256-waarden staan in de eerste regel van het gegevensbestand. Gebruik de bijbehorende bundelvolgorde.

```bash
set -eu
d=docs/meting-3.0/wachtkansen121/volendam
python3 -B "$d/controle.py"
python3 -B "$d/controle.py" "$src"
uit=$(mktemp)
nice -n 10 node tools/inschrijfkeuze49.mjs "$src" "$site" c19 7 6 >"$uit"
cmp "$uit" "$d/volendam.jsonl"
```
