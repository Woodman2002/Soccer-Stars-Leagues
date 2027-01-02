"""Toetsenbordroute met de namen die de toegankelijkheidsboom doorgeeft.

Dit gebruikt een echte offline installatie in Chromium. De test meet geen
uitspraak op een fysieke telefoon of begrip door een proefpersoon.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP

def check(p):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=568))
    session=p.context.new_cdp_session(p)
    session.send('Accessibility.enable')
    failures=[]
    def inspect(label,title,focus):
        p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        tree=session.send('Accessibility.getFullAXTree')['nodes']
        def name(n):return n.get('name',{}).get('value','')
        dialogs=[name(n) for n in tree if n.get('role',{}).get('value')=='dialog' and not n.get('ignored')]
        active=[name(n) for n in tree if any(prop['name']=='focused' and prop['value']['value'] for prop in n.get('properties',[])) and n.get('role',{}).get('value')!='RootWebArea']
        visible=p.evaluate("""()=>{
          const e=document.activeElement,r=e.getBoundingClientRect();
          return e!==document.body&&r.top>=0&&r.top<innerHeight&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        }""")
        print(label,dialogs,active,visible,flush=True)
        if dialogs!=([title] if title else []) or active!=[focus] or not visible:failures.append(label)
    def enter(key):
        target=p.locator('[data-act="'+key+'"]:visible').first
        target.focus()
        target.press('Enter')
        expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=20000)
    enter('setup:cup16')
    expect(p.locator('#sheet[open] h2')).to_have_text('Landentoernooi')
    inspect('openen','Landentoernooi','Sluiten')
    p.keyboard.press('Tab')
    inspect('eerstvolgende','Landentoernooi','WK')
    enter('pickcup:2')
    expect(p.locator('#sheet h3')).to_contain_text('Copa América')
    inspect('keuze','Landentoernooi','Copa América')
    expect(p.locator('[data-act="pickcup:2"]')).to_have_attribute('aria-pressed','true')
    p.keyboard.press('Escape')
    expect(p.locator('#sheet')).not_to_be_visible()
    inspect('terug',None,'Landentoernooi Speel voor je land')
    enter('setup:career')
    expect(p.locator('#sheet h2').first).to_have_text('Nieuwe carrière')
    inspect('carrière','Nieuwe carrière','Sluiten')
    p.keyboard.press('Enter')
    expect(p.locator('#sheet')).not_to_be_visible()
    inspect('sluiten',None,'Nieuwe carrière')
    assert not failures,failures

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--force-renderer-accessibility'])
        try:
            with install(browser,opt.archive,touch=True) as p:check(p)
        finally:browser.close()
