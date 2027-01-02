"""Door de AI aangeboden huur op de telefoon. Alle afspraken komen uit de bundel."""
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


def fixture(owner):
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
const code=file(0,'utf8')+'\nexport {'+names.join(',')+'};\n//# sourceURL=verhuuraanbod49.js';
const {world_career:C,world_loans:L,world_deals:D,world_prices:P,world_recruitment:R}=
 await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const owner=process.argv[1]==='owner',w=C.createWorld(owner?'c13':'c31',23901);
const t=w.teams.c24,b=w.teams.c31;
if(owner){
 b.owner20='Consortium';
 const price=D.shareQuote22(w,b,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 D.tradeOwner21(w,b,51,price);
 assert.equal(w.owner21.active,b.id);
}
// Alleen eerdere bekendheid met de club. De speler, bereidheid, prijs en brief
// komen van de verhuurder en de normale beoordeling van dit concrete aanbod.
P.follow28(w,t,b.roster[0],R.view14(w,t).plan,1);
D.loanSearch42(w).propose49(v=>D.controls42(w,v));
const [r]=L.requests49(w,true);
assert.equal(r.buyer,b.id);
assert.equal(r.named49,owner?'owner':'trainer');
assert.equal(r.share,0);
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
""", 'owner' if owner else 'coach'], input=worker, capture_output=True, check=True).stdout


def verify(page, folder, owner):
    raw = fixture(owner)
    w = json.loads(raw)['w']
    r, = w['rentRequests49']
    seller, buyer, player = r['owner'], r['buyer'], r['id']
    club, t, b = [w['teams'][i] for i in (w['club'], seller, buyer)]
    p = next(q for q in t['roster'] if q['id'] == player)
    button = 'rentRequest49:'+':'.join(map(str, (seller, buyer, player, r['year'], r['day'])))
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_viewport_size(dict(width=320, height=700))
    page.emulate_media(reduced_motion='reduce')
    page.set_default_timeout(12000)
    load(page, dict(name='aanbod.json', mimeType='application/json', buffer=raw), club['name'])
    tap(page, 'go15:Inbox:')
    tap(page, 'topics21')
    tap(page, 'mailbox:Actie nodig')
    letter = page.locator('.letters14 .decision21').filter(has_text=p['name'])
    expect(letter).to_have_count(1)
    letter.tap()
    tap(page, button)
    pane = page.locator('#sheet .rentRequest49')
    for s in (('Eigenaar' if owner else 'Trainer')+' · '+b['name'], p['name']+' te huur van '+t['name'],
              'Te betalen huursom', 'Geschatte sterkte', b['name']+' betaalt 0%', 'Huur bevestigen'):
        expect(pane).to_contain_text(s)
    expect(pane).not_to_contain_text('inzetbaar na verhuur')
    assert pane.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    tap(page, 'close')
    tap(page, 'tab:Kalender')
    tap(page, 'go15:Kalender:Maand')
    tap(page, 'day:'+str(r['until']))
    expect(page.locator('#day28')).to_contain_text(t['name']+' biedt hem te huur aan')
    page.locator('#day28 [data-act="'+button+'"]').tap()
    expect(pane).to_contain_text(p['name'])
    tap(page, 'close')
    page.reload()
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text(club['name'])
    tap(page, 'tab:Transfers')
    tap(page, 'go15:Transfers:Ontvangen')
    route = page.locator('[data-act="'+button+'"]')
    if owner:
        expect(route).to_have_count(0)
        tap(page, 'tab:Menu')
        tap(page, 'go15:Eigendom:')
        tap(page, 'office42:Transfers:Ontvangen')
    expect(route).to_have_count(1)
    expect(route).to_contain_text('Te huur van '+t['name'])
    route.tap()
    tap(page, 'acceptRent49' if owner else 'refuseRent49')
    expect(pane).to_be_hidden()
    expect(route).to_have_count(0)
    if owner:
        tap(page, 'back15')
    tap(page, 'tab:Overzicht')
    result = export(page, folder/'antwoord.gz')
    assert not [x for x in result.get('rentRequests49', []) if not x.get('closed')]
    a = result['teams'][seller]
    z = result['teams'][buyer]
    fee = r['fee'] if owner else 0
    assert round(a['cash']-t['cash'], 3) == round(b['cash']-z['cash'], 3) == fee
    x, = [q for q in (z if owner else a)['roster'] if q['id'] == player]
    if owner:
        assert x['loan']['owner'] == seller and x['loan']['pact27']['goal'] == r['goal']
    else:
        assert not x.get('loan')
    assert not errors, errors
    print('Huur uit eigen initiatief verhuurder ·', 'eigenaar tekent' if owner else 'trainer weigert', flush=True)


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for owner in [False, True]:
                with application(browser) as page:
                    verify(page, Path(folder), owner)
        finally:
            browser.close()
