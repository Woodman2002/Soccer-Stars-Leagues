"""Offline import from 2.34 with both department choices, navigation and reload."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,seed_next_draw,DIST,ZIP

def check(p):
    assert p.evaluate("""() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll('.staff37,.support35,.support35 button,#sheet[open]')].every(e=>
          e.scrollWidth<=e.clientWidth+1)""")

def run(browser,previous,folder):
    backup=folder/'first.json.gz'
    with install(browser,previous) as p:
        expect(p.locator('.bottomnote')).to_contain_text('2.34')
        click(p,'setup:career')
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').click()
        p.locator('#sheet [data-act^="pickdivision:"]').first.click()
        click(p,'pickteam:c0')
        seed_next_draw(p,23518)
        click(p,'newcareer')
        click(p,'ct34:sign:c0')
        for _ in range(3):
            click(p,'nextday')
        a=export(p,backup)
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(10000)
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(backup)
        p.locator('.hero31 [data-act^="load:"]').click()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        b=export(p,folder/'second.gz')
        # On load, existing relationship logic can initialise rel21 for new arrivals.
        for key,t in a['teams'].items():
            for old,new in zip(t['roster'],b['teams'][key]['roster'],strict=True):
                if 'rel21' not in old and 'rel21' in new:
                    assert new['rel21']['club']==key
                    new={k:v for k,v in new.items() if k!='rel21'}
                assert old==new,(key,old['id'])
            for field in ('cash','intake14','facilities','academy'):
                assert b['teams'][key].get(field)==t.get(field),(key,field)
        p.set_viewport_size(dict(width=320,height=568))
        click(p,'tab:Menu')
        click(p,'go15:Bestuur:')
        click(p,'go15:Bestuur:Accommodatie')
        check(p)
        p.locator('[data-act="support35:medical"]').tap()
        for width,height in [(412,915),(568,320),(320,568)]:
            p.set_viewport_size(dict(width=width,height=height))
            check(p)
        p.screenshot(path=DIST/'medical35.png')
        print(p.locator('#sheet').inner_text())
        p.locator('[data-act="choose35:medical:1"]').tap()
        expect(p.locator('.unit37.medical .staff37')).to_contain_text('Intensief')
        click(p,'tab:Menu')
        click(p,'go15:Selectie:')
        click(p,'go15:Selectie:Fitheid')
        expect(p.locator('.support35:visible')).to_contain_text('Intensief')
        check(p)
        click(p,'tab:Menu')
        click(p,'go15:Scout:')
        click(p,'go15:Scout:Jeugd')
        check(p)
        p.locator('[data-act="support35:academy"]').tap()
        check(p)
        p.locator('[data-act="choose35:academy:-1"]').tap()
        expect(p.locator('.support35:visible')).to_contain_text('Basis')
        p.screenshot(path=DIST/'academy35.png')
        click(p,'tab:Overzicht')
        c=export(p,folder/'third.gz')
        t=c['teams']['c0']
        for field, mode in [('medical', 1), ('academy', -1)]:
            assert t['support35'][field] == dict(mode=mode, previous=0, year=b['year'], day=b['day'])
        for field in ('cash','roster','intake14'):
            assert t[field]==b['teams']['c0'][field]
        click(p,'tab:Menu')
        click(p,'go15:Geld:')
        budget=p.get_by_role('button',name='Resterende begroting',exact=True)
        budget.tap()
        expect(budget).to_have_attribute('aria-pressed','true')
        costs=p.get_by_role('region',name='Resterende begroting',exact=True).locator('.plan14 p')
        expect(costs).to_be_visible()
        expect(costs).to_contain_text('voor de medische staf')
        expect(costs).to_contain_text('voor de jeugdopleiding inclusief begeleiding')
        check(p)
        click(p,'tab:Overzicht')
        click(p,'nextday')
        p.locator('header.mast [data-act=home]').click()
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').click()
        d=export(p,folder/'last.gz')
        assert d['day']>b['day']
        assert d['teams']['c0']['support35']==t['support35']
        print('OK',t['support35'])

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('previous',type=Path)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            run(browser,parser.parse_args().previous,Path(temp))
        finally:
            browser.close()
