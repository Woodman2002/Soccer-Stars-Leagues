"""Controleer twee identiek begonnen carrières bij ongeldige inleg en tussentijds bewaren."""
from pathlib import Path
from shutil import which
from hashlib import sha256
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
import coach_upgrade
from startkeuzes346 import start,select,tap,seed_next_draw,reopen
from eigenclub346 import step,jump,values,stored
from terugroute49 import android
ZIP=coach_upgrade.ZIP
archive_hash=sha256(ZIP.read_bytes()).hexdigest()

def trial(p,folder):
    p.set_default_timeout(30000)
    expect.set_options(timeout=12000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=660))
    def create():
        start(p)
        select(p,'psv','c0')
        seed_next_draw(p,13)
        tap(p,'newcareer')
        tap(p,'ct34:sign:c0')
        expect(p.locator('.bar15')).to_contain_text('PSV')
        return p.evaluate("JSON.parse(localStorage.getItem('ssl.backup.active')).id")
    def found():
        tap(p,'tab:Menu')
        tap(p,'go15:Eigendom:')
        tap(p,'go15:Eigendom:Oprichten')
    def assert_clear():
        expect(p.locator('#sheet[open]')).to_have_count(0)
        expect(p.locator('[data-act="own21:found"]')).to_have_count(0)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    def read(label):
        tap(p,'tab:Overzicht')
        w=coach_upgrade.export(p,folder/f'{label}.json.gz')
        assert w['seed']==13 and w['teams']['c0']['boss20']['id']=='me'
        assert len(w['teams'])==272 and not w.get('owner21',{}).get('foundings')
        assert not [r for r in w.get('owner21',{}).get('book',[]) if r.get('what')=='Oprichting']
        return {k:w.get(k) for k in ['id','seed','club','year','day','private21','fixtures','history','teams']}
    def goal():
        expect(p.locator('.saveCard10')).to_contain_text('Eigen club')
        expect(p.locator('.saveCard10')).to_contain_text('450.000')
    a=create()
    before=read('start')
    assert before['id']==a and not before['private21'].get('goal10')
    print('Start met PSV, S1 seed 13, privé',before['private21']['cash'],'clubs',len(before['teams']),flush=True)
    found()
    step(p,1)
    expect(p.locator('#step30-1 .warning22')).to_contain_text('Je kunt je club al ontwerpen')
    p.fill('#ownPlace21','Breda')
    jump(p,2)
    p.fill('#ownName21','Sportclub de Kade')
    p.fill('#ownShort21','SDK')
    jump(p,3)
    p.fill('#ownStadium21','Het Kadepark')
    jump(p,4)
    review=p.locator('[data-act="own21:review22"]')
    cap=p.locator('#ownCapital21')
    goalbtn=p.locator('[data-act="save10:budget"]')
    cap.fill('450000')
    expect(review).to_be_disabled()
    expect(p.locator('#balance22 .warning22')).to_contain_text('Verlaag je inleg')
    goalbtn.tap()
    expect(p.locator('#balance22')).to_contain_text('Spaardoel · € 450.000')
    expect(p.locator('#toast')).to_contain_text('Spaardoel bewaard')
    p.locator('#draftSave30').tap()
    expect(p.locator('#draftStatus30')).to_contain_text('op dit toestel bewaard')
    saved=stored(p,a)
    assert saved['values']==values(p) and saved['step']==4
    for amount in ['', '-5000','0','205000','451001','500000.5','999999999999999999999']:
        cap.fill(amount)
        expect(review).to_be_disabled()
        expect(cap).to_be_focused()
        goalbtn.tap()
        expect(p.locator('#toast')).to_contain_text('Vul een hele inleg vanaf')
        expect(p.locator('#balance22')).to_contain_text('Spaardoel · € 450.000')
        assert stored(p,a)==saved
        assert_clear()
        print('Inleg geweigerd, spaardoel en ontwerp behouden',repr(amount),flush=True)
    cap.fill('451001')
    tap(p,'go15:Trainer:Vermogen')
    goal()
    tap(p,'save10:edit')
    for key,field,items in [('club','#extra10',['-1000','1001','10000.25','999999999999999999999','']),('cash','#euros10',['-1','0','1.2','999999999999999999999',''])]:
        el=p.locator(field)
        for val in items:
            el.fill(val)
            tap(p,'save10:'+key)
            expect(p.locator('#sheet[open]')).to_be_visible()
            assert el.evaluate("e=>!e.validity.valid && !!e.validationMessage"),(key,val)
            expect(el).to_have_value(val)
            goal()
        el.fill('3000')
        assert el.evaluate('e=>e.validity.valid')
        print('Ongeldige invoer',field,'geweigerd, gecorrigeerd en nog niet geboekt',flush=True)
    android(p)
    assert_clear()
    goal()
    android(p)
    step(p,4)
    expect(cap).to_have_value('451001')
    expect(review).to_be_disabled()
    assert stored(p,a)==saved
    print('Tweemaal browser-terug herstelt onbewaarde foute inleg en laat opgeslagen ontwerp intact',flush=True)
    reopen(p,1)
    p.set_viewport_size(dict(width=820,height=1180))
    tap(p,'load:'+a)
    found();step(p,4)
    assert values(p)==saved['values']
    expect(review).to_be_disabled()
    expect(p.locator('#balance22')).to_contain_text('Spaardoel · € 450.000')
    print('Offline hervat op 820, alleen opgeslagen invoer terug',flush=True)
    reopen(p,1)
    b=create()
    assert b!=a and not stored(p,b)
    found();step(p,1)
    copy=values(p)
    assert not copy['ownName21'] and not copy['ownPlace21'] and copy['ownCapital21']=='206000',copy
    jump(p,4)
    expect(p.locator('#balance22')).not_to_contain_text('Spaardoel')
    cap.fill('730000')
    goalbtn.tap()
    expect(p.locator('#balance22')).to_contain_text('Spaardoel · € 730.000')
    jump(p,2)
    p.fill('#ownName21','Club van de Tweede')
    p.locator('#draftSave30').tap()
    assert stored(p,b)['values']['ownName21']=='Club van de Tweede' and stored(p,a)==saved
    print('Tweede carrière met identieke club en seed heeft leeg formulier, eigen doel en eigen ontwerp',flush=True)
    reopen(p,2)
    p.locator('#saves summary').first.tap()
    p.locator('#saves [data-act="load:'+a+'"]').tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    found();step(p,4)
    expect(cap).to_have_value('450000')
    expect(p.locator('#balance22')).to_contain_text('Spaardoel · € 450.000')
    assert values(p)==saved['values']
    after=read('einde')
    assert after['private21'].pop('goal10')=={'kind':'club','extra':244}
    assert before==after, [k for k in before if before[k]!=after[k]]
    print('Eerste loopbaan behouden, twee echte exports gelijk voor saldo, boekingen, contract, clubs, wedstrijden, historie en speldatum. Enig verschil binnen die gegevens is het gekozen spaardoel.',flush=True)

assert sha256(ZIP.read_bytes()).hexdigest()==archive_hash
print('SHA-256',archive_hash,flush=True)
with TemporaryDirectory() as tmp,sync_playwright() as pw:
    folder=Path(tmp)
    browser=pw.chromium.launch(executable_path=which('chromium'))
    try:
        with coach_upgrade.install(browser,ZIP,touch=True) as page:
            try:trial(page,folder)
            except Exception:
                print(page.locator('body').inner_text()[-1600:],flush=True)
                raise
    finally:browser.close()
assert sha256(ZIP.read_bytes()).hexdigest()==archive_hash
print('PASS; ZIP ongewijzigd.')
