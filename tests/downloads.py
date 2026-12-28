"""Measure the actual network paths on localhost. No HTTP compression."""
from collections import Counter
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlparse
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler,DIST,ZIP
from wacht import wacht

class Meter(Handler):
    rows=[]
    missing=False
    def do_GET(self):
        path=urlparse(self.path).path
        if path=='/': path='/index.html'
        data=Path(self.directory)/path[1:]
        if self.missing and path.endswith('/psv.mp3'):
            self.send_error(404)
            return
        if data.is_file():
            self.rows.append((path,data.stat().st_size))
        return super().do_GET()

def measure(browser,old,new,legacy=False,fail=False):
    with TemporaryDirectory(dir=DIST) as temp:
        path=Path(temp)
        def extract(archive):
            with ZipFile(archive) as z:z.extractall(path)
        def stats(name):
            paths=[s for s,n in Meter.rows]
            summary=dict(proef=name,bytes=sum(n for s,n in Meter.rows),mp3=sum(n for s,n in Meter.rows if s.endswith('.mp3')),
                         aantal=len(paths),verschillend=len(set(paths)),dubbel={k:v for k,v in Counter(paths).items() if v>1})
            print(json.dumps(summary,ensure_ascii=False),flush=True)
            Meter.rows.clear()
            return paths
        extract(old)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Meter,directory=temp))
        Thread(target=server.serve_forever,daemon=True).start()
        context=browser.new_context(locale='nl-NL')
        url=f'http://127.0.0.1:{server.server_port}/'
        p=context.new_page()
        p.set_default_timeout(60000)
        Meter.rows.clear()
        try:
            p.goto(url)
            expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
            before=stats(old.name)
            if not legacy:
                assert '/assets/sound/psv.mp3' not in before
                context.set_offline(True)
                assert p.reload().from_service_worker
                expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=30000)
                p.locator('[data-act="setup:local"]').click()
                p.locator('[data-act="newfree"]').click()
                expect(p.locator('#board')).to_be_visible(timeout=30000)
                p.locator('[data-act="pause"]').click()
                p.locator('[data-act="exitlive"]').click()
                context.set_offline(False)
                button=p.locator('#sslSongs')
                if fail:
                    Meter.missing=True
                    button.click()
                    expect(button).to_contain_text('Opnieuw',timeout=90000)
                    Meter.missing=False
                    context.set_offline(True)
                    assert p.reload().from_service_worker
                    expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=30000)
                    context.set_offline(False)
                    stats('Onderbroken pakket')
                button.click()
                expect(button).to_contain_text('beschikbaar',timeout=120000)
                paths=stats('Clubliederen')
                assert '/assets/sound/psv.mp3' in paths
            other=context.new_page()
            assert other.goto(url).from_service_worker
            stats('Tweede venster')
            extract(new)
            p.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
            wacht(p,'async () => !!(await navigator.serviceWorker.ready).waiting',timeout=120000)
            paths=stats(new.name)
            if not legacy:
                assert not any(s.endswith('.mp3') for s in paths)
                assert len(paths)<len(set(before))
            other.close()
            p.bring_to_front()
            p.evaluate('async()=>{(await navigator.serviceWorker.ready).waiting?.postMessage({kind:"idleHome"})}')
            expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
            context.set_offline(True)
            assert p.reload().from_service_worker
            expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
            if not legacy:expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=30000)
        finally:
            context.close()
            server.shutdown()
            server.server_close()
            Meter.missing=False

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('old',type=Path)
    args.add_argument('new',type=Path,nargs='?',default=ZIP)
    args.add_argument('--legacy',action='store_true')
    args.add_argument('--fail',action='store_true')
    options=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:measure(browser,options.old,options.new,options.legacy,options.fail)
        finally:browser.close()
