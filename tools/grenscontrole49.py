"""Reproduceerbare vindplaatsen. Lees de betreffende beslissingen ook in context."""
import argparse
import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("src", type=Path, nargs="?", default=Path("src"))
    args = parser.parse_args()
    clubs = (args.src / "data/clubs.js").read_text()
    clubs = json.JSONDecoder().raw_decode(clubs.split("const clubs =", 1)[1].lstrip())[0]
    names = "|".join(re.escape(c["name"]) for c in clubs)
    samples = {
        "letterlijke clubnaam": rf"""['"`](?:{names})['"`]""",
        "vaste clubcode": r"\bc\d+\b",
        "uitgangswaarde": r"(?:\b(?:t|team|seller|buyer|club|owner|parent|home|away|spec)\??\.rating\b|\[\s*['\"]rating['\"]\s*\])",
        "historische 82%": r"(?<![\w.])(?:0?\.82|82)(?![\w.])",
        "oude aantallen": r"(?<![\w.])(?:121|257|248|272|898|415|243|551|340|712|524|3473|2643)(?![\w.])",
        "verhouding": r"(?<![\w.])(?:248\s*/\s*272|127\s*/\s*135|28\s*/\s*51|60\s*/\s*74|2643\s*/\s*3473|243\s*/\s*898)(?![\w.])",
        "meetgrens": r"(?<![\w.])(?:55|70|80|85|90|93|95)(?![\w.])",
        "extra sleutel": r"\b(?:23901|f258|f93)\b",
        "onderzoeksbestand": r"(?:^|[\s'\"])(?:\.{0,2}/)*(?:tests|docs|tools|scratch)/",
        "internationaal": r"\.a5\b|\.(?:target|pickNat|publicSquad49)\s*\(|\bpublic41\b",
    }
    tests = {k:re.compile(v) for k,v in samples.items()}
    w = csv.writer(sys.stdout,lineterminator="\n")
    w.writerow(["zoekterm","bestand","regel","fragment"])
    hits=Counter()
    scope = [f for area in ("core","world","shared") for f in (args.src/area).rglob("*.js")]
    # Keep raw source lines, comments included. Also check UI/data for the
    # specific experiment seed and onboarding IDs. No import or AST proof.
    extra = [f for area in ("ui","data") for f in (args.src/area).rglob("*.js")]
    for path in sorted(scope+extra):
        active = tests if path in scope else {k:tests[k] for k in ("extra sleutel","onderzoeksbestand")}
        for i,line in enumerate(path.read_text().splitlines(),1):
            for what,pattern in active.items():
                m=pattern.search(line)
                if m:
                    w.writerow([what,path.relative_to(args.src),i,line[max(0,m.start()-68):m.end()+75].strip()])
                    hits[what]+=1
    print(len(scope),"kernbestanden,",len(extra),"extra bestanden,",len(clubs),"namen",file=sys.stderr)
    print({k:hits[k] for k in tests},file=sys.stderr)

if __name__=="__main__":
    main()
