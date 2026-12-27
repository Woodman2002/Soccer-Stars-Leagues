"""Test the deliverable offline, including navigation, filtering and the club register."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from shutil import which
import sys

file=Path(sys.argv[1] if len(sys.argv)>1 else '../Soccer-Stars-Leagues-2.43-Onderzoek.html').resolve()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    for width,height in [(320,568),(390,844),(1366,800)]:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,locale='nl-NL')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.context.set_offline(True)
        page.set_content(file.read_text())
        assert not errors,errors
        expect(page.locator('#teller')).to_have_text('123 van 123 stappen')
        for s,n in [('behoud',49),('controle',123),('gelijkheid',47)]:
            expect(page.locator('#'+s+' tbody tr')).to_have_count(n)
        assert page.locator('#club option').count()==272
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        assert not page.eval_on_selector_all('a[href^="#"]','list=>list.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)')
        if width==390: page.screenshot(path='dist/rapport-telefoon.png')
        page.locator('#status').select_option(label='open wegens ontbrekend bewijs')
        assert 0<page.locator('#controle tbody tr:visible').count()<123
        expect(page.locator('#behoud a[href^="#stap"]')).to_have_count(18)
        page.locator('#behoud a[href="#stap066"]').click()
        expect(page.locator('#stap066')).to_be_visible()
        expect(page.locator('#teller')).to_have_text('123 van 123 stappen')
        page.locator('#zoek').fill('Tubize')
        page.locator('#matches [data-club]').first.click()
        expect(page.locator('#detail h2')).to_have_text('Tubize')
        page.locator('#year').select_option('1')
        expect(page.locator('#detail tbody tr')).to_have_count(5)
        page.locator('#zoek').fill('066')
        page.locator('#matches a').filter(has_text='123 controlepunten').first.click()
        assert '123 van 123' in page.locator('#teller').inner_text()
        assert not errors,errors
        print(width,'stappen, rollen, selecties, grafiek en vindplaatsen in orde')
        page.close()
    browser.close()
