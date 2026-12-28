"""Bruto, Europese mutatie en fondsbetaling in het offline geldscherm."""
from pathlib import Path
from subprocess import run
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,install,load,tap

def prepare(folder):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_competitions:K}=await engine();
const sample=C.createWorld('c0',23901);
for(const [name,sc] of [['winst',[3,1]],['verlies',[1,3]]]){
 const w=structuredClone(sample),model=structuredClone(w);
 for(const country in K.initialCo){
  model.pyramid[country]=Array.from({length:5},(_,i)=>K.division(model,country,i));
  model.winners[country]=model.pyramid[country][0][0];
 }
 const h='c0',a=model.pyramid.Engeland[0][0];
 model.euroGroups=[[[h,a]],[],[]];
 model.fixtures=[{id:'tv1',code:'0',type:'euro',stage:0,h,a,sc}];
 K.updateEurope(model);
 w.year=2;w.tv44=model.tv44;
 assert.equal(F.tvValue44(w,w.teams.c0),name==='winst'?1.126:-1.126);
 // A signed percentage on a screen fixture, no market or calendar step.
 if(name==='verlies')w.teams.c0.media44={year:1,status:'signed',day:2,club:h,
  pct:15,advance:100,country:'België',base:530.25,higher:530.25,lower:200,until:10};
 writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",str(folder)],check=True)

def check(browser,archive,folder,name):
    with install(browser,archive,touch=True) as page:
        load(page,folder/(name+'.json'))
        tap(page,'tab:Menu')
        tap(page,'go15:Geld:')
        page.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
        box=page.locator('#televisie44')
        detail=page.locator('details').filter(has=box).last
        if detail.get_attribute('open') is None:
            detail.locator('summary').first.tap()
        expect(box).to_be_visible()
        expect(box).to_contain_text('1.126')
        expect(box).to_contain_text('vijf jaar')
        if name=='winst':
            expect(box).to_contain_text('3.536.126')
            expect(box).not_to_contain_text('Voor de belegger')
        else:
            expect(box).to_contain_text('3.533.874')
            expect(box).to_contain_text('530.081')
            expect(box).to_contain_text('3.003.793')
            expect(page.locator('#media44')).to_contain_text('530.081')
        box.locator('summary').tap()
        expect(box.locator('details p').first).to_be_visible()
        expect(box).to_contain_text('6,5%')
        for width,height in [(320,640),(568,320),(390,844)]:
            page.set_viewport_size({'width':width,'height':height})
            page.evaluate('document.fonts.ready')
            bad=page.locator('html,#televisie44,#televisie44 *,#media44,#media44 *').evaluate_all(
                'a=>a.filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+1).map(x=>x.innerText.slice(0,40))')
            assert not bad,(width,bad)
        box.screenshot(path=DIST/('tvmarkt44-'+name+'.png'),animations='disabled')
        print(name,box.inner_text(),flush=True)

def main(archive=ZIP):
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('chromium-browser'))
        try:
            prepare(Path(temp))
            for scenario in ['winst','verlies']:
                check(browser,archive,Path(temp),scenario)
        finally:
            browser.close()

if __name__=='__main__':
    main()
