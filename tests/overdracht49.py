"""Eerste vinger blijft staan. Eén synthetische pointerup bij twee echte Chromium-contacten."""
from math import pi
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install, ZIP
from schotmeting import visit,value
from mobile import Touch

def run(page):
    page.emulate_media(reduced_motion='reduce')
    visit(page)
    pad=page.locator('#aimPad')
    pad.evaluate("""e=>{window.contacts=[];e.addEventListener('pointerdown',a=>contacts.push(a.pointerId),true)}""")
    # Chromium's CDP touchEnd ends all contacts together. Deliver one lift to
    # the handler, then move the other finger before the actual end event.
    def lift():
        pad.evaluate("""e=>e.dispatchEvent(new PointerEvent('pointerup',{
            pointerId:contacts.at(-1),pointerType:'touch',bubbles:true}))""")
    t=Touch(page)
    n=0
    for w,h in [(320,568),(390,844),(844,390),(568,320)]:
        page.set_viewport_size(dict(width=w,height=h))
        pad.scroll_into_view_if_needed()
        page.wait_for_timeout(240)
        box=pad.bounding_box()
        def point(dx,dy):
            return box['x']+box['width']*(.5+dx/516),box['y']+box['height']*(.5+dy/516)
        def aim():
            # Dispatch of touchMove can precede its coalesced pointermove.
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))")
            return page.locator('#aimPreview').inner_text()
        p=point(0,0)
        for alternate in [True,False]:
            assert 0<p[0]<w and 0<p[1]<h
            t.send('Start',p)
            if alternate:
                q=point(20,0)
                t.send('Start',p,point(140,0))
                t.send('Move',p,q)
                drift=point(0,2.4)
                angle=0
            else:
                q=point(0,128)
                t.send('Move',point(-35,0))
                t.send('Start',point(-35,0),point(90,0))
                t.send('Move',point(-35,0),point(0,90))
                t.send('Move',point(-35,0),q)
                drift=point(-35,2.4)
                angle=pi/2
            before=aim()
            assert '%' in before
            lift()
            t.send('Move',drift,q)
            after=aim()
            assert before==after,(w,h,alternate,before,after)
            t.send('End')
            n+=1
            expect(page.locator('#aimCount')).to_contain_text(f'{n+1} van 50')
            sample=value(page)
            assert len(sample)==n and abs(sample[-1]['angle']-angle)<.00001,sample[-1]
            print(w,h,alternate,before,after,round(sample[-1]['angle'],6),flush=True)
        for actor in ['mouse','touch']:
            tail=point(-90,0)
            if actor=='mouse':
                page.mouse.move(*p)
                page.mouse.down()
                page.mouse.move(*tail,steps=6)
                page.mouse.up()
            else:t.drag(p,tail)
            n+=1
            sample=value(page)
            x=sample[-1]
            assert x['input']==actor and len(sample)==n
            assert abs(x['angle'])<.025 and abs(x['power']-(.035+.965*(90-22)/131))<.018,x
            print(w,h,actor,x['angle'],x['power'],flush=True)
        # Releasing after retreat or pointer cancellation costs no attempt.
        t.send('Start',p)
        t.send('Move',point(-140,0))
        t.send('Move',p)
        t.send('End')
        t.drag(p,point(0,95),'Cancel')
        assert len(value(page))==n

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,Path(argv[1]) if len(argv)>1 else ZIP,touch=True) as page:
            run(page)
        browser.close()
