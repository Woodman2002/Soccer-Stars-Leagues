"""Herlees een kopie van S5 d19 als trainer en eigenaar. Geen wedstrijd of kalenderdag."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from time import perf_counter
import json,re,sys
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap

def trial(browser,folder,shots):
    controlled=environ.get('SSL_VERKOOP_STAND')
    command=['node','tools/uitschrijving45.mjs',str(folder)]
    cases=check_output(command+([controlled] if controlled else []),text=True)
    for line in cases.splitlines():
        details=json.loads(line)
        role=details['role']
        print(line,flush=True)
        assert details['eligible'] and details['p']==('Safaa Iqbal' if controlled else 'Antonio De Santis')
        assert details['risk']['next45'] and details['risk']['expires45']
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
            expect(sheet.locator('.saleAlert49')).to_be_visible()
            sheet.locator('.introduce49 summary').tap()
            saving=sheet.locator('.releasedWage49')
            expect(saving).to_contain_text('Minder vast loon')
            expect(saving).to_contain_text('Zijn huidige contract eindigt dit seizoen.')
            expect(saving.locator('strong').last).to_have_text('€ 0')
            fit(saving,'vrijvallend loon')
            expect(sheet).not_to_contain_text('reglementair verliezen')
            expect(sheet).not_to_contain_text('hierdoor de inschrijving missen')
            if controlled:
                # De oude AI-club bood Iqbal al op dag 0 aan zonder prijs.
                expect(page.locator('#saleScope49')).to_have_value('invite')
                expect(page.locator('#listask')).to_be_hidden()
                expect(page.locator('#saleMessage49')).to_contain_text('zelf een bedrag bieden')
                page.select_option('#saleScope49','public')
            page.locator('#listask').fill('832000')
            fit(sheet.locator('p').filter(has_text='Zijn contract loopt af'),'verkopen')
            expect(sheet.locator('[data-act^="confirmlist:"]')).to_be_enabled()
            if controlled:
                pid=details['id']
                tap(page,'confirmlist:'+pid)
                def reopen():
                    if not page.locator('[data-act="listplayer:'+pid+'"]:visible').count():
                        tap(page,'player:0:Beheer')
                    tap(page,'listplayer:'+pid)
                reopen()
                expect(page.locator('#listask')).to_have_value('832.000')
                page.locator('#listask').fill('0')
                tap(page,'confirmlist:'+pid)
                reopen()
                expect(page.locator('#listask')).to_have_value('0')
                # An addressed introduction should never become public just
                # because the search field was cleared or spelling differed.
                expect(page.locator('#saleScope49')).to_have_value('public')
                page.select_option('#saleScope49','direct')
                send=page.locator('[data-act="confirmlist:'+pid+'"]')
                expect(send).to_be_disabled()
                page.fill('#saleFilter49','Niet bestaande club 99')
                expect(send).to_be_disabled()
                page.fill('#saleFilter49','psv')
                assert page.locator('#saleClub49 option[value="c90"]').count()==0
                page.select_option('#saleClub49','c0')
                expect(send).to_be_enabled()
                expect(page.locator('#saleMessage49')).to_contain_text('Alleen PSV')
                fit(page.locator('#saleClub49'),'gericht')
                tap(page,'confirmlist:'+pid)
                reopen()
                expect(page.locator('#saleScope49')).to_have_value('direct')
                expect(page.locator('#saleClub49')).to_have_value('c0')
                expect(page.locator('#listask')).to_have_value('0')
                page.fill('#saleFilter49','Hannover')
                expect(send).to_be_disabled()
                tap(page,'unlist:'+pid)
                if role=='eigenaar':tap(page,'back15')
                tap(page,'tab:Overzicht')
                # Keep the tap timeout separate from preparing a full backup.
                # This old world already contains four complete seasons.
                start=perf_counter()
                page.once('download',lambda event:print(role,'download na',round(perf_counter()-start,3),'s',flush=True))
                data=export(page,folder/(role+'-na.json.gz'),download_timeout=90000)
                assert pid not in data.get('saleListings',{})
                club=data['teams']['c90']
                assert any(p['id']==pid for p in club['roster']) and club['cash']==details['cash']
                after=next(p for p in club['roster'] if p['id']==pid)
                assert all(k not in after for k in ('available20','recovery43','review29'))
            print('OK',role,'aanbieden na de inschrijving op 320, 568 en 390 pixels. Geen bod toegezegd.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp),Path(sys.argv[1]) if len(sys.argv)>1 else None)
        finally:browser.close()
