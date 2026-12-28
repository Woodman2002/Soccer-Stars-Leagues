"""Upgrade an installed previous Pages ZIP at the same origin. Requires Chromium."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
import shutil
import tempfile
from threading import Thread
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from wacht import wacht
from browser import Handler, ZIP, DIST, VERSION


def upgrade(context, url, directory):
    page = context.new_page()
    page.set_default_timeout(60000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    act = lambda key: page.locator(f'[data-act="{key}"]:visible').first.click()
    home = lambda: page.locator('header.mast [data-act="home"]').click()
    ready = lambda: expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen', timeout=90000)

    page.goto(url)
    ready()
    old = page.locator('.bottomnote').inner_text().rsplit(' · ', 1)[0]
    label = VERSION.replace('-', ' · ', 1).replace('-', ' ')
    assert old != label
    act('setup:custom')
    act('newcustom')
    act('rulesworld')
    page.select_option('#careerlength', '6')
    act('setworld')
    act('advance')
    act('csim')
    expect(page.locator('#sheet')).to_contain_text('Wedstrijduitslag', timeout=60000)
    act('close')
    act('rulesworld')
    with page.expect_download() as save:
        act('exportworld')
    backup = directory / 'legacy.json'
    save.value.save_as(backup)
    saved = json.loads(backup.read_bytes())
    played = [f for f in saved['w']['fixtures'] if f.get('sc')]
    assert played
    act('close')
    home()
    act('setup:local')
    act('newfree')
    act('pause')
    expect(page.locator('#sheet')).to_contain_text('Gepauzeerd')
    idle = context.new_page()
    idle.goto(url)
    expect(idle.locator('.bottomnote')).to_contain_text(old)
    with ZipFile(ZIP) as archive:
        archive.extractall(directory / 'site')
    idle.evaluate('async () => (await navigator.serviceWorker.ready).update().then(()=>true)')
    wacht(idle, 'async () => !!(await navigator.serviceWorker.ready).waiting', timeout=120000)
    expect(idle.locator('.bottomnote')).to_contain_text(old)
    expect(page.locator('#sheet')).to_contain_text('Gepauzeerd')
    idle.close()
    page.bring_to_front()
    act('exitlive')
    expect(page.locator('.bottomnote')).to_contain_text(label, timeout=60000)
    ready()
    context.set_offline(True)
    assert page.reload().from_service_worker
    act('resumefree')
    expect(page.locator('#board')).to_be_visible()
    act('pause')
    act('exitlive')
    page.locator('.hero31 [data-act^="load:"]').click()
    act('rulesworld')
    with page.expect_download() as save:
        act('exportworld')
    current = directory / 'current.json'
    save.value.save_as(current)
    reloaded = json.loads(current.read_bytes())
    assert reloaded['w']['id'] == saved['w']['id']
    assert [f for f in reloaded['w']['fixtures'] if f.get('sc')] == played
    act('close')
    home()
    with page.expect_file_chooser() as picker:
        act('import')
    picker.value.set_files(backup)
    expect(page.locator('#saves summary')).to_contain_text('2 carrières', timeout=60000)
    page.locator('.hero31 [data-act^="load:"]').click()
    expect(page.locator('.bar15')).to_contain_text('Eigen competitie')
    act('advance')
    expect(page.locator('body')).not_to_have_attribute('aria-busy','true', timeout=60000)
    assert not errors, errors
    print(f'OK {old} → {VERSION}, twee vensters, offline duel, {len(played)} complete verslagen ongewijzigd, oude back-up als tweede carrière hervat')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('previous', type=Path)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        directory = Path(temp)
        site = directory / 'site'
        with ZipFile(args.previous) as old:
            old.extractall(site)
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=site))
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        try:
            upgrade(browser.new_context(locale='nl-NL'), f'http://127.0.0.1:{server.server_port}/', directory)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()
