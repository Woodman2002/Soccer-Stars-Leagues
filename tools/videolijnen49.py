"""Vergelijk volledige partijen met dezelfde start en wisselende meetvolgorde."""
from collections import defaultdict
import csv
import json
from pathlib import Path
import random
from statistics import median
import sys

DIR = Path(__file__).resolve().parents[1] / "docs/meting-3.0/veld/video"
groups = defaultdict(list)
previous = None
for begin in (23909,23917):
    with (DIR / f"lijnen-{begin}.jsonl").open(encoding="utf-8") as file:
        meta, *games = map(json.loads,file)
    assert meta["first"]==begin and meta["amount"]==8 and len(games)==192
    if previous:
        assert {**previous, "first":begin}==meta
    previous=meta
    for game in games:
        assert begin <= game["seed"] < begin+8
        groups[game["name"]].append(game)


def values(game):
    stats = []
    for key in ("base","changed"):
        d = game[key]
        a,b = d["score"]
        assert d["us"]>0 and d["on"]<=d["attempts"]<=d["shots"] and 0<=d["contact"]<=d["shots"]
        stats.append(dict(goals=a+b, doelpuntloos=int(a+b==0), xg=sum(d["xg"])/1000,
                          voor=a, tegen=b, pogingen=d["attempts"], doel=d["on"],
                          groot=d["big"], zetten=d["shots"], zonder=d["shots"]-d["contact"],
                          cpu=d["us"]/1000, winst=int(a>b), gelijk=int(a==b), verlies=int(a<b)))
    return stats


def compare(name, games):
    # Een startwaarde is een cluster van vier duels per combinatie. Herhaal
    # dezelfde getrokken clusters voor alle kenmerken en gekoppelde paren.
    per_seed = defaultdict(list)
    totals = [defaultdict(float),defaultdict(float)]
    costs=[[],[]]
    relative=[]
    for game in games:
        a,b=values(game)
        per_seed[game["seed"]].append((a,b))
        for i,v in enumerate((a,b)):
            for k,n in v.items():
                totals[i][k]+=n
            costs[i].append(v["cpu"])
        relative.append(100*(b["cpu"]/a["cpu"]-1))
    n=len(games)
    assert len(per_seed)==16 and all(len(g)==n//16 for g in per_seed.values())
    record=dict(duel=name,aantal=n,
                zelfde_actielog=sum(g["base"]["motion"]==g["changed"]["motion"] for g in games),
                zelfde_score=sum(g["base"]["score"]==g["changed"]["score"] for g in games))
    for k in ("goals","doelpuntloos","xg","pogingen","doel","groot","zetten","zonder","voor","tegen","winst","gelijk","verlies"):
        for i,label in enumerate(("basis","proef")):
            record[k+"_"+label]=round(totals[i][k],3)
    for k in ("goals","doelpuntloos","xg","pogingen"):
        scale=100 if k=="doelpuntloos" else 1
        diffs=[scale*sum(b[k]-a[k] for a,b in games)/len(games) for games in per_seed.values()]
        rng=random.Random(327)
        distribution=sorted(sum(rng.choices(diffs,k=16))/16 for _ in range(5000))
        record[k+"_verschil"]=round(sum(diffs)/16,4)
        record[k+"_onder"]=round(distribution[125],4)
        record[k+"_boven"]=round(distribution[4874],4)
    for i,label in enumerate(("basis","proef")):
        record["mediaan_cpu_ms_"+label]=round(median(costs[i]),3)
        record["gemiddelde_cpu_ms_"+label]=round(totals[i]["cpu"]/n,3)
    record["mediaan_koppel_pct"]=round(median(relative),3)
    record["totale_cpu_pct"]=round(100*(totals[1]["cpu"]/totals[0]["cpu"]-1),3)
    return record


assert len(groups)==6
rows=[]
for name, games in groups.items():
    assert len(games)==64
    assert {(g["seed"],g["side"],g["first"]) for g in games}=={
        (seed,side,first) for seed in range(23909,23925) for side in (0,1) for first in (0,1)}
    rows.append(compare(name,games))
rows.append(compare("Laagste twee",groups["Oostende–Boavista"]+groups["Helmond–Roeselare"]))
rows.append(compare("Alle zes",[g for matches in groups.values() for g in matches]))
out = csv.DictWriter(sys.stdout,fieldnames=list(rows[0]),lineterminator="\n")
out.writeheader()
out.writerows(rows)
