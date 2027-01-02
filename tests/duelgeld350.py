"""Controleer uitslag, profiel en financiële afwikkeling in de offline Pages-ZIP.

Eén voorbereid laatste schot per wereld. De gespeelde balcontacten, goals,
premies, toeschouwers en kasmutaties worden nooit in de invoer opgenomen.
"""
from argparse import ArgumentParser
from decimal import Decimal
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, export, install
from facilities import load, tap
from financieelpad346 import amounts, finance, money, open_detail, rows
from clubselectie345 import pair


def prepare(archive, folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js", folder)
    return json.loads(check_output(["node", "--input-type=module", "-e", """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {core_match:M,core_clock:K,world_career:C,world_finance:F}=await engine();
const sample=C.createWorld('c0',23901);
sample.day=sample.prepared=18;
F.saleDay9(sample);
sample.perHalf=6;
const info={};
for(const [name,own,premium] of [['kaats',false,1.234],['zonder',false,0],['eigen',true,1.234]]){
 const w=structuredClone(sample),team=w.teams.c0;
 const f=w.fixtures.find(o=>o.type==='league'&&o.h===team.id);
 w.day=w.prepared=f.day;
 const m=C.matchFor(w,f);
 // Laat de eerste helft verstrijken met de spelklok. De tweede helft
 // wordt hervat bij de laatste zet, zonder andere doelpunten of premies.
 while(m.phase==='aim')M.advanceAim(m,K.turnLimit(m));
 assert.equal(m.phase,'break');
 M.resumeHalf(m);
 m.clock.elapsed=m.clock.regular-24;
 m.kick=false;m.turn=0;
 const shooter=m.teams[0].roster[m.on[0][2]],mate=m.teams[0].roster[m.on[0][4]];
 for(const p of team.roster){
   const goal28=p.id===shooter.id?3:p.id===mate.id?premium:0;
   p.terms20={...p.terms20,goal28,appearance:0};
 }
 // De vaste richting en posities volgen de fysicaproef assist346.
 for(const [i,d] of m.board.entries())Object.assign(d,{x:85+65*i,y:i%2?70:407});
 const place=(i,x,y)=>Object.assign(m.board[i],{x:own?840-x:x,y});
 place(2,520,235);place(10,620,235);place(4,760,270);
 for(const [i,d] of m.board.entries())for(const other of m.board.slice(i+1)){
   assert(Math.hypot(d.x-other.x,d.y-other.y)>d.r+other.r);
 }
 assert(M.shoot(m,{slot:2,power:.91,angle:own?Math.PI:0}));
 assert(m.phase==='rolling'&&!m.goals.length&&!f.sc&&!f.sales9);
 const match={m,controls:[0],worldId:w.id,fid:f.id,year:w.year};
 const input={format:'ssl-backup-1',w,match};
 writeFileSync(process.argv[1]+'/'+name+'.gz',gzipSync(JSON.stringify(input)));
 info[name]={id:f.id,day:f.day,away:w.teams[f.a].name,
    players:[shooter,mate].map(p=>[p.id,p.name]),own,premium};
}
console.log(JSON.stringify(info));
""", str(folder)], env={**environ, "SSL_SITE": str(folder)}))


def euros(amount):
    exact = Decimal(str(amount))*1000
    assert exact == int(exact), amount
    return int(exact)


def number(n):
    return f"{n:,}".replace(",", ".")


def visitors(panel, f):
    x = f["sales9"]
    values = panel.locator(".crowdReport b").all_inner_texts()
    assert [int(n.replace(".", "")) for n in values] == [
        f["attendance"]-x["away"], x["away"], x["holders"]-x["served"],
        f["capacity"]-x["single"]-x["holders"], x["closed"]]


def result(page, case):
    sheet = page.locator("#sheet[open]")
    own = case["own"]
    expect(sheet.locator(".fixture-pair strong")).to_have_text("0 – 1" if own else "1 – 0")
    goal = sheet.locator(".ssl-goals li")
    expect(goal).to_have_count(1)
    actor, mate = case["players"]
    expect(goal.locator(".reportName346").first).to_have_text((actor if own else mate)[1])
    assert ("eigen doelpunt" in goal.inner_text()) == own
    if own:
        expect(goal.locator(".goalAssist346")).to_have_count(0)
    else:
        expect(goal.locator(".goalAssist346")).to_contain_text(actor[1])
    # De koppeling in de uitslag moet juist voor een eigen goal terug
    # naar de speler van de verliezende club leiden.
    for pid, name in ([actor] if own else [mate, actor]):
        goal.locator(f'[data-act="clubplayer345:{pid}"]').tap()
        expect(sheet.locator(".identity344")).to_contain_text(name)
        goals = sheet.locator(".totals344:visible span").filter(has_text="Goals")
        expect(goals.locator("b")).to_have_text("1" if not own and pid == mate[0] else "0")
        sheet.locator(".return345,.back26").first.tap()
        expect(goal).to_be_visible()
    return open_detail(sheet, "Bezoek en opbrengst")


def check_gate(section, game):
    sales = game["sales9"]
    expect(section).to_contain_text(number(game["attendance"])+" van "+number(game["capacity"])+" plaatsen bezet")
    expect(section).to_contain_text("PSV ontvangt € "+number(euros(game["gate"]))+" extra aan de poort")
    amounts(rows(section), {"Organisatiekosten": sales["organisation"], "Shirts en sjaals vóór inkoop": sales["revenue"]})
    visitors(section, game)
    assert section.evaluate("s=>s.scrollWidth<=s.clientWidth+1")


def ledger(page, game, team, opponent):
    finance(page)
    page.get_by_role("button", name="Jaarplan, sponsors en publiek", exact=True).tap()
    sales = game["sales9"]
    details = open_detail(page, "Verkoop en bezoekers")
    amounts(rows(details), {"Losse verkoop": sales["net"], "Shirts en sjaals": sales["revenue"],
                            "Horeca en hospitality": sales["hospitality"], "Organisatie": -sales["organisation"],
                            "Inkoop": -sales["cost"], "Nog niet verdiend": team["commerce9"]["deferred"]})
    card = open_detail(details, opponent)
    visitors(card, game)
    expect(card.locator(":scope > summary")).to_contain_text(number(game["attendance"])+" bezoekers")
    values = rows(card)
    count, price = values["Los verkocht"].split(" × ")
    assert count == number(sales["single"]) and euros(money(price)) == sales["price"]
    amounts(values, {"Losse verkoop": game["gate"], "Verdiend uit abonnementen": sales["released"],
                     "Organisatie": -sales["organisation"], "Winkelmarge": round(sales["revenue"]-sales["cost"], 3)})
    tap(page, "go15:Geld:Boekhouding")
    entries = rows(page, ".entries346 .entry346")
    amounts(entries, {"Losse verkoop en seizoenkaarten": team["gateIncome"], "Winkelomzet": sales["revenue"],
                      "Horeca en hospitality": sales["hospitality"], "Inkoop": -sales["cost"],
                      "Wedstrijdorganisatie": -sales["organisation"]})
    bonus = team["flows"].get("bonus", 0)
    assert euros(money(entries.get("Spelersbonussen", "€ 0"))) == euros(bonus)
    assert sum(euros(money(v)) for v in entries.values()) == euros(team["cash"])-euros(team["opening"])


def check_effects(case, before, game, team):
    own = case["own"]
    shooter, mate = case["players"]
    log, = game["goals"]
    assert log["player"] == (shooter if own else mate)[1] and log["own"] == own
    assert log.get("assist346") == (None if own else shooter[1])
    assert game["sc"] == [int(not own), int(own)]
    report = game["analysis21"]
    assert report["extra23"][0][5][::3] == [2, 4]
    assert len(report["actions"]) == len(game["film21"]) == 1
    for i, (pid, _) in enumerate(case["players"]):
        player, = [p for p in team["roster"] if p["id"] == pid]
        assert player["terms20"]["goal28"] == (case["premium"] if i else 3)
        recorded, = [r["v"] for r in report["rows"] if r["id"] == pid]
        for field, expected in (("goals", i and not own), ("assists21", not i and not own)):
            assert recorded.get(field, 0) == player["life20"].get(field, 0) == int(expected)
        assert recorded.get("ownGoals", 0) == int(own and not i)
    sales = game["sales9"]
    assert game["attendance"] == sales["single"]+sales["served"]
    assert euros(game["gate"]) == euros(sales["net"]) == sales["single"]*sales["price"]
    assert euros(team["gateIncome"])-euros(before["gateIncome"]) == euros(game["gate"])
    assert euros(before["commerce9"]["deferred"]) - euros(team["commerce9"]["deferred"]) == euros(sales["released"])
    paid = 0 if own else euros(case["premium"])
    assert euros(team["flows"].get("bonus", 0)) == -paid
    extra = sum(euros(sales[k]) for k in ("net", "hospitality", "revenue"))
    cost = sum(euros(sales[k]) for k in ("cost", "organisation"))
    assert euros(team["cash"])-euros(before["cash"]) == extra-cost-paid
    print("Publiek", game["attendance"], "/", game["capacity"], "· poort", euros(game["gate"]),
          "· organisatie", euros(sales["organisation"]), "· bonus", paid, "· clubkas", euros(team["cash"]))


def trial(page, folder, name, case, width):
    print(name, "· breedte", width, "· PSV tegen", case["away"])
    page.set_viewport_size(dict(width=width, height={320: 568, 390: 844, 820: 1180}[width]))
    load(page, folder/(name+".gz"))
    page.set_default_timeout(30000)
    start = export(page, folder/"voor.gz")
    first = start["teams"]["c0"]
    fid = case["id"]
    assert not next(f for f in start["fixtures"] if f["id"] == fid).get("sc")
    tap(page, "cplay")
    expect(page.locator("#turn")).to_have_text("Eindsignaal", timeout=30000)
    live = page.locator("#score").inner_text()
    tap(page, "finish")
    expect(page.locator("#sheet .fixture-pair strong")).to_have_text(live, timeout=30000)
    # Open het verslag meteen, en vergelijk het met de eerste export.
    section = result(page, case)
    gate_text = section.inner_text()
    page.locator('#sheet .sheetbody [data-act="close"]').tap()
    after = export(page, folder/"na.gz")
    team = after["teams"]["c0"]
    game, = [f for f in after["fixtures"] if f["id"] == fid]
    assert game["human22"] == "c0" and game["type"] == "league"
    print("Score", live, game["goals"])
    check_effects(case, first, game, team)
    tap(page, "tab:Selectie")
    pair(page, "goals", "assists")
    for i, (pid, _) in enumerate(case["players"]):
        player = page.locator(f'.line345[data-person345="{pid}"]')
        expect(player.locator(".stat345 strong")).to_have_text(
            ["0", "0"] if case["own"] else ["1", "0"] if i else ["0", "1"])
    ledger(page, game, team, case["away"])
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator(".bar15")).to_contain_text("PSV", timeout=60000)
    tap(page, "tab:Kalender")
    tap(page, "go15:Kalender:Maand")
    page.locator(f'#agenda346 .game28[data-act="report:{fid}"]').tap()
    section = result(page, case)
    assert section.inner_text() == gate_text
    check_gate(section, game)
    page.locator('#sheet .sheetbody [data-act="close"]').tap()
    ledger(page, game, team, case["away"])
    tap(page, "tab:Overzicht")
    saved = export(page, folder/"hervat.gz")
    assert [f for f in saved["fixtures"] if f["id"] == fid] == [game]
    for key in ("cash", "gateIncome", "commerce9", "flows"):
        assert saved["teams"]["c0"][key] == team[key], key
    print("OK · spelers, stadion, verkoop en boekhouding gelijk na offline hervatten")
    return euros(team["cash"]), game["sales9"]


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--archive", type=Path, default=ZIP)
    archive = parser.parse_args().archive
    print(archive.name, sha256(archive.read_bytes()).hexdigest())
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        folder = Path(temp)
        cases = prepare(archive, folder)
        browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        print("Chromium", browser.version)
        results = {}
        try:
            for name, width in [("kaats", 390), ("zonder", 320), ("eigen", 820)]:
                with install(browser, archive, touch=True) as page:
                    results[name] = trial(page, folder, name, cases[name], width)
        finally:
            browser.close()
        assert results["zonder"] == results["eigen"]
        assert results["kaats"][1] == results["zonder"][1]
        assert results["zonder"][0]-results["kaats"][0] == 1234
        print("OK · identieke verkoop, alleen bij een kaats mét premie eenmalig € 1.234 verschil")
