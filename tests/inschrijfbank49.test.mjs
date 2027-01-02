import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_licence:V,world_competitions:K,
 world_recruitment:R,world_deals:D,world_training:T,world_facilities:G}=await engine();
const sample=C.createWorld('c0',23901);
function controle(w,t){
 const ask=D.shareQuote22(w,t,51).ask;
 assert.ok(D.payPrivate21(w,ask,'Eerder salaris','c1'));
 D.tradeOwner21(w,t,51,ask);
 assert.ok(F.human9(w,t));
}
function rekening(day,number=4,owner=false,start=sample){
 const w=structuredClone(start),t=w.teams.c25;
 if(owner)controle(w,t);
 w.day=day;
 t.roster=t.roster.slice(-number);
 for(const p of t.roster)p.week17=.3;
 // Anchor on the known FC Emmen wage case. Only days 7 and 14 use the
 // original two or four weeks. Other dates isolate the remaining time.
 const through=day===7?2/52:day===14?4/52:D.portion11(w);
 const playerCost11=F.playerCost11(w,t,through).payroll;
 const fixed11=F.round9(F.settlement(w,t).income*through);
 t.cash=F.round9(-30.754-2+fixed11);
 t.licenceYear9=w.year;t.playerDue11=playerCost11;t.flows={playerCost11,fixed11,licence9:-2};
 return {t,w};
}
function verwacht(w,t,q){
 const gross=K.registrationBudget43(w,t);
 assert.ok(gross&&!gross.later);
 assert.equal(q.entry49.liquid,t.cash);
 assert.deepEqual([q.entry49.entered,q.entry49.absent],[gross.entered.closing,gross.absent.closing]);
}
test('De bank laat ruimte voor een vijfde speler tot en met de laatste reacties',()=>{
 for(let day=0;day<=17;day++){
  const {w,t}=rekening(day),before=JSON.stringify(t),q=F.agree11(w,t);
  if(day===13){
   // The trainer is still due the cumulative amount on the fourth payday.
   // Do not turn a real shortage into a free pass near registration.
   const salary=D.dueSalary10(w,t.boss20.deal21,D.portion11(w));
   const principal=F.round9(t.playerDue11-t.cash);
   assert.equal(F.round9(principal+salary-Math.ceil(principal)),.073);
   assert.ok(!q.ok&&!t.debt20);
   assert.match(q.reason,/Geen dekking op 18 jul 2026.*73/);
   continue;
  }
  assert.ok(q.ok,day+' '+q.reason);
  const e=q.entry49;
  assert.deepEqual([e.gap,e.remaining,e.day,e.blocked],[1,17-day,17,false]);
  assert.ok(e.entered>0&&e.absent<0);
  assert.equal(JSON.stringify(t),before);
  assert.deepEqual(F.agree11(w,t,true),q);
  assert.equal(t.debt20,q.amount);
  assert.equal(t.playerDue11,0);
  verwacht(w,t,q);
  assert.ok(!F.agree11(w,t,true).ok);
 }
});
test('Een eigenaar kan na de omzetting echt een betaalbaar voorstel voor de laatste plaats doen',()=>{
 for(const day of [7,14]){
  const {w,t}=rekening(day,4,true);
  const q=V.agree11(w,t);
  assert.ok(q.ok,q.reason);
  assert.deepEqual(q,F.agree11(w,t));
  assert.deepEqual(V.agree11(w,t,true),q);
  assert.equal(t.cash,day===7?.202:.158);
  verwacht(w,t,q);
  const deals=w.free.map(p=>({p,fee:0,due:day+2,deal:D.proposal(w,t,p,null,1)}))
   .filter(x=>x.deal?.willing&&!x.deal.fee).sort((a,b)=>a.deal.weekly-b.deal.weekly);
  assert.ok(deals.length>0);
  assert.ok(deals.some(d=>R.package44(w,t,[d]).ok));
  assert.equal(R.entryGap44(w,t),1);
 }
});
test('Dezelfde reguliere aanvraag na aankoop van 51% of bij het bestuur, met aflossing één keer in de raming',()=>{
 let reference;
 for(const owner of [false,true]){
  const w=structuredClone(sample),t=w.teams.c25;
  if(owner)controle(w,t);
  t.roster=t.roster.slice(-4);
  const before=JSON.stringify(t);
  const q=F.loanQuote44(w,t,1);
  assert.ok(q.serviceable,q.reason);assert.equal(q.entry49.gap,1);
  assert.equal(JSON.stringify(t),before);
  if(reference)assert.deepEqual(q,reference);
  else reference=q;
  assert.equal(F.takeLoan44(w,t,1,owner),false);
  assert.ok(F.takeLoan44(w,t,1,!owner));
  verwacht(w,t,q);
 }
});
test('Getekende overgangen tellen op hun ingangsdag, een open bod nog niet',()=>{
 const {w,t}=rekening(7,5);
 assert.equal(F.agree11(w,t).entry49,undefined);
 const p=t.roster[0],x={id:p.id,from:t.id,to:'c7',weekly:.3,years:2,fee:1,signing:0};
 w.tenders28=[{...x,owner:t.id,due:10,until:12,year:w.year}];
 assert.equal(F.agree11(w,t).entry49,undefined);
 w.forward14=[{...x,start:18}];
 assert.equal(F.agree11(w,t).entry49,undefined);
 w.forward14=[{...x,start:17}];
 assert.equal(F.agree11(w,t).entry49?.gap,1);
 w.registered42=w.year;
 assert.equal(F.agree11(w,t).entry49,undefined);
});
test('Bij gelijke gepubliceerde herstelmarge geeft de bank dezelfde raming',()=>{
 const {w,t}=rekening(0,5),p=t.roster[0],groups=new Map();
 for(let day=1;day<=45;day++){
  p.injuredUntil=day;
  const {text}=T.health21.interval14(t,p,w.day);
  const group=groups.get(text)||[];
  group.push(day);groups.set(text,group);
 }
 const pair=[...groups.values()].find(d=>d[0]<=17&&d.at(-1)>17);
 assert.ok(pair);
 const offer=day=>{p.injuredUntil=day;return F.agree11(w,t)};
 assert.deepEqual(offer(pair[0]),offer(pair.at(-1)));
});
test('De opleverdag van een vereiste voorziening kan het krediet wijzigen, niet een ontbrekende jeugdopleiding',()=>{
 const {w,t}=rekening(7);
 const q=F.agree11(w,t);
 assert.ok(q.ok);
 t.absent9=['academy'];
 assert.ok(F.agree11(w,t).ok);
 t.absent9.push('medical');
 assert.ok(G.buildingWork42(t,'medical').days>17);
 const denied=F.agree11(w,t,true);
 assert.ok(!denied.ok&&!t.debt20);
 assert.match(denied.reason,/basisvoorzieningen.*Geraamd tekort/);
 t.construction={kind:'medical',due:17,type:'upgrade',cost:2};
 assert.ok(F.agree11(w,t).ok);
 t.construction.due=18;
 assert.ok(!F.agree11(w,t).ok);
 const own=structuredClone(sample),rich=own.teams.c4;
 rich.absent9=['medical'];
 const quote=F.loanQuote44(own,rich,1);
 assert.ok(quote.entry49.blocked&&!quote.serviceable&&quote.entry49.absent<0);
 assert.equal(quote.refusal.cash,quote.entry49.absent);
 // A projected receipt may reach the budget without becoming collateral.
 const bill={to:'c0',from:rich.id,amount:500,day:70,year:1};
 own.globe20.bills.push(bill);own.teams.c0.cash=0;
 const uncovered=F.loanQuote44(own,rich,1);
 assert.equal(uncovered.entry49.absent,F.round9(quote.entry49.absent+500));
 assert.deepEqual(uncovered.refusal,quote.refusal);
 own.teams.c0.cash=10000;
 const covered=F.loanQuote44(own,rich,1);
 assert.equal(covered.refusal.cash,F.round9(quote.refusal.cash+500));
 own.globe20.bills=[];
 rich.roster=rich.roster.slice(-4);
 const lower=F.loanQuote44(own,rich,1);
 assert.ok(lower.entry49.blocked&&lower.serviceable&&lower.entry49.absent>0);
});
test('Als dezelfde club ook het trainersloon van vandaag moet dekken, kan de bank het bedrag weigeren',()=>{
 const {w,t}=rekening(7,4,true,C.createWorld('c25',23901));
 const q=V.agree11(w,t,true);
 assert.equal(q.ok,false);
 assert.match(q.reason,/Geen dekking op 12 jul 2026.*260/);
 assert.ok(!t.debt20);
});
