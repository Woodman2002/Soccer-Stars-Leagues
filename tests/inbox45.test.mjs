import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

// Static records, not an advance or match engine. A free start keeps a club
// key solely for navigation. It must not subscribe the user to its mail.
const worker=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const ui=await engine('ui/game.js','ui/month.js');
const free=worker.world_career.createWorld(null,23901);
const signed=worker.world_career.createWorld('c0',123);
function sample(role,club='c237'){
 const w=structuredClone(role==='coach'?signed:free);
 if(role!=='coach')w.club=club;
 if(role==='owner')w.owner21={active:club,portfolio:{[club]:{pct:100}}};
 return w;
}
const mail=(w,re)=>w.news.filter(n=>re.test(n.msg));
for(const [part,api] of [['worker',worker],['browser',ui]]){
 const {world_career:C,world_birthdays:B,world_deals:D,world_international_duty:N,world_market:M,world_competitions:K,world_licence:V}=api;

 test('Inbox '+part+' · echte vrije start, werk, lichting en bestuursnieuws',()=>{
  assert.equal(free.teams[free.club].name,'Roeselare');
  for(const role of ['vrij','coach','owner']){
   const w=sample(role),t=w.teams[w.club],prior=w.news[0].msg;
   w.day=1;
   if(role==='vrij'){
    t.boss20.caretaker21=true;
    const job=api.world_coach_talk.contacts(w,[{id:'me',c:t.id,stage:3,why:'Interim'}],[]);
    assert.match(job,/nodigt je uit voor een trainersgesprek/);
    M.note(w,job);
   }
   C.academy14.open(w);
   assert(t.intake14.players.length);
   D.board20(w,t,'Nieuwe bestuursperiode');
   assert(w.globe20.news.some(x=>x[2]==='Bestuur'&&x[4]===t.id));
   assert(w.news.some(n=>n.msg===prior));
   if(role==='vrij')assert.equal(mail(w,/Roeselare nodigt je uit voor een trainersgesprek/).length,1);
   assert.equal(mail(w,/lichting is bekend/).length,Number(role!=='vrij'));
   assert.equal(mail(w,/lopende afspraken blijven geldig/).length,Number(role!=='vrij'));
  }
 });

 test('Inbox '+part+' · ontwikkeling en verjaardag wijzigen ook zonder bericht',()=>{
  for(const role of ['vrij','coach','owner']){
   const w=sample(role),t=w.teams[w.club],p=t.roster[0];
   p.birth={key:705,year:2026-p.age-1};
   const age=p.age,notices=B.birthdays(w);
   assert.equal(p.age,age+1);
   assert.equal(notices.some(s=>s.includes(p.name)),role!=='vrij');
   w.day=172;
   const changed=t.roster.map(q=>D.develop12(w,t,q)).filter(q=>q.before!==q.after);
   assert(changed.length>0);
   assert.equal(mail(w,/seizoensontwikkeling/).length,role==='vrij'?0:changed.length);
   assert(t.roster.every(q=>q.development.at(-1).year===1));
  }
 });

 test('Inbox '+part+' · uitslag en reglementaire beslissing laten dezelfde clubgegevens intact',()=>{
  for(const simple of [false,true])for(const role of ['vrij','owner','coach']){
   const w=sample(role,'c0'),t=w.teams.c0,b=w.teams.c1;
   const f={id:'fixed',day:26,h:t.id,a:b.id,type:'league',code:'Nederland/0',stage:0};
   w.fixtures.push(f);w.day=26;
   if(simple)t.roster.length=4;
   const count=w.news.length;
   assert(C.commitMatch(w,f,[0,0],null));
   assert.equal(!!f.forfeit14,simple);
   assert.deepEqual(f.sc,simple?[0,3]:[0,0]);
   assert.equal(w.news.length>count,role!=='vrij');
  }
 });

 test('Inbox '+part+' · oproep, vervanging, uitstel en terugkeer volgen de echte rollen',()=>{
  let original;
  for(const role of ['vrij','coach','owner']){
   const w=sample(role,'c0'),t=w.teams.c0;
   w.day=39;
   const chosen=t.roster.slice(0,3);
   for(const p of chosen)p.nat='NED';
   const f={id:'late',day:41,h:t.id,a:'c1',type:'league',code:'Nederland/0'};
   w.fixtures=[f,{id:'nat',day:40,type:'intl',h:'nNED',a:'nBEL',code:'WK'}];
   const group=chosen.map(p=>p.id);
   w.nationalCamp={year:w.year,start:39,end:44,members:{},squads:{nNED:group},reserves16:{}};
   const first=N.prepareDuty(w);
   assert.equal(f.day,46);assert.equal(f.postponedFor,t.id);
   assert(chosen.every(p=>N.awayOnDuty(w,p)));
   assert.equal(first.some(s=>s.includes('uitgesteld')),role!=='vrij');
   const p=chosen[1];
   p.injuredUntil=45;
   const second=N.prepareDuty(w);
   assert(!N.awayOnDuty(w,p));
   assert.equal(second.some(s=>s.includes(p.name)),role!=='vrij');
   if(role!=='coach'){
    if(original)assert.deepEqual(w.nationalCamp.squads,original);
    original=w.nationalCamp.squads;
   }
   w.day=45;
   assert.equal(N.prepareDuty(w).some(s=>s.includes('Terug van interland')),role!=='vrij');
   assert(!w.nationalCamp);
  }
  const w=sample('vrij','c0');
  w.day=39;
  const start=N.prepareDuty(w);
  assert(w.nationalCamp&&w.teams.c0.roster.some(p=>N.awayOnDuty(w,p)));
  assert.equal(start.length,0);assert.equal(w.calls15?.length||0,0);
  const squad=Object.entries(w.nationalCamp.squads).find(([i,keys])=>keys.length===9);
  w.coach=squad[0];
  const p=api.world_international.registered42(w).get(squad[1][0]);
  p.injuredUntil=44;
  assert(N.prepareDuty(w).some(s=>s.includes(p.name)));
 });

 test('Inbox '+part+' · eigenaar van andere club en latere werkgever bij een uitgestelde transfer',()=>{
  for(const role of ['vrij','coach','owner','andere eigenaar']){
   const w=structuredClone(signed),t=w.teams.c8,s=w.teams.c0,p=s.roster[0];
   if(role!=='coach')w.unemployed20=free.unemployed20;
   if(role==='owner'||role==='andere eigenaar')w.owner21={active:role==='owner'?t.id:'c2'};
   const visible=role==='coach'||role==='owner';
   t.cash=500000;w.day=51;
   const fee=api.world_prices.askingPrice(w,s,p,0,t);
   const deal=D.aiDeal(w,t,p,s,fee,0,{extra:256},fee,p,{});
   assert(deal&&M.schedule14(w,t,s,p,fee,deal));
   assert.equal(mail(w,/Tot die dag blijft/).length,Number(visible));
   const snapshot=JSON.parse(JSON.stringify(w));
   snapshot.day=164;
   if(role==='vrij')delete snapshot.unemployed20;
   if(role==='coach')snapshot.unemployed20=free.unemployed20;
   M.processForward14(snapshot);
   assert(snapshot.teams.c8.roster.some(q=>q.id===p.id));
   assert.equal(mail(snapshot,/is aangesloten bij/).length,Number(role==='vrij'||role==='owner'));
  }
 });

 test('Inbox '+part+' · toelating en toezicht, publieke en persoonlijke berichten blijven gescheiden',()=>{
  for(const role of ['vrij','owner','coach']){
   const w=sample(role),t=w.teams[w.club];
   w.day=17;t.pending22=true;t.founded21={wait42:w.year};
   const admission=K.registration22(w);
   assert.equal(admission.some(s=>s.includes(t.name+' gebruikt dit seizoen')),role!=='vrij');
  }
  for(const role of ['vrij','owner']){
   const w=sample(role),t=w.teams[w.club];
   w.finished=true;w.day=172;t.watch11={level:1};t.ledger={payroll:0};t.cash=1;
   const msgs=[];
   V.licenceReview(w,{},m=>msgs.push(m));
   assert.equal(t.licence.action,'watch');
   assert.equal(msgs.includes('Roeselare · S2 · Volgen'),role==='owner');
  }
 });

 test('Inbox '+part+' · twee echte rollen, minderheidsbelang en opslag',()=>{
  let original;
  for(const pct of [51,40]){
   const w=C.createWorld('c0',23901),t=w.teams.c1;
   t.owner20='Consortium';
   const amount=D.shareQuote22(w,t,pct).ask;
   D.payPrivate21(w,amount+6500,'Loopbaan','c2');
   D.tradeOwner21(w,t,pct,amount);
   assert.equal(w.owner21.portfolio.c1.pct,pct);
   assert.equal(w.owner21.active,pct===51?t.id:null);
   w.day=1;C.academy14.open(w);
   assert.equal(mail(w,/lichting is bekend/).length,pct===51?2:1);
   w.day=39;
   const notices=N.prepareDuty(w);
   const called=club=>club.roster.filter(p=>N.awayOnDuty(w,p));
   assert(called(w.teams.c0).length&&called(t).length);
   const expected=[...called(w.teams.c0),...pct===51?called(t):[]];
   assert.deepEqual(w.calls15[0].players.map(p=>p.id),expected.map(p=>p.id));
   for(const p of called(t))assert.equal(notices.some(s=>s.includes(p.name)),pct===51);
   if(original)assert.deepEqual(w.nationalCamp.squads,original);
   original=w.nationalCamp.squads;
   const restored=JSON.parse(JSON.stringify(w));
   const view=pct===51?D.office42(restored,restored.teams.c1):restored;
   const shown=N.localPlayers45(view).filter(p=>N.awayOnDuty(view,p));
   assert.deepEqual(shown.map(p=>p.id).sort(),expected.map(p=>p.id).sort());
   assert.equal(N.prepareDuty(restored).length,0);
  }
 });

 test('Inbox '+part+' · verplichte huurkoop en teruggave depot bij uitval',()=>{
  const L=api.world_loans,F=api.world_finance,w=sample('coach'),{c0:b,c1:s}=w.teams,p=s.roster[7];
  b.cash=b.opening=8766.396;s.cash=s.opening=7925.013;
  for(const club of [b,s])club.start9=F.balance9(w,club).equity;
  p.contract=3;p.available20=w.year;b.roster.splice(4);
  assert(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true}));
  w.day=L.optionDay14(w);
  for(const cancel of [true,false])for(const role of ['vrij','coach','owner','andere eigenaar']){
   const copy=structuredClone(w),buyer=copy.teams.c0,seller=copy.teams.c1;
   if(cancel)seller.insolvent22=true;
   if(role!=='coach')copy.unemployed20=free.unemployed20;
   if(role==='owner'||role==='andere eigenaar')copy.owner21={active:role==='owner'?'c1':'c2'};
   const result=L.reviewLoanOptions(copy);
   assert.deepEqual(result.filter(n=>n.msg.includes(p.name)).map(n=>n.office32),role==='coach'?[buyer.id]:role==='owner'?[seller.id]:[]);
   assert.equal(L.reviewLoanOptions(copy).length,0);
   assert.equal(buyer.flows.depot14,0);
   assert.equal((cancel?seller:buyer).roster.find(a=>a.id===p.id).loan,undefined);
   assert.equal(buyer.cash,b.cash+(cancel?p.loan.option:0));
   assert.equal(seller.cash,s.cash+(cancel?0:p.loan.option));
  }
 });
}
