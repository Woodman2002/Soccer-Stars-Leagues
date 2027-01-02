"""Eigendom > Spelers. Grensgevallen in een ander kantoor dan dat van de trainer."""
import argparse
import hashlib
import os
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from bedieningsproef347 import move
from coach_upgrade import ZIP, export, install
from facilities import tap
from owner_office import import_fixture


def prepare(folder):
    # De worker maakt de uitgangsposities. Alleen de browser verricht de geteste handelingen.
    with ZipFile(ZIP) as z:
        z.extract("world/game-worker.js", folder)
    run(["node", "--input-type=module", "-e", """
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './tests/bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_loans:L}=await engine();
const sample=C.createWorld('c0',23901);
sample.day=1;
C.academy14.open(sample);
const club=sample.teams.c95;
club.owner20='Consortium';
const price=D.shareQuote22(sample,club,51).ask;
D.payPrivate21(sample,price+6500,'Loopbaan','c1');
D.tradeOwner21(sample,club,51,price);
assert.equal(sample.owner21.active,club.id);
for(const scenario of ['intrekken','vol','gesloten','verkoop','verbod']){
 const w=structuredClone(sample),t=w.teams.c95;
 if(scenario==='vol'){
  // Vul de vrije rugnummers met afzonderlijke testspelers.
  const places=L.availablePlaces(w,t);
  for(let i=0;i<places;i++)t.roster.push({...structuredClone(t.roster[0]),id:'pvol-'+i,name:'Testspeler '+i});
  assert.equal(L.availablePlaces(w,t),0);
 }
 if(scenario==='gesloten'){
  w.day=32;
  assert.ok(!M.windowOpen(w)&&M.deferred14(w,'c1'));
 }
 if(scenario==='verbod')t.watch11={level:6,ban:true,action:'ban',deadline:28,initial:100,
   deficit:100,shortfall:100,reserve:0,started:1,sinceYear:1,lateDay:1,lateYear:1};
 if(scenario==='verkoop'){
  w.year++;
  assert.ok(D.shareQuote22(w,t,1).sale>0);
 }
 if(scenario==='intrekken'||scenario==='verkoop'){
  for(const [desk,id] of [[w,'pwnc13l-0'],[D.office42(w,t),'p1rgw0vq-0']]){
   assert.ok(M.offer(desk,'free',id,0,3,0,undefined,undefined,{today14:true}));
   M.clock346.send(desk,desk.offers[0]);
  }
 }
 writeFileSync(process.argv[1]+'/'+scenario+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""", str(folder)], check=True, env={**os.environ, "SSL_SITE": str(folder)})


def read(page, folder):
    tap(page, "tab:Overzicht")
    state = export(page, folder / "spel.gz", download_timeout=60000)
    move(page, "go15:Eigendom:Spelers")
    return state


def unchanged(before, now):
    assert before["day"] == now["day"] and before["year"] == now["year"]
    assert now.get("minute346", 540) == before.get("minute346", 540)
    assert now["club"] == "c0" and now["offers"] == before["offers"]
    assert now.get("bidLog", []) == before.get("bidLog", [])
    assert now["free"] and [p["id"] for p in now["free"]] == [p["id"] for p in before["free"]]
    assert len(before["teams"]) == len(now["teams"]) == 272
    for key, old in before["teams"].items():
        team = now["teams"][key]
        assert team["cash"] == old["cash"], key
        assert [p["id"] for p in old["roster"]] == [p["id"] for p in team["roster"]], key


def reopen(page):
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text("PSV", timeout=30000)


def choose(page, mode):
    tap(page, "desk22:filter:" + mode)
    expect(page.locator('[data-act="desk22:filter:' + mode + '"]')).to_have_class("primary")
    return page.locator('.pages15 [data-act^="desk22:open:"]')


def close(page, action):
    tap(page, "close")
    expect(page.locator("#sheet")).to_be_hidden()
    expect(page.locator('[data-act="' + action + '"]')).to_be_in_viewport()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")


def sellers(page, before):
    # De tweede verkoper mag de ongeldig gemaakte invoer van de eerste niet meekrijgen.
    rows = choose(page, "buy")
    actions = rows.evaluate_all("els => els.map(el=>el.dataset.act)")
    chosen = {}
    for key in actions:
        seller, player = key.split(":")[-1].split(",")
        if seller not in chosen:
            chosen[seller] = player
        if len(chosen) == 2:
            break
    assert len(chosen) == 2
    for seller, player in chosen.items():
        club = before["teams"][seller]
        person = next(x for x in club["roster"] if x["id"] == player)
        key = "desk22:open:" + seller + "," + player
        tap(page, key)
        sheet = page.locator("#sheet[open]")
        expect(sheet.locator("header>h2")).to_have_text(person["name"])
        expect(sheet).to_contain_text(club["name"])
        expect(sheet.locator(".pendingDeal14")).to_contain_text("Aansluiting vanaf 16 dec")
        button = sheet.locator('[data-act^="desk22:send:"]')
        expect(button).to_have_attribute("data-act", key.replace(":open:", ":send:"))
        amount = sheet.locator("#amount")
        assert int(amount.input_value().replace(".", "")) % 1000 == 0
        amount.fill("1001")
        expect(button).to_be_disabled()
        expect(sheet.locator("#costpreview")).to_contain_text("hele duizenden")
        close(page, key)
        print("Verkoper", club["name"], person["name"], "ongeldige prijs geblokkeerd")


def restricted(page, before, kind):
    if kind == "gesloten":
        expect(page.locator(".marketClock14")).to_contain_text("Huur is nu gesloten")
        expect(choose(page, "loan")).to_have_count(0)
        expect(page.locator(".pages15")).to_contain_text("Directe clubtransfers zijn weer mogelijk")
        sellers(page, before)
        choose(page, "free")
        key = "desk22:open:free,p4yr7i7-0"
        tap(page, key)
        expect(page.locator("#sheet .pendingDeal14")).to_have_count(0)
        expect(page.locator('#sheet [data-act^="desk22:send:"]')).to_have_count(1)
        close(page, key)
        return
    reason = "Alle selectieplaatsen zijn bezet" if kind == "vol" else "Er geldt een transferverbod"
    if kind == "vol":
        expect(page.locator('[data-act="desk22:filter:team"]')).to_contain_text("99")
    for mode in ("free", "buy", "loan"):
        rows = choose(page, mode)
        if mode == "loan" and not rows.count():
            expect(page.locator(".pages15")).to_contain_text("Geen spelers gevonden")
            print(kind, "geen huurkandidaten")
            continue
        key = rows.first.get_attribute("data-act")
        tap(page, key)
        expect(page.locator("#sheet")).to_contain_text(reason)
        expect(page.locator('#sheet [data-act^="desk22:send:"],#sheet [data-act^="desk22:loan:"]')).to_have_count(0)
        close(page, key)
        print(kind, mode, reason)


def withdraw(page, folder, before):
    # Twee reeds open biedingen bij verschillende clubs. Dien zelf een derde in.
    choose(page, "free")
    key = "desk22:open:free,p4yr7i7-0"
    tap(page, key)
    expect(page.locator("#sheet")).to_contain_text("Fabian Kaiser")
    for selector in ("#ask17", '[data-bid-step="talk"]'):
        if page.locator(selector + ":visible").count():
            page.locator(selector + ":visible").first.tap()
    tap(page, "playerTalk34:offer")
    expect(page.locator("#dialogue34")).to_contain_text("Persoonlijk akkoord")
    if page.locator("#reviewTerms:visible").count():
        page.locator("#reviewTerms").tap()
    page.locator("#today14").check()
    page.once("dialog", lambda dialog: dialog.accept())
    tap(page, key.replace(":open:", ":send:"))
    expect(page.locator("#sheet")).to_be_hidden(timeout=30000)
    expect(page.locator('[data-act^="desk22:no:"]')).to_have_count(2)
    pending = read(page, folder)
    unchanged(before, pending)
    assert {o["id"] for o in pending["teams"]["c95"]["offers22"]} == {"p4yr7i7-0", "p1rgw0vq-0"}
    tap(page, key)
    expect(page.locator("#sheet")).to_contain_text("Er loopt al een bod")
    expect(page.locator('#sheet [data-act^="desk22:send:"]')).to_have_count(0)
    close(page, key)
    tap(page, "desk22:no:p4yr7i7-0")
    expect(page.locator('[data-act^="desk22:no:"]')).to_have_count(1)
    expect(page.locator('[data-act="desk22:no:p1rgw0vq-0"]')).to_be_visible()


def relinquish(page, folder, before):
    tap(page, "go15:Eigendom:Belangen")
    tap(page, "own21:show:c95")
    page.fill("#ownSale21", "1")
    tap(page, "own21:sellreview")
    sheet = page.locator("#sheet")
    expect(sheet).to_contain_text("51% → 50%")
    expect(sheet).to_contain_text("164.192")
    expect(sheet).to_contain_text("de zeggenschap direct over")
    tap(page, "close")
    cancelled = read(page, folder)
    unchanged(before, cancelled)
    assert cancelled["owner21"]["active"] == "c95"
    assert cancelled["teams"]["c95"]["offers22"] == before["teams"]["c95"]["offers22"]
    assert cancelled["private21"]["cash"] == before["private21"]["cash"]
    tap(page, "go15:Eigendom:Belangen")
    tap(page, "own21:show:c95")
    page.fill("#ownSale21", "1")
    tap(page, "own21:sellreview")
    tap(page, "own21:sell")
    expect(page.locator(".ownNote21")).to_contain_text("Verkocht voor")
    expect(page.locator(".ownNote21")).to_contain_text("164.192")
    expect(page.locator(".stake22")).to_contain_text("Gelijke stemmen")
    tap(page, "go15:Eigendom:Spelers")
    expect(page.locator(".pages15")).to_contain_text("Wie beslist?")
    expect(page.locator('[data-act^="desk22:"]')).to_have_count(0)
    tap(page, "back15")
    expect(page.locator(".bar15")).to_contain_text("PSV")
    expect(page.locator('[data-act^="desk22:"]')).to_have_count(0)


def verify(page, folder, before, kind):
    now = read(page, folder)
    unchanged(before, now)
    team = now["teams"]["c95"]
    if kind == "verkoop":
        assert not now["owner21"]["active"] and now["owner21"]["portfolio"]["c95"]["pct"] == 50
        assert not team.get("offers22") and not team.get("desk42")
        row = now["owner21"]["book"][0]
        assert row["what"] == "Verkoop 1%" and round(row["amount"] * 1000) == 164192
        assert round((now["private21"]["cash"] - before["private21"]["cash"]) * 1000) == round(row["amount"] * 1000)
        expect(page.locator(".pages15")).to_contain_text("Wie beslist?")
        expect(page.locator('[data-act^="desk22:"]')).to_have_count(0)
        expect(page.locator(".bar15")).to_contain_text("PSV")
        print("Van 51% naar 50% · privé +", round(row["amount"] * 1000), "euro")
    else:
        assert now["owner21"]["active"] == "c95"
        assert team.get("offers22", []) == before["teams"]["c95"].get("offers22", [])
        assert now["private21"]["cash"] == before["private21"]["cash"]
        expect(page.locator(".bar15")).to_contain_text("Magdeburg")
        if kind == "intrekken":
            entries = [x for x in team["bidLog22"] if x["player346"] == "p4yr7i7-0"]
            assert len(entries) == 1 and entries[0]["state"] == "Ingetrokken"
            assert entries[0]["club"] == "c95" and entries[0]["minute346"] == 540
            expect(page.locator('[data-act^="desk22:no:"]')).to_have_count(1)
            expect(page.locator('[data-act="desk22:no:p1rgw0vq-0"]')).to_be_visible()
            history = page.locator("details").filter(has=page.get_by_text("Recente onderhandelingen", exact=True))
            history.locator("summary").first.tap()
            expect(history).to_contain_text("Fabian Kaiser")
            expect(history).to_contain_text("Ingetrokken")
            history.locator('[data-act="story20:p4yr7i7-0"]').tap()
            expect(page.locator("#sheet")).to_contain_text("Fabian Kaiser")
            tap(page, "close")
            expect(history.locator('[data-act="story20:p4yr7i7-0"]')).to_be_visible()
            print("Fabian Kaiser · één intrekking om 09.00 uur · twee overige biedingen behouden")


def check(page, folder, kind, width):
    print("Begin", kind, width, flush=True)
    page.emulate_media(reduced_motion="reduce")
    import_fixture(page, folder, kind, width)
    page.set_default_timeout(30000)
    move(page, "go15:Eigendom:Spelers")
    expect(page.locator(".bar15")).to_contain_text("Magdeburg")
    before = read(page, folder)
    if kind in ("intrekken", "verkoop"):
        assert [x["id"] for x in before["offers"]] == ["pwnc13l-0"]
        assert [x["id"] for x in before["teams"]["c95"]["offers22"]] == ["p1rgw0vq-0"]
    if kind == "intrekken":
        withdraw(page, folder, before)
    elif kind == "verkoop":
        relinquish(page, folder, before)
    else:
        restricted(page, before, kind)
    verify(page, folder, before, kind)
    reopen(page)
    move(page, "go15:Eigendom:Spelers")
    verify(page, folder, before, kind)
    if kind in ("verbod", "vol", "gesloten"):
        restricted(page, before, kind)
    print("OK", kind, width, "· offline hervat, 272 kassen en selecties gecontroleerd")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--breedte", type=int, default=320)
    cases = ("verbod", "verkoop", "intrekken", "gesloten", "vol")
    parser.add_argument("gevallen", nargs="*", default=cases)
    args = parser.parse_args()
    print("SHA256", hashlib.sha256(ZIP.read_bytes()).hexdigest())
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        folder = Path(tmp)
        prepare(folder)
        browser = pw.chromium.launch(executable_path=which("chromium"))
        try:
            for case in args.gevallen:
                assert case in cases, case
                with install(browser, ZIP, touch=True) as page:
                    check(page, folder, case, args.breedte)
        finally:
            browser.close()
    print("OK")
