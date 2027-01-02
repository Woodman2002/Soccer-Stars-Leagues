// Meet aan de zijlijn van een echte onderhandeling. Het bestuur krijgt
// de evaluatie met de feitelijke rating van de nieuwkomer nooit te zien.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_loans:L,world_recruitment:R,world_deals:D,core_players:Q}=await engine();
const seed=Number(process.argv[2]||23901);
const build=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const w=C.createWorld(null,seed);
w.exact=true;w.perHalf=20;
const select=L.matches42,rate=L.tenant42;
const grades=new WeakMap(),data=[];
L.tenant42=function(g,club,p,pact,terms,review){
 const result=rate.apply(this,arguments);
 grades.set(pact,{...result,expected:review.chance,blocked:review.competition.player});
 return result;
};
L.matches42=function(g,desks){
 const chosen=select.apply(this,arguments);
 for(const x of chosen){
  const {p,t,buyer,prospect,pact,option,share,fee,score}=x;
  const grade=grades.get(pact);
  assert(grade);
  const fields=['interest','burden','loss','continuity','opportunity','work','expected','overlap','blocked'];
  const current=buyer.roster;
  const old=current.filter(q=>q.loan);
  const plan=R.plans14(w,buyer);
  const allocate=xs=>new Map(R.allocation42(buyer,xs,0,plan.rotation).map(row=>[row.p.id,row.share]));
  const before=allocate(current),after=allocate([...current,prospect]);
  const missed=old.map(q=>{
   const promise=(q.loan.pact27?.goal||0)/100;
   return [q.name,Q.overall(q),q.loan.start,promise,before.get(q.id),after.get(q.id)];
  });
  const a={day:w.day,club:buyer.name,id:buyer.id,loan:p.id,from:t.name,player:p.name,age:p.age,
    cash:buyer.cash,size:current.length,count:old.length+1,own:current.length-old.length,
    before:Q.quality(buyer),grade:Q.overall(prospect),rating:Q.overall(p),confidence:prospect.confidence,
    goal:pact.goal,fee,share,option,score,...Object.fromEntries(fields.map(k=>[k,grade[k]])),missed};
  data.push(a);
 }
 return chosen;
};
for(const until of [0,6,16,17,26])C.advance(w,{until,stop:false});
for(const a of data){
 const club=w.teams[a.id],p=club.roster.find(q=>q.id===a.loan);
 a.finalSize=club.roster.length;
 a.finalCount=club.roster.filter(q=>q.loan).length;
 if(p){
  const view=R.minutes42(w,club,p,undefined,'now',undefined,p.loan?.end42);
  a.future=view.share;
 }
}
console.log(JSON.stringify({build,seed,data}));
