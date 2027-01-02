import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G,core_players:Q,
 world_competitions:K,world_licence:V}=await engine();
const sample=C.createWorld(null,23901);
const money=F.round9;
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function award(w){
 w.day=1;
 for(const t of Object.values(w.teams))F.licence9(w,t);
 w.day=17;K.registration22(w);w.registered42=w.year;
}

test('VH1. Schooluren alle niveaus, begrensd door eigen gebruik, veldstaat, lokale vraag en maximumprijs',()=>{
 for(const seed of [23901,44110,548]){
  const w=seed===23901?sample:C.createWorld(null,seed),all=Object.values(w.teams);
  const x=all.map(t=>F.fieldUse44(w,t));
  assert.ok(x.some(f=>f.capacity>0&&!f.demand&&!f.hours));
  assert.ok(x.some(f=>!f.capacity&&f.demand&&!f.hours));
  assert.ok(x.some(f=>f.capacity>=40&&f.demand&&!f.hours));
  assert.ok(x.some(f=>f.hours&&f.demand>f.capacity));
  for(const [i,t] of all.entries()){
   const f=x[i],s=F.settlement(w,t);
   assert.ok(f.hours%40===0&&f.hours<=f.demand&&f.hours<=f.capacity);
   assert.ok(f.capacity<=40*(5*2.5-(G.level(t,'academy')?3:0)));
   assert.equal(s.fieldHours44,f.used);
   assert.equal(s.fieldGross44,f.hours*f.rate/1000);
   assert.equal(s.fieldCost44,f.hours*f.cost/1000);
   assert.equal(s.fieldNet44,money(s.fieldGross44-s.fieldCost44));
   assert.equal(s.venue42,money(t.site37.letting42.rate+f.net));
   assert.equal(F.venueRate42(w,t),s.venue42);
   assert.equal(F.settlement(w,t,null,1,true).venue42,t.site37.letting42.rate);
   assert.equal(F.paidIncome11(w,t),0);
  }
  const offered=[0,1,2,3,4].map(d=>all.filter(t=>t.division===d&&t.site37.field44.hours).length);
  assert.ok(offered.every(n=>n>0));
  console.log({seed,offered,netto_euro:Math.round(x.reduce((s,f)=>s+f.net,0)*1000)});
 }
});

test('VH2. Identiek veldcontract ongeacht kas, divisie, loon, mens, wachtstatus of zaalruimte',()=>{
 const w=structuredClone(sample),t=w.teams.c1,quote=F.fieldUse44(w,t);
 assert.ok(quote.hours&&quote.net>0);
 const basis=F.openingBasis42(w,t,t.manager),annual=F.settlement(w,t,null,1,true);
 delete t.site37.field44;
 assert.deepEqual(F.openingBasis42(w,t,t.manager),basis);
 assert.deepEqual(F.settlement(w,t,null,1,true),annual);
 for(const human of [true,false]){
  w.club=human?t.id:'c2';delete w.unemployed20;
  t.division=human?4:1;t.cash=human?-1e5:1e5;t.pending22=human;t.absent9=['commerce'];
  t.roster[0].week17=human?998:.1;
  delete t.site37.field44;F.groundYear42(w);
  assert.deepEqual(F.fieldUse44(w,t),quote);
  assert.equal(t.site37.letting42.rate,0);
  assert.equal(F.settlement(w,t).venue42,quote.net);
 }
});

test('VH3. Eén netto betaling per geleverd vol uur, ook bij niet-deelname, 52 betaalweken en herladen',async()=>{
 const w=structuredClone(sample),t=w.teams.c237;
 for(const p of t.roster.slice(0,-4))p.injuredUntil=26;
 const quote=K.registrationBudget43(w,t);
 assert.ok(quote.absent.fieldHours44>0);
 award(w);assert.ok(t.pending22);
 const total=F.settlement(w,t),room=t.site37.letting42.rate;
 assert.equal(total.venue42,quote.absent.income);
 assert.equal(total.income,total.venue42);
 assert.equal(total.rights+total.wageAid42+total.relief42,0);
 let last=0;
 for(let week=1;week<=52;week++){
  const portion=week/52,f=F.fieldUse44(w,t,portion);
  w.day=D.payDay11(w,week);
  assert.equal(f.used,Math.floor(portion*f.hours));
  assert.ok(f.used>=last);last=f.used;
  F.month11(w,portion);
  const paid=F.paidIncome11(w,t);
  assert.equal(paid,money(room*portion+f.net));
  assert.equal(paid,F.settlement(w,t,null,portion).venue42);
  const cash=t.cash;F.month11(w,portion);assert.equal(cash,t.cash);
  if(week===19){
   const saved=await restore(w),u=saved.teams[t.id];
   assert.ok(S.validWorld(saved));
   assert.deepEqual(F.fieldUse44(saved,u,portion),f);
   F.month11(saved,portion);
   assert.equal(u.cash,cash);
   for(const edits of [{hours:999},{capacity:1},{end:2},{demand:0},{cost:50,rate:24}]){
    const old=u.site37.field44;
    u.site37.field44={...old,...edits};
    assert.equal(S.validWorld(saved),false);
    u.site37.field44=old;
   }
  }
 }
 assert.equal(last,total.fieldHours44);
 assert.equal(F.paidIncome11(w,t),total.income);
});

test('VH4. Openingsprocedure zonder terugwerkende kracht, geen ongevraagde herboeking na verhuizing, verkoop of bouw',()=>{
 for(const kind of ['stand','training','werk']){
  const w=structuredClone(sample),t=w.teams.c1,rooms=t.site37.letting42.rate;
  const full=F.fieldUse44(w,t);
  w.day=49;const part=D.portion11(w),before=F.fieldUse44(w,t,part);
  F.month11(w,part);
  const paid=F.paidIncome11(w,t);
  assert.ok(before.used>0&&before.used<full.used);
  if(kind==='werk'){
   t.cash=1e5;
   const proposal=G.buildingProposal(w,t,'training','upgrade');
   assert.equal(G.estimate(w,t,proposal).lost,money(full.net-before.net));
   assert.ok(G.buildFacility(w,t,'training','upgrade'));
   assert.ok(G.cancel(w,t,'training'));
  }else{
   t.cash=-1;
   assert.equal(G.saleTerms11(w,t,kind).fieldLoss44,money(full.net-before.net));
   assert.ok(G.emergencySale(w,t,kind));
  }
  assert.equal(F.fieldUse44(w,t).used,before.used);
  assert.equal(F.fieldUse44(w,t).net,before.net);
  assert.equal(F.fieldUse44(w,t).end,part);
  assert.equal(F.accruedIncome42(w,t,part),paid);
  F.groundYear42(w,true);
  const current=F.settlement(w,t);
  assert.equal(current.venue42,money((kind==='stand'?part:1)*rooms+before.net));
  w.day=172;F.month11(w,1);
  assert.equal(F.paidIncome11(w,t),current.income);
  w.year++;w.day=0;F.groundYear42(w);
  if(kind!=='werk')assert.equal(F.fieldUse44(w,t).capacity,0);
 }
});

test('VH5. Extra gebruik verhoogt slijtage, werkzaamheden en een uitgeput veld bieden geen lesuren',()=>{
 const w=structuredClone(sample),t=w.teams.c1,other=structuredClone(t);
 delete other.site37.field44;
 w.day=172;G.ageSites(w,t);G.ageSites(w,other);
 assert.ok(G.state(t,'training')<G.state(other,'training'));
 assert.equal(G.state(t,'stand'),G.state(other,'stand'));
 w.year++;w.day=0;t.cash=1e6;
 assert.ok(G.buildFacility(w,t,'training','upgrade'));
 F.groundYear42(w);
 assert.equal(F.fieldUse44(w,t).capacity,0);
 assert.ok(G.cancel(w,t,'training'));
 w.year++;w.day=0;t.site37.training.state=0;F.groundYear42(w);
 assert.equal(F.fieldUse44(w,t).capacity,0);
});

test('VH6. Nieuwe inschrijving vergoedt uitsluitend werkelijke diensten. Ongebruikte ruimte is geen loonsubsidie',()=>{
 const w=structuredClone(sample);award(w);
 const clubs=Object.values(w.teams).filter(t=>t.division===4);
 assert.equal(clubs.length,16);
 for(const t of clubs){
  const desk=t.site37.desk42,s=F.settlement(w,t);
  assert.ok(desk.confirmed&&desk.invoices>0);
  assert.equal(desk.payLimit,0);
  assert.equal(s.relief42,desk.invoices);
  assert.equal(F.payrollShare42(w,t,1,1e9),0);
  assert.equal(s.wageAid42,0);
  const high=structuredClone(t);
  for(const p of high.roster)p.week17*=20;
  assert.equal(F.settlement(w,high).relief42,s.relief42);
  assert.equal(F.budgetForecast(w,high).wageAid42,0);
  assert.equal(F.budgetForecast(w,t).wageAid42,0);
  assert.equal(s.income,money(s.rights+s.venue42));
  assert.equal(F.settlement(w,{...t,pending22:true}).relief42,0);
 }
 w.day=172;F.month11(w,1);
 for(const t of clubs){
  assert.equal(t.flows.wageCovered42||0,0);
  assert.equal(F.paidIncome11(w,t),F.settlement(w,t).income);
 }
});

test('VH7. Oude afspraak blijft geldig tot sluiting. Geen extra veldhuur na inlezen of volgende loontoekenning',async()=>{
 const w=structuredClone(sample);award(w);
 const t=w.teams.c237;
 t.site37.desk42.payLimit=18.006;
 delete t.site37.field44;
 const saved=await restore(w),u=saved.teams[t.id];
 F.groundYear42(saved,true);
 assert.equal(F.fieldUse44(saved,u),null);
 assert.ok(F.settlement(saved,u).wageAid42>0);
 saved.day=172;F.month11(saved,1);
 assert.equal(u.flows.wageCovered42,F.settlement(saved,u).wageAid42);
 saved.year++;saved.day=0;F.openBooks(u);F.groundYear42(saved);
 saved.day=1;F.licence9(saved,u);
 saved.day=17;F.groundYear42(saved,true);
 assert.equal(u.site37.desk42.payLimit,0);
 assert.equal(F.settlement(saved,u).wageAid42,0);
 assert.equal(F.fieldUse44(saved,u).year,saved.year);
});

test('VH8. Bij liquidatie blijven alleen geleverde uren en gemeten zaalhuur in het verkorte jaar',()=>{
 const w=structuredClone(sample);award(w);
 const t=w.teams.c237;
 w.day=35;const part=D.portion11(w),f=F.fieldUse44(w,t,part);
 const room=t.site37.letting42.rate;
 assert.ok(f.net>0);
 t.cash=-1e9;t.deadline22={year:w.year,day:w.day};
 V.distress22(w);
 assert.equal(t.withdrawn22,w.year);
 assert.equal(t.ledger.fieldNet44,f.net);
 assert.equal(t.ledger.fieldHours44,f.used);
 assert.equal(t.ledger.venue42,money(room*part+f.net));
 assert.equal(t.ledger.wageAid42,0);
 assert.equal(F.fieldUse44(w,t),null);
});

function insolvency(year,ids){
 const w=structuredClone(sample);
 w.year=year;if(year>1)D.init20(w);
 for(const id of ids)w.teams[id].cash=-1e7;
 w.day=21;V.distress22(w);
 w.day=35;V.distress22(w);
 w.day=172;w.finished=true;
 for(const id of ids)assert.ok(w.teams[id].insolvent22);
 return w;
}
function restart(w,ids){
 const selected={};
 for(const id of ids){
  const t=w.teams[id];
  V.restart22(w,t);F.openBooks(t);
  const x=w.estates22.find(e=>e.id===id).selection44;
  assert.equal(t.roster.length,7);
  assert.equal(t.cash,t.debt20);
  assert.equal(x.candidates,x.initial>x.initialRoom?9:7);
  assert.ok(x.cheapest<=x.pay&&x.pay<=x.initial);
  assert.equal(x.pay,money(52*t.roster.reduce((s,p)=>s+p.week17,0)));
  for(const p of t.roster){
   assert.equal(p.mood17.role,D.fitRole(t,p));
   assert.equal(p.week17,D.initialWage12(t,p,p.mood17.role));
   assert.ok(p.contract===1&&!p.loan&&p.joined17===w.year+1);
  }
  selected[id]={...x,players:t.roster.map(p=>p.id)};
 }
 w.year++;V.openRestarts43(w);K.setupSeason(w);D.init17(w);D.init20(w);
 for(const id of ids){
  const t=w.teams[id],x=selected[id],q=K.registrationBudget43(w,t);
  assert.equal(x.coach,D.managerCost21(w,t));
  assert.equal(x.service,F.charges10(w,t).service);
  assert.equal(x.pay,F.playerCost11(w,t).payroll);
  assert.equal(x.missing,q.absent.closing);
  assert.equal(x.annual,money(q.entered.closing+x.pay-(x.sponsor+Math.max(0,x.gate))*(1-t.board20.risk)));
  assert.equal(x.early,money((t.cash-q.entered.licence)/D.portion11(w,17)+q.entered.income-x.coach));
 }
 return selected;
}
test('VH9. Eén lokale proefgroep, geen betaalgarantie. Wisselende spelerskeuze bij omgekeerde volgorde van doorstarts',()=>{
 const ids=['c233','c235','c234'],w=insolvency(9,ids);
 const before=structuredClone(w),recorded=structuredClone(w);
 // Independent replay with only the former whole-euro quote for new
 // contracts. Check against the actual 7f445440cb9b restart, including
 // the seven individual salaries. Never apply this to the live run.
 const step=Q.weeklyOffer49;
 let old;
 try{
  Q.weeklyOffer49=amount=>Math.max(1,Math.round(amount*1000))/1000;
  old=restart(recorded,ids);
 }finally{Q.weeklyOffer49=step}
 const salaries=(world,id)=>world.teams[id].roster.map(p=>Math.round(p.week17*1000));
 assert.equal(old.c234.initial,38.792);
 assert.equal(old.c234.pay,33.904);
 assert.equal(old.c234.cheapest,32.76);
 assert.deepEqual(salaries(recorded,'c234'),[87,120,112,69,115,53,96]);
 assert.equal(old.c233.initial,35.776);
 assert.equal(old.c233.pay,35.672);
 assert.ok(old.c233.pay<old.c233.initial&&old.c233.basis>old.c233.initialFive);
 const x=restart(w,ids),reverse=restart(before,ids.slice().reverse());
 assert.deepEqual(x,reverse);
 assert.equal(x.c233.dates,4);
 assert.equal(x.c234.initial,38.792);
 assert.equal(x.c234.pay,33.8);
 assert.equal(x.c234.cheapest,32.812);
 assert.deepEqual(x.c234.players,old.c234.players);
 assert.deepEqual(salaries(w,'c234'),[87,120,110,69,115,53,96]);
 assert.equal(w.teams.c234.roster[2].name,'Thibaut Pauwels');
 // With the new quotes Tubize's former seven now cost more than the
 // starting squad. They are no longer a saving. A different candidate
 // can secure a cheaper but weaker team. Neither budget is guaranteed.
 const prior=recorded.teams.c233;
 const repriced=prior.roster.map(p=>D.initialWage12(prior,p,D.fitRole(prior,p)));
 assert.equal(money(52*repriced.reduce((a,b)=>a+b,0)),35.776);
 assert.equal(x.c233.initial,35.724);
 assert.equal(x.c233.pay,31.824);
 assert.equal(x.c233.players.filter(id=>!old.c233.players.includes(id)).length,1);
 assert.ok(x.c233.pay<x.c233.initial&&x.c233.basis<x.c233.initialFive);
 assert.equal(x.c235.cheapest,x.c235.initial);
 assert.ok(x.c234.pay>x.c234.cheapest&&x.c234.basis<x.c234.initialFive);
 assert.ok(x.c235.cheapest>x.c235.room);
 const seen=ids.flatMap(id=>x[id].players);
 assert.equal(new Set(seen).size,21);
 console.log('Herstart bij vijf deelnemers',JSON.stringify(x));
});
test('VH10. Bij voldoende ruimte tekent de oorspronkelijke groep. Een sportief risico blijft mogelijk',()=>{
 const ids=['c236','c237','c32'],w=insolvency(1,ids),low=structuredClone(w);
 Object.assign(low.teams.c236.board20,{risk:0,finance:1});
 const x=restart(w,ids),y=restart(low,ids);
 assert.equal(x.c32.candidates,7);assert.equal(x.c32.initial,x.c32.pay);
 assert.equal(x.c236.candidates,9);
 assert.equal(x.c236.initial,y.c236.initial);
 assert.ok(x.c236.cheapest>x.c236.room);
 assert.ok(x.c236.pay>y.c236.pay&&x.c236.basis>y.c236.basis);
 assert.deepEqual(x.c237,y.c237);
 assert.equal(F.fieldUse44(w,w.teams.c236).hours,0);
 console.log('Oostende',JSON.stringify([x.c236,y.c236]));
});
