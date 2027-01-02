"""Loondienst in het offline archief. Bespreken verandert geen spelerscontract."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from mobile import act
from owner_office import fits
from voorstel import role,start

def run(page,folder):
    start(page)
    before=export(page,folder/'voor.gz')
    chair=before['teams']['c0']['board20']['name']
    role(page,'Selectie','Contracten')
    act(page,'renew:0')
    page.locator('#weekly17').fill('999999')
    prompt=page.locator('.ask31')
    expect(prompt).to_contain_text(chair)
    expect(prompt).to_contain_text('Ruimte voor loon')
    button=prompt.locator('[data-act="go15:Bestuur:Overleg"]')
    print(prompt.inner_text())
    for width,height in [(320,568),(390,844),(832,384)]:
        page.set_viewport_size(dict(width=width,height=height))
        fits(page,'verlenging')
        expect(button).to_be_visible()
        for row in [prompt,button]:
            metrics=row.evaluate("e=>[e.scrollWidth,e.clientWidth,e.offsetHeight]")
            assert metrics[0]<=metrics[1]+1 and min(metrics[1:])>=44,(width,metrics)
    button.tap()
    expect(page.locator('#sheet')).to_be_hidden()
    ask=page.locator('.chairTopics [data-act="career21:ask:wages"]')
    expect(ask).to_have_text('Ruimte voor loon')
    ask.tap()
    act(page,'career21:discuss:wages')
    expect(page.locator('#sheet')).to_contain_text(chair)
    expect(page.locator('#sheet .thread31')).to_be_visible()
    print(page.locator('#sheet .thread31').inner_text())
    act(page,'close')
    act(page,'tab:Overzicht')
    after=export(page,folder/'na.gz')
    assert after['private21']['talks'][0]['key']=='wages'
    assert after['teams']['c0']['roster']==before['teams']['c0']['roster']
    assert after['teams']['c0']['cash']==before['teams']['c0']['cash']
    assert after['offers']==before['offers']
    role(page,'Geld','Overzicht')
    expect(page.locator('body')).to_contain_text('Het bestuur beslist over lenen')
    expect(page.locator('body')).to_contain_text('De verkoopprijzen')
    expect(page.locator('#biz9ticket')).to_have_count(0)
    expect(page.locator('#biz9loan')).to_have_count(0)
    role(page,'Bestuur','Accommodatie')
    act(page,'site37:policy')
    expect(page.locator('body')).to_contain_text('Het bestuur bepaalt het onderhoudsbudget.')
    print('PSV 23901 dag 0. Overleg gelukt zonder speler of kas te wijzigen. Prijzen, lening en onderhoud bij het bestuur.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,opt.archive,touch=True) as page:
            run(page,Path(temp))
        browser.close()
