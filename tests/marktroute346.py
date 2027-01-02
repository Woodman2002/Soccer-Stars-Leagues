"""Van de stand tot verwerking van een koopbod, met en zonder akkoord van de club."""
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from betalingscontrole49 import advance_today, agree, pending_today, step
from beslisagenda import layout
from coach_upgrade import DIST, ZIP, install, export
from facilities import load, tap


def route(p, folder, hour, state, shots):
    raw = gzip.decompress((Path(__file__).with_name('beginstanden')/'23901.json.gz').read_bytes())
    data = json.loads(raw)
    before = data['w']
    deadline = hour in (22, 23)
    if deadline:
        # Zet alleen de datum van dezelfde proef op de sluitingsdag.
        before['day'] = before['prepared'] = 26
        raw = json.dumps(data).encode()
    full_offer = state != 'Afgewezen'
    buy = state == 'Afgerond'
    check_layout = buy and not deadline
    sent = f'{hour:02}:00'
    p.set_viewport_size(dict(width=412, height=891))
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    load(p, dict(name='psv.json', mimeType='application/json', buffer=raw))
    clock = p.locator('[data-act="clock346"]:visible').first
    expect(clock).to_contain_text('09:00')
    if deadline:
        tap(p, 'nextday')
        expect(clock).to_contain_text('22:00')
    if hour not in (9, 22):
        tap(p, 'clock346')
        if deadline:
            expect(p.locator('.wait346')).to_contain_text('Deadline Day')
        tap(p, f'wait346:{hour*60}')
        expect(clock).to_contain_text(sent)
    tap(p, 'ownLeague346')
    tap(p, 'tier15:1')
    p.locator('.stand22 [data-act="clubview:c9"]').first.tap()
    tap(p, 'clubpage:c9:squad')
    key = 'pxygpb8-6'
    row = p.locator('.line345[data-person345="'+key+'"]')
    expect(row).to_contain_text('Wout Kuipers')
    row.tap()
    expect(p.locator('#sheet .passport344')).to_contain_text('Wout Kuipers')
    p.locator('#skip17').tap()
    expect(p.locator('.bidSteps49 [aria-pressed=true]')).to_contain_text('Bod')
    amount = 261 if full_offer else 1
    p.locator('#amount').fill(str(amount*1000))
    p.select_option('#resale', '20' if full_offer else '0')
    if check_layout:
        layout(p, shots, 'koopbod', '#sheet .bidPages49')
    step(p, 'contract')
    p.locator('#sign28').fill('3000')
    p.locator('#weekly17').fill('727')
    if check_layout:
        layout(p, shots, 'voorwaarden', '#sheet .bidPages49')
        step(p, 'talk')
        layout(p, shots, 'gesprek', '#sheet .bidPages49')
    agree(p, deadline=deadline)
    if not deadline:
        p.locator('#today14').check()
    expect(p.locator('.bidDates14')).to_contain_text(sent)
    expect(p.locator('.bidDates14')).to_contain_text('Verder')
    if check_layout:
        layout(p, shots, 'controle', '#sheet .bidPages49')
    tap(p, 'makebid:c9:'+key)
    expect(p.locator('#sheet')).to_be_hidden()
    pending_today(p, 'Wout Kuipers')
    tap(p, 'tab:Overzicht')
    pending = export(p, folder/f'open-{hour}.gz')
    offer, = pending['offers']
    assert (offer['id'], offer['state'], offer['bid']) == (key, 'open', amount)
    assert pending['day'] == before['day'] == offer['due']
    assert pending.get('minute346', 9*60) == hour*60
    if state == 'Verlopen':
        assert offer['at346'] == 24*60
    else:
        assert hour*60 < offer['at346'] < 24*60
    assert not any(r['name']=='Wout Kuipers' for r in pending.get('bidLog', []))
    for club in ('c0', 'c9'):
        start, now = (w['teams'][club] for w in (before, pending))
        assert start['cash'] == now['cash']
        assert sorted(m['id'] for m in start['roster']) == sorted(m['id'] for m in now['roster'])
    if full_offer:
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        expect(clock).to_contain_text(sent)
    tap(p, 'tab:Transfers')
    tap(p, 'go15:Transfers:Verstuurd')
    advance_today(p, 'Wout Kuipers')
    reply = min(offer['at346'], 24*60-1)
    hours, minutes = divmod(reply, 60)
    expect(p.locator('.bar15')).to_contain_text(f'{hours:02}:{minutes:02}')
    tap(p, 'go15:Transfers:Bodarchief')
    tap(p, 'bid15:'+state)
    expect(p.locator('#app')).to_contain_text('Wout Kuipers')
    tap(p, 'tab:Overzicht')
    after = export(p, folder/f'na-{hour}.gz')
    entry, = [r for r in after['bidLog'] if r['name']=='Wout Kuipers']
    assert after['day'] == before['day'] == entry['day']
    assert after['minute346'] == reply == entry['minute346']
    assert entry['state'] == state and entry['amount'] == amount and not after['offers']
    assert entry['week17'] == .727 and entry['other'] == 'c9'
    for club, difference in (('c0', -264000), ('c9', 261000)):
        first, last = (w['teams'][club] for w in (before, after))
        assert round((last['cash']-first['cash'])*1000) == (difference if buy else 0)
        members = {member['id'] for member in first['roster']}
        if buy and club=='c0':
            members.add(key)
        elif buy:
            members.remove(key)
        assert sorted(members) == sorted(member['id'] for member in last['roster'])
    assert not errors, errors
    print('PSV → Stand → Sparta Rotterdam → Selectie → Wout Kuipers → koopbod om '+sent+' → '+state+
          f' om {hours:02}:{minutes:02} · archief, beide selecties en kassen gecontroleerd', flush=True)


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--shots', type=Path)
    opt = args.parse_args()
    if opt.shots:
        opt.shots.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for hour, state in ((12, 'Afgerond'), (9, 'Afgewezen'), (22, 'Afgerond'), (23, 'Verlopen')):
                with install(browser, opt.archive, touch=True) as page:
                    route(page, Path(temp), hour, state, opt.shots)
        finally:
            browser.close()
