"""Drie dossierlinks vanuit Mijn club zonder het actieve kantoor te veranderen."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from beslisagenda import layout
from coach_upgrade import ZIP, export, install
from facilities import tap
from owner_office import fixtures, import_fixture


def both(folder):
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
t.owner20='Consortium';
const price=D.shareQuote22(w,t,51).ask;
D.payPrivate21(w,price+6500,'Loopbaan','c1');
D.tradeOwner21(w,t,51,price);
assert.equal(t.boss20.id,'me');
assert.equal(w.owner21.active,t.id);
writeFileSync(process.argv[1]+'/both.json',JSON.stringify({format:'ssl-backup-1',w}));
""", str(folder)], env={**environ, "SSL_SITE":str(folder)}, check=True)


def trial(p, folder, kind, shots):
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.emulate_media(reduced_motion='reduce')
    import_fixture(p, folder, kind, 412)
    if kind=='both':
        tap(p, 'tab:Menu')
        tap(p, 'go15:Eigendom:')
    before = json.loads((folder/(kind+'.json')).read_text())['w']
    owner = before['owner21']['active']
    t = before['teams'][owner]
    fixture = min((f for f in before['fixtures'] if not f.get('sc') and owner in (f['h'], f['a'])), key=lambda f:f['day'])
    opponent = fixture['h'] if fixture['h']!=owner else fixture['a']
    p.set_default_timeout(30000)
    banner = p.locator('.oaBanner42')
    expect(banner).to_contain_text(t['name'])
    if kind=='office':
        expect(p.locator('#toast')).to_be_hidden()
        banner.evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
        layout(p, shots, 'eigenaarslinks', '.oa42')
        for width in (320, 360, 390, 412, 430, 768):
            p.set_viewport_size(dict(width=width, height=891))
            wrapped = p.locator('.oaTile42 span,.oaTile42 small,.oaStat42 b,.oaRoom31 b').evaluate_all(r'''els=>els.flatMap(el=>{
              const t=el.firstChild,r=document.createRange(),errors=[];
              const words=el.tagName==='B'?/.+/gu:/\S+/gu;
              for(const m of t.textContent.matchAll(words)){
                r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);
                if(new Set([...r.getClientRects()].map(x=>x.top)).size>1)errors.push(m[0]);
              }
              return errors;
            })''')
            assert not wrapped, (width, wrapped)
        expect(p.locator('.oaStat42 .negative346')).to_contain_text('−')
    if shots:
        p.set_viewport_size(dict(width=412, height=891))
        p.evaluate('document.fonts.ready')
        expect(p.locator('#toast')).to_be_hidden()
        banner.evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
        p.screenshot(path=shots/('eigenaar-'+kind+'-412.png'), animations='disabled')
    targets = [('.oaIdentity346', owner), ('.oaFixture42', opponent), ('.oaCoach346', None)]
    for index, (selector, club) in enumerate(targets):
        link = p.locator(selector)
        link.scroll_into_view_if_needed()
        y = p.evaluate('window.scrollY')
        expect(link).to_have_attribute('data-act', 'clubview:'+club if club else 'boss20:'+owner)
        if club:
            link.locator('.crest').tap()
            opened = p.locator('#sheet[open] .prClub49')
            expect(opened).to_have_attribute('data-club', club)
            expect(opened).to_contain_text(before['teams'][club]['name'])
        else:
            link.tap()
            opened = p.locator('#sheet[open] .coach346')
            expect(opened).to_have_attribute('data-coach32', t['boss20']['id'])
        if index==1:
            p.keyboard.press('Escape')
        else:
            tap(p, 'close')
        expect(p.locator('#sheet')).to_be_hidden()
        assert abs(p.evaluate('window.scrollY')-y)<2
        expect(banner).to_be_visible()
    tap(p, 'tab:Overzicht')
    after = export(p, folder/(kind+'-after.gz'))
    assert after['club']==before['club'] and after['owner21']['active']==owner
    assert after['day']==before['day'] and not errors
    for club in {owner, opponent, before['club']}:
        for field in ('cash', 'offers22', 'watchlist'):
            assert after['teams'][club].get(field)==before['teams'][club].get(field), field
    assert before['teams'][owner].get('desk42',{}).get('incoming')==after['teams'][owner].get('desk42',{}).get('incoming')
    print(kind, t['name'], before['teams'][opponent]['name'], t['boss20']['name'], '· terug in hetzelfde kantoor', flush=True)


if __name__ == '__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path, default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:
        opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        directory=Path(temp)
        fixtures(opt.archive, directory)
        both(directory)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in ('office','watch','both'):
                with install(browser, opt.archive, touch=True) as page:
                    trial(page, directory, case, opt.shots)
        finally:
            browser.close()
