"""Drie gelijke jaarvergelijkingen. De trainer adviseert, alleen de eigenaar tekent."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap
from beslisagenda import layout,view

def watch(page):
    tap(page,'tab:Menu')
    tap(page,'go15:Geld:')
    page.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
    expect(page.locator('#sponsors42')).to_contain_text('Het bestuur tekent')

def offers(page,role):
    cards=page.locator('.sponsorOffers article')
    expect(cards).to_have_count(3)
    expect(page.locator('.offerTotal')).to_have_count(3)
    values=cards.evaluate_all("""all=>all.map(c=>[c.querySelector('h4').innerText,c.querySelector('.offerSum b').innerText,
          c.querySelector('.offerTotal b').innerText])""")
    print(role,values,flush=True)
    layout(page,None,role,'#sponsors42')
    page.set_viewport_size(dict(width=390,height=844))
    rect=cards.evaluate_all('all=>all.map(c=>c.getBoundingClientRect().toJSON())')
    assert all(rect[i]['bottom']<rect[i+1]['top']for i in [0,1])
    return values

def check(browser,root):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
function save(name){writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}))}
save('trainer');
D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
save('eigenaar');
""",root],check=True)
    with install(browser,ZIP,touch=True)as p:
        w=view(p,root,'trainer')
        watch(p)
        first=offers(p,'Trainer')
        expect(p.locator('[data-act^="sponsor42:"]')).to_have_count(0)
        tap(p,'advies49:c0:1')
        expect(p.locator('#sponsors42')).to_contain_text('Jouw advies')
        expect(p.locator('.advised49')).to_contain_text(first[1][0])
        tap(p,'advies49:c0:uit')
        expect(p.locator('.advised49')).to_have_count(0)
        tap(p,'advies49:c0:0')
        expect(p.locator('.advised49')).to_contain_text(first[0][0])
        tap(p,'tab:Overzicht')
        team=export(p,root/'advies.gz')['teams']['c0']
        assert team['sponsor42']['advice49']==0 and 'signed'not in team['sponsor42']
        assert team['cash']==w['teams']['c0']['cash']
    with install(browser,ZIP,touch=True)as p:
        view(p,root,'eigenaar')
        tap(p,'tab:Menu')
        tap(p,'go15:Geld:')
        tap(p,'sponsor42:search')
        second=offers(p,'Eigenaar')
        expect(p.locator('[data-act^="advies49:"]')).to_have_count(0)
        expect(p.locator('[data-act^="sponsor42:sign:"]')).to_have_count(3)
        assert first==second
        print('Drie voorstellen, advies intrekken en wijzigen, jaarwaarden gelijk, geen voortijdig geld.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as root,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:check(browser,Path(root))
        finally:browser.close()
