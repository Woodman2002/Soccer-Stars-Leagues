"""Tactiek op tablet, aanraakbediening, draaien, profiel en blijvende startopstelling.

Simuleert twee CSS-beeldmaten en echte touchgebaren in mobiele Chromium.
Dit is geen hardware- of Safari-proef. Optioneel --shots voor de veldbeelden.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, export, install
from mobile import Touch, act, center, seed_next_draw
from profielpad346 import part
from tactiek346 import FRAME, RENDER, check_pick
from terugroute49 import android

STAAND = (820, 1180)
LIGGEND = (1180, 820)
NAAM = 'Zuidtribune 5'


def size(page, dims):
    page.set_viewport_size(dict(width=dims[0], height=dims[1]))
    page.evaluate(FRAME)
    assert page.evaluate('[innerWidth,innerHeight]') == list(dims)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')


def start(page):
    act(page, 'setup:career')
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    page.locator('#sheet [data-act^="pickdivision:"]').nth(2).tap()
    act(page, 'pickteam:c23')
    seed_next_draw(page, 23903)
    act(page, 'newcareer')
    act(page, 'ct34:sign:c23')
    expect(page.locator('.bar15')).to_contain_text('Roda', timeout=45000)
    if page.locator('[data-act=guideSkip]').count():
        act(page, 'guideSkip')


def enter(page):
    act(page, 'tab:Menu')
    act(page, 'go15:Tactiek:')
    expect(page.locator('#coach22')).to_be_visible()
    expect(page.locator('#toast')).not_to_be_visible()
    page.evaluate(FRAME)


def renumber(page):
    # Gebruik de echte profielactie, zodat een vast volgnummer in de
    # opstellingseditor niet voor het rugnummer van de speler kan doorgaan.
    act(page,'tab:Selectie')
    reserve=page.locator('#app .line345[data-act="player:5"]')
    pid=reserve.get_attribute('data-person345')
    expect(reserve.locator('.sqShirt b')).not_to_have_text('99')
    reserve.tap()
    part(page,'Groep')
    page.select_option('#sqKit','99')
    act(page,'squad14:shirt:'+pid)
    expect(reserve.locator('.sqShirt b')).to_have_text('99')
    act(page,'tab:Overzicht')
    return pid


def state(page):
    names=page.locator('.person345 span').evaluate_all('xs=>xs.map(e=>e.title)')
    points=page.locator('#formation [data-slot]').evaluate_all(
        'xs=>xs.map(e=>[parseFloat(e.style.left)/200,parseFloat(e.style.top)/100])')
    assert len(names)>=7 and len(points)==5
    return names,points


def check(page):
    page.evaluate(FRAME)
    view=page.locator('#coach22').evaluate(RENDER)
    assert not view['fail'],(page.viewport_size,view['fail'])
    # De witte middenstip en de vrijebaanlijnen delen het speelveld. Een
    # algemene icoonmaat mag de laag niet naar een hoek verplaatsen.
    lane=page.locator('#formation').evaluate("""board=>{
        const svg=board.querySelector('.lanes33'),pitch=board.getBoundingClientRect();
        const lines=svg.getBoundingClientRect(),dots=[...board.querySelectorAll('.formdot')];
        const centre=e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
        const portrait=innerWidth<innerHeight;
        const target=portrait?[pitch.x+pitch.width/2,pitch.top]:[pitch.right,pitch.y+pitch.height/2];
        const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        const paths=[...svg.querySelectorAll('path')];
        const offset=path=>{
            const point=d=>{const p=path.getPointAtLength(d).matrixTransform(path.getScreenCTM());return [p.x,p.y]};
            return Math.max(gap(point(path.getTotalLength()),target),
                Math.min(...dots.map(d=>gap(centre(d),point(0)))));
        };
        return [Math.abs(lines.width-pitch.width),Math.abs(lines.height-pitch.height),
                gap(centre(svg.querySelector('circle')),target),...paths.map(offset)];
    }""")
    assert max(lane)<1,(page.viewport_size,'afwijking middelpunt of lijnen in pixels',lane)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')


def frame(page):
    page.locator('#formation').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    page.locator('.roll345').evaluate('e=>e.scrollTop=0')
    page.evaluate(FRAME)


def hit(loc):
    assert loc.evaluate("""e=>{
        const b=e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
    }"""),(loc,loc.bounding_box())
    return center(loc)


def move(page,touch,x,y):
    # De opgeslagen positie is onafhankelijk van de aanvalsrichting op het scherm.
    frame(page)
    loc=page.locator('#formation [data-slot="0"]')
    rect=page.locator('#formation').bounding_box()
    u,v=(y,1-2*x) if page.viewport_size['width']<page.viewport_size['height'] else (2*x,y)
    target=rect['x']+u*rect['width'],rect['y']+v*rect['height']
    old,points=state(page)
    touch.drag(hit(loc),target)
    expect(page.locator('#hint22')).to_contain_text('Plek 1 gewijzigd')
    active,updated=state(page)
    assert active==old and points[1:]==updated[1:] and points[0]!=updated[0]
    assert max(abs(a-b) for a,b in zip(target,center(loc)))<1,(target,center(loc))
    check(page)


def gestures(page,shots):
    loc=page.locator
    touch=Touch(page)
    row=lambda i:loc(f'[data-assignment="{i}"] .person345 span')
    slot=lambda i:loc(f'#formation [data-slot="{i}"]')
    loc('#examples345 > summary').tap()
    loc('#presets345 [data-layout="Ruit"]').tap()
    expect(loc('#current31')).to_have_text('Ruit')
    expect(loc('#formation .lanes33 path')).to_have_count(2)
    selector=loc('#display345')
    for dims in (LIGGEND,STAAND):
        size(page,dims)
        for key in ('fit','mark','power','aim','mass','stamina','time','rating'):
            selector.select_option(key)
            check(page)
        frame(page)
        if shots:
            page.screenshot(path=shots/f'tactiek-{dims[0]}.png')
        print(dims,'· alleen rugnummers op de vijf schijven en acht weergaven in de lijst',flush=True)

    before=state(page)
    expect(loc('[data-assignment="5"] .switch345 b')).to_have_text('99')
    touch.drag(hit(row(5)),hit(slot(1)),'Cancel')
    assert state(page)==before
    expect(loc('#cancel22')).to_be_disabled()
    touch.drag(hit(row(5)),hit(slot(1)))
    expect(loc('#hint22')).to_contain_text('op plek 2')
    expected=before[0].copy()
    expected[1],expected[5]=expected[5],expected[1]
    assert state(page)==(expected,before[1])
    check_pick(page,1,False)
    expect(slot(1)).to_have_text('99')
    selector.select_option('power')
    move(page,touch,.15,.43)
    draft=state(page)
    row(1).tap()
    expect(loc('#sheetTitle49')).to_have_text(expected[1])
    expect(loc('#sheet .player12')).to_be_visible()
    size(page,LIGGEND)
    loc('#sheet .return345').tap()
    expect(selector).to_have_value('power')
    assert state(page)==draft
    check(page)

    # Ook liggend een wissel vanaf de naam en een vrije sleep van de schijf.
    frame(page)
    touch.drag(hit(row(6)),hit(slot(2)))
    expect(loc('#hint22')).to_contain_text('op plek 3')
    expected[2],expected[6]=expected[6],expected[2]
    assert state(page)==(expected,draft[1])
    move(page,touch,.18,.55)
    draft=state(page)
    slot(2).tap()
    check_pick(page,2,True)
    loc('#pick31 button').tap()
    expect(loc('#sheetTitle49')).to_have_text(expected[2])
    android(page)
    expect(selector).to_have_value('power')
    assert state(page)==draft
    check_pick(page,2,True)
    slot(2).tap()
    check_pick(page,2,False)

    # Draai terwijl een speler al opgetild is. Een geannuleerd gebaar
    # mag geen nieuwe wissel of verplaatsing vastleggen.
    frame(page)
    touch.send('Start',hit(row(5)))
    touch.send('Move',center(slot(1)))
    expect(loc('.drag345')).to_be_visible()
    size(page,STAAND)
    touch.send('End')
    expect(loc('.drag345')).to_have_count(0)
    expect(selector).to_have_value('power')
    assert state(page)==draft
    check(page)
    print('Beide richtingen · wissels, slepen, afbreken, draaien en terug vanuit beide profielroutes',flush=True)

    loc('#save22').tap()
    loc('#formname').fill(NAAM)
    expect(loc('#remember345')).to_be_checked()
    loc('#starting345').tap()
    size(page,LIGGEND)
    expect(loc('#formname')).to_have_value(NAAM)
    expect(loc('#start345')).to_be_checked()
    expect(loc('#remember345')).to_be_checked()
    loc('#submit345').tap()
    expect(loc('#current31')).to_have_text(NAAM)
    expect(loc('#apply22')).to_be_disabled()
    expect(selector).to_have_value('power')
    names,points=state(page)
    assert names[:5]==draft[0][:5] and sorted(names)==sorted(draft[0]) and points==draft[1]
    expect(slot(1)).to_have_text('99')
    check(page)

    size(page,STAAND)
    move(page,touch,.16,.50)
    saved=state(page)
    expect(loc('#save22')).to_contain_text('Bijwerken')
    loc('#save22').tap()
    expect(loc('#cancel22')).to_be_disabled()
    expect(loc('#apply22')).to_be_disabled()
    expect(loc('#current31')).to_have_text(NAAM)
    assert state(page)==saved
    return saved


def persistence(page,folder,saved,pid):
    act(page,'tab:Overzicht')
    world=export(page,folder/'tablet.gz')
    team=world['teams']['c23']
    assert team['shapeName22']==NAAM and team['formation']==world['formationBook'][NAAM]
    assert [a['name'] for a in team['roster'][:5]]==saved[0][:5]
    assert [a['id'] for a in team['roster'][:5]]==world['formationPlayers22'][NAAM]
    assert team['roster'][1]['id']==pid and team['shirts14'][pid]==99
    assert max(abs(a-b) for xy,uv in zip(team['formation'],saved[1]) for a,b in zip(xy,uv))<1e-6
    assert page.reload().from_service_worker
    size(page,LIGGEND)
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    enter(page)
    for dims in (LIGGEND,STAAND):
        size(page,dims)
        check(page)
        expect(page.locator('#current31')).to_have_text(NAAM)
        expect(page.locator('#apply22')).to_be_disabled()
        assert state(page)==saved
        disc=page.locator('#formation [data-slot="1"]')
        expect(disc).to_have_text('99')
        disc.tap()
        check_pick(page,1,True)
        expect(page.locator('#pick31 button')).to_contain_text(team['roster'][1]['name'])
        disc.tap()
        check_pick(page,1,False)
    print('Startopstelling · gewijzigd rugnummer 99, speler en selectie na wissel, opslaan, export en offline herladen',flush=True)


def run(archive,shots):
    if shots:
        shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,archive,touch=True) as page:
                page.set_default_timeout(30000)
                page.emulate_media(reduced_motion='reduce')
                size(page,STAAND)
                start(page)
                pid=renumber(page)
                enter(page)
                saved=gestures(page,shots)
                persistence(page,Path(tmp),saved,pid)
        finally:
            browser.close()


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    run(opt.archive,opt.shots)
