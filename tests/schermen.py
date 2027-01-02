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

def office_palette(page,key):
    """Meet het zichtbare verloop in de gecombineerde PSV/Magdeburg-carrière."""
    colours=['c95','#2064c7','#ffffff'] if key.startswith('go15:Eigendom:') else ['c0','#e33445','#ffffff']
    errors=page.evaluate("""([club,first,second])=>{
      const errors=[];
      const bar=document.querySelector('.bar15 .homeClub345');
      if(bar?.dataset.act!=='clubpage:'+club)errors.push(['club',bar?.dataset.act]);
      for(const selector of ['.bar15','.pages15','.nav15']){
        const el=document.querySelector(selector);
        if(!el){errors.push([selector,'ontbreekt']);continue}
        const css=getComputedStyle(el),value=k=>css.getPropertyValue('--ssl-'+k).trim().toLowerCase();
        if(value('club')!==first||value('trim')!==second)errors.push([selector,value('club'),value('trim')]);
        const bg=selector==='.pages15'?getComputedStyle(el,'::before'):css;
        if(!bg.backgroundImage.includes('gradient(')||bg.visibility!=='visible'||bg.display==='none')errors.push([selector,bg.backgroundImage]);
        if(selector!=='.pages15')continue;
        if(bg.position!=='fixed'||bg.pointerEvents!=='none'||bg.content==='none'||parseFloat(bg.height)<innerHeight-1)
          errors.push(['schermvlak',bg.position,bg.content,bg.height,innerHeight]);
        // Use the browser to resolve both the authored and the expected
        // stops, so srgb and rgba serialisations can be compared.
        const probe=document.createElement('span');
        probe.style.cssText='position:fixed;visibility:hidden';
        document.body.append(probe);
        for(const [hex,amount] of [[first,20],[second,10]]){
          probe.style.backgroundImage='radial-gradient(color-mix(in srgb,'+hex+' '+amount+'%,transparent),transparent)';
          const stop=getComputedStyle(probe).backgroundImage.slice('radial-gradient('.length).split('),')[0];
          if(!stop||!bg.backgroundImage.includes(stop))errors.push([selector,hex,bg.backgroundImage]);
        }
        probe.remove();
      }
      return errors;
    }""",colours)
    assert not errors,(key,errors)


def walk(page,folder,width,visit=inspect,*,height=None):
    results=[]
    page.set_viewport_size(dict(width=width,height=height or (844 if width==390 else 568)))
    click(page,'tab:Menu')
    menu=page.locator('.hub15 [data-act^="go15:"]')
    sections=menu.evaluate_all("a=>a.map(b=>b.dataset.act)")
    assert len(sections)==16,sections
    for target in sections:
        if not menu.count():click(page,'tab:Menu')
        page.locator('.hub15 [data-act="'+target+'"]').first.tap()
        if target=='go15:Eigendom:':
            office_palette(page,target+'Mijn club')
            results.append(visit(page,folder,width,target+'Mijn club'))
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
                active=key.replace('go15:Scout:Shortlist','go15:Transfers:Shortlist')
                expect(page.locator('.rail15 .on')).to_have_attribute('data-act',active,timeout=3000)
            office_palette(page,key)
            results.append(visit(page,folder,width,key))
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
            expect(page.locator('#toast')).to_be_hidden(timeout=12000)
            results=walk(page,a.folder,390)+walk(page,a.folder,320)
            issues=[(v['page'],v['width'],v['overloop'],v['clip'])for v in results if v['clip'] or v['overloop']>1]
            if not a.inspect:assert not issues,issues
        browser.close()
