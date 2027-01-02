"""Toets de schattingen in drie offline profielen vanuit de gebouwde Pages-site."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,DIST,ZIP
from facilities import load,tap

def view(page,label):
    summary=page.locator('#sheet summary:visible').filter(has_text='Over een jaar')
    expect(summary).to_have_count(1)
    summary.tap()
    body=page.locator('#sheet .fold12[open]').filter(has_text='Over een jaar')
    expect(body.locator('.line12')).to_have_count(6)
    for text in ['Bij volledige fitheid','Verwacht over een jaar','Schotkracht','Precisie','Massa','Conditie','geschatte marge']:
        expect(body).to_contain_text(text)
    for width,height in [(320,568),(360,760),(390,844),(568,320)]:
        page.set_viewport_size(dict(width=width,height=height))
        bad=page.evaluate("""() => [...document.querySelectorAll('html,#sheet,.fold12[open],.fold12[open]>*')]
        .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
        assert not bad,(width,bad)
        assert summary.bounding_box()['height']>=40
    print(label,body.inner_text().replace('\n',' '),flush=True)
    tap(page,'close')

def trial(browser,folder):
    backup=folder/'scout.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=C.createWorld('c0',23901);w.day=1;C.academy14.open(w);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,ZIP,touch=True) as page:
        load(page,backup)
        click(page,'tab:Menu')
        tap(page,'go15:Selectie:')
        page.locator('.rail15 [data-act="go15:Selectie:Contracten"]').tap()
        tap(page,'player:3:Beheer')
        page.locator('#sheet [data-player12="Groei"]').tap()
        expect(page.locator('.proj12')).to_contain_text('mogelijke piek')
        view(page,'Eigen prof')
        click(page,'tab:Menu')
        tap(page,'go15:Scout:')
        page.locator('.rail15 [data-act="go15:Scout:Jeugd"]').tap()
        page.locator('[data-act^="academy14:inspect:"]:visible').first.tap()
        page.locator('#sheet summary').filter(has_text='Kwaliteiten en ontwikkeling').tap()
        view(page,'Jeugd')
        click(page,'tab:Menu')
        tap(page,'go15:Transfers:')
        tap(page,'dealview:international')
        page.locator('#markettext').fill('Rafael Nascimento')
        tap(page,'findmarket')
        tap(page,'bid:extBRA:p5bjffl-0')
        page.locator('#sheet .foreignBid49 [data-bid-step=quality]').tap()
        expect(page.locator('#sheet')).to_contain_text('Mogelijke piek')
        view(page,'Buitenlandse club')
        assert page.reload().from_service_worker
        print('OK offline · 320×568, 360×760, 390×844, 568×320')

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            trial(browser,Path(temp))
        finally:browser.close()
