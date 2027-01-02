"""Herstel twee conflicterende stadionplannen in afzonderlijke offline carrières."""
import argparse
import gzip
import json
from hashlib import sha256
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, export, install
from facilities import check_amount, load, tap
from financieelpad346 import money
from stadium_limit import fixture


def open_career(page, key):
    # De twee clubs heten allebei PSV. Gebruik de identiteit van de opgeslagen carrière.
    button = page.locator('[data-act="load:' + key + '"]')
    expect(button).to_have_count(1, timeout=30000)
    if not button.is_visible():
        page.locator("#saves summary").first.tap()
    button.tap()
    expect(page.locator(".bar15")).to_contain_text("PSV", timeout=30000)


def reload(page, key):
    assert page.reload().from_service_worker
    expect(page.locator("#saves .save31")).to_have_count(2)
    open_career(page, key)


def ground(page):
    tap(page, "tab:Menu")
    tap(page, "go15:Bestuur:")
    tap(page, "go15:Bestuur:Accommodatie")
    expect(page.locator(".unit37")).to_have_count(6)
    tap(page, "site37:view:stand")


def quote(page, kind, cash):
    ground(page)
    tap(page, "site37:quote:stand:" + kind)
    project = page.locator("#sheet .project37")
    amount = money(project.locator(".price37>b").inner_text())
    assert amount > 0
    check_amount(project, "Kas na reservering", cash - float(amount))
    project.locator("summary").filter(has_text="Bouwdepot").tap()
    check_amount(project, "Bij aanvang betaald", float(amount) / 4)
    start = project.locator('[data-act="site37:build:stand:' + kind + '"]')
    expect(start).to_be_enabled()
    assert money(start.inner_text().removeprefix("Bevestig voor ")) == amount
    return start, float(amount)


def rescue(page, path):
    alert = page.locator("#sheet[open] [role=alert]")
    expect(alert).to_contain_text("Een ander venster", timeout=20000)
    button = alert.locator("#rescueSave")
    expect(button).to_be_enabled()
    with page.expect_download(timeout=60000) as download:
        button.tap()
    download.value.save_as(path)
    expect(alert.locator("#rescueResult")).to_contain_text("Controleer het bestand")
    raw = path.read_bytes()
    blob = json.loads(gzip.decompress(raw) if raw.startswith(b"\x1f\x8b") else raw)
    assert blob["format"] == "ssl-backup-1"
    return blob["w"]


def verify(before, after, kind, cost, cancelled=False):
    old, team = before["teams"]["c0"], after["teams"]["c0"]
    assert before["year"] == after["year"] and before["day"] == after["day"]
    assert before.get("minute346", 540) == after.get("minute346", 540)
    assert before["private21"]["cash"] == after["private21"]["cash"]
    assert len(before["teams"]) == len(after["teams"]) == 272
    assert all(t["cash"] == after["teams"][k]["cash"] for k, t in before["teams"].items() if k != "c0")
    assert team["site37"]["seats"] == old["site37"]["seats"] == 149500
    assert team["facilities"]["stand"] == old["facilities"]["stand"]
    assert not team.get("parallel37")
    prior = old.get("projects9", [])
    assert len(team["projects9"]) == len(prior) + 1 and team["projects9"][:-1] == prior
    year, day, place, _, booked, _, action = team["projects9"][-1]
    assert (year, day, place, booked, action) == (before["year"], before["day"], "stand", cost, kind)
    net = round(cost * .325, 3) if cancelled else cost
    assert team["cash"] == round(old["cash"] - net, 3)
    assert team["flows"]["projects"] == round(old["flows"].get("projects", 0) + net, 3)
    if cancelled:
        assert not team.get("construction") and "c0" not in after.get("buildQueue", [])
        records = [row for row in team["site37"]["history"] if row[1:3] == ["stand", "cancel"]]
        assert len(records) == 1 and records[0][4] == net
    else:
        job = team["construction"]
        assert job["kind"] == "stand" and job["type"] == kind and job["cost"] == cost
        assert job["add"] == (500 if kind == "section" else 0)
        assert after["buildQueue"].count("c0") == 1


def check(browser, folder, width):
    print("Begin", width, flush=True)
    size = {"width": width, "height": 568 if width == 320 else 1024}
    backup = folder / "herstel.json.gz"
    errors = []
    with install(browser, ZIP, touch=True) as a:
        a.set_viewport_size(size)
        load(a, folder / "begin.json")
        a.set_default_timeout(30000)
        before = export(a, folder / "voor.gz", download_timeout=60000)
        original = before["id"]
        cash = before["teams"]["c0"]["cash"]
        expand, cost_a = quote(a, "section", cash)
        assert cost_a == 322
        b = a.context.new_page()
        b.on("pageerror", lambda error: errors.append(str(error)))
        b.set_viewport_size(size)
        assert b.goto(a.url).from_service_worker
        open_career(b, original)
        improve, cost_b = quote(b, "upgrade", cash)
        assert cost_a != cost_b
        improve.tap()
        expect(b.locator("#sheet")).to_be_hidden(timeout=30000)
        expect(b.locator(".grid37 progress")).to_have_count(1)
        tap(b, "tab:Overzicht")
        saved = export(b, folder / "comfort.gz", download_timeout=60000)
        assert saved["id"] == original
        verify(before, saved, "upgrade", cost_b)
        print("B · comfortverbetering in depot", round(cost_b * 1000), "euro")
        a.bring_to_front()
        expand.tap()
        restored = rescue(a, backup)
        verify(before, restored, "section", cost_a)
        print("A · verouderde offerte geweigerd bij opslag, back-up met eigen depot van 322000 euro")
        # Herstel in dezelfde browser. De eerdere stand moet naast de kopie blijven bestaan.
        assert a.reload().from_service_worker
        expect(a.locator("#saves .save31")).to_have_count(1)
        with a.expect_file_chooser() as picker:
            tap(a, "import")
        picker.value.set_files(backup)
        expect(a.locator("#saves .save31")).to_have_count(2, timeout=30000)
        keys = a.locator('[data-act^="load:"]').evaluate_all("aa=>aa.map(el=>el.dataset.act.slice(5))")
        assert len(set(keys)) == 2 and original in keys
        copy = next(k for k in keys if k != original)
        open_career(a, copy)
        imported = export(a, folder / "kopie.gz", download_timeout=60000)
        assert imported["id"] == copy
        verify(before, imported, "section", cost_a)
        ground(a)
        tap(a, "site37:stop:stand")
        sheet = a.locator("#sheet")
        # Direct stoppen kost 25% uitgevoerd werk en 7,5% annuleringskosten.
        check_amount(sheet, "Terug uit depot", 217.35)
        check_amount(sheet, "Definitieve kosten", 104.65)
        tap(a, "site37:view:stand")
        expect(sheet.locator('[data-act="site37:stop:stand"]')).to_be_visible()
        tap(a, "site37:stop:stand")
        tap(a, "site37:cancel:stand")
        expect(a.locator(".grid37 progress")).to_have_count(0)
        tap(a, "tab:Overzicht")
        cancelled = export(a, folder / "gestopt.gz", download_timeout=60000)
        verify(before, cancelled, "section", cost_a, cancelled=True)
        reload(a, copy)
        reopened = export(a, folder / "herladen.gz", download_timeout=60000)
        assert reopened["id"] == copy
        verify(before, reopened, "section", cost_a, cancelled=True)
        print("Kopie · 217350 euro vrijgevallen, eenmalig 104650 euro kosten na herladen")
        b.bring_to_front()
        reload(b, original)
        intact = export(b, folder / "origineel.gz", download_timeout=60000)
        assert intact["id"] == original
        verify(before, intact, "upgrade", cost_b)
        assert intact["teams"]["c0"]["construction"] == saved["teams"]["c0"]["construction"]
        ground(b)
        expect(b.locator('[data-act="site37:stop:stand"]')).to_be_visible()
        tap(b, "close")
        expect(b.locator(".grid37 progress")).to_have_count(1)
        assert not errors, errors
        print("OK", width, "· origineel ongewijzigd, 271 andere clubkassen en privé gelijk")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--breedtes", nargs="+", type=int, default=[320, 768])
    args = parser.parse_args()
    print("SHA256", sha256(ZIP.read_bytes()).hexdigest())
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        directory = Path(tmp)
        fixture(directory / "begin.json", 149500, True)
        browser = pw.chromium.launch(executable_path=which("chromium"))
        try:
            for width in args.breedtes:
                check(browser, directory, width)
        finally:
            browser.close()
    print("OK")
