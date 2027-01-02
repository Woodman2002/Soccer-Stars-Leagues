"""Offline afschriften van twee afgesloten boekjaren en een lopend jaar."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,tap,install
from beslisagenda import layout,view
from coach_upgrade import export
from historie49 import open_file


def no_club(browser,folder):
    with install(browser,ZIP,touch=True) as p:
        open_file(p,folder/'einde.json.gz')
        expect(p.locator('.bar15')).to_contain_text('Zonder club')
        tap(p,'tab:Menu')
        expect(p.locator('[data-act^="go15:Geld:"]')).to_have_count(0)
        expect(p.locator('[data-act^="export16:"]')).to_have_count(0)
        print('Na contracteinde geen toegang tot het kasboek van PSV',flush=True)


def books(browser,folder):
    with install(browser,ZIP,touch=True) as p:
        w=view(p,folder,'clubboek')
        t=w['teams']['c0']
        assert not w.get('unemployed20') and t['boss20']['id']=='me'
        assert w['private21']['contract']['club']==t['id']==w['club']
        assert w['private21']['contract']['start']<=w['year']<=w['private21']['contract']['until']
        years={h['year']:h['finance'] for h in w['history'] if h['club']==t['id']}
        tap(p,'tab:Menu')
        tap(p,'go15:Geld:')
        tap(p,'go15:Geld:Verslagen')
        report=p.locator('.report16')
        for year in [1,2,0]:
            tap(p,f'year15:{year}')
            expect(report).to_contain_text('Horeca en hospitality')
            if year:
                expected='Afgesloten boekjaar · S'+str(year)
                expect(report).not_to_contain_text('Weekloon van de selectie')
            else:
                expected='Weekloon van de selectie'
            expect(report).to_contain_text(expected)
            copies=[]
            for _ in range(2):
                with p.expect_download() as job:
                    tap(p,f'export16:c0:{year}')
                assert job.value.suggested_filename==f'Financien-c0-S{year or w["year"]}.html'
                data=job.value.path().read_bytes()
                text=data.decode('utf-8')
                assert expected in text and 'ssl-backup' not in text
                assert ('Weekloon van de selectie' in text)==(year==0)
                # The current report also contains the last closed year.
                # Follow the single real match receipt in that ledger.
                ledger=years[year or w['year']-1]
                earned=round(ledger['catering37']*1000)
                assert earned>0
                amount=f'+€ {earned:,}'.replace(',','.')
                row=report.locator('tr').filter(has_text='Horeca en hospitality')
                expect(row.locator('td').last).to_have_text(amount)
                assert text.replace('\u00a0',' ').count(f'<td>Horeca en hospitality</td><td>{amount}</td>')==1
                copies.append(data)
            assert copies[0]==copies[1]
            layout(p,None,'Verslag '+str(year or w['year']),'.report16')
        expect(report).to_contain_text('Terugbetaling huur')
        tap(p,'go15:Geld:Transfers')
        expect(p.locator('body')).to_contain_text('Termijncorrecties')
        expect(p.locator('body')).to_contain_text('−€ 2.000')
        tap(p,'go15:Geld:Afspraken')
        body=p.locator('body')
        expect(body).to_contain_text('Vast te betalen€ 127.000')
        expect(body).to_contain_text('Vandaag opeisbaar€ 0')
        expect(body).to_contain_text('Mogelijk extra bij promotie')
        expect(body).to_contain_text('6 jul 2029 · Bij promotie')
        expect(body).to_contain_text('6 jul 2029 · Termijn')
        expect(body).not_to_contain_text('dag 1 · Bij promotie')
        expect(body).to_contain_text('−€ 11.000')
        tap(p,'go15:Geld:Clubs')
        tap(p,'part15:4')
        expect(body).to_contain_text('Openbaar licentieregister')
        p.locator('[data-act^="clubpage:"][data-act$=":money"]:visible').first.tap()
        sheet=p.locator('#sheet')
        expect(sheet).to_contain_text('Openbaar clubrapport')
        sheet.locator('[data-act^="toezicht11:club:"]').tap()
        expect(sheet).to_contain_text('Openbaar clubrapport')
        expect(sheet).not_to_contain_text('Bedragen en betaaldata')
        # Public supervision is a drill-down from the selected club.
        expect(sheet.locator('.return345')).to_be_visible()
        tap(p,'close')
        expect(sheet.locator('.finances345')).to_be_visible()
        tap(p,'close')
        expect(sheet).not_to_be_visible()
        tap(p,'tab:Menu')
        tap(p,'go15:Transfers:')
        tap(p,'go15:Transfers:Transacties')
        expect(body).to_contain_text('Terugbetaling huur')
        expect(body).to_contain_text('Vergoeding via termijncorrecties')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'na.json.gz')
        assert w['history']==after['history']
        assert t['cash']==after['teams']['c0']['cash']
        assert t['ledger']==after['teams']['c0']['ledger']
        assert w['private21']['contract']==after['private21']['contract']
        assert not any('report'in k.lower() for k in set(after)-set(w))
        print('Zes juiste downloads, geschiedenis, kas en jaarcijfers ongewijzigd',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        run(['node','tests/kasboek49.mjs',folder],check=True)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            books(browser,Path(folder))
            no_club(browser,Path(folder))
        finally:
            browser.close()
