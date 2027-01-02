"""Vergelijk de offline spelkeuzes met gewone en dubbele tekst, ook via aanraking en toetsenbord."""
from argparse import ArgumentParser
from pathlib import Path
import re
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from mobile import act,seed_next_draw
from lezen import LARGE
from contrast49 import contrast
from oudemodi49 import LIST

DOUBLE=LARGE.replace('#app *:not(svg,svg *)','#sheet[open] *:not(svg,svg *),#app *:not(svg,svg *)')
# Native selectors wrap a second, visible presentation of their selected value.
# Include it in the checks even where the invisible native face would fit.
CHECK="""()=>{
 const root=document.querySelector('#sheet[open]')||document.querySelector('.landing31');
 const hit=e=>e.matches('button,summary,input,select');
 const all=[...root.querySelectorAll('button,summary,label,input,select,h2,h3,b,strong,.pickSelect49 span,.picker span,.modes31 span,.picked small,.sheetbody,.pick-head,.customTeams49,.friendRow')].filter(e=>
  e.offsetWidth&&e.offsetHeight&&!e.closest('details:not([open]) > :not(summary)'));
 const detail=e=>[e.id||e.className||e.tagName,e.textContent.trim().slice(0,22),e.offsetWidth,e.offsetHeight,e.scrollWidth,e.scrollHeight];
 const clipped=[root,...all].filter(e=>e.clientWidth>0&&(e.scrollWidth-e.clientWidth>1||
   e!==root&&e.scrollHeight-e.clientHeight>2)&&!e.closest('.formboard,.presets21,.friendTeam49')).map(detail);
 const buttons=all.filter(e=>hit(e)&&e.closest('.picker,.pickLabels49,.customTeams49,.pickSelect49,.modes31,.cupSelect49,.friendRow,header'));
 const small=buttons.filter(e=>Math.min(e.offsetHeight,e.offsetWidth)<44).map(detail);
 const title=root.querySelector('header h2'),x=root.querySelector('header .close');
 if(title&&x&&title.getBoundingClientRect().right>x.getBoundingClientRect().left+1)clipped.push('titel');
 return {clipped,small,n:buttons.length,over:Math.max(document.documentElement.scrollWidth-innerWidth,root.scrollWidth-root.clientWidth)};
}"""

def fit(p,tag,images):
    normal=p.viewport_size
    for width,height in [(320,568),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        for scale in [1,2]:
            if scale==2:p.evaluate(DOUBLE)
            data=p.evaluate(CHECK)
            key=f'{tag}-{width}-{scale}'
            if images:
                p.screenshot(path=images/(key+'.png'),animations='disabled')
            if scale==2:p.evaluate('window.normal()')
            assert not data['clipped'] and not data['small'] and data['over']<=1,(key,data)
    p.set_viewport_size(normal)
    print(tag,'past',flush=True)

def choose(p,id):
    p.locator('.picker:visible [data-act="pickteam:'+id+'"]').tap()
    expect(p.locator('.picker:visible .findTeam49')).to_have_count(0)

def test(p,tmp,images):
    p.set_viewport_size(dict(width=320,height=660))
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    expect(p.locator('[data-act="setup:local"]')).to_contain_text('Duel met z’n tweeën')
    expect(p.locator('[data-act="tacticsLab"]')).to_contain_text('Teken je opstelling')
    fit(p,'start',images)
    act(p,'setup:career')
    fit(p,'carriere',images)
    find=p.locator('.findTeam49')
    ink,alpha,background=find.evaluate("""e=>{
        const fg=getComputedStyle(e,'::placeholder');
        return [fg.color,fg.opacity,getComputedStyle(e).backgroundColor];
    }""")
    def rgb(value):return tuple(int(n) for n in re.findall(r'\d+',value)[:3])
    ratio=contrast(rgb(ink),float(alpha),rgb(background))
    print('Contrast zoektekst',round(ratio,2),flush=True)
    assert ratio>=4.5
    find.fill('onbekende voetbalclub')
    expect(p.locator('.pickResults49 [role=status]')).to_contain_text('Geen team')
    find.fill('la coruna')
    expect(p.locator('[data-act="pickteam:c900133"]')).to_contain_text('Deportivo La Coruña')
    fit(p,'zoeken',images)
    find.fill('')
    expect(p.locator('[data-act^="pickleague:"]')).to_have_count(8)
    act(p,'pickleague:1')
    fit(p,'divisies',images)
    act(p,'pickdivision:1:0')
    fit(p,'clubs',images)
    act(p,'pickleague:1')
    act(p,'pickroot')
    clubs=p.evaluate(LIST,'homeclub')
    assert len(set(clubs))==len(clubs)==272
    find.fill('psv')
    p.locator('[data-act="pickteam:c0"]').press('Enter')
    expect(p.locator('.picked')).to_be_focused()
    p.locator('.pickLabels49 summary').tap()
    expect(p.locator('.pickLabels49 p')).to_be_visible()
    p.locator('.pickLabels49 summary').tap()
    seed_next_draw(p,23901)
    act(p,'previewClub')
    root=p.locator('.challengeBrief')
    expect(root).to_contain_text('Gemiddelde van je beste vijf',timeout=90000)
    root.locator('summary').tap()
    fit(p,'beste-vijf',images)
    preview=root.text_content()
    p.locator('.picked').tap()
    act(p,'pickcancel')
    expect(root).to_have_text(preview)
    p.locator('.picked').tap()
    find.fill('la coruna')
    choose(p,'c900133')
    expect(root).to_have_count(0)
    expect(p.locator('[data-act="previewClub"]')).to_be_visible()
    act(p,'close')
    for mode in ('quick','training','local'):
        act(p,'setup:'+mode)
        if mode=='quick':
            for value,name in [('40','Lerend'),('65','Ervaren'),('80','Sterk'),('92','Expert'),('52','Gevorderd')]:
                p.select_option('#level',value)
                expect(p.locator('.pickSelect49:has(#level)>span')).to_have_text(name)
                expect(p.locator('#levelHelp')).to_contain_text(name)
        if mode!='training':p.select_option('#dueltype','pen')
        for field in ('homeclub','awayclub'):
            assert p.evaluate(LIST,field)==clubs
        home=p.locator('[data-field=homeclub]')
        away=p.locator('[data-field=awayclub]')
        home.locator('.picked').tap()
        act(p,'picknational')
        expect(p.locator('[data-act^="pickteam:"]')).to_have_count(87)
        find.fill('arabische')
        choose(p,'nUAE')
        expect(home.locator('.picked')).to_contain_text('Verenigde Arabische Emiraten')
        away.locator('.picked').tap()
        act(p,'picknational')
        find.fill('arabische')
        choose(p,'nUAE')
        expect(away.locator('.picked')).to_contain_text('Verenigde Arabische Emiraten')
        assert home.locator('input').input_value()!='nUAE'
        if mode!='training':
            expect(p.locator('#length')).to_be_hidden()
            expect(p.locator('.pickSelect49:has(#length)')).to_be_hidden()
            p.select_option('#dueltype','golden')
            expect(p.locator('#length')).to_be_visible()
        if mode=='quick':expect(p.locator('#level')).to_have_value('52')
        fit(p,mode,images)
        act(p,'close')
    print('Alle 40 lijsten gelijk bij carrière en de zes teamkeuzes',flush=True)
    act(p,'setup:cup16')
    for idx in range(7):
        act(p,'pickcup:'+str(idx))
        if idx==0:
            p.select_option('#land16','nUAE')
            p.select_option('#local16','2')
            expect(p.locator('#cupShare49')).to_be_visible()
            expect(p.locator('.pickSelect49:has(#land16)>span')).to_contain_text('Verenigde Arabische Emiraten')
            fit(p,'landen',images)
        else:
            assert p.locator('#land16 option').count()>=8
            expect(p.locator('#cupShare49')).to_be_hidden()
    act(p,'close')
    act(p,'friendsCup')
    expect(p.get_by_role('dialog')).to_have_accessible_name('Vriendenbeker')
    options=p.locator('#friendEntries select').evaluate_all("""a=>a.map(e=>[...e.options].map(x=>x.value).filter(x=>x.startsWith('c')))""")
    def groups(ids):return sorted(ids[i:i+34] for i in range(0,len(ids),34))
    assert len(options)==6 and all(groups(r)==groups(clubs) for r in options)
    p.select_option('#friendClub0','nUAE')
    p.select_option('#friendClub1','c900133')
    p.select_option('#friendCount','6')
    p.select_option('#friendOrder','entered')
    p.locator('[data-shift="0,1"]').tap()
    for i,name in enumerate(('Deportivo La Coruña','Verenigde Arabische Emiraten')):
        field=p.locator('#friendClub'+str(i))
        visible=field.locator('xpath=following-sibling::span')
        n,r=field.locator('option:checked').inner_text().rsplit(' · ',1)
        assert n==name
        expect(visible).to_contain_text(n)
        expect(visible.locator('strong')).to_have_text(r)
        expect(field).to_have_accessible_name('Team op plek '+str(i+1)+' · basissterkte')
    p.locator('#friendClub0').scroll_into_view_if_needed()
    fit(p,'vrienden',images)
    act(p,'close')
    act(p,'setup:custom')
    assert p.evaluate(LIST,'addition')==clubs
    act(p,'ownCustom49:2')
    own=p.locator('[data-act="ownCustom49:0"]')
    name=own.locator('span').evaluate('e=>e.firstChild.nodeValue')
    expect(own).to_have_attribute('aria-pressed','true')
    act(p,'pickroot')
    find.fill(name)
    duplicate=p.locator('[data-act^="pickteam:"] span').evaluate_all("([ ...els ],name)=>els.find(e=>e.firstChild.nodeValue===name).parentElement.dataset.act",name)
    act(p,duplicate)
    act(p,'addclub')
    expect(p.locator('#toast')).to_contain_text('speelt al mee')
    act(p,'pickroot')
    act(p,'pickcancel')
    act(p,'removeclub:1')
    expect(p.locator('[data-act=newcustom]')).to_be_disabled()
    for _ in range(5):act(p,'addclub')
    expect(p.locator('[data-act=addclub]')).to_have_count(0)
    fit(p,'eigen',images)
    act(p,'newcustom')
    expect(p.locator('.bar15')).to_contain_text(name,timeout=90000)
    w=export(p,tmp/'competitie.gz',download_timeout=90000)
    assert w['club']==w['custom'][0] and w['teams'][w['club']]['name']==name
    assert len(set(w['custom']))==8
    print('Alle acht clubkiezers, zeven toernooien, zes vrienden en eigen speelclub gecontroleerd',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--images',type=Path)
    opt=args.parse_args()
    if opt.images:opt.images.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as p:test(p,Path(temp),opt.images)
        finally:
            browser.close()
