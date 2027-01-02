// Een uitvoerbare beslissing op twee kopieën. Bepaal de vergelijkingsclubs vóór de keuze.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {writeFileSync as save,readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
const {world_career:C,world_loans:L,world_finance:F,world_deals:D,world_emergency:E,
 core_players:Q}=await engine();
const source=process.env.SSL_SITE||'dist/site';
const sha=x=>createHash('sha256').update(x).digest('hex');
const digest=w=>sha(JSON.stringify(w));
const euro=x=>Math.round((x||0)*1000);
const w=C.createWorld('c218',23901);
w.exact=true;w.perHalf=20;
const base=digest(w),a=w.teams.c218,b=w.teams.c221,id='pwmeeum-8';
assert.equal(a.name.includes('Beveren'),true);
assert.equal(b.name.includes('Kortrijk'),true);
const player=t=>t.roster.find(p=>p.id===id);
assert.equal(player(a).name,'Jonas Dahl');
const compare=Object.values(w.teams).filter(t=>t.country===a.country&&[a.division,b.division].includes(t.division));
assert(compare.includes(a)&&compare.includes(b));
const row=(u,t)=>{
 const people=t.roster.filter(p=>p.coverSlot==null&&p.contract>0);
 const ready=people.filter(p=>E.playable(u,t,p)).map(p=>[p.id,Q.overall(p)]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 const {name,division,cash,playerDue11,salaryDue22,debt20}=t;
 const held=people.reduce((s,p)=>s+Q.wage(p)*(p.loan?.share??1),0)+
  Object.values(u.teams).flatMap(x=>x.roster).filter(p=>p.loan?.owner===t.id).reduce((s,p)=>s+Q.wage(p)*(1-(p.loan.share??1)),0);
 return {id:t.id,name,division,cash:euro(cash),debt:euro(debt20),arrears:euro(playerDue11)+euro(salaryDue22),
  week:euro(held),claims:euro(D.due20(u,t)),reservations:euro(F.liveOffers44(u,t,null,true).held),
  own:people.filter(p=>!p.loan).length,borrowed:people.filter(p=>p.loan).length,
  assigned:people.map(p=>p.id).sort(),eligible:ready.length,five:ready.length>=5?ready.slice(0,5).reduce((s,[,q])=>s+q,0)/5:null,
  bench:ready.slice(5).map(([,q])=>q),registered:u.registered42===u.year?!t.pending22&&t.withdrawn22!==u.year:null,
  league:u.fixtures.filter(f=>['league','wait'].includes(f.type)&&!f.withdrawn22&&[f.a,f.h].includes(t.id)).length};
};
const read=u=>({day:u.day,year:u.year,hash:digest(u),clubs:compare.map(x=>row(u,u.teams[x.id]))});
const initial=read(w);
assert.equal(base,digest(w),'Meten veranderde de bron.');
const results={seed:w.seed,build:sha(file(source+'/world/game-worker.js')),initial};
for(const action of ['houden','verhuren']){
 const u=structuredClone(w),s=u.teams[a.id],t=u.teams[b.id];
 assert.equal(base,digest(u));
 const p=player(s);
 const weekly=euro(Q.wage(p));
 if(action==='verhuren'){
  assert.ok(L.lend(u,id,t.id,.75,true,{rights:0,goal:0,must28:true,security42:'full'}));
  assert.equal(player(t),p);
  assert.equal(L.deposit42(p.loan),492);
 }
 const route=results[action]={weekly,deposit:euro(p.loan?L.deposit42(p.loan):0),states:[read(u)]};
 for(const until of [16,17,26]){
  C.advance(u,{until,stop:false});
  assert.equal(u.day,until+1);
  assert.equal(u.year,1);
  route.states.push(read(u));
  assert.equal(player(action==='verhuren'?t:s),p);
  console.log(action,u.day,u.registered42,s.cash,t.cash);
 }
 route.matches=u.fixtures.filter(f=>f.sc).length;
 assert.equal(u.registered42,1);
}
assert.equal(base,digest(w));
save(process.argv[2],JSON.stringify(results)+'\n');
