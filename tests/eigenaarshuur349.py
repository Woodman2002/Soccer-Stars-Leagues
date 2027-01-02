"""Vertraagde opslag bij huur voor Magdeburg vanuit een trainerscarrière bij PSV."""
from hashlib import sha256
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
import coach_upgrade
from owner_office import fixtures,import_fixture
from coach_upgrade import ZIP,install,export
from facilities import tap
from bedieningsproef347 import move
from eigenaarsbod348 import submit

def check(p,folder,width):
    p.emulate_media(reduced_motion='reduce')
    p.on('dialog',lambda d:d.accept())
    import_fixture(p,folder,'office',width)
    move(p,'go15:Eigendom:Spelers')
    p.set_default_timeout(30000)
    expect(p.locator('.bar15')).to_contain_text('Magdeburg')
    expect(p.locator('.bar15')).to_contain_text('6 jul · 09:00')
    tap(p,'desk22:filter:loan')
    options=p.locator('[data-act^="desk22:open:"]:visible')
    actions=options.evaluate_all('els=>els.map(el=>el.dataset.act)')
    print(width, 'huurkeuzes',len(actions))
    for which_action in actions:
        tap(p,which_action)
        button=p.locator('#sheet [data-act^="desk22:loan:"]')
        if button.count() and button.is_enabled():
            break
        tap(p,'close')
    else:
        raise AssertionError('Geen uitvoerbaar huurbod')
    team,pid=which_action.split(':')[2].split(',')
    w0=json.loads((folder/'office.json').read_text())['w']
    pl=next(x for x in w0['teams'][team]['roster'] if x['id']==pid)
    print(width,team,pid,pl['name'],button.get_attribute('data-act'))
    submit(p,button,'7 jul · 09:00')
    w=export(p,folder/'huur.json.gz',download_timeout=60000)
    assert w['club']=='c0' and w['owner21']['active']=='c95'
    teams=[k for k,t in w['teams'].items() if any(x['id']==pid for x in t['roster'])]
    print('Selectie(s) na offline hervatten',teams)
    assert teams==['c95']
    loan=next(x['loan'] for x in w['teams']['c95']['roster'] if x['id']==pid)
    assert loan['owner']==team
    print('Huurcontract bevestigd',loan['owner'],loan['fee'],loan['share'])

if __name__=='__main__':
    digest=sha256(ZIP.read_bytes()).hexdigest()
    print('ZIP',digest)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        folder=Path(tmp)
        coach_upgrade.DIST=folder
        fixtures(ZIP,folder)
        for width in (320,390):
            with install(browser,ZIP,touch=True) as page:
                check(page,folder,width)
        browser.close()
    print('OK')
