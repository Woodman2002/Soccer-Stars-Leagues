"""Controleer het los te openen rapport, filters, lange clubnamen en zoom in Chromium."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect


def check(page,file,years,view=None):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.context.set_offline(True)
    page.set_content(file.read_text())
    for index in (0,1):
        dist=page.locator('#huur table').nth(index)
        expect(dist.locator('tbody tr')).to_have_count(years)
        assert dist.locator('thead th').all_text_contents()[1:6]==['Geen','Eén','Twee','Drie','Vier of meer']
        for values in dist.locator('tbody tr').evaluate_all('rows=>rows.map(r=>Array.from(r.cells,c=>c.textContent))'):
            assert sum(map(int,values[1:6]))==272
    page.locator('#clubkeus').select_option('c102')
    expect(page.locator('#clubnaam')).to_have_text('FC Barcelona')
    expect(page.locator('#loopbaan tbody tr:visible')).to_have_count(years)
    expect(page.locator('#loopbaan tbody tr:visible').first).to_contain_text('Spanje')
    field=page.locator('#zoek')
    field.fill('CluB BruGGE')
    expect(page.locator('#clubnaam')).to_contain_text('Club Brugge')
    field.fill('Álvarez')
    if 'Álvarez' in file.read_text():
        expect(page.locator('#casussen details[open]')).not_to_have_count(0)
    field.fill('onbekendecombinatie9999')
    expect(page.locator('section:visible')).to_have_count(0)
    page.locator('#wis').click()
    expect(page.locator('#reg333')).to_be_visible()
    page.locator('#reg333-club').fill('test zonder resultaat')
    expect(page.locator('#reg333-leeg')).to_be_visible()
    page.locator('#reg333-wis').click()
    page.locator('#clubkeus').select_option('c102')
    page.evaluate("document.querySelectorAll('details').forEach(e=>e.open=true)")
    for width,height,scale in [(1280,820,1),(360,780,1),(320,620,2)]:
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate("s=>document.documentElement.style.fontSize=100*s+'%'",scale)
        if view and scale==1:
            page.evaluate("scrollTo(0,0)")
            page.screenshot(path=view/f'rapport{width}.png')
        fail=page.evaluate("""()=>{
          const nodes=[document.documentElement,...document.querySelectorAll('section, main, nav, header, details, .shell, label, .search')];
          return nodes.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>[el.id||el.tagName,el.scrollWidth-el.clientWidth])
        }""")
        assert not fail,(width,fail[:6])
    assert not errors,errors
    print('OK',years,'seizoenen. Selectie en zoekfunctie, offline, 1280, 360 en 320 met dubbele tekst.')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            check(browser.new_page(),Path(sys.argv[1]),int(sys.argv[2]),Path(sys.argv[3]) if len(sys.argv)>3 else None)
        finally:
            browser.close()
