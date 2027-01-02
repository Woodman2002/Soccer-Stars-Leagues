"""Contract, sollicitatie en echte besluiten op de uitgepakte offline ZIP.

Twee schermbreedtes op dezelfde stand. Geen ingreep in de kalender,
de beoordeling of het bod van de club. Alleen de startseed staat vast.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from browser import Handler, DIST, ZIP
from mobile import act, seed_next_draw


def run(browser, url, output):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                         is_mobile=True, locale='nl-NL')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(url)
    expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen', timeout=90000)
    p.context.set_offline(True)
    assert p.reload().from_service_worker

    def tap(key):
        act(p, key)
        expect(p.locator('body')).not_to_have_attribute('aria-busy', 'true', timeout=90000)

    def check(name, selector, target=None):
        box = p.locator(selector).first
        expect(box).to_be_visible()
        for width, height in [(320, 640), (390, 844)]:
            p.set_viewport_size({'width': width, 'height': height})
            (p.locator(target).first if target else box).evaluate("""el=>{
              const dialog=el.closest('dialog');
              if(dialog)dialog.scrollTop+=el.getBoundingClientRect().top-
                 dialog.querySelector('header').getBoundingClientRect().bottom-13;
              else if(el.matches('.ctStart .coachDialogue'))window.scrollTo(0,0);
              else el.scrollIntoView({block:'start'});
            }""")
            issues = box.evaluate("""box=>{
              const issues=[];
              const root=box.closest('dialog')||document.documentElement;
              if(root.scrollWidth>root.clientWidth+1)issues.push('pagina');
              for(const el of [box,...box.querySelectorAll('*')]){
                if(!el.getClientRects().length||el.tagName==='OPTION')continue;
                const rect=el.getBoundingClientRect();
                if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)issues.push('breedte '+el.tagName+' '+el.className);
                if(el.matches('summary,select,input,button')&&(rect.width<40||rect.height<40))
                  issues.push('tikdoel '+el.tagName+' '+el.innerText);
                if(el.matches('b,span,time,small,p,label,output')&&parseFloat(getComputedStyle(el).fontSize)<12)
                  issues.push('tekst '+el.innerText);
              }
              return issues;
            }""")
            p.screenshot(path=output / f'{name}-{width}.png', animations='disabled')
            assert issues == [], (name, width, issues)
            if name == 'aanbod':
                rect = box.locator('[data-act="ct34:sign:c0"]').bounding_box()
                assert 0 <= rect['y'] and rect['y'] + rect['height'] <= height, (width, rect)
        assert not errors, errors
        print('OK 320 en 390', name, flush=True)

    def home():
        p.locator('header.mast [data-act=home]').tap()
        expect(p.locator('.landing31')).to_be_visible()

    tap('setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    tap('pickteam:c0')
    seed_next_draw(p, 13)
    tap('newcareer')
    dialogue, draft = '.coachDialogue', '#sheet .coachDraft'
    check('aanbod', dialogue)
    p.locator('.coachDialogue summary', has_text='Alle voorwaarden').tap()
    annual = int(p.locator('.coachRate strong').last.inner_text().split('€')[1].strip().replace('.',''))
    unit, extra = divmod(annual,52)
    payments = f"{52-extra} × € {unit:,}".replace(',','.')
    if extra:
        payments += f" en {extra} × € {unit+1:,}".replace(',','.')
    expect(p.locator('.coachDialogue .ctRow', has_text='Volledig loonjaar').locator('b')).to_have_text(payments)
    check('voorwaarden', dialogue, '.coachDialogue summary')
    p.locator('.coachDialogue summary', has_text='Alle voorwaarden').tap()
    rate = p.locator('.coachRate strong')
    initial = rate.last.inner_text()
    expect(p.locator('[data-act="ct34:sign:c0"] small')).to_have_text(f'{rate.first.inner_text()} · {initial} per seizoen')

    tap('ct34:edit:c0')
    pay = p.locator('#ct-pay')
    expect(draft_box:=p.locator('.coachDraft')).not_to_contain_text('× € 1.000')
    expect(draft_box).to_contain_text('stappen van € 1.000')
    expect(pay).to_have_value(str(annual))
    expect(p.locator('output[for=ct-pay]')).to_have_text(initial)
    expect(p.locator('.coachReview .coachPairs')).to_have_count(0)
    for wrong in ['','0','330','3.30.000','330.504','1.000.001.000','1e6','−3.000']:
        pay.fill(wrong)
        assert not pay.evaluate('e=>e.validity.valid'),wrong
        expect(p.locator('.coachReview')).to_contain_text('Controleer')
    tap('ct34:propose:c0')
    expect(pay).to_be_visible()
    pay.fill('1000000000')
    expect(p.locator('output[for=ct-pay]')).to_have_text('€ 1.000.000.000')
    check('maximum', draft)
    # A refused first bid returns to a draft. The previous reason stays visible.
    tap('ct34:propose:c0')
    expect(p.locator('.ctStatus')).to_contain_text('Concept')
    expect(p.locator('.coachDialogue>.coachVoice')).to_have_count(2)
    expect(p.locator('.coachDialogue>.coachVoice').first).to_contain_text('begroting')
    expect(p.locator('[data-act="ct34:sign:c0"]')).to_have_count(0)
    check('afwijzing', dialogue)

    tap('ct34:edit:c0')
    pay.fill('€ 330.000')
    p.locator('#ct-years').select_option('3')
    expect(p.locator('output[for=ct-pay]')).to_have_text('€ 330.000')
    check('voorstel', draft)
    bonus = p.locator('#sheet summary', has_text='Premies en salarisaanpassing')
    bonus.tap()
    p.locator('#ct-stay34').fill('10000')
    p.locator('#ct-cup34').fill('30000')
    p.locator('#ct-raise34').fill('31')
    bonus.tap()
    tap('ct34:propose:c0')
    expect(p.locator('#ct-raise34')).to_be_visible()
    p.locator('#ct-raise34').fill('7')
    p.locator('#ct-argument').select_option('project')
    expect(p.locator('.coachReview')).to_contain_text('Ik bied continuïteit')
    expect(p.locator('.coachReview')).to_contain_text('€ 330.000')
    expect(p.locator('.coachReview')).to_contain_text('+7%')
    check('wijzigingen', draft, '.coachReview')
    tap('ct34:propose:c0')
    expect(p.locator('.ctStatus')).to_contain_text('Tegenvoorstel')
    expect(p.locator('.coachDialogue>.ctMine')).to_contain_text('Ik bied continuïteit')
    pay_row = p.locator('.coachDialogue>.coachPairs>div', has_text='Jaarsalaris')
    expect(pay_row.locator('span')).to_have_text('€ 330.000')
    accepted = rate.last.inner_text()
    expect(pay_row.locator('b')).to_have_text(accepted)
    check('tegenvoorstel', dialogue)
    check('voorlopig', dialogue, '.coachOffer')
    tap('ct34:accept:c0')
    expect(p.locator('.ctStatus')).to_contain_text('Akkoord')
    home()
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('[data-act="ct34:sign:c0"] small')).to_have_text(f'3 seizoenen · {accepted} per seizoen')
    check('tekenen', dialogue, '.coachOffer')
    tap('ct34:sign:c0')
    tap('tab:Menu')
    tap('go15:Trainer:')
    tap('go15:Trainer:Contract')
    expect(p.locator('.ctMoney b').first).to_have_text(accepted)
    tap('go15:Trainer:Gesprekken')
    p.locator('summary', has_text='Getekend').first.tap()
    p.locator('summary', has_text='Ondertekende afspraken').first.tap()
    archive = p.locator('.ct34', has_text='Afgeronde gesprekken').first
    expect(archive).to_contain_text('Ik bied continuïteit')
    expect(archive).to_contain_text(accepted)
    check('besluit', '.ct34:has-text("Afgeronde gesprekken")')
    home()
    tap('setup:career')
    seed_next_draw(p, 15)
    tap('newavailable')
    tap('go15:Trainer:Vacatures')
    link = p.locator('[data-act="ct34:apply:c200"]')
    link.locator('xpath=ancestor::details[1]/summary').tap()
    tap('ct34:apply:c200')
    expect(p.locator('#sheet select')).to_have_count(6)
    p.locator('#ct-policy').select_option('kas bewaken')
    expect(p.locator('.coachPledge')).to_be_visible()
    p.locator('#ct-policy').select_option('evenwicht')
    expect(p.locator('.coachPledge')).to_be_hidden()
    p.locator('#ct-plan').select_option('jeugd')
    check('sollicitatie', draft)
    tap('ct34:send:c200')
    expect(p.locator('.ctStatus')).to_contain_text('In behandeling')
    p.locator('#sheet summary', has_text='Mijn sollicitatie').tap()
    expect(p.locator('#sheet .ctRow', has_text='Selectie').locator('b')).to_have_text('De jeugd')
    check('verstuurd', '#sheet .coachDialogue')
    tap('close')
    expect(p.locator('#app')).to_contain_text('Wachten op antwoord')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    output = DIST / 'gesprekken'
    output.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        with ZipFile(ZIP) as archive:
            archive.extractall(temp)
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=temp))
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        try:
            run(browser, f'http://127.0.0.1:{server.server_port}/', output)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
