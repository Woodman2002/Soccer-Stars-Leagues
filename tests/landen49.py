"""Oefeninterland en dossier van een opgeroepen huurling in de offline ZIP."""
from pathlib import Path
from os import environ
from subprocess import check_output
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from json import loads
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from cijfers49 import check

def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {core_players:Q,world_career:C,world_international:I,world_international_duty:D,world_abroad:B,hall32,core_ai:A,core_formations:F,world_competitions:K,data_nations:N}=await engine();
function save(w,file){
 w.prepared=w.day;writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
const start=C.createWorld('c0',23901);start.coach='nBRA';hall32.sync(start);
save(start,'begin');
const w=oudeBeginstand(23901);w.day=11;
const t=B.employer42(w,'extESP'),destination=B.employer42(w,'extENG');
const p=t.roster.find(p=>p.id==='p1s636f3-0');w.coach='nESP';hall32.sync(w);
const ids=[p,...I.eligibleNationals(w,w.coach).filter(x=>x!==p)].slice(0,9).map(x=>x.id);
assert.ok(I.chooseNationals(w,w.coach,ids));
const fee=B.quote42(w,t,p,destination,true,.75).ask;
w.day=B.submit42(w,destination,t,p,{loan:true,share:.75,fee}).due;
B.settle42(w);assert.ok(destination.roster.includes(p)&&p.loan.owner===t.id);
w.day=39;D.prepareDuty(w);w.day=40;D.prepareDuty(w);
const f=w.fixtures.find(f=>f.type==='intl'&&f.day===40&&[f.h,f.a].includes(w.coach));
assert.ok(f&&f.a===w.coach);
assert.ok(C.nationalPlan44(w,f,ids.slice(0,5),F.forms.Breed,'Breed'));
const expected=(1/(1+10**((w.elo[f.h]-w.elo[f.a])/400))).toFixed(2).replace('.',',');
const m=A.simulate(C.matchFor(w,f));
assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
const capped=I.generateNational(w,w.coach).roster.filter(x=>x.caps15===1);
assert.ok(capped.includes(p));
const holders=capped.map(x=>x.id);
const ownScore=f.sc.slice().reverse().join('–'),earned=f.sc[1]===f.sc[0]?'0,5':f.sc[1]>f.sc[0]?'1':'0';
const player=w.teams[w.club].roster.find(a=>D.awayOnDuty(w,a));
assert.ok(player);
w.day=41;D.prepareDuty(w);save(w,'kamp');
const squad=I.generateNational(w,w.coach);
const shared=I.publicSquad49(w,squad);
const own=squad.roster.map(x=>Q.overall(x)).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0)/5;
assert.ok(shared>0);
// A fixed group table and bracket make all 148 scores deterministic.
// The normal qualification rules create the participants and the normal
// season transition compresses each result. Play no domestic matches.
const end=C.createWorld('c0',23901);
end.coach='nBRA';hall32.sync(end);
const ex=I.bookPractice49(end,40,'nARG',false);
assert.ok(ex);
for(let day=40;day<=170;day++){
 end.day=day;
 const today=end.fixtures.filter(f=>f.type==='intl'&&f.day===day);
 for(const game of today){
  const home=game.ko||I.practice49(game)||end.natGroups[game.group].indexOf(game.h)<end.natGroups[game.group].indexOf(game.a);
  game.sc=home?[2,0]:[0,2];game.winner=home?game.h:game.a;
  I.updateElo(end,game);
 }
 if(today.some(g=>g.tie21))K.settle21(end);
 if(day===97||day>=162||today.some(g=>g.tie21))I.afterInternational(end,day);
}
const first=end.tournaments[0],finished=end.fixtures.filter(g=>g.type==='intl'&&g.sc&&!I.practice49(g));
const last=finished.filter(g=>g.code===first.title).at(-1);
assert.equal(last.winner,end.winners[first.title]);
end.day=171;save(end,'eindronde');
end.day=172;end.finished=true;
for(const c of Object.keys(K.initialCo)){
 end.pyramid[c]=[0,1,2,3,4].map(d=>K.division(end,c,d));
 end.winners[c]=end.pyramid[c][0][0];
}
assert.ok(C.newSeason(end));
const rows=end.history[0].scores;
const finalIndex=rows.findIndex(r=>r[0]===last.h&&r[1]===last.a&&r[4]===last.day&&r[6]===last.code);
assert.ok(finalIndex>=0);save(end,'archief');
const season={index:finalIndex,title:first.title,champion:N.byCode[last.winner.slice(1)].n,final:last.id,count:finished.length,
 totals:Object.fromEntries(Object.keys(end.history[0].winners).filter(k=>finished.some(g=>g.code===k)).map(k=>[k,finished.filter(g=>(g.source21||g.code)===k).length]))};
console.log(JSON.stringify({season,holders,shared,own,ownScore,expected,earned,employer:t.name,playing:destination.name,id:p.id,loan:p.name,score:w.elo[w.coach],local:player.name,game:f.id}));
""",folder],env={**environ,'SSL_SITE':str(folder)}))

def go(p,section,page):
    tap(p,'tab:Menu')
    tap(p,'go15:'+section+':')
    tap(p,'go15:'+section+':'+page)

def trial(browser,archive,folder):
    info=prepare(archive,folder)
    print(info,flush=True)
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(12000)
        load(p,folder/'begin.json')
        go(p,'Interlands','Toernooien')
        tap(p,'part15:2')
        expect(p.locator('body')).to_contain_text('2026/27')
        tap(p,'part15:0')
        check(p,'.item15','land-kwalificatie')
        tap(p,'part15:1')
        expect(p.locator('body')).to_contain_text('Loting na de kwalificaties')
        tap(p,'intlDates49')
        tap(p,'intlDates49:40')
        p.locator('#intlOpponent49').select_option('nARG')
        check(p,'#sheet[open]','land-oefen')
        tap(p,'bookIntl49:40')
        tap(p,'intlDates49')
        expect(p.locator('#sheet[open]')).to_contain_text('Brazilië – Argentinië')
        p.locator('#sheet[open] [data-act^="cancelIntl49:"]').tap()
        tap(p,'intlDates49')
        tap(p,'intlDates49:40')
        p.locator('#intlOpponent49').select_option('nARG')
        p.locator('#intlVenue49').select_option('away')
        tap(p,'bookIntl49:40')
        tap(p,'go15:Interlands:Selecties')
        expect(p.locator('body')).to_contain_text('Oefeninterland')
        tap(p,'nationaljob')
        expect(p.locator('#sheet[open]')).to_contain_text('Je blijft trainer van PSV')
        expect(p.locator('#coach option')).to_have_count(88)
        p.locator('#coach').select_option('nARG')
        tap(p,'close')
        tap(p,'nationaljob')
        expect(p.locator('#coach')).to_have_value('nBRA')
        p.locator('#coach').select_option('nARG')
        tap(p,'setcoach')
        expect(p.locator('[data-act="nationaljob"]')).to_contain_text('Argentinië')
        expect(p.locator('body')).to_contain_text('Oefeninterland')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'na.gz')
        assert after['club']=='c0' and after['coach']=='nARG'
        games=[g for g in after['fixtures'] if g.get('code')=='Oefeninterland']
        assert len(games)==1 and (games[0]['h'],games[0]['a'],games[0]['day'])==('nARG','nBRA',40)
        print('Bevestigd',games,flush=True)
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(12000)
        load(p,folder/'kamp.json')
        go(p,'Interlands','Selecties')
        loan=p.locator('.item15').filter(has_text=info['loan']).first
        expect(loan).to_contain_text(info['playing'])
        expect(loan).to_contain_text('gehuurd van '+info['employer'])
        expect(p.locator('body')).to_contain_text('Bondscoach')
        expect(p.locator('body')).to_contain_text('Opgeroepen')
        public=p.locator('.nums15>div').filter(has_text='Beste vijf · openbaar')
        expect(public.locator('b')).to_have_text(f"{info['shared']:.1f}".replace('.',','))
        own=p.locator('.nums15').filter(has_text='Beste vijf · openbaar').locator(':scope > div').filter(has_text='Beste vijf · eigen ploeg')
        expect(own.locator('b')).to_have_text(f"{info['own']:.1f}".replace('.',','))
        explanation=p.get_by_text('Wat betekenen de cijfers?',exact=True)
        explanation.tap()
        expect(p.locator('body')).to_contain_text('Beide teams gebruiken voor de aftrap dezelfde openbare schatting')
        explanation.tap()
        check(p,'.item15','land-selectie')
        print('Oproep',loan.inner_text(),flush=True)
        p.locator('.rankMove49 summary').tap()
        expect(p.locator('.rankMove49')).to_contain_text(str(info['score'])+' Elo')
        expect(p.locator('.rankMove49 [data-act="report:'+info['game']+'"]')).to_have_count(1)
        expect(p.locator('.rankMove49')).to_contain_text(info['ownScore'])
        expect(p.locator('.rankMove49')).to_contain_text('(uit)')
        expect(p.locator('.rankMove49')).to_contain_text('de doelpunten van Spanje vooraan')
        expect(p.locator('.rankMove49')).to_contain_text('Verwachte score '+info['expected']+' van 1 · behaald '+info['earned'])
        check(p,'.rankMove49','land-elo')
        tap(p,'landRecords49:nESP')
        expect(p.locator('#sheet[open]')).to_contain_text('Meeste interlands')
        for uid in info['holders']:
            expect(p.locator('#sheet[open] [data-act="story20:'+uid+'"]').first).to_be_visible()
        check(p,'#sheet[open]','land-records')
        p.locator('#sheet[open] [data-act="story20:'+info['id']+'"]').first.tap()
        expect(p.locator('#sheet[open]')).to_contain_text(info['loan'])
        p.locator('#sheet[open] .back26').first.tap()
        expect(p.locator('#sheet[open]')).to_contain_text('Meeste interlands')
        p.keyboard.press('Escape')
        tap(p,'go15:Interlands:Ranglijst')
        expect(p.locator('body')).to_contain_text('begin S1')
        tap(p,'go15:Interlands:Landen')
        tap(p,'region15:OFC')
        row=p.locator('[data-act="focus15:nNCL"]')
        expect(row).to_contain_text('Zonder speelbare clubcompetitie')
        row.tap()
        expect(p.locator('body')).to_contain_text('Nieuw-Caledonië')
        check(p,'.item15','land-ncl')
        go(p,'Selectie','Landen')
        expect(p.locator('body')).to_contain_text(info['local'])
        expect(p.locator('body')).to_contain_text('Op reis voor')
        check(p,'.sqCountry','land-club')
        go(p,'Interlands','Oproepen')
        expect(p.locator('body')).to_contain_text(info['local'])
        expect(p.locator('body')).to_contain_text('Ivoorkust')
        check(p,'.item15','land-reis')
        go(p,'Statistieken','Interlands')
        expect(p.locator('body')).to_contain_text('Groepsduels 1 · beslissingsduels 0 · knock-outduels 0')
        check(p,'.item15','land-cijfers')

    season=info['season']
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(12000)
        load(p,folder/'eindronde.json')
        go(p,'Interlands','Toernooien')
        expect(p.locator('body')).to_contain_text(season['title'])
        expect(p.locator('body')).to_contain_text('3 duels')
        tap(p,'part15:1')
        expect(p.locator('body')).to_contain_text('Finale')
        expect(p.locator('body')).to_contain_text(season['champion'])
        check(p,'.item15','land-eindronde')
        go(p,'Statistieken','Interlands')
        expect(p.locator('body')).to_contain_text(str(season['count']))
        expect(p.locator('body')).to_contain_text('Oefeninterlands')
        for title,count in season['totals'].items():
            row=p.locator('.item15').filter(has_text=title).first
            expect(row).to_contain_text(str(count)+' duels')
        check(p,'.item15','land-som')
        print('Toernooien',season,flush=True)
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(12000)
        load(p,folder/'archief.json')
        go(p,'Interlands','Winnaars')
        row=p.locator('[data-act="archscore:1:'+str(season['index'])+'"]')
        expect(row).to_contain_text(season['champion'])
        expect(row).to_contain_text('Finale')
        row.tap()
        expect(p.locator('#sheet[open]')).to_contain_text(season['champion'])
        expect(p.locator('#sheet[open]')).to_contain_text('2 – 0')
        check(p,'.fixture-pair','land-archief')
        print('Historisch',p.locator('.fixture-pair').inner_text(),flush=True)

    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(12000)
        tap(p,'setup:cup16')
        tap(p,'pickcup:2')
        p.locator('#time16').select_option('6')
        tap(p,'draw16:2')
        p.locator('[data-act="sim16"]').tap()
        expect(p.locator('.cup16')).to_contain_text('Groepsfase · ronde 2',timeout=90000)
        check(p,'.cup16','land-los')
        assert p.reload().from_service_worker
        tap(p,'setup:cup16')
        expect(p.locator('.cup16')).to_contain_text('Groepsfase · ronde 2')
        expect(p.locator('body')).to_contain_text('Copa América')
        print('Losse Copa América offline hervat',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser,ZIP,Path(folder))
        finally:
            browser.close()
