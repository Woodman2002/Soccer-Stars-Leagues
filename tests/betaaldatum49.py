"""Controleer de betaalkalender in de echte offline begroting en na export."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,export
from facilities import tap,load
from beslisagenda import layout

def check(browser,archive,folder,shots):
    with ZipFile(archive) as source:
        source.extract('ui/game.js',folder)
    backup=folder/'datum.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};globalThis.localStorage={getItem:()=>null};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {world_career:C,world_storage:S}=await engine('ui/game.js','ui/month.js');
const w=C.createWorld('c1',23901),t=w.teams.c1;
assert.equal(t.name,'Feyenoord');
w.globe20.bills=[
 {from:'c0',to:t.id,amount:1300,year:2,day:1,name:'Nuno Mendes',conditional:true,base:2},
 {from:t.id,to:'c0',amount:800,year:1,name:'Jens de Groot'},
 {from:'c0',to:t.id,amount:400,year:1,day:0,name:'Julián Fernández de la Torre'}
];
assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True,env={**environ,'SSL_SITE':str(folder)})
    before=json.loads(backup.read_text())['w']
    with install(browser,archive,touch=True)as p:
        p.set_default_timeout(30000)
        p.emulate_media(reduced_motion='reduce')
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        load(p,backup,'Feyenoord')
        tap(p,'tab:Menu')
        tap(p,'go15:Geld:')
        p.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
        box=p.locator('#planCash42 details').filter(has_text='Betaalkalender')
        box.locator('summary').first.tap()
        lines=box.locator('.moneyrow')
        expect(lines).to_have_count(3)
        assert lines.locator('span').evaluate_all("els=>els.map(e=>e.firstChild.data)")==[
            'Julián Fernández de la Torre','Jens de Groot','Nuno Mendes']
        expect(lines.locator('time')).to_have_text(['5 jul 2026','6 jul 2026','6 jul 2027'])
        expect(lines.locator('small')).to_have_text([
            'Transfertermijn · Feyenoord → PSV','Transfertermijn · PSV → Feyenoord',
            'Bij promotie · Feyenoord → PSV'])
        expect(lines.locator('b')).to_have_text(['−€ 400.000','€ 800.000','−€ 1.300.000'])
        box.scroll_into_view_if_needed()
        layout(p,shots,'betaalkalender','#planCash42 details.budget-sheet')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'na.gz')
        assert after['globe20']['bills']==before['globe20']['bills']
        assert after['teams']['c1']['cash']==before['teams']['c1']['cash']
        assert not errors,errors
        print('Feyenoord · dag nul, standaarddatum en latere promotiebetaling, kas en termijnen ongewijzigd.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:check(browser,opt.archive,Path(tmp),opt.shots)
        finally:browser.close()
