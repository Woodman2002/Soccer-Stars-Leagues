import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_facilities:G,world_deals:D}=await engine();
const sample=C.createWorld(null,23901);
const money=F.round9;

test('Iedere verkoopbare thuisbasis verliest vermogen, vaste opbrengst en jaarlijkse ruimte, inclusief gebruik en toezicht',()=>{
 const w=structuredClone(sample);
 for(const t of Object.values(w.teams)){
  t.cash=-1;
  const sale=G.saleTerms11(w,t,'stand');
  if(!sale)continue;
  const original=F.settlement(w,t),places=G.seats(t),equity=F.balance9(w,t).equity;
  const seats=Math.min(3000,places);
  const next=F.stadiumForecast(w,t,{seats,stand:1,commerce:G.effective(t,'commerce'),moved:true,support42:sale.support42});
  assert.ok(next.income+sale.saving+Math.round(.0007*places)-Math.round(.0007*seats)<0,t.name);
  assert.ok(G.emergencySale(w,t,'stand'));
  const current=F.settlement(w,t);
  assert.ok(F.balance9(w,t).equity<equity);
  assert.equal(current.venue42,0);
  assert.equal(original.rights,current.rights);
  assert.ok(current.operating+current.maintenance>original.operating+original.maintenance,t.name);
  assert.ok(current.income<=original.income);
  assert.equal(sale.rent42,t.site37.rent42);
  assert.equal(F.venueRate42(w,t),0);
 }
});

test('De oude zaalhuur wordt op de verhuisdag afgekapt en daarna geen tweede keer ontvangen',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=49;
 const year=F.settlement(w,t),when=D.portion11(w),cash=t.cash;
 assert.ok(year.venue42>0&&when>0&&when<1);
 assert.equal(t.cash,cash);
 F.month11(w,when);
 const posted=F.paidIncome11(w,t);
 t.cash=-1;
 assert.ok(G.emergencySale(w,t,'stand'));
 const moved=F.settlement(w,t);
 assert.equal(moved.venue42,money(year.venue42*when));
 assert.equal(F.accruedIncome42(w,t,when),posted);
 assert.equal(F.accruedIncome42(w,t,1),moved.income);
 const paid=t.cash;
 F.month11(w,when);assert.equal(t.cash,paid);
 w.day=98;
 F.month11(w,D.portion11(w));
 assert.equal(F.paidIncome11(w,t),money(year.rights*D.portion11(w)+year.venue42*when));
 const replay=JSON.parse(JSON.stringify(w));
 assert.equal(F.settlement(replay,replay.teams.c0).venue42,moved.venue42);
});

test('Geen korting op de verhuurvergoeding door zuinig onderhoud. Opzegging van de bouw laat de huur en het bouwrecht intact',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.cash=-1;assert.ok(G.emergencySale(w,t,'stand'));
 const rent=t.site37.rent42;
 for(const mode of [-1,0,1])assert.ok(G.expense(t,'stand',mode)>rent);
 t.cash=100000;
 const next=G.buildingProposal(w,t,'stand','section');
 assert.ok(next.right42&&next.maintenance<0);
 assert.ok(G.buildFacility(w,t,'stand','section'));
 assert.ok(G.cancel(w,t,'stand'));
 assert.equal(t.site37.rent42,rent);
 assert.ok(G.buildFacility(w,t,'stand','section'));
 const prior=t.facilities.maintenance;
 w.day=t.construction.due;G.completeBuildings(w);
 assert.equal(t.site37.rent42,undefined);
 assert.equal(money(t.facilities.maintenance-prior),next.maintenance);
 assert.equal(F.settlement(w,t).venue42,0);
 w.year++;w.day=0;
 F.groundYear42(w);
 assert.ok(F.settlement(w,t).venue42>0);
});

test('Werkelijke bezetting en dreigende uitval tellen mee. Gewone verkoop van fanartikelen reageert op verloren steun',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.cash=-1;
 const quiet=structuredClone(t),crowd=structuredClone(t);
 quiet.crowds9=[[1,0,800,35000,1]];crowd.crowds9=[[1,0,33000,35000,1]];
 const sale=x=>G.saleTerms11(w,x,'stand');
 const angry=sale(crowd);
 assert.equal(angry.support42.missed,30000);
 assert.equal(sale(quiet).support42.missed,0);
 assert.ok(angry.support42.loss>sale(quiet).support42.loss);
 const crisis=structuredClone(crowd);crisis.cash=-angry.sale;
 assert.ok(sale(crisis).support42.loss<angry.support42.loss);
 const before=crowd.support20;
 assert.ok(G.emergencySale(w,crowd,'stand'));
 assert.equal(crowd.support20,before-angry.support42.loss);
 const same={...crowd,support20:before};
 assert.ok(F.commercial42(w,crowd)[0].retail<F.commercial42(w,same)[0].retail);
});

test('De bond verrekent aantoonbare kosten binnen de landelijke pot. Geen uitbetaling bij ontbrekende inschrijving of volle competitie',()=>{
 const w=structuredClone(sample),club=w.teams.c32,all=Object.values(w.teams);
 const local=all.filter(t=>t.country===club.country),wait=local.filter(t=>t.division===4);
 w.day=1;
 for(const t of all)F.licence9(w,t);
 const cash=club.cash;
 w.day=17;F.groundYear42(w,true);
 const fees=local.reduce((n,t)=>n-t.flows.licence9,0);
 const total=wait.reduce((n,t)=>n+t.site37.desk42.limit,0);
 assert.ok(total<=fees);
 const s=F.settlement(w,club);
 assert.ok(s.relief42>0&&s.operating>=0);
 assert.equal(club.cash,cash);
 const no={...club,pending22:true};
 assert.equal(F.settlement(w,no).relief42,0);
 assert.equal(F.settlement(w,no).venue42,s.venue42);assert.equal(F.settlement(w,no).rights,0);
 const original=F.settlement(w,club,null,.25);
 assert.ok(original.relief42>0&&original.relief42<s.relief42);
 const locked=structuredClone(club.site37.desk42);
 for(const t of local)t.flows.licence9=0;
 F.groundYear42(w,true);
 assert.deepEqual(club.site37.desk42,locked);
 F.groundYear42(w);F.groundYear42(w,true);
 assert.equal(club.site37.desk42.limit,0);
 assert.ok(F.settlement(w,club).relief42<=s.relief42);
 for(const t of local)t.division=4;
 F.groundYear42(w);F.groundYear42(w,true);
 assert.equal(F.settlement(w,club).relief42,0);
 assert.equal(club.cash,cash);
});

test('Bestaande loondienst uit een ouder seizoen dekt alleen verdiend loon, zonder extra ruimte door dure aankopen of dubbel gebruik',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 w.day=1;
 for(const club of Object.values(w.teams))F.licence9(w,club);
 assert.equal(F.settlement(w,t).wageAid42,0);
 const privateCash=t.cash;
 w.day=17;F.groundYear42(w,true);
 assert.equal(t.cash,privateCash);
 assert.equal(t.site37.desk42.payLimit,0);
 // Prior award at this seed. Loading it cannot fund the same wages again.
 t.site37.desk42.payLimit=29.988;
 delete t.site37.field44;
 F.groundYear42(w,true);
 const year=F.settlement(w,t),cap=t.site37.desk42.payLimit;
 assert.ok(cap>0&&year.wageAid42===cap);
 const payroll=F.playerCost11(w,t).payroll;
 assert.ok(cap<payroll*.5);
 assert.equal(F.payrollShare42(w,t,1,0),0);
 assert.equal(F.payrollShare42(w,t,1,1),.428);
 assert.equal(F.payrollShare42(w,t,1,10*payroll),cap);
 assert.ok(F.payrollShare42(w,t,.25,payroll)<=cap/4);
 assert.ok(cap+year.relief42<=6/7*(34+F.marketIncome(w,t)*(.985**4/.72-1)));
 assert.equal(F.budgetForecast(w,t).wageAid42,cap);
 assert.equal(F.settlement(w,t,null,1,true).wageAid42,0);
 const snapshot=structuredClone(t),expensive={...t,roster:t.roster.map(p=>({...p,week17:p.week17*10}))};
 assert.equal(F.settlement(w,expensive).wageAid42,cap);
 assert.equal(F.settlement(w,{...t,division:3}).wageAid42,0);
 assert.equal(F.settlement(w,{...t,pending22:true}).wageAid42,0);
 assert.deepEqual(t,snapshot);
 t.cash=10000;
 w.day=97;const part=D.portion11(w);
 F.month11(w,part);
 assert.equal(t.flows.wageCovered42,F.payrollShare42(w,t,part));
 assert.equal(t.flows.playerPaid11,F.playerCost11(w,t,part).payroll);
 const hold=t.cash;
 F.month11(w,part);assert.equal(t.cash,hold);
 t.division=3;w.year++;w.day=0;
 F.groundYear42(w);
 const newYear=F.settlement(w,t);
 assert.equal(newYear.wageAid42,0);assert.equal(newYear.relief42,0);
 assert.equal(F.playerCost11(w,t).payroll,payroll);
});

test('Ook met bondsdiensten en eerder toegekende loondekking kan de club achterstallig loon en een ongedekt tekort houden',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 w.day=1;for(const club of Object.values(w.teams))F.licence9(w,club);
 w.day=17;F.groundYear42(w,true);
 assert.equal(t.site37.desk42.payLimit,0);
 t.site37.desk42.payLimit=29.988;
 delete t.site37.field44;
 t.cash=0;
 for(const p of t.roster)p.week17*=4;
 const amount=F.settlement(w,t).wageAid42;
 assert.ok(amount>0);
 w.day=84;F.month11(w,D.portion11(w));
 assert.ok(t.flows.wageCovered42>0&&t.flows.wageCovered42<amount);
 assert.ok(t.playerDue11>0);
 assert.equal(t.cash,0);
 assert.ok(F.budgetForecast(w,t).closing<0);
});

test('Een klein project koopt alleen de rechten terug. Het neemt de serviceafspraak over zonder dubbele rekening',()=>{
 const w=structuredClone(sample);
 for(const type of ['upgrade','section','tier']){
  for(const old of Object.values(sample.teams)){
   const t=w.teams[old.id]=structuredClone(old);
   w.day=0;t.cash=-1;
   const annual=F.settlement(w,t,null,1,true);
   const p=G.saleTerms11(w,t,'stand');
   if(!p)continue;
   assert.ok(G.emergencySale(w,t,'stand'));
   t.cash=100000;
   const quote=G.buildingProposal(w,t,'stand',type);
   assert.ok(quote.cost>p.sale);
   assert.ok(G.buildFacility(w,t,'stand',type));
   const previous=t.facilities.maintenance;
   w.day=t.construction.due;G.completeBuildings(w);
   const next=F.settlement(w,t,null,1,true);
   assert.equal(money(t.facilities.maintenance-previous),quote.maintenance);
   assert.equal(t.site37.service42,money(p.rent42-.055*p.sale));
   const full=money(G.expense(t,'stand')+Math.round(.0007*G.seats(t)));
   assert.equal(full,Math.max(t.site37.service42,money(t.site37.stand.base+Math.round(.0007*G.seats(t)))));
   assert.ok(money(next.maintenance+next.operating)>=money(annual.maintenance+annual.operating),t.name);
  }
 }
});
