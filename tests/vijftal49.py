"""Controleer de vervangerkeuze via de carrière op de uitgepakte offline site."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,tap

def trial(browser,folder,case):
    backup=folder/(case+'.json')
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {core_formations:F,world_career:C}=await engine();
globalThis.window={addEventListener(){}};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};globalThis.location=new URL('https://localhost/');
const {world_lineups:L}=await engine('ui/game.js','ui/month.js');
const w=C.createWorld('c0',23903),t=w.teams.c0;
t.formation=F.forms.Breed;t.shapeName22='Breed';
L.saveLineup(t,0);
L.saveShape(w,'Mijn vijf',F.forms.Breed,t.roster.slice(0,5));
t.formation=F.forms.Ruit;t.shapeName22='Ruit';
t.roster[1].injuredUntil=7;t.roster[2].suspended20=6;
if(process.argv[2]==='away'){
 const away=t.roster[2];away.suspended20=0;
 w.nationalCamp={end:7,members:{[away.id]:true}};
 w.teams.c1.roster.push(t.roster.splice(1,1)[0]);
}
if(process.argv[2]==='short')for(const p of t.roster.slice(6))p.injuredUntil=8;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup),case],check=True)
    before=json.loads(backup.read_text())['w']
    club=before['teams']['c0']
    orig=club['roster']
    names=club['lineups']['0']['players']
    absent=['vertrokken naar','op interlandreis'] if case=='away' else ['geblesseerd','geschorst']
    with install(browser,ZIP,touch=True) as p:
        p.set_viewport_size(dict(width=320,height=568))
        load(p,backup)
        p.set_default_timeout(12000)
        tap(p,'tab:Menu')
        tap(p,'go15:Tactiek:')
        get=p.locator
        def verify(section):
            for text in absent:
                expect(get(section)).to_contain_text(text)
            for width in [320,390,800,1280,320]:
                p.set_viewport_size(dict(width=width,height=568))
                assert get(section).evaluate('e=>e.scrollWidth<=e.clientWidth+1&&document.body.scrollWidth<=innerWidth+1')
        get('#choices22 [data-layout="Mijn vijf"]').first.tap()
        verify('#missing49')
        if case!='short':
            get('#missing49 [data-replace49="1"]').tap()
            reserve=get('#reserves22 [data-assignment="5"]')
            name=reserve.locator('.person345 span').get_attribute('title')
            reserve.locator('.switch345').tap()
            expect(get('#missing49 [data-replace49="1"]')).to_contain_text(name)
            get('#editTools17 [data-edit17=undo]').tap()
            expect(get('#missing49 [data-replace49="1"]')).not_to_contain_text(name)
        else:
            expect(get('#apply22')).to_be_disabled()
        tap(p,'lineups')
        tap(p,'uselineup:0')
        verify('#sheet')
        get('#leave49').tap()
        tap(p,'uselineup:0')
        if case=='short':
            expect(get('#sheet')).to_contain_text('Je hebt er 4')
            expect(get('#start49')).to_have_count(0)
            return
        verify('#replace49')
        items=[x['id'] for x in orig if x['id'] not in names]
        assert len(items)>=3
        get('#sub49-1').select_option(items[0])
        get('#sub49-2').select_option(items[0])
        get('#start49').tap()
        expect(get('#replace49 [role=alert]')).to_contain_text('andere inzetbare speler')
        get('#sub49-2').select_option(items[-1])
        get('#start49').tap()
        expect(get('#sheet')).not_to_be_visible()
        tap(p,'tab:Overzicht')
        after=export(p,folder/'gekozen.gz')
        new=after['teams']['c0']
        assert new['lineups']==club['lineups']
        assert new['formation']==before['formationBook']['Mijn vijf']
        assert [x['id'] for x in new['roster'][:5]]==[names[0],items[0],items[-1],*names[3:]]
        assert sorted(x['id'] for x in new['roster'])==sorted(x['id'] for x in orig)
        for key in ['formationBook','formationPlayers22','day','year']:
            assert after[key]==before[key],key

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in ('two','short','away'):
                trial(browser,Path(temp),case)
                print('OK',case,flush=True)
        finally:
            browser.close()
