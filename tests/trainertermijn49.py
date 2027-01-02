"""Onderhandel vanuit een eigen trainerscontract en herlees de echte export."""
from math import ceil
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from sys import argv
from playwright.sync_api import sync_playwright,expect
from facilities import install,tap,DIST,ZIP,export


def trial(page,save,directory):
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(60000)
    page.emulate_media(reduced_motion='reduce')
    page.on('dialog',lambda a:a.accept())
    with page.expect_file_chooser() as picker:
        tap(page,'import')
    picker.value.set_files(save)
    tap(page,page.locator('.hero31 [data-act^="load:"]').first.get_attribute('data-act'))
    expect(page.locator('.bar15')).to_contain_text('PSV',timeout=90000)
    tap(page,'tab:Menu')
    tap(page,'go15:Trainer:')
    tap(page,'go15:Trainer:Contract')
    tap(page,'ct34:invite:c0')
    tap(page,'ct34:bargain:c0')
    tap(page,'ct34:edit:c0')
    sheet=page.locator('#sheet')
    period=sheet.locator('#ct-years')
    sign=sheet.locator('#ct-sign')
    dates=sheet.locator('#coachDates49')
    assert period.locator('option').all_text_contents()==[
        'Zelfde einddatum','1 seizoen erbij','2 seizoenen erbij']
    expect(period).to_have_value('3')
    expect(sign).to_be_disabled()
    expect(sign).to_have_value('0')
    expect(dates).to_contain_text('Zonder extra seizoen is er geen tekengeld.')
    period.select_option('4')
    expect(sign).to_be_enabled()
    sign.fill('8000')
    expect(dates).to_contain_text('2030')
    period.select_option('3')
    expect(sign).to_be_disabled()
    expect(sign).to_have_value('0')
    period.select_option('5')
    expect(sign).to_be_enabled()
    expect(sign).to_have_value('8000')
    expect(dates).to_contain_text('2029')
    expect(dates).to_contain_text('2031')
    expect(dates).to_contain_text('2027')
    expect(dates).to_contain_text('Tekengeld eenmalig bij aanvang.')
    salary=sheet.locator('#ct-pay')
    salary.fill(str(1000*ceil(.78*int(salary.input_value())/1000)))
    print(dates.inner_text(),flush=True)
    for width,height in [(320,568),(844,390),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        overflow=page.locator('html,#sheet,.coachDraft,.hcFields21,#coachDates49').evaluate_all(
            'els=>els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.scrollWidth,e.clientWidth])')
        assert not overflow,overflow
    tap(page,'ct34:propose:c0')
    expect(sheet).to_contain_text('2 seizoenen erbij')
    expect(sheet).to_contain_text('2031')
    tap(page,'ct34:accept:c0')
    tap(page,'ct34:sign:c0')
    expect(sheet).to_be_hidden()
    tap(page,'tab:Menu')
    tap(page,'go15:Trainer:')
    tap(page,'go15:Trainer:Contract')
    expect(page.locator('[data-act="ct34:invite:c0"]')).to_have_count(0)
    tap(page,'tab:Overzicht')
    saved=export(page,directory/'na.json.gz',download_timeout=90000)
    assert saved['club']=='c0' and saved['year']==1
    coach=saved['private21']
    assert coach['contract']['until']==4
    following=coach['next']
    assert following['until']==6 and following['start']==2 and following['sign']==8
    assert [r[:4] for r in coach['entries'] if r[2]=='Tekengeld']==[[1,0,'Tekengeld',7]]
    print('PSV',saved['day'],following['pay'],following['sign'],following['until'])


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        if argv[1:]:
            save=Path(argv[1]).resolve()
        else:
            save=Path(temp)/'eigen.ssl'
            run(['node','tools/traineraanbod49.mjs',str(save)],check=True)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,ZIP,touch=True) as page:
            trial(page,save,Path(temp))
        browser.close()
