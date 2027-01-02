"""S-035 en S-036 op de uitgepakte offline ZIP en op de werkelijke spelkalender."""
from pathlib import Path
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import check_output
from zipfile import ZipFile
from argparse import ArgumentParser
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from cijfers49 import check

def worker(folder,initial=None):
    if initial:
        (folder/'gepland.json').write_text(json.dumps(initial))
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_training:T,world_deals:D}=await engine();
const folder=process.argv[1],apply=process.argv[2]==='yes';
const w=apply?JSON.parse(readFileSync(folder+'/gepland.json')):oudeBeginstand(23901);
const t=w.teams.c0,p=t.roster[3],a=t.roster[0];
if(!apply){
 w.day=2;
 T.health21.injury(w,a,{days:120,kind:'Peesletsel'},t,'Training');
 a.fit=65;
 D.cycle12(w,p);
 console.log(JSON.stringify({cash:t.cash,id:p.id,fee:T.trainingFee(p),player:p.name}));
}else{
 const plan=w.training;
 assert.equal(plan.id,p.id);assert.equal(plan.slots49,'-+-++++');
 C.advance(w,{until:31,arrive:31,stop:false});
 assert.equal(w.day,31);assert.equal(w.training,null);
 const result=p.life20.block24;
 assert.equal(result.paid49,plan.paid49);
 assert.equal(result.slots49[0],'o');
 assert.equal(result.slots49[2],'o');
 assert.equal(result.slots49[5],'w');
 assert.equal(p.growth12.extra[1],result.sessions);
 const slots=result.slots49;
 assert.equal(slots.split('g').length-1,result.sessions);
 console.log(JSON.stringify({result,now:t.roster.findIndex(q=>q.id===p.id),base:p.growth12.base,
  replaced:p.growth12.replaced49,work:p.growth12.work42,news:w.news.find(n=>n.msg.includes('Trainingsrapport'))}));
}
writeFileSync(folder+'/dag.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder),'yes' if initial else 'no'],env={**environ,'SSL_SITE':str(folder)}))

def trial(browser,archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    z=worker(folder)
    with install(browser,archive,touch=True) as p:
        load(p,folder/'dag.json')
        tap(p,'tab:Selectie')
        tap(p,'go15:Selectie:Fitheid')
        tap(p,'player:0:Fitheid')
        expect(p.locator('.nextFit49')).to_contain_text('Waarschijnlijk nog geblesseerd')
        expect(p.locator('.care12')).to_contain_text('rentree tussen')
        expect(p.locator('.injury12')).to_contain_text('Peesletsel')
        print('Medisch advies',p.locator('.care12').inner_text(),flush=True)
        check(p,'.care12','zorg')
        tap(p,'close')
        tap(p,'go15:Selectie:Groei')
        tap(p,'player:3:Groei')
        expect(p.locator('.slots49 input')).to_have_count(7)
        expect(p.locator('.dose49')).to_contain_text('7 sessies gepland')
        expect(p.locator('.dose49')).to_contain_text('1 lijkt te vervallen')
        block=p.locator('#pd12-Groei .manage15').filter(has=p.locator('#trainattr'))
        expect(block.locator('.blockPrice49')).to_contain_text('Vier weken')
        fee='€ '+f"{round(1000*z['fee']):,}".replace(',','.')
        expect(block.locator('.blockPrice49')).to_contain_text(fee)
        book=block.locator('.blockBook49')
        expect(book).to_contain_text(fee)
        more=block.locator('summary').filter(has_text='Belasting en resultaat')
        more.tap()
        expect(block.get_by_text('De staf rekent',exact=False)).to_be_visible()
        check(p,'#pd12-Groei .manage15','belasting')
        more.tap()
        forecast=p.locator('.yield49')
        expect(forecast).to_contain_text('6 vrije sessies')
        expect(forecast).to_contain_text('precisie')
        print('Raming',forecast.inner_text(),flush=True)
        p.select_option('#trainattr','power')
        expect(forecast).to_contain_text('schotkracht')
        p.select_option('#trainattr','aim')
        days=p.locator('.slots49 input')
        for day in [0,1,2,3,4,6]:days.nth(day).tap()
        expect(forecast).to_contain_text('waarschijnlijk niet trainen')
        expect(book).to_be_enabled()
        days.nth(5).tap()
        expect(book).to_be_disabled()
        expect(forecast).to_contain_text('Kies minstens één dag')
        days.nth(6).tap()
        expect(book).to_be_enabled()
        expect(forecast).to_contain_text('1 vrije sessie ')
        for day in range(6):days.nth(day).tap()
        p.locator('[data-dose49="0"]').tap()
        expect(forecast).to_contain_text('5 vrije sessies')
        expect(p.locator('.dose49')).to_contain_text('6 sessies gepland')
        check(p,'#pd12-Groei .manage15','rooster')
        tap(p,'train:3')
        tap(p,'player:3:Groei')
        expect(p.locator('[data-dose49="0"]')).not_to_be_checked()
        expect(p.locator('.blockPrice49')).to_contain_text('Betaald '+fee)
        for day in range(1,7):days.nth(day).tap()
        expect(p.locator('.dose49')).to_contain_text('Geen extra sessies gepland')
        expect(p.locator('.blockBook49')).to_be_enabled()
        tap(p,'train:3:dose')
        tap(p,'player:3:Groei')
        expect(p.locator('.slots49 input:checked')).to_have_count(0)
        for day in [1,3,4,5,6]:days.nth(day).tap()
        tap(p,'train:3:dose')
        tap(p,'tab:Overzicht')
        save=export(p,folder/'export.gz')
        assert save['training']['slots49']=='-+-++++'
        assert abs(save['teams']['c0']['cash']-(z['cash']-z['fee']))<.00001
        print('Twee data vrijgemaakt, één betaling',z,save['training'],flush=True)
    outcome=worker(folder,save)
    print('Na dag 30',outcome,flush=True)
    with install(browser,archive,touch=True) as p:
        load(p,folder/'dag.json')
        tap(p,'tab:Selectie')
        tap(p,'go15:Selectie:Groei')
        tap(p,'player:'+str(outcome['now'])+':Groei')
        expect(p.locator('.growth12')).to_contain_text('vervangen door gerichte training')
        p.locator('summary').filter(has_text='Laatste rapport').tap()
        report=p.locator('.slots49:visible').first
        expect(report).to_contain_text('op dezelfde of de volgende dag')
        expect(report).to_contain_text('Extra sessie overgeslagen')
        expect(report).to_contain_text('Getraind')
        check(p,'#pd12-Groei .manage15','rapport')
        print('Na herladen',report.inner_text(),flush=True)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('archive',nargs='?',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:trial(browser,opt.archive,Path(temp))
        finally:browser.close()
