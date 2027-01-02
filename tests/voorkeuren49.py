"""Instellingen uit één bron, in het geïnstalleerde spel en tijdens een beurt."""
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP

def check(p):
    p.set_default_timeout(12000)
    def btn(k):
        return p.locator('[data-act="'+k+'"]:visible').first
    def tap(k):
        btn(k).tap()
    def eq(k,label):
        expect(btn(k)).to_contain_text(label)
    def fit():
        assert not p.evaluate("""()=>[...document.querySelectorAll('#sheet,#deviceSettings,#deviceSettings button,#deviceSettings summary')]
         .some(e=>e.offsetWidth&&(e.scrollWidth>e.clientWidth+1||(e.matches('button,summary')&&Math.min(e.offsetHeight,e.offsetWidth)<44)))""")
    p.evaluate("""()=>{Object.assign(localStorage,{'ssl-sensitivity':'vreemd','ssl-sound':'?','ssl-terrace':'4','ssl-effects':'oud',
       'ssl-motion':'true','ssl-haptics':'true','ssl.backup.club1':'{"off":true}','ssl.lessons.v1':'{"page":2}', 'ssl.test':'ongemoeid'})}""")
    assert p.reload().from_service_worker
    tap('device')
    for k,label in [('sound','aan'),('effects','normaal'),('terrace','normaal'),('sensitivity','normaal'),('motion','systeem'),('haptics','uit')]:
        eq(k,label)
    p.locator('#deviceSettings summary').first.tap()
    for w,h in [(390,844),(320,568),(844,390),(1280,800)]:
        p.set_viewport_size(dict(width=w,height=h))
        fit()
    p.set_viewport_size(dict(width=320,height=568))
    for k in ('effects','terrace','terrace','motion','sensitivity','haptics','sound'):
        tap(k)
    eq('effects','uit')
    eq('terrace','zacht')
    tap('close')
    tap('setup:local')
    tap('newfree')
    tap('pause')
    snapshot=p.locator('.pauseScore21').inner_text()
    for k,label in [('sound','uit'),('effects','uit'),('terrace','zacht'),('sensitivity','hoog'),('motion','altijd'),('haptics','aan')]:
        eq(k,label)
    expect(p.locator('.deviceStatus')).to_contain_text('gedempt')
    tap('effects')
    assert p.evaluate("document.activeElement.dataset.act==='effects'")
    eq('effects','zacht')
    expect(p.locator('#sheet')).to_contain_text('Gepauzeerd')
    assert p.locator('.pauseScore21').inner_text()==snapshot
    fit()
    p.screenshot(path='dist/instellen-320.png')
    tap('exitlive')
    assert p.reload().from_service_worker
    tap('resumefree')
    tap('pause')
    for k,label in [('sound','uit'),('effects','zacht'),('terrace','zacht'),('sensitivity','hoog'),('motion','altijd'),('haptics','aan')]:
        eq(k,label)
    p.emulate_media(reduced_motion='reduce')
    p.locator('#deviceDefault summary').tap()
    tap('resetDevice')
    for k,label in [('sound','aan'),('effects','normaal'),('terrace','normaal'),('sensitivity','normaal'),('motion','systeem'),('haptics','uit')]:
        eq(k,label)
    assert p.evaluate("document.documentElement.classList.contains('quiet-motion')")
    status=p.locator('#deviceSettings .deviceStatus')
    expect(status).to_contain_text('Je apparaat beperkt beweging')
    p.emulate_media(reduced_motion='no-preference')
    expect(status).to_contain_text('Je apparaat staat beweging toe')
    assert not p.evaluate("document.documentElement.classList.contains('quiet-motion')")
    p.emulate_media(reduced_motion='reduce')
    expect(status).to_contain_text('Je apparaat beperkt beweging')
    assert p.evaluate("""()=>localStorage['ssl.backup.club1']==='{"off":true}'&&localStorage['ssl.lessons.v1']==='{"page":2}'&&localStorage['ssl.test']==='ongemoeid'""")
    tap('close')
    expect(btn('pause')).to_be_visible()
    tap('pause')
    tap('exitlive')
    p.add_init_script("""Object.defineProperty(navigator,'vibrate',{value:undefined});
        Object.defineProperty(window,'AudioContext',{value:undefined});
        Storage.prototype.setItem=()=>{throw new DOMException('vol','QuotaExceededError')}""")
    assert p.reload().from_service_worker
    tap('help')
    expect(p.locator('#deviceSettings')).to_be_visible()
    assert p.locator('[data-act=haptics]').count()==0
    tap('effects')
    eq('effects','uit')
    expect(p.locator('#toast')).to_contain_text('opgeslagen')
    tap('close')
    tap('resumefree')
    tap('pause')
    eq('effects','uit')
    tap('close')
    expect(btn('pause')).to_be_visible()
    print('Offlinestand, oude gegevens, geluidskanalen, herstel, hervatten, geen audio, geweigerde opslag en 4 schermmaten gecontroleerd')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox'])
        with install(browser,ZIP,touch=True) as page:
            check(page)
        browser.close()
