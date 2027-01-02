"""Bewaar het rugnummer vanuit Tactiek zonder een conceptopstelling te verliezen.

De dag van de eerste competitiewedstrijd wordt klaargezet op een kopie van
de nieuwe carrière. Alle spelerskeuzes, profielwijzigingen en herstelacties
lopen via de bediening van de offline Pages-versie.
"""
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, export, install
from facilities import load, tap
from profielpad346 import part
from tablettactiek346 import enter, frame, size, start, state
from tactiek346 import PITCH
from terugroute49 import finish, position


def keyboard(p):
    size(p, (568, 320))
    last = p.locator('.switch345').last
    initial = state(p)
    position(p, last)
    last.focus()
    p.keyboard.press('Enter')
    first = p.locator('.switch345').first
    expect(first).to_be_focused()
    assert state(p)[0][0] == initial[0][-1]
    # Ook een knop onder de vaste navigatie is voor de browser in beeld.
    visible = first.evaluate("""e=>{
        const r=e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    }""")
    p.locator('#cancel22').tap()
    assert state(p) == initial
    assert visible, 'Toetsenbordfocus na de wissel buiten beeld of onder de navigatie'
    print('Toetsenbord · de ingebrachte reserve is zichtbaar en heeft focus', flush=True)


def draft(p, route):
    size(p, (390, 844))
    if route == 'Formatie':
        tap(p, 'go15:Tactiek:Voorbereiding')
        tap(p, 'tactics')
    elif route == 'Eenmalig':
        tap(p, 'prep')
        tap(p, 'tactics:prep')
    root = p.locator(('#app' if route == 'Tactiek' else '#sheet[open]')+' #coach22')
    expect(root).to_be_visible()
    l = root.locator
    frame(p)
    before = state(p)
    l('[data-assignment="1"] .switch345').tap()
    l('[data-assignment="5"] .switch345').tap()
    swapped = state(p)
    assert swapped[0][1] == before[0][5] and swapped[0][5] == before[0][1]
    l('#display345').select_option('time')
    l('[data-edit17="mirror"]').tap()
    draft_state = state(p)
    assert draft_state[1] != before[1]
    title = l('#current31').inner_text()
    assert l('#cancel22').is_enabled()

    def scrolls():
        return root.evaluate("""e=>[scrollY,e.querySelector('.roll345').scrollTop,
            e.closest('#sheet')?.scrollTop||0,e.closest('.sheetbody')?.scrollTop||0]""")

    def check_return(key, button, offsets):
        finish(p)
        assert root.is_visible(), (route, key, 'editor gesloten')
        assert state(p) == draft_state, (route, key, 'spelers of posities teruggezet', state(p), draft_state)
        expect(l('#display345')).to_have_value('time')
        expect(l('#current31')).to_have_text(title)
        expect(l('#cancel22')).to_be_enabled()
        expect(button).to_be_focused()
        assert scrolls() == offsets, (route, key, offsets, scrolls())
        expect(l('[data-slot="1"]')).to_have_text('99')
        expect(l('#pick31 .focusDisc345')).to_have_text('99')
        errors = root.evaluate(PITCH)
        assert not errors, (route, key, errors)

    button = l('#pick31 button')
    for control, key, value in (
            ('sqKit', 'shirt', '99'), ('sqRole', 'role', '5'), ('sqCaptain', 'cap', '1')):
        source = l('[data-assignment="1"] .person345') if key == 'role' else button
        position(p, source)
        offsets = scrolls()
        source.tap()
        expect(p.locator('#sheetTitle49')).to_have_text(swapped[0][1])
        part(p, 'Groep')
        pid = p.locator('#sheet [data-sq-person]').get_attribute('data-sq-person')
        p.select_option('#'+control, value)
        tap(p, 'squad14:'+key+':'+pid)
        check_return(key, source, offsets)

    position(p, button)
    if route == 'Tactiek':
        offsets = scrolls()
        button.tap()
        part(p, 'Groei')
        book = p.locator('.blockBook49')
        expect(book).to_contain_text('Training boeken')
        p.on('dialog', accept := lambda dialog: dialog.accept())
        book.tap()
        p.remove_listener('dialog', accept)
        check_return('training', button, offsets)
    offsets = scrolls()
    button.tap()
    part(p, 'Groep')
    for control, value in [('sqKit', '99'), ('sqRole', '5'), ('sqCaptain', '1')]:
        expect(p.locator('#'+control)).to_have_value(value)
    if route == 'Tactiek':
        part(p, 'Groei')
        expect(p.locator('.blockBook49')).to_have_text('Schema aanpassen')
    part(p, 'Beheer')
    # Hier gaat het om de vaste plaats, niet om zijn plaats in het concept.
    slot = p.locator('#pos')
    expect(slot).to_have_value('5')
    slot.select_option('2')
    prompts = []
    def cancel(dialog):
        prompts.append((dialog.type, dialog.message))
        dialog.dismiss()
    p.on('dialog', cancel)
    assign = p.locator('#sheet [data-act="reorder:5"]')
    assign.tap()
    assert len(prompts) == 1 and prompts[0][0] == 'confirm' and 'verloren' in prompts[0][1], prompts
    expect(slot).to_be_visible()
    slot.select_option('5')
    assign.tap()
    assert len(prompts) == 1, prompts
    p.remove_listener('dialog', cancel)
    check_return('selectieplaats behouden', button, offsets)
    if route == 'Tactiek':
        button.tap()
        part(p, 'Beheer')
        prompts.clear()
        p.on('dialog', cancel)
        p.locator('#sheet [data-act^="listplayer:"]').tap()
        p.remove_listener('dialog', cancel)
        assert len(prompts) == 1 and 'nog niet opgeslagen' in prompts[0][1], prompts
        expect(slot).to_be_visible()
        tap(p, 'renew:5')
        expect(p.locator('#dialogue34')).to_contain_text('Concept')
        tap(p, 'playerTalk34:offer')
        finish(p)
        expect(p.locator('#dialogue34 .exchange34 header')).to_contain_text('ronde 1')
        p.locator('#sheet .sheetbody > .return345').tap()
        check_return('verkoop annuleren en contract bekijken', button, offsets)
    undo = l('[data-edit17="undo"]')
    undo.tap()
    assert state(p) == swapped
    undo.tap()
    assert state(p) == before
    expect(l('[data-assignment="5"] .switch345 b')).to_have_text('99')
    expect(l('#cancel22')).to_be_disabled()
    if route == 'Eenmalig':
        l('[data-assignment="1"] .switch345').tap()
        l('[data-assignment="5"] .switch345').tap()
        l('#once17').tap()
        expect(p.locator('.sheetRoster22 li').nth(1).locator('b')).to_have_text('99')
    print(route, '· nummer, rol en aanvoerder, positie annuleren, behoud van concept en focus, tweemaal ongedaan maken', flush=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    archive = parser.parse_args().archive
    errors = []
    with TemporaryDirectory() as work, sync_playwright() as pw:
        directory = Path(work)
        normal, match = directory/'nieuw.gz', directory/'speeldag.json.gz'
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for route in ['Tactiek', 'Formatie', 'Eenmalig']:
                with install(browser, archive, touch=True) as p:
                    p.emulate_media(reduced_motion='reduce')
                    if route == 'Tactiek':
                        start(p)
                        world = export(p, normal, download_timeout=90000)
                        game = next(f for f in world['fixtures'] if f['type']=='league'
                                    and world['club'] in (f['h'], f['a']))
                        world['day'] = world['prepared'] = game['day']
                        with gzip.open(match, 'wt') as out:
                            json.dump({'format':'ssl-backup-1', 'w':world}, out)
                    else:
                        load(p, match if route == 'Eenmalig' else normal, 'Roda')
                    if route != 'Eenmalig':
                        enter(p)
                    if route == 'Tactiek':
                        try:
                            keyboard(p)
                        except AssertionError as issue:
                            errors.append(str(issue))
                    try:
                        draft(p, route)
                    except AssertionError as issue:
                        errors.append(str(issue))
        finally:
            browser.close()
    assert not errors, '\n'.join(errors)


if __name__ == '__main__':
    main()
