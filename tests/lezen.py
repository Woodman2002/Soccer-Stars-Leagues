"""Off-line Chromium, keyboard, accessibility tree and 200% text in the key workflows."""
import json
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,ZIP
from uitleg import new
SIZES=[(320,568),(390,844),(412,915),(844,390),(1280,800)]
# Increase each computed text size, including px-based controls, without scaling twice.
LARGE="""() => {
 const els=[...document.querySelectorAll('#app *:not(svg,svg *)')].filter(e=>e.clientWidth);
 const records=els.filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||e.matches('input,select')).map(e=>[e,e.style.cssText,getComputedStyle(e).fontSize]);
 for(const [e,css,size] of records)e.style.setProperty('font-size',parseFloat(size)*2+'px','important');
 window.normal=()=>records.forEach(([e,css])=>e.style.cssText=css);
}"""
CHECK="""() => {
 const observed=[...document.querySelectorAll('.pages15 *,nav.nav15 button,.bar15 *')].filter(e=>e.clientWidth&&e.clientHeight&&e.innerText?.trim()&&!e.closest('svg')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
 const hidden=observed.filter(e=>e.scrollWidth-e.clientWidth>3||e.scrollHeight-e.clientHeight>4).filter(e=>!e.closest('table,.rail15,.overflow,.formboard,[hidden]')).map(e=>[e.localName,e.className+' / '+e.parentElement.className,e.innerText.slice(0,22),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
 const small=observed.filter(e=>parseFloat(getComputedStyle(e).fontSize)<12).map(e=>[e.localName,e.className,e.parentElement.className]);
 const root=document.documentElement;
 return {over:root.scrollWidth-innerWidth,hidden:hidden.slice(0,15),small:small.slice(0,10)};
}"""
CONTRAST="""() => {
 // Composite translucent CSS backgrounds until a solid layer is reached.
 // Leave gradients and images for a human reviewer.
 const parse=s=>s.match(/[.0-9]+/g).map(Number);
 const blend=(a,b)=>a.slice(0,3).map((v,i)=>v*(a[3]??1)+b[i]*(1-(a[3]??1)));
 const light=color=>color.reduce((sum,c,i)=>{
   const v=c/255;
   return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 },0);
 function surface(e){
   if(!e)return null;
   const s=getComputedStyle(e);
   if(s.backgroundImage!=='none'||s.opacity!=='1')return null;
   const rgb=parse(s.backgroundColor);
   if(rgb.length===3||rgb[3]===1)return rgb.slice(0,3);
   const back=surface(e.parentElement);
   return back&&blend(rgb,back);
 }
 let checked=0,skip=0,min=Infinity,low=[];
 for(const e of document.querySelectorAll('.pages15 *,nav.nav15 button,.bar15 *')){
   if(!e.getClientRects().length||e.closest('svg,[disabled]')||
     ![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
   const s=getComputedStyle(e), bg=surface(e);
   if(!bg){skip++;continue}
   const [lo,hi]=[light(bg),light(blend(parse(s.color),bg))].sort((a,b)=>a-b);
   const ratio=(hi+.05)/(lo+.05),size=parseFloat(s.fontSize);
   min=Math.min(min,ratio);checked++;
   if(ratio<(size>=24||size>=18.667&&Number(s.fontWeight)>=700?3:4.5))
     low.push([e.localName,e.className,e.parentElement.className,e.innerText?.trim().slice(0,18),ratio.toFixed(2),s.color,bg]);
 }
 return {checked,skip,min:min.toFixed(2),low:low.slice(0,12)};
}"""
def audit(p):
    p.emulate_media(reduced_motion='reduce')
    new(p,23901)
    click(p,'guideSkip')
    for section,sub in [('Selectie','Planning'),('Geld','Overzicht'),('Transfers','Markt'),('Competities','Competitie'),('Tactiek','Opstelling'),('Selectie','Contracten'),('Kalender','Agenda')]:
        menu_state=p.evaluate('''() => {
          const menu=document.querySelector('[data-act="tab:Menu"]'),b=menu.getBoundingClientRect();
          return [innerWidth,innerHeight,b.x,b.y,b.height,visualViewport.scale,document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button')?.dataset.act];
        }''')
        assert menu_state[-1]=='tab:Menu',menu_state
        click(p,'tab:Menu')
        p.locator('.hub15 [data-act^="go15:'+section+':"]').first.tap()
        route=p.locator('[data-act="go15:'+section+':'+sub+'"]:visible')
        if route.count():
            expand=p.locator('.expand15:visible')
            if expand.count():expand.first.tap()
            route.first.tap()
        p.evaluate('document.fonts.ready')
        tree=p.locator('.pages15').aria_snapshot()
        assert 'button' in tree
        for width,height in SIZES:
            p.set_viewport_size(dict(width=width,height=height))
            p.evaluate('scrollTo(0,0)')
            p.wait_for_timeout(120)
            for scale in [1,2]:
                if scale==2:p.evaluate(LARGE)
                result=p.evaluate(CHECK)
                if sub=='Opstelling':
                    # Keep discs to scale and check the separate actions for saving a formation.
                    for name in ['new17','save22','cancel22','apply22']:
                        control=p.locator('#'+name)
                        expect(control).to_be_visible()
                        assert control.evaluate('e=>Math.min(e.offsetHeight,e.offsetWidth)>=44'),(name,width,scale)
                if width==390 and scale==1:
                    result['contrast']=p.evaluate(CONTRAST)
                    assert result['contrast']['checked']>0 and not result['contrast']['low'],result
                print(json.dumps(dict(sub=sub,width=width,scale=scale,**result),ensure_ascii=False),flush=True)
                if scale==2:p.evaluate('normal()')
                assert result['over']<=1,result
                assert not result['small'],(sub,width,result['small'])
                assert not result['hidden'],(sub,width,result['hidden'])
            if (width,height)==(1280,800):
                p.evaluate('scrollTo(0,0)')
                p.wait_for_timeout(150)
        if section=='Transfers':
            for name in ['Kopen','Huren','Vrij','Internationaal','Toon kwaliteiten']:
                assert 'button "'+name+'"' in tree,name
            p.locator('#markettext').focus()
            p.keyboard.press('Tab')
            assert p.evaluate("document.activeElement.dataset.act==='findmarket'")
            assert p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,ZIP,touch=True) as page:audit(page)
        browser.close()
