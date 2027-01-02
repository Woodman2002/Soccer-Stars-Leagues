"""FC Twente kan een openingsbod voor Teun Bos afwijzen, beantwoorden of betwisten."""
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
    # De eerste prijs uit laagbod49. We schrijven de inzending voor, niet de reactie.
    # Alleen voor het tweede kantoor is testkapitaal nodig voor 51% van FC Twente.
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
const {world_career:C,world_deals:D,world_prices:P,world_incoming:I}=
 await import('data:text/javascript;base64,'+Buffer.from(source+'\\nexport {'+names.join(',')+'};\\n//# sourceURL=laagantwoord49.js').toString('base64'));
const owner=process.argv[1]==='owner',w=C.createWorld(owner?'c0':'c4',23901);
const seller=w.teams.c4,buyer=w.teams.c8,p=seller.roster.find(a=>a.id==='pj2o5op-8');
if(owner){
 seller.owner20='Consortium';
 const price=D.shareQuote22(w,seller,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 D.tradeOwner21(w,seller,51,price);
 assert.equal(w.owner21.active,seller.id);
}
const flags={split:false},fee=205,deal=D.aiDeal(w,buyer,p,seller,fee,0,flags,fee);
assert.ok(deal);
assert.equal(p.name,'Teun Bos');
const review=P.acceptance28(w,seller,p,buyer,{flags});
for(const n of [205,206])assert.equal(P.rejectOpening49(seller,n,review),true);
I.submit28(w,buyer,{seller,p,fee,deal});
assert.equal(I.both42(w).length,1);
assert.equal(I.all28(w).length,Number(!owner));
assert.equal(I.both42(w)[0].price,fee);
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
""", 'owner' if owner else 'coach'], input=worker, capture_output=True, check=True).stdout


def verify(page, folder, raw, owner, action):
    base = json.loads(raw)['w']
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_viewport_size(dict(width=320, height=660))
    page.emulate_media(reduced_motion='reduce')
    club = base['teams'][base['club']]['name']
    load(page, dict(name='bod.json', mimeType='application/json', buffer=raw), club)
    page.set_default_timeout(15000)

    def received():
        if owner:
            tap(page, 'tab:Menu')
            tap(page, 'go15:Eigendom:')
            tap(page, 'office42:Transfers:Ontvangen')
        else:
            tap(page, 'tab:Transfers')
            tap(page, 'go15:Transfers:Ontvangen')

    received()
    card = page.locator('.offerReceived49')
    low = page.locator('[data-act="declineincoming:low"]')
    normal = page.locator('[data-act="declineincoming"]')
    expect(card).to_contain_text('Teun Bos')
    expect(card).to_contain_text('Go Ahead Eagles')
    expect(card.locator('.buyer49 strong')).to_have_text('€ 205.000')
    expect(normal).to_be_enabled()
    expect(low).to_be_hidden()
    if action=='counter':
        tap(page, 'counterincoming')
        page.locator('#askprice').fill('206000')
        tap(page, 'askincoming')
        expect(card.locator('.buyer49 strong')).to_have_text('€ 206.000')
        # Het bedrag is nog laag maar nu door Twente zelf gekozen.
        expect(low).to_have_count(0)
        expect(card.locator('[data-act="counterincoming"]')).to_have_count(0)
    else:
        details = card.locator('details').filter(has_text='Onredelijk bod?')
        details.locator('summary').tap()
        expect(details).to_contain_text('verslechtert de relatie met Go Ahead Eagles')
        expect(low).to_have_text('Afwijzen als onredelijk')
        expect(low).to_be_visible()
        expect(normal).to_be_enabled()
        assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+1')
    tap(page, 'declineincoming:low' if action=='low' else 'declineincoming')
    expect(low).to_have_count(0)
    expect(normal).to_have_count(0)
    expect(card).to_have_count(0)

    # Ook na herladen is er geen tweede antwoord mogelijk.
    page.reload()
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text(club)
    received()
    expect(low).to_have_count(0)
    expect(normal).to_have_count(0)
    expect(card).to_have_count(0)
    if owner:
        tap(page, 'back15')
    tap(page, 'tab:Overzicht')
    after = export(page, folder/'antwoord.gz', download_timeout=60000)
    assert after['club']==base['club'] and after['moves']==base['moves']
    assert not after.get('incoming') and not after.get('inbox28')
    seller = after['teams']['c4']
    if owner:
        assert after['owner21']['active']=='c4'
        assert not seller['desk42'].get('incoming') and not seller['desk42'].get('inbox28')
        assert not after.get('bidLog')
    rows = seller['bidLog22'] if owner else after['bidLog']
    row, = rows
    assert row['state']=='Afgewezen' and row['incoming'] and row['name']=='Teun Bos'
    assert row['club']=='c4' and row['other']=='c8'
    assert ('onredelijk' in row.get('reason17',''))==(action=='low')
    assert row['amount']==(206 if action=='counter' else 205)
    for a,b in [('c4','c8'),('c8','c4')]:
        old,new = (x['teams'][a] for x in (base,after))
        assert not old.get('trades28',{}).get(b)
        assert new.get('trades28',{}).get(b)==([base['year'],-.12] if action=='low' else None)
        assert old['cash']==new['cash']
        assert sorted(x['id'] for x in old['roster'])==sorted(x['id'] for x in new['roster'])
    assert not errors, errors
    print('FC Twente', 'eigenaar' if owner else 'trainer', action, 'na hervatten één afwijzing', flush=True)


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for owner in (False,True):
                raw = fixture(owner)
                for action in (('low',) if owner else ('counter','normal','low')):
                    with application(browser) as page:
                        verify(page, Path(folder), raw, owner, action)
        finally:
            browser.close()
