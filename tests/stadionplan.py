"""Controleer de zes voorzieningen en de raming vanuit de echte offline release."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,click,export,install,load,menu,tap
from stadium_limit import fixture
from beslisagenda import layout


def run(browser,folder):
    for owner in (True,False):
        path=folder/'bouw.json'
        fixture(path,35000,owner)
        data=json.loads(path.read_text())
        team=data['w']['teams']['c0']
        for k in ('stand','training','academy','scouting','commerce','medical'):
            team['site37'][k]['state']=81.999
        team['debt20']=1500
        for i,player in enumerate(team['roster']):
            player['injuredUntil']=data['w']['day']+int(i==0)
        path.write_text(json.dumps(data))
        with install(browser,ZIP,touch=True) as page:
            load(page,path)
            if owner:team=export(page,folder/'begin.gz')['teams']['c0']
            menu(page)
            sheet=page.locator('#sheet')
            expect(page.locator('.unit37')).to_have_count(6)
            layout(page,None,'voorzieningen','.sites37')
            for k,term in [('training','Spelers in de selectie'),('medical','Geblesseerde spelers'),
                           ('academy','Spelers in de opleiding'),('scouting','Gelijktijdige opdrachten'),
                           ('commerce','Winkelmarge'),('stand','Gemiddeld bezoek')]:
                tap(page,'site37:view:'+k)
                expect(sheet).to_contain_text('Werking verminderd')
                expect(sheet).to_contain_text('<82%')
                expect(sheet).to_contain_text(term)
                if k=='medical':
                    expect(sheet.locator('.siteLine').filter(has_text=term).locator('b')).to_have_text('1')
                expect(sheet).to_contain_text('Jaarlast en onderhoud')
                if owner or k=='stand':
                    layout(page,None,k,'#sheet .project37')
                if k!='stand':tap(page,'close')
            sheet.locator('summary').filter(has_text='Kaarten en publiek').tap()
            expect(sheet).to_contain_text('Toen beschikbaar')
            tap(page,'site37:quote:stand:section')
            for summary in ('berekend','Bouwdepot'):
                sheet.locator('summary').filter(has_text=summary).tap()
            for item in ('Tijdens de bouw','Winkelmarge','Horeca en hospitality','Vaste lasten','15% minder vraag',
                         'Bezoek zonder project','Rente, slijtage','extra onzeker','Bij aanvang betaald','Eindsaldo bij uitstel'):
                expect(sheet).to_contain_text(item)
            layout(page,None,'stadionplan','#sheet .project37')
            start=sheet.locator('[data-act="site37:build:stand:section"]')
            expect(start).to_have_count(int(owner))
            if owner:
                expect(sheet).to_contain_text('Rente bespaard')
                # A detached confirmation is no longer the approved quote.
                start.evaluate('button=>button.replaceWith(button.cloneNode(true))')
                start.tap()
                expect(sheet).to_contain_text('De offerte is gewijzigd')
                start.tap()
                expect(page.locator('.unit37.stand')).to_contain_text('Gereed')
                click(page,'tab:Overzicht')
                bought=export(page,folder/'bouw.gz')['teams']['c0']
                assert bought['construction']['add']==3500
                assert bought['cash']==team['cash']-bought['construction']['cost']
                assert bought['debt20']==team['debt20']
            else:
                expect(sheet.locator('[data-act^="site37:ask:"]')).to_have_count(2)
            print('Alle voorzieningen en stadionplan gecontroleerd','eigenaar' if owner else 'trainer',flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:run(browser,Path(temp))
        finally:browser.close()
