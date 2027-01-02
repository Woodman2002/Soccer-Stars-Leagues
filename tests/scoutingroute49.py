"""S-047 t/m S-049 vanaf de offline ZIP en het echte kalenderpad van de worker."""
from argparse import ArgumentParser
from pathlib import Path
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import check_output
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from scouting49 import fixture,goto

def advance(folder,w,watch=None):
    (folder/'gepland.json').write_text(json.dumps(w))
    # First find a real sale. Then replay from a pre-transfer export with
    # that player's own entry on the human manager's shortlist.
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,talent29:T}=await engine();
const folder=process.argv[1],id=process.argv[2],w=JSON.parse(readFileSync(folder+'/gepland.json'));
const start=structuredClone(w),due=w.scout.due,fee=w.scout.price29;
assert.equal(T.orders42(w).length,1);
C.advance(w,{until:due,arrive:due,stop:false});
assert.equal(w.day,due);assert.equal(T.orders42(w).length,0);
assert.equal(w.teams[w.club].flows.missions29,fee);
assert.equal(w.reports15.length,1);
const sale=w.deals.find(d=>(!id||id===d.id)&&d.to!==d.from&&d.fee>0&&!d.type.includes('Huur')&&
 d.from!==w.club&&d.to!==w.club&&w.teams[d.from]&&w.teams[d.to]&&
 T.sourceOf(start,d.id).t?.id===d.from&&T.sourceOf(w,d.id).t?.id===d.to&&!T.sourceOf(w,d.id).p.loan);
assert.ok(sale);
if(id)assert.equal(w.watchlist.filter(x=>x.id===id).length,1);
const report=w.reports15[0],player=report.rows.find(row=>T.sourceOf(w,row.id).t?.id===row.owner);
writeFileSync(folder+'/gereed.json',JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify({due,fee,count:report.rows.length,player,sale,club:w.teams[sale.to].name}));
""",str(folder),watch or ''],env={**environ,'SSL_SITE':str(folder)}))

def trial(browser,archive,folder):
    fixture(folder,archive)
    with install(browser,archive,touch=True) as p:
        load(p,folder/'nieuw.json')
        p.set_default_timeout(30000)
        tap(p,'tab:Transfers')
        tap(p,'go15:Transfers:Rapporten')
        tap(p,'scout')
        p.select_option('#scope','Nederland')
        p.select_option('#attr','aim')
        tap(p,'sendscout')
        expect(p.locator('.ongoing49')).to_have_count(1)
        goto(p,'Rapporten')
        expect(p.locator('.ongoing49')).to_have_count(1)
        tap(p,'tab:Overzicht')
        first=advance(folder,export(p,folder/'gepland.gz'))
        print('Voorspelronde in controlekopie',first,flush=True)
        s=first['sale']
        goto(p,'Zoeken')
        p.locator('.find20 > summary').tap()
        p.fill('[data-find20="text"]',s['name'])
        tap(p,'applyFind49')
        key=s['from']+':'+s['id']
        tap(p,'bid:'+key)
        tap(p,'watch:'+key)
        if p.locator('#sheet[open]').count():tap(p,'close')
        tap(p,'tab:Overzicht')
        result=advance(folder,export(p,folder/'gevolgd.gz'),s['id'])
        # Following a contact can extend the seller's consideration period.
        # Reopen the player at the actual new employer on the replayed timeline.
        assert result['sale']['id']==s['id'] and result['sale']['from']==s['from']
        s=result['sale']
        print('Bewaarde speler en onderzoek op de kalender',result,flush=True)
    with install(browser,archive,touch=True) as page:
        load(page,folder/'gereed.json')
        page.set_default_timeout(30000)
        tap(page,'tab:Transfers')
        tap(page,'go15:Transfers:Scouting')
        expect(page.locator('.ongoing49')).to_have_count(0)
        expect(page.locator('.bar15')).to_contain_text('PSV')
        target=result['player']
        tap(page,'bid:'+target['owner']+':'+target['id'])
        expect(page.locator('#sheet')).to_contain_text(target['name'])
        expect(page.locator('.observed49')).to_contain_text('Zoekgebied')
        tap(page,'close')
        tap(page,'go15:Transfers:Shortlist')
        key='bid:'+s['to']+':'+s['id']
        expect(page.locator('[data-act="'+key+'"]')).to_contain_text(result['club'])
        tap(page,key)
        expect(page.locator('#sheet')).to_contain_text(result['club'])
        expect(page.locator('#sheet')).to_contain_text(s['name'])
        print('Rapport en verkochte speler via het juiste kantoor geopend',flush=True)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('archive',nargs='?',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:trial(browser,opt.archive,Path(temp))
        finally:browser.close()
