"""Herleid een nieuwe trainer uit een buitenlandse loopbaan in de echte offline ZIP."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap
from historie49 import open_file
from loopbaankaart49 import lookup
from cijfers49 import check

def prepare(archive,source,folder):
    with ZipFile(archive) as site:site.extract('world/game-worker.js',folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack,gzipSync as pack} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from './tests/bundle.mjs';
const {world_career:C}=await engine();
const saved=deserialize(unpack(read(process.argv[1]))),w=saved.w??saved;
const offset=w.globe20.retired.length;
assert.ok(w.finished&&C.newSeason(w));
const row=w.globe20.retired.slice(offset).find(a=>{
 const l=JSON.parse(a[9]);return !a[5]&&!a[7]&&l.outside42>0&&l.coach26;
});
assert.ok(row);
assert.ok(w.globe20.coaches.some(x=>x.id==='ex'+row[0]));
write(process.argv[2]+'/aanmelding.gz',pack(JSON.stringify({format:'ssl-backup-1',w})));
const life=JSON.parse(row[9]),year=life.progress12.find(r=>r[7]>0)[0];
console.log(JSON.stringify({id:row[0],name:row[1],country:row[2],minutes:life.outside42,year}));
""",str(source),str(folder)],text=True,env={**environ,"SSL_SITE":str(folder)}))

def trial(page,folder,p):
    page.set_default_timeout(20000)
    page.emulate_media(reduced_motion='reduce')
    open_file(page,folder/'aanmelding.gz')
    if page.locator('[data-act="tab:Wereld"]:visible').count():
        tap(page,'tab:Wereld')
    else:
        tap(page,'tab:Menu')
        tap(page,'go15:Wereld:')
    tap(page,'go15:Wereld:Spelers')
    lookup(page,p['id'],p['name'],'Gestopt')
    expect(page.locator('.bio26')).to_contain_text('Gestopt')
    pane=page.locator('#part26')
    print(p,pane.inner_text()[:620],flush=True)
    label='Geschatte inzet buiten de speelbare competities'
    expect(pane).to_contain_text('Geen clubduels geregistreerd')
    expect(pane).not_to_contain_text('testbouw')
    expect(pane).to_contain_text(label)
    total=int(p['minutes']+.5)
    text='minder dan één minuut' if p['minutes']<1 else str(total)+(' minuut' if total==1 else ' minuten')
    expect(pane).to_contain_text(text)
    page.locator('#season26').select_option(str(p['year']))
    expect(pane).to_contain_text(label)
    check(page,'#figures26','instroom16-speler')
    page.locator('#season26').select_option('')
    expect(pane).to_contain_text('Beschikbaar als trainer')
    page.locator('[data-part26="1"]').tap()
    print(pane.inner_text()[:470],flush=True)
    expect(pane).to_contain_text('geschat in het buitenland')
    page.locator('[data-part26="0"]').tap()
    pane.locator('button').filter(has_text='Trainersprofiel').tap()
    expect(page.locator('#sheet')).to_contain_text(p['name'])
    check(page,'#sheet .staff32','instroom16')
    tap(page,'story20:'+p['id'])
    expect(page.locator('.bio26')).to_contain_text(p['name'])
    expect(pane).to_contain_text('Beschikbaar als trainer')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('source',type=Path)
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        person=prepare(opt.archive,opt.source,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,opt.archive,touch=True) as page:
            trial(page,folder,person)
        browser.close()
