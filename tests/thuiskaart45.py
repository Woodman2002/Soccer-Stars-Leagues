"""Herlees een kopie van S3 d35 als trainer en eigenaar. Geen wedstrijd of kalenderdag."""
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
    cases=check_output(['node','tools/thuiskans45.mjs',str(folder)],text=True)
    for line in cases.splitlines():
        details=json.loads(line)
        role=details['role']
        print(line,flush=True)
        assert details['permitted'] and details['home']['dates']==7 and details['home']['cost']==3.811
        with install(browser,Path(environ.get('PROEFZIP',ZIP)),touch=True) as page:
            page.set_default_timeout(15000)
            page.on('dialog',lambda msg:msg.accept())
            with page.expect_file_chooser() as picker:tap(page,"import")
            picker.value.set_files(folder/(role+'.json'))
            page.locator('.hero31 [data-act^="load:"]').first.tap(timeout=30000)
            expect(page.locator('.bar15')).to_be_visible(timeout=30000)
            def menu(kind):
                if role=='eigenaar' and kind=='Scout':
                    tap(page,'go15:Eigendom:Mijn club' if page.locator('[data-act="go15:Eigendom:Mijn club"]:visible').count() else 'back15')
                    tap(page,'office42:Scout:Jeugd')
                    return
                tap(page,'tab:Menu')
                if role=='trainer':
                    tap(page,'go15:'+kind+':')
                else:
                    tap(page,'go15:Eigendom:')
                    tap(page,'office42:'+('Geld:Overzicht:planCash42' if kind=='Geld' else 'Scout:Jeugd'))
            def fit(section,info):
                for width,height in [(320,568),(568,320),(390,844)]:
                    page.set_viewport_size(dict(width=width,height=height))
                    section.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                    bad=page.evaluate("""() => [...document.querySelectorAll('html,#sheet[open],#preview29,.warning17,.moneyrow')]
                         .filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
                    assert not bad,(role,width,bad)
                    if shots:
                        page.screenshot(path=shots/f'{role}-{info}-{width}.png',animations='disabled')
            menu('Geld')
            tap(page,'go15:Geld:Prognose')
            risk=page.locator('.warning17:visible').filter(has_text='7 thuisduels')
            expect(risk).to_contain_text(re.compile(r'98\.383 minder'))
            fit(risk,'prognose')
            menu('Scout')
            if role=='trainer':tap(page,'go15:Scout:Jeugd')
            tap(page,'academy14:inspect:p1hfdkdo-1')
            expect(page.locator('#sheet')).to_contain_text(details['p'])
            page.locator('#wage29').fill("68")
            page.locator('#length29').select_option("1")
            help=page.locator('#preview29 .warning17').filter(has_text='7 extra thuisduels')
            expect(help).to_contain_text('3.811')
            expect(help).to_contain_text('98.383')
            expect(help).to_contain_text('Er komt nu geen geld bij')
            expect(page.locator('[data-act="academy14:send:p1hfdkdo-1"]')).to_be_visible()
            fit(help,'contract')
            page.locator('#wage29').fill("0")
            expect(help).to_have_count(0)
            print('OK',role,'prognose en contract offline bij 320, 568 en 390 pixels. Geen bod verzonden.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp),Path(sys.argv[1]) if len(sys.argv)>1 else None)
        finally:browser.close()
