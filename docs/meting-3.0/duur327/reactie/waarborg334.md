# Terughalen vóór de eerste kans om te spelen

**Dezelfde dag geld innen en de speler terugnemen leverde PSV drie keer € 426.000 op.** Mainz had op dat moment nog geen enkele gelegenheid gehad om Wout de Vries op te stellen. De vergoeding bij eenzijdig opzeggen was nul. De overeengekomen keuze ‘geen teruggave’ werd al vanaf het tekenen toegepast.

Op startwaarde 23901 kozen we vier clubs en vier betaalde verhuurcontracten zonder koop, met onmiddellijke terughaalrechten. Na terugkeer probeerden we dezelfde transactie opnieuw, maximaal vier keer op die dag. Beide kassen zijn per poging gecontroleerd.

| Verhuurder | Huurder | Huursom | Ontvangen en behouden vóór de correctie | Behouden na vier keer terughalen |
|---|---|---:|---:|---:|
| Beveren | Helmond Sport | € 40.000 | € 40.000 | € 0 |
| PSV | Mainz 05 | € 426.000 | € 1.278.000 | € 0 |
| FC Barcelona | Monaco | € 1.828.000 | € 1.828.000 | € 0 |
| Manchester City | Strasbourg | € 1.666.000 | € 1.666.000 | € 0 |

## Welke afspraak geldt?

- Nieuwe betaalde huur tussen twee competitieclubs zonder koopverplichting geeft de huurder minstens één officiële gelegenheid om de speler in te zetten. Vraagt de verhuurder eerder om de speler terug te halen, dan gaat de hele huursom terug. Ook bij gezamenlijk akkoord op dat verzoek.
- Op de bank zitten telt als een gelegenheid. Een blessure, schorsing of afwezigheid voor het nationale elftal telt alleen mee voor zover de speler inzetbaar was voor de club. Een eerder verblijf bij dezelfde club telt nooit mee.
- Vraagt de huurder zelf om teruggave, of was de speler al inzetbaar, dan gelden de overeengekomen voorwaarden. De verhuurder kan dus nog steeds geld behouden bij een korte huur. Zelf geen minuten geven levert de huurder geen nieuw recht op.
- Bij eenzijdig opzeggen blijft een afgesproken opzegvergoeding verschuldigd. Bij gezamenlijk stoppen vervalt die afzonderlijke vergoeding. Oudere ondertekende afspraken behouden hun voorwaarden.

De [herhaling](../../../../tools/terughalen334.mjs) vergelijkt de rekenkernen f3a7e5e3 en 28e020da. De [kernproef](../../../../tests/huurwaarborg49.test.mjs) houdt ook rekening met bewaren, eerdere minuten bij dezelfde club, de bank, registratie, eerdere afspraken, dubbele opzegging en de gewone koopoptie. De [mobiele proef](../../../../tests/huurwaarborg49.py) volgt het echte aanbod en de afrekening. Bij € 2.000 opzegvergoeding moest PSV in de eerste situatie € 428.000 betalen en bij gezamenlijk stoppen op eigen verzoek € 426.000. Bij gezamenlijk stoppen op verzoek van Mainz kostte het PSV € 0. De browserproef controleert beide clubkassen na daadwerkelijke beëindiging.

De twee vroege terugkeeracties in het tweede seizoen vóór deze wijziging zijn afzonderlijk onderzocht. Rhys Stevens en Ismaïla Owona hadden ieder al 90 inzetbare minuten en speelden daarvan geen minuut. Hun contracten hadden verschillende afspraken over de huursom. Het nieuwe beding verandert die gevallen niet.
