"""Koude browsercache, warme offline start, eerste bediening en volledig tijdgestuurd duel."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from math import hypot
from os import getloadavg
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from time import monotonic
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler,DIST,ZIP
from mobile import Touch,begin_match,match_record,pitch,seed_next_draw,start_timing,monitor_audio
from coach_upgrade import click

def first(page,url,cold):
    start=monotonic()
    response=page.goto(url) if cold else page.reload()
    assert response.from_service_worker!=cold
    page.locator('.hero31').wait_for()
    menu=monotonic()
    page.locator('[data-act="setup:quick"]').tap()
    expect(page.locator('#length')).to_be_visible(timeout=30000)
    response=monotonic()
    click(page,'close')
    expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=120000)
    return dict(menu=round((menu-start)*1000),actie=round((response-menu)*1000),bruikbaar=round((response-start)*1000),
                offline=round((monotonic()-start)*1000),heap=page.evaluate('performance.memory?.usedJSHeapSize'))

def full(page,length):
    # A full match on the selected game clock. Read the stored positions
    # to aim each drag. Do not fast-forward or change the clock or state.
    touch=Touch(page)
    monitor_audio(page)
    seed_next_draw(page,123)
    click(page,'setup:quick')
    page.select_option('#length',str(length))
    seed_next_draw(page,123)
    click(page,'newfree')
    page.locator('#board').wait_for()
    start=monotonic()
    start_timing(page)
    half=attempts=0
    last=None
    while monotonic()-start<650:
        status=page.evaluate("""()=>({
           second:!!document.querySelector('[data-act=second]'),
           done:!!document.querySelector('[data-act=finish]'),
           me:document.body.dataset.possession==='human',
           modal:document.getElementById('sheet').open
        })""")
        if status['done']:break
        if status['modal']:
            raise AssertionError(page.locator('#sheet').inner_text()[:250])
        if status['second']:
            half+=1;click(page,'second')
        elif status['me']:
            m=match_record(page)
            if m and m['phase']=='aim' and m['turn']==0 and (m['half'],m['count'])!=last:
                last=m['half'],m['count']
                ball=m['board'][10]
                field=pitch(page)
                def delta(d):return ball['x']-d['x'],ball['y']-d['y']
                d=min(m['board'][:5],key=lambda d:hypot(*delta(d)))
                dx,dy=delta(d)
                scale=115/max(1,hypot(dx,dy))
                x=max(10,min(830,d['x']-scale*dx))
                y=max(10,min(470,d['y']-scale*dy))
                touch.drag(field(d['x'],d['y']),field(x,y))
                attempts+=1
        page.wait_for_timeout(140)
    else:raise AssertionError('Geen eindsignaal')
    gaps=sorted(page.evaluate("()=>{cancelAnimationFrame(timingHandle);return timings}"))
    audio=page.evaluate('window.samples.played')
    score=page.locator('#score').inner_text()
    assert len(gaps)>100 and half==1 and attempts>=2 and 'shot' in audio,(half,attempts,audio)
    click(page,'finish')
    expect(page.locator('#sheet')).to_contain_text('Eindstand')
    print(json.dumps(dict(duur=length,klokMs=round((monotonic()-start)*1000),score=score,helften=half+1,
        sleepbewegingen=attempts,geluiden=len(audio),frames=len(gaps),fps=round(len(gaps)*1000/sum(gaps),2),
        mediaan=round(gaps[len(gaps)//2],1),p95=round(gaps[int(.95*len(gaps))],1),
        max=round(gaps[-1],1),boven50=sum(t>50 for t in gaps),load=getloadavg()[0])),flush=True)

def fine(page):
    click(page,'close')
    begin_match(page,'training')
    finger=Touch(page)
    field=pitch(page)
    power=page.locator('#pvalue')
    start=field(475,248)
    pull=field(355,248)
    finger.send("Start",start)
    finger.send("Move",pull)
    expect(power).to_have_text("76%")
    finger.send("Start",pull,start)
    finger.send("Move",field(335,248),field(475,267))
    expect(power).to_have_text("76%")
    finger.send("Move",field(375,248),field(475,228))
    expect(power).to_have_text("76%")
    finger.send("Cancel")
    expect(power).to_have_text("–")
    click(page,'pause')
    click(page,'exitlive')
    assert page.reload().from_service_worker
    click(page,'resumelab')
    expect(page.locator('#board')).to_be_visible(timeout=30000)
    print(json.dumps(dict(oefenen='2 vingers',kracht=76,offline=True)),flush=True)

def measure(browser,site,build,index,length):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=site)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        context=browser.new_context(locale='nl-NL',viewport={'width':360,'height':780},device_scale_factor=3,has_touch=True,is_mobile=True)
        page=context.new_page()
        page.set_default_timeout(120000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        try:
            url=f'http://127.0.0.1:{server.server_port}/'
            cold=first(page,url,True)
            context.set_offline(True)
            warm=first(page,url,False)
            print(json.dumps(dict(build=build,ronde=index,koud=cold,warm=warm,load=getloadavg()[0])),flush=True)
            if length:
                full(page,length)
                fine(page)
            assert not errors,errors
        finally:
            context.close()
            server.shutdown()

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('vorige',type=Path)
    args.add_argument('--herhaal',type=int,default=3)
    args.add_argument('--duel',type=int,default=6)
    a=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-precise-memory-info'])
        try:
            for label,path in [('voor',a.vorige),('na',ZIP)]:
                with ZipFile(path) as z:z.extractall(Path(temp)/label)
            for i in range(a.herhaal):
                for label in (['na','voor'] if i%2 else ['voor','na']):
                    measure(browser,Path(temp)/label,label,i,a.duel if label=='na' and i==a.herhaal-1 else 0)
        finally:browser.close()
