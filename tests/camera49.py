"""Controleer de echte opname en raakvlakken van het spel, ook na paginabevriezing."""
from shutil import which
from time import sleep,monotonic
from contextlib import contextmanager
from pathlib import Path
from subprocess import Popen,DEVNULL
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from os import environ
from app38 import serve,ready
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from mobile import act,begin_match,match_record,pitch,Touch,seed_next_draw
from scorebord49 import stable

@contextmanager
def tabbed(pw):
    # Playwright's ordinary new_context forces every tab into the foreground.
    # Run a dedicated temporary Chromium with the normal tab lifecycle instead.
    with TemporaryDirectory(dir=DIST) as directory:
        temp=Path(directory).resolve()
        user,site=temp/'profile',temp/'site'
        with ZipFile(ZIP) as z:z.extractall(site)
        env={**environ,'HOME':str(temp),'XDG_CONFIG_HOME':str(temp/'config'),'XDG_DATA_HOME':str(temp/'data')}
        args=[which('chromium'),'--headless','--no-sandbox','--disable-background-networking',
              '--no-first-run','--disable-default-apps','--mute-audio',f'--user-data-dir={user}',
              '--remote-debugging-port=0','about:blank']
        with serve(site) as url,Popen(args,env=env,stdout=DEVNULL,stderr=DEVNULL) as process:
            try:
                port=user/'DevToolsActivePort'
                deadline=monotonic()+30
                while not port.exists() and process.poll() is None and monotonic()<deadline:sleep(.15)
                browser=pw.chromium.connect_over_cdp('http://127.0.0.1:'+port.read_text().splitlines()[0],no_defaults=True)
                c=browser.contexts[0]
                page=c.pages[0]
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                c.new_cdp_session(page).send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':5})
                page.set_viewport_size(dict(width=390,height=844))
                page.goto(url)
                ready(page)
                c.set_offline(True)
                assert page.reload().from_service_worker
                yield page
                assert not errors,errors
                browser.close()
            finally:
                process.terminate()
                process.wait(timeout=20)

def monitor(p):
    p.evaluate("""()=>{
     const c=document.querySelector('#board');
     window.camera49={resizes:[],frames:0,hidden:[],moving:[],errors:[]};
     const track=camera49;
     document.addEventListener('visibilitychange',()=>track.hidden.push(document.hidden));
     const snap=()=>{
       const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);
       if(!r.width||document.hidden)return;
       const t=c.getContext('2d').getTransform(),pen=document.querySelector('#app').dataset.pen21;
       const values=[r.x,r.y,r.width,r.height,c.width,c.height,t.a,t.b,t.c,t.d,t.e,t.f];
       track.frames++;
       const wrong=Math.round(r.width*d)!==c.width||Math.round(r.height*d)!==c.height;
       if(wrong)track.errors.push([pen,values]);
       const key=values.map(x=>+x.toFixed(5)).join('/');
       if(track.previous!==key)track.moving.push([pen||document.querySelector('#turn').innerText,key]);
       track.previous=key;
       return values;
     };
     const record=()=>{if(c.isConnected){snap();requestAnimationFrame(record)}};
     new ResizeObserver(()=>{track.resizes.push(snap())}).observe(c);
     record();
    }""")

def results(p,name):
    stable(p)
    r=p.evaluate('camera49')
    print(name,r['frames'],'beelden',r['hidden'],'bewegende camera',r['moving'][:8],'schaalfouten',r['errors'][:3],flush=True)
    return r

def freeze(p,touch):
    second=p.context.new_page()
    second.bring_to_front()
    p.wait_for_function('document.hidden',polling=50)
    touch.cdp.send('Page.setWebLifecycleState',{'state':'frozen'})
    sleep(.4)
    touch.cdp.send('Page.setWebLifecycleState',{'state':'active'})
    p.bring_to_front()
    second.close()
    stable(p)

def penalty(browser):
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(25000)
        p.set_viewport_size(dict(width=320,height=568))
        seed_next_draw(p,0)
        act(p,'setup:local')
        p.select_option('#dueltype','pen')
        seed_next_draw(p,123)
        act(p,'newfree')
        act(p,'pen:order')
        act(p,'pen:order')
        touch=Touch(p)
        for i in range(2):
            act(p,'pen:commit')
            act(p,'pen:ready')
            expect(p.locator('#app')).to_have_attribute('data-pen21','aim')
            stable(p)
            if i==0: monitor(p)
            p.evaluate('camera49.moving=[];camera49.previous=null')
            for w,h in ([(320,568),(568,320),(390,844)] if not i else [(390,844),(844,390),(320,568)]):
                p.set_viewport_size(dict(width=w,height=h))
                stable(p)
                p.screenshot(path=DIST/f'stip-{i}-{w}.png')
            rotation=results(p,'stip draai '+str(i))
            p.evaluate("camera49.moving=[];camera49.previous=null")
            # The penalty camera always aims up for the taker. Axis through
            # the penalty spot and centre of the goal, for either team.
            x,y,scale=p.evaluate("""()=>{
              const c=document.querySelector('#board'),b=c.getBoundingClientRect();
              return [b.x+b.width/2,b.y+b.height/2,Math.min(b.width/320,b.height/440)];
            }""")
            start=(x,y+92*scale)
            touch.send('Start',start)
            touch.send('Move',(x,y+184*scale))
            expect(p.locator('#penpower')).to_contain_text('%')
            touch.send('End')
            expect(p.locator('#app')).to_have_attribute('data-pen21','result')
            r=results(p,'strafschop '+str(i))
            assert len(r['moving'])==1,r['moving']
            assert not r['errors'] and not rotation['errors']
            if i==0:act(p,'pen:next')

def duel(pw):
    with tabbed(pw) as p:
        p.set_default_timeout(20000)
        p.set_viewport_size(dict(width=390,height=844))
        # This context has native tab focus and no Playwright touch override.
        # Menu navigation uses clicks, the field receives the CDP touch stream.
        def choose(page,action):
            page.locator(f'[data-act="{action}"]:visible').first.click()
        seed_next_draw(p,0)
        choose(p,'setup:local')
        p.select_option('#length','6')
        seed_next_draw(p,123)
        choose(p,'newfree')
        choose(p,'pause')
        choose(p,'exitlive')
        expect(p.locator('.landing31')).to_be_visible()
        match_record(p,'direct')
        choose(p,'resumefree')
        stable(p)
        monitor(p)
        touch=Touch(p)
        field=pitch(p)
        touch.send('Start',field(475,248))
        touch.send('Move',field(310,248))
        expect(p.locator('[data-act=profile22]')).to_be_visible()
        freeze(p,touch)
        touch.send('End')
        expect(p.locator('[data-act=profile22]')).to_have_count(0)
        expect(p.locator('#score')).to_have_text('0 – 0')
        after=results(p,'terug van achtergrond')
        assert after['hidden']==[True,False]
        touch.drag(field(475,248),field(295,248))
        expect(p.locator('#goalbanner')).to_be_visible()
        expect(p.locator('#score')).to_have_text('1 – 0')
        choose(p,'skipgoal')
        expect(p.locator('#goalbanner')).to_be_hidden()
        choose(p,'lineups')
        for i in [3,5]:p.locator(f'[data-inspect="{i}"]').click()
        choose(p,'swap:1')
        expect(p.locator('#matchtools .subs49')).to_have_text(['2','1'])
        r=results(p,'schot, doelpunt, aftrap en wissel')
        assert len(r['moving'])==1 and not r['errors']
        assert r['frames']>5

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            duel(pw)
            penalty(browser)
        finally:browser.close()
