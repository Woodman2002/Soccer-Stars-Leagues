"""05-23 · speel de uitgevoerde Roda-kaats op aanraakschermen zonder extra AI-code na."""
from math import degrees,hypot,atan2,cos,sin
import json,subprocess
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,match_record,Touch
from slotbal49 import restore
from browser import ROOT

data=json.loads(subprocess.check_output(['node','tests/rodakaats49.mjs'],cwd=ROOT))['home']
def run(p,w,h):
    p.set_viewport_size(dict(width=w,height=h))
    restore(p,data['before'])
    board=p.locator('#board')
    expect(board).to_be_visible()
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))')
    bx,by,rect=board.evaluate('e=>[e.width,e.height,e.getBoundingClientRect()]')
    scale=min(bx/(516 if w<h else 984),by/(984 if w<h else 516))
    def xy(x,y):
        dx,dy=(y-240,420-x) if w<h else (x-420,y-240)
        return rect['x']+(.5+dx*scale/bx)*rect['width'],rect['y']+(.5+dy*scale/by)*rect['height']
    label,slot,rad,power=data['alt']['original']
    source=data['before']['board'][slot]
    initial=data['snapshot']['board'][slot]
    length=22+131*(power-.035)/.965
    x,y=source['x'],source['y']
    start=xy(x,y)
    end=xy(x-length*cos(rad),y-length*sin(rad))
    t=Touch(p)
    t.send('Start',start)
    t.send('Move',end)
    expect(p.locator('#pvalue')).to_have_text(str(round(100*power))+'%')
    heading=float(p.locator('.heading42').inner_text().replace(',','.')[:-1])
    assert abs(heading-(degrees(rad)+(0 if w<h else 90))%360)<.051
    t.send('End')
    expect(p.locator('#goalscorer23')).to_have_text(data['actor'])
    expect(p.locator('#goalbanner')).to_be_hidden()
    act(p,'pause')
    saved=match_record(p)
    assert saved['score']==data['score'] and saved['turn']==data['turn']
    shot=saved['lastShot']
    b=shot['board'][slot]
    assert shot['bank23'] and shot['valid'] and shot['slot']==slot
    assert abs(power-shot['power'])<1e-6
    assert abs(atan2(b['vy'],b['vx'])-rad)<1e-8
    assert abs(hypot(b['vx'],b['vy'])-hypot(initial['vx'],initial['vy']))<.001
    assert saved['count']==data['shot']
    print(w,h,label,heading,shot['power'],degrees(atan2(b['vy'],b['vx'])),hypot(b['vx'],b['vy']),saved['score'],flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for w,h in [(390,844),(844,390),(320,568)]:
        with install(browser,ZIP,touch=True) as page:run(page,w,h)
    browser.close()
