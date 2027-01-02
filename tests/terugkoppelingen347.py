"""Tik aandelen en contractverlenging aan en controleer de terugweg in de offline ZIP."""
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

from bedieningsproef347 import move
from coach_upgrade import ZIP, export, install
from owner_office import fixtures, import_fixture


def location(page):
    return page.evaluate("""() => document.querySelector('#app').dataset.hub + ':' +
        document.querySelector('.pages15').dataset.page""")


def check(page, folder, width):
    import_fixture(page, folder, 'office', width)
    original = json.loads((folder / 'office.json').read_text())['w']
    club = original['owner21']['active']
    employer = original['club']
    errors = []

    def back(origin):
        page.locator('.pages15 [data-act="back15"]:visible').first.tap()
        actual = location(page)
        print(width, origin, '→ Terug →', actual, flush=True)
        if actual != origin:
            errors.append((width, origin, actual))
            return False
        return True

    # Hetzelfde clubbelang is bereikbaar binnen Eigendom en vanuit Trainer.
    for origin in ('Eigendom:Mijn club', 'Eigendom:Belangen', 'Eigendom:Mijn clubs', 'Trainer:Investeringen'):
        move(page, 'go15:' + origin)
        link = page.locator(f'.pages15 [data-act="own21:show:{club}"]:visible').first
        link.tap()
        expect(page.locator('#ownClub21')).to_have_value(club)
        assert location(page) == 'Eigendom:Aandelen'
        if back(origin):
            expect(link).to_be_visible()
            if origin == 'Trainer:Investeringen':
                back('Menu:')

    move(page, 'go15:Trainer:Contract')
    page.locator(f'.pages15 [data-act="ct34:invite:{employer}"]').tap()
    sheet = page.locator('#sheet[open]')
    expect(sheet.locator('#sheetTitle49')).to_have_text(original['teams'][employer]['name'])
    expect(sheet.locator('.ctStatus strong')).to_be_visible()
    answer = sheet.locator('.ctStatus strong').inner_text().strip()
    assert answer and location(page) == 'Trainer:Gesprekken'
    sheet.locator('header > .close').tap()
    expect(sheet).to_have_count(0)
    if back('Trainer:Contract'):
        expect(page.locator('.pages15')).to_contain_text('Mijn contract')
        back('Menu:')

    # Een gesprek openen ondertekent niets. Het verzoek is wél opgeslagen.
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_be_visible(timeout=20000)
    saved = export(page, folder / f'na-terug-{width}.json.gz')
    assert saved['day'] == original['day']
    assert saved['private21']['contract'] == original['private21']['contract']
    assert saved['owner21']['active'] == club
    assert [r['state'] for r in saved['applications'] if r['id'] == employer] == [answer]
    print(width, 'herladen, contract en eigendom behouden, één gesprek', answer, flush=True)
    return errors


if __name__ == '__main__':
    print('ZIP', sha256(ZIP.read_bytes()).hexdigest(), flush=True)
    errors = []
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        folder = Path(tmp)
        fixtures(ZIP, folder)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for width in (320, 390):
            with install(browser, ZIP, touch=True) as page:
                page.emulate_media(reduced_motion='reduce')
                errors.extend(check(page, folder, width))
        browser.close()
    assert not errors, errors
    print('Aandelen en trainer · de juiste bestemming en terugkeer op beide breedtes')
