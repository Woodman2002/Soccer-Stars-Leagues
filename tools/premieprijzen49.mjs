// Vergelijk voor dezelfde speler, club, dag, rol en looptijd twee werkelijk
// berekende onderhandelingspakketten. Geen wedstrijd of contract wordt geboekt.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [site,out,seed='23901']=process.argv.slice(2);
assert.ok(site&&out,'SITE UIT');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const {world_player_dialogue:A,world_deals:D,world_career:C,core_players:P}=await engine();
const w=C.createWorld('c0',+seed),initial=hash(JSON.stringify(w));
const rows=[];
const euro=n=>Math.round(n*1000);
for(const t of Object.values(w.teams)){
 for(const p of t.roster){
  if(p.loan||p.contract!==1)continue;
  const job=D.fitRole(t,p);
  for(const role of new Set([job,2,5,7])){
   const first=D.proposal(w,t,p,t,3,role);
   const flags={appearance:true,goal28:true};
   const old=A.pending49(p,flags);
   const without=D.negotiate20(w,t,p,first,{});
   const before=D.negotiate20(w,t,p,first,old);
   const after=D.negotiate20(w,t,p,first,flags);
   const x=after.options20;
   assert.equal(before.options20.appearance,Math.max(1,Math.round(P.wage(p)*.38)));
   assert.equal(before.options20.goal28,Math.max(1,Math.round(P.wage(p)*.65)));
   assert.equal(x.appearance,P.weeklyOffer49(first.weekly*.38));
   assert.equal(x.goal28,P.weeklyOffer49(first.weekly*.65));
   assert.ok(!without.options20.appearance&&!without.options20.goal28);
   const same=D.negotiate20(w,t,p,first,{appearance:x.appearance,goal28:x.goal28});
   assert.deepEqual(same,after);
   rows.push({club:t.id,level:t.division+1,prestige:t.prestige,player:p.id,rating:P.overall(p),age:p.age,job,role,
    willing:first.willing,prior:euro(P.wage(p)),ask:euro(first.weekly),without:euro(without.weekly),
    oldAppearance:euro(old.appearance),oldGoal:euro(old.goal28),oldWeekly:euro(before.weekly),
    appearance:euro(x.appearance),goal:euro(x.goal28),weekly:euro(after.weekly)});
  }
 }
}
assert.equal(hash(JSON.stringify(w)),initial,'Geen concept mag de wereld veranderen.');
console.log(w.seed,w.year,w.day,build,initial,rows.length);
save(out,JSON.stringify({seed:w.seed,year:w.year,build,initial,rows}));
