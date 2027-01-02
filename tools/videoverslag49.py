"""Controleer en vat de meetbestanden uit docs/meting-3.0/veld/video samen."""
import csv
from contextlib import ExitStack
import gzip
import json
import random
import sys
from collections import defaultdict
from pathlib import Path
from statistics import mean

DIR = Path(__file__).resolve().parents[1] / "docs/meting-3.0/veld/video"
BASE = "Helmond–Roeselare"
groups = defaultdict(dict)
starts = defaultdict(list)


def read(name):
    with gzip.open(DIR / (name + ".jsonl.gz"), "rt", encoding="utf-8") as file:
        head, *games = map(json.loads, file)
    return head, games


def save(source, name, seed, game):
    group = groups[source, name]
    key = seed, game["side"], game["first"]
    assert key not in group
    a, b = game["score"]
    assert a >= 0 and b >= 0 and key[1] in (0, 1) and key[2] in (0, 1)
    rows = game["rows"]
    assert len(rows) == 2
    for row in rows:
        assert 0 <= row["on"] <= row["attack"] <= row["shots"]
    stats = {k: sum(r[k] for r in rows) for k in ("shots", "attack", "on")}
    for k in ("contact", "xg", "big", "full"):
        if k in rows[0]:
            stats[k] = sum(r[k] for r in rows)
    stats.update(w=int(a>b), d=int(a==b), l=int(a<b), gf=a, ga=b, goals=a+b,
                 zero=int(a+b==0), none=int(stats["on"]==0), high=int(a+b>=5),
                 blank=int(a==0), shutout=int(b==0))
    group[key] = stats


def batch(file, source, first, amount, cases):
    head, games = read(file)
    assert (head["first"], head["amount"]) == (first, amount)
    assert len(games) == cases * amount
    for g in games:
        assert first <= g["seed"] < first + amount
        assert {(x["side"], x["first"]) for x in g["results"]} == {(0,0), (0,1), (1,0), (1,1)}
        for x in g["results"]:
            if source == "los":
                for row in x["rows"]:
                    assert 0 <= row["contact"] <= row["shots"]
                    assert row["xg"] >= row["big"] * 400
            else:
                assert len({y["teams"] for y in g["results"]}) == 1
                for row in x["rows"]:
                    row["contact"] = row["shots"] - row["miss"]
            save(source, g["name"], g["seed"], x)
        if source == "los":
            starts[g["name"]].extend(g["starting"])
    return head


def resample(group, other=None):
    # De vier verwante duels per start blijven bijeen, ook in verschillen.
    if other is not None:
        assert group.keys() == other.keys()
    by_seed = defaultdict(list)
    for k, row in group.items():
        by_seed[k[0]].append((row["goals"] - (other[k]["goals"] if other else 0),
                             row["zero"] - (other[k]["zero"] if other else 0)))
    assert all(len(v)==4 for v in by_seed.values())
    values = [(sum(g for g, _ in v), sum(z for _, z in v)) for v in by_seed.values()]
    rng = random.Random(324)
    goals, zero = [], []
    for _ in range(5000):
        draws = rng.choices(values, k=len(values))
        goals.append(sum(v[0] for v in draws) / len(group))
        zero.append(100 * sum(v[1] for v in draws) / len(group))
    goals.sort()
    zero.sort()
    return [round(x[i], 3) for x in (goals, zero) for i in (125, 4874)]


def chances(out, engine):
    # De interface rondt duizendsten 225 t/m 234 af naar 0,23.
    total = defaultdict(list)
    with gzip.open(DIR.parent / "richten/na.jsonl.gz", "rt", encoding="utf-8") as file:
        for record in map(json.loads, file):
            if "game" in record:
                assert record["game"] == engine
                mode = "los" if record["exhibition"] else "loopbaanselectie"
            else:
                for game in record["results"]:
                    total[mode].extend(a for a in game["detail"] if not a["kick"])
    assert sum(map(len, total.values())) == 24469
    out.writerow("selectie zetten_buiten_aftrap xG_023_zetten xG_totaal doelpunten raak_pct".split())
    for name, actions in total.items():
        subset = [a for a in actions if 225 <= a["xg"] <= 234]
        assert all(a["xg"] == 225 for a in subset)
        goals = sum(a["both"] == 1 for a in subset)
        out.writerow([name, len(actions), len(subset), sum(a["xg"] for a in subset)/1000,
                      goals, round(100*goals/len(subset), 3)])


def report(out, diffs, xg_data):
    a, b = [batch("duels-" + str(seed), "los", seed, 16, 11) for seed in (23901, 23917)]
    assert {**a, "first": 23917} == b
    engines = a["engines"]
    assert len(a["list"]) == len(groups) == 11
    assert all(len(v)==128 for v in groups.values())
    head, games = read("324-echt")
    assert head["bundles"] == engines and len(games) == 224
    for g in games:
        assert g["verified"] == (g["seed"] == 23901)
        g["rows"] = [dict(shots=x[0], contact=x[1], attack=x[2], on=x[3], xg=y[1])
                     for x,y in zip(g["stats"], g["expected"])]
        save("324 oefen", g["name"], g["seed"], g)
    assert all(len(v)==32 for (s,n),v in groups.items() if s=="324 oefen")
    for args in [("321-standaard", "321 niveau", 23901, 16, 5),
                 ("321-koppels", "321 gekoppeld", 23901, 16, 3),
                 ("321-aanvulling", "321 gekoppeld", 23917, 64, 3)]:
        meta = batch(*args)
        assert meta["game"]==engines[1]
    assert sum(map(len, groups.values()))==1408+224+1280
    chances(xg_data, engines[1])
    out.writerow("bron duel aantal winst gelijk verlies voor tegen 0-0 geen_schot_op_doel minstens_vijf_goals zetten balcontact pogingen op_doel xG_totaal grote_kansen inzet_vanaf_90pct goals_per_duel pogingen_per_duel op_doel_per_duel xG_per_duel 0-0_pct vrij_bereik_pct hoekstap_graden goals_onder goals_boven 0-0_pct_onder 0-0_pct_boven".split())
    for (source, name), group in groups.items():
        n = len(group)
        totals = {k:sum(r[k] for r in group.values()) for k in next(iter(group.values()))}
        xg = totals.get("xg")
        avg = lambda v: round(v/n, 3)
        opening = [round(mean(t[k] for t in starts[name]), 3) for k in ("range","step")] if source=="los" else ["",""]
        out.writerow([source, name, n] + [totals[k] for k in "w d l gf ga zero none high shots contact attack on".split()]
                    + [xg/1000 if xg is not None else "", totals.get("big",""), totals.get("full","")]
                    + [avg(totals[k]) for k in ("goals","attack","on")]
                    + [avg(xg/1000) if xg is not None else "", avg(100*totals["zero"])] + opening
                    + (resample(group) if source=="los" else [""]*4))
    diffs.writerow("variant basis verschil_goals verschil_0-0_procentpunt verschil_pogingen verschil_op_doel verschil_xG goals_onder goals_boven 0-0_onder 0-0_boven".split())
    base = groups["los",BASE]
    for name in ("Kracht +20", "Precisie +20", "Beide +20"):
        group = groups["los",name]
        delta = [round(mean(v[k] - base[i][k] for i,v in group.items()) * scale,3)
                 for k,scale in [("goals",1),("zero",100),("attack",1),("on",1),("xg",.001)]]
        diffs.writerow([name, BASE, *delta, *resample(group, base)])


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv)>1 else DIR
    with ExitStack() as stack:
        def sheet(name):
            f = stack.enter_context((target/name).open("w", encoding="utf-8", newline=""))
            return csv.writer(f, lineterminator="\n")

        report(sheet("duels.csv"), sheet("verschillen.csv"), sheet("kansen.csv"))
