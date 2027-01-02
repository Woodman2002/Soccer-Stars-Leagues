"""Vertraag één opslag onder Eigendom → Spelers. De eerste tik op Verder moet werken."""
from hashlib import sha256
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from owner_office import fixtures,import_fixture
from coach_upgrade import ZIP,install
from facilities import tap,load
from bedieningsproef347 import move
from betalingscontrole49 import hold_bid


def opening(folder):
    # De worker maakt alleen de uitgangspositie. De echte antwoordstap loopt via Verder.
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_market:M,world_deals:D}=await engine();
const sample=JSON.parse(readFileSync(process.argv[1]+'/office.json'));
const w=sample.w,t=w.teams.c95,b=D.office42(w,t),p=w.free.find(x=>x.id==='p1rgw0vq-0');
const q=D.negotiate20(b,t,p,D.proposal(b,t,p,null,3),{});
assert.equal(q.weekly,.94);
assert.ok(M.offer(b,'free',p.id,0,3,0,q.role,.803,{today14:true,sign28:q.fee}));
M.clock346.send(b,b.offers[0]);
assert.equal(b.offers[0].at346,630);
writeFileSync(process.argv[1]+'/counter.json',JSON.stringify(sample));
""",str(folder)],check=True,env={**environ,"SSL_SITE":str(folder)})


def submit(page,button,after):
    hold_bid(page)
    try:
        button.tap()
        page.wait_for_function('()=>window.bidSave49.held')
        expect(page.locator('#sheet[open]')).to_be_visible(timeout=2000)
        expect(button).to_be_disabled()
        expect(button).to_contain_text('Bod opslaan')
        page.keyboard.press('Escape')
        expect(page.locator('#sheet[open]')).to_be_visible()
        assert page.evaluate('()=>!bidSave49.early && !bidSave49.complete')
    finally:
        page.evaluate('()=>{bidSave49.release=true}')
    expect(page.locator('#sheet')).to_be_hidden()
    assert page.evaluate('()=>bidSave49.complete && !bidSave49.early')
    # Geen kunstmatige wachttijd en geen tweede tik.
    page.locator('.pages15 [data-act="nextday"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text(after,timeout=60000)
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text(after,timeout=30000)
    print('Eén tik en offline hervat op',after,flush=True)


def check(p,folder,width,counter):
    p.emulate_media(reduced_motion='reduce')
    p.on('dialog',lambda d:d.accept())
    if counter:
        p.set_viewport_size(dict(width=width,height=790))
        load(p,folder/'counter.json')
    else:
        import_fixture(p,folder,'office',width)
    move(p,'go15:Eigendom:Spelers')
    p.set_default_timeout(30000)
    expect(p.locator('.bar15')).to_contain_text('Magdeburg')
    expect(p.locator('.bar15')).to_contain_text('6 jul · 09:00')
    if counter:
        tap(p,'nextday')
        expect(p.locator('.bar15')).to_contain_text('10:30',timeout=30000)
        tap(p,'desk22:edit:p1rgw0vq-0')
        expect(p.locator('#sheet')).to_contain_text('Marcus Murray')
        p.fill('#edit29','940')
        print(width,'Tegenvoorstel om 10.30 uur',flush=True)
        submit(p,p.locator('#sheet [data-act^="desk22:edited:"]'),'7 jul · 09:00')
    else:
        tap(p,'desk22:open:free,p4yr7i7-0')
        expect(p.locator('#sheet')).to_contain_text('Fabian Kaiser')
        if p.locator('#ask17:visible').count():
            p.locator('#ask17').tap()
        if p.locator('[data-bid-step="talk"]:visible').count():
            p.locator('[data-bid-step="talk"]:visible').first.tap()
        tap(p,'playerTalk34:offer')
        expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
        if p.locator('#reviewTerms:visible').count():
            p.locator('#reviewTerms').tap()
        p.locator('#today14').check()
        print(width,'Contract om 09.00 uur',flush=True)
        submit(p,p.locator('#sheet [data-act^="desk22:send:"]'),'6 jul · 11:30')


if __name__=='__main__':
    print('ZIP',sha256(ZIP.read_bytes()).hexdigest(),flush=True)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        folder=Path(tmp)
        fixtures(ZIP,folder)
        opening(folder)
        for width in (320,390):
            for counter in (False,True):
                with install(browser,ZIP,touch=True) as page:
                    check(page,folder,width,counter)
        browser.close()
    print('OK')
