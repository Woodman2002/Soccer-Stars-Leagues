"""VID-25-01. Vergelijk de echte offline maandweergave en de betaalkalender."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from beslisagenda import layout, view
from coach_upgrade import install, ZIP
from facilities import tap


def fixture(archive, folder):
    with ZipFile(archive) as source:
        source.extract('ui/game.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {world_career:C,world_storage:S,world_finance:F}=await engine('ui/game.js','ui/month.js');
const w=C.createWorld('c1',23901),t=w.teams.c1;
t.debt20=100;
F.accrue10(w,t);
w.globe20.bills=[
 {from:'c0',to:t.id,amount:400,year:1,day:0,name:'Julián Fernández de la Torre'},
 {from:t.id,to:'c0',amount:800,year:1,name:'Jens de Groot'},
 {from:'c0',to:t.id,amount:131,year:1,day:1,name:'Vervallen',conditional:true,base:t.division},
 {from:'c0',to:t.id,amount:470,year:2,day:1,name:'Volgend seizoen'}
];
assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""", str(folder/'kalendergeld.json')], env={**environ, 'SSL_SITE': str(folder)}, check=True)


def check(p, folder, shots):
    view(p, folder, 'kalendergeld')
    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    for day, route, amount, name in [(0, 'Feyenoord → PSV', '400.000', 'Julián Fernández de la Torre'),
                                     (1, 'PSV → Feyenoord', '800.000', 'Jens de Groot')]:
        cell = p.locator(f'.month-grid [data-act="day:{day}"]')
        label = cell.get_attribute('aria-label')
        assert route in label and amount in label and '131.000' not in label, label
        cell.tap()
        card = p.locator('#day28 .entry28.money').filter(has_text='Transfertermijn')
        expect(card).to_have_count(1)
        for text in (route, amount, name):
            expect(card).to_contain_text(text)
        expect(card.locator('[data-act="go15:Geld:Overzicht"]')).to_be_visible()
    for _ in range(5):
        p.locator('.month-top [aria-label="Volgende maand"]').tap()
    cell = p.locator('.month-grid [data-act="day:172"]')
    label = cell.get_attribute('aria-label')
    assert all(x in label for x in ('24 december 2026', 'Feyenoord → bank', '30.500', 'raming')), label
    cell.tap()
    bank = p.locator('#day28 .entry28.money').filter(has_text='Feyenoord → bank')
    expect(bank).to_have_count(1)
    for text in ('30.500', '25.000 aflossing', '5.500 leenrente'):
        expect(bank).to_contain_text(text)
    layout(p, shots, 'bankdag49', '#day28 .entry28.money')
    bank.locator('[data-act="go15:Geld:Overzicht"]').tap()
    p.get_by_role('button', name='Jaarplan, sponsors en publiek', exact=True).tap()
    sheet = p.locator('#planCash42 details').filter(has_text='Betaalkalender')
    sheet.locator('summary').first.tap()
    rows = sheet.locator('.payItem49')
    expect(rows).to_have_count(4)
    expect(rows.locator('time')).to_have_text(['5 jul 2026', '6 jul 2026', '24 dec 2026', '6 jul 2027'])
    expect(rows.locator('b')).to_have_text(['−€ 400.000', '€ 800.000', '−€ 30.500', '−€ 470.000'])
    for i, route in enumerate(['Feyenoord → PSV', 'PSV → Feyenoord', 'Feyenoord → bank', 'Feyenoord → PSV']):
        expect(rows.nth(i)).to_contain_text(route)
    expect(rows.nth(2)).to_contain_text('raming')
    expect(sheet).not_to_contain_text('Vervallen')
    layout(p, shots, 'betalingen49', '#planCash42 details.budget-sheet')
    print('Maand en jaarplan sluiten aan op dag nul, dag één, seizoensafsluiting en volgende jaargang.')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    parser.add_argument('--shots', type=Path)
    opt = parser.parse_args()
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            fixture(opt.archive, Path(temp))
            with install(browser, opt.archive, touch=True) as page:
                check(page, Path(temp), opt.shots)
        finally:
            browser.close()
