"""Tik elk zichtbaar clubprofiel aan, inclusief dubbele links in hetzelfde overzicht.

Gebruik de map met bereik.jsonl uit bediening346.py. Controleer per ingang de
bestemming, het zichtbare tabblad en de oorspronkelijke pagina na sluiten.
"""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from bedieningsproef347 import LOCATE, OBSERVE, close, fixtures, import_fixture, inventory, move
from coach_upgrade import ZIP, install


TABS = {'identity': 'Club', 'squad': 'Selectie', 'schedule': 'Statistieken', 'money': 'Financiën'}


def links(source, width):
    pages = inventory(source, width)
    groups = {}
    for data in map(json.loads, source.read_text().splitlines()):
        if data['width'] != width:
            continue
        route = data['page']
        assert route not in groups, route
        found = groups[route] = []
        seen = Counter()
        for item in data['controls']:
            tag, key = item['tag'], item['act']
            if item.get('disabled') or not key.startswith(('clubpage:', 'clubview:')):
                continue
            assert item.get('hit') and (tag, key) in pages[route], (route, item)
            found.append((tag, key, seen[tag, key]))
            seen[tag, key] += 1
    assert set(groups) == set(pages)
    return {route: items for route, items in groups.items() if items}


DESTINATION = """async ([club, tab, label, name, logo]) => {
    const sheet=document.querySelector('#sheet[open]');
    const profile=sheet?.querySelector('.dossier345');
    const visible=e=>e && e.offsetWidth && e.offsetHeight && getComputedStyle(e).visibility==='visible';
    const errors=[];
    if(window.__controlEvent!=='click') errors.push('geen vertrouwde klik');
    if(!visible(profile)) return [...errors,'geen clubprofiel'];
    if(profile.dataset.club!==club) errors.push('club '+profile.dataset.club);
    if(profile.dataset.tab!==tab) errors.push('tab '+profile.dataset.tab);
    const active=profile.querySelectorAll('.prTabs [aria-pressed=true]');
    const selected=active[0];
    if(active.length!==1 || !visible(selected) || !selected.classList.contains('sel') ||
        selected.dataset.key!==tab || selected.textContent.trim()!==label)
        errors.push('tabknop '+selected?.outerHTML.slice(0,95));
    const body={identity:'.home345', squad:'.top345', schedule:'.matches345', money:'.finances345'};
    if(!visible(profile.querySelector('.tabBody345 '+body[tab]))) errors.push('ontbrekende tabinhoud');
    const title=profile.querySelector('.clubName345 strong');
    if(!visible(title) || title.textContent!==name || sheet.querySelector('#sheetTitle49')?.textContent!==name)
        errors.push('kop '+title?.textContent);
    const crest=profile.querySelector('.prHead .club-emblem');
    if(crest) await crest.decode();
    if(!visible(crest) || !crest.naturalWidth || crest.src!==new URL(logo,document.baseURI).href)
        errors.push('clublogo '+crest?.src);
    if(sheet.scrollWidth>sheet.clientWidth+2 || document.documentElement.scrollWidth>innerWidth+2)
        errors.push('horizontaal buiten beeld');
    return errors;
}"""


def check(p, route, item, teams, cross):
    tag, key, index = item
    _, club, *target = key.split(':')
    tab = target[0] if target else 'identity'
    team = teams[club]
    link = p.locator('.pages15').evaluate_handle(LOCATE, list(item)).as_element()
    assert link, 'ontbrekende ingang'
    try:
        link.evaluate(OBSERVE)
        link.tap()
        issues = p.evaluate(DESTINATION, [club, tab, TABS[tab], team['name'], team['logo']])
        assert not issues, issues
        if cross:
            p.locator('#sheet[open] > header > .close').tap()
        else:
            p.keyboard.press('Escape')
        # Controleer vóór de volgende move, anders kan die een verkeerde
        # terugweg verhullen. Het oorspronkelijke element moet er ook nog zijn.
        state = link.evaluate("""e=>{
          const panel=e.closest('.pages15');
          return [document.querySelector('#app')?.dataset.hub,panel?.dataset.page,
            !!document.querySelector('dialog[open]'),e.isConnected && !!e.offsetWidth && !!e.offsetHeight,
            e.dataset.act];
        }""")
        assert state == [*route.split(':')[1:], False, True, key], state
    finally:
        link.dispose()
    return club, tab


def measure(p, folder, teams, groups, width):
    p.emulate_media(reduced_motion='reduce')
    import_fixture(p, folder, 'office', width)
    p.set_viewport_size(dict(width=width, height=568 if width==320 else 844))
    expect(p.locator('#toast')).to_be_hidden(timeout=12000)
    p.evaluate('document.fonts.ready')
    totals, unique, tabs, clubs = Counter(), Counter(), Counter(), set()
    errors = []
    for route, items in groups.items():
        move(p, route)
        for item in items:
            _, key, index = item
            # Dezelfde ingang krijgt op beide breedtes een andere afsluitmethode.
            cross = (width == 320)
            try:
                club, tab = check(p, route, item, teams, cross)
            except Exception as error:
                error = (width, route, key, index, str(error)[:350])
                print('AFWIJKING', error, flush=True)
                errors.append(error)
                close(p)
                move(p, route)
                continue
            action = key.split(':')[0]
            totals[action] += 1
            if index == 0:
                unique[action] += 1
            tabs[tab] += 1
            clubs.add(club)
            print(width, route, key, index+1, teams[club]['name'], '→', TABS[tab],
                  '→', 'kruis' if cross else 'Escape', '→', route, flush=True)
    print(width, 'schermen met clubingangen', len(groups), 'uniek per scherm', dict(unique),
          'inclusief dubbele', dict(totals), 'tabbladen', dict(tabs), 'clubs', len(clubs),
          'afwijkingen', len(errors), flush=True)
    assert set(teams) == clubs, set(teams)-clubs
    assert unique == {'clubpage': 295, 'clubview': 72}, unique
    assert totals == {'clubpage': 311, 'clubview': 78}, totals
    assert not errors, errors[:5]


def run(folder, archive):
    source = folder/'bereik.jsonl'
    digest = sha256(archive.read_bytes()).hexdigest()
    print('ZIP', digest, 'bereik.jsonl', sha256(source.read_bytes()).hexdigest(), flush=True)
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        fixture = Path(temp)
        fixtures(archive, fixture)
        teams = json.loads((fixture/'office.json').read_text())['w']['teams']
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width in (320, 390):
                with install(browser, archive, touch=True) as page:
                    measure(page, fixture, teams, links(source, width), width)
        finally:
            browser.close()
    assert sha256(archive.read_bytes()).hexdigest() == digest
    print('OK · beide breedtes, 778 ingangen en terugwegen', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--archive', type=Path, default=ZIP)
    options = parser.parse_args()
    run(options.folder, options.archive)
