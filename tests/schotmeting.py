"""Schotmeting in een geïsoleerd offline Chromium-profiel via de werkelijke invoer."""
from argparse import ArgumentParser
import json
from math import cos, sin, radians
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,DIST,ZIP
from mobile import Touch,seed_next_draw

KEY='ssl.shot-measurement.v1'


def visit(p):
    seed_next_draw(p,0)
    click(p,'setup:training')
    p.locator('#measureShots').tap()
    expect(p.locator('#aimTest')).to_be_visible()
    p.wait_for_timeout(240)


def pull(p,degrees,power):
    box=p.locator('#aimPad').bounding_box()
    angle=radians(degrees-90)
    d=(22+131*(power-.035)/.965)*box['width']/516
    x=box['x']+box['width']/2
    y=box['y']+box['height']/2
    return (x,y),(x-d*cos(angle),y-d*sin(angle))


def value(p):
    return p.evaluate("k=>JSON.parse(localStorage.getItem(k))",KEY)


def fit(p,shots,name):
    bad=p.evaluate("""()=>[document.documentElement,...document.querySelectorAll(
        '#sheet, #sheet .sheetbody,#aimTest,#aimTest button,#aimTest summary,.aimPair b')]
        .filter(el=>el.clientWidth>0&&(el.scrollWidth>el.clientWidth+1||
          (el.matches('button,summary')&&Math.min(el.offsetWidth,el.offsetHeight)<44)))
        .map(el=>[el.id||el.className,el.offsetWidth,el.offsetHeight,el.scrollWidth])""")
    assert not bad,bad
    if shots:p.screenshot(path=shots/(name+'.png'),animations='disabled')


def file(p,folder,n):
    with p.expect_download() as save:p.locator('#aimDownload').tap()
    assert save.value.suggested_filename==f'SSL-schotmeting-{n}-van-50.json'
    target=folder/f'meting-{n}.json'
    save.value.save_as(target)
    result=json.loads(target.read_text())
    assert result['aantal']==len(result['schoten'])==n
    return result


def touch_test(p,folder,shots):
    p.set_viewport_size(dict(width=390,height=844))
    click(p,'setup:training')
    p.select_option('#length','6')
    if shots:p.screenshot(path=shots/'oefenveld.png',animations='disabled')
    p.locator('#measureShots').tap()
    expect(p.locator('#aimGoal')).to_contain_text('30%')
    for w,h in [(320,568),(412,915),(844,390),(1280,800),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(230)
        fit(p,shots,'schot-'+str(w))
    p.locator('#aimBack').tap()
    expect(p.locator('#length')).to_have_value('6')
    p.locator('#measureShots').tap()
    p.wait_for_timeout(250)
    touch=Touch(p)
    start,end=pull(p,0,.3)
    # No invisible shot on a tap, cancellation, release in the dead zone or resize.
    p.touchscreen.tap(*start)
    touch.drag(start,end,'Cancel')
    touch.send('Start',start)
    touch.send('Move',end)
    touch.send('Move',start)
    touch.send('End')
    touch.send('Start',start)
    touch.send('Move',end)
    p.set_viewport_size(dict(width=412,height=915))
    touch.send('End')
    assert value(p) is None
    p.set_viewport_size(dict(width=390,height=844))
    p.wait_for_timeout(160)
    start,end=pull(p,0,.3)
    touch.send('Start',start)
    touch.send('Move',end)
    expect(p.locator('#aimPreview')).to_contain_text('30%')
    if shots:p.screenshot(path=shots/'richten.png',animations='disabled')
    touch.send('End')
    expect(p.locator('#aimCount')).to_contain_text('2 van 50')
    assert len(value(p))==1
    p.emulate_media(reduced_motion='reduce')
    # A second contact on the disc adjusts heading, without changing power.
    touch.send('Start',start)
    touch.send('Move',end)
    touch.send('Start',end,start)
    touch.send('Move',end,(start[0]+22,start[1]))
    touch.send('End')
    expect(p.locator('#aimCount')).to_contain_text('3 van 50')
    pair=file(p,folder,2)['schoten']
    assert abs(pair[0]['handFoutGraden'])<.01 and abs(pair[0]['foutProcentpunt'])<.01
    assert 0<pair[1]['handGraden']<5 and abs(pair[1]['inzetProcent']-30)<.01,pair
    p.once('dialog',lambda dialog:dialog.dismiss())
    p.locator('#aimReset').tap()
    assert len(value(p))==2
    p.keyboard.press('Escape')
    assert p.reload().from_service_worker
    visit(p)
    expect(p.locator('#aimCount')).to_contain_text('3 van 50')
    for i in range(2,50):
        h,power=p.locator('#aimGoal').inner_text().split(' · ')
        heading=float(h[:-1].replace(',','.'))
        origin,point=pull(p,heading+(1 if i%2 else -1),float(power[:-1])/100+.02)
        if i<25:touch.drag(origin,point)
        else:
            p.mouse.move(*origin)
            p.mouse.down()
            p.mouse.move(*point)
            p.mouse.up()
        if i<49:expect(p.locator('#aimCount')).to_contain_text(f'{i+2} van 50')
    expect(p.locator('#aimFinish')).to_be_visible()
    expect(p.locator('#aimPad')).to_be_hidden()
    fit(p,shots,'uitslag')
    result=file(p,folder,50)
    rows=result['schoten']
    assert rows[:2]==pair and len(set((x['doelGraden'],x['doelProcent']) for x in rows))==50
    assert [r['bediening'] for r in rows]==['touch']*25+['mouse']*25
    assert all(1.0<x['foutProcentpunt']<3.0 and abs(x['handFoutGraden'])<3.0 for x in rows[2:])
    for name,key in [('handGraden','handFoutGraden'),('schijfGraden','schijfFoutGraden'),('krachtPunten','foutProcentpunt')]:
        assert abs(sum(abs(x[key]) for x in rows)/50-result['gemiddeldAbsoluut'][name])<1e-8
    print('50 doelen, 25 aanrakingen, 25 muisschoten, afbreken, hervatten en twee downloads geslaagd.')
    p.locator('#aimBack').tap()
    p.locator('#measureShots').tap()
    expect(p.locator('#aimFinish')).to_be_visible()
    p.once('dialog',lambda dialog:dialog.accept())
    p.locator('#aimReset').tap()
    expect(p.locator('#aimCount')).to_contain_text('1 van 50')
    assert value(p) is None
    p.locator('#aimBack').tap()
    click(p,'newfree')
    expect(p.locator('#board')).to_be_visible()
    click(p,'scenario:direct')
    click(p,'pause')
    click(p,'exitlive')
    expect(p.locator('.landing31')).to_be_visible()


def interrupted(p,folder):
    p.emulate_media(reduced_motion='reduce')
    p.evaluate("key=>localStorage.setItem(key,'[{}]')",KEY)
    visit(p)
    expect(p.locator('#aimSaved')).to_contain_text('onleesbaar')
    expect(p.locator('#aimPad')).to_be_hidden()
    p.once('dialog',lambda dialog:dialog.accept())
    p.locator('#aimReset').tap()
    expect(p.locator('#aimCount')).to_contain_text('1 van 50')
    p.wait_for_timeout(170)
    tap=Touch(p)
    tap.drag(*pull(p,0,.4))
    expect(p.locator('#aimCount')).to_contain_text('2 van 50')
    p.evaluate("key=>localStorage.removeItem(key)",KEY)
    tap.drag(*pull(p,25,.75))
    expect(p.locator('#aimSaved')).to_contain_text('ander tabblad')
    assert value(p) is None and file(p,folder,2)['aantal']==2
    p.evaluate("()=>{URL.createObjectURL=()=>{throw Error('Geen URL')}}")
    p.locator('#aimDownload').tap()
    expect(p.locator('#aimNotice')).to_contain_text('lukt niet')
    p.once('dialog',lambda dialog:dialog.accept())
    p.locator('#aimReset').tap()
    expect(p.locator('#aimCount')).to_contain_text('1 van 50')
    assert value(p) is None
    print('Beschadigde opslag, tweede tabblad en geblokkeerde download zonder stille overschrijving.')


def blocked(p,folder):
    p.emulate_media(reduced_motion='reduce')
    p.evaluate("""key=>{
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k===key)throw new DOMException('Vol','QuotaExceededError');
        return write.call(this,k,v);
      };
    }""",KEY)
    visit(p)
    Touch(p).drag(*pull(p,48,.65))
    expect(p.locator('#aimSaved')).to_contain_text('Opslag lukt niet')
    p.keyboard.press('Escape')
    visit(p)
    expect(p.locator('#aimCount')).to_contain_text('2 van 50')
    assert value(p) is None and file(p,folder,1)['aantal']==1
    print('Geweigerde opslag gemeld, een schot blijft beschikbaar in dit tabblad en in een JSON-bestand.')


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    if args.shots:args.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,args.archive,touch=True) as page:touch_test(page,Path(temp),args.shots)
        with install(browser,args.archive,touch=True) as page:blocked(page,Path(temp))
        with install(browser,args.archive,touch=True) as page:interrupted(page,Path(temp))
        browser.close()
