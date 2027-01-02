"""Toetsenbord, focus, uitklappen en terug bij de onderdelen van een clubscherm."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,click
from facilities import load
from lezen import LARGE

def test(p,shots):
    p.set_viewport_size(dict(width=320,height=568))
    p.emulate_media(reduced_motion='reduce')
    load(p,Path(__file__).parent/'beginstanden/23901.json.gz')
    p.set_default_timeout(45000)
    rail=p.locator('.rail15')
    button=p.locator('.expand15')
    results=[]
    for label,route in [('selectie',['tab:Selectie']),('transfers',['tab:Transfers']),
                        ('geld',['tab:Menu','go15:Geld:']),('historie',['tab:Menu','go15:Historie:'])]:
        for key in route:click(p,key)
        first=rail.locator('[aria-current=page]').inner_text()
        expect(p.locator('#toast')).not_to_be_visible(timeout=6500)
        for width,height in [(320,568),(390,844)]:
            p.set_viewport_size(dict(width=width,height=height))
            for scale in [1,2]:
                if scale==2:p.evaluate(LARGE)
                p.evaluate("async()=>{scrollTo(0,0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}")
                if not button.is_visible():
                    assert rail.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
                    if scale==2:p.evaluate('normal()')
                    continue
                expect(button).to_have_accessible_name('Alle onderdelen tonen')
                button.press('Enter')
                expect(button).to_have_attribute('aria-expanded','true')
                expect(button).to_have_accessible_name('Onderdelen inklappen')
                assert button.get_attribute('aria-controls')==rail.get_attribute('id')
                if shots:p.screenshot(path=shots/f'{label}-{width}-{scale}.png',animations='disabled')
                info=rail.evaluate("""e=>{
                  const list=[...e.querySelectorAll('button')],bad=list.filter(b=>{
                     const r=b.getBoundingClientRect();
                     return Math.min(r.width,r.height)<43.9||b.scrollWidth>b.clientWidth+1||
                         b.scrollHeight>b.clientHeight+1||r.right>innerWidth||r.left<0
                  });
                  return [list.length,bad.map(b=>b.innerText),document.documentElement.scrollWidth-innerWidth];
                }""")
                assert not info[1] and info[2]<=1,(label,width,scale,info)
                p.keyboard.press('Shift+Tab')
                active=rail.locator('button').last
                expect(active).to_be_focused()
                focus=active.evaluate("""async e=>{
                    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                    const b=e.getBoundingClientRect(),s=getComputedStyle(e);
                    return [e.matches(':focus-visible'),s.outlineStyle,parseFloat(s.outlineWidth),
                         e.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))];
                }""")
                assert focus[0] and focus[1]!='none' and focus[2]>=2 and focus[3],(label,width,scale,focus)
                p.keyboard.press('Escape')
                expect(button).to_have_attribute('aria-expanded','false')
                expect(button).to_be_focused()
                expect(rail.locator('[aria-current=page]')).to_have_text(first)
                print(label,width,scale,info,focus,flush=True)
                results.append(info[0])
                if scale==2:p.evaluate('normal()')
    assert len(results)>=8,results
    print(len(results),'uitklapbare weergaven,',sum(results),'onderdelen',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as p:test(p,opt.shots)
        finally:browser.close()
