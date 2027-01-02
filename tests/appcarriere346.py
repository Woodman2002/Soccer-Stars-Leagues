"""Controleer dezelfde oudere carrière in een apart geïnstalleerde PWA.

Chromium op Linux gebruikt een tijdelijk profiel en een aanraakvenster van
384 bij 832 pixels. Dit is geen uitspraak over de prestaties van Android.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from app38 import app, serve, profile, ready, ZIP
from grotecarriere346 import exercise


def installed(pw, folder, save):
    with ZipFile(ZIP) as archive:
        archive.extractall(folder / 'site' / 'ssl')
    with serve(folder / 'site') as origin, profile(pw, folder, touch=True) as (ctx, tab, session):
        url = origin + 'ssl/'
        tab.goto(url)
        ready(tab)
        assert not session.send('Page.getInstallabilityErrors')['installabilityErrors']
        assert session.send('Page.getAppId')['appId'] == url
        session.send('PWA.install', {'manifestId':url, 'installUrlOrBundleUrl':url})
        session.send('PWA.changeAppUserSettings', {'manifestId':url, 'displayMode':'standalone'})
        session.send('PWA.getOsAppState', {'manifestId':url})
        ctx.set_offline(True)
        start = perf_counter()
        win = app(ctx, session, url)
        print('Start zelfstandig venster zonder netwerk', round(perf_counter()-start, 2), 's')
        ctx.new_cdp_session(win).send('Emulation.setTouchEmulationEnabled', {'enabled':True,'maxTouchPoints':2})
        errors = []
        win.on('pageerror', lambda e: errors.append(str(e)))
        exercise(win, save)
        assert win.evaluate("matchMedia('(display-mode:standalone)').matches")
        assert win.evaluate('[innerWidth,innerHeight]') == [384,832]
        assert not errors, errors
        # Sluit de PWA en open de opgeslagen carrière opnieuw via aanraakbediening.
        name = win.locator('.bar15').inner_text()
        win.close()
        reopened = app(ctx, session, url)
        reopened.set_viewport_size(dict(width=384, height=832))
        reopened.locator('.hero31 [data-act^="load:"]').tap()
        expect(reopened.locator('.bar15')).to_have_text(name, use_inner_text=True, timeout=90000)
        print('Hervat na afsluiten', name.replace('\n',' · '))


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('save', type=Path)
    opt = args.parse_args()
    print('ZIP', sha256(ZIP.read_bytes()).hexdigest())
    with TemporaryDirectory() as root, sync_playwright() as pw:
        installed(pw, Path(root), opt.save)
