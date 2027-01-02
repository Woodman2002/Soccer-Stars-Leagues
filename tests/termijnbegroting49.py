"""Controleer de begrotingswaarschuwing en werkelijke bedragen in de offline Pages-ZIP."""
from pathlib import Path
from hashlib import sha256
from os import environ
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import install,load,tap,DIST,ZIP


def scenario(folder):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',folder)
    name=check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F}=await engine();
const sample=C.createWorld('c31',23901);
for(const debt of [0,2400]){
 const w=structuredClone(sample),t=w.teams.c31;
 t.debt20=debt;
 for(const p of t.roster){p.contract=2;p.week17=.1;delete p.terms20}
 if(!debt){
  const first=t.roster[0];
  first.week17=Math.round(2000*F.wagePlan10(w,t).next/52)/1000;
  first.contract=3;
 }
 t.cash=10000;
 const quote=()=>F.commitment42(w,t);
 t.cash=F.round9(t.cash-quote().rows[2].cash-100);
 const plan=quote();
 assert.ok(plan.rows[1].cash>0);
 assert.equal(plan.rows[2].cash,-100);
 assert.match(plan.warning,/seizoen 3/);
 writeFileSync(process.argv[1]+'/'+debt+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
console.log(sample.teams.c31.name);
""",str(folder)],env={**environ,'SSL_SITE':str(folder)}).decode().strip()
    return name


def trial(browser,folder,name,debt):
    with install(browser,ZIP,touch=True)as page:
        load(page,folder/f'{debt}.json',name)
        page.set_default_timeout(45000)
        tap(page,'tab:Menu')
        tap(page,'go15:Geld:')
        page.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
        expect(page.locator('body')).to_contain_text('In seizoen 3 dreigt een tekort bij het betalen van bestaande verplichtingen.')
        page.locator('summary').filter(has_text='Meerjarenbegroting').first.tap()
        sheet=page.locator('summary').filter(has_text='S3 ·').filter(has_text='lasten').first
        sheet.tap()
        details=sheet.locator('..')
        expect(details).to_contain_text('Verwachte kas zonder nieuwe deals')
        expect(details).to_contain_text('100.000')
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
            assert not details.evaluate("e=>[e,...e.querySelectorAll('p,summary,div')].some(s=>s.clientWidth&&s.scrollWidth>s.clientWidth+1)")
            text=' '.join(details.inner_text().split())
            assert 'Verwachte kas zonder nieuwe deals −€ 100.000'in text,text
            assert 'NaN'not in text and 'undefined'not in text
        print(name,debt,text.split('Kas bij tegenvallers')[0],flush=True)


if __name__=='__main__':
    print(sha256(ZIP.read_bytes()).hexdigest(),flush=True)
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        path=Path(folder).resolve()
        name=scenario(path)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for debt in [0,2400]:trial(browser,path,name,debt)
        finally:browser.close()
