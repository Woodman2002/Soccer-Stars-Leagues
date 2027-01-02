"""Controleer de financiële overdrachten van 2.42AE en 2.43 afzonderlijk.

Gebruik AE-opening.json uit ae-opening43.mjs met de bundel van e653bd9.
Het optionele tweede argument is de map voor de tabellen.
"""
from csv import DictWriter
from decimal import Decimal
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

DOCS = Path(__file__).resolve().parents[1] / "docs"
SOURCE = DOCS / "meting-3.0"
if len(sys.argv) not in (2, 3):
    raise SystemExit("Gebruik python3 tools/archieven27.py AE-opening.json [uitvoermap]")
target = Path(sys.argv[2]) if len(sys.argv) > 2 else SOURCE / "voorgeschiedenis-27"
source = Path(sys.argv[1]).read_bytes()
opening = json.loads(source, parse_float=Decimal)
assert len(opening) == len({x["id"] for x in opening}) == 272


def rows(text):
    return [[cell.strip() for cell in line.split("|")[1:-1]]
            for line in text.splitlines() if line.startswith("|")]


def euro(x):
    return int(round(x * 1000))


def integer(amount):
    return int(amount.replace(".", "").replace("−", "-"))


def write(name, data):
    with (target / name).open("w", encoding="utf-8", newline="") as out:
        writer = DictWriter(out, data[0].keys(), delimiter=";", lineterminator="\n")
        writer.writeheader()
        writer.writerows(data)


legacy = (SOURCE / "AE.md").read_text(encoding="utf-8")
first, repeats = [], []
for name, basis, outcome, details in rows(legacy)[2:]:
    current, following = map(int, re.findall(r"S(\d+)", outcome))
    assert following == current + 1
    identity = {"club": name, "uitspraak": current, "doorstart": following}
    if "herhaling" in outcome:
        amounts = list(map(integer, re.findall(r"[−-]?(?<=€ )[\d.]+(?=\s|,|\. )", details)))
        assert len(amounts) == 4 and "−€" in details and "Volledig loon betaald" in details
        start, end, scout, debt = amounts
        repeats.append({**identity, "duels": 9, "eerste_kas": start, "eindkas": -end,
                        "scouting": scout, "kas_zonder_scouting_bij_gelijke_overige_posten": scout - end,
                        "restschuld": debt, "vervolgrechten": 0, "grondslag": details})
        continue
    assert "eerste uitspraak" in outcome and "zonder duel" in outcome
    matches = [q for q in opening if q["club"] == name]
    assert len(matches) == 1
    q = matches[0]
    players = q["players"]
    expiring = [p for p in players if p[2] == 1]
    cash, credit, close, count = map(integer, re.findall(r"-?[\d.]+", basis.removeprefix("S1")))
    assert (cash, credit, close, count) == (euro(q["cash"]), euro(q["credit"]),
                                          euro(q["closing"]), len(expiring)), name
    wages = sum(euro(p[-1]) * 52 for p in players)
    assert wages == euro(q["wages"]), name
    first.append({**identity, "duels_bij_uitspraak": 0, "id": q["id"], "klasse_S1": q["division"],
                  "kas_S1": cash, "kredietindicatie_S1": credit, "raming_slot_S1": close,
                  "rapportniveau_S1": q["watch"], "spelers_S1": len(players), "aflopend_S1": count,
                  "jaarloon_S1": wages, "loon_aflopend_S1": sum(euro(p[-1]) * 52 for p in expiring),
                  "loonruimte_S1": euro(q["capacity"]), "ruimte_na_loon_S1": euro(q["capacity"]) - wages,
                  "overdracht": details})
assert len(first) == len({x["club"] for x in first}) == 17
assert len(repeats) == 2 and {x["club"] for x in repeats} == {"Tubize", "Deinze"}
for row in repeats:
    assert any(q["club"] == row["club"] and q["doorstart"] == row["uitspraak"] for q in first)
totals = next(line for line in legacy.splitlines() if "resterende hoofdsom" in line)
claims = list(map(integer, re.findall(r"€ ([\d.]+)", totals)))
assert len(claims) == 6 and sum(claims[:4]) == claims[4] == 7752416 and claims[5] == 301000

# Andere proef. De geraamde dekking is geen geboekte ontvangst.
prior = (DOCS / "archief" / "financiele-voorgeschiedenis-2.44.md").read_text(encoding="utf-8")
table = rows(prior.split("### Alle zeventien")[0])
values = table[2:14]
last = table[14]
history = {r[0]: r[1:] for r in table[17:]}
assert last[0:2] == ["Totaal", "12"] and len(history) == 12
series = []
for date, club, fit, *amounts in values:
    year, day, tier = date.split()
    shortage, cover, delta, estate, new_loan = map(integer, amounts)
    assert shortage + delta == estate and shortage > cover
    cause, option = history[club]
    series.append({"club": club, "seizoen": int(year[1:]), "dag": int(day[1:]), "klasse": tier,
                   "fit": int(fit), "tekort": shortage, "dekking": cover, "onafgedekt": shortage - cover,
                   "verschil": delta, "boedel": estate, "nieuw_krediet": new_loan,
                   "aanloop": cause, "laatste_mogelijkheid": option})
fields = ["tekort", "dekking", "verschil", "boedel", "nieuw_krediet"]
assert [sum(q[k] for q in series) for k in fields] == list(map(integer, last[3:]))
assert sum(q["boedel"] for q in series) == 3996583

target.mkdir(exist_ok=True, parents=True)
write("AE-eerste.csv", first)
write("AE-herhaald.csv", repeats)
write("uitspraken-243.csv", series)
print("AE-opening SHA-256", sha256(source).hexdigest())
print("AE", len(first), len(repeats), "S1 met roodstand", sum(q["kas_S1"] < 0 for q in first),
      "zonder indicatie", sum(not q["kredietindicatie_S1"] for q in first),
      "negatieve raming", sum(q["raming_slot_S1"] < 0 for q in first),
      "te weinig loonruimte", sum(q["ruimte_na_loon_S1"] < 0 for q in first))
print("AE vorderingen en nieuw krediet", claims[-2:])
print("2.43 totalen", dict(zip(fields, map(integer, last[3:]))))
