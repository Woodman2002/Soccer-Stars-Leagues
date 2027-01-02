"""VID-38-01. Onderbreek de optionele installatie met een bestaande carrière en herstel op dezelfde locatie."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import re
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import DIST,ZIP
from coach_upgrade import export
from downloads import Meter
from voorstel import start


def run(p,folder,songs):
    control=p.locator('.landing31 .hero31 + .songsHome49 #sslSongs')
    hint=p.locator('#songsHint')
    expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
    expect(control).to_be_visible(timeout=30000)
    expect(control).to_have_attribute('aria-describedby','songsHint')
    expect(hint).to_contain_text('Optioneel')
    size=sum(songs.values())
    number=f'{size/1e6:.2f}'.rstrip('0').rstrip('.').replace('.',',')
    expect(control).to_contain_text('Clubliederen downloaden · '+number+' MB')
    for width,height in [(320,568),(360,780),(412,915)]:
        p.set_viewport_size(dict(width=width,height=height))
        expect(control).to_be_in_viewport()
        assert control.evaluate('e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().height>=44')
    start(p)
    before=export(p,folder/'voor.gz')
    p.locator('header.mast [data-act=home]').tap()
    expect(control).to_be_visible()
    assert not any(path in songs for path,_ in Meter.rows)
    Meter.missing=True
    control.tap()
    expect(control).to_contain_text('Opnieuw proberen',timeout=90000)
    expect(hint).to_contain_text('Download onderbroken')
    loaded={path for path,_ in Meter.rows if path in songs}
    assert 0<len(loaded)<len(songs)
    p.context.set_offline(True)
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    assert export(p,folder/'onderbroken.gz')==before
    p.locator('header.mast [data-act=home]').tap()
    Meter.missing=False
    p.context.set_offline(False)
    control.tap()
    expect(control).to_contain_text('beschikbaar',timeout=90000)
    received=[(path,n) for path,n in Meter.rows if path in songs]
    assert len(received)==len(songs) and dict(received)==songs
    p.context.set_offline(True)
    assert p.reload().from_service_worker
    expect(control).to_contain_text('beschikbaar',timeout=30000)
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    assert export(p,folder/'hersteld.gz')==before
    print(len(loaded),'bestanden behouden,',len(received),'in totaal,',size,'bytes, tweemaal dezelfde carrière')


if __name__=='__main__':
    # Gebruik de bestaande uitpakmap nadat alle bestanden met de ZIP zijn vergeleken.
    site=DIST/'site'
    with ZipFile(ZIP) as z:
        for entry in z.infolist():
            if not entry.is_dir():
                assert (site/entry.filename).read_bytes()==z.read(entry),entry.filename
        paths=json.loads(re.search('^const songs=(.*);$',z.read('sw.js').decode(),re.M)[1])
        songs={k[1:]:z.getinfo(k[2:]).file_size for k in paths}
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw,ThreadingHTTPServer(
            ('127.0.0.1',0),partial(Meter,directory=site)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            p=browser.new_page(locale='nl-NL',viewport=dict(width=360,height=780),is_mobile=True,has_touch=True)
            p.goto(f'http://127.0.0.1:{server.server_port}/')
            run(p,Path(temp),songs)
        finally:
            browser.close()
            server.shutdown()
