"""Een uitnodiging van AZ in de agenda en op de laatste reactiedag van PSV."""
import gzip
from os import environ
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import export
from facilities import load, tap
from huurvoorstel49 import application


def verify(page, folder):
    # Dezelfde uitnodiging als in clubpartners49, nu op de laatste dag.
    # Geen brief injecteren. De actie moet ook uit de afspraak zelf komen.
    path = Path(__file__).with_name('beginstanden') / '23901.json.gz'
    data = json.loads(gzip.decompress(path.read_bytes()))
    w = data['w']
    assert w['club'] == 'c0' and w['teams']['c3']['name'] == 'AZ'
    w['day'] = w['prepared'] = 7
    key = 'c0/c3'
    invite = {'from': 'c3', 'year': 1, 'day': 0, 'expires': 7, 'user': False}
    w['partners49'] = {'pairs': {key: {'invite': invite}}}
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_viewport_size(dict(width=360, height=700))
    page.emulate_media(reduced_motion='reduce')
    load(page, dict(name='uitnodiging.json', mimeType='application/json',
                    buffer=json.dumps(data).encode()))
    badge = page.locator('.bar15')
    expect(badge).to_contain_text('12 jul')
    tap(page, 'tab:Kalender')
    tap(page, 'agenda:actions')
    entry = page.locator('.entry28').filter(has_text='Samenwerking met AZ')
    expect(entry).to_have_count(1)
    route = '[data-act="clubpair49:c3"]'
    card = page.locator('#sheet[open] .pairCard49')
    if folder_out:=environ.get('SSL_BEELDEN'):
        expect(page.locator('#toast')).to_be_hidden(timeout=12000)
        entry.evaluate("e=>e.scrollIntoView({block:'nearest',behavior:'instant'})")
        page.screenshot(path=str(Path(folder_out)/'partnerTermijn.png'))
    entry.locator(route).tap()
    expect(card).to_contain_text('Voorstel ontvangen')
    expect(card).to_contain_text('PSV en AZ')
    tap(page, 'close')
    tap(page, 'tab:Overzicht')
    tap(page, 'nextday')
    dialog = page.locator('#sheet[open]')
    expect(dialog.locator('[data-act="expire21:nextday"]')).to_be_visible()
    link = dialog.locator(route)
    expect(link).to_contain_text('Samenwerking bekijken')
    if folder_out:
        link.scroll_into_view_if_needed()
        page.screenshot(path=str(Path(folder_out)/'partnerVandaag.png'))
    link.tap()
    expect(card).to_contain_text('PSV en AZ')
    expect(card).to_contain_text('Voorstel ontvangen')
    expect(badge).to_contain_text('12 jul')
    tap(page, 'pairact49:c3:decline')
    tap(page, 'pairact49:c3:decline')
    expect(card).to_contain_text('Geen samenwerking')
    expect(card.locator('[data-act^="pairact49:"]')).to_have_count(0)
    tap(page, 'close')
    tap(page, 'tab:Kalender')
    tap(page, 'agenda:actions')
    expect(page.locator('.schedule28')).to_be_visible()
    expect(entry).to_have_count(0)
    expect(page.locator('.entry28 ' + route)).to_have_count(0)
    tap(page, 'tab:Overzicht')
    saved = export(page, folder / 'antwoord.gz')
    assert saved['day'] == 7
    assert set(saved['partners49']['pairs'][key]) == {'closed'}
    assert not errors, errors
    print('PSV en AZ · agenda, laatste reactiedag, afwijzing en opgeslagen antwoord gecontroleerd')


if __name__ == '__main__':
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as page:
                verify(page, Path(folder))
        finally:
            browser.close()
