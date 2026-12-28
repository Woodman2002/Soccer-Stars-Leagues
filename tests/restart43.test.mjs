import {oudeBeginstand} from './beginstand.mjs';
// De concrete scoutopdracht en het vrije bod gebruiken hun gezamenlijke oude beginstand.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_market:M,world_deals:D,world_licence:V,world_finance:F,
 world_competitions:K,world_recruitment:R,world_jobs:J,talent29:T}=await engine();

function close(w){
 w.day=172;w.finished=true;w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
}
function bankrupt(w,clubs){
 for(const t of clubs)t.cash=-1e7;
 w.day=21;V.distress22(w);
 w.day=35;V.distress22(w);
 for(const t of clubs)assert.ok(t.insolvent22&&t.pending22);
}
const sample=C.createWorld('c0',23901),ids=['c1','c34'];
bankrupt(sample,ids.map(id=>sample.teams[id]));
close(sample);
function assessments(w,t){
 const original=D.retention20,seen=new Set();
 D.retention20=(a,b,p,...args)=>{
  if(t===b)seen.add(p.id);
  return original(a,b,p,...args);
 };
 try {M.finalReview42(w,t)} finally {D.retention20=original}
 return seen;
}
function send(w,t,p){
 const start=t.cash;
 for(let d=0;d<25;d++){
  w.day=d;
  const q=T.quote(w,t,null,true);
  T.aiObserve(w,t,{p,fee:0,reserve:0},R.plans14(w,t));
  if(!t.mission29)continue;
  assert.equal(q.reason,'');
  assert.equal(t.mission29[1],q.due);
  assert.equal(t.cash,F.round9(start-q.price));
  return q;
 }
 assert.fail('Geen scoutingopdracht geboekt');
}
for(const id of ids)test(sample.teams[id].name+' kan na doorstart scouten en alle aflopende contracten beoordelen',()=>{
 const w=structuredClone(sample),t=w.teams[id],p=w.free[0];
 assert.ok(!t.insolvent22&&!t.pending22&&t.roster.length===7);
 assert.equal(w.history[0].clubs[id].licence.action,'bankrupt');
 assert.equal(w.estates22.filter(e=>e.id===id).length,1);
 const control=structuredClone(w);
 control.teams[id].licence.action='ok';
 for(const z of [w,control]){
  const team=z.teams[id],order=send(z,team,p);
  const paid=team.cash;
  z.day=order.due-1;T.reviewAI(z,team);
  assert.equal(T.prior(z,team,p),0);
  z.day++;T.reviewAI(z,team);T.reviewAI(z,team);
  assert.equal(team.cash,paid);
  z.day=172;
  const reviewed=assessments(z,team);
  console.log(team.name,team.licence.action,reviewed.size,T.prior(z,team,p));
  if(z===w)w.measured=[reviewed.size,T.prior(z,team,p)];
  else assert.deepEqual(w.measured,[reviewed.size,T.prior(z,team,p)]);
 }
 assert.deepEqual(w.measured,[7,52]);
});

test('Na overdracht blijft een betaald rapport zichtbaar. Annuleren boekt geen tweede bedrag of kennis',()=>{
 const w=structuredClone(sample),t=w.teams.c1,[p,r]=w.free;
 const q=send(w,t,p);
 w.day=q.due;T.reviewAI(w,t);
 assert.equal(t.scoutReports42.length,1);
 assert.equal(t.scoutReports42[0].rows[0].id,p.id);
 assert.equal(t.scoutReports42[0].price29,q.price);
 assert.equal(T.prior(w,w.teams.c34,p),0);
 J.changeEmployer(w,t.id,false,true);
 assert.equal(w.reports15.length,1);
 assert.equal(M.survey21(w,p).full,true);
 assert.equal(T.start(w,'','power',null,0,{},p.id),false);
 const before=t.cash,cost=T.quote(w,t,'',true).price;
 assert.ok(T.start(w,'','aim',null,0,{},r.id));
 const due=w.scout.due;
 assert.equal(t.cash,F.round9(before-cost));
 assert.ok(T.cancel42(w,0));assert.equal(T.cancel42(w,0),false);
 w.day=due;T.complete(w);
 assert.equal(t.cash,F.round9(before-cost));
 assert.equal(T.prior(w,t,r),0);
 assert.equal(w.reports15.length,1);
 assert.equal(F.round9(t.flows.missions29),F.round9(q.price+cost));
});

test('Een risicomijdende club kan een betaalbare studiereis uitstellen. Dezelfde dienst blijft beschikbaar',()=>{
 const w=structuredClone(sample),t=w.teams.c1,p=w.free[0];
 for(const x of t.roster)x.week17=2;
 const plan=R.plans14(w,t);
 let day=0;
 for(;day<26;day++){
  w.day=day;
  T.aiObserve(w,t,{p,fee:0,reserve:0},{...plan,risk:1});
  if(t.mission29)break;
 }
 assert.equal(t.mission29[0],p.id);
 const z=structuredClone(sample),a=z.teams.c1;
 z.day=day;
 for(const x of a.roster)x.week17=2;
 const q=T.quote(z,a,null,true),before=a.cash;
 assert.ok(!q.reason&&q.afterClose43<0);
 T.aiObserve(z,a,{p:z.free[0],fee:0,reserve:0},{...plan,risk:0});
 assert.ok(!a.mission29&&a.cash===before);
 assert.equal(t.cash,F.round9(before-q.price));
});

test('Back-up met oude uitspraak houdt een nieuw verbod, openstaand loon en de twee afgerekende boedels',async()=>{
 const copy=structuredClone(sample),a=copy.teams.c1;
 a.licence=structuredClone(copy.history[0].clubs[a.id].licence);
 delete copy.estates22.find(x=>x.id===a.id).restarted43;
 a.playerDue11=.873;
 a.watch11={level:6,ban:true,action:'ban',deficit:0,shortfall:.873,reserve:0,
  initial:.873,started:0,sinceYear:2,lateDay:0,lateYear:2,deadline:28};
 const before=JSON.stringify([a.roster,a.cash,a.debt20,a.watch11,a.playerDue11,copy.estates22]);
 const packed=await S.backupFile({format:'ssl-backup-1',w:copy});
 const {w}=await S.readBackupFile(packed),t=w.teams.c1;
 assert.ok(S.validWorld(w));
 V.openRestarts43(w);V.openRestarts43(w);V.restart22(w,t);
 assert.equal(t.licence.action,'ok');
 assert.equal(w.history[0].clubs[t.id].licence.action,'bankrupt');
 assert.equal(JSON.stringify([t.roster,t.cash,t.debt20,t.watch11,t.playerDue11,w.estates22]),before);
 assert.ok(V.banned(t,w.year));
 assert.equal(V.permit11(w,t,'loan',0,1).ok,false);
 assert.equal(V.permit11(w,t,'transfer',0,1).ok,false);
 assert.equal(T.quote(w,t,null,true).reason.length>0,true);
 for(const inconsistent of [{insolvent22:true},{bridge22:{amount:4}},{withdrawn22:w.year},{founded21:{year:1}}]){
  const original=structuredClone(w.history[0].clubs[t.id].licence);
  const x={...t,...inconsistent,licence:structuredClone(original)};
  V.openRestarts43({...w,teams:{[t.id]:x}});
  assert.deepEqual(x.licence,original);
 }
});

test('Een tweede echte uitspraak heeft een eigen boedel en zeven nieuwe namen. Geen herhaling bij leegte of gemiste inschrijving',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 const old=t.roster.map(p=>p.id),closed=structuredClone(w.estates22.find(e=>e.id===t.id));
 const late=structuredClone(w),l=late.teams.c1;
 l.pending22=true;late.registered42=late.year;
 late.day=90;
 V.restart22(late,l);
 assert.ok(l.pending22);
 assert.equal(K.enrol22(late,l),false);
 l.roster.length=0;V.restart22(late,l);
 assert.equal(l.roster.length,0);
 bankrupt(w,[t]);const count=w.estates22.length;
 V.restart22(w,t);
 assert.ok(t.insolvent22&&t.bridge22);
 assert.equal(t.roster.length,0);
 close(w);
 const events=w.estates22.filter(e=>e.id===t.id);
 assert.deepEqual(events.map(x=>[x.year,x.restarted43]),[[1,2],[2,3]]);
 assert.deepEqual(events[0],closed);
 assert.ok(w.estates22.length>=count);
 assert.equal(t.licence.action,'ok');assert.equal(t.licence.bankruptcies,2);
 assert.equal(t.cash,events[1].loan);
 assert.equal(t.debt20,t.cash);
 assert.equal(new Set([...old,...t.roster.map(p=>p.id)]).size,14);
 assert.equal(t.roster.length,7);
 assert.deepEqual(w.history.slice(0,2).map(h=>h.clubs[t.id].licence.action),['bankrupt','bankrupt']);
 const snapshot=structuredClone(t);
 V.restart22(w,t);V.openRestarts43(w);
 assert.deepEqual(t,snapshot);
});

test('Een bindende handtekening sluit het dossier. Een weggevallen bod geeft nog één herbeoordeling',()=>{
 const w=structuredClone(sample),t=w.teams.c34,[gone,open]=t.roster;
 w.day=172;
 w.summer42=[{id:gone.id,from:t.id,to:'c0',weekly:1,fee:0,signing:0,summer42:true}];
 w.preBids42=[{id:open.id,from:t.id,to:'c0',day:171,due:172}];
 const seen=assessments(w,t);
 assert.equal(seen.size,5);assert.ok(!seen.has(gone.id)&&!seen.has(open.id));
 assert.deepEqual(w.closingReview42,[[t.id,[open.id]]]);
 w.preBids42=[];
 const original=D.retention20,review=[];
 D.retention20=(a,b,p,...args)=>{
  if(t===b)review.push(p.id);
  return original(a,b,p,...args);
 };
 try {M.resolvePre42(w);M.resolvePre42(w)} finally {D.retention20=original}
 assert.deepEqual(review,[open.id]);assert.equal(gone.contract,1);
 assert.equal(M.agreement14(w,gone).to,'c0');
});

test('Alleen overdraagbare rechten na clausules kunnen herstel ondersteunen. Er volgt geen kasontvangst',()=>{
 const w=structuredClone(sample),t=w.teams.c1,[a,b,c]=t.roster,original=t.cash;
 assert.equal(V.report11(w,t).recovery43.contracts,0);
 for(const p of [a,b,c]){
  p.contract=2;p.terms20={buyout:1};
 }
 b.coverSlot=0;c.loan={owner:'c0',share:1};
 const r=V.report11(w,t).recovery43;
 assert.equal(r.contracts,1);assert.equal(r.players,1);
 a.terms20.buyout=10;
 const gross=V.report11(w,t).recovery43.players;
 a.sellOn={holder:t.id,price:0,percent:20,club:'c0'};
 assert.equal(V.report11(w,t).recovery43.players,gross-D.resaleShare(a,t.id,gross));
 assert.equal(t.cash,original);
});

test('Dezelfde euro bij één debiteur biedt geen dubbele dekking. Datering en echte promotievoorwaarden blijven gelden',()=>{
 const w=structuredClone(sample),[a,b,payer]=[w.teams.c1,w.teams.c34,w.teams.c0];
 payer.cash=10;
 const claim={to:payer.id,from:a.id,year:w.year+1,day:1,amount:7};
 const other={...claim,from:b.id};
 w.globe20.bills=[claim,other];
 const cover=()=>[a,b].map(t=>V.report11(w,t).near);
 assert.deepEqual(cover(),[0,0]);w.globe20.bills.reverse();
 assert.deepEqual(cover(),[0,0]);other.day=84;
 assert.deepEqual(cover(),[7,0]);
 payer.cash=14;assert.deepEqual(cover(),[7,7]);
 payer.playerDue11=.001;assert.deepEqual(cover(),[7,0]);delete payer.playerDue11;
 other.conditional=true;other.base=1;
 assert.deepEqual(cover(),[7,0]);
 other.year=w.year;assert.deepEqual(cover(),[7,7]);
 payer.division=1;assert.deepEqual(cover(),[7,0]);
 assert.equal(payer.cash,14);
});

test('Na een doorstart blijven echte vroege onderhandelingen mogelijk. Vaste contracten krijgen geen tweede bod',()=>{
 const w=structuredClone(sample),clubs=ids.map(id=>w.teams[id]),reviewed=new Set();
 const original=D.retention20;
 D.retention20=(a,t,p,...args)=>{
  if(clubs.includes(t))reviewed.add(p.id);
  return original(a,t,p,...args);
 };
 for(const t of clubs){
  t.cash=500;
  for(const p of t.roster)p.starts=1;
 }
 try{
  for(const day of [26,35,48,59,76,85]){
   w.day=day;D.planWindow20(w);
  }
 }finally{D.retention20=original}
 w.day=172;
 for(const t of clubs){
  const kept=t.roster.filter(p=>p.contract>1);
  console.log(t.name,reviewed.size,kept.length);
  assert.ok(kept.length>0&&kept.every(p=>reviewed.has(p.id)));
  const last=assessments(w,t);
  assert.ok(kept.every(p=>!last.has(p.id)));
 }
});
test('Na opheffing vervallen de aandelen eenmalig. De loopbaan en het privévermogen blijven beschikbaar',async()=>{
 const w=structuredClone(sample),employer=w.club;
 assert.ok(D.payPrivate21(w,10000,'Loopbaan','c1'));
 const initial=w.private21.cash;
 assert.match(D.foundOwner21(w,{name:'Sport & Staal',place:'Alkmaar',stadium:'Sterrenpark',
  country:'Nederland',capital:8000,mark:'Bal',vision:'Jeugd',colour:'#ffeedd',trim:'#221122'}),/opgericht/);
 const t=w.teams[w.owner21.active],id=t.id;
 assert.equal(w.owner21.portfolio[id].pct,100);
 assert.equal(w.private21.cash,initial-8000);
 bankrupt(w,[t]);assert.equal(w.private21.cash,initial-8000);close(w);
 assert.equal(w.teams[id],undefined);
 assert.ok(w.defunct22[id].name===t.name);
 assert.ok(!w.owner21.active&&!w.owner21.portfolio[id]);
 assert.equal(w.owner21.book.filter(x=>x.id===id&&x.what==='Aandelen vervallen').length,1);
 assert.ok(!w.fixtures.some(f=>f.h===id||f.a===id));
 assert.equal(w.history[0].clubs[id].licence.action,'bankrupt');
 const earned=w.private21.entries.slice(0,w.private21.entries.findIndex(x=>x[2].startsWith('Oprichting')));
 assert.ok(earned.every(x=>x[5]===employer&&x[3]>0));
 assert.equal(w.private21.cash,initial-8000+earned.reduce((sum,x)=>sum+x[3],0));
 assert.equal(w.club,employer);
 const packed=await S.backupFile({format:'ssl-backup-1',w});
 const z=(await S.readBackupFile(packed)).w;
 assert.ok(S.validWorld(z));
 V.finishClosures22(z);V.openRestarts43(z);
 assert.equal(z.owner21.book.filter(x=>x.id===id&&x.what==='Aandelen vervallen').length,1);
 assert.ok(!z.teams[id]&&z.teams[z.club]);
});

test('Een late kandidaat keert via dezelfde inschrijving terug, ongeacht de historische teller',()=>{
 const source=structuredClone(sample),t=source.teams.c1;
 t.pending22=true;t.cash=500;
 for(const p of t.roster)p.contract=3;
 source.day=90;source.registered42=source.year;
 assert.equal(K.enrol22(source,t),false);
 const opening=(bankruptcies,withoutGround)=>{
  const w=structuredClone(source),a=w.teams.c1;
  a.licence.bankruptcies=bankruptcies;
  if(withoutGround)a.absent9.push('stand');
  const old=w.estates22.length;
  close(w);
  assert.equal(w.estates22.length,old);
  assert.equal(!!a.pending22,withoutGround);
  const games=w.fixtures.filter(f=>['cup','wait'].includes(f.type)&&[f.h,f.a].includes(a.id));
  assert.equal(games.length>0,!withoutGround);
  return [a.cash,a.debt20,a.roster.map(p=>p.id),games.map(f=>[f.day,f.h,f.a])];
 };
 for(const withoutGround of [false,true])assert.deepEqual(opening(1,withoutGround),opening(0,withoutGround));
});

test('Een rapport vóór de deadline ondersteunt een concreet bod. Dezelfde informatie heft een nieuw verbod niet op',async()=>{
 const source=oudeBeginstand(23901),id='p1e1in8a-0';
 bankrupt(source,ids.map(id=>source.teams[id]));
 close(source);
 J.changeEmployer(source,'c1',false,true);
 const free=source.free.find(p=>p.id===id);
 const initial=M.scouting20(source,free),cash=source.teams.c1.cash;
 assert.ok(T.start(source,'','power',null,0,{},id));
 const {due,price29}=source.scout;
 const packed=await S.backupFile({format:'ssl-backup-1',w:source});
 const restored=(await S.readBackupFile(packed)).w;
 assert.ok(S.validWorld(restored));
 for(const forbidden of [false,true]){
  const w=structuredClone(restored),t=w.teams.c1,p=w.free.find(x=>x.id===id);
  w.day=due;T.complete(w);T.complete(w);
  assert.equal(w.reports15.length,1);assert.equal(M.scouting20(w,p),initial+52);
  assert.equal(t.cash,F.round9(cash-price29));
  const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
  assert.ok(q.willing);
  const weekly=D.euros17(q.weekly*1.1);
  if(forbidden)t.watch11={level:6,ban:true,action:'ban'};
  assert.equal(M.offer(w,'free',id,0,3,0,q.role,weekly,{sign28:q.fee}),!forbidden);
  for(let day=due;day<due+4;day++){
   w.day=day;M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
  }
  assert.equal(w.free.some(x=>x.id===id),forbidden);
  assert.equal(t.roster.filter(x=>x.id===id).length,Number(!forbidden));
  assert.equal(t.cash,F.round9(cash-price29-(forbidden?0:q.fee)));
  if(!forbidden){
   assert.equal(p.contract,3);assert.equal(p.week17,weekly);
   console.log(t.name,p.name,due,price29,initial,weekly,q.fee);
  }
 }
});
