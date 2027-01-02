"""Transferfilters en staframingen op een smal aanraakscherm."""
import gzip
import json
import re
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, ZIP
from facilities import load, tap


def example():
    data = Path(__file__).with_name('beginstanden') / '23901.json.gz'
    backup = json.loads(gzip.decompress(data.read_bytes()))
    club = backup['w']['teams']['c0']
    club['facilities']['scouting'] = 0
    club['site37']['scouting']['state'] = 84
    club['boss20']['craft32']['market'] = 58
    club['cash'] = -6.644
    return dict(name='voorbeeld.json', mimeType='application/json', buffer=json.dumps(backup).encode())


def widths(page, selector):
    for width, height in [(320, 568), (360, 780), (412, 915), (568, 320)]:
        page.set_viewport_size(dict(width=width, height=height))
        bad = page.locator('html,' + selector).evaluate_all(
            """nodes => nodes.filter(e => e.scrollWidth > e.clientWidth + 1)
            .map(e => [e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
        assert not bad, (width, bad[:4])
    page.set_viewport_size(dict(width=360, height=780))


def trial(p):
    load(p, example())
    tap(p, 'tab:Menu')
    tap(p, 'go15:Transfers:')
    expect(p.locator('.offer16').first).to_contain_text('Te weinig geld')
    tap(p, 'showfilters')
    p.locator('#marketcountry').select_option('Nederland')
    p.locator('#marketfee').fill('4000000')
    anchor = p.locator('[data-act="prioritise:anchor"]')
    anchor.tap()
    expect(anchor).to_have_attribute('aria-pressed', 'true')
    tap(p, 'prioritise:talent')
    expect(anchor).to_have_attribute('aria-pressed', 'false')
    anchor.tap()
    expect(p.locator('#marketfee')).to_have_value('4.000.000')
    expect(p.locator('#marketcountry')).to_have_value('Nederland')
    widths(p, '#more-filters,#marketneed button,#marketneed small,#marketneed,#more-filters label')
    tap(p, 'applyfilters')
    expect(p.locator('#applied8')).to_contain_text('Nederland · Anker eerst')
    p.locator('#sort31').select_option('mass')
    expect(p.locator('#applied8')).not_to_contain_text('Anker eerst')
    expect(p.locator('#applied8')).to_contain_text('Massa ↓')
    tap(p, 'marketStats')
    p.locator('.peakNote summary').tap()
    expect(p.locator('.peakNote')).to_contain_text('40% basiskennis')
    expect(p.locator('.peakNote')).to_contain_text('33 punten uit het netwerk en 7 van de staf')
    expect(p.locator('.offer16').first).to_contain_text('40% informatie')
    widths(p, '.peakNote,.market-summary,.tags16,.marketList .offer16,.abilities16')
    tap(p, 'tab:Menu')
    tap(p, 'go15:Bestuur:')
    tap(p, 'go15:Bestuur:Accommodatie')
    tap(p, 'site37:view:scouting')
    expect(p.locator('#sheet .wear37')).to_contain_text('84%')
    expect(p.locator('.siteLine').filter(has_text='Basiskennis per speler')).to_contain_text('40%')
    widths(p, '#sheet,.project37,.project37 .siteLine')
    tap(p, 'close')
    tap(p, 'tab:Menu')
    tap(p, 'go15:Selectie:')
    tap(p, 'go15:Selectie:Groei')
    tap(p, 'player:3:Groei')
    projection = p.locator('#sheet .proj12')
    expect(projection.locator('.line12').first.locator('b')).to_have_text(re.compile(r'^\d+$'))
    projection.locator('summary').filter(has_text='Hoe zeker').tap()
    expect(projection.locator('.fold12[open] .line12 b')).to_have_text(re.compile(r'^\d+–\d+$'))
    widths(p, '#sheet,.proj12,.proj12 .line12')
    print('OK · profiel, budget, sortering, 40% kennis, 84% gebouwstaat en staframing')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            with install(browser, ZIP, touch=True) as page:
                trial(page)
        finally:
            browser.close()
