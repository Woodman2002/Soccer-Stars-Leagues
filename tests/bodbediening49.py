"""De geopende berekening volgt het bod, ook als het invoerveld even leeg is."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from taken49 import DIST,ZIP,Run,load,fixtures,install,export,loads


def check(browser,root):
    fixtures(root)
    source=root/'koop.json'
    before=loads(source.read_text())['w']
    with install(browser,ZIP,touch=True) as page:
        page.set_viewport_size(dict(width=390,height=844))
        page.emulate_media(reduced_motion='reduce')
        load(page,source)
        page.set_default_timeout(60000)
        r=Run(page,'nu',None)
        r.tap('tab:Transfers')
        if not page.locator('#markettext:visible').count():r.tap('go15:Transfers:Markt')
        r.fill('#markettext','Wout Kuipers')
        r.tap('findmarket')
        r.tap('bid:c9:pxygpb8-6')
        r.tap(page.locator('#skip17'))
        plan=page.locator('#contractPlan42')
        def opened():
            return plan.locator('details[open]').evaluate_all('a=>a.map(e=>e.dataset.planPart)')
        def toggle(key):
            plan.locator('[data-plan-part="'+key+'"] > summary').tap()
        r.fill('#amount','260000')
        r.tap(page.locator('[data-bid-step=review]'))
        keys=['contractTotal','slotPlan','dealOutlook','outlook','payments','year-1']
        for k in keys:toggle(k)
        assert sorted(opened())==sorted(keys),opened()
        original=plan.locator('.contractTotal > summary').inner_text()
        r.tap(page.locator('.bidSteps49 [data-bid-step=club]'))
        blocked=page.locator('#sheet [data-act^="makebid:"]')
        for bad in ['', '260001']:
            r.fill('#amount',bad)
            expect(blocked).to_be_disabled()
            expect(plan).to_be_empty()
            r.fill('#amount','260000')
            assert sorted(opened())==sorted(keys),opened()
        for delta in range(30):
            r.fill('#amount',260000+1000*delta)
            assert sorted(opened())==sorted(keys)
            expect(page.locator('#costpreview')).to_contain_text(f'€ {260+delta}.000')
        r.tap(page.locator('[data-bid-step=review]'))
        assert plan.locator('.contractTotal > summary').inner_text()!=original
        toggle('slotPlan')
        keys.remove('slotPlan')
        r.tap(page.locator('.bidSteps49 [data-bid-step=club]'))
        r.fill('#amount','260000')
        assert sorted(opened())==sorted(keys)
        r.tap(page.locator('[data-bid-step=review]'))
        assert plan.locator('.contractTotal > summary').inner_text()==original
        r.tap('close')
        r.tap('bid:c9:pxygpb8-6')
        assert not opened()
        r.tap('close')
        r.tap('tab:Overzicht')
        after=export(page,root/'na.gz',download_timeout=90000)
        assert not after['offers'] and after['day']==before['day']
        assert after['teams']['c0']['cash']==before['teams']['c0']['cash']
        print('Zes onderdelen, twee ongeldige bedragen, dertig geldige wijzigingen en heropenen. Geen extra uitgave of bod.')


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:check(browser,Path(temp))
        finally:browser.close()
