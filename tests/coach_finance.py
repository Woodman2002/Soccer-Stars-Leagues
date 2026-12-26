"""Offline telefoontest voor de echte financiële schermen van de uitgepakte ZIP.

De invoer is een gericht testscenario. De worker boekt het salaris, een eerder
belang en een afkoopvoorstel. Daarna lopen alle acties via de normale interface.
"""
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from browser import DIST, Handler, ZIP
from mobile import act, expect_fit, seed_next_draw

SETUP = """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_coach_finance:F,world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',123),c=w.private21.contract,old=w.teams.c1,holding=w.teams.c231;
D.payroll21(w,1,w.teams.c0);
D.tradeOwner21(w,holding,2,D.shareQuote22(w,holding,2).ask);
w.year++;
Object.assign(old.board20,{negotiation:.8,finance:.4});
F.exit(w,old,{...c,club:old.id,fullExit:true,start:1,until:3});
writeFileSync(process.env.TEST_BACKUP,JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify({cash:w.private21.cash,sale:D.shareQuote22(w,holding,2).sale,
 ask:D.shareQuote22(w,w.teams.c236,1).ask,claim:old.unpaid22[0].amount}));
"""


def saved(page):
    # A calendar step can outlast the default five seconds on a busy runner.
    expect(page.locator("body")).not_to_have_attribute("aria-busy", "true", timeout=90000)
    return page.evaluate("""async () => {
      const open = indexedDB.open('soccer-stars-leagues-v1');
      const db = await new Promise(resolve=>open.onsuccess=()=>resolve(open.result));
      const rows = db.transaction('records').objectStore('records').getAll();
      const records = await new Promise(resolve=>rows.onsuccess=()=>resolve(rows.result));
      db.close();
      const w = records.find(r=>r.private21);
      return {cash:w.private21.cash,entries:w.private21.entries,book:w.owner21?.book,portfolio:w.owner21?.portfolio,
       contract:w.private21.contract,costs:w.teams.c0.flows.coach21,
       due:w.teams.c1.salaryDue22,proposal:w.teams.c1.unpaid22?.[0]?.settlement34};
    }""")


def start(page, url):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(url)
    expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen", timeout=90000)
    page.context.set_offline(True)
    assert page.reload().from_service_worker
    return errors


def first_salary(page, url):
    errors = start(page, url)
    act(page, "setup:career")
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text="Nederland").tap()
    page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(page, "pickteam:c0")
    seed_next_draw(page, 123)
    act(page, "newcareer")
    act(page, "ct34:sign:c0")
    expect(page.locator(".bar15")).to_contain_text("PSV")
    terms = saved(page)["contract"]
    assert terms["started34"] and terms["signed34"] == [1, 0]
    for day in range(4):
        if saved(page)["entries"]:
            break
        act(page, "nextday")
    state = saved(page)
    salary = round(terms["pay"] / 52, 3)
    assert state["cash"] == salary and state["costs"] == -salary
    assert len(state["entries"]) == 1 and state["entries"][0][2] == "Salaris"
    act(page, "tab:Menu")
    act(page, "go15:Trainer:")
    act(page, "go15:Trainer:Vermogen")
    expect_fit(page, "Eerste betaling")
    assert not errors, errors
    print("OK offline eerste aanstelling, eerste loon en sluitende clubuitgave", flush=True)


def run(page, url, evidence, backup, base, width):
    errors = start(page, url)
    with page.expect_file_chooser() as picker:
        act(page, "import")
    picker.value.set_files(backup)
    page.locator('.hero31 [data-act^="load:"]').tap()
    expect(page.locator(".bar15")).to_be_visible()
    page.locator('[data-act="go15:Trainer:Vermogen"]:visible').first.tap()
    card = page.locator(".cfExit34")
    expect(card).to_be_visible()
    assert saved(page)["cash"] == base["cash"]
    counter = int(0.9 * base["claim"] * 1000)
    card.locator("input").fill(str(counter))
    act(page, "cf34-counter")
    expect(card).to_contain_text("Jouw laatste vraag")
    check = saved(page)
    assert check["proposal"]["counter"] * 1000 == counter and check["due"] == base["claim"]
    card.locator("summary").tap()
    expect_fit(page, "Afkoopsom")
    card.screenshot(path=evidence / f"regeling-{width}.png", animations="disabled")
    action = "accept" if width > 320 else "reject"
    payment = check["proposal"]["offer"] if action == "accept" else base["claim"]
    act(page, "cf34-" + action)
    expect(card).to_have_count(0)
    state = saved(page)
    assert state["due"] == 0 and state["cash"] == round(base["cash"] + payment, 3)
    act(page, "go15:Trainer:Investeringen")
    expect(page.locator(".cfHolding34")).to_have_count(1)
    expect_fit(page, "Portefeuille")
    page.screenshot(path=evidence / f"portefeuille-{width}.png", animations="disabled")
    act(page, "own21:show:c231")
    expect(page.locator("#ownSale21")).to_have_value("2")
    act(page, "own21:sellreview")
    expect_fit(page, "Verkoopbevestiging")
    act(page, "own21:sell")
    expect(page.locator(".ownNote21")).to_contain_text("Verkocht voor")
    assert saved(page)["cash"] == round(state["cash"] + base["sale"], 3)
    page.select_option("#ownClub21", "c236")
    expect(page.locator("#ownQty21")).to_have_value("1")
    act(page, "own21:bidreview")
    expect_fit(page, "Koopbevestiging")
    act(page, "own21:bid")
    expect(page.locator(".ownNote21")).to_contain_text("Je bezit nu 1%")
    expect_fit(page, "Aandelenmarkt")
    after = saved(page)
    assert after["cash"] == round(state["cash"] + base["sale"] - base["ask"], 3)
    assert len(after["book"]) == 3 and list(after["portfolio"]) == ["c236"]
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').tap()
    expect(page.locator(".bar15")).to_be_visible()
    act(page, "go15:Trainer:Vermogen")
    expect(card).to_have_count(0)
    assert saved(page) == after
    assert not errors, errors
    print(f"OK offline {width} px, schikking {action}, verkoop, koop, hervatten", flush=True)


if __name__ == "__main__":
    evidence = DIST / "trainer-financien"
    evidence.mkdir(exist_ok=True)
    print("SHA-256", sha256(ZIP.read_bytes()).hexdigest(), flush=True)
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        backup = Path(temp) / "finance.json"
        site = Path(temp) / "site"
        with ZipFile(ZIP) as archive:
            archive.extractall(site)
        base = json.loads(subprocess.check_output(
            ["node", "--input-type=module", "-e", SETUP],
            env={**os.environ, "SSL_SITE": str(site), "TEST_BACKUP": str(backup)}))
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=site))
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        try:
            url = f"http://127.0.0.1:{server.server_port}/"
            page = browser.new_page(viewport={"width": 384, "height": 832},
                                    is_mobile=True, has_touch=True, locale="nl-NL")
            first_salary(page, url)
            page.close()
            for width, height in ((384, 832), (320, 640)):
                page = browser.new_page(viewport={"width": width, "height": height},
                                        is_mobile=True, has_touch=True, locale="nl-NL")
                try:
                    run(page, url, evidence, backup, base, width)
                except Exception:
                    page.screenshot(path=evidence / "fout.png")
                    print(page.locator("body").inner_text()[:1000])
                    raise
                page.close()
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
