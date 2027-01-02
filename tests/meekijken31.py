"""Een volledig duel als eigenaar met de aangestelde trainer uit de Pages-ZIP."""
from json import loads
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, export, ZIP
from facilities import tap
from owner_office import import_fixture, fits, fixtures, check_live


def meeting(page, topic):
    tap(page, 'tab:Menu')
    tap(page, 'go15:Eigendom:')
    tap(page, 'go15:Eigendom:Overleg')
    page.select_option('#ownTopic21', topic)
    tap(page, 'own21:talk')
    talk = page.locator('#sheet .thread31')
    expect(talk).to_be_visible()
    result = talk.inner_text()
    print(topic, result[:250], flush=True)
    tap(page, 'close')
    tap(page, 'tab:Overzicht')
    return result


def watch(page):
    expect(page.locator('[data-act="cplay"]:visible').first).to_have_text('Live kijken')
    tap(page, 'cplay')
    speed = page.locator('[data-act="speed22"]:visible').first
    expect(speed).to_be_visible()
    for value in ['2×', '4×']:
        tap(page, 'speed22')
        expect(speed).to_have_text(value)
    for cmd in ['plan21', 'pass21', 'halfTalk21']:
        expect(page.locator('[data-act="' + cmd + '"]')).to_have_count(0)
    print('Live op 4×', flush=True)
    expect(page.locator('[data-act="second"]:visible').first).to_be_visible(timeout=300000)
    expect(page.locator('[data-act^="halfTalk21"]')).to_have_count(0)
    tap(page, 'lineups')
    expect(page.locator('body')).to_contain_text('Je volgt de keuzes van de trainer.')
    fits(page, 'rust')
    tap(page, 'close')
    tap(page, 'second')
    print('Tweede helft', flush=True)
    expect(page.locator('[data-act="finish"]:visible').first).to_be_visible(timeout=300000)
    tap(page, 'finish')


def trial(page, folder, mode):
    if mode == 'self':
        run(['node', '--input-type=module', '-e', """
import {readFileSync,writeFileSync} from 'node:fs';
import {D} from './tests/balie31.mjs';
const file=process.argv[1]+'/watch.json';
const {w}=JSON.parse(readFileSync(file,'utf-8'));
const t=w.teams[w.owner21.active];
const reply=D.ownerSelf21(w,t);
if(w.unemployed20||w.club!==w.owner21.active)throw Error(reply);
writeFileSync(process.argv[1]+'/self.json',JSON.stringify({format:'ssl-backup-1',w}));
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}, check=True)
        import_fixture(page, folder, 'self', 390)
        check_live(page, False)
        return
    import_fixture(page, folder, 'watch', 390)
    page.set_default_timeout(40000)
    before = loads((folder/'watch.json').read_text())['w']
    club = before['owner21']['active']
    boss = before['teams'][club]['boss20']['id']
    game = next(f for f in before['fixtures'] if f['day'] == before['day'] and club in [f['h'], f['a']])
    home = game['h'] == club
    opp = before['teams'][game['a'] if home else game['h']]['name']
    if mode == 'live':
        watch(page)
    else:
        preview = meeting(page, 'preview')
        assert opp in preview, (opp, preview)
        tap(page, 'csim')
    expect(page.locator('#sheet')).to_contain_text('Wedstrijduitslag', timeout=90000)
    tap(page, 'close')
    report = meeting(page, 'report')
    assert opp in report, (opp, report)
    final = export(page, folder/(mode+'.gz'))
    played = next(f for f in final['fixtures'] if f['id'] == game['id'])
    score = played['sc'] if home else played['sc'][::-1]
    assert '–'.join(map(str, score)) in report
    assert played['trainers22'][club] == boss and played.get('human22') != club
    assert final['owner21']['talks'][0]['boss'] == boss
    print(mode, score, boss, flush=True)
    if mode == 'live':
        tap(page, 'tab:Menu')
        tap(page, 'go15:Eigendom:')
        tap(page, 'go15:Eigendom:Staf')
        page.locator('summary').filter(has_text='Profiel en contract').first.tap()
        tap(page, 'coach22:dismiss')
        tap(page, 'own21:dismiss')
        tap(page, 'tab:Overzicht')
        after = export(page, folder/'dismissed.gz')
        assert after['teams'][club]['boss20']['id'] != boss
        assert after['owner21']['active'] == club
        assert after['owner21']['talks'][0]['boss'] == boss
        print('Ontslag laat de uitslag bij de trainer van dat duel', flush=True)


if __name__ == '__main__':
    with TemporaryDirectory() as work, sync_playwright() as pw:
        source = Path(environ.get('PROEFZIP', ZIP))
        fixtures(source, Path(work))
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for choice in environ.get('PROEF31', 'self sim live').split():
                with install(browser, source, touch=True) as page:
                    try:
                        trial(page, Path(work), choice)
                    except Exception:
                        print(page.locator('body').inner_text()[:750], flush=True)
                        print(page.locator('[data-act]:visible').evaluate_all('xs=>xs.map(e=>e.dataset.act).slice(0,40)'), flush=True)
                        raise
        finally:
            browser.close()
