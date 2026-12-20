"""Eerste aanraking na de beslissende strafschop op de uitgepakte Pages-ZIP.

python3 tests/series.py
python3 tests/series.py --mode ko
python3 tests/series.py --mode golden
"""
import argparse
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from browser import Handler, ZIP
from mobile import Touch, act, match_record, report


def begin(page, mode):
    # Reproduce PSV vs Arsenal and the player attributes, not the outcome.
    page.evaluate("""() => {
        const draws=[0,0,123];
        crypto.getRandomValues = values => {
            values[0] = draws.shift();
            if(!draws.length)delete crypto.getRandomValues;
            return values;
        };
    }""")
    act(page, "setup:local")
    page.select_option("#length", "6")
    page.select_option("#dueltype", mode)
    act(page, "newfree")
    if mode != "pen":
        # Run both normal halves and extra time on the live clock. Neither team shoots.
        for title in ["Tweede helft", "Verlenging" if mode == "ko" else "Golden Goal", "2e verlenging"]:
            next_half = page.locator('[data-act="second"]')
            expect(next_half).to_have_text(title, timeout=50000)
            act(page, "second")
            expect(next_half).to_have_count(0)
        expect(page.locator("#penledger")).to_contain_text("0–0 na verlenging", timeout=20000)
    expect(page.locator('[data-act="pen:order"]')).to_be_visible()
    saved = match_record(page)
    assert len(saved["periods"]) == (0 if mode == "pen" else 4)
    assert bool(saved.get("goldenGoal")) == (mode == "golden")
    for team in ["Arsenal", "PSV"]:
        expect(page.locator(".penClub21 h2")).to_have_text(team)
        act(page, "pen:order")


def penalty(page, touch, offset):
    expect(page.locator("#dive21")).to_be_visible()
    if offset:
        page.locator("#dive21").press("End")
        expect(page.locator("#choice21")).to_have_text("100% rechts")
    act(page, "pen:commit")
    act(page, "pen:ready")
    expect(page.locator("#app")).to_have_attribute("data-pen21", "aim")
    box = page.locator("#board").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] * .48
    distance = box["height"] * .38
    touch.send("Start", (x, y))
    touch.send("Move", (x + offset * distance, y + distance))
    expect(page.locator("#penpower")).to_contain_text("100%")
    touch.send("End")


def series(page):
    touch = Touch(page)
    page.evaluate("""() => {
        window.finishEvents = [];
        for (const kind of ['touchend','click']) {
            document.addEventListener(kind, e => {
                if(e.target.dataset?.act === 'finish')finishEvents.push(kind);
            }, true);
        }
    }""")
    for i, offset in enumerate([-.18, 0, -.21, 0, -.16, 0]):
        penalty(page, touch, offset)
        expect(page.locator("#app")).to_have_attribute("data-pen21", "done" if i == 5 else "result")
        if i == 0:
            act(page, "pause")
            act(page, "exitlive")
            act(page, "resumefree")
            expect(page.locator("#app")).to_have_attribute("data-pen21", "result")
            assert len(match_record(page)["series"]["attempts"]) == 1
        if i < 5:
            act(page, "pen:next")
    expect(page.locator("#penscore")).to_have_text("0 – 3")
    # Exactly one stationary tap. A retry or a mouse click would hide the bug.
    act(page, "finish")
    expect(page.locator("#sheet")).to_be_visible()
    expect(page.locator("#sheet")).to_contain_text("Arsenal wint 0–3 na strafschoppen.")
    events = page.evaluate("finishEvents")
    assert events == ["touchend", "click"], events
    report("Uitslag na één tik", attempts=6, events=events)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, default=ZIP)
    parser.add_argument("--mode", choices=["pen", "ko", "golden"], default="pen")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as site, sync_playwright() as pw:
        with ZipFile(args.archive) as z:
            assert not z.testzip()
            z.extractall(site)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=site))
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        try:
            report("Chromium", version=browser.version, mode=args.mode, sha256=sha256(args.archive.read_bytes()).hexdigest())
            page = browser.new_page(locale="nl-NL", is_mobile=True, has_touch=True, device_scale_factor=2,
                                    viewport=dict(width=320, height=568))
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen", timeout=60000)
            page.context.set_offline(True)
            assert page.reload().from_service_worker
            begin(page, args.mode)
            series(page)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == "__main__":
    main()
