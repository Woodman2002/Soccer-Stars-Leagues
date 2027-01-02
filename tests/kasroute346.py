"""Volg een termijn van agenda naar kasboek en terug in de offline Pages-ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

from coach_upgrade import ZIP, export, install
from doorklikken346 import tap
from facilities import load
from interface346 import euros
from kalendergeld49 import fixture


def unchanged(before, after):
    for key in ('day', 'prepared', 'year', 'club', 'news', 'moves', 'offers', 'minute346', 'fixtures'):
        assert before.get(key) == after.get(key), key
    assert before['globe20']['bills'] == after['globe20']['bills']
    for club in ('c0', 'c1'):
        for key in ('opening', 'cash', 'debt20', 'flows', 'ledger'):
            assert before['teams'][club].get(key) == after['teams'][club].get(key), (club, key)


def check(p, folder, shots):
    p.set_viewport_size(dict(width=390, height=844))
    p.emulate_media(reduced_motion='reduce')
    load(p, folder/'kalendergeld.json', 'Feyenoord')
    p.set_default_timeout(120000)
    main = p.locator('.pages15')

    def page(name):
        expect(main).to_have_attribute('data-page', name)

    def view(name, target, anchor=None):
        p.evaluate('document.fonts.ready')
        if anchor:
            p.locator(anchor).first.evaluate('e => e.scrollIntoView({block:"start"})')
        p.locator('#toast').wait_for(state='hidden')
        expect(target).to_be_in_viewport()
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), name
        if shots:
            p.screenshot(path=shots/(name+'.png'), animations='disabled')

    def cash(team):
        page('Overzicht')
        expect(main.locator('.treasury49 h2')).to_have_text(euros(team['cash']))
        expect(main.locator('.cashbook346')).to_contain_text(euros(team['cash']-team['opening']))

    def ledger(team):
        main.locator('.cashDoor346').tap()
        page('Boekhouding')
        for value in (team['cash'], team['opening'], team['cash']-team['opening']):
            expect(main).to_contain_text(euros(value))
        expect(main.locator('.balance346')).to_contain_text('Eigen vermogen nu')

    initial = export(p, folder/'nul.gz')
    team = initial['teams']['c1']
    assert initial['day'] == 0 and team['cash'] == team['opening']
    assert not team['flows'].get('term20')
    tap(p, 'tab:Kalender')
    page('Agenda')
    planned = main.locator('.schedule28 .entry28.money').filter(has_text='Jens de Groot')
    planned.locator('summary').tap()
    expect(planned).to_contain_text('PSV → Feyenoord')
    expect(planned).to_contain_text('€ 800.000')
    view('agenda-voor', planned, '.schedule28')
    tap(p, 'go15:Geld:Overzicht', planned)
    cash(team)
    ledger(team)
    item = main.locator('.entry346').filter(has_text='Termijncorrecties')
    expect(item).to_have_count(0)
    tap(p, 'back15')
    cash(team)
    tap(p, 'back15')
    page('Agenda')
    expect(planned).to_have_js_property('open', True)
    expect(planned).to_be_in_viewport()
    tap(p, 'tab:Overzicht')
    unchanged(initial, export(p, folder/'gelezen.gz'))
    print('Open termijn na terugkeer in beeld. Kijken veroorzaakt geen boeking.', flush=True)

    tap(p, 'tab:Kalender')
    tap(p, 'nextday')
    expect(p.locator('.bar15')).to_contain_text('6 jul')
    tap(p, 'tab:Overzicht')
    paid = export(p, folder/'een.gz')
    team = paid['teams']['c1']
    assert paid['day'] == 1
    # Twee werkelijk vervallen termijnen. De voorwaardelijke termijn (€ 131.000)
    # valt weg. De betaling volgend seizoen blijft nog open.
    assert team['flows']['term20'] == 800-400
    assert paid['teams']['c0']['flows']['term20'] == 400-800
    assert team['flows']['licence9'] == -2
    assert round((team['cash']-team['opening'])*1000) == 398000
    bills = [b for b in paid['globe20']['bills'] if {b['from'], b['to']} == {'c0', 'c1'}]
    assert [(b['name'], b['amount'], b['year']) for b in bills] == [('Volgend seizoen', 470, 2)]

    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    expect(main.locator('#day28 .entry28.money').filter(has_text='Transfertermijn')).to_have_count(0)
    for _ in range(5):
        p.locator('.month-top [aria-label="Volgende maand"]').tap()
    tap(p, 'day:172', main.locator('.month-grid'))
    bank = main.locator('#day28 .entry28.money').filter(has_text='Feyenoord → bank')
    for text in ('30.500', '25.000 aflossing', '5.500 leenrente'):
        expect(bank).to_contain_text(text)
    view('agenda-na', bank, '#agenda346')
    tap(p, 'go15:Geld:Overzicht', bank)
    cash(team)
    expect(main.locator('.cashbook346')).to_contain_text('Netto per kaspost')
    ledger(team)
    expect(item).to_contain_text('€ 400.000')
    view('boekhouding', item)
    item.tap()
    sheet = p.locator('#sheet[open]')
    for text in ('Termijncorrecties', 'Netto geboekt', '+€ 400.000', '100% van het totaal van alle positieve kasposten',
                 'saldo van betalingen en ontvangsten', '−€ 2.000', '+€ 398.000', euros(team['opening']), euros(team['cash'])):
        expect(sheet).to_contain_text(text)
    print(sheet.inner_text().strip(), flush=True)
    view('detail', sheet)
    tap(p, 'go15:Geld:Afspraken', sheet)
    page('Afspraken')
    expect(main.locator('button').filter(has_text='Volgend seizoen')).to_contain_text('−€ 470.000')
    tap(p, 'back15')
    page('Boekhouding')
    expect(item).to_be_in_viewport()
    tap(p, 'back15')
    cash(team)
    tap(p, 'back15')
    page('Maand')
    expect(bank).to_be_in_viewport()
    expect(main.locator('.month-grid [aria-pressed=true]')).to_have_attribute('data-act', 'day:172')
    tap(p, 'tab:Overzicht')
    unchanged(paid, export(p, folder/'eind.gz'))
    print('Terug op dezelfde bankdag. Termijnen, klok en boekhouding ongewijzigd.')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ZIP)
    parser.add_argument('--shots', type=Path)
    opt = parser.parse_args()
    if opt.shots:
        opt.shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        folder = Path(tmp)
        fixture(opt.archive, folder)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(browser, opt.archive, touch=True) as page:
                check(page, folder, opt.shots)
        finally:
            browser.close()
