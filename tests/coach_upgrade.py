"""Round-trip a normal 2.33.7 career, including weekly payroll, via exported files."""
from argparse import ArgumentParser
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler, DIST, ZIP
from mobile import seed_next_draw

@contextmanager
def install(browser, archive, *, touch=False):
    with TemporaryDirectory(dir=DIST) as temp:
        with ZipFile(archive) as source:
            source.extractall(temp)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=temp))
        Thread(target=server.serve_forever,daemon=True).start()
        context=browser.new_context(locale='nl-NL',is_mobile=touch,has_touch=touch,viewport={'width':412,'height':915})
        try:
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
            context.set_offline(True)
            assert page.reload().from_service_worker
            yield page
            assert not errors,errors
        finally:
            context.close()
            server.shutdown()
            server.server_close()


def click(page,key):
    page.locator(f'[data-act="{key}"]:visible').first.click()
    expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)


def export(page,path,*,download_timeout=None):
    click(page,'rulesworld')
    with page.expect_download(timeout=download_timeout) as save:
        click(page,'exportworld')
    save.value.save_as(path)
    click(page,'close')
    raw=path.read_bytes()
    return json.loads(gzip.decompress(raw) if raw.startswith(bytes.fromhex('1f8b')) else raw)['w']


def run(browser,previous,folder):
    backup=folder/'first.json.gz'
    with install(browser,previous) as p:
        expect(p.locator('.bottomnote')).to_contain_text('2.33.7')
        click(p,'setup:career')
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').click()
        p.locator('#sheet [data-act^="pickdivision:"]').first.click()
        click(p,'pickteam:c0')
        seed_next_draw(p,23418)
        click(p,'newcareer')
        for _ in range(5):
            click(p,'nextday')
        a=export(p,backup)
        assert a['private21']['cash']>0
    with install(browser,ZIP) as p:
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(backup)
        p.locator('.hero31 [data-act^="load:"]').click()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        b=export(p,folder/'second.json')
        for field in ('club','seed','year','day','fixtures','history','private21'):
            assert a[field]==b[field],field
        for field in ('spells','names','links'):
            assert a['hall32'][field]==b['hall32'][field],field
        for id,t in a['teams'].items():
            for field in ('cash','boss20'):
                assert b['teams'][id][field]==t[field],(id,field)
        assert b['hall32']['origins34']
        click(p,'nextday')
        p.locator('header.mast [data-act=home]').click()
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').click()
        c=export(p,folder/'third.json')
        assert c['day']>b['day']
        assert c['private21']['entries'][-len(b['private21']['entries']):]==b['private21']['entries']
        print('OK 2.33.7 → 2.34, PSV, offline export en import, periode en loon behouden, verder en herladen',len(b['teams']),b['private21']['cash'])

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('previous',type=Path)
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            run(browser,args.previous,Path(temp))
        finally:
            browser.close()
