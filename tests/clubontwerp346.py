"""Ontwerp, foutcorrectie en eerste balans van een eigen club op mobiel en tablet."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from owner_office import fixtures,import_fixture
from coach_upgrade import install,export,ZIP
from facilities import tap

def check(p,folder,shots):
    def size(width):
        p.set_viewport_size(dict(width=width,height={320:640,384:832,820:1180,1180:820}[width]))
        p.evaluate("""async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}""")

    def picture(name,focus=None):
        expect(p.locator('#toast')).to_be_hidden(timeout=12000)
        for width in (320,384,820,1180):
            size(width)
            p.evaluate('scrollTo(0,0)')
            if focus:
                p.locator(focus).evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            assert p.evaluate("document.documentElement.scrollWidth-innerWidth")<=1,(name,width)
            assert not p.locator('#sheet[open],#found22 :is(.kitOptions346,.panel,.item15,#clubDraft346)').evaluate_all(
              'els=>els.some(e=>e.clientWidth>0&&e.scrollWidth-e.clientWidth>2)'),(name,width)
            if shots:
                p.screenshot(path=shots/f'{name}-{width}.jpg',animations='disabled',quality=92)
        print(name,flush=True)
        size(384)

    def step(n):
        p.locator('.steps30 [data-step30="'+str(n)+'"]').tap()
        expect(p.locator('#step30-'+str(n))).to_be_visible()

    def colour(key,value):
        p.locator('#own'+key+'21').evaluate("""(e,v)=>{
         e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))
        }""",value)

    def design(key,n):
        group=p.locator('[data-options="'+key+'"]')
        buttons=group.locator('button')
        expect(buttons).to_have_count(5)
        for index in range(5):
            item=buttons.nth(index)
            item.tap()
            expect(group.locator('[aria-pressed=true]')).to_have_count(1)
            expect(item).to_have_attribute('aria-pressed','true')
            expect(p.locator('#own'+key+'21')).to_have_value(item.get_attribute('data-design'))
            src=item.locator('img').get_attribute('src')
            assert src.startswith('data:image/svg+xml,')
            expect(p.locator('#preview22 figure img').nth(n)).to_have_attribute('src',src)
            assert item.locator('img').evaluate("async img=>{await img.decode();return img.naturalWidth>0}")
        buttons.nth([1,3,2][n]).tap()

    def refusal(field,why):
        step(4)
        tap(p,'own21:review22')
        expect(p.locator('#sheet')).not_to_be_visible()
        expect(p.locator('#foundError346')).to_contain_text(why)
        target=p.locator('#own'+field+'21')
        expect(target).to_be_focused()
        expect(p.locator('#foundError346')).to_be_in_viewport(ratio=.99)
        expect(target).to_be_in_viewport(ratio=.99)
        expect(target).to_have_attribute('aria-describedby','foundError346')

    import_fixture(p,folder,'form',384)
    tap(p,'go15:Eigendom:Oprichten')
    expect(p.locator('#step30-1')).to_contain_text('206.000')
    p.fill('#ownPlace21','Haarlem')
    picture('Vestiging')
    step(2)
    p.fill('#ownName21','Sportclub Vogelenzang')
    p.fill('#ownShort21','scv')
    shields=set()
    for shape in ('Schild','Ruit','Rond'):
        p.select_option('#ownShape21',shape)
        shields.add(p.locator('#preview22 figure img').first.get_attribute('src'))
    assert len(shields)==3
    colour('Colour','#136637')
    colour('Trim','#feda32')
    colour('Away','#f2f6ec')
    colour('AwayTrim','#136637')
    design('Mark',0)
    design('Pattern',1)
    design('AwayPattern',2)
    p.locator('#ownShort21').blur()
    expect(p.locator('#preview22')).to_contain_text('SCV')
    picture('Identiteit')
    picture('Tenues','.kitOptions346[data-options=Pattern]')
    colours="""e=>['--ssl-club','--ssl-trim'].map(k=>getComputedStyle(e).getPropertyValue(k).trim())"""
    theme=['#136637','#feda32']
    assert p.locator('#found22').evaluate(colours)==theme
    step(3)
    p.fill('#ownStadium21','Sportpark Duinzicht')
    picture('Thuisbasis')
    step(4)
    review=p.locator('[data-act="own21:review22"]')
    for amount,reason in [('205000','tekort voor oprichting'),('206001','veelvoud van'),('8201000','Verlaag je inleg')]:
        p.fill('#ownCapital21',amount)
        expect(review).to_be_disabled()
        expect(p.locator('#balance22 .warning22')).to_contain_text(reason)
    p.fill('#ownCapital21','206000')
    expect(review).to_be_enabled()
    expect(p.locator('#balance22 .opening346.negative')).to_have_count(1)
    assert p.locator('#balance22 .opening346.negative').evaluate(
        "e=>getComputedStyle(e).color==='rgb(255, 152, 138)'")
    p.fill('#ownCapital21','2000000')
    step(1)
    p.fill('#ownPlace21','?')
    refusal('Place','plaats en stadionnaam')
    p.fill('#ownPlace21','Haarlem')
    step(3)
    p.fill('#ownStadium21','')
    refusal('Stadium','plaats en stadionnaam')
    p.fill('#ownStadium21','Sportpark Duinzicht')
    step(2)
    p.fill('#ownName21','psv')
    refusal('Name','unieke naam')
    p.fill('#ownName21','Sportclub Vogelenzang')
    p.fill('#ownShort21','x!')
    refusal('Short','afkorting')
    p.fill('#ownShort21','scv')
    colour('Trim','#136637')
    refusal('Trim','verschillende clubkleuren')
    colour('Trim','#feda32')
    colour('AwayTrim','#f2f6ec')
    refusal('AwayTrim','afwijkende accentkleur')
    colour('AwayTrim','#136637')
    expect(p.locator('#foundError346')).not_to_be_visible()
    expect(p.locator('#found22 [aria-invalid]')).to_have_count(0)
    expect(p.locator('[aria-describedby="foundError346"]')).to_have_count(0)
    designs=p.locator('#preview22 figure img').evaluate_all("aa=>aa.map(e=>e.src)")
    step(4)
    for amount in ['8.200.000','6.200.000','1.794.000']:
        expect(p.locator('#balance22')).to_contain_text(amount)
    picture('Begroting')
    tap(p,'own21:review22')
    sheet=p.locator('#sheet')
    assert sheet.evaluate(colours)==theme
    assert sheet.locator('figure img').evaluate_all("aa=>aa.map(e=>e.src)")==designs
    picture('Controle')
    sheet.locator('.actions [data-act="close"]').tap()
    expect(p.locator('#ownCapital21')).to_have_value('2000000')
    tap(p,'own21:review22')
    tap(p,'own21:found')
    expect(sheet).to_contain_text('Je club is opgericht',timeout=30000)
    expect(sheet).to_contain_text('1.794.000')
    picture('Welkom')
    sheet.locator('button.primary').tap()
    expect(p.locator('.oaBanner42')).to_contain_text('Sportclub Vogelenzang')
    assert p.locator('.bar15').evaluate(colours)==theme
    shirts=p.locator('.oaShirts42 img')
    assert shirts.evaluate_all("aa=>aa.map(e=>e.src)")==designs[1:]
    picture('Mijn-club')
    tap(p,'tab:Overzicht')
    w=export(p,folder/'opgericht.gz')
    t=w['teams'][w['owner21']['active']]
    assert len(w['teams'])==273 and len(w['owner21']['foundings'])==1
    assert t['short']=='SCV' and not t['roster']
    assert t['cash']==1794 and w['private21']['cash']==6200
    f=t['founded21']
    assert t['cash']==2000-sum(f['fees'].values())
    assert [f[k] for k in ('colour','trim','mark','pattern','awayPattern42')]==theme+['Kroon','Diagonaal','Helften']
    assert p.reload().from_service_worker
    tap(p,'load:'+w['id'])
    tap(p,'tab:Menu')
    tap(p,'go15:Eigendom:')
    expect(p.locator('.oaBanner42')).to_contain_text('Sportclub Vogelenzang')
    assert p.locator('.bar15').evaluate(colours)==theme
    assert p.locator('.oaBanner42 img.crest').first.get_attribute('src')==designs[0]
    assert shirts.evaluate_all("aa=>aa.map(e=>e.src)")==designs[1:]
    print('3 schildvormen, 15 ontwerpkeuzes, 6 veldfouten, 3 ongeldige bedragen en openingskas gecontroleerd. Offline herladen met hetzelfde logo en palet.')

def run(archive,shots):
    if shots:shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        folder=Path(temp)
        fixtures(archive,folder)
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(b,archive,touch=True) as p:
                p.set_default_timeout(20000)
                p.emulate_media(reduced_motion='reduce')
                check(p,folder,shots)
        finally:b.close()

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    run(opt.archive,opt.shots)
