"""Een ontevreden reserve bespreken en een jeugdvoorstel na intrekking behandelen."""
from json import loads
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, export, ZIP
from facilities import tap
from owner_office import import_fixture, fits


def cases(folder, source):
    with ZipFile(source) as bundle:
        bundle.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {writeFileSync} from 'node:fs';
import {bench,academy} from './tests/balie31.mjs';
for(const [name,make] of Object.entries({bench,academy})){
 const {w,t,p}=make();
 writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
 writeFileSync(process.argv[1]+'/'+name+'.ids',JSON.stringify({team:t.id,boss:t.boss20.id,id:p.id,name:p.name}));
}
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}, check=True)


def bench(page, info):
    tap(page, 'go15:Eigendom:Overleg')
    page.select_option('#ownTopic21', 'player')
    page.select_option('#ownPlayer21', info['id'])
    choice = page.locator('#ownPlayer21 option:checked')
    for value in [info['name'], 'nr.', 'Reserve', 'Ontevreden']:
        expect(choice).to_contain_text(value)
    fits(page, 'keuze reserve')
    tap(page, 'own21:talk')
    box = page.locator('#sheet .thread31')
    for value in [info['name'], 'ontevreden', '0%', '19%', 'Ik bepaal de opstelling', 'Jij beslist']:
        expect(box).to_contain_text(value)
    for width, height in [(320, 568), (390, 844), (832, 384)]:
        page.set_viewport_size(dict(width=width, height=height))
        fits(page, 'overleg')
        assert box.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    tap(page, 'close')
    expect(page.locator('#app')).to_contain_text(info['name'])
    tap(page, 'tab:Overzicht')


def academy(page, info):
    tap(page, 'go15:Eigendom:Spelers')
    box = page.locator('.ownerAuthority42')
    expect(box).to_contain_text('gedelegeerd aan')
    right = 'Je trainer mag ook zelf eerste profcontracten sluiten met eigen jeugdspelers.'
    expect(box).to_contain_text(right)
    for width in (390, 320):
        page.set_viewport_size(dict(width=width, height=790))
        fits(page, 'eigen jeugd met mandaat')
    tap(page, 'delegate42:stop')
    expect(box).to_contain_text('Eigen jeugd · jij beslist')
    expect(box).not_to_contain_text(right)
    fits(page, 'eigen jeugd zonder mandaat')
    target = box.locator('[data-act="office42:Jeugd:' + info['id'] + '"]:visible').first
    expect(target).to_contain_text(info['name'])
    target.tap()
    sheet = page.locator('#sheet')
    expect(sheet).to_contain_text('Voorstel zelf bevestigen')
    expect(sheet.locator('#wage29')).to_have_value('5.750')
    expect(sheet.locator('#length29')).to_have_value('2')
    fits(page, 'eigen voorstel')
    tap(page, 'academy14:send:' + info['id'])
    expect(sheet).to_be_hidden()
    if page.locator('[data-act="back15"]:visible').count():
        tap(page, 'back15')
    tap(page, 'tab:Overzicht')


def trial(browser, source, folder):
    cases(folder, source)
    for action in (bench, academy):
        kind = action.__name__
        info = loads((folder / (kind + '.ids')).read_text())
        start = loads((folder / (kind + '.json')).read_text())['w']
        with install(browser, source, touch=True) as page:
            import_fixture(page, folder, kind, 320)
            page.set_default_timeout(25000)
            tap(page, 'tab:Menu')
            tap(page, 'go15:Eigendom:')
            try:
                action(page, info)
            except Exception:
                print(page.locator('body').inner_text()[:750], flush=True)
                print(page.locator('[data-act]:visible').evaluate_all('xs=>xs.map(e=>e.dataset.act).slice(0,40)'), flush=True)
                raise
            current = export(page, folder / (kind + '.gz'))
            assert start['club'] == current['club']
            own = current['teams'][info['team']]
            prior = start['teams'][info['team']]
            assert own['boss20']['id'] == info['boss']
            assert current['teams'][current['club']]['cash'] == start['teams'][start['club']]['cash']
            person, = [p for p in own['roster'] if p['id'] == info['id']]
            if kind == 'bench':
                assert current['owner21']['talks'][0]['player31'] == person['id']
                assert own['cash'] == prior['cash']
                assert person['mood17']['state'] == 2
                assert [p['id'] for p in own['roster']] == [p['id'] for p in prior['roster']]
            else:
                assert 'youth42' not in own['policy21']
                assert person['contract'] == 2 and person['week17'] == 5.75
                assert len(own['roster']) == 1 + len(prior['roster'])
            print(kind, info['name'], '· zelfde trainer en juiste club', flush=True)


if __name__ == '__main__':
    with TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser, Path(environ.get('PROEFZIP', ZIP)), Path(work))
        finally:
            browser.close()
