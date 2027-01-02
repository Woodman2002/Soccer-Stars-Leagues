"""Grensgevallen in het tweede kantoor, offline via een uitgepakte Pages-ZIP.

Seed 23901 met Magdeburg als eigendom en PSV als werkgever. De zoektermen
zijn uit de echte lijsten van deze carrière afgeleid. Alleen de startpositie
komt uit owner_office, alle wijzigingen gaan via bediening van het spel.
"""
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

from coach_upgrade import ZIP, export, install
from bedieningsproef347 import move
from eigenaarslijst349 import check, collect, settle
from facilities import tap
from owner_office import fixtures, import_fixture


def action(page, key):
    return page.locator(f'[data-act="{key}"]')


def reload_offline(page):
    tap(page, 'tab:Overzicht')
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_be_visible(timeout=20000)
    settle(page)


def staff(page, folder, old, errors):
    move(page, 'go15:Eigendom:Staf')
    rows = page.locator('.cmGrid22 article')
    compare = page.locator('.cmCompare22 > div:first-child b')

    def visible(total, index):
        count = min(6, total - 6 * index)
        expect(rows).to_have_count(count)
        assert page.locator('.cmGrid22').evaluate(
            'e=>e.previousElementSibling.innerText') == f"{total} profiel" + ('en' if total != 1 else '')
        if total == 0:
            expect(page.locator('.cmGrid22')).to_contain_text('Geen kandidaten gevonden.')
        nav = page.locator('[data-act^="coach22:page:"]')
        assert [x[0] for x in collect(nav)] == [
            f'coach22:page:{i}' for i in [index-1, index+1] if 0 <= i < (total + 5)//6]
        if total > 6:
            expect(page.locator('.cmGrid22 + .actions small')).to_have_text(f'{index+1} / {(total+5)//6}')
        result = [(key.split(':')[-1], text.splitlines()[0])
                  for key, text in collect(rows.locator('[data-act^="own21:invite:"]'))]
        assert len(set(result)) == count
        return result

    def filter_name(name, total):
        page.locator('.cmSearch22 > summary').tap()
        page.locator('#cm_name').fill(name)
        page.locator('#cm_age').fill('99')
        tap(page, 'coach22:filter')
        assert page.locator('#cm_name').input_value() == name
        assert page.locator('#cm_age').input_value() == '99'
        print('Staf', name, page.locator('.cmGrid22').evaluate('e=>e.previousElementSibling.innerText'))
        return visible(total, 0)

    filter_name('qxyzq', 0)
    filter_name('Reece Hughes', 1)
    filter_name('b', 6)
    first = filter_name('s', 12)
    tap(page, 'coach22:page:1')
    second = visible(12, 1)
    assert not set(first) & set(second)
    first = filter_name('c', 7)
    for key, _ in first:
        tap(page, 'coach22:star:'+key)
        expect(action(page, 'coach22:star:'+key)).to_have_text('Op shortlist')
    tap(page, 'coach22:compare:'+first[0][0])
    tap(page, 'coach22:page:1')
    (last,) = visible(7, 1)
    assert last not in first
    tap(page, 'coach22:star:'+last[0])
    tap(page, 'coach22:compare:'+last[0])
    expect(compare).to_have_text([first[0][1], last[1]])
    tap(page, 'coach22:stars')
    short = visible(7, 0)
    tap(page, 'coach22:page:1')
    (end,) = visible(7, 1)
    assert set(short + [end]) == set(first + [last])
    tap(page, 'coach22:star:'+end[0])
    assert visible(6, 0) == short
    check(page, rows, 'Staf 7→6, laatste ster van pagina twee af', errors)
    expect(compare).to_have_text([first[0][1], last[1]])
    for key, _ in short:
        tap(page, 'coach22:star:'+key)
        expect(action(page, 'coach22:star:'+key)).to_have_count(0)
    visible(0, 0)
    tap(page, 'coach22:all')
    assert visible(7, 0) == first
    expect(page.locator('#cm_name')).to_have_value('c')
    expect(page.locator('#cm_age')).to_have_value('99')
    tap(page, 'coach22:page:1')
    assert visible(7, 1) == [last]
    tap(page, 'own21:invite:'+last[0])
    tap(page, 'coach22:star:'+last[0])
    expect(action(page, 'coach22:star:'+last[0])).to_have_text('Op shortlist')
    tap(page, 'own21:invite')
    assert visible(7, 1) == [last]
    expect(compare).to_have_text([first[0][1], last[1]])
    reload_offline(page)
    result = export(page, folder/'staf.gz', download_timeout=60000)
    assert result['club'] == old['club'] == 'c0' and result['owner21']['active'] == 'c95'
    state = result['teams']['c95']['policy21']
    assert state['list22'] == [last[0]] and state['compare22'] == [first[0][0], last[0]]
    assert all(t['cash'] == result['teams'][k]['cash'] for k, t in old['teams'].items())
    move(page, 'go15:Eigendom:Staf')
    tap(page, 'coach22:stars')
    assert visible(1, 0) == [last]
    expect(compare).to_have_text([first[0][1], last[1]])
    print('Staf na offline herstel', state['list22'], state['compare22'])
    return state['list22'], state['compare22']

def market(page, folder, old, errors):
    move(page, 'go15:Eigendom:Mijn club')
    tap(page, 'office42:Transfers:Markt')
    expect(page.locator('.bar15')).to_contain_text('Magdeburg')
    page.locator('#marketfilter').select_option('free')
    rows = page.locator('.market346 [data-act^="bid:free:"]')
    expect(rows.nth(1)).to_be_visible()
    pair = [(key.split(':')[-1], text.splitlines()[0])
            for key, text in collect(rows)[:2]]
    star = action(page, 'watch:free:'+pair[0][0])
    expect(star).to_have_attribute('aria-pressed', 'false')
    star.tap()
    expect(star).to_have_attribute('aria-pressed', 'true')
    assert all(any(player['id'] == key and player['name'] == name for player in old['free'])
               for key, name in pair)
    for key, name in pair:
        tap(page, 'bid:free:'+key)
        expect(page.locator('#sheet[open] .passport344')).to_contain_text(name)
        page.locator('#sheet [data-bid-step="scouting"]:visible').first.tap()
        tap(page, 'compare29:'+key)
    expect(page.locator('.bar15')).to_contain_text('Magdeburg')
    expect(page.locator('.pairActs49 span')).to_have_text([name for _, name in pair])
    expect(page.locator('.grid29 thead th').nth(1)).to_have_text(pair[0][1])
    expect(page.locator('.grid29 thead th').nth(2)).to_have_text(pair[1][1])
    tap(page, 'back15')
    expect(page.locator('#marketfilter')).to_have_value('free')
    expect(star).to_have_attribute('aria-pressed', 'true')
    tap(page, 'go15:Transfers:Shortlist')
    expect(rows).to_have_count(1)
    expect(rows).to_contain_text(pair[0][1])
    star.tap()
    expect(rows).to_have_count(0)
    tap(page, 'go15:Transfers:Markt')
    page.locator('#marketfilter').select_option('free')
    star.tap()
    expect(star).to_have_attribute('aria-pressed', 'true')
    print('Spelers vergelijking en favoriet', pair)
    page.locator('.bar15 [data-act="go15:Eigendom:Mijn club"]').tap()
    reload_offline(page)
    result = export(page, folder/'markt.gz', download_timeout=60000)
    assert result['club'] == 'c0' and result['owner21']['active'] == 'c95'
    assert result.get('watchlist', []) == old.get('watchlist', [])
    assert [a['id'] for a in result['teams']['c95']['desk42']['watchlist']] == [pair[0][0]]
    assert all(t['cash'] == result['teams'][k]['cash'] for k, t in old['teams'].items())
    tap(page, 'tab:Transfers')
    expect(page.locator('.bar15')).to_contain_text('PSV')
    tap(page, 'go15:Transfers:Shortlist')
    expect(rows).to_have_count(0)
    move(page, 'go15:Eigendom:Mijn club')
    tap(page, 'office42:Transfers:Markt')
    tap(page, 'go15:Transfers:Shortlist')
    expect(rows).to_have_count(1)
    expect(rows).to_contain_text(pair[0][1])
    print('Na offline herstel alleen favoriet bij Magdeburg', pair[0])
    return pair[0][0]

def loan(page, folder, old, errors):
    move(page, 'go15:Eigendom:Spelers')
    warnings = []

    def decide(dialog):
        warnings.append(dialog.message)
        if len(warnings) == 1:
            dialog.dismiss()
        else:
            dialog.accept()

    page.on('dialog', decide)
    rows = page.locator('.pages15 [data-act^="desk22:open:"]')
    search = page.locator('#search22')
    tap(page, 'desk22:filter:loan')

    def visible(query, total, index):
        expect(search).to_have_value(query)
        expect(action(page, 'desk22:filter:loan')).to_have_class('primary')
        pages = max(1, (total + 11)//12)
        expect(rows).to_have_count(min(total - index * 12, 12))
        expect(action(page, 'desk22:next')).to_have_count(int(index + 1 < pages))
        expect(action(page, 'desk22:prev')).to_have_count(int(index > 0))
        title = f'{total} speler' + ('s' if total != 1 else '')
        expect(page.locator('.deskSearch22 ~ .actions small')).to_have_text(f'{title} · {index+1} / {pages}')
        if not total:
            expect(page.locator('.pages15')).to_contain_text('Geen spelers gevonden.')
        keys = [key for key, _ in collect(rows)]
        assert len(set(keys)) == len(keys)
        return keys

    def request(query, total):
        search.fill(query)
        tap(page, 'desk22:search')
        print('Huur', query, page.locator('.deskSearch22 ~ .actions small').inner_text())
        return visible(query, total, 0)

    request('qxyzq', 0)
    request('Carlos Reyna', 1)
    request('thom', 12)
    listed = request('berg', 24)
    tap(page, 'desk22:next')
    assert not set(listed) & set(visible('berg', 24, 1))
    request('fre', 13)
    tap(page, 'desk22:next')
    (refused,) = visible('fre', 13, 1)
    tap(page, refused)
    expect(page.locator('#sheet[open]')).to_contain_text('De club of de speler wil nu niet meewerken.')
    expect(page.locator('#sheet [data-act^="desk22:loan:"]')).to_have_count(0)
    tap(page, 'close')
    assert visible('fre', 13, 1) == [refused]
    query = 'er au'  # Gedeelde tekst van profiel en club, bijv. 'Anker Auxerre'.
    initial = request(query, 13)
    tap(page, 'desk22:next')
    (last,) = visible(query, 13, 1)
    assert last not in initial
    owner, player = last.split(':')[-1].split(',')
    name = next(x['name'] for x in old['teams'][owner]['roster'] if x['id'] == player)
    tap(page, last)
    expect(page.locator('#sheet[open] header>h2')).to_have_text(name)
    expect(page.locator('#sheet[open]')).to_contain_text('€ 97.255')
    tap(page, last.replace(':open:', ':loan:'))
    assert len(warnings) == 1 and 'Toch akkoord gaan?' in warnings[0]
    expect(page.locator('#sheet[open] header>h2')).to_have_text(name)
    assert visible(query, 13, 1) == [last]
    tap(page, last.replace(':open:', ':loan:'))
    assert len(warnings) == 2 and warnings[0] == warnings[1]
    expect(page.locator('#sheet[open]')).to_have_count(0)
    expect(page.locator('#toast')).to_have_text('Huurcontract ondertekend')
    remaining = visible(query, 12, 0)
    assert last not in remaining
    check(page, rows, 'Huur 13→12 na ondertekening door '+name, errors)
    assert set(remaining) == set(initial)
    assert request(query, 12) == remaining
    reload_offline(page)
    result = export(page, folder/'huur.gz', download_timeout=60000)
    assert result['club'] == 'c0' and result['owner21']['active'] == 'c95'
    contracts = [(k, x) for k, t in result['teams'].items() for x in t['roster'] if x['id'] == player]
    assert len(contracts) == 1 and contracts[0][0] == 'c95'
    agreement = contracts[0][1]['loan']
    assert agreement['owner'] == owner and agreement['fee'] == 69
    assert round(result['teams']['c95']['cash'] * 1000) == 97255
    for key, team in old['teams'].items():
        diff = 69 if key == owner else -69 if key == 'c95' else 0
        assert abs(team['cash'] + diff - result['teams'][key]['cash']) < .000001
    move(page, 'go15:Eigendom:Spelers')
    tap(page, 'desk22:filter:loan')
    assert request(query, 12) == remaining
    print('Huur eerst geweigerd, daarna ondertekend en offline hersteld', player, name, owner, '→ c95, alle kassen juist')
    return result['teams']['c95']


def main():
    print('SHA256', sha256(ZIP.read_bytes()).hexdigest())
    errors = []
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        folder = Path(tmp)
        fixtures(ZIP, folder)
        old = json.loads((folder/'office.json').read_text())['w']
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width, height in ((320, 568), (568, 320), (768, 1024)):
                print(width, height)
                with install(browser, ZIP, touch=True) as page:
                    page.emulate_media(reduced_motion='reduce')
                    import_fixture(page, folder, 'office', width)
                    page.set_viewport_size(dict(width=width, height=height))
                    page.set_default_timeout(30000)
                    expect(page.locator('#toast')).to_be_hidden(timeout=12000)
                    stars, pair = staff(page, folder, old, errors)
                    watch = market(page, folder, old, errors)
                    club = loan(page, folder, old, errors)
                    assert club['policy21']['list22'] == stars
                    assert club['policy21']['compare22'] == pair
                    assert [x['id'] for x in club['desk42']['watchlist']] == [watch]
        finally:
            browser.close()
    assert not errors, errors
    print('OK')


if __name__ == '__main__':
    main()

