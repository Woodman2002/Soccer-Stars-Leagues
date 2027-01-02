"""Ontvangen koopbod met voorbehoud, zonder en met dekking bij de koper."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap

def check(browser,tmp):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {gzipSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_market:M,world_deals:D}=await engine();
const w=oudeBeginstand(123),{c0:b,c1:s}=w.teams,p=s.roster.at(-1),q=b.roster[5];
b.cash=14000;s.cash=1000;
assert.ok(M.offer(w,s.id,p.id,2700));
const r={checkSale49:true};
assert.equal(D.aiDeal(w,s,q,b,2200,0,{},2200,null,r),null);
M.awaitSale49(w,s,{seller:b,p:q,fee:2200,deal:r.draft49});
const save=name=>writeFileSync(process.argv[1]+'/'+name+'.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
save('open');
M.settleOffers(w);assert.ok(M.saleQuote(w,q.id));save('betaalbaar');
""",str(tmp)],check=True)
    for paid in (False,True):
        with install(browser,ZIP,touch=True)as p:
            load(p,tmp/('betaalbaar.json.gz' if paid else 'open.json.gz'))
            tap(p,'tab:Transfers')
            tap(p,'go15:Transfers:Ontvangen')
            card=p.locator('section.panel:has(#incomingShare49)')
            accept=card.locator('[data-act=acceptincoming]')
            expect(card).to_contain_text('Bod onder voorbehoud')
            expect(card.locator('[data-act=declineincoming]')).to_be_enabled()
            for width in (320,412,760):
                p.set_viewport_size(dict(width=width,height=660))
                assert card.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
            if paid:
                expect(accept).to_be_enabled()
                expect(card.locator('#netBid14')).to_contain_text('Betaling direct na akkoord')
                tap(p,'acceptincoming')
                expect(p.locator('#sheet')).to_contain_text('€ 2.200.000')
                tap(p,'approveSale49')
            else:
                expect(accept).to_be_disabled()
                expect(card.locator('#netBid14')).to_contain_text('De koper kan nu nog niet betalen')
                tap(p,'declineincoming')
            expect(card).to_have_count(0)
            print('Verkoop bij voldoende geld' if paid else 'Voorwaardelijk bod afgewezen',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright()as pw:
        browser=pw.chromium.launch(executable_path=which('chromium')or which('google-chrome'))
        try:check(browser,Path(folder))
        finally:browser.close()

