"""Kleine, benoemde proefgegevens voor gedeelde records en scheiding van meetperioden."""
import json
from pathlib import Path
from shutil import which
import subprocess
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from browser import ROOT,DIST,ZIP
from coach_upgrade import install,click
from historie49 import open_file

SCENARIO="""
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './tests/bundle.mjs';
const {world_career:C,world_deals:D,core_match:M,core_match_stats:S}=await engine();
const w=C.createWorld('c0',23903);
const t=w.teams.c0,club=t.id;
const [a,b]=t.roster;
w.year=2;
w.history.push({year:1,club,clubs:{[club]:{place:1,division:0,next:0}},champions:{Nederland:club},
 track32:{clubs:{[club]:['Nederland',0,'Naam voor de verhuizing']},form:{},prizes:[]},
 board:{trust:62,goals:[{label:'Plaats bij de eerste drie',met:true,final:true},{label:'Bereik de bekerfinale',met:false,final:true}]},
 winners:{},reports:[],scores:[]});
// One league game with a substitute, then a friendly: use the real
// clock and season accounting. Other results isolate counting rules.
const own=w.fixtures.filter(f=>f.type==='league'&&f.h===club);
const opponent=w.teams[own[0].a];
for(const official of [true,false]){
 const f=official?own[0]:{type:'friendly',id:'vriend',h:club,a:opponent.id,day:1};
 if(!official)w.fixtures.push(f);
 const m=M.createMatch(t,opponent,{perHalf:6,first:0});
 m.clock.elapsed=2400;
 if(official)assert.ok(M.substitute(m,0,0,5));
 m.clock.elapsed=m.clock.regular;
 assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[t,opponent]));
}
own[1].sc=[1,1];own[2].sc=[0,0];own[2].forfeit14={double:true,reason:'Dubbel verstek',winner:null};
own[3].sc=[1,0];
const report=S.unpackReport23(own[0].packed23),r=report.rows.find(p=>p.id===a.id);
assert.equal(r.minutes,30);
assert.equal(C.usage14.summary(w,a).minutes,30);
assert.equal(C.usage14.summary(w,a).available,90);
assert.equal(C.usage14.summary(w,a).share,1/3);
assert.equal(a.life20.detail21[0][19],r.grade);
delete b.usage14;
const g=w.globe20;
g.records['Gedeelde prestatie']={value:7,year:2,id:a.id,name:a.name,club,ties33:[[b.id,b.name,club,2]]};
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify({a,b,grade:(r.grade/10).toString().replace('.',',')}));"""

def route(p,area,page=''):
    click(p,'tab:Menu')
    click(p,'go15:'+area+':')
    if page:click(p,'go15:'+area+':'+page)

def row(p,selector,text):
    return p.locator(selector).filter(has_text=text).first

def verify(p,m):
    a,b=m['a'],m['b']
    route(p,'Historie','Beoordeling')
    view=p.locator('.pages15')
    for s in ['Naam voor de verhuizing','62/100','Plaats bij de eerste drie · behaald','Bereik de bekerfinale · gemist']:
        expect(view).to_contain_text(s)
    click(p,'go15:Historie:Prijzen')
    line=view.locator('[data-act="old20:1:c0"]')
    expect(line).to_have_count(1)
    label=line.inner_text()
    expect(line).to_contain_text('Naam voor de verhuizing')
    route(p,'Bestuur','Erelijst')
    expect(line).to_have_count(1)
    assert line.inner_text()==label
    route(p,'Wereld','Records')
    view.locator('summary').filter(has_text='Gedeeld met 1 ander').last.click()
    for person in [a,b]:
        player=view.locator('[data-act="story20:'+person['id']+'"]:visible').last
        expect(player).to_contain_text(person['name'])
        player.click()
        expect(p.locator('#sheet')).to_contain_text(person['name'])
        click(p,'close')
    click(p,'go15:Wereld:Clubranglijst')
    click(p,'filter20:Eigen lonen')
    expect(view).to_contain_text('Eigen weeklonen')
    expect(view).to_contain_text(a['name'])
    route(p,'Statistieken')
    def nums():
        return dict(zip(view.locator('.nums15 small').all_text_contents(),view.locator('.nums15 b').all_text_contents()))
    assert nums()['Duels']=='3' and nums()['De nul']=='2',nums()
    click(p,'go15:Statistieken:Competitie')
    assert nums()['Duels']=='3' and nums()['Gelijk']=='2 (66,7%)' and nums()['0 – 0']=='1',nums()
    click(p,'go15:Statistieken:Spelers')
    expect(p.locator('.perf49 tbody tr').filter(has_text=a['name'])).to_contain_text('30')
    p.locator('[data-cards49="1"]').click()
    sel='.sqCard'
    card=row(p,sel,a['name'])
    text=card.inner_text()
    assert '30' in text and '33%' in text and 'Cijfer '+m['grade'] in text,text
    legacy=row(p,sel,b['name']).inner_text()

    assert "90" in text and '90' in legacy and ('onbekend' in legacy.lower() or '–' in legacy),legacy
    click(p,'tab:Selectie')
    click(p,'go15:Selectie:Prestaties')
    assert row(p,sel,a['name']).inner_text()==text
    assert row(p,sel,b['name']).inner_text()==legacy
    print('Beoordeling, erelijst, beide recordhouders, eigen lonen, team, gelijk, 0–0 en minuten bevestigd.',flush=True)
    print('Actueel',text.replace('\n',' | '),'Oud',legacy.replace('\n',' | '),flush=True)

def main():
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        source=Path(temp)/'eindstanden.json'
        m=json.loads(subprocess.check_output(['node','--input-type=module','-e',SCENARIO,source],cwd=ROOT))
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as p:
                p.set_default_timeout(12000)
                p.set_viewport_size(dict(width=360,height=768))
                try:
                    open_file(p,source)
                    verify(p,m)
                    assert p.reload().from_service_worker
                    p.locator('.hero31 [data-act^="load:"]').first.tap()
                    verify(p,m)
                except Exception:
                    print('Scherm na fout',p.locator('body').inner_text()[:1000],flush=True)
                    p.screenshot(path=DIST/'jaargrens-fout.png')
                    raise
        finally:browser.close()

if __name__=='__main__':main()
