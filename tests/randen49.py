"""Veilige schermranden in Chromium. Toesteluitsparingen worden geëmuleerd."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click
from uitleg import new
from json import dumps

# Use Chrome's own CSS environment. No in-game styles or variables are replaced.
def inset(p,cdp,size,edges):
    width,height=size
    p.set_viewport_size(dict(width=width,height=height))
    cdp.send('Emulation.setSafeAreaInsetsOverride',dict(insets=dict(zip(['top','right','bottom','left'],edges))))
    value=p.evaluate("""async()=>{
      await document.fonts.ready;
      const tester=document.createElement('span');
      tester.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.append(tester);
      const s=getComputedStyle(tester);
      const a=[s.paddingTop,s.paddingRight,s.paddingBottom,s.paddingLeft].map(parseFloat);
      tester.remove();scrollTo(0,0);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      return a;
    }""")
    assert tuple(value)==edges,(value,edges)

def test(p,folder,inspect):
    cdp=p.context.new_cdp_session(p)
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(12000)
    sizes=[((390,844),(38,0,29,0)),((844,390),(0,44,21,44)),((320,568),(24,0,18,0))]
    issues=[]
    def measure(key):
        for size,edges in sizes:
            inset(p,cdp,size,edges)
            result=p.evaluate("""([t,r,b,l])=>{
             const root=document.querySelector('dialog[open]')||document.body,cut=[];
             const els=[...root.querySelectorAll('button,select,input,summary')].filter(e=>{
               const rect=e.getBoundingClientRect();
               return rect.width&&rect.height&&rect.y>=0&&rect.bottom<=innerHeight &&
                  !e.closest('details:not([open]) > :not(summary)')&&
                  document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.closest('button,select,input,summary')===e;
             });
             for(const e of els){
                const x=e.getBoundingClientRect();
                if(x.top<t-1||x.bottom>innerHeight-b+1||x.left<l-1||x.right>innerWidth-r+1){
                  // A scrolled list may end in the bottom inset before
                  // scrolling. Verify whether the entire control can be
                  // brought inside the safe area and accepts taps there.
                  e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
                  const box=e.getBoundingClientRect();
                  const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
                  if(box.top<t-1||box.bottom>innerHeight-b+1||box.left<l-1||box.right>innerWidth-r+1||!e.contains(hit))cut.push([e.id||e.dataset.act||e.innerText.slice(0,18),...[box.top,box.right,box.bottom,box.left].map(Math.round)]);
                }
             }
             scrollTo(0,0);root.scrollTop=0;
             return {count:els.length,cut,overflow:document.documentElement.scrollWidth-innerWidth}
            }""",edges)
            print(dumps(dict(route=key,size=size,**result),ensure_ascii=False),flush=True)
            if result['cut'] or result['overflow']>1:issues.append((key,size))
            if folder:p.screenshot(path=folder/(key+'-'+str(size[0])+'.png'))
    measure('nieuw')
    click(p,'setup:career');measure('keuze');click(p,'close')
    new(p,23901)
    if p.locator('[data-act=guideSkip]:visible').count():click(p,'guideSkip')
    measure('overzicht')
    for section,route in [('selectie','tab:Selectie'),('planning','go15:Selectie:Planning'),('markt','tab:Transfers'),('agenda','tab:Kalender'),('menu','tab:Menu'),('geld','go15:Geld:')]:
        click(p,route);measure(section)
    click(p,'tab:Overzicht');click(p,'rulesworld')
    measure('beheer')
    if not inspect:assert not issues,issues

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    args.add_argument('--inspect',action='store_true')
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as p:test(p,opt.shots,opt.inspect)
        finally:browser.close()
