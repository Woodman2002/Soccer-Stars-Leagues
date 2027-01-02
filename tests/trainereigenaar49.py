"""Onderteken een vroege trainersverlenging als eigenaar naast een andere baan."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from json import loads
from playwright.sync_api import sync_playwright,expect
from coach_owner import fixture,staff
from facilities import DIST,ZIP,tap,export,install
from mobile import expect_fit


def verify(browser):
    with TemporaryDirectory(dir=DIST) as temp,install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(60000)
        page.emulate_media(reduced_motion='reduce')
        page.on('dialog',lambda a:a.accept())
        backup=fixture(ZIP,Path(temp),expires=False)
        old=loads(backup.read_text())['w']
        club=old['teams']['c0']
        with page.expect_file_chooser() as picker:
            tap(page,'import')
        picker.value.set_files(backup)
        page.locator('.hero31 [data-act^="load:"]').tap()
        staff(page)
        extend=page.locator('summary').filter(has_text='Contract verlengen')
        extend.tap()
        view=page.locator('#coachOffer49')
        expect(view).to_contain_text('Verlenging voor Joey Vos')
        salary=page.locator('#ownSalary21')
        expect(salary).to_have_value('321000')
        salary.fill('514000')
        duration=page.locator('#ownDuration21')
        assert duration.locator('option').all_text_contents()==['1 seizoen erbij','2 seizoenen erbij']
        duration.select_option('1')
        expect(view).to_contain_text('Vanaf seizoen 2 t/m 3')
        expect(view).to_contain_text('1.028.000')
        duration.select_option('2')
        expect(view).to_contain_text('Vanaf seizoen 2 t/m 4')
        expect(view).to_contain_text('Nu t/m 24 dec 2027')
        expect(view).to_contain_text('24 dec 2029')
        expect(view).to_contain_text('1.542.000')
        expect(view).to_contain_text('Geen tekengeld.')
        expect(view).to_contain_text('129.000')
        print(view.inner_text(),flush=True)
        for width,height in [(320,568),(844,390),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            assert not expect_fit(page,'Nieuw contract bij PSV')['clipped']
        tap(page,'own21:extend')
        expect(page.locator('.ownNote21')).to_contain_text('Verlengd tot en met seizoen 4')
        expect(extend).to_have_count(0)
        page.locator('summary',has_text='Profiel en contract').first.tap()
        expect(page.locator('#app')).to_contain_text('Vanaf seizoen 2')
        expect(page.locator('#app')).to_contain_text('129.000')
        tap(page,'tab:Overzicht')
        after=export(page,Path(temp)/'nieuw.ssl',download_timeout=90000)
        assert old['club']==after['club']=='c23'
        assert old['private21']['cash']==after['private21']['cash']
        psv=after['teams']['c0']
        assert club['cash']==psv['cash']
        assert psv['boss20']['id']==club['boss20']['id']
        job=psv['boss20']['deal21']
        assert job['pay']==321 and job['until']==4
        assert job['renew22']==dict(start=2,years=3,pay=514)
        print('PSV',after['club'],job['pay'],job['renew22'])


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            verify(browser)
        finally:
            browser.close()
