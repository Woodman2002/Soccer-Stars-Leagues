"""Controleer eigen richting, inzet en vrij bereik tot in de film op de offline ZIP.

Standaard verwacht deze proef <1% voor een klein positief bereik. De afzonderlijke
optie --oud-295 demonstreert uitsluitend de fout op de oorspronkelijke 295-ZIP.
"""
from pathlib import Path
import argparse,hashlib,subprocess,tempfile,zipfile
from browser import ROOT,ZIP,DIST
import math,shutil,json,os
from playwright.sync_api import sync_playwright,expect
from mobile import Touch,act,match_record
from coach_upgrade import install
from slotbal49 import restore
SCENE=r"""import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
const {core_physics:F,core_players:P,core_match:M,data_clubs:{clubs}}=await engine();
const real=clubs.find(c=>c.id==='c103'),hel=clubs.find(c=>c.id==='c33');
const fixtures=(first=0,seed=23901)=>M.createMatch(P.teamFrom(real,seed),P.teamFrom(hel,seed+7),{seed,first,perHalf:20});
function scene(side,sp=0,seed=23901){
 const m=fixtures(side,seed);
 m.recordReplays=true;m.kick=false;
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=103});
 const x=side*5;
 Object.assign(m.board[x],[{x:420,y:240},{x:340,y:27},{x:27,y:143},{x:570,y:453},{x:813,y:345}][sp]);
 Object.assign(m.board[10],{x:600,y:260});
 for(const [i,p] of m.board.entries())for(const q of m.board.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=p.r+q.r);
 return m;
}
const a=[];
for(const [side,sp,degrees,power,delta] of [[1,0,0,.0351,0],[0,0,90,.0351,0],[0,1,-90,.15,1],[0,2,180,.51,-1],[1,3,90,.9,1],[1,4,0,1,1]]){
 const m=scene(side,sp);
 const slot=side*5,p=M.active(m,slot);
 const angle=degrees*Math.PI/180+P.angleIncrement(p)*delta;
 a.push({m,side,sp,slot,player:p.name,step:P.angleIncrement(p),power,angle,limit:P.powerLimit(p),reach:F.freeRange(power*P.powerLimit(p))});
}
console.log(JSON.stringify(a));
"""
OLD="ed4acd3e03166845e3413133905eac75fdff0be36fd0d9bd0711faa2ca7db692"


def scenes(archive):
    # Gebruik dezelfde worker als in de geteste zip. De beginstanden hebben
    # vaste posities, zonder schot of voorgeprogrammeerde uitkomst.
    with tempfile.TemporaryDirectory(dir=DIST) as temp:
        with zipfile.ZipFile(archive) as z:
            z.extract("world/game-worker.js",temp)
        data=subprocess.check_output(['node','--input-type=module','-e',SCENE],
            cwd=ROOT,env={**os.environ,'SSL_SITE':temp})
        return json.loads(data)


def pause(p):p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))')
def exercise(p,x,w,h,old):
    p.set_viewport_size(dict(width=w,height=h))
    restore(p,x['m'])
    board=p.locator('#board')
    expect(board).to_be_visible();pause(p)
    X,Y,r=board.evaluate('e=>[e.width,e.height,e.getBoundingClientRect()]')
    s=min(X/(516 if w<h else 984),Y/(984 if w<h else 516))
    def point(a,b):
        dx,dy=(b-240,420-a) if w<h else (a-420,b-240)
        return (r['left']+(.5+dx*s/X)*r['width'],r['top']+(.5+dy*s/Y)*r['height'])
    b=x['m']['board'][x['slot']]
    base=point(b['x'],b['y']);theta=x['angle'];length=22+131*(x['power']-.035)/.965
    pull=point(b['x']-length*math.cos(theta),b['y']-length*math.sin(theta))
    touch=Touch(p)
    touch.send('Start',base);touch.send('Move',pull)
    expect(p.locator('.heading42')).to_be_visible()
    aim=float(p.locator('.heading42').inner_text()[:-1].replace(',','.'))
    strength=p.locator('#pvalue').inner_text();reach=p.locator('#travel').inner_text()
    assert abs((aim-math.degrees(theta)-(0 if w<h else 90)+180)%360-180)<=.050001,(x['sp'],aim,theta)
    assert strength==('3,5%' if not old and x['power']==.0351 else str(math.floor(x['power']*100+.5))+'%')
    touch.send('End')
    for i in range(220):
        if match_record(p).get('lastShot'):break
        p.wait_for_timeout(75)
    else: raise AssertionError(('Geen geregistreerd einde schot',x['sp'],w,h,p.locator('#turn').inner_text()))
    act(p,'pause')
    saved=match_record(p);shot=saved['lastShot']
    b=shot['board'][shot['slot']]
    assert shot['slot']==x['slot'] and saved['count']==1
    assert abs(shot['power']-x['power'])<1.5e-6,(shot['power'],x['power'])
    actual=math.atan2(b['vy'],b['vx'])
    assert abs((actual-theta+math.pi)%math.tau-math.pi)<1e-8
    assert abs(math.hypot(b['vx'],b['vy'])-x['limit']*shot['power'])<1e-9
    act(p,'review')
    expect(p.locator('.reviewline')).to_contain_text(x['player'])
    line=p.locator('.reviewline').inner_text()
    print(json.dumps(dict(width=w,height=h,slot=x['slot'],sp=x['sp'],name=x['player'],expected=math.degrees(theta),heading=aim,actual=math.degrees(actual),shown=strength,asked=x['power'],power=shot['power'],reach=reach,replay=line,check=shot.get('check23'),digest=shot.get('digest23')),ensure_ascii=False),flush=True)
    assert reach==('<1%' if not x['reach'] else str(x['reach'])+'%')
    assert strength in line and x['player'] in line
    if old:
        expected=str(x['reach'])+'% veldbereik'
        assert expected in line,line
    else:
        text=' '.join(line.lower().split())
        assert 'inzet' in text and 'vrij bereik' in text,line
        assert reach in line and ('<1%' in line)==(x['reach']==0),line
        # A replay always shows the pitch horizontally. Zero points up.
        degrees=float(p.locator('.replayValues49 strong').nth(1).inner_text().rstrip('°').replace(',','.'))
        assert abs((degrees-math.degrees(actual)-90+180)%360-180)<=.050001,(degrees,actual)
        expect(p.locator('.filmSelect49')).to_be_hidden()
        expect(p.locator('#from21')).to_be_hidden()
        pause(p)
        for item in ('#replayboard','#reviewplay','#reviewrate','#replaystep'):
            box=p.locator(item).bounding_box()
            assert box and box['x']>=0 and box['y']>=0 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(item,box,w,h)
    act(p,'close')
    if not p.locator('#sheet[open]').count():act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('[data-act=resumefree]').first).to_be_visible()
    return x['reach']==0


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("archive",type=Path,nargs="?",default=ZIP)
    parser.add_argument("--oud-295",action="store_true")
    args=parser.parse_args()
    if args.oud_295:
        assert hashlib.sha256(args.archive.read_bytes()).hexdigest()==OLD
    data=scenes(args.archive)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
        try:
            with install(browser,args.archive,touch=True) as p:
                p.set_default_timeout(12000)
                small=0
                for w,h in [(320,568),(844,390)]:
                    for x in data:
                        small+=exercise(p,x,w,h,args.oud_295)
                assert small==2
        finally:
            browser.close()
    print("Oude afwijking 2× bevestigd." if args.oud_295 else "Twaalf lanceringen en films, twee keer minder dan één procent.")


if __name__=="__main__":
    main()
