"""Herhaalbare start van de vijf beslissingen. Geen succes van een bod afdwingen."""
import argparse,json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,seed_next_draw,ZIP

METRICS="""()=>{
 const root=document.querySelector('.pages15'),r=e=>e.getBoundingClientRect();
 const visible=e=>r(e).width&&r(e).height&&!e.closest('details:not([open]) > :not(summary)');
 const text=[...root.querySelectorAll('*')].filter(e=>visible(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
 const controls=[...root.querySelectorAll('button,select,input:not([type=hidden]),summary')].filter(visible);
 return {woorden:root.innerText.trim().split(/\\s+/).length,hoogte:Math.round(r(root).height),
 schermen:Math.round(r(root).height/innerHeight*100)/100,teksten:text.length,
 klein:text.filter(e=>parseFloat(getComputedStyle(e).fontSize)<12).length,knoppen:controls.length,
 smal:controls.filter(e=>Math.min(r(e).width,r(e).height)<43.9).length,
 overloop:document.documentElement.scrollWidth-innerWidth,
 koppen:[...root.querySelectorAll('h2,h3,summary')].filter(visible).map(e=>e.innerText.slice(0,39)).slice(0,12),
 eerste:controls.filter(e=>e.hasAttribute('data-act')).map(e=>e.dataset.act).slice(0,10)};
}"""

def run(p,path,widths):
    p.set_default_timeout(30000)
    click(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    click(p,'pickteam:c0')
    seed_next_draw(p,23901)
    click(p,'newcareer')
    click(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=20000)
    if p.locator('[data-act="guideSkip"]:visible').count():click(p,'guideSkip')
    for section,sub in [('Selectie','Planning'),('Geld','Overzicht'),('Transfers','Markt'),('Competities','Competitie'),('Tactiek','Opstelling'),('Selectie','Contracten'),('Kalender','Agenda')]:
        click(p,'tab:Menu')
        p.locator('.hub15 [data-act^="go15:'+section+':"]').first.tap()
        if p.locator('[data-act="go15:'+section+':'+sub+'"]:visible').count():
            click(p,'go15:'+section+':'+sub)
        for width,height in widths:
            p.set_viewport_size(dict(width=width,height=height))
            p.evaluate('scrollTo(0,0)')
            p.wait_for_timeout(120)
            result=p.evaluate(METRICS)
            print(json.dumps(dict(section=section,sub=sub,width=width,**result),ensure_ascii=False),flush=True)
            assert result['overloop']<=1
            if width==390:p.screenshot(path=path/(section+sub+'.png'),full_page=True)
        if section=='Transfers':
            p.locator('.offer16[data-act^="bid:"]:visible').first.tap()
            expect(p.locator('#sheet')).to_be_visible()
            click(p,'close')
        if section=='Selectie' and sub=='Contracten':
            p.locator('[data-act^="renew:"]:visible').first.tap()
            expect(p.locator('#sheet')).to_be_visible()
            click(p,'close')

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('folder',type=Path)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--full',action='store_true')
    options=args.parse_args()
    options.folder.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,options.archive,touch=True) as page:
            run(page,options.folder,[(320,568),(390,844),(412,915),(844,390),(1280,800)] if options.full else [(390,844)])
        browser.close()
