"""Offline release test with touch, keyboard-sized viewport, reload and exits."""
from argparse import ArgumentParser
import re
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import expect, sync_playwright
from browser import Handler, DIST, ZIP
from mobile import act, seed_next_draw, expect_fit

def run(page, url, evidence, a36=False):
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(url)
    expect(page.locator('#offline')).to_contain_text("Gereed voor offline spelen",timeout=90000)
    page.context.set_offline(True)
    assert page.reload().from_service_worker
    def tap(key):
        act(page,key)
        expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=120000)
    def create(seed):
        tap('setup:career')
        page.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
        page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
        tap('pickteam:c0')
        seed_next_draw(page,seed)
        tap('newcareer')
        expect(page.locator('#app')).to_contain_text('Je eerste contract')
    def home():
        page.locator('header.mast [data-act=home]').tap()
        expect(page.locator('.landing31')).to_be_visible()
    def fit(name):
        result=expect_fit(page,name)
        assert not result['clipped']
        if page.locator('#sheet').is_visible():
            assert page.locator('#sheet').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        page.screenshot(path=evidence/(name+'.png'),animations='disabled')
    create(13)
    fit('Eerste-contract')
    tap('ct34:edit:c0')
    page.locator('#ct-pay').fill('330000')
    page.locator('#ct-years').select_option('3')
    page.locator('summary',has_text='Premies en salarisaanpassing').tap()
    page.locator('#ct-stay34').fill('10000')
    page.locator('#ct-cup34').fill('30000')
    page.locator('#ct-raise34').fill('7')
    page.locator('#ct-argument').select_option('project')
    page.set_viewport_size({'width':412 if a36 else 384,'height':480})
    page.locator('#ct-pay').focus()
    page.locator('#ct-pay').scroll_into_view_if_needed()
    fit('Concept')
    tap('ct34:propose:c0')
    page.set_viewport_size({'width':412,'height':891} if a36 else {'width':384,'height':854})
    expect(page.locator('.ctStatus')).to_contain_text('Tegenvoorstel')
    fit('Tegenvoorstel')
    tap('ct34:accept:c0')
    expect(page.locator('.ctStatus')).to_contain_text('Akkoord')
    home()
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').tap()
    expect(page.locator('.ctStatus')).to_contain_text('Akkoord')
    tap('ct34:sign:c0')
    expect(page.locator('.bar15')).to_contain_text('PSV')
    tap('tab:Menu')
    tap('go15:Trainer:')
    inbox=page.locator('.bar15 .post15')
    view=page.viewport_size
    for width in [320,390,844]:
        page.set_viewport_size(dict(width=width,height=view['height']))
        expect(inbox).to_have_accessible_name(re.compile(r'Inbox.*Ongelezen'))
        expect(inbox.locator('svg')).to_be_visible()
        expect(inbox.locator('[data-mail-count]')).to_be_visible()
        assert inbox.evaluate('''b=>{
          const rect=b.getBoundingClientRect();
          return rect.width>=44 && rect.height>=44 && ['svg','[data-mail-count]'].every(k=>{
            const child=b.querySelector(k),piece=child.getBoundingClientRect();
            return piece.left>=rect.left && piece.right<=rect.right &&
              child.scrollWidth<=child.clientWidth+1;
          });
        }''')
        assert not expect_fit(page,'Trainer en postvak')['clipped']
    page.set_viewport_size(view)
    for tab in ['Contract','Investeringen','Vermogen','Gesprekken','Vacatures','Ranglijst','Cijfers','Loopbaan','Contract']:
        tap('go15:Trainer:'+tab)
        assert page.locator('.panel:visible,.ranks34:visible').count(),tab
        fit(tab)
    tap('ct34:resign:c0')
    tap('ct34:leave:c0')
    expect(page.locator('.bar15')).to_contain_text('Zonder club')
    fit('Vertrek')
    tap('freeDay20')
    expect(page.locator('.bar15')).to_contain_text('Zonder club')
    home()
    if not a36:
        page.set_viewport_size({'width':320,'height':640})
    create(14)
    tap('ct34:decline:c0')
    expect(page.locator('.bar15')).to_contain_text('Zonder club')
    tap('go15:Trainer:Vacatures')
    fit('Afwijzing')
    home()
    tap('setup:career')
    seed_next_draw(page,15)
    tap('newavailable')
    expect(page.locator('.bar15')).to_contain_text('Zonder club')
    fit('Vrije-start')
    tap('go15:Trainer:Vacatures')
    link=page.locator('[data-act="ct34:apply:c200"]')
    link.locator('xpath=ancestor::details[1]/summary').tap()
    fit('Solliciteren')
    tap('ct34:apply:c200')
    tap('ct34:send:c200')
    tap('close')
    tap('tab:Overzicht')
    for _ in range(5):
        if page.locator('.ctCompact').filter(has_text='Uitnodiging').count(): break
        tap('freeDay20')
    expect(page.locator('.bar15')).to_contain_text('Zonder club')
    tap('ct34:open:c200')
    tap('ct34:bargain:c200')
    tap('ct34:edit:c200')
    tap('ct34:propose:c200')
    tap('ct34:time:c200')
    tap('ct34:pause:c200')
    tap('ct34:resume:c200')
    tap('ct34:accept:c200')
    page.locator('#sheet summary',has_text='Eerdere berichten').tap()
    fit('Lang-gesprek')
    tap('ct34:sign:c200')
    expect(page.locator('.bar15')).not_to_contain_text('Zonder club')
    fit('Aangesteld')
    assert not errors,errors
    print('OK offline eerste aanbod, wijziging, tegenbod, akkoord, herladen, tekenen, vertrek, kalender, afwijzing en via een sollicitatie van vrije start tot baan')

if __name__ == '__main__':
    parser=ArgumentParser()
    parser.add_argument('--a36',action='store_true',help='412 × 891 CSS-pixels bij DPR 2,625, geen fysiek apparaat')
    a36=parser.parse_args().a36
    evidence=DIST/('coach-a36' if a36 else 'coach-talk')
    evidence.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        with ZipFile(ZIP) as archive:
            archive.extractall(temp)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=temp))
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        page=browser.new_page(viewport={'width':412,'height':891 if a36 else 915},device_scale_factor=2.625 if a36 else 1,has_touch=True,is_mobile=True,locale='nl-NL')
        try:
            run(page,f'http://127.0.0.1:{server.server_port}/',evidence,a36)
        except Exception:
            page.screenshot(path=evidence/'fout.png')
            print(page.locator('body').inner_text()[-850:])
            raise
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
