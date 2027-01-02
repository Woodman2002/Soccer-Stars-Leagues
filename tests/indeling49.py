"""Beker, play-offs, wachtkamer en standen via de offline geïnstalleerde distributie."""
from pathlib import Path
from os import environ
from subprocess import check_output
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from json import loads
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap
from cijfers49 import check

def prepare(archive,folder,n):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_competitions:K,world_finance:F}=await engine();
const folder=process.argv[1],w=C.createWorld('c0',23903),c='Nederland';
const clubs={},champions={},winners={};
for(const land of Object.keys(K.initialCo)){
 for(let d=0;d<5;d++)K.division(w,land,d).forEach((id,i)=>clubs[id]={place:i+1,next:d,sport42:d,division:d});
 champions[land]=K.division(w,land,0)[0];winners[land]=champions[land];
}
winners[K.euros[0]]=champions.Nederland;winners[K.euros[1]]=champions.Duitsland;
for(const [id,other,won] of [['c6','c9',false],['c9','c6',true]]){
 clubs[id].playoff42={other,won};clubs[id].sport42=won?0:1;
}
const size=+process.argv[2];
if(size>2){
 const groups=w.natGroups;w.teams.c31.division=4;K.setupSeason(w);w.natGroups=groups;
}
w.year=3;w.day=17;w.history=[{year:2,clubs,champions,winners,club:'c0',reports:[],scores:[]}];
K.registration22(w);w.registered42=w.year;w.day=18;F.saleDay9(w);
for(const f of w.fixtures.filter(f=>f.type==='cup'&&f.day===18))C.commitMatch(w,f,[2,0],0);
const before=w.fixtures.find(f=>f.type==='cup'&&f.code===c&&f.day===18);
K.afterDomestic(w,18);
const after=w.fixtures.find(f=>f.type==='cup'&&f.day===51&&[f.h,f.a].includes(before.winner));
if(!after)throw Error('Geen vervolg');
const sc=w.fixtures.find(f=>f.code==='Supercup Nederland');
w.day=sc.day;C.commitMatch(w,sc,[1,3],1);
const [a,b]=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes('c0'));
for(const [f,g] of [[a,[4,1]],[b,[1,1]]]){
 w.day=f.day;C.commitMatch(w,f,f.h==='c0'?g:g.slice().reverse(),g[0]===g[1]?null:f.h==='c0'?0:1);
}
w.teams.c0.licence={year:w.year,points:3,action:'points'};
w.prepared=w.day;
writeFileSync(folder+'/begin.json',JSON.stringify({format:'ssl-backup-1',w}));
const pair=f=>w.teams[f.h].name+' – '+w.teams[f.a].name;
console.log(JSON.stringify({before:pair(before),after:pair(after),winner:w.teams[sc.winner].name}));
""",folder,str(n)],env={**environ,'SSL_SITE':str(folder)}))

def trial(browser,archive,folder,n):
    info=prepare(archive,folder,n)
    with install(browser,archive,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'begin.json')
        p.set_default_timeout(12000)
        tap(p,'tab:Menu')
        tap(p,'go15:Competities:')
        tap(p,'go15:Competities:Wachtkamer')
        expect(p.locator('body')).to_contain_text('De winnaar van het tweeluik' if n==2 else 'Iedereen speelt uit en thuis.')
        if n>2:
            expect(p.locator('.stand22 tbody tr')).to_have_count(n)
        check(p,'.row','wacht'+str(n))
        if n>2:
            return
        tap(p,'go15:Competities:Beker')
        expect(p.locator('body')).to_contain_text('Winnaar · '+info['winner'])
        expect(p.locator('body')).to_contain_text('Daarom speelt de nummer twee mee.')
        expect(p.get_by_text(info['after'],exact=True).first).to_be_visible()
        p.get_by_text('Voorronde',exact=True).first.tap()
        expect(p.get_by_text(info['before'],exact=True).first).to_be_visible()
        check(p,'.row','beker')
        tap(p,'go15:Competities:Play-offs')
        expect(p.locator('body')).to_contain_text('Play-offs van seizoen 2')
        expect(p.locator('body')).to_contain_text('sportief Divisie 1 · na inschrijving · Divisie 2')
        expect(p.locator('body')).to_contain_text('sportief Divisie 2 · na inschrijving · Divisie 1')
        check(p,'.item15','playoff')
        tap(p,'go15:Competities:Cijfers')
        row=p.locator('.item15').filter(has_text='PSV').first
        expect(row).to_contain_text('1 gewonnen · 1 gelijk · 0 verloren · 5 voor · 2 tegen · saldo +3')
        expect(row).to_contain_text('4 − 3 = 1 pt')
        check(p,'.item15','standen')
        tap(p,'tab:Menu')
        tap(p,'go15:Europa:')
        expect(p.locator('body')).to_contain_text('Europese Supercup')
        expect(p.locator('body')).to_contain_text('Geen coëfficiëntpunten.')
        check(p,'.row','supercup')
        print(info,flush=True)

def empty(browser,archive,folder,case):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_competitions:K}=await engine();
const folder=process.argv[1],mode=process.argv[2],id='c33',w=C.createWorld(id,23903),t=w.teams[id];
const mine=f=>[f.h,f.a].includes(id);
if(mode==='te weinig')for(const p of t.roster.slice(4))p.injuredUntil=24;
w.day=17;K.registration22(w);w.registered42=1;w.day=18;
if(mode==='loting')w.fixtures=w.fixtures.filter(f=>!mine(f));
if(mode==='klaar'){
 for(const f of w.fixtures.filter(mine)){
  if(!['wait','cup'].includes(f.type))continue;
  f.winner=f.h===id?f.a:f.h;f.sc=f.h===id?[0,1]:[1,0];
 }
 w.day=157;K.afterDomestic(w,157);
 const po=w.fixtures.find(f=>f.type==='playoff'&&mine(f));po.winner=po.h;po.sc=[3,0];
 w.day=162;
}
w.prepared=w.day;
writeFileSync(folder+'/begin.json',JSON.stringify({format:'ssl-backup-1',w}));
""",folder,case],env={**environ,'SSL_SITE':str(folder)})
    with install(browser,archive,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'begin.json','Helmond Sport')
        tap(p,'tab:Kalender')
        tap(p,'agenda:games')
        text={'te weinig':'Geen toelating tot de wachtcompetitie','loting':'Het wachtprogramma ontbreekt','klaar':'Uitgeschakeld in de beker. De play-off is verloren.'}[case]
        expect(p.locator('.cal28')).to_contain_text(text)
        check(p,'.cal28 .muted','programma-'+case)
        print(case,text,flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in ('klaar','te weinig','loting'):
                empty(browser,ZIP,Path(folder),case)
            for n in (2,3):
                trial(browser,ZIP,Path(folder),n)
                print(n,'wachtclubs gecontroleerd',flush=True)
        finally:
            browser.close()
