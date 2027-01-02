// Controlled test calendar. Only actual simulated games are archived. The
// order used for transition is fixed for repeatability, not a played league.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F,world_jobs:J,world_licence:V,
 world_competitions:K,core_players:Q,world_prestige:P,hall32:H}=await engine();
function save(name,w){
 const data=JSON.stringify({format:'ssl-backup-1',w});
 writeFileSync(process.argv[2]+'/'+name+'.json',data);
}
const w=C.createWorld('c23',23618);
const b=w.teams.c271,trainer=b.boss20;
w.day=2;
J.cover(w,b);
H.sync(w);
assert.ok(w.hall32.spells.some(s=>s.id===trainer.id&&s.c===b.id&&s.end));
assert.ok(w.hall32.people[trainer.id]);
const participation=(f,id)=>f.h===id||f.a===id;
w.day=18;F.saleDay9(w);
const policy=structuredClone(w),home=policy.teams[policy.club];
const games49=policy.fixtures.filter(f=>f.type==='league'&&f.h===home.id&&!f.sc).sort((a,b)=>a.day-b.day);
for(const [i,ticket] of [98,5].entries()){
 // Compare two approved ticket policies in a separate test copy.
 // The pricing screen and its owner gate are covered by publiek49.
 const f=games49[i];policy.day=f.day;
 const before=home.support20;
 Object.assign(home.commerce9,{ticket,premium:0});
 assert.equal(home.support20,before);
 assert.ok(C.simulateFixture(policy,f,true));
 assert.equal(home.pulse49.filter(r=>r[2]==='price').length,1);
}
save('prijzen',policy);
const games=[b,w.teams.c23].map(t=>w.fixtures.filter(f=>f.day>=w.day&&participation(f,t.id)&&['wait','league'].includes(f.type)).sort((a,b)=>a.day-b.day)[0]);
for(const f of games.sort((a,b)=>a.day-b.day)){
 assert.ok(f);
 w.day=f.day;
 assert.ok(C.simulateFixture(w,f,true));
 console.log('Wedstrijd',f.h,f.a,f.sc,f.day);
}
assert.ok(b.pulse49&&w.teams.c23.pulse49);
save('mijnclub',w);
const club=w.teams[w.club],facts={
 rating:Q.quality(club).toFixed(1).replace('.',','),
 reputation:Math.round(club.prestige),coach:trainer.name,coachId:trainer.id
};

const name="Coöperatie FC Nieuw-Maastricht";
function close(w){
 w.day=172;w.finished=true;
 w.fixtures=w.fixtures.filter(f=>f.sc);
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
}
close(w);
const own=P.table(w).find(x=>x.id===w.club);
assert.ok(own.prior);
facts.rank=own.rank;
writeFileSync(process.argv[2]+'/identiteit.json',JSON.stringify(facts));
console.log('Positie na wissel',own.rank,w.year,w.teams[w.club].name);
save('jaar',w);
const foundation=C.createWorld('c0',23901);
function start(name,short){
 const cfg={name,place:'Maastricht',short,country:'Nederland',stadium:'Polderpark',capital:2700,
  colour:'#325695',trim:'#ffefac',away:'#efefdf',mark:'Kroon',vision:'Jeugd',shape:'Ruit',pattern:'Helften'};
 assert.ok(D.payPrivate21(foundation,4000,'Proeftegoed','c0'));
 assert.match(D.foundOwner21(foundation,cfg),/opgericht/);
 return foundation.teams[foundation.owner21.active];
}
const first=start(name,'CMV');
first.cash=-1e7;
foundation.day=21;V.distress22(foundation);
foundation.day=35;V.distress22(foundation);
assert.ok(first.insolvent22);
close(foundation);
const next=start(name+' B','CMV2');
assert.equal(foundation.defunct22[first.id].name,name);
assert.notEqual(first.id,next.id);
assert.equal(P.table(foundation).length,273);
save('herstart',foundation);
