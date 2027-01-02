"""Onderhandel, bewaar, hervat en onderteken een spelerscontract op een offline telefoonformaat."""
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
from coach_upgrade import export


def run(page, url, evidence):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: print("console", m.text) if m.type == "error" else None)
    page.set_default_timeout(10000)
    page.goto(url)
    expect(page.locator("#offline")).to_contain_text("Gereed voor offline spelen", timeout=90000)
    page.context.set_offline(True)
    assert page.reload().from_service_worker
    act(page, "setup:career")
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text="Nederland").tap()
    page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(page, "pickteam:c0")
    seed_next_draw(page, 23901)
    act(page, "newcareer")
    expect(page.locator("body")).not_to_have_attribute("aria-busy","true")
    act(page, "ct34:sign:c0")
    # Read the agreed previous wage from this career. A current wage
    # demand and a proposal from an older release are different amounts.
    with tempfile.TemporaryDirectory(dir=DIST) as temp:
        w=export(page,Path(temp)/"begin.json.gz",download_timeout=60000)
    [robert]=[p for p in w["free"] if p["id"]=="p1xuf0hv-0"]
    previous=robert["prior20"]
    assert robert["name"]=="Wilfried Robert" and previous["year"]==0
    assert w["teams"][previous["club"]]["name"]=="Paris FC"
    salary=round(previous["wage"]*1000)
    assert salary>0 and salary/1000==previous["wage"]
    print("Vorig contract Wilfried Robert",salary,flush=True)

    def navigate(section, tab):
        act(page, "tab:Menu")
        act(page, "go15:"+section+":")
        page.locator(f'.rail15 [data-act="go15:{section}:{tab}"]').tap()

    def fits(name):
        page.evaluate("document.fonts.ready")
        for selector in ("html","#sheet",".sheetbody","#dialogue34",".thread31",".choice34",".pTalk34 button"):
            for box in page.locator(selector+":visible").all():
                assert box.evaluate("e => e.scrollWidth <= e.clientWidth+1"), (name,selector,box.inner_text())
        page.screenshot(path=evidence / (name + ".png"), animations="disabled")

    navigate("Selectie","Contracten")
    act(page,"renew:0")
    talk=page.locator("#dialogue34")
    sign=page.locator('[data-act^="signrenew:"]')
    pay=page.locator("#weekly17")
    expect(talk).to_contain_text("Concept")
    expect(sign).to_be_hidden()
    page.locator(".terms28 summary").tap()
    page.locator('[data-clause20="goal28"]').check()
    page.locator('[data-bonus34="goal28"]').fill("12000")
    page.locator("#sign28").fill("7000")
    pay.fill("10500")
    page.select_option("#argument34","bonus")
    act(page,"playerTalk34:offer")
    expect(talk).to_contain_text("Tegenvoorstel")
    expect(sign).to_be_hidden()
    fits("tegenvoorstel")
    act(page,"playerTalk34:time")
    expect(talk).to_contain_text("tot en met")
    act(page,"close")
    page.locator("header.mast [data-act=home]").tap()
    expect(page.locator(".landing31")).to_be_visible()
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').tap()
    navigate("Selectie","Kleedkamer")
    page.locator('.openTalks34 [data-act="renew:0"]').tap()
    expect(pay).to_have_value("10.500")
    expect(page.locator('[data-bonus34="goal28"]')).to_have_value("12.000")
    expect(page.locator('#sign28')).to_have_value("7.000")
    act(page,"playerTalk34:copy")
    act(page,"playerTalk34:offer")
    expect(talk).to_contain_text("Persoonlijk akkoord")
    expect(sign).to_be_enabled()
    for width,height in [(320,568),(412,915),(915,412)]:
        page.set_viewport_size(dict(width=width,height=height))
        talk.scroll_into_view_if_needed()
        fits(f"akkoord-{width}")
    page.set_viewport_size(dict(width=412,height=915))
    amount=pay.input_value().replace('.','')
    pay.fill(str(int(amount)+1))
    expect(sign).to_be_hidden()
    pay.fill(amount)
    expect(sign).to_be_enabled()
    sign.tap()
    expect(talk).to_be_hidden()
    expect(page.locator(".openTalks34")).to_have_count(0)

    page.locator('.sqLink[data-act^="talk20:"]').first.tap()
    page.locator('[data-act$=":time"]:visible').first.tap()
    page.locator('[data-act*=":minutes34:"]').tap()
    expect(page.locator(".choice34")).to_be_visible()
    page.locator('[data-act*=":counter34:"]').tap()
    expect(page.locator(".choice34")).to_contain_text("Ik beloof het")
    fits("speelplan")
    page.locator('[data-act*=":confirm34:"]').tap()
    expect(page.locator("#sheet .pact21")).to_contain_text("Meer minuten")
    act(page,"close")
    navigate("Transfers","Markt")
    act(page,"dealview:free")
    page.locator('.offer16[data-act^="bid:free:"]').first.tap()
    page.locator("#skip17").tap()
    page.locator("#talkJump").tap()
    expect(talk).to_contain_text("Concept")
    act(page,"playerTalk34:offer")
    # The first scout recommendation can prefer another project. Check
    # that reaction, then follow a willing free player's full dialogue.
    expect(talk).to_contain_text("Tegenvoorstel")
    expect(page.locator('[data-act^="makebid:"]')).to_be_hidden()
    fits("twijfel")
    act(page,"close")
    # The current start has Robert on the free list, not Legrand.
    # Keep both the explicit search and the identity check on the result.
    page.locator("#markettext").fill("Wilfried Robert")
    page.locator("#markettext").press("Enter")
    act(page, "bid:free:p1xuf0hv-0")
    expect(page.locator("#sheet")).to_contain_text("Vrij bij de start · geschatte voorgeschiedenis")
    expect(page.locator("#sheet .freeCard49 summary")).to_have_text("Vertrek bij Paris FC")
    page.locator("#sheet .freeCard49 summary").click()
    expect(page.locator("#sheet .freeCard49 p")).to_be_visible()
    expect(page.locator("#sheet")).to_contain_text("destijds € "+f"{salary:,}".replace(",",".")+" per week")
    expect(page.locator("#sheet")).to_contain_text("De club kon de verlenging niet betalen.")
    page.locator("#skip17").tap()
    page.locator("#talkJump").tap()
    expect(talk).to_contain_text("Concept")
    act(page,"playerTalk34:offer")
    expect(talk).to_contain_text("Persoonlijk akkoord")
    expect(page.locator('[data-act^="makebid:"]')).to_be_enabled()
    fits("transfervrij")
    act(page,"playerTalk34:pause")
    expect(talk).to_contain_text("Onderbroken")
    expect(page.locator('[data-act^="makebid:"]')).to_be_hidden()
    act(page,"playerTalk34:resume")
    act(page,"playerTalk34:offer")
    expect(talk).to_contain_text("Persoonlijk akkoord")
    confirm=page.locator('[data-act^="makebid:"]')
    expect(confirm).to_be_enabled()
    page.locator('#reviewTerms').tap()
    expect(confirm).to_be_visible()
    expect(page.locator('#personalBid49')).to_contain_text('Afgesproken met de speler')
    page.locator('#focusPay').tap()
    wage=page.locator('#weekly17')
    base=int(wage.input_value().replace('.',''))
    wage.fill(str(base+1))
    page.locator('[data-bid-step=review]').tap()
    expect(confirm).to_be_hidden()
    expect(page.locator('.beforeBid49')).to_be_visible()
    expect(page.locator('#personalBid49')).to_contain_text('Gewijzigd voorstel')
    page.locator('#focusPay').tap()
    wage.fill(str(base))
    page.locator('[data-bid-step=review]').tap()
    expect(confirm).to_be_enabled()
    confirm.scroll_into_view_if_needed()
    confirm.tap()
    try:
        expect(talk).to_be_hidden(timeout=15000)
    except AssertionError:
        print("Laatste melding",page.locator("#toast").text_content(), "fouten",errors)
        raise
    assert not errors,errors
    print("OK offline verlengen en contracteren, bedenktijd, herladen, gesprekken, tegenbod, concept en bevestiging")


if __name__=="__main__":
    parser=ArgumentParser(description=__doc__)
    parser.add_argument("--archive",type=Path,default=ZIP)
    parser.add_argument("--evidence",type=Path,default=DIST/"spelersgesprekken")
    args=parser.parse_args()
    args.evidence.mkdir(exist_ok=True,parents=True)
    print("SHA-256",sha256(args.archive.read_bytes()).hexdigest(),flush=True)
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        with ZipFile(args.archive) as archive:
            archive.extractall(temp)
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=temp))
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        page=browser.new_page(viewport={"width":412,"height":915},is_mobile=True,has_touch=True,locale="nl-NL")
        try:
            run(page,f"http://127.0.0.1:{server.server_port}/",args.evidence)
        except Exception:
            page.screenshot(path=args.evidence/"fout.png")
            raise
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
