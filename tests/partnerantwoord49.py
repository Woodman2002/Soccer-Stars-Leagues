"""Reageer mobiel op de echte uitnodiging van De Graafschap na een afgewezen bod."""
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from beslisagenda import layout
from browser import ZIP
from coach_upgrade import export
from facilities import load, tap
from huurvoorstel49 import application, site
from videos49 import step
from betalingscontrole49 import advance_today, agree


def fixture():
    # De gewone dagronde levert de uitnodiging. Geen ingestelde relatie of voorafgaand bod.
    if site:
        worker = (site/'world/game-worker.js').read_bytes()
    else:
        with ZipFile(ZIP) as z:
            worker = z.read('world/game-worker.js')
    return run(['node', '--input-type=module', '-e', """
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.self={};
const keys=JSON.parse(file('src/bundles.json'))['world/game-worker.js'];
const source=file(0,'utf8');
const names=keys.map((path,i)=>'module'+i+' as '+path.split('.')[0].replace(/[/-]/g,'_'));
const {world_career:C,world_market:M}=
 await import('data:text/javascript;base64,'+Buffer.from(source+'\\nexport {'+names.join(',')+'};\\n//# sourceURL=partnerantwoord49.js').toString('base64'));
const w=C.createWorld('c13',23901);
for(const n of M.partners49.day(w))M.note(w,n.msg,n.office32);
assert.equal(M.partners49.view(w,'c24').from,'c24');
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
"""], input=worker, capture_output=True, check=True).stdout


def verify(p, folder):
    raw = fixture()
    base = json.loads(raw)['w']
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_viewport_size(dict(width=360, height=700))
    p.emulate_media(reduced_motion='reduce')
    club = base['teams']['c13']['name']
    load(p, dict(name='uitnodiging.json', mimeType='application/json', buffer=raw), club)
    p.set_default_timeout(12000)
    tap(p, 'tab:Transfers')
    if not p.locator('#markettext:visible').count():
        tap(p, 'go15:Transfers:Markt')
    p.locator('#markettext').fill('Niels Blom')
    tap(p, 'findmarket')
    tap(p, 'bid:c24:p1tm0zmm-1')
    p.locator('#skip17').tap()
    p.locator('#amount').fill('1000')
    step(p, 'contract')
    p.select_option('#deallength', '2')
    p.select_option('#role17', '2')
    p.locator('#ask17').tap()
    agree(p)
    p.locator('#today14').check()
    tap(p, 'makebid:c24:p1tm0zmm-1')
    expect(p.locator('#sheet')).to_be_hidden()
    advance_today(p, 'Niels Blom')
    tap(p, 'go15:Inbox:')
    tap(p, 'topics21')
    tap(p, 'mailbox:Actie nodig')
    original = p.locator('.letters14 .decision21').filter(has_text='De Graafschap')
    expect(original).to_have_count(1)
    original.tap()
    tap(p, 'go15:Transfers:Clubrelaties')
    tap(p, 'clubpair49:c24')
    panel = p.locator('#sheet[open] .pairCard49')
    expect(panel).to_contain_text('Voorstel ontvangen')
    expect(panel).to_contain_text('Negatief')
    tap(p, 'pairact49:c24:accept')
    notice = 'De Graafschap trekt het voorstel in. De onderlinge relatie weegt mee.'
    expect(panel.locator('[role=status]')).to_have_text(notice)
    expect(panel).to_contain_text('Geen samenwerking')
    expect(panel.locator('[data-act^="pairact49:"]')).to_have_count(0)
    layout(p, None, 'partnerantwoord49', '#sheet[open] .pairCard49')
    tap(p, 'close')
    p.reload()
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text(club)
    tap(p, 'go15:Inbox:')
    expect(original).to_have_count(0)
    reply = p.locator('.letters14 .letter14').filter(has_text='trekt het voorstel in')
    expect(reply).to_have_count(1)
    reply.tap()
    expect(p.locator('#sheet')).to_contain_text(notice)
    tap(p, 'go15:Transfers:Clubrelaties')
    p.fill('#pairQuery49', 'Graafschap')
    p.locator('#pairResult49 [data-act="clubpair49:c24"]').tap()
    expect(panel).to_contain_text('Geen samenwerking')
    expect(panel).to_contain_text('Negatief')
    expect(panel.locator('[data-act^="pairact49:"]')).to_have_count(0)
    tap(p, 'close')
    tap(p, 'tab:Overzicht')
    after = export(p, folder/'antwoord.gz')
    assert after['day']==base['day']==after['bidLog'][0]['day']
    assert after['bidLog'][0]['state']=='Afgewezen' and after['bidLog'][0]['amount']==1
    assert after['bidLog'][0]['name']=='Niels Blom'
    assert list(after['partners49']['pairs']['c13/c24'])==['closed']
    assert after['teams']['c24']['trades28']['c13']==[1,-.12]
    assert len([n for n in after['news'] if n.get('office32')=='c13' and notice in n['msg']])==1
    for team in ('c13', 'c24'):
        a,b = (x['teams'][team] for x in (base, after))
        assert a['cash']==b['cash']
        assert sorted(x['id'] for x in a['roster'])==sorted(x['id'] for x in b['roster'])
    assert not errors, errors
    print('Heracles en De Graafschap · onderbod, intrekking, bericht, opslaan en hervatten gecontroleerd')


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as page:
                verify(page, Path(folder))
        finally:
            browser.close()

