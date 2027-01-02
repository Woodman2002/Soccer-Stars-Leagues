"""Verifieer de mail voor de koper in het lokale Pages-pakket."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from sys import argv
from playwright.sync_api import sync_playwright,expect
from facilities import install,tap,DIST,ZIP,export


def trial(page,save,directory):
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(90000)
    page.emulate_media(reduced_motion='reduce')
    page.on('dialog',lambda a:a.accept())
    with page.expect_file_chooser() as picker:
        tap(page,'import')
    picker.value.set_files(save)
    tap(page,page.locator('.hero31 [data-act^="load:"]').first.get_attribute('data-act'))
    expect(page.locator('.bar15')).to_contain_text('ADO Den Haag',timeout=90000)
    tap(page,'tab:Menu')
    tap(page,'go15:Inbox:')
    tap(page,'topics21')
    tap(page,'mailbox:Transfers')
    page.locator('#mailFind32').fill('Michel')
    mail=page.locator('[data-act^="letter:"]').filter(has_text='Antoine Michel').first
    expect(mail).to_be_visible(timeout=15000)
    tap(page,mail.get_attribute('data-act'))
    sheet=page.locator('#sheet')
    expect(sheet).to_contain_text('68.000',timeout=90000)
    print('Kennisgeving',sheet.inner_text(),flush=True)
    for step in (0,1):
        for width,height in [(320,568),(844,390),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            overflow=page.locator('html,#sheet,.notice21').evaluate_all(
                'els=>els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.scrollWidth,e.clientWidth])')
            assert not overflow,overflow
        if not step:
            tap(page,'bid:free:p3fp3ug-2')
            expect(sheet).to_contain_text('Antoine Michel')
            expect(sheet).to_contain_text('Transfervrij contract',timeout=60000)
    print('Voorstel',sheet.inner_text()[-360:],flush=True)
    tap(page,'close')
    tap(page,'tab:Overzicht')
    saved=export(page,directory/'na.json.gz',download_timeout=90000)
    assert saved['club']=='c16' and saved['day']==36 and saved['year']==5
    player,=[p for p in saved['free'] if p['id']=='p3fp3ug-2']
    n,=[n for n in saved['news'] if n.get('depot49')==[player['id'],'c16']]
    assert n['read']
    assert all(x['id']!=player['id'] for x in saved.get('forward14',[]))
    assert all(x['id']!=player['id'] for x in saved['teams']['c16'].get('deposits14',[]))
    assert all(x['id']!=player['id'] for x in saved.get('offers',[]))
    print('Na terugkeer',player['name'],saved['teams']['c16']['cash'],flush=True)


if __name__=='__main__':
    # The 5th-season backup can take longer than the 5 s default. Locator
    # assertions in tap() have their own timeout, separate from the page.
    expect.set_options(timeout=90000)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,ZIP,touch=True) as page:
            trial(page,Path(argv[1]).resolve(),Path(temp))
        browser.close()
