"""Offline mobiel profiel, loopbaan en ranglijst uit de gebouwde Pages-ZIP."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from browser import Handler, DIST, ZIP
from mobile import act, seed_next_draw, expect_fit


def run(page, url, evidence):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(url)
    expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen", timeout=90000)
    page.context.set_offline(True)
    assert page.reload().from_service_worker
    act(page, "setup:career")
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text="Nederland").tap()
    page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(page, "pickteam:c0")
    seed_next_draw(page, 123)
    act(page, "newcareer")
    act(page, "ct34:sign:c0")
    expect(page.locator(".bar15")).to_contain_text("PSV")
    act(page, "tab:Menu")
    act(page, "go15:Trainer:")
    act(page, "profile34:edit")
    page.fill("#nameCoach34", "João da Conceição")
    page.select_option("#natCoach34", "POR")
    act(page, "profile34:save")
    expect(page.locator(".hero32")).to_contain_text("João da Conceição")
    expect(page.locator(".origin34")).to_contain_text("Portugal")
    page.locator("header.mast [data-act=home]").tap()
    expect(page.locator(".landing31")).to_be_visible()
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').tap()
    act(page, "tab:Menu")
    act(page, "go15:Trainer:")
    expect(page.locator(".hero32")).to_contain_text("João da Conceição")
    for width, height in [(384, 854), (320, 640)]:
        page.set_viewport_size({"width": width, "height": height})
        for tab in ["Profiel", "Kwaliteit", "Cijfers", "Loopbaan"]:
            page.locator(f'[data-bio32="{tab}"]').tap()
            root = page.locator(f'.staff32[data-tab32="{tab}"]')
            expect(root).to_be_visible()
            if tab == "Kwaliteit":
                expect(root).to_contain_text("Voorlopig")
            if tab == "Cijfers":
                expect(root).to_contain_text("Oefenduels")
                root.locator('[data-q32="spell"]').select_option(index=1)
            assert root.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
            expect_fit(page, tab)
            root.scroll_into_view_if_needed()
            page.screenshot(path=evidence / f"{tab}-{width}.png", animations="disabled")
    act(page, "tab:Menu")
    act(page, "go15:Wereld:")
    act(page, "go15:Wereld:Trainers")
    root = page.locator(".ranks34")
    expect(root.locator(".rankRow34")).to_have_count(20)
    root.locator('[data-q32="origin"]').select_option("Nederland")
    root.locator('[data-q32="place"]').select_option("Nederland")
    assert root.locator(".rankRow34").count()
    expect_fit(page, "Ranglijst")
    root.scroll_into_view_if_needed()
    page.screenshot(path=evidence / "ranglijst.png", animations="disabled")
    row = root.locator(".rankRow34").first
    selected = row.locator("b").first.inner_text()
    row.tap()
    expect(page.locator("#sheet .hero32")).to_contain_text(selected)
    assert page.locator("#sheet").evaluate("e => e.scrollWidth<=e.clientWidth+1")
    assert not errors, errors
    print("OK offline persoonlijk profiel, hervatten, filters en doorklikken op 384 en 320 px")


if __name__ == "__main__":
    evidence = DIST / "trainer-profiel"
    evidence.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        with ZipFile(ZIP) as archive:
            archive.extractall(temp)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=temp))
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
        page = browser.new_page(viewport={"width": 384, "height": 854}, is_mobile=True, has_touch=True, locale="nl-NL")
        try:
            run(page, f"http://127.0.0.1:{server.server_port}/", evidence)
        except Exception:
            page.screenshot(path=evidence / "fout.png")
            raise
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
