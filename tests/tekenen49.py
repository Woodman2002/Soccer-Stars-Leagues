"""Dark field cost. Count real paints, including a quiet goal and a paused match."""
import json,subprocess,sys
from shutil import which
from statistics import median
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,match_record
from slotbal49 import SCENE,restore
from browser import ROOT

WATCH="""(()=>{
 const stamps=window.frames49=[];
 const proto=CanvasRenderingContext2D.prototype,draw=proto.setTransform,arc=proto.arc;
 proto.setTransform=function(...a){
  if(this.canvas.id==='board'){
   const label=document.getElementById('goalbanner');
   stamps.push({goal:!!label&&!label.hidden,pause:!!document.getElementById('sheet')?.open,at:performance.now(),arcs:0});
  }
  return draw.apply(this,a);
 };
 proto.arc=function(...a){
  if(this.canvas.id==='board'&&stamps.length)stamps[stamps.length-1].arcs++;
  return arc.apply(this,a);
 };
})();"""

def trial(browser,quiet=False,pause=False):
    data=json.loads(subprocess.check_output(['node','--input-type=module','-e',SCENE],cwd=ROOT))
    with install(browser,ZIP,touch=True) as p:
        p.set_viewport_size(dict(width=390,height=844))
        p.emulate_media(reduced_motion='reduce' if quiet else 'no-preference')
        p.add_init_script(WATCH)
        p.context.new_cdp_session(p).send('Emulation.setDeviceMetricsOverride',dict(width=390,height=844,deviceScaleFactor=2,mobile=True))
        restore(p,data['snapshot'])
        expect(p.locator('#goalminute')).to_contain_text('1–0')
        paused=0
        if pause:
            act(p,'pause')
            expect(p.locator('#sheet')).to_be_visible()
            p.wait_for_timeout(200)
            p.evaluate('window.time49=performance.now()')
            p.wait_for_timeout(1100)
            paused=p.evaluate('frames49.filter(r=>r.at>=time49&&r.pause).length')
            expect(p.locator('#goalbanner')).to_be_visible()
            p.keyboard.press('Escape')
            expect(p.locator('#sheet')).to_be_hidden()
        expect(p.locator('#goalbanner')).to_be_hidden(timeout=12000)
        state=match_record(p)
        assert state['score']==[1,0] and state['winner']==0
        rows=p.evaluate('frames49.filter(x=>x.goal&&!x.pause)')
        assert rows, 'Geen doelpuntbeeld'
        times=[r['at']-l['at'] for l,r in zip(rows,rows[1:])]
        stat=dict(quiet=quiet,pause=pause,paused=paused,frames=len(rows),arcs=sum(x['arcs'] for x in rows))
        if times:stat.update(median=round(median(times),2),p95=round(sorted(times)[int(.95*(len(times)-1))],2))
        print(json.dumps(stat),flush=True)
        if '--meting' not in sys.argv:
            assert paused==0 and (len(rows)<=4 if quiet else len(rows)>1),stat

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for quiet,pause in [(False,False),(False,True),(True,False)]:trial(browser,quiet,pause)
        browser.close()
