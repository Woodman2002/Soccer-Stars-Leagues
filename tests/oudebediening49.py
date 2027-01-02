"""Vergelijk een gevuld tweede seizoen en test herstel en bediening in de offline ZIP.

Genereer oudvrij en oudvol met tools/oudesessie49.mjs op de bijbehorende bron.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from gzip import decompress
from json import dumps,loads
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from facilities import tap
from opslag49 import RAW
from lezen import CHECK,LARGE
from beslisagenda import SIZES,back

def snapshot(p,shots,name):
    if shots:p.screenshot(path=shots/(name+'.png'),animations='disabled')

def view(p,version,shots,label,issues):
    states=[]
    for width,height in [*SIZES[:-1],(1180,820),SIZES[-1]]:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('async()=>{await document.fonts.ready;scrollTo(0,0)}')
        for scale in [1,2]:
            if scale==2:p.evaluate(LARGE)
            p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            data=p.evaluate(CHECK)
            measured=p.evaluate("""()=>{
             const nav=document.querySelector('.nav15'),menu=nav.querySelector('[data-act="tab:Menu"]');
             const b=menu.getBoundingClientRect(),labels=[...nav.querySelectorAll('button span')].map(e=>e.getBoundingClientRect());
             const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button');
             const collision=labels.some((r,i)=>i>0&&r.top<labels[i-1].bottom-.5&&r.left<labels[i-1].right-.5);
             const back=document.querySelector('.head15 [data-act=back15]')?.getBoundingClientRect();
             const title=document.querySelector('.head15 h2')?.getBoundingClientRect();
             const titleClear=!back||title.left-back.right>=4;
             const rail=document.querySelector('.rail15'),expand=document.querySelector('.expand15');
             const reachable=!rail||rail.scrollWidth<=rail.clientWidth+1||!!expand?.offsetWidth;
             return [hit===menu,collision,b.height,titleClear,reachable];
            }""")
            if version=='na':
                # The final control must be movable above the actual menu,
                # including on tablets after a rotation and at larger type.
                reachable=p.evaluate("""async()=>{
                  const list=[...document.querySelectorAll('.pages15 button, .pages15 input, .pages15 select,.pages15 summary')]
                    .filter(e=>e.offsetWidth&&e.offsetHeight&&!e.disabled&&!e.closest('details:not([open]) > :not(summary)'));
                  const last=list.at(-1);
                  if(!last)return true;
                  last.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'});
                  await new Promise(resolve=>requestAnimationFrame(resolve));
                  const b=last.getBoundingClientRect();
                  const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
                  scrollTo(0,0);
                  return last.contains(hit)||last.dataset.act||last.innerText.slice(0,50)||'onbereikbaar';
                }""")
                measured.append(reachable is True)
                if reachable is not True:print('laatste knop',label,width,scale,reachable,flush=True)
            entry=dict(version=version,screen=label,width=width,height=height,scale=scale,**data,nav=measured)
            if data['over']>1 or data['hidden'] or not measured[0] or measured[1] or not all(measured[3:]):
                issues.append(entry);print('LET OP',dumps(entry,ensure_ascii=False),flush=True)
            states.append(entry)
            if scale==1 or width in (320,390,844):
                snapshot(p,shots,f'{version}-{label}-{width}-{scale}')
            if label=='financien':
                vault=p.locator('.vault31 h2')
                lines=vault.evaluate("""e=>{
                  e.scrollIntoView({block:'center',behavior:'instant'});
                  // Measure the currency text. Child boxes include leading above the glyphs.
                  const r=document.createRange(),lines=new Set();
                  const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
                  for(let n=walker.nextNode();n;n=walker.nextNode()){
                    r.selectNodeContents(n);
                    for(const rect of r.getClientRects())if(rect.width>0)lines.add(rect.top);
                  }
                  return lines.size;
                }""")
                if scale==2 and width in (320,390):
                    snapshot(p,shots,f'{version}-bedrag-{width}-{scale}')
                if lines!=1:
                    print('Afbreking bedrag',width,scale,lines,flush=True)
                    if version=='na':issues.append(('bedrag',width,scale))
                p.evaluate('scrollTo(0,0)')
            if scale==2:p.evaluate('normal()')
    print(version,label,len(states),'metingen',flush=True)

def validate(p,version,folder,shots,inspect=False):
    p.set_default_timeout(20000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=568))
    issues=[]
    assert p.locator('.landing31 .primary').count()==1
    def add(source,title):
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(folder/(source+'.json.gz'))
        hero=p.locator('.hero31')
        expect(hero).to_contain_text(title,timeout=90000)
        expect(p.locator('#toast')).not_to_be_visible(timeout=5500)
        snapshot(p,shots,version+'-'+source)
        return hero.locator('[data-act^="load:"]').get_attribute('data-act').split(':')[1]
    free=add('oudvrij','Zonder club')
    if version=='na':
        expect(p.locator('.hero31')).to_contain_text('vacatures')
        expect(p.locator('.hero31')).not_to_contain_text('Roeselare')
    source=loads(decompress((folder/'oudvol.json.gz').read_bytes()))['w']
    club=source['teams'][source['club']]['name']
    career=add('oudvol',club)
    assert career!=free
    expect(p.locator('#saves summary')).to_contain_text('2 carrières')
    click(p,'load:'+career)
    expect(p.locator('.bar15')).to_contain_text(club,timeout=45000)
    for label,route in [
        ('overzicht',[]),('selectie',['tab:Selectie']),('planning',['go15:Selectie:Planning']),
        ('transfers',['tab:Transfers']),('agenda',['tab:Kalender']),
        ('financien',['tab:Menu','go15:Geld:']),('historie',['tab:Menu','go15:Historie:'])]:
        for key in route:click(p,key)
        view(p,version,shots,label,issues)
    click(p,'tab:Overzicht')
    saved=export(p,folder/('oud-hervat-'+version+'.json.gz'))
    for field in ('club','year','day','seed'):assert saved[field]==source[field]
    for key in ('scores','reports','winners','champions'):
        assert saved['history'][0].get(key)==source['history'][0].get(key),key
    print(version,'Actieve club, kalender en historisch archief gelijk',len(saved['history'][0]['scores']),flush=True)
    if version=='voor':return
    p.set_viewport_size(dict(width=320,height=568))
    p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    click(p,'tab:Menu')
    search=p.locator('#route49')
    search.fill('financien prognose')
    p.set_viewport_size(dict(width=320,height=324))
    search.press('ArrowDown')
    result=p.locator('#routes49 button:focus')
    expect(result).to_have_count(1)
    expect(result).to_be_in_viewport()
    assert result.evaluate("e=>getComputedStyle(e).outlineStyle!=='none'")
    result.press('Enter')
    expect(p.locator('.rail15 .on')).to_contain_text('Prognose')
    back(p)
    expect(search).to_have_value('financien prognose')
    p.set_viewport_size(dict(width=390,height=844))
    click(p,'tab:Overzicht')
    shared='header.mast [data-act="home"]'
    p.locator(shared).tap()
    expect(p.locator('.hero31')).to_contain_text(club)
    assert p.reload().from_service_worker
    expect(p.locator('.hero31')).to_contain_text(club)
    # Corrupt only the newest record in this disposable profile. A valid
    # index is important: the failure should happen upon opening, not listing.
    p.evaluate('id=>('+RAW+')(id,(s,id)=>s.put({id,corrupt:true},id))',career)
    click(p,'load:'+career)
    expect(p.locator('#sheet[open] [role=alert]')).to_contain_text('niet gewijzigd')
    snapshot(p,shots,version+'-herstel')
    expect(p.locator('#sheet [data-act=import]')).to_be_visible()
    click(p,'close')
    p.locator('#saves summary').tap()
    click(p,'load:'+free)
    expect(p.locator('.bar15')).to_contain_text('Vrije trainer',timeout=45000)
    assert p.reload().from_service_worker
    expect(p.locator('.hero31')).to_contain_text('Zonder club')
    unchanged=p.evaluate('id=>('+RAW+')(id,(s,id)=>s.get(id))',career)
    assert unchanged==dict(id=career,corrupt=True)
    print(version,'Profielen, herstel, 320 × 324 toetsenbordruimte, focus en terug gecontroleerd',flush=True)
    if not inspect:assert not issues,len(issues)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--before',type=Path)
    args.add_argument('--folder',type=Path,default=DIST)
    args.add_argument('--shots',type=Path)
    args.add_argument('--inspect',action='store_true')
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for version,archive in [('voor',opt.before),('na',opt.archive)]:
                if not archive:continue
                with install(browser,archive,touch=True) as p:
                    try:validate(p,version,opt.folder,opt.shots,opt.inspect)
                    except Exception:
                        print(p.locator('body').inner_text()[:620],flush=True)
                        snapshot(p,opt.shots,version+'-fout')
                        raise
        finally:browser.close()
