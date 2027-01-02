"""Het bevestigen van bestaande voorwaarden verschilt van een nieuw speeldoel."""
import json
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from browser import ZIP
from coach_upgrade import export
from facilities import load, tap
from voorstel import role
from huurvoorstel49 import application, site


def contract():
    if site:
        worker=(site/'world/game-worker.js').read_bytes()
    else:
        with ZipFile(ZIP) as z:
            worker=z.read('world/game-worker.js')
    return run(['node','--input-type=module','-e',r"""
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.self={};
const sources=JSON.parse(file('src/bundles.json'))['world/game-worker.js'];
const names=sources.map((p,i)=>'module'+i+' as '+p.split('.')[0].replace(/[/-]/g,'_'));
const code=file(0,'utf8')+'\nexport {'+names.join(',')+'};\n';
const {world_career:C,world_loans:L}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const w=C.createWorld('c49',23901);
assert.ok(L.borrow(w,'c218','pwmeeum-8',.75,false,{rights:1,goal:75}));
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
"""],input=worker,check=True,capture_output=True).stdout


def confirm(page,folder):
    raw=contract()
    team=json.loads(raw)['w']['teams']['c49']
    page.set_viewport_size(dict(width=320,height=700))
    page.emulate_media(reduced_motion='reduce')
    page.set_default_timeout(18000)
    load(page,dict(name='dahl.json',mimeType='application/json',buffer=raw),team['name'])
    role(page,'Transfers','Huur')
    suffix=':pwmeeum-8:c49'
    tap(page,'contract27'+suffix)
    sheet=page.locator('#sheet')
    action=sheet.locator('[data-act="commit27'+suffix+'"]')
    expect(action).to_have_text('Bevestig 75% speeltijd')
    tap(page,'commit27'+suffix)
    expect(sheet).to_contain_text('We bevestigen de afspraak over 75% speeltijd.')
    expect(sheet).to_contain_text('Dank voor de bevestiging. De afspraak blijft hetzelfde.')
    expect(sheet).to_contain_text('Dit geldt tot het eerste officiële duel waarin de speler inzetbaar is.')
    expect(sheet).not_to_contain_text('Extra toezegging')
    expect(action).to_have_count(0)
    assert sheet.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    if 'SSL_BEELDEN' in environ:
        sheet.screenshot(path=str(Path(environ['SSL_BEELDEN'])/'huurbevestiging.png'))
    tap(page,'close')
    tap(page,'tab:Overzicht')
    saved=export(page,folder/'bevestigd.gz')
    p,=[p for p in saved['teams']['c49']['roster'] if p['id']=='pwmeeum-8']
    pact=p['loan']['pact27']
    assert pact['goal']==75 and pact['pledge']==[0,0,75]
    print('Fulham · bevestiging 75% op 320 pixels opgeslagen zonder tweede speeldoel')


if __name__=='__main__':
    with TemporaryDirectory() as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as page:
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                confirm(page,Path(folder))
                assert not errors,errors
        finally:
            browser.close()
