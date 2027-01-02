"""De bal of een tegenstander aanraken mag ook na een eerdere selectie geen schot starten."""
from pathlib import Path
from sys import argv
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,begin_match,pitch,Touch,match_record,monitor_audio

def play(p):
    p.set_default_timeout(12000)
    p.set_viewport_size(dict(width=320,height=568))
    monitor_audio(p)
    begin_match(p,'training')
    p.evaluate("()=>{window.logs=[];for(const k of ['pointerdown','pointerup','touchend','click'])document.addEventListener(k,e=>logs.push([k,e.target.closest('[data-act]')?.dataset.act||e.target.id]),true)}")
    t=Touch(p)
    profile=p.locator('#info [data-act="profile22"]')
    power=p.locator('#pvalue')
    for w,h in [(320,568),(568,320),(390,844),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_function("()=>(document.querySelector('#arena22').dataset.dock==='portrait')===(innerWidth<innerHeight)")
        f=pitch(p)
        for start in [(605,248),(575,146)]:
            p.touchscreen.tap(*f(475,248))
            expect(profile).to_be_visible()
            t.send('Start',f(*start))
            t.send('Move',f(start[0]-140,start[1]))
            observed=power.inner_text()
            t.send('Cancel')
            assert observed=='–',(w,start,observed)
            p.touchscreen.tap(*f(370,398))
        for d in (24,160):
            t.send('Start',f(475,248))
            t.send('Move',f(475-d,248))
            value=power.inner_text()
            assert value.endswith('%')
            n=float(value[:-1].replace(',','.'))
            if d==24:assert 0<n<10
            else:assert n==100
            t.send('Move',f(475,248))
            expect(power).to_have_text('–')
            t.send('End')
            expect(profile).to_have_count(0)
        for scene,start in [('hoek',(72,417)),('schuin',(679,67)),('direct',(475,248))]:
            act(p,'labreset')
            try:expect(p.locator('#sheet[open]')).to_be_visible(timeout=2000)
            except Exception:
                print(w,scene,p.evaluate('logs.slice(-12)'),flush=True)
                raise
            act(p,'scenario:'+scene)
            expect(p.locator('#board')).to_be_visible()
            # Select at the edge, pull in the open centre. No finger has to
            # pass the boundary to reach full power in either direction.
            f=pitch(p)
            p.touchscreen.tap(*f(*start))
            expect(profile).to_be_visible()
            t.send('Start',f(415,232))
            t.send('Move',f(415+(160 if scene=='hoek' else -160),232))
            expect(power).to_have_text('100%')
            t.send('Move',f(415,232))
            t.send('End')
            expect(profile).to_have_count(0)
            assert p.evaluate("!samples.played.includes('shot')")
        print(w,h,'bal, tegenstander, tik en volle kracht zonder spookschot',flush=True)
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('[data-act=resumelab]').first).to_be_visible()
    m=match_record(p,key='match/training')
    assert m['phase']=='aim' and m['count']==0 and m['turn']==0
    assert sum(m['stats'][0])==sum(m['stats'][1])==0
    assert p.reload().from_service_worker
    monitor_audio(p)
    act(p,'resumelab')
    expect(p.locator('#board')).to_be_visible()
    f=pitch(p)
    t.send('Start',f(475,248))
    t.send('Move',f(315,248))
    expect(power).to_have_text('100%')
    t.send('End')
    act(p,'pause')
    saved=match_record(p,key='match/training')
    assert saved['phase']=='rolling' or saved['count']==1
    assert saved['count']<=1
    assert p.evaluate("samples.played.filter(k=>k==='shot').length")==1
    print('geluiden',p.evaluate('samples.played.slice(-6)'),flush=True)
    print('Hervat en één bewuste uithaal',saved['phase'],saved['count'],flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,Path(argv[1]) if len(argv)>1 else ZIP,touch=True) as page:play(page)
        browser.close()
