"""Koppel de oude en nieuwe xG van exact dezelfde zetten aan aparte fysicaproeven."""
from argparse import ArgumentParser
from json import loads, dumps
from pathlib import Path
from statistics import mean


def read(path):
    head,*games=map(loads,Path(path).read_text().splitlines())
    assert [g["id"] for g in games]==list(range(head["games"])),path
    assert games and all(g["rows"] for g in games),path
    return head,games


def compare(original,changed):
    for before,after in zip(original,changed,strict=True):
        for field in ("id","perHalf","level","home","away","score","digest","grades"):
            assert before.get(field)==after.get(field),(before["id"],field)
        for a,b in zip(before["rows"],after["rows"],strict=True):
            assert a["x"]==b["old"] and a["samples"]==40
            for field in ("s","y","shot","on","own","bank","contact","kind","power","angle","spread"):
                assert a[field]==b[field],(before["id"],field)
            n=b["samples"]
            assert n in (40,120)
            assert b["x"]==int(1000*(b["same"]+b["one"]+b["two"])/n+.5)
            if n==40:
                assert 50<=b["x"]<=950 or (b["x"]==0 and not b["wide"])


def measurement(rows,field):
    shots=[r for r in rows if r["shot"]]
    return dict(som=round(sum(r[field] for r in rows)/1000,3),
                kwadratischeFout=round(mean((r[field]/1000-r["y"])**2 for r in rows),7),
                goalsOpEen=sum(r[field]==1000 and r["y"] for r in shots),
                goalsOpNul=sum(r[field]==0 and r["y"] for r in shots),
                missersOpNul=sum(r[field]==0 and not r["y"] for r in shots),
                missersOpEen=sum(r[field]==1000 and not r["y"] for r in shots),
                overigeZettenOpNul=sum(not r["shot"] and r[field]==0 for r in rows))


def fine(games,source=None):
    if source is not None:
        compare(source,games)
    else:
        source=games
    pairs=[]
    for g,b in zip(games,source,strict=True):
        for r,v in zip(g["rows"],b["rows"],strict=True):
            assert v["fine"]>=1024 and 0<=v["hits"]<=v["fine"]
            pairs.append((r,v["hits"]/v["fine"]))
    data={}
    for label,keep in (("alle",lambda r:True),("pogingen",lambda r:r["shot"]),
                       ("oudeNul",lambda r:r["old"]==0),("oudeEen",lambda r:r["old"]==1000),
                       ("nieuweNul",lambda r:r["x"]==0),("nieuweEen",lambda r:r["x"]==1000),
                       ("missersOpNul",lambda r:r["x"]==0 and r["shot"] and not r["y"]),
                       ("gewijzigd",lambda r:r["old"]!=r["x"])):
        selected=[(r,y) for r,y in pairs if keep(r)]
        result=data[label]=dict(aantal=len(selected))
        if not selected:
            continue
        for key in ("old","x"):
            errors=[abs(r[key]/1000-y) for r,y in selected]
            result[key]=dict(gemiddeld=round(mean(errors),7),maximum=round(max(errors),7),
                             vanafEenProcentpunt=sum(v>=.01 for v in errors))
    return data


def main(args):
    base,previous=read(args.basis)
    now,games=read(args.nieuw)
    oldpairs,p0=read(args.parenVoor)
    newpairs,p1=read(args.parenNa)
    subset,ref=read(args.fijn)
    separate,blind=read(args.apart)
    assert now["timing"] and now["standard"] and base["standard"]
    assert newpairs["paired"] and oldpairs["paired"] and separate["validate"]
    assert separate["mirror"] and separate["standard"]
    assert len({h["worker"] for h in (now,newpairs,separate)})==1
    assert {h["worker"] for h in (base,oldpairs,subset)}=={h["reference"] for h in (now,newpairs,separate)}=={base["worker"]}
    assert base["worker"]!=now["worker"]
    assert {h["seed"] for h in (base,now,oldpairs,newpairs,subset)}=={base["seed"]}
    assert separate["seed"]!=base["seed"]
    compare(previous,games)
    compare(p0,p1)
    rows=[r for g in games for r in g["rows"]]
    outcome=dict(voor=base["worker"],na=now["worker"],zaad=base["seed"],duels=len(games),
                 paren=len(p1),zetten=len(rows),pogingen=sum(r["shot"] for r in rows),
                 goals=sum(r["y"] for r in rows),eigen=sum(r["own"] for r in rows),
                 uitgebreid=sum(r["samples"]==120 for r in rows),
                 cpuMsPerDuel={k:round(sum(r[k] for r in rows)/1000/len(games),3) for k in ("oldUs","newUs")},
                 oud=measurement(rows,"old"),nieuw=measurement(rows,"x"),
                 eerste=fine(games[:len(ref)],ref),apartZaad=separate["seed"],
                 apartDuels=len(blind),referentie=blind[0]["rows"][0]["fine"])
    # The independent run contains the old score from the other worker.
    # It does not carry its five contact counts. Check the fine and measured
    # boards together without reconstructing the old near-miss decision.
    outcome["apart"]=fine(blind)
    print(dumps(outcome,indent=2))


if __name__=="__main__":
    parser=ArgumentParser(description=__doc__)
    for key in ("basis","nieuw","parenVoor","parenNa","fijn","apart"):
        parser.add_argument(key,type=Path)
    main(parser.parse_args())
