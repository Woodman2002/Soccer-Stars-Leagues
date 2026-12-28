"""Coordinates, selectable levels and turn clocks in the distributed browser bundle."""
from functools import partial
from http.server import ThreadingHTTPServer
import shutil
import tempfile
from threading import Thread
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from browser import Handler, DIST, ZIP
from mobile import act, seed_next_draw
from tempo import mobile_page


def run(browser, url, site):
    for setup in ('quick','training','local','career'):
        p,errors=mobile_page(browser,site,390,844)
        p.goto(url)
        seed_next_draw(p,0)
        act(p,'setup:'+setup)
        seed_next_draw(p,123)
        if setup=='career':
            assert not p.locator('#relaxed').count()
            p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
            p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
            act(p,'pickteam:c0')
            seed_next_draw(p,123)
            act(p,'newcareer')
            act(p,'ct34:sign:c0')
            expect(p.locator('.bar15')).to_contain_text('PSV',timeout=20000)
            act(p,'tab:Menu')
            act(p,'go15:Tactiek:')
            slots=p.locator('#formation [data-slot]')
            expect(slots).to_have_count(5)
            before=None
            for w,h in [(320,568),(390,844),(412,915),(844,390),(1280,800)]:
                p.set_viewport_size(dict(width=w,height=h))
                box=p.locator('#formation').bounding_box()
                ratio=8/7 if w<h else 7/8
                assert abs(box['width']/box['height']-ratio)<.002,(w,h,box)
                result=slots.evaluate_all("""nodes=>nodes.map(e=>{
                 const b=e.parentElement.getBoundingClientRect(),r=e.getBoundingClientRect();
                 const u=parseFloat(e.style.left)/100,v=parseFloat(e.style.top)/100;
                 return [u,v,(r.x+r.width/2-b.x)/b.width,(r.y+r.height/2-b.y)/b.height];
                })""")
                for u,v,x,y in result:
                    a,b=(v,1-u) if w<h else (u,v)
                    assert abs(a-x)<.002 and abs(b-y)<.002,(w,h,u,v,x,y)
                saved=[r[:2] for r in result]
                if before:assert saved==before
                before=saved
            print('Vier telefoonformaten en desktop, alle posities gelijk')
        else:
            expect(p.locator('#relaxed')).not_to_be_checked()
            if setup=='quick':
                for lv,text in [('club','clubtrainer'),('40','Lerend'),('52','Gevorderd'),('65','Ervaren'),('80','Sterk'),('92','Expert')]:
                    p.select_option('#level',lv)
                    expect(p.locator('#levelHelp')).to_contain_text(text)
                p.select_option('#dueltype','pen')
                expect(p.locator('#relaxed')).to_be_hidden()
                expect(p.locator('#level')).to_be_hidden()
                expect(p.locator('#sheet')).to_contain_text('Het leesniveau geldt alleen voor het veldspel.')
                p.select_option('#dueltype','match')
            p.locator('#relaxed').check()
            seed_next_draw(p,123)
            act(p,'newfree')
            expect(p.locator('#board')).to_be_visible()
            if setup=='training':
                act(p,'scenario:direct')
                x=p.evaluate('current().m.clock.elapsed')
                p.wait_for_timeout(250)
                assert p.evaluate('current().m.clock.elapsed')==x
            result=p.evaluate("""()=>[0,1].map(s=>{
             const m=current().m,copy=structuredClone(m);delete copy.relaxedAim;
             return [m.relaxedAim,clock.turnLimit(m,s),clock.turnLimit(copy,s)]
            })""")
            assert all(on and abs(a-1.5*b)<=1 for on,a,b in result),result
            print(setup,result)
        assert not errors,errors
        p.close()

if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        site = Path(temp)
        with ZipFile(ZIP) as z:
            z.extractall(site)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=site))
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        try:
            url = f"http://127.0.0.1:{server.server_port}/"
            run(browser, url, site)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
