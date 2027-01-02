"""Controleer het menu in een breed en een gesplitst aanraakvenster.
Gebruik Chromium met mobiele aanraakbediening. Geen hardware- of Safari-proef.
"""
from pathlib import Path
import re
from argparse import ArgumentParser
from io import BytesIO
from hashlib import sha256
from threading import Thread
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from collections import Counter
from http.server import ThreadingHTTPServer
from shutil import which
from json import dumps
from playwright.sync_api import sync_playwright,expect
from clubupgrade49 import Pages,PREFIX
from schermen import walk,CLIP
from taken import METRICS
from owner_office import fixtures,import_fixture
from browser import ZIP

SIZES={820:1180,1180:820,768:1024,1024:768,1366:1024,507:1024}

AUDIT="""()=>{

 const rows=[...document.querySelectorAll('.bar15, .pages15, nav.nav15')];
 const issues=[],scrollable=[],small=[];
 const tag=e=>e.localName+'.'+[...e.classList].join('.');
 const shown=e=>e.offsetWidth>1&&e.offsetHeight>1&&!e.closest('details:not([open]) > :not(summary)')&&getComputedStyle(e).visibility==='visible';
 const rect=e=>e.getBoundingClientRect();
 const labels=new Set();
 const range=document.createRange();
 for(const container of rows){
   const list=[container,...container.querySelectorAll('*:not(svg,svg *,option,select,input,textarea,template,script,style)')];
   for(const e of list){
     if(!shown(e))continue;
     const css=getComputedStyle(e);
     if((css.overflowX==='auto'||css.overflowX==='scroll')&&e.scrollWidth-e.clientWidth>2)scrollable.push([tag(e),e.scrollWidth-e.clientWidth]);
     if(e.matches('button,summary')&&Math.min(rect(e).height,rect(e).width)<43.9)small.push([tag(e),Math.round(rect(e).height),Math.round(rect(e).width)]);
     const own=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());
     if(!own.length)continue;
     for (const n of own){
       range.selectNodeContents(n);
       let box=range.getBoundingClientRect();
       if(!box.width||!box.height)continue;
       let hScroll=false,vScroll=false;
       for(let ancestor=e;ancestor;ancestor=ancestor.parentElement){
         const c=getComputedStyle(ancestor),r=rect(ancestor);
         if(!hScroll&&(c.overflowX==='hidden'||c.overflowX==='clip')&&r.width>1&&
            (box.right-r.right>2.5||r.left-box.left>2.5)){
            const label=tag(ancestor)+'→'+tag(e)+' (breedte)';
            if(!labels.has(label))issues.push([label,n.textContent.trim().slice(0,60),Math.round(box.right-r.right),Math.round(r.left-box.left)]);
            labels.add(label);break;
         }
         if(!vScroll&&(c.overflowY==='hidden'||c.overflowY==='clip')&&r.height>1&&
            (box.bottom-r.bottom>3||r.top-box.top>3)){
            const label=tag(ancestor)+'→'+tag(e)+' (hoogte)';
            if(!labels.has(label))issues.push([label,n.textContent.trim().slice(0,60),Math.round(box.bottom-r.bottom),Math.round(r.top-box.top)]);
            labels.add(label);break;
         }
         if(c.overflowX==='auto'||c.overflowX==='scroll')hScroll=true;
         if((c.overflowY==='auto'||c.overflowY==='scroll')&&ancestor.scrollHeight>ancestor.clientHeight+1)vScroll=true;
         if(ancestor===container)break;
       }
       if(!hScroll&&(box.left<-2.5||box.right>innerWidth+2.5)){
          const label=tag(e)+' (viewport)';
          if(!labels.has(label))issues.push([label,n.textContent.trim().slice(0,60),Math.round(box.left),Math.round(box.right)]);
          labels.add(label);
       }
     }
   }
 }
 const nav=document.querySelector('.nav15'),b=rect(nav);
 if(getComputedStyle(nav).position!=='fixed'||Math.abs(b.bottom-innerHeight)>1)issues.push(['Navigatie',b.bottom,innerHeight]);
 const tab=document.querySelector('.rail15 .on');
 if(tab){
    const t=rect(tab),p=rect(tab.parentElement);
    if(t.left<Math.max(0,p.left)-2||t.right>Math.min(innerWidth,p.right)+2)issues.push(['actieve tab',tab.textContent,t.left,t.right,p.left,p.right]);
 }
 return {window:[innerWidth,innerHeight],touch:navigator.maxTouchPoints,issues,scrollable,small};
}"""

def inspect(p,folder,width,key):
    p.evaluate("""async()=>{
      await document.fonts.ready;
      scrollTo({top:0,behavior:'instant'});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    }""")
    data=p.evaluate(METRICS)
    res=p.evaluate(AUDIT)
    assert res['window']==[width,SIZES[width]] and res['touch']>0,(key,res)
    info={'page':key,'width':width,'over':data['overloop'],'clip':p.evaluate(CLIP),
          'knoppen':data['knoppen'],'smal':data['smal'],'klein':data['klein'],**res}
    if info['over']>1 or info['clip'] or info['issues']:
        print('Controleer',dumps(info,ensure_ascii=False),flush=True)
    if key=='go15:Wereld:Clubprestige':
        rows=p.locator('#prRows button.prRow:visible')
        last=rows.last
        team=last.get_attribute('data-team')
        proof=last.evaluate("""async e=>{
            const parent=e.closest('#prRows'),start=parent.scrollTop;
            e.scrollIntoView({block:'center',behavior:'instant'});
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
            const b=e.getBoundingClientRect(),box=parent.getBoundingClientRect();
            const top=parent.scrollTop;
            return {team:e.querySelector('strong').textContent,start,top,
                shown:b.bottom<=box.bottom+1&&b.top>=box.top-1,
                hit:e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))};
        }""")
        print('Clubprestige',width,rows.count(),team,proof,flush=True)
        assert proof['shown'] and proof['hit'] and proof['top']>proof['start'],proof
        last.tap()
        sheet=p.locator('#sheet[open]')
        expect(sheet.locator('.dossier345')).to_have_attribute('data-club',team)
        sheet.locator('[data-act=close]').first.tap()
        expect(sheet).to_have_count(0)
    if key=='go15:Kalender:Maand':
        skip=p.locator('.clock28 [data-act="advance"]')
        if skip.count():
            # Eén woord mag niet zomaar de laatste letter verliezen.
            assert skip.evaluate('''e=>{
              const text=[...e.childNodes].find(n=>n.nodeType===3&&n.textContent.includes('Doorspoelen'));
              if(!text)return true;
              const range=document.createRange();range.selectNodeContents(text);
              return range.getClientRects().length===1;
            }'''),width
    # Small rendered formation discs have an extended touch area. Check
    # their actual touch targets separately, without changing the size count.
    if key=='go15:Tactiek:Opstelling' and info['smal']:
        dots=p.locator('#formation button.formdot')
        expect(dots).to_have_count(5)
        assert info['smal']==5 and len(info['small'])==5
        assert all(label.startswith('button.formdot') for label,*_ in info['small'])
        for i in [1,2,3,4,0]:
            dot=dots.nth(i)
            pt=dot.evaluate("""e=>{
              e.scrollIntoView({block:'center',behavior:'instant'});
              const b=e.getBoundingClientRect(),r=e.closest('#formation').getBoundingClientRect();
              const x=b.x+b.width/2,y=b.y+b.height/2;
              const inset=getComputedStyle(e,'::after').left;
              for(const [a,c] of [[-21,0],[21,0],[0,21],[0,-21]]){
                if(x+a<=r.left||x+a>=r.right||y+c<=r.top||y+c>=r.bottom)continue;
                if(e.contains(document.elementFromPoint(x+a,y+c)))return [x+a,y+c];
              }
              return null;
            }""")
            assert pt,(width,i)
            p.touchscreen.tap(*pt)
            expect(dot).to_have_class(re.compile(r'\bon\b'))
            expect(dot).to_have_attribute('aria-pressed','true')
            dot.tap()
            expect(dot).to_have_attribute('aria-pressed','false')
        info['tested_discs']=True
    return info

def trial(archive):
    blob=archive.read_bytes()
    print('SHA-256',sha256(blob).hexdigest(),flush=True)
    folder=None
    with ZipFile(BytesIO(blob)) as zipdata,ThreadingHTTPServer(('127.0.0.1',0),Pages) as server,sync_playwright() as pw:
        server.version=(1,zipdata)
        server.hits=Counter()
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with browser.new_context(locale='nl-NL',is_mobile=True,has_touch=True,device_scale_factor=2,
                   viewport={'width':1366,'height':1024},service_workers='block',reduced_motion='reduce') as context:
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto('http://127.0.0.1:'+str(server.server_port)+PREFIX)
                with TemporaryDirectory(dir=folder) as temp:
                    fixtures(BytesIO(blob),Path(temp))
                    import_fixture(page,Path(temp),'office',1366)
                page.set_default_timeout(25000)
                expect(page.locator('#toast')).to_be_hidden(timeout=12000)
                n=0
                for width,height in SIZES.items():
                    data=walk(page,folder,width,inspect,height=height)
                    names=[r['page'] for r in data]
                    broken=[r for r in data if r['over']>1 or r['clip'] or r['issues'] or r['klein'] or ((r['smal'] or r['small']) and not r.get('tested_discs'))]
                    n+=len(broken)
                    print(width,height,'tabs',len(data),'uniek',len(set(names)),
                          'overloop',sum(r['over']>1 for r in data),
                          'clip',sum(bool(r['clip']) for r in data),
                          'extra',sum(bool(r['issues']) for r in data),
                          'tekst<12',sum(r['klein'] for r in data),
                          'smalle knoppen',sum(r['smal'] for r in data),'van',sum(r['knoppen'] for r in data),flush=True)
                    print('Klein',[(r['page'],r['klein'],r['smal'],r['small'][:1]) for r in data if r['klein'] or r['smal']][:12],flush=True)
                    assert len(set(names))>=114,(width,len(set(names)))
                assert not errors,errors[:5]
                print('Aantal schermen met mogelijke afwijkingen',n)
                assert n==0
        finally:
            browser.close();server.shutdown()

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    trial(args.parse_args().archive)
