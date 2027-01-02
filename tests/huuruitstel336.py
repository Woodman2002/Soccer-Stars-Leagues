"""Herbeoordeling van een uitnodiging na twee schorsingen."""
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from browser import ZIP
from coach_upgrade import export
from facilities import load, tap
from huurvoorstel49 import application, site


def fixture():
    if site:
        worker = (site/'world/game-worker.js').read_bytes()
    else:
        with ZipFile(ZIP) as z:
            worker = z.read('world/game-worker.js')
    return run(['node', '--input-type=module', '-e', r"""
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.self={};
const sources=JSON.parse(file('src/bundles.json'))['world/game-worker.js'];
const names=sources.map((p,i)=>'module'+i+' as '+p.split('.')[0].replace(/[/-]/g,'_'));
const code=file(0,'utf8')+'\nexport {'+names.join(',')+'};\n//# sourceURL=huuruitstel336.js';
const {world_career:C,world_loans:L,world_deals:D,world_prices:P,world_recruitment:R}=
 await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const w=C.createWorld('c31',23901);
const t=w.teams.c24,b=w.teams.c31;
assert(C.planFriendly(w,t.id,2));
P.follow28(w,t,b.roster[0],R.view14(w,t).plan,1);
D.loanSearch42(w).propose49(v=>D.controls42(w,v));
const [r]=L.requests49(w);
assert.equal(r.buyer,b.id);
for(const q of t.roster.filter(q=>q.id!==r.id).slice(-2))q.suspended20=3;
assert.equal(L.offerReview49(w,r),3);
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
"""], input=worker, capture_output=True, check=True).stdout


def verify(page, folder):
    raw = fixture()
    w = json.loads(raw)['w']
    r, = w['rentRequests49']
    seller, buyer, player = r['owner'], r['buyer'], r['id']
    club, t = [w['teams'][i] for i in (buyer, seller)]
    button = 'rentRequest49:'+':'.join(map(str, (seller, buyer, player, r['year'], r['day'])))
    waiting = 'waitRent49:'+':'.join(map(str, (buyer, seller, player, r['year'], r['day'])))
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_viewport_size(dict(width=320, height=700))
    page.emulate_media(reduced_motion='reduce')
    page.set_default_timeout(12000)
    load(page, dict(name='aanbod.json', mimeType='application/json', buffer=raw), club['name'])
    tap(page, 'tab:Transfers')
    tap(page, 'go15:Transfers:Ontvangen')
    tap(page, button)
    pane = page.locator('#sheet .rentRequest49')
    for s in ('Antwoord op 8 jul', 'betaal je niets', 'Akkoord doorgeven'):
        expect(pane).to_contain_text(s)
    assert pane.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    tap(page, 'acceptRent49')
    expect(pane).to_be_hidden()
    expect(page.locator('[data-act="'+button+'"]')).to_have_count(0)
    page.reload()
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text(club['name'])
    tap(page, 'tab:Transfers')
    tap(page, 'go15:Transfers:Huur')
    tap(page, waiting)
    review = page.locator('#sheet[open] .reviewSale49')
    for s in ('8 jul', 'niets betaald of gereserveerd', t['name']):
        expect(review).to_contain_text(s)
    tap(page, 'close')
    tap(page, 'tab:Overzicht')
    result = export(page, folder/'antwoord.gz')
    q, = result['rentRequests49']
    assert q['review49'] == 3 and q['until'] == r['until'] and q['fromOffer49']
    assert result['teams'][seller]['cash'] == t['cash']
    assert result['teams'][buyer]['cash'] == club['cash']
    assert not errors, errors
    print('Huur uit eigen initiatief verhuurder · na schorsing akkoord in beraad en herladen', flush=True)


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as page:
                verify(page, Path(folder))
        finally:
            browser.close()
