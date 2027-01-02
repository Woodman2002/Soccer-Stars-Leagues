"""Controleer op 320 px of de verhuurder na terugkeer verdergaat met dezelfde afspraak."""
from pathlib import Path
import json
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from browser import ZIP
from coach_upgrade import export
from facilities import load, tap
from huurvoorstel49 import application, site
from voorstel import role

PLAYER = 'p9c8m0e-6'
SUFFIX = ':' + PLAYER + ':c49'


def opening():
    # Alleen de eerdere afspraak en één gespeelde invalbeurt voorbereiden.
    # Ondertekening, vergoeding, opslag en terugkeer lopen via de bediening.
    if site:
        worker = (site / 'world/game-worker.js').read_bytes()
    else:
        with ZipFile(ZIP) as z:
            worker = z.read('world/game-worker.js')
    return run(['node', '--input-type=module', '-e', r"""
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.self={};
const keys=JSON.parse(file('src/bundles.json'))['world/game-worker.js'];
const source=file(0,'utf8');
const names=keys.map((path,i)=>'module'+i+' as '+path.split('.')[0].replace(/[/-]/g,'_'));
const {world_career:C,world_deals:D}=await import('data:text/javascript;base64,'+
 Buffer.from(source+'\nexport {'+names.join(',')+'};\n//# sourceURL=huurhervatting337.js').toString('base64'));
const w=C.createWorld('c49',23901),t=w.teams.c49,p=t.roster.find(a=>a.id===process.argv[1]);
assert.equal(p.name,'Alfie Brown');
assert.ok(D.relations21.answer(w,t,p,'yes-minutes'));
D.relations21.check(w,t,p,'match',.1,{started:false,minutes:9,available:90});
const a=p.mood17.promise20;
assert.deepEqual([a.kind,a.left,a.total,a.goal],['minutes',2,9,68]);
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
""", PLAYER], input=worker, capture_output=True, check=True).stdout


def player(w, club):
    row, = [a for a in w['teams'][club]['roster'] if a['id']==PLAYER]
    return row


def cash(w):
    return [round(1000*w['teams'][c]['cash']) for c in ('c49', 'c89')]


def progress(p, marker):
    sheet = p.locator('#sheet[open]')
    expect(sheet).to_contain_text('Meer minuten')
    expect(sheet).to_contain_text('9 van 68 minuten')
    expect(sheet).to_contain_text('Nog 2 beschikbare duels')
    expect(sheet).to_contain_text(marker)
    assert p.viewport_size['width']==320
    assert not sheet.evaluate('e=>e.scrollWidth>e.clientWidth+1')
    assert not p.evaluate('document.documentElement.scrollWidth>window.innerWidth+1')


def reopen(p):
    response = p.reload()
    if not site:
        assert response.from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('Fulham')


def verify(p, folder):
    p.set_viewport_size(dict(width=320, height=650))
    p.emulate_media(reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    raw = opening()
    before = json.loads(raw)['w']
    pact = player(before,'c49')['mood17']['promise20']
    load(p, dict(name='Fulham.json', mimeType='application/json', buffer=raw), 'Fulham')
    p.set_default_timeout(20000)
    role(p,'Selectie','Contracten')
    p.locator('.sqBody').filter(has_text='Alfie Brown').tap()
    tap(p,'loanout:'+PLAYER)
    p.select_option('#loanshare','0')
    p.select_option('#saleoption','no')
    p.select_option('#loanclub','c89')
    p.select_option('#right27','1')
    p.locator('#goal27').fill('0')
    p.select_option('#cause42','any')
    p.select_option('#refund42','none')
    p.locator('#penalty42').fill('0')
    progress(p,'Je afspraak pauzeert')
    expect(p.locator('#loanpreview')).to_contain_text('293.000')
    tap(p,'confirmloanout:'+PLAYER)
    expect(p.locator('#sheet')).to_be_hidden()
    tap(p,'tab:Overzicht')
    signed = export(p,folder/'huur.gz')
    brown = player(signed,'c89')
    assert brown['loan']['owner']=='c49' and brown['loan']['pact27']['goal']==0
    assert brown['loan']['paused17']['promise20']==pact
    assert not brown['mood17'].get('promise20')
    assert [a-b for a,b in zip(cash(signed),cash(before))]==[293000,-293000]
    print('Fulham → St. Pauli · € 293.000, eigen afspraak gepauzeerd',flush=True)

    reopen(p)
    role(p,'Transfers','Huur')
    tap(p,'contract27'+SUFFIX)
    progress(p,'Je afspraak pauzeert')
    tap(p,'end27'+SUFFIX)
    progress(p,'Bij terugkeer gaat je afspraak verder')
    expect(p.locator('#sheet .item15').filter(has_text='Terugbetaling aan')).to_contain_text('293.000')
    tap(p,'finish27'+SUFFIX)
    expect(p.locator('#sheet')).to_be_hidden()
    reopen(p)
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Kleedkamer')
    tap(p,'talk20:'+PLAYER)
    progress(p,'Persoonlijk')
    expect(p.locator('#sheet .pact21')).to_have_count(1)
    tap(p,'close')
    tap(p,'tab:Overzicht')
    returned = export(p,folder/'terug.gz')
    brown = player(returned,'c49')
    assert not brown.get('loan') and brown['mood17']['promise20']==pact
    assert not any(a['id']==PLAYER for a in returned['teams']['c89']['roster'])
    assert cash(returned)==cash(before)
    assert not errors,errors
    print('Na terughalen en laden · 9 van 68 minuten en twee duels over, kassen hersteld',flush=True)


if __name__=='__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as page:
                verify(page,Path(folder))
        finally:
            browser.close()
