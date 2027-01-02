"""Contractduur en springen naar het begin van de voorwaarden, ook met aanraakbediening."""
import argparse
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,seed_next_draw,ZIP

def check(p):
    p.set_default_timeout(20000)
    click(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    click(p,'pickteam:c0')
    seed_next_draw(p,23901)
    click(p,'newcareer')
    click(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV')
    if p.locator('[data-act="guideSkip"]:visible').count():
        click(p,'guideSkip')
    click(p,'tab:Menu')
    click(p,'go15:Transfers:')
    for kind,field in [('buy','#amount'),('free','#deallength')]:
        click(p,'dealview:'+kind)
        offers=p.locator('.offer16[data-act^="bid:"]:visible')
        expect(offers.first).to_be_visible()
        for i in range(offers.count()):
            offers.nth(i).tap()
            if p.locator('#skip17').count():
                break
            click(p,'close')
        else:
            raise AssertionError('Geen voorstel kunnen openen voor '+kind)
        for width,height in [(390,844),(320,568),(412,915),(844,390)]:
            p.set_viewport_size(dict(width=width,height=height))
            skip=p.locator('#skip17')
            height_skip=skip.bounding_box()['height']
            skip.tap()
            target=p.locator(field)
            print(kind,width,'sprong',height_skip,'veld',target.bounding_box(),flush=True)
            expect(target).to_be_in_viewport(ratio=1)
            assert target.evaluate("""e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+4))}""")
            assert height_skip>=44
            assert target.bounding_box()['height']>=44
            assert target.evaluate("e=>e.closest('label')===document.activeElement")
            p.keyboard.press('Tab')
            expect(target).to_be_focused()
            p.locator('.bidBack49 button').tap()
            expect(skip).to_be_visible()
        click(p,'close')
    click(p,'tab:Menu')
    click(p,'go15:Selectie:')
    click(p,'go15:Selectie:Contracten')
    p.locator('[data-act^="renew:"]:visible').first.tap()
    terms=p.locator('#sheet [data-term]')
    expect(terms.first).to_be_visible()
    for width,height in [(320,568),(390,844),(412,915),(844,390)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert terms.evaluate_all("ns=>ns.every(n=>n.getBoundingClientRect().height>=44&&n.getBoundingClientRect().width>=44)")
    terms.last.tap()
    expect(terms.last).to_have_attribute('aria-pressed','true')
    assert terms.evaluate_all("""ns=>ns.filter(n=>n.getAttribute('aria-pressed')==='true').length===1""")
    print('Koop, vrij contract en looptijd, seed 23901 dag 0, nul duels')

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,args.parse_args().archive,touch=True) as page:
            check(page)
        browser.close()
