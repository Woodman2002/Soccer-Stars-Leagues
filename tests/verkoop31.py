"""Verkoop van een opgerichte club met een echte koperskas en vijf spelers."""
from argparse import ArgumentParser
from pathlib import Path
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from facilities import tap,load
from aandelen29 import geometry

def fixture(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e","""
import {setup} from './tests/verkoop31.mjs';
import {writeFileSync} from 'node:fs';
const {w}=setup();
writeFileSync(process.argv[1]+'/voor.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)

def test(page,folder):
    page.set_viewport_size(dict(width=320,height=568))
    load(page,folder/'voor.json')
    page.set_default_timeout(30000)
    before=export(page,folder/'aanbod.gz')
    id=before['owner21']['active']
    assert len(before['teams'][id]['roster'])==5
    tap(page,'tab:Menu')
    tap(page,'go15:Eigendom:')
    if page.locator('[data-act="go15:Eigendom:Belangen"]:visible').count():
        tap(page,'go15:Eigendom:Belangen')
    tap(page,'go15:Eigendom:Aandelen')
    expect(page.locator('#ownClub21')).to_have_value(id)
    expect(page.locator('body')).to_contain_text('Overname van je volledige belang')
    tap(page,'own21:takeover')
    sheet=page.locator('#sheet')
    expect(sheet).to_contain_text('Olympia uit Leiden')
    expect(sheet).to_contain_text('Je verkoopt je volledige belang van 100%')
    expect(sheet).to_contain_text('Clubkas daarna')
    expect(sheet).to_contain_text('Naar privé')
    geometry(page)
    first=sheet.inner_text()
    tap(page,'close')
    tap(page,'own21:takeover')
    assert first==sheet.inner_text()
    print(first)
    tap(page,'own21:transferControl')
    expect(page.locator('body')).to_contain_text('Je hele belang is verkocht')
    expect(page.locator('[data-act="own21:takeover"]')).to_have_count(0)
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text('PSV')
    after=export(page,folder/'verkocht.gz')
    book=after['owner21']
    assert not book['active'] and id not in book['portfolio']
    assert len(book['acquisitions42'])==1
    sale=book['acquisitions42'][0]
    assert sale['id']==id and sale['pct']==100
    assert after['private21']['cash']==before['private21']['cash']+sale['sale']
    def buyer(record):
        return record['market42']+record.get('investors34',{}).get(id,0)
    assert buyer(book)==buyer(before['owner21'])-sale['sale']
    for k in ['name','cash','debt20','flows','roster','boss20','founded21','site37']:
        assert before['teams'][id].get(k)==after['teams'][id].get(k),k
    assert after['teams'][id]['owner20']=='Investeringsgroep'
    assert after['club']==before['club']=='c0'
    print('Offline hervat. Vijf spelers, terrein, identiteit en kas bewaard. Koopsom eenmaal betaald en ontvangen.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        folder=Path(temp)
        fixture(opt.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,opt.archive,touch=True) as page:
            test(page,folder)
        browser.close()
