"""V-1.01. Geen hersimulatie. Bronnen uitsluitend lezen. Draai vanuit de repository."""
import collections
import csv
import gzip
import json
import sys
from pathlib import Path

sim, slot = map(Path, sys.argv[1:])
out = Path(__file__).resolve().parent

def table(path):
    with path.open(encoding="utf-8-sig") as f:
        return list(csv.DictReader(f, delimiter=";"))

def export(name, data):
    with (out / (name + ".csv")).open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=data[0], delimiter=";", lineterminator="\n")
        writer.writeheader()
        writer.writerows(data)

def eur(v):
    return round(v * 1000)

def index(y, d):
    return (int(y) - 1) * 173 + int(d)

def key(e):
    return index(e["year"], e["day"])

def date(i):
    return f"S{i // 173 + 1} d{i % 173}"

def events():
    # Sommige bestanden beginnen met de vorige jaarafsluiting. Gebruik de inhoud.
    ids = {s["id"] for s in spells}
    for y in range(1, 11):
        with gzip.open(sim / f"season-{y}-events.jsonl.gz") as f:
            for row in f:
                if b'"event":"payment-risk44"' in row or b'"event":"signed"' in row:
                    e = json.loads(row)
                    if e.get("club") in ids:
                        yield e

def check_source():
    worker = (sim.parent / "site/world/game-worker.js").read_text()
    lib = Path("src/world/facilities.js").read_text()
    ui = Path("src/ui/ground.js").read_text()
    for module, n in {"Facilities":17, "Finance":16, "Deals":22, "Licence":20, "Loans":26, "CoachFinance":24}.items():
        lib = lib.replace("modWorld" + module, "module" + str(n))
    # Vergelijk uitsluitend de vijf genoemde functies en hun bron, geen verklaring over de hele motor.
    for name in ("saleTerms11", "saleNeed42", "rescueOptions44", "recoveryPlan44", "weeklyReview44"):
        def body(code):
            return code.split("function " + name + "(", 1)[1].split("\n}", 1)[0]
        print(name, "gelijk" if body(worker) == body(lib) else "gewijzigd")
    print("Oude tekst aanwezig", reason in lib, "eigenaar ziet reden",
          "owner&&G.recoveryPlan44(w,t)" in ui and "esc(advice.reason)" in ui)

reason = "Geen passende verkoop die de hele achterstand dekt."
check_source()
root = slot / "bronnen"
tien = out.parent / "tien"
spells = [s for s in table(tien / "eerste.csv") if s["failliet"]]
cases = {(int(r["jaar"]),r["id"]):r for r in table(tien / "risico.csv") if r["besluit"] == "failliet"}
annual = {(int(r["S"]),r["id"]):r for r in table(root / "clubjaren44.csv")}
assert len(spells) == len(cases) == 22 and len(annual) == 2720
assert {(y,c) for (y,c),a in annual.items() if int(a["failliet"])} == set(cases)
assert len({c for y,c in cases}) == 20
due = collections.defaultdict(set)
for a in table(root / "betaalperiodes44.csv"):
    first = index(a["S"], a["vanaf"])
    due[a["id"]].update(range(first, first + int(a["dagen"])))
transfers = table(root / "overgangen49.csv")
funds = table(root / "transacties44.csv")

# Het meetinstrument bewaart de zes offertes direct vóór het betreffende weekbesluit.
opening, options, total, refused = {}, [], 0, 0
for y in range(1, 11):
    previous = collections.deque(maxlen=6)
    with gzip.open(sim / f"herstel-{y}.jsonl.gz") as f:
        for line in f:
            e = json.loads(line)
            c, day = e["id"], e["day"]
            if e["event"] == "opening":
                opening[y,c] = e
            if y == 8 and c == "c201" and day == 7:
                if e["event"] == "review":
                    assert e["credit"]["ok"] and eur(e["credit"]["amount"]) == 121000
                    assert eur(e["players"] + e["coach"] - e["cash"]) == 120990
                elif e["event"] == "hearing":
                    assert eur(e["cash"]) == 10 and not e["players"] and not e["coach"]
            if e["event"] == "weeklyRecovery":
                total += 1
                p = e["plan"]
                if p["reason"] == reason:
                    refused += 1
                    assert p["sold"] == 0 and not p["choice"]
                    assert {a["kind"] for a in previous} == {"stand","training","academy","scouting","medical","commerce"}
                    for a in previous:
                        assert a["id"] == c and a["event"] == "alternative" and key(a) == key(e)
                        assert eur(a["cash"]) == eur(e["cash"])
                        assert eur(a["players"] + a["coach"]) == eur(p["arrears"])
                    quotes = {a["kind"]:eur(a["terms"]["sale"]) for a in previous if a["terms"]}
                    stadium = quotes.get("stand", 0)
                    rest = sum(quotes.values()) - stadium
                    # Verhuizing staat apart. Alleen bruto dekkingsruimte, geen besluit om te verkopen.
                    needed, gap = eur(p["shortfall"]), eur(p["gap"])
                    if max(stadium, rest) >= needed:
                        daypay = p["day"]
                        assert gap == eur(p["total"] + p["due"] + p["purchase"] - e["cash"] - p["regular"] - p["claims"])
                        options.append(dict(club=annual[y,c]["club"], id=c, S=y, dag=day,
                            kas=eur(e["cash"]), tekort_nu=needed, betaaldag=daypay, verplichtingen=eur(p["total"]),
                            termijnen=eur(p["due"]), verplichte_koop=eur(p["purchase"]), inbaar=eur(p["claims"]),
                            vast=eur(p["regular"]), tekort_betaaldag=gap,
                            **{k: quotes.get(k,0) for k in ("stand","training","academy","scouting","medical","commerce")},
                            een_dekt_nu=int(max(quotes.values()) >= needed),
                            een_dekt_beide_bruto=int(max(quotes.values()) >= max(needed, gap)),
                            loon_open_op_betaaldag=int(index(y, daypay) in due[c])))
            previous.append(e)
assert (total, refused, len(options)) == (2115,1812,282)
print("Weekbesluiten, reden, bruto ruimte, clubs, clubjaren", total, refused, len(options),
      len({a["id"] for a in options}),len({(a["id"],a["S"]) for a in options}))
print("Enkel nu, enkel beide bruto, weer open", *(sum(a[k] for a in options) for k in
      ("een_dekt_nu","een_dekt_beide_bruto","loon_open_op_betaaldag")))

# Onafhankelijke controle via het kas- en loonjournaal. Vul overgeslagen dagen alleen
# binnen hetzelfde jaar aan met het laatst waargenomen saldo van die club.
for y in range(1,11):
    rows = [a for a in options if a["S"] == y]
    clubs = {a["id"] for a in rows} | {"c25","c90","c236","c201"}
    states = collections.defaultdict(dict)
    with gzip.open(sim / f"continuity-{y}.jsonl.gz") as f:
        for line in f:
            e = json.loads(line)
            if e[3] in clubs:
                states[e[3]][e[1]] = e
    if y == 7:
        assert sum(int(x["bedrag"]) for x in transfers if x["seizoen"] == "7" and x["dag"] == "2"
                   and x["verkoper"] == "c25" and x["soort"] == "Transfer") == 245000
        for c,d,balance,players,coach in (("c25",1,-2000,0,5533),("c25",2,237467,0,0),("c90",172,0,13588,981),
                                         ("c236",17,18,0,0),("c236",43,3836,0,0),("c236",66,0,298,58)):
            assert list(map(eur,states[c][d][4:7])) == [balance,players,coach]
    if y == 8:
        assert list(map(eur,states["c201"][7][4:7])) == [10,0,0]
    for a in rows:
        day = a["betaaldag"]
        days = states[a["id"]]
        e = days[max(i for i in days if i <= day)]
        assert e[0] == y and e[1] >= a["dag"] and not e[14]
        a["kas_op_betaaldag"] = eur(e[4])
        a["spelers_op_betaaldag"] = eur(e[5])
        a["trainer_op_betaaldag"] = eur(e[6])
        assert int(eur(e[5]+e[6])>0) == a["loon_open_op_betaaldag"]

# Referentiegroep. Geen grenzen kiezen op basis van de kortste waargenomen reeks.
reference = []
for s in table(tien / "eerste.csv"):
    c = s["id"]
    y = int(s["tot"])
    begin = index(s["vanaf"],0)
    end = index(y,cases[y,c]["dag_failliet"]) if s["failliet"] else index(y+1,0)
    longest = current = 0
    early = late = None
    for day in range(begin,end):
        current = current+1 if day in due[c] else 0
        if current > longest:
            early, late, longest = day-current+1,day,current
    if longest >= 173:
        reference.append(dict(club=s["club"],id=c,vanaf=s["vanaf"],van=date(early),tot=date(late),
            meetdagen=longest,failliet=s["failliet"],reeks_bij_grens=int(bool(current)),
            langste_reeks_eindigt_op_grens=int(late==end-1)))
assert len(reference) == 25 and sum(a["langste_reeks_eindigt_op_grens"] for a in reference) == 23
print("Minimaal een jaargang",len(reference),collections.Counter((bool(a["failliet"]),a["langste_reeks_eindigt_op_grens"]) for a in reference))
export("vergelijking",reference)

records = list(events())
for c,d,n,increment,fees in (("c90",0,4,3650,49000),("c236",26,6,217,0)):
    extensions = [e for e in records if e["event"] == "signed" and e["year"] == 7 and e["day"] == d
                  and e["club"] == e.get("prior") == c]
    assert len(extensions) == n
    assert sum(eur(e["weekly"]-e["previous"]) for e in extensions) == increment
    assert sum(eur(e["signing"]) for e in extensions) == fees
assert sum(eur(e["weekly"]) for e in records if e["event"] == "signed" and e["year"] == 7 and
           e["day"] in (28,31) and e["club"] == "c236") == 565
assert sum(a["loon_open_op_betaaldag"] for a in options) == 282
paum = [a for a in options if a["id"] == "c197" and a["S"] == 8 and a["dag"] in (119,126)]
assert [a["spelers_op_betaaldag"] + a["trainer_op_betaaldag"] for a in paum] == [13813,28999]
risks = collections.defaultdict(list)
for e in records:
    if e["event"] == "payment-risk44" and "weekly" in e:
        risks[e["year"],e["club"],e["player"],eur(e["weekly"]),e.get("years"),e.get("role")].append(e)
summary, matched, changes = [], [], []
for s in spells:
    c, y, year0 = s["id"], int(s["tot"]), int(s["vanaf"])
    r = cases[y,c]
    assert int(annual[y,c]["dag"]) == int(r["dag_failliet"])
    begin, end = index(year0,0), index(y,r["dag_failliet"])
    # Bij de uitspraak zelf kan ook een slotboeking staan. Stop de vorige dag.
    first = min(i for i in due[c] if begin <= i < end)
    t = end
    while t > begin and t - 1 in due[c]:
        t -= 1
    u, day = t // 173 + 1, t % 173
    assert begin <= first <= t and u < y
    a, op = annual[u,c], opening[u,c]
    p = op["years"][0]
    assert p["year"] == u
    actual = int(a["loon_verschuldigd"])
    prior = dict(club=s["club"], id=c, vanaf=year0, uitspraak=date(end))
    sold = [b for b in funds if b["id"] == c and b["type"] == "sale" and t <= index(b["S"], b["dag"]) < end]
    alternatives = [b for b in options if b["id"] == c and begin <= index(b["S"],b["dag"]) < end]
    permanent = [b for b in alternatives if t <= index(b["S"],b["dag"])]
    arrivals = [b for b in transfers if b["koper"] == c and int(b["seizoen"]) == u and
                b["soort"] in {"Huur","Transfer","Transfervrij"} and int(b["dag"]) < day]
    for b in arrivals:
        changes.append(dict(**prior, S=u, dag=b["dag"], speler=b["speler"], soort=b["soort"], bedrag=b["bedrag"]))
    signed = [e for e in records if e["event"] == "signed" and e["club"] == c and begin <= key(e) < t]
    pairs = []
    for e in signed:
        tests = risks[e["year"],c,e["player"],eur(e["weekly"]),e["years"],e["role"]]
        for q in reversed(tests):
            if q["day"] > e["day"] or q["route"] == "loan":
                continue
            price = sum(int(b["bedrag"]) for b in transfers if b["koper"] == c and b["speler"] == e["player"]
                        and int(b["seizoen"]) == e["year"] and int(b["dag"]) == e["day"] and b["soort"] == "Transfer")
            if eur(q["fee"] + q.get("instalment",0)) != eur(e["signing"]) + price:
                continue
            peak = index(e["year"],q["peakDay"])
            clear = next((i for i in range(peak,end) if i not in due[c]),None)
            pairs.append(dict(**prior, speler=e["player"], route=q["route"], toets=date(key(q)), getekend=date(key(e)),
                weekloon=eur(e["weekly"]), jaren=e["years"], rol=e["role"], tekengeld=eur(e["signing"]),
                transfersom=price, later=eur(q.get("instalment",0)), piek=date(peak), zonder=eur(q["without"]),
                extra=eur(q["extra"]), loon_open_op_piek=int(peak in due[c]), uiterlijk_weer_geen_open_loon=date(clear) if clear else ""))
            break
    matched.extend(pairs)
    summary.append(dict(**prior, eerste_signaal_loon=s["loon"], eerste_slot_met_loon=date(first),
        laatste_reeks=date(t), dagen=end-t, seizoen=u, niveau=a["opening"], duels=a["duels"],
        openingskas=eur(op["cash"]), raming_loon=eur(p["payroll"]), raming_inkomsten=eur(p["income"]),
        raming_slot=eur(p["cash"]), eerste_kastekort_geraamd=(p.get("first") or {}).get("day"),
        werkelijk_spelersloon=actual, gewone_opbrengst=int(a["opbrengst"]), resultaat_opbouw=int(a["gewoon_opbouw"]),
        aanwinsten_voor_reeks_in_seizoen=len(arrivals), som_aankoop_en_huur=sum(int(b["bedrag"]) for b in arrivals),
        handtekeningen_sinds_start=len(signed), overeenkomstige_risicotoetsen=len(pairs), afgewezen_met_brutoruimte=len(alternatives),
        daarvan_tijdens_reeks=len(permanent), werkelijk_verkocht_in_reeks=len(sold), opbrengst_in_reeks=sum(int(b["ontvangst"]) for b in sold),
        deelname_in_uitspraakjaar=int(r["duels"])>0, tekort_bij_uitspraak=r["tekort_besluit"], dekking=r["dekking"]))
assert len(matched) == 6 and len(changes) == 17
assert sum(a["afgewezen_met_brutoruimte"] for a in summary) == 71
assert sum(a["daarvan_tijdens_reeks"] for a in summary) == 2
assert sum(a["eerste_slot_met_loon"] == a["laatste_reeks"] for a in summary) == 1
assert sum(a["raming_loon"] > a["raming_inkomsten"] for a in summary) == 19
print("Dagen",min(a["dagen"] for a in summary),max(a["dagen"] for a in summary))
print("Raming negatief, verlies, spelersloon boven gewone opbrengsten",
      sum(a["raming_slot"]<0 for a in summary),sum(a["resultaat_opbouw"]<0 for a in summary),
      sum(a["werkelijk_spelersloon"]>a["gewone_opbrengst"] for a in summary))
print("Handtekeningen, toetsen, aankomsten",sum(a["handtekeningen_sinds_start"] for a in summary),len(matched),len(changes))
export("verloop",summary)
export("risicotoetsen",matched)
export("aanwinsten",changes)
export("weekbesluiten",options)

