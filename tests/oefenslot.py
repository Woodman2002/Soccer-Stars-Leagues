"""Practice and a separate match must coexist across reload, retry and discard."""
import re
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,seed_next_draw,report,Touch,pitch
from lab_en_beker import records


def save(p):
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('.landing31')).to_be_visible()


def read(p):
    return records(p,True)


def start(p):
    act(p,'setup:training')
    # Fix both teams too. The default draw happens before the match seed is set.
    p.evaluate("()=>{document.querySelector('#homeclub').value='c0';document.querySelector('#awayclub').value='c1'}")
    p.locator('#relaxed').check()
    seed_next_draw(p,2490201)
    act(p,'newfree')
    act(p,'scenario:direct')
    expect(p.locator('#turn')).to_have_text('Oefenveld')


def legacy(p):
    start(p)
    save(p)
    original=read(p)['match/training']
    # Layout of the previous release, using a real untouched practice state.
    p.evaluate("""()=>new Promise((resolve,reject)=>{
      const db=indexedDB.open('soccer-stars-leagues-v1');
      db.onsuccess=()=>{
        const tx=db.result.transaction('records','readwrite'),s=tx.objectStore('records');
        const req=s.get('match/training');
        req.onsuccess=()=>{s.put(req.result,'match/free');s.delete('match/training')};
        tx.oncomplete=()=>{db.result.close();resolve()};
        tx.onabort=()=>reject(tx.error);
      };
    })""")
    assert p.reload().from_service_worker
    expect(p.locator('[data-act=resumelab]')).to_be_visible()
    assert read(p)=={'match/training':original}
    act(p,'resumelab')
    expect(p.locator('#turn')).to_have_text('Oefenveld')
    save(p)
    assert read(p)['match/training']==original
    report('Oefenveld uit vorig opslagslot',seed=original['m']['seed'])


def exercise(p):
    p.set_viewport_size(dict(width=390,height=844))
    act(p,'setup:quick')
    p.select_option('#level','80')
    p.select_option('#length','16')
    p.locator('#sheet [data-act="pickroot"]').first.tap()
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(p,'pickteam:c0')
    expect(p.locator('#level')).to_have_value('80')
    seed_next_draw(p,2490202)
    act(p,'newfree')
    save(p)
    original=read(p)['match/free']
    assert original['level']==80 and original['m']['perHalf']==16
    start(p)
    before=read(p)['match/training']
    field=pitch(p)
    touch=Touch(p)
    touch.drag(field(475,248),field(425,248))
    expect(p.locator('#extra22 [data-act="review"]')).to_be_visible(timeout=20000)
    first=read(p)['match/training']
    assert first['m']['turn']==1 and first['m']['count']==1
    act(p,'review')
    p.locator('#replaystep').press('Home')
    p.locator('#practiseframe').tap()
    canvas=p.locator('#drillboard')
    canvas.scroll_into_view_if_needed()
    box=canvas.bounding_box()
    scale=min(box['width']/516,box['height']/984)
    x=box['x']+box['width']/2+8*scale
    y=box['y']+box['height']/2-55*scale
    # Position is replayed with the clock stopped, independent of the source.
    touch.drag((x,y),(x+18*scale,y+140*scale))
    status=p.locator('#drillstatus')
    expect(status).to_have_text(re.compile(r'^Schot onderweg · xG ([<>]?0,\d{2}) · geschatte scoringskans .+%$'))
    label=status.inner_text().split(' · ',1)[1]
    value=label.split(' · ')[0].split()[1]
    percent={'<0,01':'onder 1','>0,99':'boven 99'}.get(value,str(int(value[-2:])))
    assert label.endswith('scoringskans '+percent+'%')
    expect(status).to_have_text(re.compile(r'^(Zet uitgespeeld|Doelpunt voor .+) · '+re.escape(label)+'$'),timeout=20000)
    p.locator('#restartdrill').tap()
    expect(p.locator('#drillstatus')).to_have_text('Nieuwe poging')
    act(p,'close')
    act(p,'pause')
    assert read(p)['match/training']['m']['lastShot']==first['m']['lastShot']
    act(p,'close')
    guest=first['m']['board'][6]
    origin=field(guest['x'],guest['y'])
    touch.drag(origin,field(guest['x']-48,guest['y']))
    p.wait_for_function("""()=>document.querySelector('#turn').textContent==='Oefenveld'""")
    act(p,'pause')
    after=read(p)['match/training']
    assert after['m']['count']==2
    act(p,'exitlive')
    expect(p.locator('[data-act=resumelab]')).to_be_visible()
    assert read(p)['match/free']==original
    assert p.reload().from_service_worker
    act(p,'resumelab')
    act(p,'labreset')
    act(p,'retrylab')
    act(p,'pause')
    restored=read(p)['match/training']['m']
    for key in ['seed','board','clock','score','turn','count','lastShot']:
        assert restored.get(key)==first['m'].get(key),key
    act(p,'close')
    for scenario in ['band','dekking','combinatie','hoek','schuin','ruimtes','aftrap','direct']:
        act(p,'labreset')
        act(p,'scenario:'+scenario)
        expect(p.locator('#turn')).to_have_text('Oefenveld')
        now=read(p)['match/training']['m']
        assert now['seed']==before['m']['seed'] and now['count']==0 and now['score']==[0,0]
    act(p,'pause')
    act(p,'leave16')
    act(p,'discard16')
    expect(p.locator('.landing31')).to_be_visible()
    assert read(p)=={'match/free':original}
    report('Los duel intact',level=original['level'],clock_ticks=original['m']['clock']['regular'],scenarios=8)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    a=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,a.archive,touch=True) as page:legacy(page)
        with install(browser,a.archive,touch=True) as page:exercise(page)
        browser.close()
