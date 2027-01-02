"""35-06 · Open drie carrièreonderdelen offline en gebruik de details.
Optionele --shots bewaart de eerste schermen. De proef ondertekent niets.
"""
from argparse import ArgumentParser
from json import loads,dumps
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import DIST,ZIP,install,export
from facilities import load,tap
from beslisagenda import SIZES
from lezen import CHECK,LARGE

def check(p,folder,shots):
    save=folder/'club.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=C.createWorld('c0',23901);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",save],check=True)
    before=loads(save.read_text())['w']
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    load(p,save)
    p.set_default_timeout(30000)
    expect(p.locator('#toast')).to_be_hidden(timeout=25000)
    def view(label,controls):
        for width,height in SIZES:
            p.set_viewport_size(dict(width=width,height=height))
            for scale in [1,2]:
                if scale==2:p.evaluate(LARGE)
                p.evaluate('async()=>{await document.fonts.ready;scrollTo(0,0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}')
                # The inbox title remains accessible in a clipped 1px label on narrow screens.
                result=p.evaluate(CHECK.replace('e.clientWidth&&e.clientHeight', """e.clientWidth&&e.clientHeight&&
                  !(e.matches('.postTitle49')&&e.clientWidth===1&&e.clientHeight===1&&getComputedStyle(e).clipPath==='inset(100%)')"""))
                check=p.evaluate("""selectors=>{
                  const issue=[],visible=[];
                  const nav=document.querySelector('.nav15').getBoundingClientRect();
                  const bottom=nav.width>=innerWidth*.7?nav.top:innerHeight;
                  for(const s of selectors){
                    const e=[...document.querySelectorAll(s)].find(x=>x.offsetWidth);
                    if(!e){issue.push('ontbreekt '+s);continue}
                    const b=e.getBoundingClientRect();
                    if(b.width<39.9||b.height<39.9)issue.push([s,b.width,b.height]);
                    if(b.top>=0&&b.bottom<=bottom+1)visible.push(s);
                  }
                  for(const e of document.querySelectorAll('.cashSum49>span')){
                    if(!e.offsetWidth)continue;
                    const r=document.createRange();r.selectNodeContents(e);
                    if(r.getClientRects().length!==1||e.scrollWidth>e.parentElement.clientWidth+1)issue.push(e.innerText);
                  }
                  return {visible:visible.length,issue,height:document.querySelector('.pages15').scrollHeight}
                }""",controls)
                print(label,width,scale,dumps({**result,**check},ensure_ascii=False),flush=True)
                if shots and width in [320,390]:
                    p.screenshot(path=shots/f'{label}-{width}-{scale}.png',animations='disabled')
                if result['hidden'] or result['over']>1 or check['issue']:errors.append((label,width,scale,result,check))
                if scale==1 and width in (320,390) and not check['visible']:errors.append((label,width,'geen ingang'))
                if scale==2:p.evaluate('normal()')
        p.set_viewport_size(dict(width=390,height=844))
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Planning')
    expect(p.locator('.plStats strong')).to_have_text(['9 / 9','5','4'])
    expect(p.locator('.planLead49')).to_contain_text('selectie van 8 spelers')
    expect(p.locator('.entry43 summary').first).to_contain_text('22 jul')
    view('planning',['.plView .actions button','.entry43 summary','.cover42 summary'])
    p.locator('.entry43 summary').first.tap()
    expect(p.locator('.players43').first).to_be_visible()
    p.locator('.entry43 summary').first.tap()
    p.locator('.cover42 > summary').tap()
    expect(p.locator('.stages42 article')).to_have_count(3)
    p.locator('.cover42 > summary').tap()
    panes=p.locator('[data-topics=planning] .topicChoices button')
    assert panes.count()==5
    for pane in panes.all():
        target=p.locator('#'+pane.get_attribute('aria-controls'))
        expect(target).to_be_empty()
        pane.tap()
        expect(target).to_be_visible()
        assert target.inner_text().strip()
        pane.tap()
        expect(target).to_be_hidden()
    tap(p,'tab:Transfers')
    expect(p.locator('.clock31 summary')).to_contain_text('Clubkas')
    expect(p.locator('.clock31 summary')).to_contain_text('Open t/m 31 jul')
    balance=p.locator('.clock31 summary .cashSum49').text_content()
    view('transfers',['#markettext','[data-act=findmarket]','[data-act=showfilters]','#marketfilter'])
    p.locator('.clock31 summary').tap()
    expect(p.locator('.market-outlook')).to_contain_text('Verwacht saldo')
    p.locator('.clock31 summary').tap()
    tap(p,'showfilters')
    expect(p.locator('#more-filters')).to_be_visible()
    tap(p,'filterpane:stats')
    tap(p,'applyfilters')
    tap(p,'marketStats')
    expect(p.locator('.abilities16').first).to_be_visible()
    name=p.locator('.findName49 strong').first.inner_text()
    p.locator('#markettext').fill(name)
    p.locator('#markettext').press('Enter')
    first=p.locator('.findName49 strong').first
    expect(first).to_have_text(name)
    first.tap()
    expect(p.locator('#sheet')).to_contain_text(name)
    tap(p,'close')
    expect(p.locator('#markettext')).to_have_value(name)
    tap(p,'tab:Menu')
    tap(p,'go15:Geld:')
    assert p.locator('.vault31 h2').text_content()==balance
    view('geld',['.payment49','.payRoutes49 button','.explain49 summary'])
    p.locator('.explain49 summary').first.tap()
    expect(p.locator('.explain49 .moneyrow').first).to_be_visible()
    p.locator('.payRoutes49 button').first.tap()
    expect(p.locator('.moneyBrief')).to_be_visible()
    tap(p,'back15')
    expect(p.locator('.vault31')).to_be_visible()
    expect(p.locator('.explain49 .moneyrow').first).to_be_visible()
    p.locator('.payRoutes49 button').last.tap()
    expect(p.locator('.rail15 .on')).to_contain_text('Boekhouding')
    tap(p,'tab:Overzicht')
    after=export(p,folder/'controle.gz',download_timeout=90000)
    for k in ['year','day','offers','moves','deals']:assert before.get(k)==after.get(k),k
    for k in ['cash','flows']:assert before['teams']['c0'].get(k)==after['teams']['c0'].get(k),k
    assert not errors,errors[:5]
    print('42 schermstanden, vijf planningsdelen, zoeken, spelerskaart, kas, prognose en boekhouding. Geen opdracht of betaling aangemaakt.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as p:check(p,Path(temp),opt.shots)
        finally:browser.close()
