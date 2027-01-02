"""Herhaalbare steekproef van contrast, namen, letter- en doelgrootte in de offline ZIP.

Alleen op de lokale wegwerpinstallatie. Geen schermafbeeldingen worden bewerkt.
De tweede opname verbergt tekstinkt om de werkelijk geschilderde achtergrond
van ieder zichtbaar tekstfragment op meer plaatsen te meten.
"""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
from json import dumps
from functools import lru_cache
from shutil import which
from tempfile import TemporaryDirectory
from PIL import Image
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap
from owner_office import fixtures,import_fixture
import schermen

# Responsive labels, resize observers and scroll anchoring can move elements
# for several frames after a font change. A one-off screenshot may catch the
# other half of an alternating layout. Do not treat that as a contrast result.
STABLE=r"""async()=>{
 await document.fonts.ready;
 const root=document.documentElement;
 const recent=[];
 let last='',same=0;
 for(let frame=0;frame<36;frame++){
  await new Promise(requestAnimationFrame);
  const scope=document.querySelector('dialog[open]')||document.body;
  const viewport=[document.fonts.status,scrollX,scrollY,root.scrollWidth,root.scrollHeight,
   root.clientWidth,root.clientHeight,visualViewport.offsetLeft,visualViewport.offsetTop,
   visualViewport.scale,scope.scrollTop,scope.scrollLeft,scope.scrollHeight];
  const controls=Array.from(scope.querySelectorAll('button,input,textarea,select,summary'),e=>{
    const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height];
  });
  const state=JSON.stringify([viewport,controls]);
  same=state===last&&document.fonts.status==='loaded'?same+1:0;
  if(same===3)return;
  last=state;
  recent.push(viewport);
  if(recent.length>4)recent.shift();
 }
 throw new Error('Geen vier stabiele frames voor de contrastmeting. Laatste beeldmaten '+JSON.stringify(recent));
}"""

MEASURE=r"""async()=>{
 await document.fonts.ready;
 const viewport=document.documentElement;
 const records=[],controls=[],sizes={all:0,under44:0,main:0,mainUnder44:0},box=document.querySelector('dialog[open]')||document.body,small=[];
 const tag=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+[...e.classList].join('.'));
 const key=e=>tag(e.parentElement)+' '+tag(e);
 const visible=(e,x,y)=>document.elementsFromPoint(x,y).some((n,i)=>i===0&&(n===e||e.contains(n)));
 const range=document.createRange(),walk=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
 let n;
 while(n=walk.nextNode()){
  if(!n.nodeValue.trim())continue;
  const e=n.parentElement;
  if(e.matches('option,script,style,svg *')||e.closest('button:disabled'))continue;
  range.selectNodeContents(n);
  for(const r of range.getClientRects()){
   const l=Math.max(0,r.left),t=Math.max(0,r.top),w=Math.min(viewport.clientWidth,r.right)-l,h=Math.min(viewport.clientHeight,r.bottom)-t;
   if(w<3||h<5||!visible(e,l+w/2,t+h/2))continue;
   const s=getComputedStyle(e);
   if(s.visibility!=='visible')continue;
   const size=parseFloat(s.fontSize),weight=parseInt(s.fontWeight),colour=s.color.match(/[\d.]+/g).map(Number);
   let alpha=colour[3]??1;
   for(let p=e;p;p=p.parentElement)alpha*=Number(getComputedStyle(p).opacity);
   const id=key(e),text=n.nodeValue.trim().slice(0,55);
   if(size<12)small.push([id,text,size]);
   const points=[];
   for(const a of [.12,.3,.5,.7,.88])for(const b of [.25,.5,.75]){
     const x=Math.floor(l+w*a),y=Math.floor(t+h*b);
     if(visible(e,x,y))points.push([x,y]);
   }
   if(alpha>0&&points.length)records.push({text,id,size,weight,points,colour:colour.slice(0,3),alpha});
  }
 }
 for(const e of box.querySelectorAll('button,input,textarea,select,summary')){
  const r=e.getBoundingClientRect();
  if(!r.width||!r.height||e.closest('details:not([open]) > :not(summary)'))continue;
  const size=Number.parseFloat(getComputedStyle(e).fontSize);
  const small=Math.min(r.width,r.height)<43.9;
  sizes.all++;if(small)sizes.under44++;
  if(e.closest('.pages15')){sizes.main++;if(small)sizes.mainUnder44++;}
  if(small&&e.matches('button.formdot')||Math.min(r.width,r.height)<39.9||size<15.9&&e.matches('input:not([type=checkbox],[type=range],[type=radio]),select,textarea')||
     Math.min(r.width,r.height)<43.9&&e.matches('.primary')){
    controls.push([key(e),e.innerText.slice(0,35),r.width,r.height,size]);
  }
 }
 const frame=[scrollX,scrollY,viewport.scrollWidth,viewport.scrollHeight,box.scrollTop,box.scrollLeft,
  visualViewport.offsetLeft,visualViewport.offsetTop,visualViewport.scale];
 return {records,small,controls,sizes,frame};
}"""

def luminance(rgb):
    def linear(channel):
        c=channel/255
        return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return sum(k*linear(c) for k,c in zip((.2126,.7152,.0722),rgb))

@lru_cache(maxsize=16384)
def contrast(foreground,alpha,background):
    mixed=tuple(a*alpha+b*(1-alpha) for a,b in zip(foreground,background))
    x,y=sorted((luminance(mixed),luminance(background)))
    return (y+.05)/(x+.05)

def measure(p,key,ax,shots=None):
    expect(p.locator("#toast")).not_to_be_visible(timeout=6000)
    # Always take the same two captures. Saving evidence must not change
    # timing. Re-sample only if the underlying geometry or text changed,
    # never because a contrast ratio, control or accessible name failed.
    for attempt in range(3):
        p.evaluate(STABLE)
        info=p.evaluate(MEASURE)
        foreground=p.screenshot(animations='disabled')
        tree=ax.send('Accessibility.getFullAXTree')['nodes']
        style=p.add_style_tag(content='body,body *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}')
        try:
            background=p.screenshot(animations='disabled')
        finally:
            style.evaluate('e=>e.remove()')
        after=p.evaluate(MEASURE)
        if info==after:
            break
    else:
        raise AssertionError((key,'Tekst of positie verschoof tijdens de opnamen',info['frame'],after['frame']))
    if shots:(shots/(key+'.png')).write_bytes(foreground)
    info.pop('frame')
    bg=Image.open(BytesIO(background)).convert('RGB')
    info['unnamed']=[(n['role']['value'],n.get('description',{}).get('value',''))for n in tree if n.get('role',{}).get('value') in ('dialog','button','combobox','textbox','slider','spinbutton','checkbox','radio','DisclosureTriangle') and not n.get('ignored') and not n.get('name',{}).get('value','').strip()]
    assert bg.size==(p.viewport_size['width'],p.viewport_size['height']),bg.size
    # For each small tactic disc the game offers a full-width button.
    controls=info["controls"]
    info["controls"]=[c for c in controls if not c[0].startswith("#formation button.formdot")]
    info["discs"]=len(controls)-len(info["controls"])
    if info["discs"]:
        choices=p.locator('#app [data-assignment]:visible')
        assert info["discs"]<=5 and choices.count()>=5
        assert choices.evaluate_all('a=>a.slice(0,5).every((e,i)=>Number(e.dataset.assignment)===i&&Math.min(e.offsetHeight,e.offsetWidth)>=44)')
    rows=info.pop('records')
    failures=[]
    for row in rows:
        ratio,back=min((contrast(tuple(row['colour']),row['alpha'],bg.getpixel(tuple(pt))),bg.getpixel(tuple(pt))) for pt in row.pop('points'))
        large=row['size']>=24 or (row['weight']>=700 and row['size']>=56/3)
        if ratio<(3 if large else 4.5):
            failures.append([round(ratio,3),back,row])
    result=dict(page=key,count=len(rows),failures=failures,**info)
    print(dumps(result,ensure_ascii=False),flush=True)
    return result

def run(browser,archive,folder,width,all_pages,shots):
    rows=[]
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(20000)
        p.set_viewport_size(dict(width=width,height=844 if width==390 else 568))
        p.emulate_media(reduced_motion='reduce')
        ax=p.context.new_cdp_session(p)
        def view(label):
            row=measure(p,str(width)+'-'+label,ax,shots)
            rows.append(row)
            return row
        view('begin')
        tap(p,'setup:cup16');view('landen')
        tap(p,'pickcup:2');view('opzet')
        p.locator('#time16').select_option('6')
        tap(p,'draw16:2');view('copa')
        p.locator('[data-act="sim16"]').tap()
        expect(p.locator('.cup16')).to_contain_text('Groepsfase · ronde 2',timeout=90000)
        view('ronde2')
        p.reload()
        expect(p.locator('.hero31')).to_be_visible()
        import_fixture(p,folder,'office',width)
        p.set_viewport_size(dict(width=width,height=844 if width==390 else 568))
        view('eigenaar')
        tap(p,'tab:Overzicht')
        view('overzicht')
        if all_pages:
            def capture(page,folder,width,key):
                page.evaluate('async()=>{await document.fonts.ready;scrollTo(0,0)}')
                return view(key)
            # walk binds its default visitor at definition time. Replacing
            # schermen.inspect later used to yield screenshots without samples.
            start=len(rows)
            visits=schermen.walk(p,folder,width,visit=capture)
            assert rows[start:]==visits and len(visits)>=111
    return rows

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--width',type=int,nargs='+',default=[320,390])
    args.add_argument('--all',action='store_true')
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            fixtures(opt.archive,Path(temp))
            rows=[r for width in opt.width for r in run(browser,opt.archive,Path(temp),width,opt.all,opt.shots)]
            assert not [r['page'] for r in rows if r['failures'] or r['unnamed'] or r['small'] or r['controls']]
        finally:browser.close()
