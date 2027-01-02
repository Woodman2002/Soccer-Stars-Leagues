import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorLoonstap49} from './startloon49.mjs';
const {world_career:C,world_finance:F,world_recruitment:R,world_emergency:E,
 world_competitions:T,core_players:Q,core_random:{random,hash},world_market:M,core_ai:A}=await engine();
const sample=C.createWorld(null,23901),managed=C.createWorld('c0',23901);
function buy(w,t){
 // Run one buying desk, including its own search, wages, instalments and
 // player decisions. Preserve the pool of real clubs, players and rivals.
 const bridge=F.withBridge44;
 F.withBridge44=(v,u,fn)=>u===t?bridge(v,u,fn):undefined;
 try{R.recruitBetweenSeasons(w,random(hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true)}
 finally{F.withBridge44=bridge}
 M.resolve28(w,true);
}
test('X-14 · Met dezelfde vier PSV-spelers en dezelfde kas kan de AI zelf handelen. Inactiviteit van de mens blijft een keuze',()=>{
 const branches=[];
 for(const base of [sample,managed]){
  const w=structuredClone(base),t=w.teams.c0;
  t.roster.splice(4);
  const start={cash:t.cash,players:t.roster.map(x=>x.id)};
  assert.ok(C.entryOutlook49(w,t).issues);
  for(let d=0;d<=17;d++){w.day=d;buy(w,t)}
  branches.push({start,w,t});
 }
 const [auto,user]=branches;
 assert.deepEqual(user.start,auto.start);
 assert.equal(user.t.roster.length,4);assert.equal(user.t.cash,user.start.cash);
 assert.equal(T.registrationGap42(user.w,user.t),1);
 assert.ok(C.entryOutlook49(user.w,user.t).issues);
 assert.equal(T.registrationGap42(auto.w,auto.t),0);
 assert.ok(auto.t.roster.length>4&&auto.t.cash<auto.start.cash);
 assert.equal(C.entryOutlook49(auto.w,auto.t).issues,false);
 for(const {w,t} of branches){
  T.registration22(w);
  assert.equal(!!t.pending22,w.club==='c0');
  if(t.pending22)assert.ok(!w.fixtures.some(f=>[f.h,f.a].includes(t.id)));
 }
});
function signingRisk(source,ceiling,role,answer=false){
  const w=structuredClone(source),t=w.teams.c0;
  t.roster.splice(4);
  const amount=ceiling===99?1:3;
  const pool=w.free.filter(p=>Q.overall(p)<=ceiling).sort((a,b)=>Q.overall(b)-Q.overall(a));
  for(const p of pool){
   M.offer(w,'free',p.id,0,3,0,role,undefined,{today14:true});
   if(w.offers.length===amount)break;
  }
  assert.equal(w.offers.length,amount);
  assert.equal(R.registration43(w,t).available,4);
  const players=w.offers.map(o=>o.id);
  const calls=[];
  for(let d=0;d<=7;d++){
   w.day=d;M.settleOffers(w);
   for(const o of [...w.offers])if(o.personal17&&!calls.length){
    calls.push([o.id,o.week17,o.personal17,o.expires]);
    if(answer)assert.ok(M.acceptCounter(w,o.id));
   }
  }
  const added=t.roster.slice(4),cost=added.reduce((v,p)=>v+52*p.week17,source.teams.c0.cash-t.cash);
  const count=()=>t.roster.filter(p=>E.playable(w,t,p)).length;
  const base=count();
  const minimum=R.registration43(w,t).available;
  C.health21.injury(w,t.roster[0],{days:30,kind:'Spierblessure'},t);
  const first=count();
  w.nationalCamp={end:11,members:{[t.roster[1].id]:true}};
  const second=count();
  t.roster[2].suspended20=18;
  const third=count();
  assert.equal(first,base-1);assert.equal(second,first-1);assert.equal(third,second-1);
  assert.equal(R.registration43(w,t).available,minimum-2);
  return {base,first,second,third,cost,calls,players,names:added.map(x=>x.name)};
}
test('11-19 · Eerdere PSV-markt met Leite. Mujić laten lopen of zijn tegenbod aanvaarden',()=>{
 const previous=voorLoonstap49('c0');
 const [star,expired,group,reject,revised]=[[99],[74],[74,undefined,true],[68,7],[68]].map(args=>signingRisk(previous,...args));
 assert.deepEqual(group.players,expired.players);
 assert.equal(expired.base,6);
 assert.equal(expired.second,4);
 assert.deepEqual(group.calls,expired.calls);
 assert.deepEqual(group.calls.map(x=>x.slice(0,3)),[['p1ote2s4-0',7.2,7.8]]);
 assert.ok(!expired.names.includes('Sead Mujić'));
 assert.ok(group.names.includes('Sead Mujić'));
 assert.equal(Math.round((group.cost-expired.cost)*1000),60000+52*7800);
 assert.equal(star.base,5);assert.equal(group.base,7);
 assert.ok(group.cost<star.cost);
 assert.ok(star.first<5&&group.second===5&&group.third<5);
 assert.ok(reject.base<group.base);
 assert.ok(revised.base>reject.base);
});
test('11-19 · Huidige PSV-markt met Pérez. Vier inzetbaar, één ster of drie alternatieven',()=>{
 const star=signingRisk(managed,99),group=signingRisk(managed,74);
 assert.deepEqual(star.names,['Adrián Álvarez']);
 assert.deepEqual(group.names,['Dani Pérez','Sead Mujić','Luke Evans']);
 assert.deepEqual(group.calls,[]);
 assert.equal(Math.round(star.cost*1000),3967000);
 assert.equal(Math.round(group.cost*1000),1197200);
 assert.deepEqual([star.base,star.first,star.second,star.third],[5,4,3,2]);
 assert.deepEqual([group.base,group.first,group.second,group.third],[7,6,5,4]);

 // Same three candidates in each alternative. Ewane now negotiates
 // on day zero. Promising everyone a star role can cost another signing.
 const expired=signingRisk(managed,68,7),agreed=signingRisk(managed,68,7,true);
 const advised=signingRisk(managed,68);
 assert.deepEqual(expired.players,agreed.players);
 assert.deepEqual(advised.players,agreed.players);
 assert.deepEqual(expired.calls,[['pfe7z8n-0',3.85,4.15,0]]);
 assert.deepEqual(agreed.calls,expired.calls);
 assert.deepEqual(expired.names,['Lander Peeters','Youssouf Mendy']);
 assert.deepEqual(agreed.names,['Lander Peeters','Nicolas Ewane']);
 assert.deepEqual(advised.names,['Lander Peeters','Nicolas Ewane','Youssouf Mendy']);
 assert.deepEqual(advised.calls,[]);
 assert.deepEqual([expired.base,agreed.base,advised.base],[6,6,7]);
});
function play(w,t,n){
 const games=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)&&!f.sc).sort((a,b)=>a.day-b.day).slice(0,n);
 for(const f of games){
  w.day=f.day;
  const m=C.matchFor(w,f);
  const playable=t.roster.filter(p=>E.playable(w,t,p)).length;
  if(!m.forfeit14)A.simulate(m);
  assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
  assert.equal(!!f.forfeit14,playable<5);
  if(f.forfeit14){
   assert.deepEqual(f.sc,f.h===t.id?[0,3]:[3,0]);
   assert.ok(!f.sales9&&!f.performance&&!f.packed23&&!f.analysis21);
  }
  assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
 }
 return games;
}
test('X-15 · Moreirense telt vijf op de controledag. Na twee competitieduels is één speler langdurig geblesseerd',()=>{
 const initial=structuredClone(sample),team=initial.teams.c246;
 assert.equal(team.name,'Moreirense');
 initial.day=17;team.roster.splice(5);
 assert.equal(T.registrationGap42(initial,team),0);
 T.registration22(initial);initial.registered42=initial.year;
 assert.ok(!team.pending22);
 initial.day=18;F.saleDay9(initial);
 const first=play(initial,team,2);
 assert.equal(first.length,2);assert.ok(first.every(f=>!f.forfeit14));
 const injured=team.roster[0];
 C.health21.injury(initial,injured,{days:87,kind:'Knieblessure'},team);
 initial.day++;
 const days=injured.injuredUntil;
 const expected=F.passes45(initial,team);
 assert.ok(expected.risk45&&expected.refund>0);
 const branches=[];
 for(const active of [false,true]){
  const w=structuredClone(initial),t=w.teams.c246;
  if(active)buy(w,t);
  const recovery=F.passes45(w,t);
  const games=play(w,t,14),before=games.filter(f=>f.day<days),after=games.filter(f=>f.day>=days);
  assert.ok(before.length&&after.length&&after.some(f=>!f.forfeit14));
  assert.ok(t.roster.every(p=>p.coverSlot==null));
  const settled=t.commerce9.deferred;
  F.endSales9(w,t);
  assert.equal(t.commerce9.refund||0,settled);
  const closing=t.cash;
  F.endSales9(w,t);
  assert.equal(t.cash,closing);
  branches.push({t,before,after,settled,recovery});
 }
 const [quiet,signed]=branches;
 assert.ok(quiet.before.every(f=>f.forfeit14));
 assert.ok(quiet.settled>0);
 assert.equal(quiet.t.roster.length,5);
 assert.ok(signed.t.roster.length>5&&signed.t.roster[5].week17>0);
 assert.ok(signed.before.some(f=>!f.forfeit14));
 assert.ok(signed.settled<quiet.settled);
 assert.ok(signed.recovery.refund<quiet.recovery.refund);
});
test('S-032 · Een gekozen aanvoerder wisselt, de viceaanvoerder neemt over zonder wijziging van de rolafspraak',async()=>{
 const {core_match:Match,world_deals:D}=await engine();
 const w=structuredClone(managed),t=w.teams.c0;
 const [captain,vice]=t.roster;
 const roles=t.roster.map(x=>x.mood17.role);
 t.captain21=captain.id;t.vice14=vice.id;
 const f=w.fixtures.find(x=>x.h===t.id&&x.type==='league');
 w.day=f.day;
 const m=C.matchFor(w,f),team=m.teams[0];
 const active=()=>m.on[0].map(i=>team.roster[i]);
 assert.equal(team.line14.captain,captain.id);
 assert.equal(D.relations21.captain(team,active()).id,captain.id);
 m.turn=0;m.kick=false;
 assert.ok(Match.substitute(m,0,0,5));
 assert.equal(D.relations21.captain(team,active()).id,vice.id);
 assert.equal(team.line14.captain,captain.id);
 assert.deepEqual(t.roster.map(x=>x.mood17.role),roles);
});
