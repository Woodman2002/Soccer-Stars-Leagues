import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_abroad:B,world_international:I,world_competitions:K,
 world_recruitment:R,world_international_duty:N,world_market:M,world_loans:L,core_players:P,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);
const world=()=>structuredClone(sample);
const reload=w=>JSON.parse(JSON.stringify(w));
const brazil=w=>B.employer42(w,'extBRA');
const money=n=>Math.round(n*1000)/1000;
const membership=(w,id)=>[...Object.values(w.teams),...B.schools42(w),{roster:w.free}].flatMap(t=>t.roster.filter(p=>p.id===id));
function terms(w,t,s,p){
 const q=B.contract42(w,t,s,p);
 return {fee:B.quote42(w,s,p,t).ask,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years};
}
test('Eén Braziliaanse registratie. Alle divisies kunnen zoeken, volgen en onderzoeken',()=>{
 const w=world(),s=brazil(w),p=s.roster[0];
 for(const d of [0,2,4]){
  const t=Object.values(w.teams).find(t=>t.division===d);
  for(const control of [false,true]){
   w.club=control?t.id:'c1';
   const found=T.filter(w,t,{nat:'BRA',country:s.country}).find(x=>x.p.id===p.id);
   assert.equal(found?.p,p);
   assert.equal(found.club,s);
   assert.equal(T.sourceOf(w,p.id).p,p);
   assert.equal(T.longWatch(w,t,p,s).owner,s.id);
   assert.equal(M.windowOpen(w,s.id),true);
   assert.ok(B.contract42(w,t,s,p));
  }
 }
 w.club='c0';w.watchlist=[T.longWatch(w,w.teams.c0,p,s)];
 const club=w.teams.c0;
 club.facilities.scouting=9;
 assert.ok(T.capacity42(club)>1);
 assert.ok(T.start(w,'Brazilië','mass',null,0,{},p.id));
 assert.ok(!T.start(w,'Brazilië','mass',null,0,{},p.id));
 assert.ok(T.start(w,'Brazilië','aim',null,0,{},s.roster[1].id));
 assert.equal(T.orders42(w).length,2);
 const cash=club.cash;
 w.day=Math.max(...T.orders42(w).map(q=>q.due));T.complete(w);T.complete(w);
 assert.equal(T.orders42(w).length,0);assert.equal(w.reports15.length,2);
 assert.equal(club.cash,cash);
 assert.equal(S.validWorld(reload(w)),true);
});
test('Transfer met oproep, echte keuze, afwijzing en tegenbod. Geen tweede boeking na laden',()=>{
 let w=world(),s=brazil(w),t=w.teams.c0,p=s.roster[0];
 t.cash=500000;
 const other=w.teams.c33;other.cash=t.cash;
 const bad=s.roster.find(a=>!a.young42&&!B.contract42(w,other,s,a).willing);
 assert.ok(bad);assert.ok(B.submit42(w,other,s,bad,terms(w,other,s,bad)).reason);
 const bid=terms(w,t,s,p),club=t.cash,abroad=s.cash,id=p.id;
 assert.ok(B.submit42(w,t,s,p,{...bid,fee:Math.floor(.79*bid.fee)}).counter);
 w.coach='nBRA';
 const chosen=[id,...I.eligibleNationals(w,w.coach).map(a=>a.id).filter(k=>k!==id).slice(0,8)];
 assert.ok(I.chooseNationals(w,w.coach,chosen));
 const answer=B.submit42(w,t,s,p,bid);assert.equal(answer.reason,'');
 w.nationalCamp={year:w.year,start:0,end:10,squads:{nBRA:chosen},members:Object.fromEntries(chosen.map(k=>[k,true]))};
 assert.ok(S.validWorld(reload(w)));
 w=reload(w);p=membership(w,id)[0];t=w.teams.c0;s=brazil(w);
 w.day=answer.due;B.settle42(w);
 assert.equal(membership(w,id).length,1);assert.ok(t.roster.includes(p));
 assert.equal(I.callups(w).nBRA.roster[0],p);
 assert.equal(brazil(w).cash,money(abroad+bid.fee));assert.equal(t.cash,money(club-bid.fee-bid.sign));
 assert.equal(w.foreignFlows42.length,1);
 assert.ok(S.validWorld(w));w=reload(w);B.settle42(w);assert.equal(w.foreignFlows42.length,1);
 console.log(JSON.stringify({test:'BRA-23901',id,name:p.name,from:s.id,to:t.id,level:P.overall(p),bid,day:answer.due,club,abroad,after:[w.teams.c0.cash,brazil(w).cash]}));
});
test('Herinschrijving in het buitenland en terugkeer uit huur houden dezelfde speler en werkgever',async()=>{
 const w=world(),s=brazil(w),t=w.teams.c0;t.cash=s.cash=500000;
 const verify=async(p,seller,buyer,beforeSeller,beforeBuyer)=>{
  const row=w.foreignFlows42.find(x=>x.id===p.id);
  assert.equal(row.from,seller.id);assert.equal(row.to,buyer.id);
  assert.equal(seller.cash,money(beforeSeller+row.price));
  assert.equal(buyer.cash,money(beforeBuyer-row.price-row.signing));
  const saved=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
  B.settle42(saved);
  assert.equal(saved.foreignFlows42.filter(x=>x.id===p.id).length,1);
  const a=membership(saved,p.id);assert.equal(a.length,1);
  assert.equal(I.callups(saved)['n'+p.nat].roster[0],a[0]);
  assert.equal(B.employer42(saved,'extBRA').cash,s.cash);
  assert.equal(saved.teams.c0.cash,t.cash);
  console.log('Grenscontrole',JSON.stringify(row));
 };
 const call=p=>{
  const id=w.coach='n'+p.nat;
  const chosen=[p,...I.eligibleNationals(w,id).filter(x=>x!==p)].slice(0,9);
  assert.ok(I.chooseNationals(w,id,chosen.map(x=>x.id)));
 };
 const own=t.cash,abroad=s.cash;
 let rented;
 for(const p of s.roster){
  const q=B.quote42(w,s,p,t,true);
  if(q.reason)continue;
  const a=B.submit42(w,t,s,p,{fee:q.ask,loan:true,share:1});
  if(a.reason)continue;
  call(p);w.day=a.due;B.settle42(w);if(p.loan){rented=p;break}
 }
 assert.ok(rented);assert.equal(rented.loan.owner,s.id);
 assert.ok(S.validWorld(reload(w)));
 await verify(rented,s,t,abroad,own);
 L.returnLoans(w);
 assert.equal(membership(w,rented.id).length,1);assert.ok(s.roster.includes(rented));
 assert.ok(!rented.loan);assert.ok(S.validWorld(reload(w)));
 const old=t.roster.slice(),beforeHome=t.cash,beforeForeign=s.cash;let signed;
 for(const p of old){
  const q=B.contract42(w,s,t,p);
  if(!q.willing)continue;
  const result=B.submit42(w,s,t,p,{fee:10000,sign:q.fee,weekly:q.weekly,years:q.years,role:q.role});
  if(!result.reason){
   assert.ok(B.decide42(w,p.id,s.id,true));
   call(p);w.day=result.due;B.settle42(w);if(s.roster.includes(p)){signed=p;break}
  }
 }
 assert.ok(signed);assert.equal(membership(w,signed.id).length,1);
 await verify(signed,t,s,beforeHome,beforeForeign);
 assert.equal(T.sourceOf(w,signed.id).t,s);assert.ok(S.validWorld(reload(w)));
});
test('Klein land, vrije speler, blessure en een te kleine selectie zonder extra spelers',()=>{
 const w=world(),s=brazil(w),id='nBRA';
 w.coach=id;
 const team=s.roster.slice(0,6);
 for(const p of I.eligibleNationals(w,id))if(!team.includes(p))p.injuredUntil=100;
 const free=team[0];s.roster.splice(s.roster.indexOf(free),1);free.contract=0;w.free.push(free);
 assert.deepEqual(new Set(I.eligibleNationals(w,id)),new Set(team));
 assert.ok(I.chooseNationals(w,id,team.map(p=>p.id)));
 w.day=39;w.fixtures.push({day:39,h:id,a:'nESP',type:'intl'});N.prepareDuty(w);
 assert.equal(I.callups(w).nBRA.roster.length,6);assert.ok(w.nationalCamp.members[free.id]);
 team[1].injuredUntil=80;N.prepareDuty(w);assert.equal(I.callups(w).nBRA.roster.length,5);
 team[2].injuredUntil=80;N.prepareDuty(w);
 assert.equal(I.callups(w).nBRA.roster.length,4);assert.ok(C.shortage14(w,w.fixtures.at(-1)));
 assert.ok(!I.chooseNationals(w,id,[]));
});
test('Eenmalige migratie en lokale lichting onafhankelijk van verkoop of Elo',()=>{
 const w=world(),n=w.globe20.nations.nBRA;
 delete n.employer42;delete w.externalRegistry42;
 const member=n.depth21[1],id=member.id,terms=member.contract;
 delete n.depth21[0].contract;const old=n.depth21.length;
 B.migrate42(w);const first=JSON.stringify(n);B.migrate42(w);
 assert.equal(JSON.stringify(n),first);assert.equal(n.depth21.length,old);assert.equal(member.contract,terms);assert.equal(member.id,id);
 assert.ok(n.depth21[0].inferred42);assert.ok(S.validWorld(reload(w)));
 const other=reload(w);other.elo.nBRA=4000;
 other.free.push(other.globe20.nations.nBRA.depth21.shift());
 for(const z of [w,other]){z.year++;I.depth21(z);I.depth21(z)}
 assert.deepEqual(brazil(w).intake14.players,brazil(other).intake14.players);
 assert.equal(w.globe20.nations.nBRA.depth21.length-other.globe20.nations.nBRA.depth21.length,1);
});
test('Een passende invaller, specialist en vijfde basisspeler worden apart gewaardeerd',()=>{
 const w=world(),t=w.teams.c0;
 const set=(p,n)=>Object.assign(p,{power:n,aim:n,mass:n,stamina:n,fit:100,contract:3,profile:'Anker'});
 t.roster.forEach((p,i)=>set(p,i<4?88:i===4?80:60));
 const p=set({...w.free[0]},84),need=R.recruitmentNeed(t);
 assert.ok(R.marginal42(t,p,need).gain>0);
 const sub=set({...w.free[1]},75),m=R.marginal42(t,sub,need);
 assert.equal(m.gain,0);assert.ok(m.bench>0);assert.ok(R.recruitScore(t,sub,10,need)>0);
 const special={...sub,aim:97,mass:53,profile:'Regisseur'};t.style=.5;
 assert.ok(R.marginal42(t,special,R.recruitmentNeed(t)).bench>m.bench);
 assert.ok(R.recruitScore(t,p,t.cash+1,need)<0);
});
test('Na afloop is het bod voorwaardelijk en gaat het bij vrijgave de gewone markt op',()=>{
 let w=world(),s=brazil(w),p=s.roster.find(a=>!a.young42&&a.contract===1),t=w.teams.c0;
 w.day=110;t.cash=500000;
 const q=B.contract42(w,t,null,p),id=p.id;
 const bid={expiry:true,years:q.years,role:q.role,sign:q.fee,weekly:q.weekly,fee:0};
 assert.ok(B.submit42(w,t,s,p,{...bid,fee:1}).reason);
 assert.equal(B.submit42(w,t,s,p,bid).reason,'');
 assert.equal(B.submit42(w,t,s,p,bid).reason,'');
 assert.equal(w.expiring42.length,1);assert.equal(t.cash,500000);assert.ok(s.roster.includes(p));
 const cancel=reload(w);
 assert.ok(S.validWorld(cancel));assert.ok(B.decide42(cancel,id,t.id,'expiry'));
 assert.equal(cancel.expiring42.length,0);
 w=reload(w);s=brazil(w);p=s.roster.find(a=>a.id===id);t=w.teams.c0;
 const kept=reload(w);kept.year++;kept.day=0;
 B.activate42(kept);
 assert.equal(kept.expiring42.length,0);assert.equal(kept.offers.length,0);
 // Test the ordinary release and offer routes on an insolvent employer.
 w.finished=true;w.day=177;I.finishDepth12(w);s.cash=-1000000;B.close42(w);
 assert.equal(w.free.find(a=>a.id===id),p);
 assert.equal(p.prior20.club,s.id);assert.equal(p.contract,0);
 w.year++;w.day=0;w.finished=false;
 const lost=reload(w);lost.teams.c0.cash=-1;lost.teams.c0.playerDue11=10;
 B.activate42(lost);assert.ok(!lost.offers.some(x=>x.id===id));
 B.activate42(w);B.activate42(w);
 assert.deepEqual(w.offers.filter(o=>o.id===id).map(o=>[o.owner,o.week17]),[['free',bid.weekly]]);
 assert.equal(t.cash,500000);assert.equal(membership(w,id).length,1);
});
test('Een externe veteraan kan voor het eerst transfervrij tekenen in een speelbaar land',()=>{
 // This cohort has an actual departing veteran. Retirement and renewal remain voluntary.
 const w=C.createWorld('c0',23902),t=w.teams.c0;t.cash=500000;
 const inLeague=new Set(Object.values(w.teams).flatMap(a=>a.roster.map(x=>x.id)));
 const opening=new Map(B.schools42(w).flatMap(s=>s.roster.filter(x=>!x.young42).map(p=>[p.id,s.id])));
 w.day=177;w.finished=true;I.finishDepth12(w);B.close42(w);
 const veterans=w.free.filter(p=>p.age>=35&&opening.get(p.id)&&!inLeague.has(p.id));
 assert.ok(veterans.length>0);
 w.year++;w.day=0;w.finished=false;
 const p=veterans.find(x=>B.contract42(w,t,null,x,1)?.willing);
 assert.ok(p);assert.equal(p.prior20.club,opening.get(p.id));assert.equal(p.contract,0);
 const q=B.contract42(w,t,null,p,1);
 assert.ok(M.offer(w,'free',p.id,0,1,0,q.role,q.weekly,{sign28:q.fee}));
 for(let i=0;i<20&&!t.roster.includes(p);i++){
  w.day=i;M.settleOffers(w);M.resolve28(w,true);
 }
 assert.ok(t.roster.includes(p));assert.equal(membership(w,p.id).length,1);
 assert.equal(t.cash,money(500000-q.fee));assert.equal(p.week17,q.weekly);
});
test('Twee buitenlandse werkgevers verwerken één betaling en één doorlopende registratie',()=>{
 const w=world(),s=brazil(w),p=s.roster[0],opening=s.cash;
 let buyer,bid,day;
 for(const t of B.schools42(w)){
  if(s===t)continue;
  const old=t.cash;t.cash=500000;
  const q=terms(w,t,s,p),x=B.submit42(w,t,s,p,q);
  if(!x.reason){buyer=t;day=x.due;bid=q;break}
  t.cash=old;
 }
 assert.ok(buyer);assert.ok(S.validWorld(reload(w)));
 w.day=day;B.settle42(w);B.settle42(w);
 assert.equal(membership(w,p.id).length,1);assert.ok(buyer.roster.includes(p));
 assert.equal(buyer.cash,money(500000-bid.fee-bid.sign));assert.equal(s.cash,money(opening+bid.fee));
 assert.equal(w.foreignFlows42[0].fee,0);assert.equal(w.foreignFlows42[0].price,bid.fee);
 assert.ok(S.validWorld(reload(w)));
});
