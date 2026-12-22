"""Upgrade in place, keeping a club career in the same browser database."""
from coach_upgrade import click,export,seed_next_draw
from browser import Handler,DIST,ZIP
from sys import argv
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer
from threading import Thread
from functools import partial
from shutil import which

def inspect(browser,folder):
    site=folder/'site'
    with ZipFile(argv[1]) as ar:
        ar.extractall(site)
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=site))
    Thread(target=srv.serve_forever,daemon=True).start()
    try:
        cx=browser.new_context(locale='nl-NL',is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
        p=cx.new_page()
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto(f'http://127.0.0.1:{srv.server_port}/')
        expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
        expect(p.locator('.bottomnote')).to_contain_text('2.36')
        click(p,'setup:career')
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').click()
        p.locator('#sheet [data-act^="pickdivision:"]').first.click()
        click(p,'pickteam:c0')
        seed_next_draw(p,23722)
        click(p,'newcareer')
        click(p,'ct34:sign:c0')
        click(p,'nextday')
        a=export(p,folder/'old.gz')
        # Compare to 2.36's own reload. The game fills in previously missing
        # player relationships and refreshes the history index on each open.
        p.locator('header.mast [data-act=home]').click()
        p.locator('.hero31 [data-act^="load:"]').click()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        old=export(p,folder/'reopened.gz')
        with ZipFile(ZIP) as ar:
            ar.extractall(site)
        p.evaluate('async () => (await navigator.serviceWorker.ready).update().then(()=>true)')
        p.wait_for_function('async () => !!(await navigator.serviceWorker.ready).waiting',timeout=120000)
        p.locator('header.mast [data-act=home]').click()
        expect(p.locator('.bottomnote')).to_contain_text('2.37',timeout=60000)
        expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
        cx.set_offline(True)
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').click()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        b=export(p,folder/'new.gz')
        for k in ('id','day','year','club','history','fixtures','private21'):
            assert a[k]==old[k]==b[k],k
        for key,t in a['teams'].items():
            for k in ('cash','facilities','academy','commerce9','rep20','prestige'):
                assert b['teams'][key].get(k)==t.get(k),(key,k)
            for original,reopened in zip(t['roster'],b['teams'][key]['roster'],strict=True):
                assert all(reopened[k]==v for k,v in original.items()),(key,original['id'])
        assert {k:v for k,v in b.items() if k!='teams'}=={k:v for k,v in old.items() if k!='teams'}
        assert b['teams'].keys()==old['teams'].keys()
        for key,t in b['teams'].items():
            assert t['site37'] and {k:v for k,v in t.items() if k!='site37'}==old['teams'][key],key
        click(p,'nextday')
        c=export(p,folder/'next.gz')
        assert c['day']>b['day'] and not errors
        print('PSV, same origin, direct offline IndexedDB load OK',len(a['teams']),a['day'],c['day'],flush=True)
    finally:
        srv.shutdown()
        srv.server_close()
if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:inspect(browser,Path(temp))
        finally:browser.close()
