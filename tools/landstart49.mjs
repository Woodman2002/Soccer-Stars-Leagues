// Isolated international calendar. Career creation, registrations, camps,
// AI matches, substitutions and recovery are real. No domestic matches,
// trading or financial decisions are advanced by this diagnostic.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const seed=Number(process.argv[2]||23901);
const {world_career:C,world_international:I,world_international_duty:D,world_competitions:K,world_deals:L}=await engine();
const w=C.createWorld(null,seed),people=I.registered42(w);
if(process.argv[3]){
 process.env.SSL_SITE=process.argv[3];
 const prior=await engine();
 delete process.env.SSL_SITE;
 const x=prior.world_career.createWorld(null,seed),before=prior.world_international.registered42(x);
 assert.deepEqual(x.fixtures,w.fixtures);
 assert.equal(people.size,before.size);
 for(const [id,p] of people){
  const {dual49,...rest}=p;
  assert.deepEqual(rest,before.get(id),id);
 }
 console.log('Zelfde beginwereld',seed,people.size,'personen en',w.fixtures.length,'duels');
}
const totals={seed,registered:people.size,calls:0,starts:0,games:0,forfeits:0,appearances:0,minutes:0};
const register=L.record20;
L.record20=(...args)=>{
 const [,t,p,f,,,,minutes]=args;
 assert.equal('n'+I.nation49(p),t.id);
 assert.ok(minutes>=0);
 assert.ok(w.nationalCamp.squads[t.id].includes(p.id));
 assert.ok(f.type==='intl'&&!I.practice49(f));
 totals.appearances++;totals.minutes+=minutes;
 return register(...args);
};
const short=[];
for(let day=39;day<=171;day++){
 w.day=day;
 const prior=w.nationalCamp;
 D.prepareDuty(w);
 const camp=w.nationalCamp;
 if(camp&&camp!==prior){
  const groups=Object.values(camp.squads);
  assert.equal(new Set(groups.flat()).size,groups.flat().length);
  totals.calls+=groups.length;
 }
 const today=w.fixtures.filter(f=>f.type==='intl'&&f.day===day);
 const pool=today.length&&I.callups(w);
 for(const f of today){
  for(const id of [f.h,f.a]){
   const roster=pool[id].roster;
   if(roster.length<5)short.push([day,id,roster.length,f.code]);
   for(const p of roster){
    assert.equal(p,people.get(p.id));
    assert.ok(D.awayOnDuty(w,p)&&I.available42(w,p));
   }
   totals.starts++;
  }
  C.simulateFixture(w,f,false,pool);
  assert.ok(f.sc);
  if(f.forfeit14)totals.forfeits++;
  totals.games++;
 }
 if(today.some(f=>f.tie21))K.settle21(w);
 if(day===97||today.some(f=>f.tie21)||day>=162&&day<=170)I.afterInternational(w,day);
}
assert.equal(I.registered42(w).size,people.size);
assert.equal(totals.appearances,[...people.values()].reduce((s,p)=>s+(p.caps15||0),0));
assert.equal(w.fixtures.filter(f=>f.type==='intl'&&f.sc).length,totals.games);
assert.ok(w.tournaments.every(t=>w.winners[t.title]));
assert.ok(!w.nationalCamp);
console.log(JSON.stringify({totals,winners:w.winners,short}));
