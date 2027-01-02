"""Test live goals, kick-offs and canvas recovery in a disposable Chromium profile.

python3 tests/goal_recovery.py --goals 12
python3 tests/goal_recovery.py --gpu --goals 2
The GPU option restarts the isolated test browser's GPU process once via CDP.
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from wacht import wacht
from browser import Handler, ZIP, ROOT, DIST
from mobile import Touch, pitch, seed_next_draw


def run(browser, url, site, args):
    errors = []
    page = browser.new_page(viewport={"width":360,"height":780}, device_scale_factor=2,
                            has_touch=True, is_mobile=True, service_workers="block")
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    # Only the disposable copy exposes match state. In solo mode we supply
    # a direct away shot. Both kick-offs still use the real controls or AI.
    names = json.loads((ROOT / "src/bundles.json").read_text())["ui/game.js"]
    suffix = f"\nwindow.currentMatch=()=>module{names.index('ui/live.js')}.liveState().m;"
    if args.solo:
        suffix += f"\nwindow.awayShot=()=>module{names.index('core/match.js')}.shoot(currentMatch(),{{slot:9,angle:Math.PI,power:1}});"
    page.route("**/ui/game.js", lambda route: route.fulfill(content_type="application/javascript",
               body=(site / "ui/game.js").read_text()+suffix))
    page.add_init_script("""window.layers=new Set();window.loss=[];
      const draw=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
        if(this.canvas.id==='board' && src instanceof HTMLCanvasElement){
          for(const layer of [src,this.canvas])if(!layers.has(layer)){
            layers.add(layer);
            for(const ev of ['contextlost','contextrestored'])
              layer.addEventListener(ev,()=>loss.push([layer.id||layer.width,ev]));
          }
        }
        return draw.call(this,src,...args);
      };
      window.loseLayers=()=>{
        for(const c of layers)if(!c.id){
          c.width=c.width;
          c.dispatchEvent(new Event('contextlost'));
          c.dispatchEvent(new Event('contextrestored'));
        }
        layers.clear();
      };
    """)
    page.goto(url)
    mode = 'quick' if args.solo else 'local'
    page.click(f'[data-act="setup:{mode}"]')
    page.evaluate("""document.querySelector('#homeclub').value='c23';
                     document.querySelector('#awayclub').value='c230';""")
    seed_next_draw(page, args.seed)
    page.click('[data-act=newfree]')
    page.wait_for_selector('#board')
    touch = Touch(page)
    for i in range(args.goals):
        side = 1-i%2
        wacht(page, "currentMatch().phase==='aim'", timeout=12000)
        page.evaluate("""side=>{
          const m=currentMatch();
          const points=[[92,245],[205,85],[202,390],[340,330],[475,248],[770,356],
                        [675,82],[684,404],[605,348],[575,146],[605,248]];
          points.forEach(([x,y],i)=>{
            const index=side&&i<10?(i+5)%10:i;
            Object.assign(m.board[index],{x:side?840-x:x,y,vx:0,vy:0});
          });
          m.kick=false;m.turn=side;m.clock.aim=0;
        }""", side)
        field = pitch(page)
        if args.solo and side:
            assert page.evaluate('awayShot()')
        else:
            touch.drag(field(365 if side else 475,248),field(545 if side else 295,248))
        banner = page.locator('#goalbanner')
        expect(banner).to_be_visible(timeout=6000)
        expected = [(i+1)//2, (i+2)//2]
        assert page.evaluate('currentMatch().score') == expected
        if args.reopen and i%2==0:
            # Close during the celebration, after the last contact and before kickoff.
            fields="()=>{const {count,score,goals,stats,turn,kick,changes,injuries21}=currentMatch();return {count,score,goals,stats,turn,kick,changes,injuries21}}"
            previous=page.evaluate(fields)
            assert previous['kick'] and len(previous['goals'])==i+1
            page.reload()
            page.locator('[data-act=resumefree]').first.tap()
            expect(page.locator('#board')).to_be_visible()
            assert previous==page.evaluate(fields)
            expect(page.locator('#goalbanner')).not_to_be_visible()
        if args.gpu and i==0:
            browser.new_browser_cdp_session().send('Browser.crashGpuProcess')
            wacht(page, "loss.some(([id,ev])=>id==='board'&&ev==='contextrestored')", timeout=12000)
            print('GPU',page.evaluate('loss'),flush=True)
        elif i%3==0:
            page.evaluate("loseLayers()")
        if i%2:
            page.locator('[data-act=skipgoal]').tap()
        expect(banner).to_be_hidden(timeout=12000)
        wacht(page, "currentMatch().clock.aim>0", timeout=12000)
        # Sample the actual output, not the DOM or just the match state.
        result = page.evaluate("""()=>{
          const m=currentMatch(),c=document.querySelector('#board'),ctx=c.getContext('2d');
          const scale=Math.min(c.width/516,c.height/984);
          const data=ctx.getImageData(0,0,c.width,c.height).data;
          function pixel(x,y){
            const offset=4*(Math.floor(c.width/2+(y-240)*scale)+c.width*Math.floor(c.height/2+(420-x)*scale));
            return data.subarray(offset,offset+3);
          }
          let green=0;
          for(let x=25;x<840;x+=50)for(let y=25;y<480;y+=50){
            const [r,g,b]=pixel(x,y);
            if(g>r+15&&g>b+15)green++;
          }
          const visible=m.board.slice(0,10).filter(p=>{
            // The enamel rim has bright highlights even on a dark club crest.
            for(let d=-p.r;d<=p.r;d+=2){
              const [r,g,b]=pixel(p.x+d,p.y);
              if(Math.max(r,g,b)>190)return true;
            }
            return false;
          }).length;
          return {grass:green>120,visible,kick:m.kick,turn:m.turn,score:m.score,aim:m.clock.aim};
        }""")
        print(i+1,result,flush=True)
        if not result['grass'] or result['visible']!=10:
            page.screenshot(path=DIST/"goal-failure.png")
            raise AssertionError((result,errors))
        assert result['kick'] and result['turn']==1-side and result['score']==expected
        if args.solo:
            expect(page.locator('#turn')).to_have_text('Aftrap · Jij' if side else 'Aftrap · AI')
        if i%3==0:
            # Stay blind across several animation frames, then verify no time debt.
            before=page.evaluate("""()=>{
              board.dispatchEvent(new Event('contextlost'));
              return currentMatch().clock.elapsed;
            }""")
            page.wait_for_timeout(240)
            assert page.evaluate("currentMatch().clock.elapsed")==before
            page.evaluate("board.dispatchEvent(new Event('contextrestored'))")
            wacht(page, "start=>currentMatch().clock.elapsed>start",arg=before, timeout=12000)
        if i%3==1:
            page.locator('[data-act=pause]').tap()
            expect(page.locator('#sheet')).to_be_visible()
            page.locator('#sheet [data-act=close]').first.tap()
            expect(page.locator('#sheet')).not_to_be_visible()
        x,y = page.evaluate("""()=>{
          const m=currentMatch(),p=m.board[m.turn*5+4];
          return [p.x,p.y];
        }""")
        if not args.solo or side:
            touch.drag(field(x,y),field(x+(-90 if side else 90),y))
        wacht(page, "currentMatch().phase==='rolling'", timeout=12000)
        assert not errors,errors
    print('OK',args.goals,'goals en aftrappen',flush=True)


if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--archive",type=Path,default=ZIP)
    parser.add_argument("--solo",action="store_true")
    parser.add_argument("--reopen", action="store_true")
    parser.add_argument("--gpu",action="store_true")
    parser.add_argument("--goals",type=int,default=4)
    parser.add_argument("--seed",type=int,default=123)
    args=parser.parse_args()
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        site=Path(temp)
        with ZipFile(args.archive) as z:
            z.extractall(site)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=site))
        Thread(target=server.serve_forever,daemon=True).start()
        flags=['--enable-accelerated-2d-canvas','--use-gl=angle','--use-angle=swiftshader',
               '--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] if args.gpu else []
        browser=pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"),args=flags)
        try:
            run(browser,f'http://127.0.0.1:{server.server_port}/',site,args)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
