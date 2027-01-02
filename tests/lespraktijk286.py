"""Controleer toepassing en jaarterugblik vanuit de offline Pages-ZIP."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import tap,load
from cijfers49 import check

def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {studyAll} from './tests/lesdossier49.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_competitions:T,world_education:E,world_deals:D,hall32:H}=await engine();
const w=C.createWorld('c0',23901);
studyAll(w,E,D,H);
const sheet={stats:[[25,17,8,4,4,0,1],[24,18,8,4,4,0,13]],changes:[{side:0}]};
const t=w.teams.c0;
for(let i=0;i<14;i++){
 const a='c'+(1+i%7);
 const game={...sheet,h:t.id,a,day:++w.day,sc:[1,1],type:'league',code:'Nederland/0'};
 H.match(w,game,[t,w.teams[a]],{rows:[]});
}
w.day=172;w.finished=true;w.fixtures=[];
for(const country of Object.keys(T.initialCo)){
 w.pyramid[country]=[0,1,2,3,4].map(d=>T.division(w,country,d));
 w.winners[country]=w.pyramid[country][0][0];
}
assert.ok(C.newSeason(w));assert.equal(w.club,'c0');
w.day=2;
const f=w.fixtures.filter(x=>[x.h,x.a].includes(w.club)&&!x.sc&&x.day>=w.day).sort((a,b)=>a.day-b.day)[0];
const rival=f.h===w.club?f.a:f.h;
Object.assign(T.fixture(w,1,w.club,rival,'friendly','Nederland'),sheet,{sc:[1,1]});
writeFileSync(process.argv[1]+'/start.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})

def trial(page,folder):
    page.emulate_media(reduced_motion='reduce')
    load(page,folder/'start.json')
    page.set_default_timeout(12000)
    tap(page,'opposition')
    pane=page.locator('#sheet .op37')
    advice=pane.locator('[data-lezen49]')
    expect(advice).to_contain_text('13 van de 24')
    expect(advice).to_contain_text('Weinig houvast')
    check(page,'[data-lezen49]','toepassing-tactiek286')
    pane.locator('[data-team37]').filter(has_text='PSV').tap()
    expect(advice).to_have_count(0)
    tap(page,'close')
    tap(page,'tab:Menu')
    tap(page,'go15:Trainer:')
    for tab,n in [('Kwaliteit',2),('Beoordeling',1)]:
        page.locator(f'[data-bio32="{tab}"]').tap()
        blocks=page.locator('[data-praktijk49]')
        expect(blocks).to_have_count(n)
        expect(blocks.last).to_contain_text('14 gemeten duels')
        expect(blocks.last).to_contain_text('Scouting')
        expect(blocks.last).to_contain_text('Geen toepassing in dit seizoen')
        expect(page.locator('.staff32')).not_to_contain_text('Geen officieel duel in dit seizoen')
        explanation=page.locator('[data-uitleg49]')
        explanation.locator('summary').tap()
        expect(explanation).to_contain_text('Je leert minder van herhaling')
        expect(explanation).to_contain_text('Analysecentrum')
        check(page,'[data-uitleg49]','toepassing-uitleg-'+tab+'286')
        print(tab,blocks.last.inner_text(),flush=True)
        check(page,'[data-praktijk49]','toepassing-'+tab+'286')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        folder=Path(temp)
        prepare(opt.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,opt.archive,touch=True) as page:
            trial(page,folder)
        browser.close()
