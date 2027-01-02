"""Beantwoord een echt huurvoorstel vanuit de mobiele inbox en de kalender."""
from contextlib import contextmanager
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import urlparse
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from beslisagenda import layout
from browser import ROOT, ZIP
from coach_upgrade import install, export
from facilities import load, tap

site = Path(environ['SSL_SITE']).resolve() if environ.get('SSL_SITE') else None


@contextmanager
def application(browser):
    if not site:
        with install(browser, ZIP, touch=True) as page:
            yield page
        return
    # Read a local prototype without extracting another archive. Production
    # ZIP checks above also install the service worker and go offline.
    with browser.new_context(is_mobile=True, has_touch=True, locale='nl-NL',
                             service_workers='block') as context:
        def local(route):
            name = urlparse(route.request.url).path.lstrip('/') or 'index.html'
            file = site / name
            if not file.is_file():
                file = ROOT / 'dist/site' / name
            if file.is_file():
                route.fulfill(path=file)
            else:
                route.abort()

        page = context.new_page()
        page.route('**/*', local)
        page.goto('http://127.0.0.1/')
        yield page


def fixture(owner):
    # Only the morning contact is prescribed. Both offices and the player
    # still assess that contact in the actual game worker. No injected mail.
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
const {world_career:C,world_loans:L,world_deals:D}=
 await import('data:text/javascript;base64,'+Buffer.from(source+'\\nexport {'+names.join(',')+'};\\n//# sourceURL=huurvoorstel49.js').toString('base64'));
const owner=process.argv[1]==='owner',w=C.createWorld(owner?'c13':'c239',23901);
const t=w.teams.c239,buyer=w.teams.c0,id='p1hc5jsr-8';
if(owner){
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
}
const seen=new Set([id]),order={seen,choices:[],pledged:new Set(),held:0,heldPay:0,discussed:seen};
D.rent20(w,new Map([[buyer,order]]));
const offers=L.requests49(w,true);
assert.equal(offers.length,1);
assert.equal(offers[0].owner,t.id);
assert.equal(L.requests49(w).length,Number(!owner));
assert.ok(t.roster.some(p=>p.id===id&&!p.loan));
assert.ok(w.news.some(n=>n.rentRequest49?.[1]===id&&n.office32===t.id));
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
""", 'owner' if owner else 'coach'], input=worker, capture_output=True, check=True).stdout


def verify(page, folder, raw, owner):
    base = json.loads(raw)['w']
    req, = base['rentRequests49']
    player, lender, tenant = req['id'], req['owner'], req['buyer']
    name = next(x['name'] for x in base['teams'][lender]['roster'] if x['id']==player)
    button = 'rentRequest49:'+':'.join(map(str, (lender, tenant, player, req['year'], req['day'])))
    club = base['teams'][base['club']]['name']
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_viewport_size(dict(width=360, height=700))
    page.emulate_media(reduced_motion='reduce')
    load(page, dict(name='uitnodiging.json', mimeType='application/json', buffer=raw), club)
    page.set_default_timeout(15000)
    tap(page, 'go15:Inbox:')
    tap(page, 'topics21')
    tap(page, 'mailbox:Actie nodig')
    letter = page.locator('.letters14 .decision21').filter(has_text=name)
    expect(letter).to_have_count(1)
    letter.tap()
    tap(page, button)
    panel = page.locator('#sheet .rentRequest49')
    amount = f"€ {req['fee']*1000:,}".replace(',', '.')
    role = 'Eigenaar' if owner else 'Trainer'
    for label in (role+' · '+base['teams'][lender]['name'], name, 'PSV', amount,
                  str(round(req['share']*100))+'% van zijn weekloon', 'Beloofde speeltijd'):
        expect(panel).to_contain_text(label)
    if req['goal']:
        expect(panel).to_contain_text(str(req['goal'])+'%')
    if not owner:
        layout(page, None, 'huurvoorstel49', '#sheet[open] .rentRequest49')
    tap(page, 'close')
    tap(page, 'tab:Kalender')
    tap(page, 'go15:Kalender:Maand')
    tap(page, 'day:'+str(req['until']))
    action = page.locator('#day28 [data-act="'+button+'"]')
    expect(action).to_have_count(1)
    action.tap()
    expect(panel).to_contain_text(name)
    tap(page, 'close')
    tap(page, 'tab:Transfers')
    for section in ('Ontvangen','Huur'):
        tap(page, 'go15:Transfers:'+section)
        route = page.locator('[data-act="'+button+'"]')
        expect(route).to_have_count(0 if owner else 1)
        if not owner:
            route.tap()
            expect(panel).to_contain_text(name)
            tap(page, 'close')
    if owner:
        tap(page, 'tab:Menu')
        tap(page, 'go15:Eigendom:')
        tap(page, 'office42:Transfers:Ontvangen')
        expect(route).to_have_count(1)
        route.tap()
        expect(panel).to_contain_text(role+' · '+base['teams'][lender]['name'])
        tap(page, 'close')
        tap(page, 'go15:Transfers:Huur')
        expect(route).to_have_count(1)
    tap(page, 'tab:Selectie')
    if not owner:
        tap(page, 'go15:Selectie:Contracten')
    # Advertising a player may never dispose of him or change the terms
    # under discussion. Reopening the dialog must not relist him either.
    slot = next(i for i, p in enumerate(base['teams'][lender]['roster']) if p['id']==player)
    profile = 'player:'+str(slot)+':Beheer'
    find = 'loanout:'+player
    toggle = page.locator('#sheet .rentListing49 button')
    tap(page, profile)
    tap(page, find)
    expect(toggle).to_have_text('Aanbieden voor verhuur')
    page.select_option('#loanshare', '0.5')
    page.select_option('#loanclub', tenant)
    tap(page, 'advertiseRent49')
    expect(toggle).to_have_text('Van huurlijst halen')
    expect(page.locator('#loanshare')).to_have_value('0.5')
    expect(page.locator('#loanclub')).to_have_value(tenant)
    tap(page, 'close')
    if owner:
        expect(page.locator('[data-act="'+profile+'"]')).to_contain_text('Op huurlijst')
    tap(page, profile)
    expect(page.locator('#sheet [data-act="'+find+'"]')).to_contain_text('Op huurlijst')
    tap(page, find)
    expect(toggle).to_have_text('Van huurlijst halen')
    if owner:
        tap(page, 'advertiseRent49')
        expect(toggle).to_have_text('Aanbieden voor verhuur')
    tap(page, 'close')
    # A reload after viewing the terms must keep the original invitation.
    page.reload()
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text(club)
    tap(page, 'go15:Inbox:')
    tap(page, 'topics21')
    tap(page, 'mailbox:Actie nodig')
    expect(letter).to_have_count(1)
    letter.tap()
    tap(page, button)
    tap(page, 'refuseRent49' if owner else 'acceptRent49')
    expect(panel).to_be_hidden()
    expect(letter).to_have_count(0)
    tap(page, 'tab:Overzicht')
    result = export(page, folder/'antwoord.gz')
    assert len([n for n in result['news'] if n.get('rentRequest49')==[tenant,player]])==1
    assert not [p for t in result['teams'].values() for p in t['roster'] if p.get('rentList49')]
    assert not [x for x in result.get('rentRequests49',[]) if not x.get('closed')]
    changes = {key: round(team['cash']-base['teams'][key]['cash'],3)
               for key,team in result['teams'].items() if team['cash']!=base['teams'][key]['cash']}
    if owner:
        assert not changes, changes
        assert any(p['id']==player and not p.get('loan') for p in result['teams'][lender]['roster'])
    else:
        assert changes == {lender:req['fee'], tenant:-req['fee']}, changes
        x, = [p for p in result['teams'][tenant]['roster'] if p['id']==player]
        assert not any(p['id']==player for p in result['teams'][lender]['roster'])
        assert x['loan']['owner']==lender and x['loan']['pact27']['goal']==req['goal']
        assert all(x['loan'][key]==req[key] for key in ('fee','share','option'))
    assert not errors, errors
    print(role, '· inbox, kalender, kantoor, huurlijst, herladen, antwoord en clubkassen gecontroleerd', flush=True)


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for owner in [False, True]:
                with application(browser) as page:
                    verify(page, Path(folder), fixture(owner), owner)
        finally:
            browser.close()
