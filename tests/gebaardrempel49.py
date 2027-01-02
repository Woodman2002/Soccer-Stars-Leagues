"""Controleer op de offline ZIP waar een beweging een schot wordt.

Gebruik de echte oefensituatie, touchgebeurtenissen en lokale opslag. In twee
standen en vier richtingen wordt 21,999 geannuleerd, 22 precies 3,5% inzet en
22,001 iets meer. De optie --oud-295 toont het vroegere afrondingsverschil.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright,expect
from browser import ZIP
from coach_upgrade import install
from mobile import Touch,act,begin_match,match_record

OLD="ed4acd3e03166845e3413133905eac75fdff0be36fd0d9bd0711faa2ca7db692"


def pause(p):
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))')


def snapshot(p):
    return match_record(p,key='match/training')


def exercise(p,w,h,old):
    p.set_viewport_size(dict(width=w,height=h))
    board=p.locator('#board')
    heading=p.locator('.heading42')
    portrait=w<h
    touch=Touch(p)
    board.evaluate("""e=>{
        if(window.trace49)return;
        window.trace49=[];
        for(const k of ['pointerdown','pointermove','pointerup','pointercancel'])
            e.addEventListener(k,v=>trace49.push([k,v.clientX,v.clientY]),true);
    }""")
    out=[]
    for deg in [0,90,180,270]:
        gestures=[(21.999,'los'),(22.001,'terug'),(22,'annuleer'),(22,'los'),(22.001,'los')]
        if not old:
            gestures.extend([(153,'los'),(152.999,'los'),(153.001,'los')])
        for length,action in gestures:
            pause(p)
            m=snapshot(p)
            assert m['phase']=='aim' and m['count']==0 and not m.get('lastShot')
            b=m['board'][4]
            assert (b['x'],b['y'])==(475,248)
            assert (p.locator('#arena22').get_attribute('data-dock')=='portrait')==portrait
            X,Y,r=board.evaluate('e=>[e.width,e.height,e.getBoundingClientRect()]')
            s=min(X/(516 if portrait else 984),Y/(984 if portrait else 516))
            theta=math.radians(deg)

            def point(d):
                a=b['x']-d*math.cos(theta)
                c=b['y']-d*math.sin(theta)
                dx,dy=(c-240,420-a) if portrait else (a-420,c-240)
                return (r['left']+(.5+dx*s/X)*r['width'],r['top']+(.5+dy*s/Y)*r['height'])

            p.evaluate('window.trace49=[]')
            touch.send('Start',point(0))
            touch.send('Move',point(length))
            pause(p)
            events=p.evaluate('window.trace49')
            assert events[0][0]=='pointerdown' and events[-1][0]=='pointermove',events
            _,xx,yy=events[0]
            _,u,v=events[-1]
            projected=math.hypot((xx-u)*X/s/r['width'],(yy-v)*Y/s/r['height'])
            assert abs(projected-length)<.0001,(length,projected)
            shown=heading.inner_text()
            visible=projected>=22 if old else length>=22
            assert bool(shown)==visible,(w,deg,length,action,projected,shown)
            if visible:
                degrees=float(shown[:-1].replace(',','.'))
                assert degrees==(deg+(0 if portrait else 90))%360
                assert p.locator('#pvalue').inner_text()==('4%' if old else '100%' if length>150 else '3,5%')
            if action=='terug':
                touch.send('Move',point(21.999))
                expect(heading).to_be_hidden()
            touch.send('Cancel' if action=='annuleer' else 'End')
            expect(heading).to_be_hidden()
            pause(p)
            launched=visible and action=='los'
            power=None
            if launched:
                for _ in range(120):
                    later=snapshot(p)
                    if later.get('lastShot'):
                        break
                    p.wait_for_timeout(50)
                else:
                    raise AssertionError(('Geen opgeslagen schot',w,deg,length,projected,shown))
                shot=later['lastShot']
                assert later['count']==1 and shot['slot']==4
                power=shot['power']
                if not old and length==22:
                    assert power==.035,(power,projected)
                elif length>=153:
                    assert power==1,(power,projected)
                else:
                    assert power<1
                    assert abs(power-(.035+.965*(projected-22)/131))<1e-10
                    if length>22:
                        assert power>.035
                disc=shot['board'][4]
                angle=math.atan2(disc['vy'],disc['vx'])-theta
                assert abs(math.remainder(angle,math.tau))<1e-8
                act(p,'labreset')
                act(p,'scenario:direct')
            else:
                later=snapshot(p)
                assert later['phase']=='aim' and later['count']==0
                assert not later.get('currentShot') and not later.get('lastShot')
                assert later['board']==m['board']
            result=dict(width=w,height=h,deg=deg,length=length,action=action,
                        projected=projected,shown=shown,power=power)
            out.append(result)
            print(json.dumps(result,ensure_ascii=False),flush=True)
    return out


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('archive',nargs='?',type=Path,default=ZIP)
    parser.add_argument('--oud-295',action='store_true')
    args=parser.parse_args()
    if args.oud_295:
        assert hashlib.sha256(args.archive.read_bytes()).hexdigest()==OLD
    rows=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        try:
            with install(browser,args.archive,touch=True) as p:
                p.set_default_timeout(12000)
                begin_match(p,'training')
                for w,h in [(320,568),(844,390)]:
                    rows.extend(exercise(p,w,h,args.oud_295))
        finally:
            browser.close()
    exact=[r for r in rows if r['length']==22 and r['action']=='los']
    fired=sum(r['power'] is not None for r in exact)
    assert len(rows)==(40 if args.oud_295 else 64) and len(exact)==8
    if args.oud_295:
        assert 0<fired<8,fired
    else:
        assert fired==8 and sum(r['power'] is not None for r in rows)==40
    print(f'{len(rows)} gebaren, {fired} van 8 zetten bij precies 22.')


if __name__=='__main__':
    main()
