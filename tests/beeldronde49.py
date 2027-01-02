"""Herhaal de visuele ronde op de offline Pages-export met een gewoon carrièrebegin."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import seed_next_draw
from facilities import tap

def shot(p,out,tag):
    p.evaluate('document.fonts.ready')
    p.wait_for_timeout(145)
    p.screenshot(path=out/(tag+'.png'),animations='disabled')
    summary=p.evaluate("""()=>{
      const main=document.querySelector('#sheet[open]')||document.body;
      const stats=[...main.querySelectorAll('button,a,summary,select,input,h1,h2,h3,h4,b,strong,small,span,p,label')]
        .filter(n=>n.offsetWidth&&n.offsetHeight&&getComputedStyle(n).visibility!=='hidden')
        .map(n=>{
          const b=n.getBoundingClientRect(),css=getComputedStyle(n);
          return {tag:n.tagName,id:n.id,kind:n.className,action:n.dataset.act,text:n.innerText?.trim().slice(0,122),
          x:Math.round(b.x),y:Math.round(b.y),width:Math.round(b.width),height:Math.round(b.height),font:css.fontSize,color:css.color,
          clipped:n.clientWidth&&n.scrollWidth>n.clientWidth+1};
        });
      return {viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,
        top:window.scrollY,contentHeight:main.scrollHeight,shown:stats.filter(x=>x.y>=0&&x.y<innerHeight).length,
        clipped:stats.filter(x=>x.clipped),buttons:stats.filter(x=>x.action).map(x=>[x.action,x.text,x.y]),
        small:stats.filter(x=>x.tag==='BUTTON'&&(x.height<32||x.width<32)),stats,text:main.innerText};
    }""")
    (out/(tag+'.json')).write_text(json.dumps(summary,ensure_ascii=False,indent=2))
    print(tag,summary['contentHeight'],summary['documentWidth'],len(summary['clipped']),len(summary['small']),flush=True)

def tour(p,out):
    p.set_viewport_size(dict(width=390,height=844))
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    def picture(name):shot(p,out,name)
    def visit(hub):
        tap(p,'tab:Menu')
        tap(p,'go15:'+hub+':')
    picture('00-thuis')
    tap(p,'setup:career')
    picture('01-carriere')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    picture('02-clubs')
    tap(p,'pickteam:c0')
    seed_next_draw(p,23901)
    tap(p,'previewClub')
    expect(p.locator('#sheet .challengeBrief')).to_contain_text('Bestuur',timeout=90000)
    picture('03-keuze')
    tap(p,'newcareer')
    expect(p.locator('.ctStart .challengeBrief')).to_contain_text('Bestuur',timeout=90000)
    picture('04-aanstelling')
    tap(p,'ct34:sign:c0')
    expect(p.locator('.turnDesk')).to_contain_text('Jij bent aan zet',timeout=90000)
    picture('05-overzicht')
    if p.locator('[data-act="guideSkip"]:visible').count():
        tap(p,'guideSkip')
        picture('06-overzicht-zonder-uitleg')
    tap(p,'go15:Inbox:')
    picture('07-inbox')
    tap(p,'tab:Selectie')
    picture('08-selectie')
    tap(p,'go15:Selectie:Contracten')
    picture('09-contracten')
    p.locator('[data-act^="renew:"]:visible').first.tap()
    expect(p.locator('#sheet [data-term]').first).to_be_visible()
    picture('10-verlengen')
    tap(p,'close')
    tap(p,'tab:Menu')
    picture('11-menu')
    tap(p,'go15:Geld:')
    picture('12-geld')
    tap(p,'go15:Geld:Prognose')
    picture('13-prognose')
    tap(p,'tab:Kalender')
    picture('14-kalender')
    tap(p,'tab:Transfers')
    picture('15-transfers')
    visit('Tactiek')
    tap(p,'go15:Tactiek:Opstelling')
    picture('16-opstelling')
    tap(p,'go15:Tactiek:Voorbereiding')
    picture('17-voorbereiding')
    if p.locator('[data-act="prep"]:visible').count():
        tap(p,'prep')
        picture('18-wedstrijd')
    return

def run(archive,out):
    print(archive,sha256(archive.read_bytes()).hexdigest(),flush=True)
    expect.set_options(timeout=90000)
    out.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,archive,touch=True) as p:
            try:tour(p,out)
            except Exception:
                shot(p,out,'stop')
                raise
        browser.close()

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('map',type=Path)
    args.add_argument('--zip',type=Path,default=ZIP)
    a=args.parse_args()
    run(a.zip,a.map)
