"""S-034. Dezelfde huur op de tab Waarde bij de twee contractpartijen."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout
from voorstel import role


def prepare(archive,folder):
    with ZipFile(archive) as source:
        for path in ('world/game-worker.js','ui/game.js'):
            source.extract(path,folder)
    run(['node','--test','tests/huur44.test.mjs'],check=True,
        env={**environ,'SSL_SITE':str(folder),'SSL_HUUR44':str(folder/'huur')})


def test(browser,archive,folder):
    prepare(archive,folder)
    for side in [1,2]:
        source=json.loads((folder/f'huur{side}.json').read_text())
        data=source['w']
        owner=data['teams']['c0']
        borrower=data['teams']['c1']
        player=next(p for p in borrower['roster'] if p.get('loan',{}).get('owner')=='c0')
        assert player['week17']==100
        player['loan']['share']=.75
        backup=folder/f'gedeeld{side}.json'
        backup.write_text(json.dumps(source))
        with install(browser,archive,touch=True) as page:
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.emulate_media(reduced_motion='reduce')
            load(page,backup,(owner if side==1 else borrower)['name'])
            role(page,'Selectie','Waarde')
            if side==1:
                page.locator('.sqExpand summary').filter(has_text='Verhuurd').tap()
                item=page.locator(f'[data-act="loanProgress12:{player["id"]}"]')
            else:
                item=page.locator('.sqCard').filter(has_text=player['name'])
                expect(item).to_contain_text('Gehuurd van '+owner['name'])
            expect(item).to_contain_text('werkgever '+owner['name']+' € 25.000')
            expect(item).to_contain_text('huurclub '+borrower['name']+' € 75.000 (75%)')
            print(side,item.inner_text(),flush=True)
            layout(page,None,'huurverdeling-'+str(side),'.loanPay')
            assert not errors,errors


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--zip',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:test(browser,opt.zip,Path(temp))
        finally:browser.close()
