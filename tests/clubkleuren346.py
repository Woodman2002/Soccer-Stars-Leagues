"""Controleer bij vier nieuwe aanstellingen de club, speler en navigatie in de Pages-export."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from facilities import install,ZIP,tap,seed_next_draw
from mobile import act
from schermen import CLIP

CLUBS=[
    ('c19',2,'Volendam','#f58a31','#11151b'),
    ('c16',2,'ADO Den Haag','#109160','#faca13'),
    ('c23',2,'Roda JC','#faca13','#11151b'),
    ('c2',0,'Ajax','#d2122f','#ffffff'),
]

def play(p,member,shots):
    club,division,name,primary,second=member
    p.set_default_timeout(25000)
    p.set_viewport_size(dict(width=412,height=915))
    p.emulate_media(reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    act(p,'setup:career')
    sheet=p.locator('#sheet')
    sheet.locator('[data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    sheet.locator('[data-act^="pickdivision:"]').nth(division).tap()
    act(p,'pickteam:'+club)
    seed_next_draw(p,23903)
    act(p,'newcareer')
    act(p,'ct34:sign:'+club)
    expect(p.locator('.bar15')).to_contain_text(name,timeout=45000)
    if p.locator('[data-act=guideSkip]').count():tap(p,'guideSkip')
    def snap(page):
        p.evaluate('document.fonts.ready')
        expect(p.locator('#toast')).to_be_hidden(timeout=12000)
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        assert not errors,errors
        assert p.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
        clipped=p.evaluate(CLIP)
        assert not clipped,(name,page,clipped[:3])
        if shots:
            p.screenshot(path=shots/f'{name}-{page}.png',animations='disabled')
    def kit(selector,a,b):
        values=p.locator(selector).evaluate_all("""(items,props)=>items.map(el=>props.map(k=>getComputedStyle(el).getPropertyValue('--'+k).trim().toLowerCase()))""",[a,b])
        assert values and all(x==[primary,second] for x in values),(name,values)
    snap('Overzicht')
    kit('.pages15,.bar15,.nav15','ssl-club','ssl-trim')
    assert '.webp' in p.locator('.bar15').evaluate("el=>getComputedStyle(el,'::before').backgroundImage")
    header=p.locator('.bar15 .homeClub345')
    expect(header).to_have_attribute('data-act','clubpage:'+club)
    header.tap()
    expect(sheet.locator('.dossier345')).to_have_attribute('data-club',club)
    kit('.dossier345','club','trim')
    snap('Club')
    tap(p,'close')
    tap(p,'tab:Menu')
    snap('Menu')
    kit('.pages15','ssl-club','ssl-trim')
    tap(p,'go15:Selectie:')
    snap('Selectie')
    line=p.locator('.own345 .line345').first
    ident=line.get_attribute('data-person345')
    line.tap()
    expect(sheet.locator('.passport344')).to_contain_text(name)
    kit('.identity344','kit','trim')
    assert 'radial-gradient' in sheet.locator('.identity344').evaluate("el=>getComputedStyle(el).backgroundImage")
    snap('Speler')
    sheet.locator('.inlineClub345').first.tap()
    expect(sheet.locator('.dossier345')).to_have_attribute('data-club',club)
    p.keyboard.press('Escape')
    expect(sheet.locator('.passport344')).to_contain_text(name)
    p.keyboard.press('Escape')
    expect(line).to_have_attribute('data-person345',ident)
    tap(p,'tab:Overzicht')
    p.locator('.inbox346 .section346').tap()
    expect(p.locator('#app')).to_have_attribute('data-hub','Inbox')
    tap(p,'back15')
    expect(p.locator('#app')).to_have_attribute('data-hub','Overzicht')
    assert not errors,errors
    print(name,primary,second,'club, spelersprofiel en inbox',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for club in CLUBS:
                with install(browser,ZIP,touch=True) as page:play(page,club,opt.shots)
        finally:browser.close()
