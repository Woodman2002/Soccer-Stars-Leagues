"""Bestuurscijfers en financiële terugwegen op twee offline telefoonformaten."""
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from bedieningsproef347 import fixtures, import_fixture, move
from coach_upgrade import install, ZIP


def press(p, action, method):
    button = p.locator(f'.pages15 [data-act="{action}"]:visible')
    expect(button).to_have_count(1)
    button.evaluate("""e=>{
        e.scrollIntoView({block:'center',behavior:'instant'});
        window.route347=null;
        e.addEventListener('click',ev=>{
            if(ev.isTrusted)window.route347={y:scrollY,focus:e===document.activeElement};
        },{once:true,capture:true});
    }""")
    if method == 'tik':
        button.tap()
    else:
        button.press(method)
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=20000)
    result = p.evaluate('()=>window.route347')
    assert result and (method == 'tik' or result['focus']), (action, method, result)
    return result


def correct_page(p, hub, name):
    expect(p.locator('#app')).to_have_attribute('data-hub',hub)
    expect(p.locator('.pages15')).to_have_attribute('data-page',name)
    expect(p.locator('.rail15 .on')).to_have_attribute('data-act',f'go15:{hub}:{name}')
    expect(p.locator('dialog[open]')).to_have_count(0)


def visible(el):
    # Ook een element achter een vaste navigatiebalk ligt in de viewport.
    # Controleer daarom het echte aanraakdoel op het midden van het element.
    expect(el).to_be_in_viewport()
    info = el.evaluate("""e=>{
        const r=e.getBoundingClientRect();
        const at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return {ok:e.contains(at),y:r.y,bottom:r.bottom,cover:at?.className,
                position:scrollY,height:innerHeight};
    }""")
    assert info['ok'], (el, info)
    return round(info['y'])


def focus_board(p, method):
    move(p,'go15:Bestuur:Bestuur')
    trust = p.locator('.pages15 .trust14').first
    target = p.locator('.pages15 .measure21').first
    pulse = p.locator('[data-act="boardFocus346:deal"] progress')
    expect(trust.locator('strong')).to_have_text(pulse.get_attribute('value'))
    expect(target.locator('h3')).not_to_have_text('')
    for action, dest in [('deal',trust),('target',target)]:
        press(p,'boardFocus346:'+action,method)
        correct_page(p,'Bestuur','Bestuur')
        expect(dest).to_be_focused()
        top = visible(dest)
        print(p.viewport_size['width'],method,action,'focus en zichtbaar op y',top,
              dest.inner_text()[:70].replace('\n',' '),flush=True)


def back(p, method, name, key, saved):
    press(p,'back15',method)
    correct_page(p,'Geld',name)
    source = p.locator(f'.pages15 [data-act="{key}"]:visible')
    if saved['focus']:
        expect(source).to_be_focused()
    visible(source)
    position = p.evaluate('()=>scrollY')
    assert abs(saved['y']-position)<=2, (name,key,saved,position)
    return position


def money(p, method, name, team):
    move(p,'go15:Geld:'+name)
    correct_page(p,'Geld',name)
    if name == 'Overzicht':
        detail = p.locator('details.explain49')
        expect(detail).to_have_js_property('open',False)
        press(p,'reserve346',method)
        expect(detail).to_have_js_property('open',True)
        header = detail.locator('summary')
        expect(header).to_be_focused()
        top = visible(header)
        expect(detail.locator('.moneyrow').first).to_contain_text('Clubkas')
        print(p.viewport_size['width'],method,'reserveringen open met focus op y',top,flush=True)
    origin = press(p,'financial14',method)
    correct_page(p,'Geld','Verslagen')
    report = p.locator('.report16 .cap16')
    expect(report.locator('h1')).to_have_text(team['name'])
    expect(report).to_contain_text('Huidige kas')
    start = press(p,'boardroom',method)
    correct_page(p,'Geld','Contracten')
    contracts = p.locator('.pages15 [data-sq-page="Contracten"]')
    expect(contracts).to_be_visible()
    expect(contracts).to_contain_text(team['roster'][0]['name'])
    report_y = back(p,method,'Verslagen','boardroom',start)
    expect(report.locator('h1')).to_have_text(team['name'])
    origin_y = back(p,method,name,'financial14',origin)
    if name == 'Overzicht':
        expect(detail).to_have_js_property('open',True)
    print(p.viewport_size['width'],method,name,'→ Verslagen → Contracten → Verslagen →',name,
          'scrollposities',report_y,origin_y,'focus',start['focus'],origin['focus'],flush=True)


def run():
    digest = sha256(ZIP.read_bytes()).hexdigest()
    print('ZIP',digest,flush=True)
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        folder = Path(temp)
        fixtures(ZIP,folder)
        team = json.loads((folder/'office.json').read_text())['w']['teams']['c0']
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width,height in [(320,568),(390,844)]:
                with install(browser,ZIP,touch=True) as p:
                    p.emulate_media(reduced_motion='reduce')
                    import_fixture(p,folder,'office',width)
                    p.set_viewport_size(dict(width=width,height=height))
                    expect(p.locator('#toast')).to_be_hidden(timeout=12000)
                    p.evaluate('document.fonts.ready')
                    for method in ('tik','Enter','Space'):
                        focus_board(p,method)
                        for page in ('Overzicht','Boekhouding','Prognose'):
                            money(p,method,page,team)
        finally:
            browser.close()
    assert sha256(ZIP.read_bytes()).hexdigest()==digest
    print('OK · toetsenbord en aanraking op beide breedtes')


if __name__ == '__main__':
    run()
