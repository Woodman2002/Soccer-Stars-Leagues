"""Speel het plan én de werkelijke zachte tik van de AI met een aanraakgebaar."""
import json,math,os,shutil,subprocess,sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import ROOT,ZIP,DIST
from coach_upgrade import install
from mobile import Touch,act,match_record
from slotbal49 import restore
from inzetfilm49 import pause

def setup(archive):
    with TemporaryDirectory(dir=DIST) as temp,ZipFile(archive) as z:
        for name in ('world/game-worker.js','world/game-round.js'):
            z.extract(name,temp)
        return json.loads(subprocess.check_output(['node','tests/opbouwtik49.mjs','--invoer'],
            cwd=ROOT,env={**os.environ,'SSL_SITE':temp}))

def attempt(page,data,choice,w,h):
    page.set_viewport_size(dict(width=w,height=h))
    restore(page,data['m'])
    board=page.locator('#board')
    expect(board).to_be_visible()
    pause(page)
    W,H,r=board.evaluate('e=>[e.width,e.height,e.getBoundingClientRect()]')
    scale=min(W/(516 if w<h else 984),H/(984 if w<h else 516))
    def point(x,y):
        dx,dy=(y-240,420-x) if w<h else (x-420,y-240)
        return (r['left']+(.5+dx*scale/W)*r['width'],r['top']+(.5+dy*scale/H)*r['height'])
    cmd=data[choice]
    disc=data['m']['board'][cmd['slot']]
    x,y=disc['x'],disc['y']
    length=22+131*(cmd['power']-.035)/.965
    angle=cmd['angle']
    start,end=point(x,y),point(x-length*math.cos(angle),y-length*math.sin(angle))
    touch=Touch(page)
    touch.send('Start',start)
    touch.send('Move',end)
    yaw=page.locator('.heading42').inner_text()
    strength=page.locator('#pvalue').inner_text()
    touch.send('End')
    for _ in range(120):
        saved=match_record(page)
        if saved.get('lastShot'):break
        page.wait_for_timeout(75)
    else:raise AssertionError((w,h,choice,'geen tik'))
    shot=saved['lastShot']
    assert saved['count']==data['m']['count']+1
    assert shot['player']==data['name'] and shot['slot']==cmd['slot']
    body=shot['board'][cmd['slot']]
    actual=math.atan2(body['vy'],body['vx'])
    assert abs((actual-angle+math.pi)%math.tau-math.pi)<1e-8
    assert abs(shot['power']-cmd['power'])<1.5e-6
    assert saved['score']==cmd['score'] and shot['check23'][0]==cmd['ticks']
    assert shot['xg21']==cmd['xg']
    worst=max(math.dist((b['x'],b['y']),target) for b,target in zip(saved['board'],cmd['board'],strict=True))
    assert worst<.002,(choice,w,h,worst)
    print(json.dumps(dict(width=w,height=h,choice=choice,player=data['name'],start=start,end=end,
          yaw=yaw,strength=strength,angle=actual,power=shot['power'],ticks=cmd['ticks'],error=worst)),flush=True)
    act(page,'pause')
    act(page,'exitlive')
    expect(page.locator('[data-act=resumefree]').first).to_be_visible()

if __name__=='__main__':
    archive=Path(sys.argv[1]).absolute() if len(sys.argv)>1 else ZIP
    data=setup(archive)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'))
        try:
            with install(browser,archive,touch=True) as page:
                page.set_default_timeout(20000)
                for w,h in ((320,568),(390,844),(568,320),(844,390)):
                    for target in ('intent','release'):attempt(page,data,target,w,h)
        finally:browser.close()
