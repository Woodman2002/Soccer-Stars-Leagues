"""H-022. Volledige keten van een 2.42AE-export naar een offline geïnstalleerde 3.0."""
from argparse import ArgumentParser
from hashlib import sha256
from os import environ
from pathlib import Path
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,click
from historie49 import open_file
from browser import ZIP,DIST

AE='e653bd94fbc897fd7470ec72a15bf99ad95e792a'
CLUBS=('c233','c235','c234')

def source(folder,archive,old):
    site=folder/'dist'/'site'
    with ZipFile(archive) as z:
        for key in ('world/game-worker.js','ui/game.js'):
            z.extract(key,site)
    if old:
        (folder/'src').mkdir()
        (folder/'src/bundles.json').write_bytes(check_output(['git','show',AE+':src/bundles.json']))
    return {**environ,'SSL_SITE':str(site.resolve())}

def check(browser,folder,archive):
    old=folder/'2.42AE.zip'
    old.write_bytes(check_output(['git','show',AE+':Soccer-Stars-Leagues-2.42-Pages.zip']))
    assert sha256(old.read_bytes()).hexdigest()=='d5f2082905c33ccf249326dd4e197727fff1ffe8ce60e7c914a823c4890830cc'
    ae=source(folder/'oud',old,True)
    new=source(folder/'nieuw',archive,False)
    cmd=['node','tests/doorstartAE49.mjs']
    raw,previous,stored=[folder/name for name in ('begin.gz','export.gz','opnieuw.gz')]
    run([*cmd,'maken',raw],check=True,env=ae)
    with install(browser,old,touch=True) as page:
        page.set_default_timeout(120000)
        open_file(page,raw)
        a=export(page,previous)
    run([*cmd,'AE',previous],check=True,env=ae)
    with install(browser,archive,touch=True) as page:
        page.set_default_timeout(120000)
        open_file(page,previous)
        b=export(page,folder/'eerste.gz')
        assert a['history']==b['history'] and a['estates22']==b['estates22']
        assert len(a['teams'])==len(b['teams'])==272
        for k in CLUBS:
            x,y=a['teams'][k],b['teams'][k]
            assert x['licence']['action']=='bankrupt' and y['licence']['action']=='ok'
            assert b['history'][0]['clubs'][k]['licence']['action']=='bankrupt'
            assert y['licence']['bankruptcies']==1 and not y['licence']['ban']
            assert x['cash']==x['debt20']==5 and len(x['roster'])==7
            assert {**x,'licence':y['licence']}==y
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(page.locator('.bar15')).to_be_visible(timeout=90000)
        assert export(page,stored)==b
        click(page,'nextday')
        c=export(page,folder/'morgen.gz')
        assert (c['year'],c['day'])==(2,1) and c['estates22']==a['estates22']
        for k in CLUBS:
            t=c['teams'][k]
            assert t['licence']['action']=='ok' and t['debt20']==5
            assert t['flows']['licence9']==-2
            assert {p['id'] for p in b['teams'][k]['roster']}<={p['id'] for p in t['roster']}
            print(t['name'],'dag 1',len(t['roster']),'spelers, kas',round(t['cash']*1000),flush=True)
    run([*cmd,'nieuw',stored],check=True,env=new)
    print('H-022 · oude uitspraak, actieve status, twee exports, verder spelen en contracten geslaagd.')

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
        try:check(browser,Path(folder),parser.parse_args().archive)
        finally:browser.close()
