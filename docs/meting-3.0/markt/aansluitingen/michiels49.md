# 12-38 · Blijft de handtekening van Michiels geldig na opnieuw laden?

Bij de herhaling op versie 249 waren de vier uitkomsten en alle tijdregels gelijk aan de [eerdere meting](mvv.json). Alleen de vingerafdruk van de nieuwe spelmotor veranderde. De motor van 2.43 verloor de afspraak bij faillissement van Virton. In de drie andere combinaties kwam er op dag 0 precies één inschrijving bij MVV zonder extra betaling. Een verse loopbaan van versie 249 heeft voor Michiels nog drie contractjaren bij Virton. Een voorcontract is dan te vroeg.

De aanvullende [regressieproef](../../../../tests/michiels49.test.mjs) gebruikt de ingebouwde opening van 2.46.1 en, met de oorspronkelijke motor beschikbaar, de opening van 2.43 met de trainer bij MVV. Beide doorlopen de afspraken en de jaarovergang op dezelfde motor van 3.0. Ook de kalender is opnieuw getrokken voor de gecontroleerde klassenruil. Daardoor kan de volledige importcontrole de loting en het contract samen toetsen.

| Moment | Bij beide openingen |
|---|---|
| Dag 86 | Michiels wijst MVV in de wachtcompetitie af. Na een ruil met een vierdeklasser accepteert hij het gesprek. MVV houdt € 500.000. |
| Dag 87 | De handtekening kost € 3.000. Na de eerste back-up staat Michiels nog bij Virton, MVV heeft € 497.000, één plaats en € 800 per week gereserveerd. |
| Dag 105 | Virton is failliet. Na de tweede back-up staat Michiels zonder club maar is hij nog gebonden. Dezelfde reservering geldt. Een externe werkgever kan hem niet als vrije speler inschrijven. |
| Seizoen 2, dag 0 | De seizoensovergang schrijft hem eenmaal in bij MVV, voor één jaar tegen € 800 per week. De toekomstige loonreservering vervalt. Nogmaals uitvoeren wijzigt de kas en premies niet. |

De twee back-ups worden geschreven, teruggelezen en met de echte importcontrole beoordeeld. Het opslaan in een browserdatabase is geen onderdeel van deze proef. De afsluiting gebruikt aangeleverde klassementen zonder wedstrijdsimulatie. Dit verklaart een aantoonbare fout en de huidige verwerking. De aanleiding in de [oorspronkelijke carrière](slot.md#ilias-michiels-en-mvv) is daarmee nog steeds onbekend.

## Herhalen

Vanuit de gebouwde versie is de eerste opdracht zelfstandig uitvoerbaar. Gebruik voor de overige opdrachten [de uitgepakte 2.43](../vijfroutes.md#herhalen) als `OUD`. De laatste vergelijking controleert alle velden behalve de uitdrukkelijk verschillende motorvingerafdruk.

```sh
node --test --test-concurrency=1 tests/voorcontractpad.test.mjs tests/voorcontractslot49.test.mjs tests/michiels49.test.mjs
SSL243_SITE="$OUD" node --test tests/michiels49.test.mjs
uit=$(mktemp)
node tools/voorcontractmvv49.mjs "$OUD" >"$uit"
python3 -B - "$uit" <<'PY'
import json, sys
from pathlib import Path
new=json.loads(Path(sys.argv[1]).read_text())
old=json.loads(Path('docs/meting-3.0/markt/aansluitingen/mvv.json').read_text())
print(new.pop('current'))
old.pop('current')
assert new==old
PY
```

De tien bestaande en de twee aanvullende gevallen slaagden op motor `fc374bb87858e5232a98b34dfa7f1f8116859deefd5c9a1441ce527293e63a3b`. De uitvoer van de vier vergelijkingen heeft SHA-256 `77d29f03644eb19209676dc2b5023e6095f81d87a05a896ba42a70df96786b7f`.
