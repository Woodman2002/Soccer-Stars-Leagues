"""Gebruik nooit een duel van een nieuwere stand in de export van een ouder venster."""
from pathlib import Path
import json
from shutil import which
from sys import argv
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,ZIP,DIST,seed_next_draw

with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    with install(browser,Path(argv[1]) if len(argv)>1 else ZIP) as page:
        click(page,'setup:custom')
        seed_next_draw(page,9182)
        click(page,'newcustom')
        old=page.context.new_page()
        assert old.goto(page.url).from_service_worker
        old.locator('.hero31 [data-act^="load:"]').first.click()
        click(old,'rulesworld')
        old_length=old.locator('#careerlength').input_value()
        click(page,'rulesworld')
        page.select_option('#careerlength','6')
        click(page,'setworld')
        assert old_length!='6'
        click(page,'advance')
        click(page,'cplay')
        expect(page.locator('#board')).to_be_visible(timeout=30000)
        click(page,'pause')
        click(page,'exitlive')
        def read(p):
            with p.expect_download() as save:
                click(p,'exportworld')
            path=Path(temp)/('old.json' if p==old else 'new.json')
            save.value.save_as(path)
            return json.loads(path.read_bytes())
        click(page,'rulesworld')
        current=read(page)
        assert current['match'] and current['w']['perHalf']==6
        other=read(old)
        print('Twee open vensters, seed 9182, 1 onderbroken duel, 0 uitslagen.',
              'Spelduur',old_length,6,'Duel in export oud/nieuw',bool(other['match']),bool(current['match']),flush=True)
        assert str(other['w']['perHalf'])==old_length and not other['match']
        expect(old.locator('#saveResult')).to_contain_text('ander venster')
        assert read(page)==current
    browser.close()
