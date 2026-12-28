"""Controleer alle echte menu-ingangen en maak per breedte controlebeelden."""
import argparse
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,ZIP
from owner_office import fixtures,import_fixture
from taken import METRICS

CLIP="""()=>{
 const root=document.querySelector('.pages15'),r=e=>e.getBoundingClientRect();
 const hits=[];
 for(const el of root.querySelectorAll('*')){
   if(el.clientWidth<=1&&el.clientHeight<=1&&getComputedStyle(el).position==='absolute')continue;
   if(!el.clientWidth||el.scrollWidth<=el.clientWidth+2||el.closest('details:not([open]) > :not(summary)'))continue;
   if(!['hidden','clip'].includes(getComputedStyle(el).overflowX)||el.matches('select,input,textarea'))continue;
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
   const range=document.createRange(),right=r(el).right;
   let node;
   while(node=walker.nextNode()){
     if(!node.nodeValue.trim())continue;
     range.selectNodeContents(node);
     if(range.getBoundingClientRect().right>right+2){
       hits.push([el.tagName,el.className,node.nodeValue.trim().slice(0,55)]);break;
     }
   }
 }
 return hits;
}"""

def inspect(page,folder,width,key):
    page.evaluate('async()=>{await document.fonts.ready;scrollTo(0,0)}')
    result=page.evaluate(METRICS)
    result['clip']=page.evaluate(CLIP)
    if result['klein'] or result['smal']:
        result['aandacht']=page.evaluate("""()=>{
          const found=new Set();
          for(const e of document.querySelectorAll('.pages15 *')){
            const r=e.getBoundingClientRect();
            if(!r.width||!r.height||e.closest('details:not([open]) > :not(summary)'))continue;
            const size=parseFloat(getComputedStyle(e).fontSize);
            if(size<12&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||
               e.matches('button,select,input:not([type=hidden]),summary')&&Math.min(r.width,r.height)<43.9){
              const tag=x=>x.tagName+'.'+x.className;
              found.add([tag(e.parentElement.parentElement),tag(e.parentElement),tag(e),size].join(' '));
            }
          }
          return [...found];
        }""")
    result['page']=key
    result['width']=width
    print(json.dumps(result,ensure_ascii=False),flush=True)
    file=folder/(str(width)+'-'+key.replace(':','-')+'.png')
    page.screenshot(path=file,animations='disabled')
    return result

def walk(page,folder,width):
    results=[]
    page.set_viewport_size(dict(width=width,height=844 if width==390 else 568))
    click(page,'tab:Menu')
    menu=page.locator('.hub15 [data-act^="go15:"]')
    sections=menu.evaluate_all("a=>a.map(b=>b.dataset.act)")
    assert len(sections)==16,sections
    for target in sections:
        if not menu.count():click(page,'tab:Menu')
        page.locator('.hub15 [data-act="'+target+'"]').first.tap()
        if target=='go15:Eigendom:':
            results.append(inspect(page,folder,width,target+'Mijn club'))
            click(page,'go15:Eigendom:Belangen')
        rail=page.locator('.rail15 button[data-act]')
        links=rail.evaluate_all("a=>a.map(b=>b.dataset.act)")
        assert links or target=='go15:Inbox:',target
        for key in links or [target+'Post']:
            if key=='go15:Eigendom:Mijn club':continue
            if links:
                if not page.locator('.rail15 [data-act="'+key+'"]').count():
                    click(page,'tab:Menu')
                    page.locator('.hub15 [data-act="'+target+'"]').first.tap()
                page.locator('.rail15 [data-act="'+key+'"]').first.tap()
                active=key.replace('go15:Scout:Rapporten','go15:Transfers:Rapporten').replace('go15:Scout:Shortlist','go15:Transfers:Shortlist')
                expect(page.locator('.rail15 .on')).to_have_attribute('data-act',active,timeout=3000)
            results.append(inspect(page,folder,width,key))
    assert len(set(m['page'] for m in results))>=111,len(results)
    return results

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('folder',type=Path)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--fixture',type=Path)
    args.add_argument('--inspect',action='store_true')
    a=args.parse_args()
    a.folder.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir='dist') as tmp,sync_playwright() as pw:
        source=a.fixture or Path(tmp)
        if not a.fixture:fixtures(a.archive,source)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,a.archive,touch=True) as page:
            import_fixture(page,source,'office',390)
            results=walk(page,a.folder,390)+walk(page,a.folder,320)
            issues=[(v['page'],v['width'],v['overloop'],v['clip'])for v in results if v['clip'] or v['overloop']>1]
            if not a.inspect:assert not issues,issues
        browser.close()
