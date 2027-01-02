// Feed two active careers from the previous release to the new board.
// The previous worker simulates the eight real fixtures in each test.
// Only the two chosen teams are advanced. No season statistics are inferred.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_coach_talk:T,world_board:B,world_deals:D,hall32:H}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
assert.ok(process.argv[2],'Geef de gebouwde dist/site van versie 2.48 op.');
process.env.SSL_SITE=process.argv[2];
const {world_career:C}=await engine();
function job(w){
 const t=w.teams[w.club];
 return [w.private21,w.hall32.spells,t.cash,t.boss20.id];
}
for(const team of ['c0','c4']){
 const initial=C.createWorld(team,13);
 const games=initial.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(team)).sort((a,b)=>a.day-b.day).slice(0,8);
 assert.equal(games.length,8);
 for(const f of games){initial.day=f.day;assert.ok(C.simulateFixture(initial,f,true))}
 initial.day++;
 const w=JSON.parse(JSON.stringify(initial));
 assert.ok(S.validWorld(w)&&!w.education49&&!w.practice49);
 const original=structuredClone(job(w));
 const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 D.init20(copy);H.sync(copy);T.migrate(copy);assert.ok(S.validWorld(copy));
 assert.deepEqual(job(copy),original);
 const quote={},report=B.boardReport(copy,quote),t=copy.teams[team];
 assert.equal(report.managed,8);assert.equal(report.measured,4);
 const r=T.invite(copy,t);
 assert.ok(r?.state==='Uitnodiging'&&T.bargain(copy,r));
 const terms={...r.terms,pay:Math.round(r.terms.pay*1.3)};
 const reply=D.coachDeal21(copy,t.id,terms);
 assert.ok(reply.counter&&!reply.error&&!reply.refused);
 assert.ok(S.validWorld(copy));
 assert.deepEqual(copy.private21.contract,w.private21.contract);
 assert.deepEqual(copy.hall32.spells,w.hall32.spells);
 assert.equal(t.cash,w.teams[team].cash);
 console.log(JSON.stringify({team:t.name,year:w.year,day:w.day,managed:report.managed,
  trust:report.trust,form:report.form,payTrust:quote.payTrust,request:terms.pay,proposal:reply.counter.pay}));
}
