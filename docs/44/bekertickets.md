# Europese plaatsen bij bekerwinst

De toegelaten bekerwinnaar gaat naar de Europa League, ook uit een lagere klasse. Heeft de bekerwinnaar al een Champions League-plaats, dan gaat het Europa League-ticket naar de hoogst geëindigde toegelaten club zonder ticket. Daarna krijgt de hoogste overgebleven club de Conference League-plaats.

| Plaats van het land | Champions League | Bekerwinnaar heeft al CL of valt uit | Bekerwinnaar direct achter de CL-plaatsen | Bekerwinnaar lager geëindigd |
|---|---|---|---|---|
| 1 en 2 | 1, 2 en 3 | 4 EL, 5 CC | 4 EL, 5 CC | Bekerwinnaar EL, 4 CC |
| 3 t/m 6 | 1 en 2 | 3 EL, 4 CC | 3 EL, 4 CC | Bekerwinnaar EL, 3 CC |
| 7 en 8 | 1 | 2 EL, 3 CC | 2 EL, 3 CC | Bekerwinnaar EL, 2 CC |

De nummers volgen de sportieve volgorde van de clubs die mogen deelnemen. Bij een volledig gelijke eindstand beslist zo nodig een extra duel. Eén wachtclub zonder tegenstander heeft geen sportieve eindplaats, maar kan wel de beker winnen. Ontbreekt een geschikte vervanger in het eigen land, dan telt de vastgelegde landenvolgorde bij herverdeling.

## Wat de gerichte controle opleverde

De gewone verdeling werkte al op 5611852. In de integratiekopie doorliep `tests/bekertickets44.test.mjs` opnieuw 280 indelingen met de acht bonden, alle mogelijke bekerwinnaars en een ontbrekende winnaar. In België op plaats acht kreeg bij bekerwinst van nummer 4 de kampioen CL, nummer 4 EL en nummer 2 CC. Bij winst van de kampioen of nummer 2 kregen de eerste drie clubs achtereenvolgens CL, EL en CC.

De hercontrole op dag 17 kon eerder een uitgesloten club laten terugkeren na een doorstart, zelfs door een uitvaller in een ander land. `europeanEligible44` en `europeanCandidates44` wegen de uitsluiting voor het toegekende jaar mee, inclusief het vastgelegde besluit, uitval en inschrijving. Een verlopen sanctie telt geen extra seizoen. Na het wegvallen van een Engelse deelnemer blijven bij de doorstart van de Belgische bekerwinnaar c208 de drie voordien toegelaten clubs c204, c205 en c206 op hun eigen plaats. Ook de gevallen met doorstart van de kampioen of een teruggetrokken club houden de oorspronkelijke plaatsen.

Zes combinaties van uitval op dag 17 zijn met en zonder bewaarde landenvolgorde gecontroleerd. De velden behielden 16, 8 en 8 verschillende clubs met ieder drie groepsduels. Verdere controles betroffen onder meer een gepromoveerde bekerwinnaar, een gedeelde eindstand van acht clubs, een weigering zonder nieuwe licentie, uitputting van de binnenlandse reserves en de jaarwisseling van seizoen 9 naar 10. De oudste bijdrage vervalt uit de ranglijst van vijf jaar. De nieuwe stand verandert al verdiende plaatsen niet. De selectieplanning telt een toebedeelde restplaats mee.

De veertien gerichte proeven en de acht bestaande proeven in `tests/europa44.test.mjs` slaagden samen. `tests/bekertickets44.py` controleerde de plaatsmarkeringen, de naam Champions League en de uitklapbare uitleg over dag 17. Nummer 4 won afzonderlijk vanuit de eerste en tweede Belgische divisie. Beide situaties werkten offline in Chromium met aanraakbediening op 320×568, 568×320 en 390×844. De proeven gebruiken geïsoleerde uitslagen, inschrijvingen en datumwisselingen. De frequentie van deze uitzonderingen in een doorlopende carrière is hiermee niet gemeten.
