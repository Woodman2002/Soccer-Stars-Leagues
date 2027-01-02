"""Controleer gefilterd loon en werkelijke beleidsbedragen vanuit een oude carrière."""
from json import loads
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_owner import fixture,staff
from facilities import DIST,ZIP,tap,export,install
from mobile import expect_fit


def verify(browser):
    with TemporaryDirectory(dir=DIST) as temp,install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(90000)
        page.emulate_media(reduced_motion='reduce')
        page.set_viewport_size(dict(width=320,height=660))
        root=Path(temp)
        backup=fixture(ZIP,root)
        before=loads(backup.read_text())['w']
        with page.expect_file_chooser() as picker:
            tap(page,'import')
        picker.value.set_files(backup)
        page.locator('.hero31 [data-act^="load:"]').tap()
        staff(page)
        controls=page.locator('.cmSearch22 summary')
        controls.tap()
        page.select_option('#cm_state','contract')
        page.fill('#cm_name','Thijs de Haan')
        page.fill('#cm_pay','1')
        tap(page,'coach22:filter')
        expect(page.locator('.cmGrid22')).to_contain_text('Geen kandidaten')
        controls.tap()
        page.fill('#cm_pay','')
        tap(page,'coach22:filter')
        target=page.locator('.cmGrid22 article')
        expect(target).to_have_count(1)
        euro=int(''.join(c for c in target.locator('.cmFacts22 span').first.inner_text() if c.isdigit()))
        assert euro>=1000
        for limit,n in [(euro-1,0),(euro,1)]:
            controls.tap()
            page.fill('#cm_pay',str(limit))
            tap(page,'coach22:filter')
            expect(target).to_have_count(n)
        tap(page,'go15:Eigendom:Beleid')
        transfer=page.locator('#ownTransfer21')
        payroll=page.locator('#ownPay21')
        expect(page.locator('#app')).not_to_contain_text('× € 1.000')
        for field,bad in [(transfer,''),(transfer,'2000001'),(payroll,'-1000')]:
            transfer.fill('2000000')
            payroll.fill('7150000')
            field.fill(bad)
            tap(page,'own21:policy')
            expect(field).to_be_focused()
            expect(field).to_have_value(bad)
        payroll.fill('7150000')
        transfer.fill('0')
        tap(page,'own21:policy')
        expect(page.locator('.ownNote21')).to_contain_text('Kaders vastgelegd')
        expect(transfer).to_have_value('0')
        transfer.fill('2000000')
        payroll.focus()
        expect(transfer.locator('..').locator('span')).to_contain_text('2.000.000')
        tap(page,'own21:policy')
        expect(transfer).to_have_value('2000000')
        expect(payroll).to_have_value('7150000')
        assert not expect_fit(page,'Beleid eigenaar')['clipped']
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        after=export(page,root/'kaders.ssl',download_timeout=90000)
        team=after['teams']['c0']
        assert team['policy21']['transfer']==2000 and team['policy21']['cap']==7150
        assert team['cash']==before['teams']['c0']['cash']
        assert after['private21']['cash']==before['private21']['cash']
        assert before['day']==after['day'] and before['club']==after['club']=='c23'
        print('Jaarloon',euro,'Kaders',team['policy21']['transfer'],team['policy21']['cap'])


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:verify(browser)
        finally:browser.close()
