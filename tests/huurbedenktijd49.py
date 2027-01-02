"""Ga van een mobiel huurverzoek via de kalender naar intrekken vóór het akkoord."""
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


def fixture():
    # Alleen een duel, twee schorsingen en de clubvoorkeur. Het huurvoorstel
    # en alle bedragen volgen pas door aanraken van de gewone bediening.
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
const {world_career:C}=
 await import('data:text/javascript;base64,'+Buffer.from(source+'\\nexport {'+names.join(',')+'};\\n//# sourceURL=huurbedenktijd49.js').toString('base64'));
const w=C.createWorld('c49',23901),t=w.teams.c239;
assert(C.planFriendly(w,t.id,2));
t.board20.risk=.1;t.board20.immediate=.8;
t.roster.filter(x=>x.id!=='p1hc5jsr-8').slice(-2).forEach(x=>x.suspended20=3);
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
"""], input=worker, capture_output=True, check=True).stdout


def verify(p, folder):
    raw = fixture()
    base = json.loads(raw)['w']
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_viewport_size(dict(width=360, height=700))
    p.emulate_media(reduced_motion='reduce')
    buyer, lender, player = 'c49', 'c239', 'p1hc5jsr-8'
    ref = lender+':'+player
    name = next(x['name'] for x in base['teams'][lender]['roster'] if x['id']==player)
    club = base['teams'][buyer]['name']
    load(p, dict(name='afwachten.json', mimeType='application/json', buffer=raw), club)
    p.set_default_timeout(12000)
    tap(p, 'tab:Transfers')
    if not p.locator('#markettext:visible').count():
        tap(p, 'go15:Transfers:Markt')
    p.locator('#markettext').fill(name)
    tap(p, 'findmarket')
    tap(p, 'bid:'+ref)
    p.locator('#sheet [data-bid-step=loan]').tap()
    p.select_option('#buyoption', 'no')
    p.select_option('#loanshare', '0.5')
    tap(p, 'borrow:'+ref)
    expect(p.locator('#sheet')).to_be_hidden()
    key = 'waitRent49:'+buyer+':'+ref+':1:0'
    action = p.locator('[data-act="'+key+'"]')
    tap(p, 'go15:Transfers:Huur')
    expect(action).to_contain_text(name)
    expect(action).to_contain_text('verwacht antwoord')
    tap(p, key)
    panel = p.locator('#sheet[open] .reviewSale49')
    for label in ('170.000', '50%', '76%', 'Opzegrecht', '8 jul', 'Geldig tot en met 12 jul',
                  base['teams'][lender]['name'], 'niets betaald of gereserveerd'):
        expect(panel).to_contain_text(label)
    layout(p, None, 'huurbedenktijd49', '#sheet[open] .reviewSale49')
    tap(p, 'close')
    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    tap(p, 'day:3')
    expect(p.locator('#day28')).to_contain_text('Antwoord over '+name)
    p.locator('#day28 [data-act="go15:Transfers:Huur"]').tap()
    tap(p, key)
    expect(panel).to_contain_text('170.000')
    tap(p, 'close')
    p.reload()
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text(club)
    tap(p, 'tab:Transfers')
    tap(p, 'go15:Transfers:Verstuurd')
    tap(p, key)
    expect(panel).to_contain_text('170.000')
    tap(p, 'withdrawRent49')
    expect(action).to_have_count(0)
    tap(p, 'tab:Overzicht')
    after = export(p, folder/'intrekken.gz')
    assert not after.get('rentRequests49')
    for team in (buyer, lender):
        a,b = (x['teams'][team] for x in (base, after))
        assert a['cash']==b['cash']
        assert sorted(x['id'] for x in a['roster'])==sorted(x['id'] for x in b['roster'])
    assert not errors, errors
    print(name, '· verstuurd, kalender, herladen, intrekken en beide clubkassen gecontroleerd')


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as page:
                verify(page, Path(folder))
        finally:
            browser.close()

