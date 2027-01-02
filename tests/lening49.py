"""Drie kredietaanvragen bij Sparta met de eerdere en de huidige openingskas."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,export
from facilities import tap,load
from beslisagenda import layout
from media44 import euros,amount_row

def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {voorKasduur49} from './tests/startkas49.mjs';
import assert from 'node:assert/strict';
import {writeFileSync as file} from 'node:fs';
const {world_career:C,world_finance:F,world_deals:D}=await engine();
const rows={};
for(const mode of ['vandaag','eerder']){
 const w=mode==='vandaag'?C.createWorld('c9',23901):voorKasduur49(C,F,'c9');
 const t=w.teams.c9;
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1');
 D.tradeOwner21(w,t,51,price);
 assert.ok(F.human9(w,t));
 w.day=3;
 assert.equal(t.cash,mode==='vandaag'?653.782:-34.283);
 const before=JSON.stringify(w);
 rows[mode]=[29,41,50].map(n=>F.loanQuote44(w,t,n));
 assert.equal(before,JSON.stringify(w));
 file(process.argv[1]+'/'+mode+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
console.log(JSON.stringify(rows));
""",str(folder)],text=True,env={**environ,'SSL_SITE':str(folder)}))

def run(browser,archive,folder,shots,baseline):
    cases=fixtures(archive,folder)
    for mode,quotes in cases.items():
        with install(browser,archive,touch=True) as page:
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.emulate_media(reduced_motion='reduce')
            page.set_viewport_size(dict(width=320,height=660))
            load(page,folder/(mode+'.json'),'Sparta')
            page.set_default_timeout(30000)
            tap(page,'tab:Menu')
            tap(page,'go15:Geld:')
            section=page.locator('#loanEntry44')
            if section.get_attribute('open') is None:section.locator('summary').first.tap()
            for n,q in zip((29,41,50),quotes):
                entry=page.locator('#biz9loan')
                entry.fill(str(n*1000))
                tap(page,'fund9')
                modal=page.locator('#sheet[open]')
                print(mode,n,modal.inner_text()[:420],flush=True)
                name=mode+'-'+str(n)
                scope='#sheet .bank10'
                layout(page,shots,name,scope,baseline)
                if q['refusal']:
                    expect(modal.locator('[data-act^="fund9:confirm:"]')).to_have_count(0)
                    if not baseline:
                        date,missing={29:('8 jul 2026',11228),41:('12 jul 2026',7152)}[n]
                        expect(modal.locator('#loanRefused44')).to_contain_text(date)
                        expect(modal).to_contain_text(euros(missing))
                else:
                    expect(modal.locator('[data-act^="fund9:confirm:"]')).to_be_enabled()
                    if not baseline:
                        expect(modal).to_contain_text('24 dec 2026')
                        amount_row(modal,'Kas na opname',(653782 if mode=='vandaag' else -34283)+n*1000)
                        amount_row(modal,'Totaal terug te betalen',n*1000+{29:4867,41:7331,50:9412}[n])
                    if n==50 and mode=='eerder':
                        expect(modal.locator('#loanPeak44')).to_contain_text(euros(15966))
                        if not baseline:expect(modal.locator('#loanPeak44')).to_contain_text('22 jul 2026')
                    modal.locator('.bankCalendar10 summary').tap()
                    rows=modal.locator('.bankRow10')
                    expect(rows).to_have_count(q['term'])
                    for i,a in enumerate(q['schedule']):
                        r=rows.nth(i)
                        expect(r.locator('strong')).to_have_text(euros(round((a['due']+a['interest'])*1000)))
                        expect(r).to_contain_text(euros(a['closing']*1000))
                        if not baseline:expect(r).to_contain_text('24 dec '+str(2026+i))
                    if n==50:
                        modal.locator('.loanMath44 summary').tap()
                        layout(page,shots,'schema-'+mode,scope,baseline)
                if n!=50 or baseline:
                    tap(page,'close')
                    continue
                tap(page,'fund9:confirm:50')
                tap(page,'tab:Overzicht')
                saved=export(page,folder/(mode+'.gz'))
                t=saved['teams']['c9']
                assert t['cash']==(703.782 if mode=='vandaag' else 15.717),t['cash']
                assert t['debt20']==50 and t['flows']['principal20']==50
                print('Eén boeking',t['cash'],t['debt20'],flush=True)
            assert not errors,errors

if __name__=='__main__':
    a=ArgumentParser()
    a.add_argument('--archive',type=Path,default=ZIP)
    a.add_argument('--shots',type=Path)
    a.add_argument('--baseline',action='store_true')
    opt=a.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as d,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:run(browser,opt.archive,Path(d),opt.shots,opt.baseline)
        finally:browser.close()
