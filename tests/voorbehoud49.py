"""Eerst verkopen. Trek een aankoop zelf in vóór de verkoop binnenkomt."""
import os,json,gzip,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load

def check(browser,root):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',root)
    env={**os.environ,'SSL_SITE':str(root)}
    subprocess.run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_market:M}=await engine();
const w=oudeBeginstand(123),{c0:b,c1:s}=w.teams,p=s.roster.at(-1),price=2700;
b.cash=1000;s.cash=30000;
assert.ok(!M.offer(w,s.id,p.id,price));
assert.ok(M.offer(w,s.id,p.id,price,3,0,undefined,undefined,{dependent:true,today14:true}));
M.settleOffers(w);
assert.equal(w.offers[0].wait20,'Wacht op verkoop');
writeFileSync(process.argv[1]+'/bod.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
""",str(root)],check=True,env=env)
    prev=json.load(gzip.open(root/'bod.json.gz'))['w']
    offer,=prev['offers']
    with install(browser,ZIP,touch=True)as p:
        p.on('dialog',lambda a:a.accept())
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        load(p,root/'bod.json.gz','PSV')
        tap(p,'tab:Menu')
        tap(p,'go15:Transfers:')
        p.get_by_role('button',name='Verstuurd',exact=True).tap()
        card=p.locator('article.bid17:visible').filter(has_text=offer['name'])
        expect(card).to_contain_text('Wacht op verkoop')
        print(card.inner_text()[:305],flush=True)
        tap(p,'cancel:'+offer['id'])
        expect(card).to_have_count(0)
        tap(p,'tab:Overzicht')
        after=export(p,root/'na.json.gz',download_timeout=90000)
        assert not errors,errors
        assert after['moves']==prev['moves'] and not after['offers']
        assert after['bidLog'][0]['state']=='Ingetrokken'
        assert after['bidLog'][0]['name']==offer['name']
        for cid in ['c0','c1']:
            assert after['teams'][cid]['cash']==prev['teams'][cid]['cash']
    subprocess.run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_market:M,world_deals:D,world_incoming:I}=await engine();
const read=file=>JSON.parse(gunzipSync(readFileSync(process.argv[1]+'/'+file+'.json.gz'))).w;
const start=read('bod'),offer=start.offers[0];
for(const w of [start,read('na')]){
 const keep=w===start,{c0:b,c1:s}=w.teams,reserve=b.roster[5],sale=9800;
 const deal=D.aiDeal(w,s,reserve,b,sale);
 assert.ok(deal);
 I.submit28(w,s,{seller:b,p:reserve,fee:sale,deal});
 assert.ok(I.acceptInterest(w));
 assert.equal(b.cash,10800);
 for(w.day=1;w.day<=offer.expires+1;w.day++)M.settleOffers(w);
 assert.equal(b.roster.some(x=>x.id===offer.id),keep);
 assert.equal(s.roster.some(x=>x.id===offer.id),!keep);
 assert.equal(b.cash,10800-(keep?offer.bid+offer.signing:0));
 assert.equal(w.moves,keep?2:1);
 console.log(keep?'Aangehouden':'Ingetrokken',offer.name,w.moves,b.cash);
}
""",str(root)],check=True,env=env)
if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright()as pw:
        browser=pw.chromium.launch(executable_path=which('chromium')or which('google-chrome'))
        try:check(browser,Path(folder).resolve())
        finally:browser.close()
