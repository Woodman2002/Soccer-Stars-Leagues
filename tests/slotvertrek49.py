"""Toets de echte acties op de seizoenskaart en de daarna uitgevoerde betaling."""
from argparse import ArgumentParser
from gzip import decompress
from json import loads
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, click, export, install

labels = {
    'ontslag': 'Verder na ontslag',
    'afloop': 'Verder zonder club',
    'opgezegd': 'Verder zonder club',    # Opzegging bij mogelijke verlenging
    'opzegging': 'Verder zonder club',   # Opzegging bij doorlopend contract
    'doorlopend': 'Start voorbereiding',
    'optie': 'Start voorbereiding',
    'verlengd': 'Start voorbereiding',
    'transfer': 'Begin bij nieuwe club',
}


def snapshots(archive, folder, cases):
    with ZipFile(archive) as source:
        for entry in ['world/game-worker.js', 'ui/game.js']:
            source.extract(entry, folder)
    run(['node', 'tests/slotvertrek49.mjs', str(folder), *cases], check=True,
        env={**environ, 'SSL_SITE': str(folder)})


def check_balance(w, prior, kind):
    old = prior['private21']
    c = old['contract']
    assert (w['year'], w['day']) == (2, 0)
    person = w['private21']
    receipts = person['entries']
    employer = w['teams']['c0']['ledger']
    assert employer['year'] == 1
    assert [r[:4] for r in receipts if r[2] == 'Salaris'] == [[1, 172, 'Salaris', c['pay']]]
    fired = kind == 'ontslag'
    exit_fee = (c['until']-1)*c['pay'] if fired else 0
    assert [r for r in receipts if r[2] == 'Ontslagvergoeding'] == (
        [[1, 172, 'Ontslagvergoeding', exit_fee, c['pay']+exit_fee, 'c0']] if fired else [])
    # De trainer van PSV krijgt in de zes winnende scenario’s drie premies.
    # De nieuwe club betaalt uitsluitend het tekengeld dat vanaf dag nul ingaat.
    bonuses = [] if fired or kind == 'afloop' else [
        ('Doelpremie', c['bonus']), ('Titelpremie', c['title']), ('Europapremie', c['europe'])]
    due = [('Salaris', c['pay']), *bonuses] + ([('Ontslagvergoeding', exit_fee)] if fired else [])
    psv = sum(amount for _,amount in due)
    assert [(r[2],r[3]) for r in reversed(receipts) if r[:2] == [1,172] and r[5] == 'c0'] == due
    assert len(receipts) == len(due) + int(kind == 'transfer')
    assert employer['coach21'] == -psv
    assert person['cash'] == psv + (2 if kind == 'transfer' else 0)
    if kind == 'transfer':
        assert [r[:4]+[r[5]] for r in receipts if r[2] == 'Tekengeld'] == [[2, 0, 'Tekengeld', 2, 'c3']]
    else:
        assert not any(r[2] == 'Tekengeld' for r in receipts)
    history = w.get('jobHistory', [])
    if kind in ('ontslag', 'afloop', 'opgezegd', 'opzegging', 'doorlopend'):
        assert w['unemployed20'] and person.get('contract') is None
        [end] = history
        reason = 'Ontslag' if fired else 'Einde contract' if c['until'] == 1 else 'Vrijwillig vertrek'
        assert (end['from'], end['reason'], end['year'], end['day']) == ('c0',reason,1,172)
    else:
        assert not w.get('unemployed20')
        if kind == 'transfer':
            [end] = history
            assert (end['from'],end['to'],end['reason']) == ('c0','c3','Overstap')
        else:
            assert not history
        team = 'c3' if kind == 'transfer' else 'c0'
        assert w['club'] == person['contract']['club'] == team
        assert person['contract']['until'] == (2 if kind == 'optie' else old['next']['until'])
        if kind != 'optie':
            assert person['contract']['pay'] == old['next']['pay']
    print(kind, history, 'kas trainer', person['cash'], 'rekening PSV', employer['coach21'], flush=True)


def check(browser, archive, folder, kind):
    path = folder / (kind+'.json.gz')
    prior = loads(decompress(path.read_bytes()))['w']
    with install(browser, archive, touch=True) as page:
        page.set_default_timeout(120000)
        page.emulate_media(reduced_motion='reduce')
        page.set_viewport_size(dict(width=320, height=568))
        with page.expect_file_chooser() as picker:
            click(page, 'import')
        picker.value.set_files(path)
        page.locator('.hero31 [data-act^="load:"]').click()
        expect(page.locator('.bar15')).to_contain_text('PSV', timeout=120000)
        panel = page.locator('.endNext49')
        start = panel.locator('[data-act="season"]')
        leave = panel.locator('[data-act="quit20"]')
        voluntary = kind in ('optie', 'doorlopend')
        print(kind, panel.inner_text().replace('\n',' '), flush=True)
        expect(start).to_have_text(labels[kind])
        expect(leave).to_have_count(int(voluntary))
        if voluntary:
            expect(leave).to_have_text('Zelf vertrekken')
        if kind == 'ontslag':
            expect(panel).to_contain_text('Contractuele vergoeding')
            expect(panel.locator('.cashSum49')).to_have_text('€ 484.000')
        else:
            expect(panel).not_to_contain_text('Contractuele vergoeding')
        if kind in ('opzegging','opgezegd'):
            expect(panel).to_contain_text('Je hebt opgezegd. Je vertrekt zonder ontslagvergoeding.')
        if kind == 'optie':
            expect(panel).to_contain_text('Als je blijft, verlengt de club je contract met één seizoen.')
        if kind == 'verlengd':
            expect(panel).to_contain_text('tot en met seizoen '+str(prior['private21']['next']['until']))
        if kind == 'transfer':
            expect(panel).to_contain_text('Je hebt getekend bij '+prior['teams']['c3']['name'])
        if kind in ('opzegging','opgezegd','afloop'):
            expect(panel).not_to_contain_text('Als je blijft')
        for width, height in ((320,568),(390,844)):
            page.set_viewport_size(dict(width=width,height=height))
            assert panel.evaluate("""e=>[e,...e.querySelectorAll('button')].every(n=>
                n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=innerWidth+1)""")
        if kind == 'ontslag':
            # De contractpagina mag niet alsnog de vergoeding laten verdwijnen.
            for action in ('tab:Menu','go15:Trainer:','go15:Trainer:Contract'):
                click(page, action)
            expect(page.locator('[data-act="career21:exit:c0"], [data-act="quit20"]')).to_have_count(0)
            expect(page.locator('#app')).to_contain_text('€ 484.000')
            click(page, 'tab:Overzicht')
            expect(start).to_have_text(labels[kind])
        if kind == 'doorlopend':
            leave.tap()
            confirm = page.locator('#sheet').get_by_role('button', name='Vertrek bevestigen', exact=True)
            expect(confirm).to_be_visible()
            expect(page.locator('.bar15')).to_contain_text('S1')
            expect(page.locator('#sheet')).to_contain_text('Je krijgt geen ontslagvergoeding.')
            page.locator('#sheet').get_by_role('button', name='Terug', exact=True).tap()
            expect(confirm).to_be_hidden()
            expect(start).to_have_text('Start voorbereiding')
            leave.tap()
            expect(confirm).to_be_visible()
            expect(page.locator('.bar15')).to_contain_text('S1')
            confirm.tap()
        else:
            start.tap()
        expect(page.locator('.bar15')).to_contain_text('S2', timeout=190000)
        check_balance(export(page, folder/'uitvoer.json.gz', download_timeout=190000), prior, kind)


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--route', action='append', choices=labels)
    opt = args.parse_args()
    routes = opt.route or list(labels)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        work = Path(temp)
        snapshots(opt.archive, work, routes)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in routes:
                check(browser, opt.archive, work, case)
        finally:
            browser.close()
