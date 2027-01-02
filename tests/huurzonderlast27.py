"""Herhaal de gerichte huur van Levi Vos vanuit de controlekopie van seizoen 5."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from sys import argv
from playwright.sync_api import sync_playwright,expect
from facilities import install,tap,DIST,ZIP,export


def trial(page,save,directory):
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(60000)
    page.emulate_media(reduced_motion='reduce')
    page.on('dialog',lambda a:a.accept())
    with page.expect_file_chooser() as picker:
        tap(page,'import')
    picker.value.set_files(save)
    tap(page,page.locator('.hero31 [data-act^="load:"]').first.get_attribute('data-act'))
    expect(page.locator('.bar15')).to_contain_text('Vitesse',timeout=90000)
    tap(page,'tab:Menu')
    tap(page,'go15:Transfers:')
    page.locator('#markettext').fill('Levi Vos')
    tap(page,'findmarket')
    tap(page,'bid:c5:pxz3vy2-2')
    sheet=page.locator('#sheet')
    expect(sheet).to_contain_text('Levi Vos')
    page.select_option('#buyoption','no')
    for salary,eligible in [('0.75',False),('0',True)]:
        page.select_option('#loanshare',salary)
        button=sheet.locator('[data-act^="borrow:"]')
        print(salary,page.locator('#loanpreview').inner_text(),flush=True)
        if eligible:expect(button).to_be_enabled()
        else:expect(button).to_be_disabled()
    for width,height in [(320,568),(844,390),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        overflow=page.locator('html,#sheet,#rentPlan42,#quote27').evaluate_all(
            'els=>els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.scrollWidth,e.clientWidth])')
        assert not overflow,overflow
    button.tap()
    expect(sheet).to_be_hidden()
    tap(page,'tab:Overzicht')
    saved=export(page,directory/'na.json.gz',download_timeout=90000)
    assert saved['club']=='c26' and saved['day']==0 and saved['year']==5
    club=saved['teams']['c26']
    assert round(club['cash']*1000)==-116840 and len(club['roster'])==5
    player,=[p for p in club['roster'] if p['id']=='pxz3vy2-2']
    loan=player['loan']
    assert loan['owner']=='c5' and loan['fee']==0 and loan['share']==0
    assert not loan.get('option') and not loan.get('purchase42') and not loan.get('pact27',{}).get('penalty42')
    assert all(p['id']!=player['id'] for p in saved['teams']['c5']['roster'])
    print('Vitesse',player['name'],loan['fee'],loan['share'],club['cash'],flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,ZIP,touch=True) as page:
            trial(page,Path(argv[1]).resolve(),Path(temp))
        browser.close()
