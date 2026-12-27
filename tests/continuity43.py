"""Offline selectie, betaaldagen en clubbevoegdheid vanuit de uitgepakte ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from sys import argv
from playwright.sync_api import expect, sync_playwright
from owner_office import fixtures, import_fixture, fits
from facilities import install, tap, ZIP, DIST


def test(browser, archive=ZIP):
    with TemporaryDirectory(dir=DIST) as temp:
        folder=Path(temp)
        fixtures(Path(argv[1]) if len(argv)>1 else archive,folder)
        for kind in ['form','office']:
            with install(browser,archive,touch=True) as page:
                page.on('pageerror',lambda e: print(e))
                import_fixture(page,folder,kind,320)
                if kind=='office':
                    tap(page,'office42:Selectie:Contracten')
                    club='Magdeburg'
                else:
                    tap(page,'tab:Menu')
                    tap(page,'go15:Selectie:')
                    page.locator('.rail15 [data-act="go15:Selectie:Planning"]').tap()
                    club='PSV'
                box=page.locator('.entry43').first
                box.locator('summary').first.tap()
                expect(box).to_contain_text('Verwachte sterkte')
                expect(box.locator('.players43>div').first).to_be_visible()
                box.locator('.entryCash43 summary').tap()
                expect(box).to_contain_text('Verwacht saldo aan het eind van het seizoen')
                for width,height in [(320,568),(384,832),(832,384)]:
                    page.set_viewport_size(dict(width=width,height=height))
                    fits(page,club)
                    bad=box.locator('div,summary,b,button').evaluate_all(
                        'els=>els.filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.slice(0,60))')
                    assert not bad,bad
                    if width==320:
                        box.screenshot(path=DIST/('inschrijving-'+kind+'.png'),animations='disabled')
                box.locator('button').filter(has_text='Jaarplan').tap()
                expect(page.locator('body')).to_contain_text(club)
                page.locator('summary').filter(has_text='Meerjarenbegroting').first.tap()
                payment=page.locator('summary').filter(has_text='Betaaldagen').first
                payment.tap()
                expect(page.locator('body')).to_contain_text('Laagste ruimte')
                for width,height in [(320,568),(832,384)]:
                    page.set_viewport_size(dict(width=width,height=height))
                    fits(page,'Betaaldagen')
                assert page.reload().from_service_worker
                print(club,'offline planning, inschrijving, jaarplan en betaaldagen gecontroleerd')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            test(browser)
        finally:
            browser.close()
