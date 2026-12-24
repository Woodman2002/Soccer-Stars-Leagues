import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_deals:D,world_finance:F,world_market:M,
 world_season_record:H,core_players:Q}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',23901);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' tegenover '+b);

// Use the normal season record and review, without generating results
// or playing any seasons. Use the same finishing order for each review.
function review(change,observations=14){
 const w=structuredClone(sample),t=w.teams.c21;
 w.finished=true;w.day=172;
 w.pyramid[t.country]=Array.from({length:5},(_,i)=>Object.keys(w.teams)
  .filter(id=>w.teams[id].country===t.country&&w.teams[id].division===i));
 const order=w.pyramid[t.country][t.division];
 order.splice(order.indexOf(t.id),1);order.splice(4,0,t.id);
 const clubs=H.clubSeasonRecords(w);
 w.history=[{year:w.year,clubs,board:{trust:50},winners:{}}];
 const row=w.globe20.clubs[t.id]={w:4,d:5,l:5,samples25:observations,level25:54*observations};
 change?.(w,t,row,clubs[t.id]);
 D.season20(w,Object.fromEntries(order.map(id=>[id,clubs[id]])));
 const rep=t.rep20;
 t.prestige=.36*rep.history+.41*rep.sport+.12*rep.world+.11*rep.finance;
 return {rep,prestige:t.prestige,rights:F.marketIncome(w,t)};
}
function arrival(w,t){
 const a=w.teams.c34,p=a.roster.shift();
 p.loan={owner:a.id,start:170,year:w.year,share:0};
 t.roster.push(p);
}

test('Afgesloten competitie – late huurder of lege selectie verandert het verleden niet',()=>{
 const baseline=review();
 assert.deepEqual(review(arrival),baseline);
 assert.deepEqual(review((w,t)=>{t.roster=[]}),baseline);
 const played=review((w,t,r)=>{
  arrival(w,t);r.minutes42=540;r.quality42=60*r.minutes42;
 });
 assert.ok(played.rep.sport>baseline.rep.sport);
 assert.ok(played.rights>baseline.rights);
 const arrears=review((w,t)=>{t.playerDue11=100});
 assert.equal(arrears.rep.sport,baseline.rep.sport);
 assert.ok(arrears.rep.finance<baseline.rep.finance);
 assert.ok(arrears.prestige<baseline.prestige);
 assert.ok(arrears.rights<=baseline.rights);
 const deficit=review((w,t)=>{t.playerDue11=3000});
 assert.ok(deficit.rights<baseline.rights);
});

test('Onvolledige oude observaties – de eindselectie vult ontbrekende speeldagen niet achteraf in',()=>{
 const baseline=review(null,5);
 assert.deepEqual(review(arrival,5),baseline);
 assert.deepEqual(review((w,t)=>{t.roster=[]},5),baseline);
 // The one measured opponent finished behind us. A stronger observed
 // rival is evidence of an upset. The other clubs have no observations.
 const upset=review((w,t)=>{
  const id=w.pyramid[t.country][t.division].at(-1);
  w.globe20.clubs[id]={minutes42:90,quality42:70*90};
 },5);
 assert.ok(upset.rep.sport>baseline.rep.sport);
 const missing=review(null,0);
 assert.deepEqual(missing.rep,sample.teams.c21.rep20);
 assert.deepEqual(review(arrival,0),missing);
});

test('Oud en nieuw opslagformaat – waarnemingen blijven leesbaar, ontbrekende gegevens blijven onbekend',async()=>{
 const old=structuredClone(sample),id='c21';
 old.globe20.clubs[id]={w:2,d:1,l:2,samples25:5,level25:270};
 const legacy=await S.readBackupFile(new Blob([JSON.stringify({format:'ssl-backup-1',w:old})]));
 const w=legacy.w,t=w.teams[id],row=w.globe20.clubs[id];
 assert.ok(S.validWorld(w));assert.equal(D.playedLevel42(w,t),54);
 row.minutes42=103.5;row.quality42=103.5*62;
 const saved=await S.readBackupFile(await S.backupFile(legacy));
 assert.ok(S.validWorld(saved.w));
 close(D.playedLevel42(saved.w,saved.w.teams[id]),62);
 row.minutes42=0;
 assert.equal(D.playedLevel42(w,t),54);
 delete row.level25;
 assert.equal(D.playedLevel42(w,t),null);
 delete w.globe20.clubs[id];
 assert.equal(D.playedLevel42(w,t),null);
});

test('Wedstrijdmeting – gewogen minuten voor de speelclub, inclusief invaller en huurling',()=>{
 const w=structuredClone(sample),t=w.teams.c21;
 const f=w.fixtures.find(x=>x.type==='league'&&x.h===t.id);
 const teams=[t,w.teams[f.a]],parent=w.teams.c34;
 const loan=parent.roster.shift();loan.loan={owner:parent.id,year:w.year,share:1,start:0};
 t.roster.push(loan);
 const starter=t.roster[0],unused=t.roster[1],cover=t.roster[2];
 cover.coverSlot=0;unused.effort21=1;
 const played={teams:structuredClone(teams)};
 const entry=(p,minutes)=>({s:0,id:p.id,i:t.roster.indexOf(p),minutes,start:p===starter,v:{}});
 const report={rows:[entry(starter,64.5),entry(loan,25.5),entry(unused,0),entry(cover,90)]};
 f.sc=[0,0];D.match20(w,f,teams,played);
 D.seasonStats21(w,f,teams,played,report);
 const row=w.globe20.clubs[t.id];
 const weighted=64.5*Q.overall(starter)+25.5*Q.overall(loan);
 close(row.minutes42,90);close(row.quality42,weighted);close(D.playedLevel42(w,t),weighted/90);
 assert.equal(D.playedLevel42(w,parent),null);
 for(const variant of [{type:'friendly'},{type:'cup'},{type:'euro'},{forfeit14:{double:true}}])
  D.seasonStats21(w,{...f,...variant},teams,played,report);
 close(row.minutes42,90);close(row.quality42,weighted);
 D.seasonStats21(w,{...f,type:'wait'},teams,played,{rows:[entry(loan,45)]});
 close(row.minutes42,135);close(row.quality42,weighted+45*Q.overall(loan));
});

test('Competitiewaarde – promotie en degradatie tellen mee in de gespeelde divisie',()=>{
 for(const next of [1,3]){
  const w=structuredClone(sample),t=w.teams.c21;
  const levels=w.strength[t.country],before=[...levels],division=t.division;
  const records={[t.id]:{division,next}};
  t.division=next;t.roster=[];
  const observed=before[division]+(next<division?8:-8);
  // The legacy club has only squad observations. The other club has
  // a stronger squad on paper, but fielded a weaker team.
  w.globe20.clubs[t.id]=next<division?{samples25:14,level25:14*observed}:
   {samples25:14,level25:14*(before[division]+8),minutes42:450,quality42:450*observed};
  M.updateLeagues(w,records);
  assert.ok(next<division?levels[division]>before[division]:levels[division]<before[division]);
  for(let i=0;i<levels.length;i++)if(i!==division)assert.equal(levels[i],before[i]);
  const after=[...levels];
  M.updateLeagues(w,{});assert.deepEqual(levels,after);
  delete w.globe20.clubs[t.id];
  M.updateLeagues(w,records);assert.deepEqual(levels,after);
 }
});

test('Financiële reputatie – verdiende inkomsten, betaalachterstanden en dekking van verplichtingen',()=>{
 const w=structuredClone(sample),t=w.teams.c21;
 assert.equal(F.standing42(w,t),null);
 t.flows={sales:5000,principal20:1000,ownerCapital21:1000,prizes:400};
 t.cash+=7400;
 assert.equal(F.standing42(w,t),null);
 t.flows.fixed11=500;
 const base=F.standing42(w,t);
 assert.ok(Number.isFinite(base));
 t.commerce9={year:w.year-1,leagueNet41:300};
 assert.equal(F.standing42(w,t),base);
 t.commerce9.year=w.year;
 const gate=F.standing42(w,t);
 assert.ok(gate>base);
 t.flows.sponsor20=200;
 const earned=F.standing42(w,t);
 assert.ok(earned>gate);
 t.salaryDue22=50;assert.ok(F.standing42(w,t)<earned);
 t.salaryDue22=0;t.cash=100;t.debt20=100;
 close(F.standing42(w,t),earned);
 w.globe20.bills=[{to:t.id,from:'c0',year:w.year+1,amount:200}];
 assert.ok(F.standing42(w,t)<earned);
 w.globe20.bills.push({from:t.id,to:'c1',year:w.year+1,amount:200});
 close(F.standing42(w,t),earned);
});
