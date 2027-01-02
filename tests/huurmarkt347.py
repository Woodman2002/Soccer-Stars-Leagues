"""Terugweg vanaf de huurmarkt, inclusief pagina twee en dossier van een huurbare speler."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from facilities import install, tap, ZIP
from owner_office import fixtures, import_fixture


def check(p,folder,width):
    import_fixture(p,folder,'office',width)
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(12000)
    p.set_viewport_size(dict(width=width,height=568 if width==320 else 844))
    root = p.locator('.pages15')
    tap(p,'tab:Overzicht')
    tap(p,'tab:Transfers')
    expect(root).to_have_attribute('data-page','Markt')
    search=p.locator('#markettext')
    market=p.locator('#marketfilter')
    tap(p,'dealview:free')
    search.fill('a')
    search.press('Enter')
    expect(market).to_have_value('free')
    expect(search).to_have_value('a')
    tap(p,'go15:Transfers:Huur')
    expect(root).to_have_attribute('data-page','Huur')
    tap(p,'rent15')
    expect(root).to_have_attribute('data-page','Markt')
    expect(market).to_have_value('loan')
    expect(search).to_have_value('')
    expect(root).to_contain_text('Pagina 1 van')
    rows=root.locator('.prospect346 button[data-act^="bid:"]')
    def offers():
        data=rows.evaluate_all('els=>els.map(e=>e.dataset.act)')
        assert data and len(data)==len(set(data))
        return data
    first=offers()
    tap(p,'marketpage:1')
    expect(root).to_contain_text('Pagina 2 van')
    second=offers()
    assert not set(first).intersection(second)
    name=rows.first.locator('.findName49 strong').inner_text()
    rows.first.tap()
    expect(p.locator('#sheet[open] [data-bid-page="profile"] .passport344>b')).to_have_text(name)
    p.locator('#sheet[open] header>.close').tap()
    expect(root).to_contain_text('Pagina 2 van')
    assert offers()==second
    tap(p,'marketpage:0')
    assert offers()==first
    tap(p,'back15')
    actual=p.locator('#app').get_attribute('data-hub'),root.get_attribute('data-page')
    print(width,name,'openen, sluiten en terugbladeren · Terug na Huurmarkt',actual,flush=True)
    assert actual==('Transfers','Huur'),actual
    # De gewone markttab behoudt de oorspronkelijke vrije zoekopdracht.
    tap(p,'go15:Transfers:Markt')
    expect(market).to_have_value('free')
    expect(search).to_have_value('a')
    tap(p,'back15')
    expect(p.locator('#app')).to_have_attribute('data-hub','Overzicht')
    print(width,'oud filter, zoektekst en terug naar Overzicht zonder tussenstap',flush=True)


if __name__=='__main__':
    with sync_playwright() as pw,TemporaryDirectory() as tmp:
        folder=Path(tmp)
        fixtures(ZIP,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for width in (320,390,768):
                errors=[]
                with install(browser,ZIP,touch=True) as page:
                    page.on('pageerror',lambda e: errors.append(str(e)))
                    check(page,folder,width)
                assert not errors,errors
        finally:
            browser.close()
