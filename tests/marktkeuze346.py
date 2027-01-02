"""Echte PSV-carrière. Ontbinding, besloten aanbod, uitnodigen, gratis vertrek en verlengen."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import DIST, ZIP, install, export
from facilities import tap
from mobile import seed_next_draw


def trial(p, file):
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(45000)
    sheet = p.locator('#sheet')
    tap(p, 'setup:career')
    sheet.locator('[data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    sheet.locator('[data-act^="pickdivision:"]').first.tap()
    tap(p, 'pickteam:c0')
    seed_next_draw(p, 23901)
    tap(p, 'newcareer')
    tap(p, 'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV', timeout=45000)
    if p.locator('[data-act="guideSkip"]:visible').count():
        tap(p, 'guideSkip')
    before = export(p, file, download_timeout=90000)
    club = before['teams']['c0']
    player = club['roster'][4]
    pid = player['id']
    assert before['club'] == 'c0' and player['name'] == 'Lars Brouwer' and player['contract'] == 1, player

    def snapshot(*, renewed=False):
        tap(p, 'tab:Overzicht')
        w = export(p, file, download_timeout=90000)
        assert w['day'] == before['day'] and w['year'] == before['year']
        for cid in ('c0', 'c2'):
            old, now = before['teams'][cid], w['teams'][cid]
            assert [x['id'] for x in old['roster']] == [x['id'] for x in now['roster']]
            if not renewed or cid == 'c2':
                assert now['cash'] == old['cash']
        t = w['teams']['c0']
        x = t['roster'][4]
        if not renewed:
            assert x['contract'] == 1 and x['week17'] == player['week17']
        return t, x, w.get('saleListings', {}).get(pid)

    def resume():
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text('PSV', timeout=45000)
        expect(p.locator('body')).not_to_have_attribute('aria-busy', 'true', timeout=45000)

    def sales():
        tap(p, 'tab:Transfers')
        tap(p, 'go15:Transfers:Te koop')

    def manage():
        tap(p, 'player:4:Beheer')
        expect(sheet).to_contain_text(player['name'])

    tap(p, 'tab:Selectie')
    tap(p, 'go15:Selectie:Contracten')
    manage()
    tap(p, 'proposeExit:' + pid)
    expect(sheet).to_contain_text('Hij wil zijn contract houden')
    expect(sheet.locator('#exitPayment,[data-act=approveExit]')).to_have_count(0)
    tap(p, 'close')
    if not sheet.is_visible():
        manage()
    print('Ontbinding geweigerd. Geen afkoopsom of akkoord mogelijk.', flush=True)
    edit, save = 'listplayer:' + pid, 'confirmlist:' + pid
    tap(p, edit)
    confirm = sheet.locator('[data-act="' + save + '"]')
    p.select_option('#saleScope49', 'direct')
    p.fill('#saleFilter49', 'NietBestaandeClub')
    expect(confirm).to_be_disabled()
    p.fill('#saleFilter49', 'ajax')
    p.select_option('#saleClub49', 'c2')
    p.fill('#listask', '825001')
    expect(confirm).to_be_disabled()
    p.fill('#listask', '825000')
    expect(p.locator('#listask')).to_have_value('825.000')
    expect(confirm).to_be_enabled()
    expect(p.locator('#saleMessage49')).to_contain_text('Alleen Ajax')
    tap(p, save)
    expect(sheet).to_be_hidden()
    _, _, direct = snapshot()
    assert direct['owner'] == 'c0' and direct['target49'] == 'c2' and direct['ask'] == 825, direct
    assert direct.get('answered49') is None
    resume()
    sales()
    listing = p.locator('.listed49').filter(has_text=player['name'])
    expect(listing).to_contain_text('Alleen Ajax')
    expect(listing).to_contain_text('Nog niet bezorgd')
    expect(listing.locator('.cashSum49')).to_have_text('€ 825.000')
    tap(p, edit)
    p.select_option('#saleScope49', 'invite')
    expect(p.locator('#listask')).to_be_hidden()
    tap(p, 'close')
    expect(listing).to_contain_text('Alleen Ajax')
    expect(listing.locator('.cashSum49')).to_have_text('€ 825.000')
    tap(p, edit)
    expect(p.locator('#saleScope49')).to_have_value('direct')
    expect(p.locator('#saleClub49')).to_have_value('c2')
    p.select_option('#saleScope49', 'invite')
    expect(confirm).to_have_text('Zonder vraagprijs bewaren')
    tap(p, save)
    expect(listing).to_contain_text('Zonder vraagprijs')
    expect(listing).not_to_contain_text('€ 0')
    expect(listing).not_to_contain_text('Alleen Ajax')
    _, x, item = snapshot()
    assert item is None and x['available20'] == before['year'] and x['recovery43']['club'] == 'c0'
    print('Besloten prijs herladen. Wijziging geannuleerd, daarna zonder vraagprijs aangeboden.', flush=True)
    sales()
    tap(p, edit)
    expect(p.locator('#saleScope49')).to_have_value('invite')
    p.select_option('#saleScope49', 'public')
    p.fill('#listask', '0')
    tap(p, save)
    expect(listing.locator('.cashSum49')).to_have_text('€ 0')
    expect(listing).to_contain_text('Openbaar')
    expect(listing).not_to_contain_text('Zonder vraagprijs')
    _, x, free = snapshot()
    assert free['ask'] == 0 and not free.get('target49') and not x.get('available20')
    sales()
    field = p.locator('#withdrawOnRenew49')
    tap(p, 'renew:4')
    expect(field).not_to_be_checked()
    field.tap()
    p.locator('[data-term="3"]').tap()
    expect(p.locator('#renewlength')).to_have_value('3')
    tap(p, 'close')
    expect(listing).to_have_count(1)
    expect(listing.locator('.cashSum49')).to_have_text('€ 0')
    tap(p, 'renew:4')
    expect(field).not_to_be_checked()
    expect(p.locator('#renewlength')).to_have_value('2')
    p.locator('[data-term="3"]').tap()
    field.tap()
    p.locator('#ask17').tap()
    wage = int(p.locator('#weekly17').input_value().replace('.', ''))
    tap(p, 'playerTalk34:offer')
    expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
    expect(field).to_be_checked()
    tap(p, 'signrenew:' + pid)
    expect(sheet).to_be_hidden(timeout=30000)
    expect(listing).to_have_count(0)
    for check in ('ondertekend', 'opnieuw geladen'):
        if check == 'opnieuw geladen':
            resume()
        after, x, item = snapshot(renewed=True)
        assert item is None and not x.get('available20')
        assert x['contract'] == 3 and round(x['week17'] * 1000) == wage
        delta = round((club['cash'] - after['cash']) * 1000)
        assert delta > 0 and delta == round((after['flows']['fees'] - club['flows'].get('fees', 0)) * 1000)
        def renewals(q):
            return sum(e[2] == 'Verlenging' for e in q['life20']['events'])
        assert renewals(x) == renewals(player) + 1
        print(check, 'verlengd met twee jaar, ingetrokken, weekloon', wage, 'eenmalige uitgave', delta, flush=True)
        if check == 'ondertekend':
            charged = delta
        else:
            assert charged == delta


def main():
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    arg = parser.parse_args()
    with TemporaryDirectory(dir=DIST) as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser, arg.archive, touch=True) as page:
                trial(page, Path(folder) / 'controle.gz')
        finally:
            browser.close()


if __name__ == '__main__':
    main()
