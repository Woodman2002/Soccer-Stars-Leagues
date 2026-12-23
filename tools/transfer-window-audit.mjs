// Reopen completed (pre-rollover) career copies. No fabricated results,
// transactions or instructions to the board. Stop after the deadline on day 26.
// Optional --follow includes two league rounds and late free transfers.
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {readFileSync} from 'node:fs';
import {observeLineups} from './lineup-audit.mjs';
import {engine} from '../tests/bundle.mjs';

const {world_career:C,world_deals:D,world_finance:F,core_players:P,world_tactics:tactics,world_market:M}=await engine();
const follow=process.argv.includes('--follow');
const audit=follow?observeLineups({players:P,tactics}):null;
function snapshot(w){
 const clubs={};
 for(const t of Object.values(w.teams)){
  const plan=F.wagePlan10(w,t);
  const roster=t.roster.map(p=>({id:p.id,name:p.name,age:p.age,quality:P.overall(p),
   contract:p.contract,wage:P.wage(p),request:p.mood17?.request,sport:p.mood17?.sport41,
   origin:p.school29?.[0],loan:p.loan?.owner})).sort((a,b)=>b.quality-a.quality||a.id.localeCompare(b.id));
  clubs[t.id]={name:t.name,division:t.division+1,cash:t.cash,debt:t.debt20||0,
   arrears:(t.playerDue11||0)+(t.salaryDue22||0),annualWages:52*plan.weekly,capacity:plan.capacity,
   quality:roster.length>=5?P.quality(t):null,coach:t.boss20?.name,manager:t.manager,roster};
 }
 return {year:w.year,day:w.day,clubs,free:w.free.map(p=>[p.id,P.overall(p),p.prior20?.higher41]),coaches:w.globe20.coaches.length};
}
for(const file of process.argv.slice(2).filter(s=>s!=='--follow')){
 audit?.rows.clear();
 const data=deserialize(readFileSync(file)),w=data.w??data;
 assert.ok(w.finished&&!w.custom,'Expect a completed season before rollover');
 D.init20(w);
 const before=snapshot(w);
 assert.ok(C.newSeason(w));
 const open=snapshot(w),history=w.history.map(h=>Object.fromEntries(Object.entries(h.clubs).map(([id,c])=>[id,c.division+1])));
 const until=26;
 assert.ok(M.windowOpen(w));
 C.advance(w,{until,stop:false});
 assert.equal(w.day,until+1);
 assert.ok(!M.windowOpen(w)&&M.windowOpen(w,'free'));
 assert.ok(!w.fixtures.some(f=>f.type==='league'&&f.sc));
 const result={file,seed:w.seed,history,before,open,after:snapshot(w),user:w.unemployed20?null:w.club,
  moves:w.globe20.transfers.filter(m=>m[0]===w.year)};
 if(follow){
  C.advance(w,{until:35,stop:false});
  assert.equal(w.day,36);
  result.later=snapshot(w);
  result.lateMoves=w.globe20.transfers.filter(m=>m[0]===w.year&&m[1]>until);
  result.games=w.fixtures.filter(f=>f.type==='league'&&f.sc).map(f=>({
   day:f.day,teams:[f.h,f.a],score:f.sc,forfeit:!!f.forfeit14,opening:audit.rows.get(f.id)?.teams
  }));
  assert.ok(result.games.length&&result.games.every(g=>g.forfeit||g.opening));
 }
 console.log(JSON.stringify(result));
}
