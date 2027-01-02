"""Controleer de opgeslagen telling in de offline kasboeken van de ZIP."""
from pathlib import Path
from subprocess import run
from shutil import which
from tempfile import TemporaryDirectory
import json
from datetime import date,timedelta
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap,load

def check(p,folder):
    file=folder/'bezoek.json'
    result=run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,world_facilities:G}=await engine();
const w=C.createWorld('c0',23718),t=w.teams.c0;
t.cash=t.opening=20000;t.fans9=22000;
w.day=w.prepared=18;F.saleDay9(w);
const games=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id).sort((a,b)=>a.day-b.day);
if(!G.buildFacility(w,t,'stand','section'))throw Error('geen bouwplaats');
for(const f of games.slice(0,2)){
 w.prepared=w.day=f.day;
 F.gameSales9(w,f,t,w.teams[f.a]);f.sc=[1,1];
}
delete games[0].sales9.away;delete games[0].sales9.closed;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify(games.slice(0,2)));
""",str(file)],capture_output=True,check=True)
    games=json.loads(result.stdout)
    load(p,file)
    tap(p,'tab:Menu')
    tap(p,'go15:Geld:')
    p.get_by_role('button',name='Jaarplan, sponsors en publiek').tap()
    p.locator('summary').filter(has_text='Verkoop en bezoekers').last.tap()
    for game in games:
        when=date(2026,7,5)+timedelta(days=game['day'])
        month='jan feb mrt apr mei jun jul aug sep okt nov dec'.split()[when.month-1]
        summary=f'{when.day} {month} {when.year} · '
        card=p.locator('details.budget-sheet').filter(has=p.locator(':scope > summary').filter(has_text=summary))
        expect(card).to_have_count(1)
        values=card.locator('.crowdReport')
        card.locator(':scope > summary').tap()
        expect(values).to_be_visible()
        nums=values.locator('b').all_inner_texts()
        x=game['sales9']
        target=[x['holders']-x['served'],game['capacity']-x['single']-x['holders']]
        if 'away' in x:
            target=[game['attendance']-x['away'],x['away'],*target,x['closed']]
        assert [int(n.replace('.','')) for n in nums]==target,(nums,target)
        for width,height in [(320,568),(390,844),(844,390),(1280,800)]:
            p.set_viewport_size(dict(width=width,height=height))
            values.scroll_into_view_if_needed()
            assert values.evaluate("""el=>[el,...el.children].every(row=>row.scrollWidth<=row.clientWidth+1)&&
             [...el.children].every(r=>r.firstChild.getBoundingClientRect().right<=r.lastChild.getBoundingClientRect().left+1)""")
            if width==320 and 'away' in x:p.screenshot(path='dist/uitvak-320.png')
        print(game['day'],target,flush=True)

if __name__=='__main__':
    with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as temp:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox'])
        with install(browser,ZIP,touch=True) as p:
            check(p,Path(temp))
        browser.close()
