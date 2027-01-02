"""Verifieer de verbinding tussen alle basis- en banknummers en de vijf schijven.

De opstelling van de tijdelijke carrière ligt tijdens deze controle vast.
Na iedere wissel moet één tik op Ongedaan maken de hele volgorde herstellen.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, ZIP
from facilities import tap
from owner_office import fixtures, import_fixture


def verify(page, folder, width):
    page.emulate_media(reduced_motion='reduce')
    import_fixture(page, folder, 'office', width)
    tap(page, 'tab:Menu')
    tap(page, 'go15:Tactiek:')
    editor = page.locator('#coach22')
    numbers = editor.locator('.switch345')
    discs = editor.locator('#formation .formdot')
    link = editor.locator('#pick31 button')
    undo = editor.locator('#editTools17 [data-edit17=undo]')
    expect(discs).to_have_count(5)
    expect(numbers).to_have_count(9)

    def state():
        return editor.locator('.candidate345').evaluate_all("""rows=>rows.map(r=>[
            r.querySelector('.switch345 b').textContent,r.querySelector('.person345 span').title,
            r.querySelector('.person345').dataset.act
        ])""")

    original = state()
    assert len(set(row[0] for row in original)) == len(original)
    assert discs.evaluate_all("""dots=>dots.every(e=>
       getComputedStyle(e,'::before').backgroundImage.startsWith('url("data:image/png'))""")

    def selection(i, item):
        number, name, action = item
        expect(editor.locator('#formation .formdot.on')).to_have_attribute('data-slot', str(i))
        expect(editor.locator('.focus345 .switch345 b')).to_have_text(number)
        expect(link.locator('.focusDisc345')).to_have_text(number)
        expect(link).to_have_attribute('data-act', action)
        expect(link).to_contain_text(name)
        expect(discs.nth(i)).to_have_text(number)

    for i in [1, 2, 3, 4, 0]:
        for first, second in [(discs, numbers), (numbers, discs)]:
            first.nth(i).tap()
            selection(i, original[i])
            expect(second.nth(i)).to_have_attribute('aria-pressed', 'true')
            second.nth(i).tap()
            expect(first.nth(i)).to_have_attribute('aria-pressed', 'false')
            assert state() == original
            expect(undo).to_be_disabled()
    for i in range(5, len(original)):
        expect(numbers.nth(i)).to_have_accessible_name('Inbrengen voor '+original[0][1]+' · '+' · '.join(original[i][:2]))
        numbers.nth(i).tap()
        selection(0, original[i])
        swapped = original.copy()
        swapped[0], swapped[i] = swapped[i], swapped[0]
        assert state() == swapped
        undo.tap()
        assert state() == original
        selection(0, original[0])
        expect(undo).to_be_disabled()
    print(width, '· alle 5 schijven, 5 basisnummers en 4 invallers · profielkoppeling en volledige volgorde hersteld', flush=True)


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('--archive', type=Path, default=ZIP)
    archive = args.parse_args().archive
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        fixtures(archive, Path(tmp))
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width in (320, 390, 768):
                with install(browser, archive, touch=True) as page:
                    verify(page, Path(tmp), width)
        finally:
            browser.close()
