"""Tweede kantoor: de kredietlimiet en beide grenzen van een afkoopsom.

Een nieuwe loopbaan van PSV met een meerderheidsbelang in Fortuna Sittard.
De startsituatie krijgt alleen privévermogen voor de aandelenkoop. Geen
aanpassing aan de speler, de clubkassen, het krediet of de vraagprijs.
"""
from gzip import decompress
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright

from coach_upgrade import ZIP, install
from facilities import tap
from owner_office import import_fixture


def fixture(folder):
    with ZipFile(ZIP) as archive:
        archive.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c11;
w.day=1;
C.academy14.open(w);
t.owner20='Consortium';
const price=D.shareQuote22(w,t,51).ask;
D.payPrivate21(w,price+6500,'Loopbaan','c1');
D.tradeOwner21(w,t,51,price);
assert.equal(w.owner21.active,t.id);
writeFileSync(process.argv[1]+'/office.json',JSON.stringify({format:'ssl-backup-1',w}));
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}, check=True)
    return json.loads((folder/'office.json').read_text())['w']


def euros(amount):
    return '€ ' + f'{amount:,}'.replace(',', '.')


def number(t, key):
    return round(t.get(key, 0) * 1000)


def inspect(page, folder, name, original, debt, paid, restart=False):
    if restart:
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(page.locator('.bar15')).to_contain_text('PSV', timeout=30000)
    tap(page, 'manage49')
    with page.expect_download(timeout=60000) as backup:
        tap(page, 'exportworld')
    dest = folder/(name+'.gz')
    backup.value.save_as(dest)
    tap(page, 'close')
    raw = dest.read_bytes()
    state = json.loads(decompress(raw) if raw.startswith(b'\x1f\x8b') else raw)['w']
    assert state['club'] == 'c0' and state['owner21']['active'] == 'c11'
    assert state['day'] == original['day'] and state['year'] == original['year']
    assert state['private21']['cash'] == original['private21']['cash']
    owner = state['teams']['c11']
    for key, t in original['teams'].items():
        balance = t['cash'] + ((debt - paid) / 1000 if key == 'c11' else 0)
        assert abs(state['teams'][key]['cash'] - balance) < 1e-8, key
    assert number(owner, 'debt20') == number(owner['flows'], 'principal20') == debt
    assert number(owner['flows'], 'fees') == paid
    pid = next(p['id'] for p in original['teams']['c11']['roster'] if p['name'] == 'Thomas Hendriks')
    free = [x for x in state['free'] if x['id'] == pid]
    clubs = [k for k, t in state['teams'].items() for x in t['roster'] if x['id'] == pid]
    if paid:
        assert clubs == [] and len(free) == 1
        assert free[0]['contract'] == 0 and free[0]['prior20']['exit42'] == 'mutual'
    else:
        assert clubs == ['c11'] and not free
    print(name, 'kas', number(owner, 'cash'), 'schuld', debt, 'afkoopsom', paid,
          'transfervrij', len(free), 'andere kassen gelijk', len(state['teams'])-1)


def payment_schedule(principal, days):
    # 5,5% per seizoen, eerste seizoen één dag verstreken.
    n = principal // 1000
    result = []
    while n:
        repay = min(n, (n * 24 + 50) // 100 + 1)
        days_left = days if result else days - 1
        interest = (n * 55 * days_left + days // 2) // days
        n -= repay
        result.append((repay * 1000, interest, n * 1000))
    return result


def borrow(page, folder, initial):
    tap(page, 'office42:Geld:Overzicht:sponsors42')
    expect(page.locator('.bar15')).to_contain_text('Fortuna Sittard')
    section = page.locator('#loanEntry44')
    expect(section.locator('summary').first).to_contain_text('€ 186.000')
    if section.get_attribute('open') is None:
        section.locator('summary').first.tap()
    field = page.locator('#biz9loan')
    expect(field).to_have_attribute('max', '186000')
    expect(field).to_have_attribute('min', '1000')
    sheet = page.locator('#sheet[open]')
    for amount in ('', '-1000', '999', '1001', '185999', '186001', '187000', '999.5'):
        field.fill(amount)
        tap(page, 'fund9')
        expect(page.locator('#toast')).to_contain_text('Kies een veelvoud van € 1.000')
        expect(sheet).to_have_count(0)
    print('Krediet leeg, negatief, deelbedrag, 999/1001, 185999/186001 en 187000 afgewezen')
    for amount in (1000, 185000, 186000):
        field.fill(str(amount))
        tap(page, 'fund9')
        expect(sheet.locator(f'[data-act="fund9:confirm:{amount//1000}"]')).to_be_enabled()
        expect(sheet.locator('.moneyrow').filter(has_text='Kas na opname').locator('b')).to_have_text(euros(389538 + amount))
        tap(page, 'close')
    inspect(page, folder, 'lening geannuleerd', initial, 0, 0)
    tap(page, 'fund9')
    schedule = payment_schedule(186000, 320 if initial.get('long16') else 172)
    total = sum(row[1] for row in schedule)
    assert total == 38936
    for label, amount in [('Je leent', 186000), ('Kas na opname', 575538),
                          ('Rente op deze lening', total), ('Totaal terug te betalen', 186000 + total)]:
        expect(sheet.locator('.moneyrow').filter(has_text=label).locator('b')).to_have_text(euros(amount))
    sheet.locator('.bankCalendar10 summary').tap()
    entries = sheet.locator('.bankRow10')
    expect(entries).to_have_count(len(schedule))
    for i, (principal, interest, left) in enumerate(schedule):
        row = entries.nth(i)
        expect(row.locator('strong')).to_have_text(euros(principal + interest))
        expect(row.locator('small')).to_have_text(f'{euros(principal)} aflossing · {euros(interest)} rente')
        expect(row.locator('em')).to_have_text(euros(left))
    print(len(schedule), 'termijnen, rente', total, 'totaal', total + 186000)
    sheet.locator('[data-act="fund9:confirm:186"]').dblclick()
    expect(sheet).to_have_count(0)
    expect(page.locator('#biz9loan')).to_have_count(0)
    inspect(page, folder, 'dubbel bevestigd', initial, 186000, 0)
    inspect(page, folder, 'lening offline hervat', initial, 186000, 0, True)


def release(page, folder, initial, payment):
    tap(page, 'tab:Menu')
    tap(page, 'go15:Eigendom:')
    tap(page, 'office42:Selectie:Contracten')
    expect(page.locator('.bar15')).to_contain_text('Fortuna Sittard')
    name = 'Thomas Hendriks'
    t = initial['teams']['c11']
    index = next(i for i, p in enumerate(t['roster']) if p['name'] == name)
    pid = t['roster'][index]['id']
    sheet = page.locator('#sheet[open]')
    submit = sheet.locator('[data-act="checkExit"]')
    field = sheet.locator('#exitPayment')
    reply = sheet.locator('#exitReply')

    def propose():
        tap(page, f'player:{index}:Beheer')
        tap(page, 'proposeExit:'+pid)
        expect(sheet.locator('.separationSheet h3')).to_contain_text(name)
        expect(field).to_have_value('138.757')
        expect(submit).to_be_enabled()

    propose()
    for invalid in ('', '-1', '14.012,91', '138.757,01', '138.75', '1e6', 'abc'):
        field.fill(invalid)
        expect(field).to_have_attribute('aria-invalid', 'true')
        expect(reply).to_contain_text('hele euro')
        expect(submit).to_be_disabled()
    for amount, error in [
            ('138756', 'Hij vraagt minimaal € 138.757'),
            ('138757', ''), ('138758', ''),
            ('575537', ''), ('575538', ''),
            ('575539', 'De clubkas is te klein')]:
        field.fill(amount)
        expect(field).to_have_attribute('aria-invalid', 'false')
        if error:
            expect(reply).to_contain_text(error)
            expect(submit).to_be_disabled()
        else:
            expect(reply).to_contain_text('De speler stemt in')
            expect(submit).to_be_enabled()
    print('Afkoopsom 7 ongeldige invoeren, 138756/7/8 en 575537/8/9 gecontroleerd')

    def verify(amount):
        field.fill(euros(amount)+',00')
        expect(submit).to_be_enabled()
        tap(page, 'checkExit')
        check = sheet.locator('.separationSheet')
        expect(check.locator('h3')).to_contain_text(name)
        for label, value in [('Je betaalt nu', amount), ('Clubkas na vertrek', 575538 - amount),
                             ('Loon dat vervalt', 154110),
                             ('Besparing' if amount < 154110 else 'Extra kosten', abs(154110 - amount))]:
            expect(check.locator('.item15').filter(has_text=label).locator('strong')).to_have_text(euros(value))
        assert check.evaluate('e=>e.scrollWidth<=e.clientWidth+1')

    verify(575538 if payment == 138757 else 138757)
    tap(page, 'close')
    inspect(page, folder, 'vertrek geannuleerd', initial, 186000, 0)
    propose()
    verify(payment)
    sheet.locator('[data-act="approveExit"]').dblclick()
    expect(sheet).to_have_count(0)
    expect(page.locator('[data-act$=":Beheer"]').filter(has_text=name)).to_have_count(0)
    inspect(page, folder, 'vertrek dubbel bevestigd', initial, 186000, payment)
    inspect(page, folder, 'vertrek offline hervat', initial, 186000, payment, True)


def main():
    print('SHA256', sha256(ZIP.read_bytes()).hexdigest())
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        folder = Path(tmp)
        initial = fixture(folder)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width, height, payment in ((320, 568, 138757), (768, 1024, 575538)):
                print(width, height)
                with install(browser, ZIP, touch=True) as page:
                    page.emulate_media(reduced_motion='reduce')
                    import_fixture(page, folder, 'office', width)
                    page.set_viewport_size(dict(width=width, height=height))
                    page.set_default_timeout(30000)
                    borrow(page, folder, initial)
                    release(page, folder, initial, payment)
        finally:
            browser.close()
    print('OK')


if __name__ == '__main__':
    main()

