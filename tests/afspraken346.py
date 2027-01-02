"""Vergelijk de koopplicht met de kas, de afspraken en de overschrijvingen."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,export
from facilities import load,tap
from scoutkas49 import fixtures
from interface346 import euros

def overview(browser,folder,case):
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(30000)
        p.set_viewport_size(dict(width=384,height=832))
        load(p,folder/(case['type']+'.json.gz'))
        first=export(p,folder/'before.gz')
        club=first['teams'][first['club']]
        player=next(v for v in club['roster'] if v['id']==case['loan'])
        loan=player['loan']
        remaining=loan['option']-loan['purchase42']['deposit']-loan['purchase42'].get('advance',0)
        later=loan['purchase42']['later']
        assert remaining==case['held'] and later>0
        tap(p,'tab:Menu')
        tap(p,'go15:Geld:')
        main=p.locator('.pages15')
        expect(main.locator('.reserves49 b').first).to_have_text(euros(remaining))
        card=main.locator('.cashFacts49 [data-act="go15:Geld:Afspraken"]')
        expect(card).to_contain_text(euros(remaining))
        card.tap()
        expect(main.locator('.nums15').first).to_contain_text('Vast te betalen'+euros(remaining))
        expect(main).not_to_contain_text('Vorig boekjaar')
        expect(main).not_to_contain_text('Geen openstaande termijnen.')
        for name,value in [('Bij overname',remaining-later),('Latere termijn',later)]:
            row=main.locator('.payItem49').filter(has_text=name)
            expect(row).to_contain_text(player['name'])
            expect(row).to_contain_text(euros(-value))
        main.locator('.panel [data-act="go15:Geld:Transfers"]').last.tap()
        detail=main.locator('.budget-sheet').filter(has_text=player['name']).filter(has_text='Koopplicht')
        detail.locator('summary').first.tap()
        expect(detail).to_contain_text(euros(remaining-later))
        expect(detail).to_contain_text(euros(later))
        tap(p,'back15')
        expect(main).to_have_attribute('data-page','Afspraken')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'after.gz')
        team=after['teams'][first['club']]
        assert all(team.get(k)==club.get(k) for k in ['cash','flows','ledger','roster'])
        print(case['type'],player['name'],euros(remaining),euros(remaining-later),euros(later),'kas en overeenkomsten ongewijzigd',flush=True)

if __name__=='__main__':
    with TemporaryDirectory() as d,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in fixtures(ZIP,Path(d)):overview(browser,Path(d),case)
        finally:browser.close()
