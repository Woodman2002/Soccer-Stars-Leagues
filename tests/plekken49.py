"""Herstel een oud plan en stel de precieze positie in op de geïnstalleerde site."""
from shutil import which
from subprocess import check_output
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,Touch,center

def bad_plan():
    return check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
const {core_formations:F,core_random:R}=await engine();
const form=structuredClone(F.forms.Breed);
form[2]=form[0];
const buf=Buffer.alloc(80);
form.flat().forEach((v,i)=>buf.writeDoubleBE(v,8*i));
const body='band.'+buf.toString('base64url');
console.log('SSL2.'+body+'.'+R.hash(body).toString(16).padStart(8,'0'));
"""],text=True).strip()

def trial(p,code):
    p.set_default_timeout(12000)
    get=p.locator
    act(p,'tacticsLab')
    get('#labRead').tap()
    get('#labCode').fill(code)
    get('#labOpen').tap()
    expect(get('.labRoom [role=alert]')).to_contain_text('plek 3')
    get('#labCode').fill(code+'x')
    expect(get('#labRepair')).to_have_count(0)
    get('#labOpen').tap()
    expect(get('#labRepair')).to_have_count(0)
    get('#labCode').fill(code)
    get('#labOpen').tap()
    get('#labRepair').tap()
    expect(get('#labStatus')).to_contain_text('plek 3')
    expect(get('#labIdea')).to_have_value('band')
    assert not p.evaluate("localStorage.getItem('ssl.shapes.v1')")
    pitch=get('#labPitch')
    buttons=get('#labTools')
    get('#labTools summary').tap()
    def positions():
        return get('#labPitch [data-slot]').evaluate_all('a=>a.map(e=>[parseFloat(e.style.left)/200,parseFloat(e.style.top)/100])')
    def key(k):
        return buttons.locator('[data-edit17='+k+']')
    start=positions()
    assert start[0]==[.14,.47] and start[1]==[.27,.14] and start[3:]==[[.45,.29],[.43,.68]]
    touch=Touch(p)
    for w,h in [(320,568),(568,320),(390,844),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        disc=get('#labPitch [data-slot="1"]')
        disc.tap()
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        key('right').tap()
        now=positions()
        assert now[:1]+now[2:]==start[:1]+start[2:]
        delta=[(now[1][k]-start[1][k])*[840,480][k] for k in [0,1]]
        expected=[0,1] if h>w else [1,0]
        assert all(abs(a-b)<.001 for a,b in zip(delta,expected)),(w,delta)
        key('undo').tap()
        assert positions()==start
        key('up').tap()
        now=positions()
        assert now[1][0] > start[1][0] if h>w else now[1][1]<start[1][1]
        key('reset').tap()
        assert positions()==start
        key('undo').tap()
        assert positions()==now
        key('undo').tap()
        assert positions()==start
        disc.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        rect=pitch.bounding_box()
        xy=center(disc)
        dx,dy=(.1*rect['width'],0) if h>w else (0,.1*rect['height'])
        dest=(xy[0]+dx,xy[1]+dy)
        assert xy[1]>0 and dest[1]<h,(xy,dest)
        scroll=get('#sheet').evaluate('e=>[e.scrollTop,document.scrollingElement.scrollTop]')
        touch.drag(xy,dest)
        assert positions()!=start
        assert scroll==get('#sheet').evaluate('e=>[e.scrollTop,document.scrollingElement.scrollTop]')
        key('undo').tap()
        assert positions()==start
        disc.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        xy=center(disc)
        touch.drag(xy,(xy[0]+dx,xy[1]+dy),'Cancel')
        assert positions()==start
        touch.send('Start',xy)
        touch.send('Move',(xy[0]+dx,xy[1]+dy))
        expect(pitch.locator('.moving')).to_have_count(1)
        p.evaluate("window.dispatchEvent(new Event('blur'))")
        touch.send('End')
        expect(pitch.locator('.moving')).to_have_count(0)
        assert positions()==start,('na focusverlies',positions(),start)
        print(w,h,'één stap, ongedaan, herstellen, slepen en afbreken',flush=True)
    get('#labTitle').fill('Hersteld')
    get('#labSave').tap()
    expect(get('.labList')).to_contain_text('Hersteld')
    assert p.reload().from_service_worker
    act(p,'tacticsLab')
    get('.labList button',has_text='Hersteld').tap()
    assert positions()==start
    print('Herstel pas na keuze opgeslagen, alle vijf plekken na herladen gelijk.')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:trial(page,bad_plan())
        finally:
            browser.close()
