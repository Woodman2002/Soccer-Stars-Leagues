"""Terug naar de gekozen competitiestatistieken en status van een oefenduel.

Nieuwe PSV- en MVV-carrières in de offline Pages-ZIP. Alleen de startseed staat vast.
Beide terugroutes draaien ook bij een inhoudelijke afwijking in de eerste.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright

from carriereduel350 import tap
from coach_upgrade import install, ZIP
from mobile import seed_next_draw
from terugroute49 import android, finish


def start(page, waiting=False):
    team = 'c32' if waiting else 'c0'
    sheet = page.locator('#sheet')
    tap(page, 'setup:career')
    sheet.locator('[data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    levels = sheet.locator('[data-act^="pickdivision:"]')
    (levels.filter(has_text='Wachtkamer') if waiting else levels.first).tap()
    tap(page, 'pickteam:' + team)
    seed_next_draw(page, 23901)
    tap(page, 'newcareer')
    tap(page, 'ct34:sign:' + team)
    expect(page.locator('.bar15')).to_contain_text('MVV Maastricht' if waiting else 'PSV', timeout=60000)
    if page.locator('[data-act=guideSkip]:visible').count():
        tap(page, 'guideSkip')


def league(page):
    panel = page.locator('.pages15 .contest346')
    country = panel.locator('[data-act^="country:"][aria-pressed=true]').get_attribute('aria-label')
    division = panel.locator('[data-act^="tier15:"][aria-pressed=true]').inner_text()
    title = panel.locator('h2').inner_text()
    assert country in title and division.replace('Div.', 'Divisie') in title, (title, country, division)
    return country, division


def routes(page, check):
    tap(page, 'tab:Menu')
    tap(page, 'go15:Statistieken:')
    tap(page, 'go15:Statistieken:Competitie')
    for search, country, division in [(False, 'Duitsland', 3), (True, 'Engeland', 4)]:
        tap(page, 'country:' + country)
        tap(page, 'tier15:' + str(division - 1))
        expected = country, f'Div. {division}'
        assert league(page) == expected
        tap(page, 'tab:Menu')
        if search:
            page.locator('#route49').fill('competities cijfers')
            tap(page, 'go15:Competities:Cijfers')
            tap(page, 'country:Spanje')
            tap(page, 'tier15:1')
            assert league(page) == ('Spanje', 'Div. 2')
            android(page)
            expect(page.locator('#route49')).to_have_value('competities cijfers')
            android(page)
        else:
            tap(page, 'go15:Competities:')
            assert league(page) == ('Nederland', 'Div. 1')
            tap(page, 'back15')
            expect(page.locator('#route49')).to_be_visible()
            tap(page, 'back15')
        expect(page.locator('.head15 h2')).to_have_text('Statistieken')
        expect(page.locator('.rail15 .on')).to_have_text('Competitie')
        check('Zoeken en browserterug' if search else 'Menutegel en Terug', league(page), expected)


def friendly(page, check):
    tap(page, 'tab:Menu')
    tap(page, 'go15:Tactiek:')
    tap(page, 'go15:Tactiek:Oefenduels')
    root = page.locator('.pages15')
    offer = root.locator('.sparOpen')
    cancel = root.locator('[data-act^="sparCancel:"]')
    expect(offer).to_contain_text('Gil Vicente')
    expect(offer).to_contain_text('Uitnodiging')
    expect(cancel).to_have_count(0)
    check('Uitnodiging zonder boeking', root.locator('p.muted').all_inner_texts(),
          ['Nog geen oefenduels bevestigd.'])
    offer.tap()
    tap(page, 'invite:yes')
    expect(offer).to_have_count(0)
    expect(cancel).to_have_count(1)
    expect(root).to_contain_text('Gil Vicente')
    expect(root).not_to_contain_text('Nog geen')
    tap(page, 'tab:Kalender')
    tap(page, 'go15:Kalender:Maand')
    tap(page, 'day:15')
    game = page.locator('#day28 .game28')
    expect(game).to_have_count(1)
    expect(game).to_contain_text('Gil Vicente')
    tap(page, 'back15')
    cancel.tap()
    tap(page, 'close')
    expect(cancel).to_have_count(1)
    cancel.tap()
    page.locator('#sheet [data-act^="sparConfirm:"]').tap()
    expect(cancel).to_have_count(0)
    expect(offer).to_have_count(0)
    check('Na afzeggen', root.locator('p.muted').all_inner_texts(),
          ['Nog geen oefenduels bevestigd.'])
    tap(page, 'tab:Kalender')
    tap(page, 'go15:Kalender:Maand')
    tap(page, 'day:15')
    expect(game).to_have_count(0)
    print('Gil Vicente bevestigd, 20 juli één duel, behouden, afgezegd en nul duels')
    finish(page)


def waiting_room(page, check):
    expect(page.locator('.bar15')).to_contain_text('Wachtkamer')
    tap(page, 'ownLeague346')
    heading = page.locator('.contest346 h2').first
    expect(heading).to_contain_text('Wachtkamer')
    tap(page, 'tab:Menu')
    tap(page, 'go15:Statistieken:')
    tap(page, 'go15:Statistieken:Competitie')
    expect(page.locator('[data-act^="tier15:"]')).to_have_count(4)
    expect(page.locator('[data-act^="country:"][aria-pressed=true]')).to_have_attribute('aria-label', 'Nederland')
    selection = page.locator('[data-act^="tier15:"][aria-pressed=true]').all_inner_texts()
    check('MVV naar reguliere competitie', (heading.locator('small').inner_text(), selection),
          ('Divisie 4 · Seizoen 1', ['Div. 4']))
    tap(page, 'country:Duitsland')
    tap(page, 'tier15:0')
    assert league(page) == ('Duitsland', 'Div. 1')
    tap(page, 'back15')
    expect(page.locator('#route49')).to_be_visible()
    tap(page, 'back15')
    expect(heading).to_contain_text('Wachtkamer')
    expect(heading).to_contain_text('Nederland')
    expect(page.locator('[data-act^="tier15:"]')).to_have_count(0)
    print('Terug naar de Nederlandse Wachtkamer zonder divisiefilter')


def main():
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    archive = parser.parse_args().archive
    print('SHA256', sha256(archive.read_bytes()).hexdigest())
    errors = []

    def check(route, actual, expected):
        ok = actual == expected
        print('OK' if ok else 'FOUT', route, 'verwacht', expected, 'gevonden', actual)
        if not ok:
            errors.append((width, route))

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for width, height in [(390, 844), (820, 1180)]:
                print(width, height)
                for waiting in (False, True):
                    with install(browser, archive, touch=True) as page:
                        page.emulate_media(reduced_motion='reduce')
                        page.set_viewport_size(dict(width=width, height=height))
                        page.set_default_timeout(12000)
                        start(page, waiting)
                        if waiting:
                            waiting_room(page, check)
                        else:
                            routes(page, check)
                            friendly(page, check)
        finally:
            browser.close()
    assert not errors, errors
    print('OK')


if __name__ == '__main__':
    main()
