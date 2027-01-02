"""Controleer vrije spelers en hun eerdere contract op de echte carrièrepagina's."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import tap,load
from scouting49 import goto
from scoutkaart49 import measure,find

def make(folder,archive):
    with ZipFile(archive) as z:
        z.extract("world/game-worker.js",folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {summer} from './tests/voorcontractpad.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M}=await engine();
const w=C.createWorld('c0',23901);
w.day=172;
let i=0;
for(const t of Object.values(w.teams)){
 if(t.id===w.club)continue;
 for(const p of t.roster){
  if(p.contract!==1||p.loan||p.coverSlot!=null)continue;
  if(++i%5===0){
   p.mood17.request='Transfer';
   p.mood17.departure42={status:'open',request:'Transfer',cause:'Speeltijd',noRenew:true,from:1,day:158};
  }
 }
 M.finalReview42(w,t);
}
summer(w);
const result=[];
for(const kind of ['talks49','request49','clubChoice49','refusedRole','noDeal']){
 const p=w.free.find(p=>p.prior20?.year===1&&w.teams[p.prior20.club]&&
  p.prior20.exit42===(kind==='refusedRole'?'talks49':kind)&&
  w.free.filter(q=>q.name===p.name).length===1&&!result.some(r=>r.id===p.id));
 assert.ok(p,kind);
 const event=p.life20.events.findLast(e=>e[0]===1&&e[2]==='Contract afgelopen');
 assert.equal(event[6],p.prior20.exit42);
 // Imitate a pre-update annotation and a case with no surviving reason.
 if(kind==='refusedRole')event[6]=p.prior20.exit42=kind;
 if(kind==='noDeal'){event.length=6;delete p.prior20.exit42}
 result.push({kind,id:p.id,name:p.name,club:w.teams[p.prior20.club].name});
}
writeFileSync(process.argv[1]+'/wereld.json',JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify(result));
""",str(folder)],text=True,env={**environ,'SSL_SITE':str(folder)}))

def inspect(browser,archive,folder,shots):
    cases=make(folder,archive)
    print(cases,flush=True)
    with install(browser,archive,touch=True) as p:
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'wereld.json')
        goto(p,'Zoeken')
        dialog=p.locator('#sheet')
        for r in cases:
            find(p,r['name'])
            tap(p,'bid:free:'+r['id'])
            expect(dialog).to_contain_text(r['club'])
            expect(dialog).to_contain_text('Vrij sinds het einde van seizoen 1')
            detail=dialog.locator('.freeCard49')
            if r['kind']=='talks49':
                dialog.locator('#skip17').tap()
                print('Afwijzing',dialog.locator('#agentQuote').inner_text(),flush=True)
                expect(dialog.locator('#shortDraft49')).to_be_visible()
                expect(dialog.locator('#deallength')).to_have_value('3')
                expect(dialog.locator('[data-act^="makebid:"]')).to_be_disabled()
                wage=dialog.locator('#weekly17').input_value()
                dialog.locator('#shortDraft49').tap()
                expect(dialog.locator('#deallength')).to_have_value('1')
                expect(dialog.locator('#weekly17')).to_have_value(wage)
                expect(dialog.locator('#agentQuote')).to_contain_text('Looneis per week')
                expect(dialog.locator('#shortDraft49')).to_have_count(0)
                dialog.locator('#deallength').select_option('3')
                expect(dialog.locator('#shortDraft49')).to_be_visible()
                dialog.locator('.bidBack49 button').tap()
            detail.locator('summary').tap()
            expected={'talks49':'De club onderzocht een verlenging. Er kwam geen akkoord.',
                      'request49':'Hij vroeg om een transfer en wilde niet verlengen.',
                      'clubChoice49':'De club besloot geen nieuw contract aan te bieden.',
                      'refusedRole':'Zijn contract liep af zonder nieuw akkoord.',
                      'noDeal':'Zijn contract liep af. Verdere reden onbekend.'}[r['kind']]
            expect(detail).to_contain_text(expected)
            print(r['kind'],detail.inner_text(),flush=True)
            measure(p,'vrij-'+r['kind'],'#sheet',shots,'.freeCard49')
            tap(p,'story20:'+r['id']+':clubs')
            measure(p,'loopbaan-'+r['kind'],'.story26',shots)
            event=p.locator('#part26 .deal26').filter(has_text='Contract afgelopen')
            expect(event).to_have_count(2)
            shown=p.locator('#part26 .deal26:visible').filter(has_text='Contract afgelopen')
            expect(shown).to_have_count(1)
            expect(shown).to_contain_text(r['club'])
            p.locator('#part26 summary').filter(has_text='Tijdlijn').tap()
            expect(shown).to_have_count(2)
            assert shown.nth(0).inner_text()==shown.nth(1).inner_text()
            expect(shown.nth(1)).to_contain_text(expected if r['kind']!='noDeal' else 'Reden onbekend.')
            p.locator('#part26 summary').filter(has_text='Tijdlijn').tap()
            print(shown.inner_text(),flush=True)
            measure(p,'slot-'+r['kind'],'.story26',shots,'#part26 .deal26:visible')
            tap(p,'close')
        assert not errors,errors

if __name__=='__main__':
    a=ArgumentParser()
    a.add_argument('--archive',type=Path,default=ZIP)
    a.add_argument('--shots',type=Path)
    opt=a.parse_args()
    with TemporaryDirectory() as d,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:inspect(browser,opt.archive,Path(d),opt.shots)
        finally:browser.close()
