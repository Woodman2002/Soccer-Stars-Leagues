"""S-031, S-037 en oude meetgaten in een offline Pages-kopie. Situatie 23901."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap,load
from cijfers49 import check

def prepare(folder,old=None):
    if old:(folder/'export.json').write_text(json.dumps(old))
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const folder=process.argv[1],apply=process.argv[2]==='yes';
const w=apply?JSON.parse(readFileSync(folder+'/export.json')):oudeBeginstand(23901);
const t=w.teams.c0,p=t.roster[8],x=t.roster[5];
if(!apply){
 w.day=1;C.academy14.open(w);
 const back=t.roster[4];
 D.log20(w,back,'Terug na huur',t.id,0,'c157');
 back.life20.events.at(-1)[6]=[62,55.6875,90,0,'normal',0,null];
 D.relations21.day(w);assert.equal(back.rel21.ask,'return34');
 D.relations21.request(w,t,p,'minutes');
 assert.equal(p.rel21.ask,'minutes');
 const row=(c,m,a)=>[1,c,'*',0,1,0,0,m,a,1,1,0,0,0,0,0,0,0,0];
 x.usage14={rows:[row('c1',87,120),row(t.id,30,90)],recent:[]};
 Object.assign(x.life20,{gp:2,min:117,goals:0,years:[[1,'c1',77,1,87,0],[1,t.id,77,1,30,0]]});
 const y=t.roster[6];
 Object.assign(y.life20,{gp:1,min:40,goals:0,years:[[1,t.id,77,1,40,0]],detail21:[[1,t.id,'league/Nederland/0',1,1,400,...Array(31).fill(0)]]});
 const z=t.roster[7];
 z.usage14={rows:[row(t.id,0,0)],recent:[]};z.usage14.rows[0][4]=z.usage14.rows[0][10]=0;z.usage14.rows[0][11]=1;
 const r=w.teams.c1.roster.pop();
 Object.assign(r.life20,{years:[[1,'oud49',71,1,null,0]],gp:1,min:null,events:[[1,0,'Contract afgelopen','oud49',0,'']]});
 (w.defunct22??={}).oud49={name:'Oude vereniging',country:'Nederland'};
 D.retire20(w,r,{...t,id:'oud49'});
 console.log(JSON.stringify({name:p.name,id:p.id,back:back.id,ret:r.id,leader:x.id,school:t.intake14.players[0]?.id}));
}else{
 const goal=p.mood17.promise20.goal;
 C.advance(w,{until:8,arrive:8,stop:false});
 assert.equal(w.day,8);assert.equal(p.mood17.promise20.goal,goal);
 console.log(JSON.stringify({id:p.id,goal,day:w.day,pact:p.mood17.promise20}));
}
writeFileSync(folder+'/stand.json',JSON.stringify({format:'ssl-backup-1',w}));
""",folder,'yes' if old else 'no'],env={**environ,'SSL_SITE':str(folder)}))

def trial(browser,archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    z=prepare(folder)
    with install(browser,archive,touch=True) as page:
        page.emulate_media(reduced_motion='reduce')
        load(page,folder/'stand.json')
        tap(page,'tab:Selectie')
        tap(page,'go15:Selectie:Prestaties')
        sheet=page.locator('#pd12-Speeltijd')
        for index,text in [(5,'117 / 210 min · 56%'),(6,'40 / – min · –'),(7,'0 / 0 min · –')]:
            tap(page,'player:'+str(index)+':Speeltijd')
            expect(sheet).to_contain_text(text)
            if index==5:
                sheet.locator('summary').filter(has_text='Alle clubs dit seizoen').tap()
                expect(sheet).to_contain_text('30 / 90 min · 33%')
                expect(sheet).to_contain_text('Feyenoord')
                check(page,'#pd12-Speeltijd','inzet')
            if index==6:expect(sheet).to_contain_text('niet volledig bijgehouden')
            if index==7:expect(sheet).to_contain_text('Geen beschikbare minuten')
            print('Inzet',index,sheet.inner_text()[:305],flush=True)
            tap(page,'close')
        tap(page,'go15:Selectie:Kleedkamer')
        tap(page,'talk20:'+z['back'])
        expect(page.locator('#sheet')).to_contain_text('Nu ik terug ben')
        tap(page,'topic21:'+z['back']+':plans')
        tap(page,'reply21:'+z['back']+':return34:plans')
        expect(page.locator('#sheet')).to_contain_text('net geen 62% van de beschikbare minuten')
        print('Terugkeer',page.locator('#sheet').inner_text()[:360],flush=True)
        tap(page,'close')
        tap(page,'talk20:'+z['id'])
        page.locator('[data-act$=":time"]:visible').first.tap()
        page.locator('[data-act*=":minutes34:"]').tap()
        expect(page.locator('.choice34')).to_contain_text('Concept')
        page.locator('[data-act*=":confirm34:"]').tap()
        expect(page.locator('#sheet .pact21')).to_contain_text('0 min beschikbaar')
        tap(page,'close')
        tap(page,'tab:Overzicht')
        old=export(page,folder/'oud.gz')
        assert not old['teams']['c0']['roster'][4]['rel21'].get('ask')
        assert not old['teams']['c0']['roster'][4]['mood17'].get('promise20')
        print('Dag 1',old['teams']['c0']['roster'][8]['mood17']['promise20'],flush=True)
        if z.get('school'):
            tap(page,'tab:Menu')
            tap(page,'go15:Scout:')
            tap(page,'go15:Scout:Jeugd')
            tap(page,'academy14:inspect:'+z['school'])
            tap(page,'story20:'+z['school'])
            expect(page.locator('.story26')).to_contain_text('In opleiding')
            expect(page.locator('.story26 [data-act^="bid:"]')).to_have_count(0)
            page.locator('.back26').tap()
            expect(page.locator('#preview29')).to_be_visible()
            tap(page,'close')
        tap(page,'tab:Menu')
        tap(page,'go15:Wereld:')
        tap(page,'go15:Wereld:Spelers')
        tap(page,'filter20:Gestopt')
        tap(page,'story20:'+z['ret'])
        expect(page.locator('#part26')).to_contain_text('Minuten niet bijgehouden')
        page.locator('[data-part26="2"]').tap()
        expect(page.locator('#part26')).to_contain_text('Oude vereniging')
        expect(page.locator('#part26')).to_contain_text('Opgeheven')
        expect(page.locator('[data-act^="clubview:oud49"]')).to_have_count(0)
        expect(page.locator('#part26')).to_contain_text('Reden onbekend.')
        tap(page,'close')
        tap(page,'go15:Wereld:Records')
        tap(page,'records26')
        board=page.locator('#leaders26')
        expect(board).to_contain_text('Meeste clubminuten')
        minutes=board.locator('[data-act="story20:'+z['leader']+'"]').filter(has_text='Meeste clubminuten')
        expect(minutes).to_contain_text('117 min')
        group=board.locator('.leader26').filter(has_text='Meeste seizoenen')
        years=group.locator('[data-act="story20:'+z['leader']+'"]')
        expect(years.locator('strong')).to_have_text('1')
        page.select_option('#scope26','league/Nederland/0')
        expect(board).to_contain_text('40 min')
        print('Records',board.inner_text()[:250],flush=True)
    late=prepare(folder,old)
    with install(browser,archive,touch=True) as page:
        load(page,folder/'stand.json')
        tap(page,'tab:Selectie')
        tap(page,'go15:Selectie:Kleedkamer')
        tap(page,'talk20:'+z['id'])
        expect(page.locator('#sheet .pact21')).to_contain_text('van '+str(late['goal'])+' minuten')
        print('Dag 8',late,page.locator('#sheet .pact21').inner_text(),flush=True)
        check(page,'#sheet .pact21','belofte')

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('archive',nargs='?',type=Path,default=ZIP)
    opt=args.parse_args()
    with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as folder:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:trial(browser,opt.archive,Path(folder))
        finally:browser.close()
