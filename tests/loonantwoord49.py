"""Heropen het tegenbod van een echte vrije speler in de offline ZIP en aanvaard het."""
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout
import json

def fixtures(folder):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_abroad:B,world_market:M}=await engine();
const id='p102v9jj-0',cid='c131',rival='c170',w=C.createWorld(cid,23901);
const p=w.free.find(x=>x.id===id),t=w.teams[cid],r=w.teams[rival];
w.day=2;t.cash=22000;
const q=B.contract42(w,t,null,p),offer={...B.contract42(w,r,null,p),weekly:55};
assert.ok(M.offer(w,'free',id,0,3,0,q.role,50,{...q.options20,sign28:q.fee},[cid,rival]));
assert.ok(M.hold28(w,r,{seller:null,p,fee:0,deal:offer},true,[cid,rival]));
M.settleOffers(w);M.resolve28(w);
const o=w.offers.find(x=>x.id===id);
assert.equal(o.state,'counter');
assert.ok(o.personal17>q.weekly);
writeFileSync(process.argv[1]+'/bod.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
writeFileSync(process.argv[1]+'/prijs.json',JSON.stringify({id,amount:Math.round(o.personal17*1000),cash:t.cash-q.fee,bonus:q.fee,other:r.cash,moves:w.moves}));
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})

def check(browser,folder):
    fixtures(folder)
    a=json.loads((folder/'prijs.json').read_text())
    pid=a['id']
    with install(browser,ZIP,touch=True)as page:
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.emulate_media(reduced_motion='reduce')
        page.on('dialog',lambda dialog:dialog.accept())
        load(page,folder/'bod.json.gz','Cádiz')
        tap(page,'tab:Menu')
        tap(page,'go15:Transfers:')
        if not page.locator('[data-act="accept:'+pid+'"]:visible').count():
            tap(page,'go15:Transfers:Tegenbod')
        card=page.locator('article.bid17').filter(has_text='Adrián Álvarez')
        expect(card).to_be_visible()
        label=card.inner_text()
        print(label[:420],flush=True)
        assert f"{a['amount']:,}".replace(',','.')in label
        assert '55.000' not in label and '317.000' not in label
        shots=DIST/'loonantwoord49'
        shots.mkdir(exist_ok=True)
        card.scroll_into_view_if_needed()
        layout(page,shots,'loonantwoord','article.bid17')
        card.locator('details.contractTotal > summary').first.tap()
        layout(page,None,'loonantwoord-open','article.bid17')
        tap(page,'accept:'+pid)
        tap(page,'tab:Overzicht')
        after=export(page,folder/'na.json.gz',download_timeout=90000)
        for t in (after,export(page,folder/'herhaald.json.gz',download_timeout=90000)):
            assert t['moves']==a['moves']+1
            assert not any(p['id']==pid for p in t['free'])
            clubs=t['teams']
            assert abs(clubs['c131']['cash']-a['cash'])<.00001
            assert clubs['c170']['cash']==a['other']
            p,=[p for c in clubs.values()for p in c['roster']if p['id']==pid]
            assert p['mood17']['club']=='c131'and round(p['week17']*1000)==a['amount']
            assert p['contract']==3 and p['terms20']['sign28']==a['bonus']
        assert not errors,errors
        print('OK tegenbod heropend, loon en eenmalige premie aangesloten op de spelstand',a)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright()as pw:
        browser=pw.chromium.launch(executable_path=which('chromium')or which('google-chrome'))
        try:check(browser,Path(folder).resolve())
        finally:browser.close()
