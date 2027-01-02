import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_transfer_terms:{squadOutlook:G},world_storage:S,world_career:C,world_deals:D,
 world_loans:L,world_market:M,world_recruitment:R,world_competitions:T,world_emergency:E,
 core_players:Q}=await engine('ui/game.js','ui/career.js');
const sample=C.createWorld('c134',23901);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const ids=players=>players.map(p=>p.id).sort();
test('Dag 16, 17 vóór en na de controle, dag 18. Een open bod is nooit een vijfde ondertekening',async()=>{
 for(const size of [4,5,6]){
  const w=structuredClone(sample),t=w.teams.c134;
  t.roster.splice(size);
  const p=w.free[0];
  w.offers.push({owner:'free',bid:0,id:p.id,name:p.name,due:17,expires:21});
  const copy=await restore(w);
  for(const u of [w,copy])for(const [day,closed] of [[16,false],[17,false],[17,true],[18,true]]){
   const team=u.teams[t.id];u.day=day;
   if(closed)u.registered42=u.year;
   const today=G.at(u,team,day);
   assert.equal(today.ready.length,size);
   assert.equal(T.registrationGap42(u,team),Math.max(0,5-size));
   const plan=R.registration43(u,team);
   assert.equal(plan.year,w.year+Number(closed));
   if(!closed)assert.equal(G.registration(u,team,plan),String(size));
   assert.ok(!ids(plan.players).includes(p.id));
  }
 }
});
test('Nwosu wordt precies één keer verwacht. Inclusief de laatste huurdag, de terugkeer en de besliste inschrijving',async()=>{
 const w=structuredClone(sample),t=w.teams.c134,s=w.teams.c17,p=s.roster.find(a=>a.name==='Tariq Nwosu');
 t.pending22=true;t.roster.length=4;t.search28={[p.id]:[s.id,26]};
 w.fixtures=w.fixtures.filter(f=>![f.h,f.a].includes(t.id));
 delete w.invitation;
 w.day=w.prepared=17;
 const offer=G.transfer(w,t,p,17,86,p.week17);
 assert.match(offer,/Tariq Nwosu · Basis/);assert.match(offer,/Terug op/);
 assert.equal(G.at(w,t,17).ready.length,4);
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 assert.equal(G.transfer(w,t,p,17,86,p.week17),'');
 for(const u of [w,await restore(w)]){
  const before=JSON.stringify(u);
  for(const day of [17,18,85,86,87,153,157]){
   const h=G.at(u,u.teams[t.id],day),n=G.at(u,u.teams[s.id],day);
   assert.equal(h.ready.length,day<86?5:4);
   assert.equal(ids(n.ready).includes(p.id),day>=86);
   assert.equal([...n.ready,...h.ready].filter(x=>x.id===p.id).length,1);
  }
  assert.ok(!ids(G.summer(u,u.teams[t.id]).plan.players).includes(p.id));
  assert.ok(ids(G.summer(u,u.teams[s.id]).ending).includes(p.id));
  assert.equal(JSON.stringify(u),before);
 }
});
test('Dezelfde selectie, vijf eigen, vijf aanwezig, fit, in vaste volgorde en bij aftrap',()=>{
 const w=structuredClone(sample),t=w.teams.c134,s=w.teams.c17;
 const away=t.roster.shift(),loan=s.roster.shift();
 away.loan={owner:t.id,share:1};loan.loan={owner:s.id,share:.5};
 t.roster.push(loan);s.roster.push(away);L.loanChange22(w);
 const f=w.fixtures.find(f=>[f.h,f.a].includes(t.id));
 w.day=f.day;
 const level=(p,r)=>Object.assign(p,{power:r,mass:r,aim:r,stamina:r,fit:100,contract:3});
 t.roster.forEach((p,i)=>level(p,80-i));
 level(away,96);level(loan,93);
 t.roster[0].injuredUntil=w.day+8;
 const fixed=t.roster.slice(0,5),own=R.registration43(w,t,0).owned;
 const best=list=>list.toSorted((a,b)=>Q.overall(b)-Q.overall(a)).slice(0,5);
 const ready=G.at(w,t,w.day).ready;
 assert.ok(best(own).includes(away)&&!best(own).includes(loan));
 assert.ok(!best(t.roster).includes(away)&&best(t.roster).includes(loan));
 assert.ok(fixed.includes(t.roster[0])&&!ready.includes(t.roster[0]));
 assert.deepEqual(ids(ready),ids(t.roster.filter(p=>E.playable(w,t,p))));
 assert.equal(best(ready)[0],loan);
 const m=C.matchFor(w,f),side=Number(f.a===t.id);
 const played=m.on[side].map(i=>m.teams[side].roster[i]);
 assert.deepEqual(ids(played),ids(ready.slice(0,5)));
 assert.ok(!ids(played).includes(away.id));
});
test('Een schorsing, blessure en oproep zijn verschillende oorzaken. Inschrijving en wedstrijd zijn verschillende toetsen',()=>{
 const w=structuredClone(sample),t=w.teams.c134;
 t.roster.splice(7);w.day=10;
 const [a,b,c]=t.roster;
 a.injuredUntil=17;b.suspended20=18;
 w.nationalCamp={end:20,members:{[c.id]:true}};
 const plan=R.registration43(w,t);
 assert.equal(G.registration(w,t,plan),'5–6');
 assert.equal(G.range(G.at(w,t,17)),'4–5');
 assert.equal(G.at(w,t,21).ready.length,7);
 const q=G.estimate(w,t,a,1);
 assert.equal(G.status(w,t,q,17).high,Infinity);
 const html=G.transfer(w,t,q,17,24,1);
 assert.equal(html,'');
});
test('Volgende inschrijving telt terugkeer, verplichte koop, verkoop en voorcontract één keer. Een wens, open optie of jeugdspeler telt nog niet',()=>{
 const w=structuredClone(sample),t=w.teams.c1,s=w.teams.c3;
 M.intake12(w,t,1);w.year=2;w.day=131;t.roster.splice(8);
 const [rent,must,option,pre,old,open,...secure]=t.roster;
 const [back,sold,arrival,proposed]=s.roster;
 for(const p of [...t.roster,...s.roster])p.contract=3;
 rent.loan={owner:s.id,option:20,share:.5};
 must.loan={owner:s.id,must28:true,option:30,share:.5,agreed17:{weekly:4,years:2,role:5}};
 back.loan={owner:t.id,option:25,share:.75,paused17:{role:3}};
 sold.loan={owner:t.id,must28:true,option:40,share:.5,agreed17:{weekly:2,years:3,role:4}};
 L.loanChange22(w);
 option.contract=pre.contract=old.contract=open.contract=arrival.contract=proposed.contract=1;
 option.terms20={extend:true};
 const signature=(p,from,to)=>({id:p.id,from:from.id,to:to.id,weekly:3,years:3,role:4,year:w.year,summer42:true});
 w.summer42=[signature(pre,t,s),signature(arrival,s,t)];
 w.preBids42=[signature(proposed,s,t),signature(open,t,s)];
 secure[0].age=38;secure[0].rel21={ask:'retire'};
 const before=JSON.stringify(w);
 const {plan,ending}=G.summer(w,t);
 assert.deepEqual(ids(plan.players),ids([must,...secure,back,arrival]));
 assert.equal(G.registration(w,t,plan),'5');
 assert.deepEqual(ids(ending),ids([option,old,open]));
 assert.ok(plan.youth.length);
 assert.equal(JSON.stringify(w),before);
});
test('De groepsraming telt alleen extra beloofde minuten een tweede keer. De band levert geen speeltijd op',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 t.roster.splice(7);
 for(const p of t.roster)p.mood17.role=7;
 assert.match(G.roles(w,t),/Meer speeltijd gevraagd/);
 for(const p of t.roster)p.mood17.role=4;
 const [a,b]=t.roster;
 a.mood17.promise20={kind:'minutes',goal:180,total:20,left:2};
 b.mood17.promise20={kind:'start',goal:1,total:0,left:1};
 const roles=G.roles(w,t);
 assert.match(roles,/160′ in 2 duels/);
 assert.match(roles,/40′ per duel/);
 assert.match(roles,/Basisplaats binnen 1 duel/);
 t.captain21=b.id;t.vice14=a.id;
 assert.equal(G.roles(w,t),roles);
 assert.equal(D.relations21.captain(t,t.roster.filter(p=>p!==b)),a);
});
test('De prognose gebruikt de medische bandbreedte, ook bij een bekend revalidatietraject',()=>{
 const w=structuredClone(sample),t=w.teams.c134;
 const p=t.roster[0];
 w.day=2;
 C.health21.injury(w,p,{kind:'Spierblessure',days:15},t);
 const first=G.entry(w,t,R.registration43(w,t)),forecast=G.recovery(w,t,p,2,24);
 assert.ok(first.pending.has(p.id));
 assert.ok(forecast>0);
 const old=C.health21.interval14(t,p,w.day);
 p.med12.clear++;p.injuredUntil++;p.health21[4]++;p.med12.injuries[0].days++;
 assert.deepEqual(C.health21.interval14(t,p,w.day),old);
 assert.equal(G.recovery(w,t,p,2,24),forecast);
 assert.deepEqual(G.entry(w,t,R.registration43(w,t)),first);
});
