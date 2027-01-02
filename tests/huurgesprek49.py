"""Voortijdig beëindigen met een open koopoptie en een zojuist gedane toezegging."""
import json
from os import environ
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
from shutil import which
from playwright.sync_api import sync_playwright,expect
from owner_office import import_fixture,fits
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap

def trial(page,folder,w,injured):
    player,club=w['news'][0]['loan27'][:2]
    suffix=':'+player+':'+club
    borrower=w['teams'][club]
    p=next(x for x in borrower['roster'] if x['id']==player)
    contract=p['loan']
    owner=w['teams'][contract['owner']]
    # A controlled variation of the same low-minutes alert. The financial
    # option and right to return are the only new contract terms.
    contract.update(option=500,paused17={**p['mood17'],'club':owner['id']})
    contract['pact27']['rights']=2
    if injured:p['injuredUntil']=w['day']+8
    (folder/'besluit.json').write_text(json.dumps({'format':'ssl-backup-1','w':w}))
    import_fixture(page,folder,'besluit',320 if injured else 390)
    page.set_default_timeout(45000)
    tap(page,'go15:Inbox:')
    tap(page,'letter:0')
    tap(page,'contract27'+suffix)
    sheet=page.locator('#sheet')
    expect(sheet).to_contain_text('Koopoptie')
    expect(sheet).to_contain_text('500.000')
    promise=sheet.locator('[data-act="commit27'+suffix+'"]')
    expect(promise).to_have_text('Zeg vanaf nu 90% speeltijd toe')
    tap(page,'commit27'+suffix)
    expect(sheet).to_contain_text('Extra toezegging')
    expect(sheet).to_contain_text('Vanaf nu zeggen wij 90% van zijn beschikbare minuten toe.')
    expect(promise).to_have_count(0)
    tap(page,'end27'+suffix)
    expect(sheet).to_contain_text('De koopoptie vervalt')
    expect(sheet).to_contain_text(('Voorlopig niet inzetbaar bij ' if injured else 'Speelgerechtigd bij ')+owner['name'])
    expect(sheet).to_contain_text(owner['name']+' betaalt aan '+borrower['name'])
    expect(sheet).not_to_contain_text('Kas '+owner['name']+' na beëindiging')
    fits(page,'terugsturen')
    tap(page,'contract27'+suffix)
    expect(sheet).to_contain_text('Koopoptie')
    tap(page,'end27'+suffix)
    tap(page,'finish27'+suffix)
    expect(sheet).not_to_be_visible()
    tap(page,'tab:Overzicht')
    def check(after):
        former=after['teams'][club]
        new=after['teams'][owner['id']]
        assert abs(former['cash']-borrower['cash']-2)<1e-6
        assert abs(new['cash']-owner['cash']+2)<1e-6
        assert not any(x['id']==player for x in former['roster'])
        x,=[x for x in new['roster'] if x['id']==player]
        assert 'loan' not in x
        assert x.get('injuredUntil')==p.get('injuredUntil')
        event=x['life20']['events'][-1]
        assert event[2]=='Terug na huur' and event[6][4:]==['return',90,None,2,2]
    saved=export(page,folder/'terug.gz')
    check(saved)
    assert page.reload().from_service_worker
    tap(page,'load:'+saved['id'])
    check(export(page,folder/'hervat.gz'))
    print('Huur, koopoptie, gesprek, afbreken, terugkeer, € 2.000 netto en hervatting',injured,flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        src=folder/'huur.json'
        run(['node','--test','--test-name-pattern=verhuurder reageert','tests/redactie32.test.mjs'],
            env={**environ,'SSL_HUUR32':str(src)},check=True)
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for injured in [False,True]:
                with install(b,ZIP,touch=True) as page:
                    trial(page,folder,json.loads(src.read_text())['w'],injured)
        finally:b.close()
