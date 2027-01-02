"""Verwachting uitleggen, onderhandelen en de bestaande afspraak teruglezen."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from facilities import tap,load
from cijfers49 import check

def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0,p=t.roster[0],r=D.relations21;
r.ensure(w,t,p);r.request(w,t,p,'minutes');
assert.equal(p.rel21.ask,'minutes');assert.ok(r.plan(w,t,p,2));
writeFileSync(process.argv[1]+'/start.json',JSON.stringify({format:'ssl-backup-1',w}));
console.log(p.id);
""",str(folder)],text=True,env={**environ,'SSL_SITE':str(folder)}).strip()

def trial(page,folder,pid):
    page.emulate_media(reduced_motion='reduce')
    load(page,folder/'start.json')
    page.set_default_timeout(30000)
    def enter():
        tap(page,'tab:Selectie')
        tap(page,'go15:Selectie:Kleedkamer')
        tap(page,'talk20:'+pid)
        key='topic21:'+pid+':time'
        visible=page.locator('[data-act="'+key+'"]:visible')
        if not visible.count():
            page.locator('#thread31 details summary').filter(has_text='Mijn rol').tap()
        tap(page,key)
    enter()
    sheet=page.locator('#thread31')
    expect(sheet).to_contain_text('Je contract en eerdere afspraken blijven gelden.')
    expect(sheet).to_contain_text('als reserve')
    check(page,'#thread31','rolgesprek11')
    page.set_viewport_size(dict(width=320,height=568))
    tap(page,'reply21:'+pid+':minutes34:time')
    draft=page.locator('.choice34 b').inner_text()
    assert 'Concept' in draft,draft
    tap(page,'reply21:'+pid+':outlook11:time')
    expect(sheet).to_contain_text('nog niet bevestigd')
    expect(sheet).to_contain_text('een kleinere rol')
    expect(sheet).not_to_contain_text('Hoe kan ik vaker spelen?')
    expect(page.locator('.choice34 b')).to_have_text(draft)
    expect(page.locator('#sheet .pact21')).to_have_count(0)
    tap(page,'reply21:'+pid+':confirm34:time')
    expect(page.locator('#sheet .pact21')).to_contain_text('0 min beschikbaar')
    tap(page,'close')
    tap(page,'tab:Overzicht')
    signed=export(page,folder/'getekend.gz')['teams']['c0']['roster'][0]
    assert signed['id']==pid
    goal=signed['mood17']['promise20']['goal']
    assert str(goal) in draft
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    enter()
    tap(page,'reply21:'+pid+':outlook11:time')
    expect(sheet).to_contain_text('afspraak over '+str(goal)+' minuten')
    print(signed['name'],draft,'→',sheet.locator('[role="log"]').inner_text(),flush=True)
    check(page,'#thread31','rolgesprek-na11')
    tap(page,'close')
    tap(page,'tab:Overzicht')
    after=export(page,folder/'besproken.gz')['teams']['c0']['roster'][0]
    assert signed['mood17']==after['mood17']
    assert signed['life20']['trust']==after['life20']['trust']
    assert 'Rolverwachting besproken' in after['rel21']['notes'][0][2]
    print('Dezelfde ondertekende afspraak, contractrol, beoogde rol en vertrouwen na offline hervatten en toelichting.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        folder=Path(temp)
        pid=prepare(opt.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,opt.archive,touch=True) as page:
            trial(page,folder,pid)
        browser.close()
