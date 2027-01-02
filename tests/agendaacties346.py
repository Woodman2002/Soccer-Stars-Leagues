"""Agenda naar overleg, betaling, inschrijving, markt en jeugd en weer terug."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, install, export
from doorklikken346 import tap
from facilities import load
from interface346 import euros


def fixture(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901);
assert.equal(D.askChair21(w,'policy').answer,'Akkoord');
assert.equal(D.nextSalary10(w,w.private21.contract).day,3);
writeFileSync(process.argv[1],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
""", str(folder/'opening.gz')], check=True, env={**environ, 'SSL_SITE': str(folder)})


def check(p, folder):
    p.set_viewport_size(dict(width=390, height=844))
    p.emulate_media(reduced_motion='reduce')
    load(p, folder/'opening.gz')
    p.set_default_timeout(45000)
    main = p.locator('.pages15')
    start = export(p, folder/'start.gz')
    team = start['teams'][start['club']]
    invitation = start['private21']['invite']
    pay = euros(start['private21']['contract']['pay']/52)
    # Deze selectie heeft geen huuraandelen. De loonsom is hier rechtstreeks controleerbaar.
    assert not any(person.get('loan') for person in team['roster'])
    weekly = euros(sum(person['week17'] for person in team['roster']))
    tap(p,'tab:Kalender')

    def visit(label, day, route, detail, expected):
        row = main.locator('.schedule28 .entry28').filter(has_text=label)
        expect(row).to_have_count(1)
        if not row.is_visible():
            main.locator('.schedule28 .later28>summary').tap()
        if not row.evaluate("e=>e.open"):
            row.locator('summary').tap()
        expect(row.locator(f'[data-act="day:{day}"]')).to_be_visible()
        expect(row).to_contain_text(detail)
        tap(p, route, row)
        expect(main).to_have_attribute('data-page', route.split(':')[-1])
        for text in expected:
            expect(main).to_contain_text(text)
        tap(p, 'back15')
        expect(main).to_have_attribute('data-page', 'Agenda')
        expect(row).to_have_js_property('open', True)
        expect(row).to_be_in_viewport()
        print(label, day+5, 'jul', detail, 'terug op dezelfde afspraak.', flush=True)

    visit('Gesprek met de voorzitter', 0, 'go15:Bestuur:Overleg', invitation['text'],
          [team['board20']['name'], invitation['text'], 'Ik wil nu niets toezeggen'])
    visit('Licentiekosten', 1, 'go15:Geld:Overzicht', '€ 2.000',
          [euros(team['cash']), '6 jul', 'Licentiekosten', '€ 2.000', euros(team['cash']-2), 'Spelersloon per week', weekly])
    visit('Trainersloon', 3, 'go15:Trainer:Vermogen', pay, ['Gepland voor 8 jul', 'Salaristermijn · PSV', pay])
    visit('Competitie-inschrijving', 17, 'go15:Selectie:Planning', '9 spelers verwacht',
          ['Inschrijving · S1 · 22 jul', '9 inzetbaar · Minimaal 5 nodig'])
    visit('Zomermarkt sluit', 26, 'go15:Transfers:Markt', '31 jul', ['Open t/m 31 jul', 'Transfermarkt'])
    tap(p, 'tab:Overzicht')
    after = export(p, folder/'geopend.gz')
    for key in ('day','prepared','year','private21','news','fixtures','minute346'):
        assert start.get(key)==after.get(key), key
    assert after['teams']['c0']['cash']==team['cash']

    tap(p, 'nextday')
    expect(p.locator('.bar15')).to_contain_text('6 jul')
    paid = export(p, folder/'betaald.gz')
    current = paid['teams']['c0']
    assert current['flows']['licence9']==-2 and round((team['cash']-current['cash'])*1000)==2000
    intake = current['intake14']['players']
    assert len(intake)==1
    tap(p, 'tab:Kalender')
    row = main.locator('.schedule28 .entry28').filter(has_text='jeugdlichting')
    expect(row).to_have_count(1)
    row.locator('summary').tap()
    row.locator('[data-act^="letter:"]').tap()
    sheet=p.locator('#sheet[open]')
    expect(sheet).to_contain_text('jeugdlichting')
    tap(p, 'go15:Scout:Jeugd', sheet)
    expect(main).to_have_attribute('data-page', 'Jeugd')
    expect(main).to_contain_text(intake[0]['name'])
    tap(p, 'back15')
    expect(main).to_have_attribute('data-page', 'Agenda')
    expect(row).to_be_in_viewport()
    expect(p.locator('.bar15')).to_contain_text('6 jul')
    print('6 jul · Bondslicentie afgeboekt, actuele lichting geopend en terug.', flush=True)


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('--archive', type=Path, default=ZIP)
    opt = args.parse_args()
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        path = Path(tmp)
        fixture(opt.archive, path)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(browser, opt.archive, touch=True) as page:
                check(page, path)
        finally:
            browser.close()
