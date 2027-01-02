"""Vanuit de opstelling naar Vergelijken met en zonder bewaarde wijzigingen."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from bedieningsproef347 import move
from coach_upgrade import install, ZIP
from owner_office import fixtures, import_fixture
from tablettactiek346 import frame, state


def check(browser, archive, folder, width):
    with install(browser,archive,touch=True) as page:
        page.emulate_media(reduced_motion='reduce')
        import_fixture(page,folder,'office',width)
        route = 'go15:Tactiek:Opstelling'
        jump = page.locator('.pages15 [data-act="go15:Selectie:Vergelijken"]')

        def verify():
            expect(page.locator('dialog[open]')).to_have_count(0)
            expect(page.locator('#app')).to_have_attribute('data-hub','Selectie')
            expect(page.locator('.pages15')).to_have_attribute('data-page','Vergelijken')
            left, right = page.locator('#plLeft'), page.locator('#plRight')
            expect(left).to_be_visible()
            expect(right).to_be_visible()
            assert left.input_value() != right.input_value()

        move(page,route)
        initial = state(page)
        jump.tap()
        verify()
        move(page,route)
        assert state(page) == initial
        frame(page)
        page.locator('[data-assignment="1"] .switch345').tap()
        page.locator('[data-assignment="5"] .switch345').tap()
        draft = state(page)
        assert draft[0][1] == initial[0][5] and draft[0][5] == initial[0][1]
        for cancel in (True,False):
            jump.tap()
            yes = page.locator('dialog[open] #yes22')
            expect(yes).to_have_text('Wijzigingen weggooien')
            if cancel:
                page.locator('dialog[open] #no22').tap()
                expect(page.locator('dialog[open]')).to_have_count(0)
                assert state(page) == draft
            else:
                yes.tap()
                verify()
        move(page,route)
        assert state(page) == initial
        print(width, 'Vergelijken · rechtstreeks, annuleren, weggooien, terug met de oorspronkelijke opstelling')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archive',type=Path,default=ZIP)
    args = parser.parse_args()
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        folder = Path(tmp)
        fixtures(args.archive,folder)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width in (320,390):
                check(browser,args.archive,folder,width)
        finally:
            browser.close()
