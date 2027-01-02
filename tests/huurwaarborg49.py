"""Controleer wat beide clubs voor ondertekening en vóór terugkeer te zien krijgen."""
from copy import deepcopy
import json
from os import environ
import re
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import click, export
from facilities import tap
from huurbedenktijd49 import fixture as waiting
from huurvoorstel49 import application, fixture as incoming
from voorstel import role, start


PLAYER = 'pzkh4cl-8'
SUFFIX = ':'+PLAYER+':c0'
RULE = 'de hele huursom terug, ook bij gezamenlijk stoppen'


def overview(p):
    p.set_viewport_size(dict(width=320, height=650))
    assert not p.locator('#sheet').evaluate('e=>e.scrollWidth>e.clientWidth+1')


def introduce(p,case,raw,club='PSV'):
    p.reload()
    btn=p.locator('.hero31 [data-act^="load:"]')
    old=btn.get_attribute('data-act')
    with p.expect_file_chooser() as picker:
        click(p,'import')
    picker.value.set_files(dict(name=case+'.json',mimeType='application/json',buffer=raw))
    expect(btn).not_to_have_attribute('data-act',old,timeout=30000)
    btn.tap()
    expect(p.locator('.bar15')).to_contain_text(club)


def sign(p, folder):
    start(p)
    role(p, 'Selectie', 'Contracten')
    p.locator('.sqBody').filter(has_text='Wout de Vries').tap()
    tap(p, 'loanout:'+PLAYER)
    p.select_option('#loanshare', '0')
    p.select_option('#saleoption', 'no')
    p.select_option('#loanclub', 'c77')
    hint = p.locator('#refundHint49')
    expect(hint).to_contain_text(RULE)
    expect(hint).to_contain_text('Op de bank blijven telt mee')
    # Even during a price counterproposal the hint follows the new amount.
    p.locator('#fee28').fill('0')
    expect(hint).to_be_hidden()
    p.locator('#fee28').fill('426000')
    expect(hint).to_be_visible()
    p.select_option('#saleoption', 'must')
    expect(hint).to_be_hidden()
    p.select_option('#saleoption', 'no')
    p.select_option('#loanclub', 'c77')
    p.select_option('#right27', '1')
    p.locator('#goal27').fill('0')
    p.select_option('#cause42', 'any')
    p.select_option('#refund42', 'none')
    p.locator('#penalty42').fill('2000')
    expect(hint).to_be_visible()
    expect(p.locator('#loanpreview')).to_contain_text('426.000')
    overview(p)
    tap(p, 'confirmloanout:'+PLAYER)
    expect(p.locator('#sheet')).to_be_hidden()
    tap(p, 'tab:Overzicht')
    w = export(p,folder/'getekend.gz')
    l = next(a for a in w['teams']['c77']['roster'] if a['id']==PLAYER)['loan']
    assert l['fee']==426 and l['pact27']['firstChance49'] is True
    print('PSV → Mainz 05 · € 426.000, standaard geen teruggave, opzegvergoeding € 2.000',flush=True)
    return w


def check(p, case, signed, folder):
    # Vary just one detail of the exported contract or the availability
    # counter. No changes inside the running game or its cached scripts.
    w = deepcopy(signed)
    player = next(a for a in w['teams']['c77']['roster'] if a['id']==PLAYER)
    pact = player['loan']['pact27']
    if case=='oud':
        del pact['firstChance49']
    elif case=='bank':
        player['usage14'] = dict(rows=[[1,'c77','*',0,0,0,0,0,90,1,0,0,0,1,0,0,1,0,0]],recent=[])
    elif case=='huurclub':
        pact['invite44'] = dict(by=2,day=w['day'],until=w['day'])
    if case!='nieuw':
        raw = json.dumps(dict(format='ssl-backup-1',w=w)).encode()
        introduce(p,case,raw)
    role(p,'Transfers','Huur')
    tap(p,'contract27'+SUFFIX)
    sheet = p.locator('#sheet')
    expect(sheet).to_contain_text('Geen teruggave')
    if case in ('oud','bank'):
        expect(sheet).not_to_contain_text(RULE)
        if case=='bank':
            expect(sheet).to_contain_text('Ook een plek op de bank telt')
        else:
            expect(sheet).not_to_contain_text('al inzetbaar')
    else:
        expect(sheet).to_contain_text(RULE)
        expect(sheet).to_contain_text('Bij gezamenlijk stoppen geen opzegvergoeding')
    overview(p)

    def amount(label, text):
        row=sheet.locator('.item15').filter(has_text=re.compile('^'+re.escape(label)))
        expect(row.locator('strong')).to_have_text(text)

    if case in ('nieuw','huurclub'):
        tap(p, 'mutual27'+SUFFIX)
        amount('Initiatief', 'PSV' if case=='nieuw' else 'Mainz 05')
        amount('Terugbetaling aan', '€ 426.000' if case=='nieuw' else '€ 0')
        amount('Opzegvergoeding', '€ 0')
        expect(sheet).to_contain_text('wederzijds akkoord')
        overview(p)
        tap(p, 'contract27'+SUFFIX)
    # A proposal from Mainz does not make PSV's unilateral recall free.
    tap(p, 'end27'+SUFFIX)
    covered = case in ('nieuw','huurclub')
    amount('Initiatief','PSV')
    amount('Terugbetaling aan','€ 426.000' if covered else '€ 0')
    amount('Vergoeding door opzegger','€ 2.000')
    amount('PSV betaalt aan Mainz 05','€ 428.000' if covered else '€ 2.000')
    overview(p)
    if case=='nieuw' and (out:=environ.get('SSL_BEELDEN')):
        sheet.locator('.item15').filter(has_text='PSV betaalt aan Mainz 05').scroll_into_view_if_needed()
        p.screenshot(path=str(Path(out)/'huurTerug.png'))
    if covered:
        if case=='huurclub':
            tap(p,'contract27'+SUFFIX)
            tap(p,'mutual27'+SUFFIX)
            tap(p,'accept44'+SUFFIX)
        else:
            tap(p,'finish27'+SUFFIX)
        expect(sheet).to_be_hidden()
        tap(p,'tab:Overzicht')
        after = export(p,folder/'na.gz')['teams']
        for club,value in [('c0',-428),('c77',428)]:
            delta=after[club]['cash']-w['teams'][club]['cash']
            assert abs(delta-(value if case=='nieuw' else 0))<1e-6
        assert any(a['id']==PLAYER and not a.get('loan') for a in after['c0']['roster'])
    print(case,'· opzegging en verrekening gecontroleerd',flush=True)


def proposals(p):
    raw=waiting()
    w=json.loads(raw)['w']
    introduce(p,'afwachten',raw,w['teams']['c49']['name'])
    role(p,'Transfers','Markt')
    ref='c239:p1hc5jsr-8'
    name=next(x['name'] for x in w['teams']['c239']['roster'] if x['id']=='p1hc5jsr-8')
    p.locator('#markettext').fill(name)
    tap(p,'findmarket')
    tap(p,'bid:'+ref)
    p.locator('#sheet [data-bid-step=loan]').tap()
    p.select_option('#buyoption','no')
    p.select_option('#loanshare','0.5')
    expect(p.locator('#refundHint49')).to_contain_text(RULE)
    tap(p,'borrow:'+ref)
    expect(p.locator('#sheet')).to_be_hidden()
    tap(p,'go15:Transfers:Huur')
    tap(p,'waitRent49:c49:'+ref+':1:0')
    expect(p.locator('#sheet')).to_contain_text('170.000')
    expect(p.locator('#sheet')).to_contain_text(RULE)
    overview(p)

    raw=incoming(False)
    w=json.loads(raw)['w']
    q,=w['rentRequests49']
    assert q['fee']>0 and not q.get('purchase42')
    introduce(p,'ontvangen',raw,w['teams'][q['owner']]['name'])
    role(p,'Transfers','Huur')
    p.locator('[data-act^="rentRequest49:"]:visible').first.tap()
    expect(p.locator('#sheet .rentRequest49')).to_contain_text(RULE)
    overview(p)
    print('Huurder en verhuurder · aanvraag, wachttijd en ontvangen voorstel gecontroleerd',flush=True)


if __name__=='__main__':
    with TemporaryDirectory() as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with application(browser) as p:
                errors=[]
                p.on('pageerror',lambda e: errors.append(str(e)))
                signed=sign(p,Path(folder))
                for case in ('nieuw','huurclub','oud','bank'):
                    check(p,case,signed,Path(folder))
                proposals(p)
                assert not errors,errors
        finally:
            browser.close()
