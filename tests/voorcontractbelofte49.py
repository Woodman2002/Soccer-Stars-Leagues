"""Een optionele belofte bij een voorcontract op een offline telefoon."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, install, export
from facilities import load, tap
from voorcontract42 import find, market, fits

KLAUS = 'p6eu3n-3'


def trial(archive):
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder = Path(temp).resolve()
        with ZipFile(archive) as source:
            source.extract('world/game-worker.js', folder)
        run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const {world_career:C}=await engine();
const w=C.createWorld('c0',23901);
w.day=86;
writeFileSync(process.argv[1]+'/begin.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
""", str(folder)], check=True, env={**environ, 'SSL_SITE': str(folder)})
        browser = pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            with install(browser, archive, touch=True) as page:
                page.set_viewport_size(dict(width=320, height=568))
                load(page, folder/'begin.gz')
                page.set_default_timeout(25000)
                market(page)
                find(page, 'Klaus Hasani', 'c1', KLAUS)
                tap(page, 'pre42:c1:'+KLAUS)
                plan = page.locator('#preForm42 #pact49')
                info = page.locator('#pactInfo49')
                send = page.locator('#submitPre42')
                expect(plan).to_have_value('')
                expect(plan.locator('option[value="guide"]')).to_have_count(0)
                expect(send).to_be_enabled()
                page.locator('#prePay42').fill('16000')
                before = page.locator('#preQuote42 .breakdown42').inner_text()
                plan.select_option('minutes')
                expect(info).to_contain_text('minuten in drie beschikbare duels')
                expect(info).to_contain_text('vanaf volgend seizoen')
                amount = info.inner_text().split()[0]
                assert amount.isdigit()
                role = page.locator('#preRole42')
                old = role.input_value()
                role.select_option('2')
                assert info.inner_text().split()[0] != amount
                role.select_option(old)
                assert page.locator('#preQuote42 .breakdown42').inner_text() == before
                for width, height in [(320,568), (568,320), (390,844)]:
                    page.set_viewport_size(dict(width=width, height=height))
                    plan.scroll_into_view_if_needed()
                    fits(page, 'voorcontractbelofte-'+str(width), None)
                send.tap()
                expect(page.locator('#sheet')).not_to_be_visible()
                card = page.locator('article.bid17').filter(has_text='Klaus Hasani')
                expect(card).to_contain_text(amount+' minuten')
                tap(page, 'pre42:c1:'+KLAUS)
                expect(plan).to_have_value('minutes')
                plan.select_option('start')
                expect(info).to_contain_text('één basisplaats')
                send.tap()
                expect(page.locator('#sheet')).not_to_be_visible()
                expect(card).to_contain_text('één basisplaats')
                tap(page, 'tab:Overzicht')
                saved = export(page, folder/'open.gz')
                offer, = saved['preBids42']
                assert (offer['id'],offer['pact49'],offer['by32'],offer['weekly']) == (KLAUS,'start','me',16)
                assert offer['pactFrom49']['owner'] is False
                assert page.reload().from_service_worker
                page.locator('.hero31 [data-act^="load:"]').first.tap()
                expect(page.locator('.bar15')).to_contain_text('PSV')
                market(page)
                tap(page, 'pre42:c1:'+KLAUS)
                expect(plan).to_have_value('start')
                plan.select_option('')
                expect(info).to_be_empty()
                send.tap()
                expect(page.locator('#sheet')).not_to_be_visible()
                expect(card).not_to_contain_text('Belofte')
                tap(page, 'tab:Overzicht')
                plain, = export(page, folder/'zonder.gz')['preBids42']
                assert 'pact49' not in plain and 'pactFrom49' not in plain
                for key in ['due','sign','weekly','role','years']:
                    assert plain[key] == offer[key]
                print('OK vrijwillige belofte, rol, bedragen, wijziging, herladen en weglaten op 320, 568 en 390 pixels.')
        finally:
            browser.close()


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ZIP)
    trial(parser.parse_args().archive)
