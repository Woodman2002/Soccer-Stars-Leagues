"""Controleer het analysecentrum offline op een smal scherm, met de echte spel-ZIP."""
from argparse import ArgumentParser
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from browser import DIST, Handler, ZIP
from mobile import act, seed_next_draw


def check_fit(page, evidence, name):
    page.evaluate("document.fonts.ready")
    for selector in ("html", "#sheet", ".op37"):
        assert page.locator(selector).evaluate("e => e.scrollWidth <= e.clientWidth+1"), (name, selector)
    page.screenshot(path=evidence / (name + ".png"), animations="disabled")


def report(page, evidence, name, games=0, cup=False):
    act(page, "cupAnalysis" if cup else "opposition")
    centre = page.locator("#sheet .op37")
    expect(page.locator("#sheet header h2")).to_have_text("Analysecentrum")
    expect(centre).to_be_visible()
    # Alleen tijdens de wedstrijd mag het actuele veld in beeld komen.
    expect(page.locator("#sheet .reportShape17")).to_have_count(0)
    check_fit(page, evidence, name)
    if not games:
        expect(centre).to_contain_text("Nog geen")
        expect(centre.locator(".field37, .sources37")).to_have_count(0)
        act(page, "close")
        return
    tabs = centre.locator("[data-team37]")
    expect(tabs).to_have_count(2)
    texts = []
    for side in range(2):
        tabs.nth(side).tap()
        expect(tabs.nth(side)).to_have_attribute("aria-pressed", "true")
        expect(centre.locator("section h3")).to_have_text(tabs.nth(side).locator("b").inner_text())
        field = centre.locator(".field37")
        expect(field.locator("circle")).to_have_count(5)
        expect(field.locator("svg")).to_be_visible()
        if games > 1:
            latest = field.inner_text()
            field.get_by_role("button", name="Oudere opstelling").tap()
            assert latest != field.inner_text()
            field.get_by_role("button", name="Nieuwere opstelling").tap()
            assert latest == field.inner_text()
        sources = centre.locator(".sources37")
        sources.locator("summary").tap()
        expect(sources.locator(":scope > div")).to_have_count(games)
        expect(sources.locator("small").first).not_to_be_visible()
        sources.get_by_role('checkbox', name='Cijfers per duel').check()
        expect(sources.locator("small").first).to_be_visible()
        expect(sources.locator("small").first).to_contain_text("via de band")
        texts.append(sources.inner_text())
        sources.scroll_into_view_if_needed()
        check_fit(page, evidence, f"{name}-bronnen-{side}")
    assert texts[0] != texts[1], texts
    picker = centre.locator("select")
    choice = picker.locator("option").nth(1).text_content()
    picker.select_option(index=1)
    expect(centre.locator("section h3")).to_have_text(choice)
    picker.select_option(index=0)
    expect(centre.locator(".field37 circle")).to_have_count(5)
    act(page, "close")
    return texts


def run(page, url, evidence):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(20000)
    page.goto(url)
    expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen", timeout=90000)
    page.context.set_offline(True)
    assert page.reload().from_service_worker

    seed_next_draw(page, 0)
    act(page, "setup:custom")
    seed_next_draw(page, 123)
    act(page, "newcustom")
    act(page, "rulesworld")
    page.select_option("#careerlength", "6")
    act(page, "setworld")
    report(page, evidence, "vooraf")
    act(page, "advance")
    expect(page.locator('[data-act="cplay"]').first).to_be_visible(timeout=60000)
    report(page, evidence, "speeldag")
    act(page, "csim")
    expect(page.locator("#sheet")).to_contain_text("Wedstrijduitslag", timeout=60000)
    names = page.locator("#sheet .fixture-pair b").all_text_contents()
    score = page.locator("#sheet .fixture-pair strong").text_content().replace(" ", "")
    assert len(names) == 2 and "–" in score, (names, score)
    act(page, "close")
    # Het eigen duel is al klaar, de andere uitslag van vandaag nog niet.
    # Beide teams zien pas vanaf de volgende dag de nieuwe meetgegevens.
    report(page, evidence, "lopend")
    act(page, "advance")
    expect(page.locator('[data-act="cplay"]').first).to_be_visible(timeout=60000)
    texts = report(page, evidence, "competitie", games=1)
    # Eén team speelde ons gesimuleerde duel, het andere een AI-duel.
    assert any(any(n in t for n in names) and score in t.replace(" ", "") for t in texts), texts
    page.locator("header.mast [data-act=home]").tap()
    expect(page.locator(".landing31")).to_be_visible()
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').tap()
    assert report(page, evidence, "hervat", games=1) == texts
    act(page, "csim")
    expect(page.locator("#sheet")).to_contain_text("Wedstrijduitslag", timeout=60000)
    act(page, "close")
    act(page, "advance")
    expect(page.locator('[data-act="cplay"]').first).to_be_visible(timeout=60000)
    report(page, evidence, "opstellingen", games=2)
    page.locator("header.mast [data-act=home]").tap()

    act(page, "setup:cup16")
    act(page, "pickcup:2")
    page.select_option("#time16", "6")
    seed_next_draw(page, 123)
    act(page, "draw16:2")
    report(page, evidence, "toernooi-start", cup=True)
    act(page, "sim16")
    expect(page.locator(".cup16")).to_contain_text("Groepsfase · ronde 2", timeout=90000)
    report(page, evidence, "toernooi", games=1, cup=True)
    act(page, "home")
    act(page, "setup:career")
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text="Nederland").tap()
    page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(page, "pickteam:c0")
    seed_next_draw(page, 123)
    act(page, "newcareer")
    act(page, "ct34:sign:c0")
    act(page, "tab:Menu")
    act(page, "go15:Scout:")
    act(page, "go15:Scout:Tegenstander")
    page.select_option("#opp29", "c23")
    act(page, "compare37")
    expect(page.locator(".op37 section h3")).to_contain_text("Roda")
    expect(page.locator(".op37")).to_contain_text("PSV")
    check_fit(page, evidence, "scouting")
    act(page, "close")
    act(page, "tab:Menu")
    act(page, "go15:Tactiek:")
    act(page, "go15:Tactiek:Voorbereiding")
    report(page, evidence, "voorbereiding")
    # Both starts use c0 and seed 123. Creating the second game used to
    # collide with the career ID of the custom competition.
    act(page, "home")
    assert page.reload().from_service_worker
    expect(page.locator("#saves summary")).to_contain_text("2 carrières")
    act(page, "load:ssl-123-c0-1")
    expect(page.locator(".bar15")).to_contain_text("PSV")
    act(page, "home")
    page.locator("#saves summary").tap()
    act(page,"load:ssl-123-c0")
    expect(page.locator('[data-act="cplay"]').first).to_be_visible(timeout=60000)
    report(page, evidence, "beide-standen", games=2)
    assert not errors, errors
    print("OK offline analysecentrum op 320 px, beide teams, bronnen, hervatten en landentoernooi")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--evidence", type=Path, default=DIST / "analysecentrum")
    args = parser.parse_args()
    args.evidence.mkdir(exist_ok=True, parents=True)
    print("SHA-256", sha256(ZIP.read_bytes()).hexdigest(), flush=True)
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        with ZipFile(ZIP) as archive:
            archive.extractall(temp)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=temp))
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 320, "height": 640}, is_mobile=True, has_touch=True, locale="nl-NL")
        try:
            run(page, f"http://127.0.0.1:{server.server_port}/", args.evidence)
        except Exception:
            page.screenshot(path=args.evidence / "fout.png")
            raise
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
