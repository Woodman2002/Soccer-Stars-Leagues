"""Herlees een kopie van S5 d19 als trainer en eigenaar. Geen wedstrijd of kalenderdag."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
import json,re,sys
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap

def trial(browser,folder,shots):
    cases=check_output(['node','tools/uitschrijving45.mjs',str(folder)],text=True)
    for line in cases.splitlines():
        details=json.loads(line)
        role=details['role']
        print(line,flush=True)
        assert details['eligible'] and details['p']=='Antonio De Santis'
        with install(browser,Path(environ.get('PROEFZIP',ZIP)),touch=True) as page:
            page.set_default_timeout(15000)
            page.on('dialog',lambda msg:msg.accept())
            with page.expect_file_chooser() as picker:tap(page,"import")
            picker.value.set_files(folder/(role+'.json'))
            page.locator('.hero31 [data-act^="load:"]').first.tap(timeout=30000)
            expect(page.locator('.bar15')).to_be_visible(timeout=30000)
            def fit(section,info):
                for width,height in [(320,568),(568,320),(390,844)]:
                    page.set_viewport_size(dict(width=width,height=height))
                    section.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                    bad=page.evaluate("""() => [...document.querySelectorAll('html,#sheet[open],#preview29,.warning17,.moneyrow')]
                         .filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
                    assert not bad,(role,width,bad)
                    if shots:
                        page.screenshot(path=shots/f'{role}-{info}-{width}.png',animations='disabled')
            tap(page,'tab:Menu')
            if role=='trainer':
                tap(page,'go15:Selectie:')
                page.locator('.rail15 [data-act="go15:Selectie:Contracten"]').tap()
            else:
                tap(page,'go15:Eigendom:')
                tap(page,'office42:Selectie:Contracten')
            tap(page,'player:0:Beheer')
            tap(page,'listplayer:'+details['id'])
            sheet=page.locator('#sheet')
            expect(sheet).to_contain_text('Dit seizoen speel je geen wedstrijden meer')
            expect(sheet).to_contain_text('Zijn contract loopt af')
            expect(sheet).not_to_contain_text('reglementair verliezen')
            expect(sheet).not_to_contain_text('hierdoor de inschrijving missen')
            page.locator('#listask').fill('832000')
            fit(sheet.locator('p').filter(has_text='Zijn contract loopt af'),'verkopen')
            expect(sheet.locator('[data-act^="confirmlist:"]')).to_be_enabled()
            print('OK',role,'aanbieden na de inschrijving op 320, 568 en 390 pixels. Geen bod toegezegd.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp),Path(sys.argv[1]) if len(sys.argv)>1 else None)
        finally:browser.close()
