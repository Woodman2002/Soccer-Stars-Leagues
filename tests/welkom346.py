"""Startscherm, clubkeuze, spelbeheer en hervatten vanaf de offline ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import DIST, ZIP, install, export
from facilities import tap
from mobile import seed_next_draw
from spelkeuze49 import DOUBLE


def shot(p, folder, caption):
    if folder:
        folder.mkdir(exist_ok=True, parents=True)
        p.screenshot(path=folder/(caption+'.png'), full_page=not p.locator('#sheet[open]').count(), animations='disabled')


def layout(p, folder, stage):
    for width, height in ((320, 568), (412, 915), (844, 390), (1060, 900)):
        p.set_viewport_size(dict(width=width, height=height))
        p.evaluate('document.fonts.ready')
        for scale in (1, 2):
            if scale == 2:
                p.evaluate(DOUBLE)
            data = p.evaluate("""() => {
              const root=document.querySelector('#sheet[open]')||document.querySelector('.landing31');
              const list=[root,...root.querySelectorAll('button,summary,h1,h2,h3,b,strong,.save31,.notice49,.saveStatus,.homeTools,.mode31,.picker,.sheetbody,.headline31,label,dl,dd,select')];
              const visible=list.filter(x=>x.offsetWidth&&!x.closest('details:not([open])>:not(summary)'));
              const detail=x=>[x.id||x.className,x.textContent.trim().slice(0,20),x.offsetWidth,x.scrollWidth];
              return {cut:visible.filter(e=>e.scrollWidth>e.clientWidth+1).map(detail).slice(0,4),
               small:visible.filter(e=>e.matches('button,summary,select')&&Math.min(e.offsetHeight,e.offsetWidth)<44).map(detail)};
            }""")
            assert not data['cut'] and not data['small'], (stage, width, scale, data)
            if scale == 2:
                p.evaluate('normal()')
        if width in (320, 412, 1060):
            shot(p, folder, stage+str(width))
    p.set_viewport_size(dict(width=412, height=915))


def run(p, root, shots):
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    expect(p.locator('.landing31 .modes31 .art346')).to_have_count(8)
    layout(p, shots, 'begin')
    tap(p, 'setup:career')
    p.locator('.findTeam49').fill('Den Haag')
    tap(p, 'pickteam:c16')
    picked = p.locator('#sheet .picked')
    expect(picked).to_contain_text('ADO Den Haag')
    expect(picked.locator('.ssl-rating346')).to_have_text('58')
    expect(picked.locator('.ssl-orange346')).to_have_count(1)
    seed_next_draw(p, 23901)
    tap(p, 'previewClub')
    choice = p.locator('#careerChoice')
    assert choice.evaluate("e=>e.style.getPropertyValue('--ssl-club')") == '#109160'
    visible = choice.locator('.challengeBrief').text_content()
    assert visible and 'In kas' in visible
    layout(p, shots, 'voorstel')
    tap(p, 'newcareer')
    expect(p.locator('.ctStart .challengeBrief')).to_have_text(visible)
    tap(p, 'ct34:sign:c16')
    expect(p.locator('.bar15')).to_contain_text('ADO Den Haag')
    world = export(p, root/'gestart.gz')
    p.locator('.mast [data-act="manage49"]').tap()
    expect(p.locator('#saveSize')).not_to_have_text('Berekenen…')
    expect(p.locator('#saveProtection')).not_to_have_text('Controleren…')
    layout(p, shots, 'beheer')
    p.locator('#controls49>summary').tap()
    layout(p, shots, 'bediening')
    tap(p, 'close')
    assert p.reload().from_service_worker
    expect(p.locator('.hero31')).to_contain_text('ADO Den Haag')
    hero = p.locator('.hero31')
    assert hero.evaluate("e=>e.style.getPropertyValue('--ssl-club')") == '#109160'
    assert hero.evaluate("e=>e.style.getPropertyValue('--ssl-accent')") == '#faca13'
    p.locator('#saves summary').first.tap()
    layout(p, shots, 'opgeslagen')
    tap(p, 'setup:cup16')
    p.select_option('#land16', 'nUAE')
    tap(p, 'draw16:0')
    expect(p.locator('.cup16')).to_be_visible()
    assert p.reload().from_service_worker
    tile = p.locator('[data-act="setup:cup16"]')
    expect(tile).to_contain_text('Verenigde Arabische Emiraten')
    expect(tile.locator('img.crest')).to_have_count(1)
    expect(tile.locator('.art346')).to_have_count(1)
    layout(p, shots, 'toernooi')
    tap(p, 'setup:cup16')
    expect(p.locator('.cup16')).to_contain_text('Verenigde Arabische Emiraten')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.bar15')).to_contain_text('ADO Den Haag')
    reread = export(p, root/'hervat.gz')
    assert reread == world
    print('ADO, voorstel, kleuren, beheer, twee tekstgroottes, WK-tegel en afzonderlijk hervatten zonder carrièremutatie.')


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--shots', type=Path)
    opt = args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser, opt.archive, touch=True) as page:
                run(page, Path(temp), opt.shots)
        finally:
            browser.close()
