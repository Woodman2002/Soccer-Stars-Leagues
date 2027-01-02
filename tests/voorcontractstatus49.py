"""12-38. Is een speler na faillissement van zijn oude club werkelijk beschikbaar?"""
from argparse import ArgumentParser
import gzip
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap
from historie49 import open_file
from favorieten49 import open_pins
from voorstel import role
from beslisagenda import layout


def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {signed,bankruptcy} from './tests/voorcontractpad.mjs';
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_deals:D,world_licence:V,world_market:M}=await engine();
const save=(key,w)=>writeFileSync(process.argv[1]+'/'+key+'.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
const {w,s,t,p}=signed(true,'c23');
const owner=w.teams.c16;
owner.owner20='Consortium';
const price=D.shareQuote22(w,owner,51).ask;
D.payPrivate21(w,price+6500,'Loopbaan','c1');
D.tradeOwner21(w,owner,51,price);
assert.equal(w.owner21.active,owner.id);
bankruptcy(w,s);
assert.ok(M.agreement14(w,p));
save('gebonden',w);
t.cash=-1e7;
for(const day of [112,119,126]){w.day=day;V.distress22(w)}
assert.ok(t.insolvent22&&!M.agreement14(w,p));
save('vrij',w);
const buyer=signed(true);
bankruptcy(buyer.w,buyer.s);
save('koper',buyer.w);
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def money(n):
    return f'{round(n*1000):,}'.replace(',','.')


def inspect(page,folder,key,shots):
    def source(name):
        return json.loads(gzip.decompress((folder/(name+'.json.gz')).read_bytes()))['w']
    w=source(key)
    deal,=source('gebonden')['summer42']
    ref,name=deal['id'],deal['name']
    marker='Voorcontract getekend'
    free=key=='vrij'
    buyer=key=='koper'
    bid='bid:free:'+ref
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(30000)
    page.emulate_media(reduced_motion='reduce')
    page.set_viewport_size(dict(width=390,height=844))
    open_file(page,folder/(key+'.json.gz'))
    sheet=page.locator('#sheet')
    if buyer:
        own,=w['summer42']
        assert own['to']==w['club'] and own['id']==ref
        tap(page,'tab:Menu')
        tap(page,'go15:Transfers:')
        agreement=page.locator('article.bid17').filter(has_text=name)
        for text in ['getekend','Vorige club failliet','Gil Vicente',money(own['weekly']),money(own['signing'])+' tekengeld betaald']:
            expect(agreement).to_contain_text(text)
        tap(page,bid)
        expect(sheet).to_contain_text('volgend seizoen aan bij Manchester City')
        expect(sheet.locator('[data-act^="makebid:"]')).to_have_count(0)
        tap(page,'close')
        role(page,'Selectie','Contracten')
        detail=page.locator('.sqForward14').filter(has_text=name)
        detail.locator('summary').tap()
        expect(detail).to_contain_text('Vorige club failliet')
        expect(detail).to_contain_text(money(own['weekly']))
    else:
        role(page,'Wereld','Spelers')
        page.locator('#query20').fill(name)
        tap(page,'query20')
        story='story20:'+ref
        expect(page.locator('[data-act="'+story+'"]')).to_contain_text('Transfervrij' if free else marker)
        tap(page,story)
        sheet.locator('.passport26 summary').tap()
        text=sheet.inner_text()
        assert ('Beschikbaar op de vrije markt' in text)==free,text
        assert ('Transfervrij' in text)==free,text
        assert ('Contract\nVrij' in text)==free,text
        assert ('volgend seizoen aan bij Manchester City' in text)!=free,text
        if not free:
            tap(page,'pin49:player:'+ref)
            if shots:
                shots.mkdir(exist_ok=True,parents=True)
                page.screenshot(path=shots/'voorcontract.png')
        sheet.locator('[data-part26="2"]').tap()
        sheet.locator('#part26 summary').filter(has_text='Tijdlijn').tap()
        text=sheet.inner_text()
        assert 'Voorcontract blijft geldig' in text
        assert ('Faillissement nieuwe werkgever' in text)==free,text
        assert money(deal['weekly']) not in text and money(deal['signing']) not in text
        if not free:layout(page,None,key,'.story26')
        tap(page,bid)
        text=sheet.inner_text()
        assert ('Contract\nVrij' in text)==free
        assert ('De overstap ligt al vast' in text)!=free
        if not free:
            assert 'Transfervrij' not in text and money(deal['weekly']) not in text
            expect(sheet.locator('[data-act^="makebid:"],#weekly17,[data-act^="pre42:"]')).to_have_count(0)
            tap(page,'watch:free:'+ref)
            expect(sheet.locator('.wish344')).to_have_attribute('aria-pressed','true')
            tap(page,'close')
            expect(open_pins(page)).to_contain_text(marker)
            tap(page,'go15:Scout:')
            tap(page,'go15:Scout:Shortlist')
            row=page.locator('[data-act="'+bid+'"]')
            expect(row).to_contain_text('Vastgelegd')
            expect(row).not_to_contain_text('Transfervrij')
        else:
            expect(sheet.locator('#weekly17')).to_have_count(1)
            tap(page,'close')
        tap(page,'tab:Menu')
        tap(page,'go15:Scout:')
        tap(page,'go15:Scout:Zoeken')
        page.locator('[data-find20="text"]').fill(name)
        tap(page,'find20')
        row=page.locator('.searchList49 [data-act="'+bid+'"]')
        expect(row).to_contain_text('Transfervrij' if free else marker)
        page.locator('.find20 > summary').tap()
        page.select_option('[data-find20="status"]','Vrij')
        tap(page,'applyFind49')
        expect(row).to_have_count(int(free))
        tap(page,'tab:Menu')
        tap(page,'go15:Eigendom:')
        tap(page,'go15:Eigendom:Spelers')
        tap(page,'desk22:filter:free')
        page.locator('#search22').fill(name)
        tap(page,'desk22:search')
        expect(page.locator('[data-act="desk22:open:free,'+ref+'"]')).to_have_count(int(free))
    tap(page,'tab:Overzicht')
    def check(v):
        assert v['summer42']==w['summer42']
        assert len([p for p in v['free'] if p['id']==ref])==1
        for club in [w['club'],'c16',deal['to']]:
            assert v['teams'][club]['cash']==w['teams'][club]['cash']
            assert all(p['id']!=ref for p in v['teams'][club]['roster'])
    saved=export(page,folder/'na.gz')
    check(saved)
    assert page.reload().from_service_worker
    tap(page,'load:'+saved['id'])
    check(export(page,folder/'opnieuw.gz'))
    assert not errors,errors
    print(key,name,'opnieuw gecontroleerd na offline herstart',flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--zip',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    arg=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        d=Path(temp)
        prepare(arg.zip,d)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in ['gebonden','vrij','koper']:
                with install(browser,arg.zip,touch=True) as page:inspect(page,d,case,arg.shots)
        finally:browser.close()
