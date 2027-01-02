"""H-A07. Een belangstellende club krijgt een prognose, geen toekomstige duur."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from scouting49 import goto

def fixture(folder,archive):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_recruitment:R}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c1,observer=w.teams.c0,H=C.health21;
const p=R.recruitmentNeed(t,R.view14(w,t)).places[0].p;
H.injury(w,p,{days:2,kind:'Voetblessure'},t);
w.day=3;
H.injury(w,p,{days:20,kind:'Knieblessure'},t);
const other=t.roster.find(a=>a!==p&&!a.loan);
other.injuredUntil=w.day+20;
const legacy={name:other.name,id:other.id,owner:t.id,estimate:H.interval14(observer,other,w.day).text};
const ajax=Object.values(w.teams).find(x=>x.roster.some(a=>a.id==='p1pghms4-1'));
const pro=ajax.roster.find(a=>a.id==='p1pghms4-1');
H.injury(w,pro,{days:20,kind:'Knieblessure'},ajax);
const profile={name:pro.name,id:pro.id,owner:ajax.id};
writeFileSync(process.argv[1]+'/begin.json',JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify({profile,legacy,name:p.name,id:p.id,owner:t.id,clear:p.injuredUntil,estimate:H.interval14(observer,p,w.day).text}));
""",str(folder)],env={**environ,'SSL_SITE':str(folder)}))

def advice(p,person):
    goto(p,'Zoeken')
    if not p.locator('.find20[open]').count():
        p.locator('.find20 > summary').tap()
    p.fill('[data-find20="text"]',person['name'])
    tap(p,'applyFind49')
    tap(p,'bid:'+person['owner']+':'+person['id'])
    sheet=p.locator('#sheet[open]')
    sheet.locator('[data-bid-page=profile] [data-bid-step=scouting]').tap()
    scout=sheet.locator('[data-bid-page=scouting]')
    expect(scout).to_be_visible()
    summary=scout.locator('summary').filter(has_text='Scoutadvies').first
    summary.tap()
    if 'clear' not in person:
        return summary.locator('..')
    section=scout.locator('details').filter(has=p.locator(':scope > summary').filter(has_text='Blessures ·'))
    section.locator('summary').first.tap()
    print(person['name'],section.inner_text(),flush=True)
    return section

def character(page,person,trait):
    tap(page,'close')
    if not page.locator('.find20[open]').count():
        page.locator('.find20 > summary').tap()
    page.fill('[data-find20="text"]',person['name'])
    page.select_option('[data-find20="trait"]',trait)
    tap(page,'applyFind49')
    key='bid:'+person['owner']+':'+person['id']
    expect(page.locator('[data-act="'+key+'"]:visible').first).to_be_visible()
    print(person['name'],'gevonden via',trait,flush=True)
    tap(page,'wipe20')

def trial(browser,archive,folder):
    person=fixture(folder,archive)
    with install(browser,archive,touch=True) as page:
        page.set_viewport_size(dict(width=320,height=660))
        load(page,folder/'begin.json')
        page.set_default_timeout(20000)
        section=advice(page,person)
        expect(section).to_contain_text('2 dagen')
        expect(section).not_to_contain_text('20 dagen')
        expect(section).to_contain_text('Lopend')
        expect(section).to_contain_text(person['estimate'])
        for scale in [1,2]:
            page.evaluate("k=>document.documentElement.style.fontSize=16*k+'px'",scale)
            assert section.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        page.evaluate("()=>document.documentElement.style.fontSize=''")
        tap(page,'close')
        tap(page,'tab:Overzicht')
        old=advice(page,person['legacy'])
        expect(old).to_contain_text(person['legacy']['estimate'])
        expect(old).not_to_contain_text('20 dagen')
        expect(old).not_to_contain_text('Geen blessures geregistreerd')
        character(page,person['profile'],'Professioneel')
        tap(page,'tab:Overzicht')
        w=export(page,folder/'tussendoor.gz')
    legacy=next(x for x in w['teams'][person['owner']]['roster'] if x['id']==person['legacy']['id'])
    assert legacy['med12']['period49']==20 and 'injuries' not in legacy['med12']
    p=next(x for x in w['teams'][person['owner']]['roster'] if x['id']==person['id'])
    assert p['injuredUntil']==person['clear'] and p['med12']['injuries'][0]['days']==20
    # Isolate the same dossier on the actual clearance date.
    w['day']=p['injuredUntil']
    (folder/'later.json').write_text(json.dumps({'format':'ssl-backup-1','w':w}))
    with install(browser,archive,touch=True) as page:
        load(page,folder/'later.json')
        section=advice(page,person)
        expect(section).to_contain_text('2 dagen')
        expect(section).to_contain_text('20 dagen')
        expect(section).not_to_contain_text('Lopend')
        expect(section).not_to_contain_text('Verwachte terugkeer')
        character(page,person['profile'],'Zoekt zekerheid')

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser,args.archive,Path(temp))
        finally:
            browser.close()
