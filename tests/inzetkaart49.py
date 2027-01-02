"""Eenzelfde play-off vanaf beide kanten, finales en de betekenis van een return."""
from argparse import ArgumentParser
from gzip import decompress
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap,load
from landen49 import go
from lezen import LARGE
from contrast49 import measure,STABLE

# Isolate the card. Only the fixture list and date are staged, never a winner
# of the upcoming game. League scheduling and eligibility have separate tests.
cases=[
 ('behoud','playoff',0,161,True,None,'Play-off om behoud'),
 ('promotie','playoff',0,161,False,None,'Play-off om promotie'),
 ('beker','cup',5,150,True,None,'Nationale beker'),
 ('europa','euro',5,143,False,None,'Champions League'),
 ('terug','euro',4,128,True,[1,3],'Champions League'),
 ('gelijk','wait',1,88,False,[2,2],'Wachtkamer'),
 ('achter','wait',1,88,True,[4,1],'Wachtkamer'),
 ('heen','euro',3,121,False,None,'Champions League'),
]

def setup(path,case):
    key,kind,stage,day,home,previous,expected=case
    data=json.loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
    w=data['w']
    w['day']=w['prepared']=day
    other='c8' if kind=='playoff' else 'c31'
    h,a=('c0',other) if home else (other,'c0')
    code='0' if kind=='euro' else 'Nederland'
    for game in w['fixtures']:
        if game['day']<=day:game['sc']=[0,0]
    sequence=w['seq']
    fixture=dict(id=f'f{sequence+1}',h=h,a=a,code=code,type=kind,day=day,stage=stage,ko=stage!=3)
    w['seq']+=2
    if previous:
        w['fixtures'].append(dict(id=f'f{sequence}',h=a,a=h,code=code,type=kind,day=day-7,stage=stage-1,ko=False,sc=previous))
        fixture['leg']=f'f{sequence}'
    w['fixtures'].append(fixture)
    path.write_text(json.dumps(data))
    return w

# Chromium counts the font's full em box towards scrollHeight even when a
# single uncut line fits. Check that full box against the badge, other team
# and containing boxes. Keep the existing width check in every case.
OVERFLOW = r"""el=>{
 const freeLine=e=>{
  if(!e.matches('.prepPair49>div>b')||e.childNodes.length!==1||
     e.firstChild.nodeType!==Node.TEXT_NODE)return false;
  const range=document.createRange(),style=getComputedStyle(e);
  range.selectNodeContents(e);
  const rects=range.getClientRects(),box=e.getBoundingClientRect();
  if(rects.length!==1||box.height+1<parseFloat(style.lineHeight))return false;
  const line=rects[0],pair=e.closest('.prepPair49');
  if(line.height<=box.height||line.bottom+1<box.top+e.scrollHeight)return false;
  for(let n=e;n;n=n.parentElement){
   const css=getComputedStyle(n),r=n.getBoundingClientRect();
   if(css.clipPath!=='none'||css.maskImage!=='none'||css.transform!=='none')return false;
   if(n===pair||css.overflowY!=='visible'||/paint|strict|content/.test(css.contain)){
    const top=r.top+n.clientTop,bottom=top+n.clientHeight;
    if(line.top<top||line.bottom>bottom)return false;
   }
   if(n===pair)break;
  }
  for(const other of pair.querySelectorAll('*')){
   if(other.contains(e))continue;
   const r=other.getBoundingClientRect();
   if(r.width&&r.height&&r.left<line.right&&r.right>line.left&&r.top<line.bottom&&r.bottom>line.top)return false;
  }
  return true;
 };
 return [el,...el.querySelectorAll('h2,.ticket-date,.prepMeta49,button,small,.firstLeg49,strong,b')]
  .filter(e=>e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1&&!freeLine(e)))
  .map(e=>[e.className,e.innerText.slice(0,40),e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]);
}"""


def verify_overflow(browser):
    # Isolated controls for the measuring tool, outside the installed game.
    p=browser.new_page()
    try:
        p.set_content("""<style>
        .prepPair49 {padding:24px}
        .prepPair49 b {display:block;width:max-content;font:700 64px/1 sans-serif}
        </style><section class="prepPair49"><div><b>Club</b><i></i></div></section>""")
        pair=p.locator('.prepPair49')
        assert pair.locator('b').evaluate('e=>e.scrollHeight>e.clientHeight+1')
        assert not pair.evaluate(OVERFLOW)
        for rule in ('b{max-width:20px}', 'b{overflow:hidden}', 'div{overflow:clip}',
                     'b{max-height:20px}', 'i{display:block;height:16px;margin-top:-8px}'):
            style=p.add_style_tag(content=rule)
            assert pair.evaluate(OVERFLOW),rule
            style.evaluate('e=>e.remove()')
            assert not pair.evaluate(OVERFLOW)
    finally:
        p.close()


def sizes(page,scope,key,opt):
    ax=page.context.new_cdp_session(page)
    for width in [320,390,844]:
        page.set_viewport_size(dict(width=width,height=390 if width==844 else 685))
        for scale in [1,2]:
            if scale==2:page.evaluate(LARGE)
            scope.evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
            page.evaluate(STABLE)
            bad=scope.evaluate(OVERFLOW)
            navigation(page,f'{key}-{width}-{scale}',opt)
            if width==320:
                q=measure(page,f'{key}-{width}-{scale}',ax,opt.shots)
                assert not q['unnamed'] and not q['failures'],q
                if not opt.baseline:assert not q['small'] and not q['controls'],q
            if not opt.baseline:assert not bad,(key,width,scale,bad)
            if scale==2:page.evaluate('normal()')
    ax.detach()
    page.set_viewport_size(dict(width=390,height=844))
    navigation(page,key+'-staand',opt)

def navigation(page,key,opt):
    menu=page.locator('.nav15 [data-act="tab:Menu"]')
    nav=menu.evaluate("""async el=>{
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const root=document.documentElement,b=el.getBoundingClientRect(),at=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
        const outer=[...document.querySelectorAll('#app *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2)
            .slice(0,8).map(e=>[e.className,e.innerText?.slice(0,24),e.getBoundingClientRect().right]);
        return {width:innerWidth,height:innerHeight,w:root.scrollWidth,x:scrollX,y:scrollY,
          visual:[visualViewport.width,visualViewport.height,visualViewport.scale],bottom:b.bottom,
          menu:el.contains(at),target:at?.className,outer};
    }""")
    if not nav['menu'] or nav['bottom']>page.viewport_size['height']+1 or nav['w']>page.viewport_size['width']:
        print('Navigatie',key,nav,flush=True)
        if opt.shots:page.screenshot(path=opt.shots/(key+'-navigatie.png'))
        assert opt.baseline,nav

def trial(browser,folder,opt,case):
    key,kind,stage,day,home,previous,expected=case
    path=folder/(key+'.json')
    w=setup(path,case)
    with install(browser,opt.archive,touch=True) as p:
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.emulate_media(reduced_motion='reduce')
        load(p,path)
        p.set_default_timeout(45000)
        expect(p.locator('#toast')).to_be_hidden(timeout=25000)
        card=p.locator('.matchDay49')
        expect(card).to_be_visible(timeout=45000)
        print(key,card.inner_text().replace('\n',' '),flush=True)
        before=card.inner_text()
        expect(card.locator('.ground21')).to_have_text('Thuis' if home else 'Uit')
        for action in ['cplay','csim','prep','opposition']:
            expect(card.locator(f'[data-act="{action}"]')).to_be_enabled()
        sizes(p,card,key,opt)
        if not opt.baseline:
            expect(card.locator('.ticket-date')).to_contain_text(expected)
            if stage==5:
                expect(card.locator('h2')).to_contain_text('Finale')
                expect(card.locator('.ticket-date svg')).to_have_count(1)
            if kind=='playoff':
                assert ('promotie' if home else 'behoud') not in before.lower(),before
            if previous or key=='heen':
                expect(card.locator('.ticket-date')).to_contain_text('terug' if previous else 'heen')
        go(p,'Tactiek','Voorbereiding')
        prep=p.locator('.prepMatch49')
        print(key,'voorbereiding',prep.inner_text().replace('\n',' '),flush=True)
        if not opt.baseline:
            expect(prep).to_contain_text(expected)
            if stage==5:expect(prep).to_contain_text('Finale')
            check_score(prep,key,previous)
        sizes(p,prep,key+'-plan',opt)
        tap(p,'tab:Kalender')
        game=p.locator('.cal28 .game28').filter(has_text='Thuis' if home else 'Uit').first
        if not opt.baseline:expect(game).to_contain_text(expected)
        tap(p,'tab:Overzicht')
        expect(card).to_have_text(before,use_inner_text=True)
        if not opt.baseline:
            check_score(card,key,previous)
            after=export(p,folder/(key+'.gz'))
            assert after['day']==day
            assert [(f['id'],f.get('sc')) for f in after['fixtures']]==[(f['id'],f.get('sc')) for f in w['fixtures']]
        assert not errors,errors

def check_score(area,key,previous):
    marker=area.locator('.firstLeg49')
    if previous:
        expected={'terug':'3–1 voor PSV','gelijk':'2–2','achter':'4–1 voor FC Eindhoven'}[key]
        expect(marker).to_contain_text('Heenduel')
        expect(marker).to_contain_text(expected)
    else:expect(marker).to_have_count(0)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    args.add_argument('--baseline',action='store_true')
    args.add_argument('--cases',nargs='+')
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            verify_overflow(browser)
            for case in cases:
                if not opt.cases or case[0] in opt.cases:trial(browser,Path(temp),opt,case)
        finally:browser.close()
