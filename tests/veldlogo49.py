"""Laat een embleem pas arriveren nadat het veld met minder beweging stil staat."""
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,begin_match,seed_next_draw

# Delay only delivery to unattached Image objects. The native decoder
# still reads the actual crest bytes from the installed game.
WATCH="""(()=>{
 const prototype=HTMLImageElement.prototype;
 const own=Object.getOwnPropertyDescriptor(prototype,'src');
 const waiting=new Map();
 let hold=true;
 window.paint49={draws:0,crests:0,release(){
   hold=false;
   for(const [im,path] of waiting)own.set.call(im,path);
   return waiting.size;
 }};
 Object.defineProperty(prototype,'src',{...own,set(path){
  if(hold&&!this.isConnected&&String(path).includes('logos/'))waiting.set(this,path);
  else own.set.call(this,path);
 }});
 const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage,set=ctx.setTransform;
 ctx.drawImage=function(x,...a){
  if(x instanceof HTMLImageElement&&x.src.includes('logos/'))paint49.crests++;
  return draw.call(this,x,...a);
 };
 ctx.setTransform=function(...a){
  if(this.canvas.id==='board')paint49.draws++;
  return set.apply(this,a);
 };
})();"""

def trial(browser,pen):
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(25000)
        p.emulate_media(reduced_motion='reduce')
        p.set_viewport_size(dict(width=390,height=844))
        p.add_init_script(WATCH)
        assert p.reload().from_service_worker
        if pen:
            seed_next_draw(p,0)
            act(p,'setup:local')
            p.select_option('#dueltype','pen')
            seed_next_draw(p,123)
            act(p,'newfree')
            for _ in range(2):act(p,'pen:order')
            act(p,'pen:commit')
            act(p,'pen:ready')
            expect(p.locator('#app')).to_have_attribute('data-pen21','aim')
        else:
            begin_match(p,'local')
        expect(p.locator('#board')).to_be_visible()
        p.wait_for_timeout(550)
        before=p.evaluate('paint49.draws')
        assert before>0
        old=p.locator('#board').evaluate('c=>c.toDataURL()')
        count=p.evaluate('paint49.release()')
        assert count>=2,count
        p.wait_for_function('b=>paint49.draws>b&&paint49.crests>0',arg=before,timeout=5000)
        p.wait_for_timeout(400)
        after=p.evaluate('paint49.draws')
        assert p.locator('#board').evaluate('c=>c.toDataURL()')!=old
        p.wait_for_timeout(1350)
        end=p.evaluate('paint49.draws')
        print('Strafschop' if pen else 'Wedstrijd',count,before,after,end,flush=True)
        assert end==after and 1<=after-before<=count+1

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for pen in [False,True]:trial(browser,pen)
        browser.close()
