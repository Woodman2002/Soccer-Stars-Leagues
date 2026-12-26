import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_facilities:G,world_finance:F,world_deals:D,world_training:{health21:H},world_market:M,talent29:T}=await engine();
const sample=C.createWorld('c0',23718);
// Keep the same funded stadium project independent of opening wage history.
sample.teams.c0.cash=sample.teams.c0.opening=10233.931;
const world=()=>structuredClone(sample);
const sum=F.round9;
const season=w=>{w.day=0;w.year++;G.completeBuildings(w)};
function deliver(w,b){
 while(b.finish>Date.UTC(2025+w.year,6,5)/86400000+172)season(w);
 w.day=Math.max(0,b.finish-Date.UTC(2025+w.year,6,5)/86400000);
 G.completeBuildings(w);
}
test('zelfstandige capaciteit, staat en niveau voor alle clubs',()=>{
 const w=world(),t=w.teams.c0;
 assert.ok(S.validWorld(w));assert.equal(G.seats(t),35000);
 for(const team of Object.values(w.teams)){
  assert.equal(G.seats(team)%500,0);
  assert.ok(G.seats(team)>0);
  for(const k of Object.keys(G.buildings)){
   assert.ok(G.level(team,k)>=1&&G.level(team,k)<=10);
   assert.ok(G.state(team,k)>80&&G.state(team,k)<=100);
  }
 }
 assert.notEqual(G.seats(t),G.seats(w.teams.c2));
 const pre=G.level(t,'training');
 t.site37.training.state=95;assert.equal(G.effective(t,'training'),pre);
 t.site37.training.state=47;assert.ok(G.effective(t,'training')<pre&&G.effective(t,'training')>3);
 assert.equal(G.level(t,'training'),pre);
});
test('2.36 onveranderd overnemen, betaalde stadionbouw één keer afmaken',()=>{
 const w=world(),t=w.teams.c0;
 delete t.site37;t.facilities.maintenance=741;
 t.construction={due:49,level:9,kind:'stand',maintenance:91};
 t.projects9=[[1,0,'stand',9,3240,91]];w.buildQueue=[t.id];
 assert.ok(S.validWorld(w));const before=t.cash;
 G.migrate(w);G.migrate(w);assert.ok(S.validWorld(w));
 assert.equal(G.seats(t),36000);assert.equal(t.facilities.maintenance,741);
 w.day=49;G.completeBuildings(w);G.completeBuildings(w);
 assert.equal(G.seats(t),48000);assert.equal(t.cash,before);assert.equal(G.level(t,'stand'),9);
 assert.equal(t.facilities.maintenance,832);assert.equal(t.site37.history.length,1);
});
test('twee projecten, seizoensgrens, promotie, degradatie, bestuurs- en trainerswissel, hervatten',()=>{
 const w=world(),t=w.teams.c0;
 w.day=151;t.site37.stand.state=52;
 const proposal=G.buildingProposal(w,t,'stand','tier'),before=t.cash;
 assert.ok(G.buildFacility(w,t,'stand','tier'));
 assert.ok(G.buildFacility(w,t,'medical','renew'));
 assert.ok(!G.buildFacility(w,t,'training')&&!G.buildFacility(w,t,'stand'));
 assert.equal(t.cash,sum(before-proposal.cost-t.parallel37.cost));assert.deepEqual(w.buildQueue,[t.id]);
 assert.ok(G.available(t)<G.seats(t));
 const balance=F.balance9(w,t);
 w.finished=true;w.day=172;assert.ok(S.validWorld(w));
 const copy=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(copy));copy.finished=false;
 const club=copy.teams.c0,b=club.construction;
 assert.deepEqual(F.balance9(copy,club),balance);
 copy.club='c1';club.division=1;season(copy);
 assert.equal(G.state(club,'medical'),100);
 assert.equal(club.construction.kind,'stand');
 assert.equal(G.seats(club),35000);
 for(const d of [2,3,2,1,0,1]){club.division=d;assert.ok(F.settlement(copy,club).operating>0)}
 club.board20={...club.board20,name:'Opvolger'};
 deliver(copy,b);
 assert.equal(G.seats(club),35000+proposal.add);assert.equal(G.seats(club)%500,0);
 assert.equal(G.level(club,'stand'),8);
 assert.ok(G.state(club,'stand')>52&&G.state(club,'stand')<100);
 assert.equal(copy.buildQueue.length,0);
});
test('schade maakt herstel duurder, gedeeltelijk en volledig herstel veranderen het niveau niet',()=>{
 for(const type of ['repair','part','renew','upgrade']){
  const w=world(),t=w.teams.c0,k='training',n=G.level(t,k);
  t.site37[k].state=87;
  const light=G.buildingProposal(w,t,k,type);
  t.site37[k].state=55;
  const p=G.buildingProposal(w,t,k,type);
  if(type!=='upgrade')assert.ok(p.cost>light.cost);
  assert.ok(G.buildFacility(w,t,k,type));
  assert.equal(G.state(t,k),55);
  const b=t.construction;
  if(b.due<=172){w.day=b.due-1;G.completeBuildings(w);assert.equal(G.state(t,k),55)}
  deliver(w,b);
  assert.equal(G.level(t,k),n+Number(type==='upgrade'));
  assert.equal(G.state(t,k),p.goal);
  if(type==='renew')assert.equal(G.state(t,k),100);else assert.ok(G.state(t,k)<100);
 }
});
test('start, annulering en hervatten geven geen gratis geld of dubbele terugbetaling',()=>{
 const w=world(),t=w.teams.c0;
 const start=t.cash,level=G.level(t,'academy');
 for(let i=0;i<5;i++){
  const before=t.cash;
  assert.ok(G.buildFacility(w,t,'academy'));
  const b=t.construction,q=G.progress(w,b);
  assert.equal(sum(q.paid+q.left),b.cost);
  assert.ok(q.refund<q.left);
  assert.ok(G.cancel(w,t,'academy'));assert.ok(!G.cancel(w,t,'academy'));
  assert.ok(t.cash<before);
 }
 assert.equal(G.level(t,'academy'),level);assert.equal(sum(start-t.cash),sum(t.flows.projects));
 assert.ok(G.buildFacility(w,t,'medical','renew'));
 w.day=Math.ceil(t.construction.due*.5);
 assert.equal(G.cancel(w,t,'medical'),false);
});
test('noodverkoop van elk type verliest waarde, rekening met lonen, projecten en gereserveerde stoelen',()=>{
 for(const k of Object.keys(G.buildings)){
  const w=world(),t=w.teams.c0,n=G.level(t,k),cap=G.seats(t);
  assert.ok(!G.emergencySale(w,t,k));
  t.cash=-1;t.playerDue11=10;
  const quote=G.saleTerms11(w,t,k);
  assert.ok(quote.sale>0);assert.ok(G.emergencySale(w,t,k));assert.equal(t.cash,quote.closing);
  assert.equal(G.level(t,k),1);assert.equal(G.state(t,k),88);
  assert.ok(!G.emergencySale(w,t,k));t.cash=100000;
  let spent=0;
  while(G.level(t,k)<n){
   const p=G.buildingProposal(w,t,k);
   if(w.day>=172){season(w);continue}
   assert.ok(G.buildFacility(w,t,k));spent+=p.cost;deliver(w,t.construction);
  }
  if(k==='stand')while(G.seats(t)<cap){
   if(w.day>=172){season(w);continue}
   assert.ok(G.buildFacility(w,t,k,'tier'));spent+=t.construction.cost;deliver(w,t.construction);
  }
  assert.ok(quote.sale<spent*.45,k);
 }
 const w=world(),t=w.teams.c0;
 assert.ok(G.buildFacility(w,t,'training'));w.day=18;F.saleDay9(w);
 t.cash=-10000;assert.ok(t.commerce9.members>3000);
 assert.ok(!G.emergencySale(w,t,'stand')&&!G.emergencySale(w,t,'training'));
 G.restructure(w,{...t,policy21:{}});assert.ok(t.construction);
 t.ledger={income:1000};G.restructure(w,t);
 assert.ok(!t.construction&&t.lastSale&&t.cash<0);
});
test('tickets, no-shows, wedstrijdtoeslag, historische clubstatus en afrekening',()=>{
 const w=world(),t=w.teams.c0;
 w.owner21={active:t.id,portfolio:{c0:{pct:100}}};
 const prices={ticket:10,pass:46,premium:30,shirt:47,scarf:15,partner:'vast',ask:0};
 F.prices9(w,t,prices);
 const original=F.preview9(w,t);
 w.prestige36.initial={};assert.deepEqual(F.preview9(w,t),original);
 w.day=18;F.saleDay9(w);
 const s=t.commerce9,opening=t.cash;
 F.saleDay9(w);assert.equal(t.cash,opening);
 F.prices9(w,t,{...prices,ticket:12,pass:110});
 assert.equal(s.pass,46);assert.equal(s.ticket,12);
 const f=w.fixtures.find(x=>x.h===t.id&&x.type==='league'),v=w.teams[f.a];
 assert.ok(G.buildFacility(w,t,'stand','section'));
 const a=F.matchCrowd(w,f,t,v);
 assert.equal(a.holders,s.members);assert.ok(a.served<a.holders);
 assert.ok(a.single+a.holders<=a.capacity);
 const before=t.cash;
 F.gameSales9(w,f,t,v);
 assert.equal(t.cash,sum(before+f.sales9.net+f.sales9.revenue+f.sales9.hospitality-f.sales9.cost-f.sales9.organisation));
 const post=t.cash;assert.equal(F.gameSales9(w,f,t,v),0);assert.equal(t.cash,post);
 assert.equal(sum(s.money-s.deferred),f.sales9.released);
 const high={...f,id:'cup-extra',type:'euro'};
 const euro=F.matchCrowd(w,high,t,v);assert.equal(euro.price,16);assert.equal(euro.holders,0);
 F.prices9(w,t,{...prices,ticket:400});assert.equal(F.matchCrowd(w,high,t,v).single,0);
 const refund=s.deferred;F.endSales9(w,t);
 assert.equal(s.refund,refund);assert.equal(sum(t.gateIncome),sum(f.sales9.released+f.sales9.net));
});
test('50 jaar met zuinig en preventief onderhoud en een honderdjarige tribune',()=>{
 const w=world(),t=w.teams.c0,other=structuredClone(t);
 assert.ok(G.setPolicy(w,t,-1)&&G.setPolicy(w,other,1));
 assert.ok(!G.setPolicy(w,t,1));assert.ok(t.facilities.maintenance<other.facilities.maintenance);
 for(let y=1;y<=50;y++){
  w.year=y;
  for(const a of [t,other])G.ageSites(w,a);
 }
 assert.ok(G.state(other,'stand')>G.state(t,'stand'));assert.ok(G.state(other,'stand')>G.state(other,'medical'));
 assert.equal(G.level(t,'training'),G.level(other,'training'));assert.ok(t.site37.faults>0);
 t.site37.stand.age=105;t.cash=100000;assert.ok(G.buildFacility(w,t,'stand','renew'));
 deliver(w,t.construction);assert.equal(G.state(t,'stand'),100);assert.equal(t.site37.stand.age,0);
});
test('versleten voorzieningen verminderen de bijdrage van staf en materieel zonder directe ratingwijziging',()=>{
 const w=world(),t=w.teams.c0,clean=T.staff(t),care=H.careOf(t),p=w.teams.c1.roster[0],confidence=M.scouting20(w,p);
 const old=structuredClone(t.roster);
 for(const k of Object.keys(G.buildings))t.site37[k].state=17;
 assert.ok(T.staff(t).education<clean.education&&T.staff(t).reach<clean.reach);
 assert.ok(H.careOf(t)<care&&M.scouting20(w,p)<confidence);
 assert.deepEqual(t.roster,old);
});
test('projectvalidatie verwerpt dubbele, vervalste en onbereikbare projecten',()=>{
 const w=world(),t=w.teams.c0;
 assert.ok(G.buildFacility(w,t,'stand','section')&&G.buildFacility(w,t,'academy'));
 assert.ok(S.validWorld(w));
 w.buildQueue.push(t.id);assert.ok(!S.validWorld(w));w.buildQueue.pop();
 t.parallel37.cost=-1;assert.ok(!S.validWorld(w));t.parallel37.cost=10;
 t.construction.finish++;assert.ok(!S.validWorld(w));t.construction.finish--;
 t.site37.medical.state=101;assert.ok(!S.validWorld(w));
});
test('bestuur reageert op kas, onderhoud en argument, en bewaart uitgestelde plannen',()=>{
 const w=world(),t=w.teams.c0;
 t.site37.training.state=48;
 // Allow a repair while leaving too little for the full upgrade after
 // the new starting wages and existing obligations have been reserved.
 t.cash=6000;
 const ask=D.askChair21(w,'training','',false,false,{type:'upgrade',argument:'state'});
 assert.equal(ask.answer,'Tegenvoorstel');assert.equal(ask.alternative37.type,'repair');
 assert.equal(D.askChair21(w,'training','',true).answer,'Akkoord');
 assert.equal(t.construction.type,'repair');
 const x=world();x.teams.c0.cash=3;
 assert.equal(D.askChair21(x,'training','',false,false,{type:'upgrade',argument:'state'}).answer,'Afgewezen');
 assert.ok(!x.teams.c0.construction);
 const y=world();y.teams.c0.board20.investment=.1;y.teams.c0.site37.training.state=48;
 const first=D.askChair21(y,'training','',false,false,{type:'part',argument:'squad'});
 assert.equal(first.answer,'Uitgesteld');assert.equal(first.due,5);
 y.day=5;y.teams.c0.board20.investment=.6;
 D.careerDay21(y);
 assert.equal(y.teams.c0.construction.type,'part');
});
test('opgerichte club houdt zeggenschap en bouwt een ontbrekende opleiding één keer',()=>{
 const w=world();D.payPrivate21(w,10000,'Test');
 D.foundOwner21(w,{name:'Sport Ster',place:'Alkmaar',stadium:'Sterrenpark',country:'Nederland',capital:8000,mark:'Bal',vision:'Jeugd',colour:'#ffeedd',trim:'#221122'});
 const t=w.teams[w.owner21.active];assert.ok(F.human9(w,t));assert.equal(t.founded21.stadium,'Sterrenpark');
 assert.equal(G.level(t,'academy'),0);assert.equal(G.seats(t),3000);
 w.day=20;G.considerBuilding(w,t);assert.equal(G.jobs(t).length,0);
 const b=G.buildingProposal(w,t,'academy'),before=t.cash;
 assert.ok(G.buildFacility(w,t,'academy'));assert.ok(!G.buildFacility(w,t,'academy'));
 assert.equal(G.level(t,'academy'),0);
 deliver(w,t.construction);assert.equal(G.level(t,'academy'),1);assert.equal(t.cash,sum(before-b.cost));
 assert.equal(G.state(t,'academy'),100);
});
test('begroting reserveert exploitatie en een depot precies eenmaal',()=>{
 const w=world(),t=w.teams.c30;
 t.cash=3500;
 const before=F.budgetForecast(w,t),q=G.buildingProposal(w,t,'scouting');
 assert.ok(G.buildFacility(w,t,'scouting'));
 const b=F.budgetForecast(w,t);assert.ok(b.planned37>0);
 assert.equal(sum(before.closing-b.closing),sum(q.cost+b.planned37));
 deliver(w,t.construction);
 const c=F.budgetForecast(w,t);
 assert.equal(c.planned37,0);
 assert.ok(Math.abs(c.closing-b.closing)<=.002);
});
test('degradatie na uitbreiding laat de club met hogere kosten, ook zonder publiek',()=>{
 const w=world(),t=w.teams.c0;
 const old=t.facilities.maintenance;
 assert.ok(G.buildFacility(w,t,'stand','tier'));
 deliver(w,t.construction);
 const larger=G.seats(t);assert.ok(larger>35000);
 for(const d of [1,2,3,4,3,2,1,0]){
  t.division=d;t.fans9=0;
  assert.equal(G.seats(t),larger);assert.ok(F.settlement(w,t).maintenance>old);
 }
 const small=w.teams.c30;
 small.site37.medical.state=30;small.cash=0;
 w.day=20;G.considerBuilding(w,small);assert.equal(G.jobs(small).length,0);
});
test('investering rendeert pas bij oplevering en verandert geen wedstrijdattributen',()=>{
 for(const k of Object.keys(G.buildings)){
  const w=world(),t=w.teams.c0;
  const before=structuredClone(t.roster);
  const read=()=>({
   training:T.staff(t).education,
   academy:T.staff(t).education,
   medical:H.careOf(t),
   scouting:M.scouting20(w,w.teams.c1.roster[0]),
   commerce:F.preview9(w,t).offer,
   stand:G.effective(t,'stand')
  })[k];
  const initial=read();
  assert.ok(G.buildFacility(w,t,k));
  assert.equal(read(),initial);
  deliver(w,t.construction);
  assert.ok(read()>initial,k);
  assert.deepEqual(t.roster,before);
 }
});
test('dezelfde spelers en oefensessies op een beter veld leveren gemiddeld meer op',()=>{
 const w=world(),t=w.teams.c0;
 const gains=level=>{
  t.facilities.training=level-1;
  let points=0;
  for(let seed=1;seed<=300;seed++)for(const p of t.roster)
   points+=D.practice12({seed,year:1},t,structuredClone(p),'aim',5);
  return points;
 };
 const low=gains(1),mid=gains(5),high=gains(10);
 assert.ok(low<mid&&mid<high&&high<300*t.roster.length);
});
test('een dure winkel heeft publiek nodig en een hogere prijs kan de verkoop schaden',()=>{
 const w=world(),t=w.teams.c0;
 w.day=18;F.saleDay9(w);
 const f=w.fixtures.find(x=>x.type==='league'&&x.h===t.id);
 const observe=(ticket,level)=>{
  const a=structuredClone(t),m=a.commerce9;
  m.ticket=ticket;m.members=0;m.money=0;m.deferred=0;
  a.facilities.commerce=level-1;
  const match={...f};
  F.gameSales9(w,match,a,w.teams[f.a]);
  return match.sales9;
 };
 const normal=observe(10,4),store=observe(10,9),expensive=observe(300,9);
 assert.ok(store.hospitality>normal.hospitality);
 assert.ok(expensive.hospitality===0&&expensive.net<store.net);
 assert.ok(G.expense(t,'commerce')>expensive.hospitality);
});
test('laatste stadionplaatsen kosten en duren alleen wat er daadwerkelijk bij komt',()=>{
 const w=world(),t=w.teams.c0;
 t.cash=100000;
 const quote=type=>G.buildingProposal(w,t,'stand',type);
 const size=p=>[p.add,p.cost,p.days,p.blocked];
 assert.deepEqual(size(quote('section')),[3500,1293,165,1800]);
 assert.deepEqual(size(quote('tier')),[12000,4838,561,4900]);
 t.site37.seats=120000;
 assert.equal(quote('section').add,12500);
 const tier=quote('tier');
 assert.equal(tier.add,30000);
 assert.equal(tier.reason,'');
 for(const k of ['days','cost','blocked','service','annualChange']){
  assert.ok(tier[k]>quote('section')[k],k);
 }
 assert.ok(tier.days<1170&&tier.cost<21352&&tier.blocked<16800);
 t.site37.seats=140000;
 const last=quote('section');
 assert.equal(last.add,10000);
 assert.equal(last.reason,'');
 assert.deepEqual(quote('tier'),last);
 assert.ok(last.days<396&&last.cost<7326&&last.blocked<7000);
 t.site37.seats=149500;
 const final=quote('section');
 assert.equal(final.add,500);
 assert.ok(final.blocked>0&&final.blocked<500);
 for(const k of ['days','cost','blocked','service','annualChange'])assert.ok(final[k]>0&&final[k]<last[k],k);
 t.cash=final.cost-1;
 assert.equal(G.buildFacility(w,t,'stand','section'),false);
 assert.equal(G.jobs(t).length,0);
});
test('de laatste 500 plaatsen blijven correct geboekt bij hervatten, annuleren en oplevering',()=>{
 const w=world(),t=w.teams.c0;
 t.site37.seats=149500;t.facilities.stand=9;
 const cash=t.cash,base=t.site37.stand.base,book=t.site37.stand.book;
 const p=G.buildingProposal(w,t,'stand','section');
 assert.ok(G.buildFacility(w,t,'stand','tier'));
 assert.equal(t.construction.type,'section');
 assert.equal(t.cash,sum(cash-p.cost));
 assert.equal(G.seats(t),149500);
 assert.equal(G.available(t),149500-p.blocked);
 assert.ok(!G.buildFacility(w,t,'stand','section'));
 const copy=JSON.parse(JSON.stringify(w)),u=copy.teams.c0;
 assert.ok(S.validWorld(copy));
 u.construction.add++;
 assert.equal(S.validWorld(copy),false);
 u.construction.add--;
 assert.ok(G.cancel(w,t,'stand'));
 assert.ok(t.cash<cash);
 assert.equal(G.seats(t),149500);
 assert.equal(G.cancel(w,t,'stand'),false);
 copy.day=u.construction.due-1;
 G.completeBuildings(copy);
 assert.equal(G.seats(u),149500);
 copy.day++;G.completeBuildings(copy);G.completeBuildings(copy);
 assert.equal(G.available(u),150000);
 assert.equal(G.level(u,'stand'),10);
 assert.equal(u.cash,sum(cash-p.cost));
 assert.equal(u.site37.stand.book,book+p.cost);
 assert.equal(u.site37.stand.base,sum(base+p.service));
 assert.equal(u.site37.history.length,1);
 assert.deepEqual(u.site37.history[0].slice(4),[p.cost,150000,149500]);
 assert.ok(S.validWorld(copy));
 for(const type of ['tier','section'])assert.equal(G.buildFacility(copy,u,'stand',type),false);
 assert.equal(u.cash,sum(cash-p.cost));
 assert.equal(G.jobs(u).length,0);
});
test('alle startclubs bereiken exact de grens via kleine, grote en gemengde uitbreidingen',()=>{
 const w=world();
 assert.equal(G.maxSeats,150000);
 for(const t of Object.values(w.teams)){
  const start=G.seats(t);
  for(const path of ['small','large','mixed']){
   t.site37.seats=start;
   let steps=0;
   while(G.seats(t)<150000){
    const choices=Object.values(G.expansions(t));
    assert.ok(choices.length===1||choices.length===2&&choices[0].add<choices[1].add);
    const p=path==='small'||path==='mixed'&&steps%2?choices[0]:choices.at(-1);
    assert.ok(++steps<=60&&p.add>0&&p.add%500===0);
    t.site37.seats+=p.add;
   }
   assert.equal(G.seats(t),150000);
   assert.deepEqual(G.expansions(t),{});
  }
 }
});
test('de laatste stap wordt kleiner, goedkoper en korter naarmate het stadion voller is uitgebouwd',()=>{
 const w=world(),t=w.teams.c0;
 t.cash=100000;
 let previous;
 for(let count=500;count<150000;count+=500){
  t.site37.seats=count;
  const choices=Object.keys(G.expansions(t)).map(type=>G.buildingProposal(w,t,'stand',type));
  assert.ok(choices.length);
  for(const p of choices){
   assert.equal(p.reason,'');
   assert.ok(p.days>0&&p.cost>0&&p.blocked<count&&p.add>0&&p.add<=150000-count);
   assert.equal(p.target,8);
  }
  if(choices.length===2){
   const [a,b]=choices;
   assert.ok(a.add<b.add&&a.cost<b.cost&&a.days<b.days);
  }
  if(count>=112000){
   const last=choices.at(-1);
   assert.equal(count+last.add,150000);
   if(previous)assert.ok(last.cost<previous.cost&&last.days<previous.days&&last.blocked<=previous.blocked);
   previous=last;
  }
 }
 t.site37.seats=149863;
 assert.equal(G.buildingProposal(w,t,'stand','section').add,137);
 t.site37.seats=150000;
 assert.equal(G.buildingProposal(w,t,'stand','upgrade').reason,'');
 assert.equal(G.buildingProposal(w,t,'stand','renew').reason,'');
});
