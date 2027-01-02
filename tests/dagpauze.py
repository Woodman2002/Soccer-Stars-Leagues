"""Stop tijdens echte clubbesluiten, bewaar de aankomst en ga verder na herladen."""
from pathlib import Path
from subprocess import run
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,ZIP,DIST
from mobile import seed_next_draw


def pause(page, folder, w0):
    page.locator('[data-act=freeDay20]:visible').first.tap()
    button = page.locator('#stopDay')
    expect(button).to_be_visible(timeout=5000)
    expect(page.locator('.busy')).to_contain_text('Clubs vergelijken', timeout=30000)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    button.tap()
    expect(button).to_be_disabled()
    expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
    expect(page.locator('#toast')).to_contain_text('is afgerond. Je gaat verder op')
    after = export(page, folder/f'dag-{w0["day"]+1}.gz')
    assert after['day'] == w0['day']+1 == after['prepared'], (w0['day'],after['day'],after.get('prepared'))
    assert after['seed'] == w0['seed']
    print('Gepauzeerd',w0['day'],after['day'],after['prepared'], flush=True)
    return after


with TemporaryDirectory(dir=DIST) as directory, sync_playwright() as pw:
    folder=Path(directory)
    browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    try:
        with install(browser,ZIP,touch=True) as page:
            page.set_default_timeout(90000)
            page.set_viewport_size({'width':320,'height':658})
            click(page,'setup:career')
            seed_next_draw(page,4711)
            click(page,'newavailable')
            initial=export(page, folder/'begin.gz')
            expect(page.locator('[data-act=nextday]')).to_have_text('Verder')
            expect(page.locator('[data-act=freeDay20]')).to_have_text('Tot een week verder')
            expect(page.locator('[data-act=clock346]')).to_be_visible()
            expect(page.locator('[data-act=advance],[data-act^="arrive:"]')).to_have_count(0)
            first=pause(page,folder,initial)
            assert page.reload().from_service_worker
            page.locator('.hero31 [data-act^="load:"]').first.tap()
            read=export(page,folder/'herladen.gz')
            # Opening an existing save also establishes the initial
            # relationship with new arrivals and syncs the coach record.
            # Compare the entire export after the actual initialisers.
            run(['node','--input-type=module','-e',"""
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from './tests/bundle.mjs';
const a=path=>{const b=read(path);return JSON.parse(b[0]===31?gunzipSync(b):b).w};
const {world_deals:D,hall32}=await engine(),first=a(process.argv[1]);
D.init20(first);hall32.sync(first);
assert.deepStrictEqual(JSON.parse(JSON.stringify(first)),a(process.argv[2]));
""",folder/'dag-1.gz',folder/'herladen.gz'],check=True)
            assert first['day']==read['day']
            # Stop immediately. This morning was already prepared, so
            # waiting for the next market stage would select a later day.
            page.evaluate("""()=>{
             document.querySelector('[data-act=freeDay20]').click();
             document.getElementById('stopDay').click();
            }""")
            expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
            second=export(page,folder/'dag-2.gz')
            assert second['day']==second['prepared']==initial['day']+2
            print('Offline hervat, dag',second['day'],'ochtend voorbereid')
            # Los van de weekknop kan een vrije trainer een tijd kiezen of precies één dag doorgaan.
            page.locator('[data-act=clock346]').tap()
            wait=page.locator('#sheet [data-act^="wait346:"]').first
            target=int(wait.get_attribute('data-act').split(':')[1])
            moment=wait.text_content()
            wait.tap()
            expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
            expect(page.locator('[data-act=clock346]')).to_have_text(moment)
            later=export(page,folder/'later.gz')
            assert later['day']==second['day'] and later['minute346']==target
            assert later['fixtures']==second['fixtures']
            assert {k:t['cash'] for k,t in later['teams'].items()}=={k:t['cash'] for k,t in second['teams'].items()}
            click(page,'nextday')
            next_day=export(page,folder/'volgende.gz')
            assert next_day['day']==next_day['prepared']==later['day']+1
            expect(page.locator('[data-act=freeDay20]')).to_be_visible()
            print('Vrije trainer kon wachten tot',moment,'en doorgaan naar dag',next_day['day'])
    finally:
        browser.close()
