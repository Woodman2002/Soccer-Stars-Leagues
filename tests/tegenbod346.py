"""Loonwens na een bod op de vrije markt in een nieuwe PSV-carrière.

Het startbestand bevat alleen een door de worker van de ZIP verstuurd bod.
De reactie, alle vijf vervolgkeuzes en de controle na offline herstart gaan
via de spelknoppen, zonder in de carrière of uitkomst te schrijven.
"""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from betalingscontrole49 import advance_today, slow_submit
from coach_upgrade import ZIP, export, install
from facilities import load, tap

PLAYER = 'pwnc13l-0'
NAME = 'Song Min-kyu'


def opening(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0,p=w.free.find(p=>p.id===process.argv[2]);
const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
assert.equal(t.cash,6650.838);
assert.equal(q.fee,234);
assert.ok(M.offer(w,'free',p.id,0,3,0,q.role,17.319,{today14:true,sign28:q.fee}));
M.clock346.send(w,w.offers[0]);
assert.equal(w.offers[0].at346,660);
writeFileSync(process.argv[1],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
""", str(folder/'start.gz'), PLAYER], check=True, env={**environ, 'SSL_SITE': str(folder)})


def resume(p):
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    expect(p.locator('.bar15')).to_contain_text('5 jul · 11:00')


def visible_width(p):
    bad = p.evaluate("""()=>[...document.querySelectorAll('html,.offerReply49,.offerReply49 button,#sheet[open],#sheet[open] .sheetbody')]
        .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+1)
        .map(el=>[el.className,el.scrollWidth,el.clientWidth])""")
    assert not bad, bad


def salary(p, pay):
    action = 'payreply29:'+PLAYER
    submit = 'sendpay29:'+PLAYER
    tap(p, action)
    field = p.locator('#pay29')
    preview = p.locator('#cost29')
    button = p.locator('[data-act="'+submit+'"]')
    expect(field).to_have_value('20.500')
    for invalid in ('', '17,25', '17319', '100000001'):
        field.fill(invalid)
        expect(button).to_be_disabled()
        expect(preview).to_contain_text('hoger dan € 17.319 en maximaal € 100.000.000')
        expect(p.locator('#contractPlan42')).to_be_empty()
    field.fill('17320')
    expect(button).to_be_enabled()
    expect(preview).to_contain_text('€ 900.640')
    visible_width(p)
    tap(p, 'close')
    expect(p.locator('[data-act="'+action+'"]')).to_be_focused()
    tap(p, action)
    expect(field).to_have_value('20.500')
    field.fill(str(pay))
    expect(preview).to_contain_text(f'{pay*52:,}'.replace(',', '.'))
    tap(p, submit)


def package(p, slow):
    action = 'package34:'+PLAYER
    send = 'sendpackage34:'+PLAYER
    button = p.locator('[data-act="'+action+'"]')
    tap(p, action)
    p.select_option('#deallength', '2')
    p.locator('#weekly17').fill('24680')
    p.locator('#sign28').fill('222000')
    plan = p.locator('#contractPlan42 .revisedTerms')
    for change in ('Weekloon € 20.500 → € 24.680', 'Tekengeld € 234.000 → € 222.000', 'Looptijd 3 → 2 seizoenen'):
        expect(plan).to_contain_text(change)
    tap(p, 'playerTalk34:offer')
    expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
    tap(p, 'playerTalk34:pause')
    expect(p.locator('#dialogue34')).to_contain_text('Onderbroken')
    expect(p.locator('[data-act="'+send+'"]')).not_to_be_visible()
    visible_width(p)
    tap(p, 'close')
    expect(button).to_be_focused()
    expect(button).to_be_in_viewport()
    expect(button).to_have_text('Gesprek hervatten')
    resume(p)
    tap(p, 'tab:Transfers')
    tap(p, 'go15:Transfers:Tegenbod')
    expect(button).to_have_text('Gesprek hervatten')
    expect(p.locator('.offerReply49 .replyWage49')).to_contain_text('€ 20.500')
    expect(p.locator('.offerReply49 [data-act^="accept:"],.offerReply49 [data-act^="payreply29:"]')).to_have_count(0)
    tap(p, action)
    for field, value in (('weekly17', '24.680'), ('sign28', '222.000'), ('deallength', '2')):
        expect(p.locator('#'+field)).to_have_value(value)
    tap(p, 'playerTalk34:resume')
    tap(p, 'playerTalk34:offer')
    expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
    if slow:
        slow_submit(p, p.locator('[data-act="'+send+'"]'), counter=NAME)
    else:
        tap(p, send)


def route(p, folder, kind, width, state, pay, fee, slow=False):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=width, height=660 if width==320 else 1024))
    load(p, folder/'start.gz')
    p.set_default_timeout(30000)
    tap(p, 'tab:Transfers')
    tap(p, 'go15:Transfers:Tegenbod')
    content = p.locator('.pages15')
    expect(content).to_contain_text('Je wacht nog op een reactie.')
    expect(content).not_to_contain_text('Actie nodig · tegenbiedingen')
    tap(p, 'go15:Transfers:Verstuurd')
    advance_today(p, NAME)
    tap(p, 'go15:Transfers:Tegenbod')
    card = p.locator('.offerReply49')
    expect(content).to_contain_text('Actie nodig · tegenbiedingen')
    expect(card).to_contain_text(NAME)
    expect(card).to_contain_text('Reageer uiterlijk 12 jul')
    expect(card).to_contain_text('€ 20.500 per week')
    expect(card).to_contain_text('€ 6.416.838')
    visible_width(p)
    if kind=='pay':
        salary(p, pay)
    elif kind=='package':
        package(p, slow)
    else:
        tap(p, kind+':'+PLAYER)
    expect(p.locator('#sheet')).to_be_hidden()
    expect(card).to_have_count(0)
    expect(content).not_to_contain_text('Actie nodig · tegenbiedingen')
    message = {'Afgerond':'Contract getekend', 'Afgewezen':'weekloon is te laag',
               'Ingetrokken':'Bod op '+NAME+' ingetrokken'}
    expect(p.locator('#toast')).to_contain_text(message[state])
    resume(p)
    tap(p, 'tab:Transfers')
    tap(p, 'go15:Transfers:Bodarchief')
    tap(p, 'bid15:'+state)
    entry = 'story20:'+PLAYER
    expect(p.locator('[data-act="'+entry+'"]')).to_have_count(1)
    expect(p.locator('#app')).to_contain_text(f'{pay:,}/wk'.replace(',', '.'))
    tap(p, entry)
    expect(p.locator('#sheet')).to_contain_text(NAME)
    expect(p.locator('#sheet')).to_contain_text('PSV' if fee else 'Transfervrij')
    tap(p, 'close')
    expect(p.locator('[data-act="'+entry+'"]')).to_be_focused()
    tap(p, 'tab:Overzicht')
    w = export(p, folder/'eind.gz', download_timeout=90000)
    assert not w['offers']
    item, = w['bidLog']
    assert (item['state'], item['player346'], item['week17'], item['amount'])==(state, PLAYER, pay/1000, 0)
    assert (item['day'], item['minute346'])==(0, 660)
    club = w['teams']['c0']
    assert round(club['cash']*1000)==6650838-fee
    assert sum(x['id']==PLAYER for x in w['free'])==int(not fee)
    signed = [x for x in club['roster'] if x['id']==PLAYER]
    if fee:
        player, = signed
        assert player['contract']==(2 if kind=='package' else 3)
        assert player['week17']==pay/1000 and player['terms20']['sign28']==fee/1000
    else:
        assert not signed
    print(width, kind, state, pay, fee, '· trage opslag' if slow else '· gewone opslag',
          '· archief, selectie, contract en kas na offline herladen', flush=True)


if __name__=='__main__':
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    archive = parser.parse_args().archive.resolve()
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        directory = Path(temp)
        opening(archive, directory)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in [('pay',320,'Afgewezen',17320,0), ('package',320,'Afgerond',24680,222000),
                         ('package',320,'Afgerond',24680,222000,True),
                         ('pay',768,'Afgerond',20500,234000), ('accept',768,'Afgerond',20500,234000),
                         ('cancel',320,'Ingetrokken',17319,0)]:
                with install(browser, archive, touch=True) as page:
                    route(page, directory, *case)
        finally:
            browser.close()
