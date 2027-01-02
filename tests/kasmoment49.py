"""Eerste minstand, toezicht, planning en dezelfde afspraak vanuit twee rollen."""
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,tap,install
from beslisagenda import layout,view

def navigate(p,key):
    tap(p,'tab:Menu')
    tap(p,'go15:'+key+':')

def check(browser,folder):
    with install(browser,ZIP,touch=True)as p:
        view(p,folder,'ruimte')
        navigate(p,'Geld')
        tap(p,'go15:Geld:Prognose')
        body=p.locator('body')
        expect(body).to_contain_text('€ 3.231.088')
        calendar=p.locator('summary').filter(has_text='Betaaldagen')
        expect(calendar).to_contain_text('Eerste minstand · 6 jul 2026 · −€ 1.500')
        calendar.tap()
        expect(body).to_contain_text('Weer op nul of hoger')
        expect(body).to_contain_text('€ 69.447')
        layout(p,None,'Betaaldagen','.budget-sheet')
        tap(p,'go15:Geld:Toezicht')
        expect(p.locator('.dossier11')).to_be_visible()
        print('PSV · dag 1 −€ 1.500, dag 3 € 69.447, jaar € 3.231.088',flush=True)
    with install(browser,ZIP,touch=True)as p:
        view(p,folder,'verbod')
        navigate(p,'Selectie')
        tap(p,'go15:Selectie:Planning')
        entry=p.locator('.entry43')
        entry.locator('summary').first.tap()
        expect(entry).to_contain_text('Transferverbod')
        expect(entry).to_contain_text('Eerste minstand')
        expect(entry).to_contain_text('5 jul 2026 · beginsaldo na de rekeningen van die dag · −€ 3.000')
        expect(entry.locator('.notice11')).to_contain_text('Nieuwe beoordeling · 26 jul · dag 21')
        expect(entry).to_contain_text('Op inschrijfdatum')
        layout(p,None,'Inschrijving met beperking','.entry43')
        entry.locator('.notice11').tap()
        expect(p.locator('.besluit46')).to_contain_text('Transferverbod')
        p.locator('.dossier11 [data-act="go15:Selectie:Contracten"]').tap()
        expect(p.locator('.sqRoom')).to_be_visible()
        print('PSV · planning, transferverbod, herbeoordeling, naar contracten',flush=True)
    records=[]
    for role in ['trainer','eigenaar']:
        with install(browser,ZIP,touch=True)as p:
            view(p,folder,role)
            q=json.loads((folder/(role+'-wage.json')).read_text())
            records.append(q)
            if role=='trainer':
                navigate(p,'Geld')
                p.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
            else:
                navigate(p,'Eigendom')
                tap(p,'office42:Geld:Overzicht:sponsors42')
            expect(p.locator('#planCash42')).to_be_visible()
            expect(p.locator('#sponsors42')).to_be_visible()
            p.locator('#loanEntry44 > summary').tap()
            p.locator('summary').filter(has_text='en sponsorcontract').tap()
            if role=='eigenaar':
                expect(p.locator('#biz9ticket')).to_be_visible()
            else:
                expect(p.locator('#biz9ticket')).to_have_count(0)
                expect(p.locator('body')).to_contain_text('Los / seizoen')
            tap(p,'go15:Geld:Contracten')
            card=p.locator('.sqCard').filter(has_text=q['name']) if role=='trainer' else p.locator('[data-act="player:0:Beheer"]')
            expect(card).to_contain_text(q['name'])
            expect(card).to_contain_text(q['weekly'])
            if role=='trainer':
                navigate(p,'Selectie')
                tap(p,'go15:Selectie:Contracten')
                expect(card).to_contain_text(q['weekly'])
            print(role,q,flush=True)
    assert records[0]==records[1]

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        run(['node','tests/kasmoment49.mjs',folder],check=True)
        check(browser,Path(folder))
        browser.close()
