// node tools/leenproef44.mjs > meting.json
// Only the worker from the specified Pages ZIP. No simulation or saved games.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,basename} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const version=readFileSync('VERSION','utf8').trim();
const zip=process.argv[2]??'dist/Soccer-Stars-Leagues-'+version+'-Pages.zip';
const sha256=createHash('sha256').update(readFileSync(zip)).digest('hex');
async function load(){
 const dir=mkdtempSync(join(tmpdir(),'ssl-lening-'));
 try{
  execFileSync('unzip',['-q',zip,'world/game-worker.js','-d',dir]);
  process.env.SSL_SITE=dir;
  return await engine();
 }finally{rmSync(dir,{recursive:true,force:true})}
}
const {world_career:C,world_finance:F,world_deals:D}=await load();
const seed=23901,sample=C.createWorld(null,seed);
const eur=x=>Number.isFinite(x)?Math.round(x*1000):null;
const gap=x=>Math.max(0,-x);
const teams=Object.keys(sample.teams);
assert.equal(teams.length,272);

// Each route gets its own club and ledgers. Other clubs are only read.
// A real majority requires a purchase at the asking price. A hypothetical
// role is used separately when the opening ownership structure forbids it.
function fork(base,id){
 const t=structuredClone(base.teams[id]);
 const w={...base,teams:{...base.teams,[id]:t},globe20:{...base.globe20,
  bills:structuredClone(base.globe20.bills),news:[...base.globe20.news]}};
 for(const k of ['owner21','private21','decisions11','applications','jobOffer','scouts42'])w[k]=structuredClone(base[k]);
 return {w,t};
}
function owner(base,id){
 const {w,t}=fork(base,id);
 const v=D.ownerValue21(w,t),cash=t.cash;
 if(v.max>=51){
  const ask=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,ask,'Eerder salaris','c1'));
  D.tradeOwner21(w,t,51,ask);
  assert.ok(F.human9(w,t),t.name);
  assert.equal(t.cash,cash);
  return {w,t,route:'koop',price:eur(ask)};
 }
 D.owner21(w).active=id;
 w.owner21.portfolio[id]={pct:51,since:w.year,day:w.day,old:t.owner20};
 assert.ok(F.human9(w,t));
 return {w,t,route:'rolproef',price:null};
}
function balances(w,t,term){
 const rows=F.commitment42(w,t,null,{},undefined,Math.max(1,(term||1)-1)).rows;
 const points=rows.flatMap(r=>[r.dayOne44,r.cash].filter(Number.isFinite));
 return {end:eur(rows[0].cash),nextOpening:eur(rows[1].dayOne44),min:eur(Math.min(...points))};
}
function quote(w,t,n){
 const q=F.loanQuote44(w,t,n);
 if(!q.ok)return {ok:false,limit:eur(q.limit),reason:q.reason};
 return {ok:true,limit:eur(q.limit),amount:eur(n),serviceable:q.serviceable,
  bankMin:eur(q.bankLow),refusal:q.refusal?{year:q.refusal.year,day:q.refusal.day,cash:eur(q.refusal.cash)}:null,
  term:q.term,due:eur(q.due),interest:eur(q.interest),totalInterest:eur(q.totalInterest),
  end:eur(q.closing),nextOpening:eur(q.dayOne),next:eur(q.next),minEnd:eur(q.low)};
}
function attempt(base,id,n,route){
 const {w,t}=fork(base,id);
 const start=t.cash;
 const taken=route==='workingCapital'?F.workingCapital44(w,t):
  route==='borrow'?F.borrow9(w,t,n).includes('ontvangen'):F.takeLoan44(w,t,n,route==='ai');
 const received=t.debt20||0;
 assert.equal(!!taken,received>0);
 if(!taken)assert.equal(start,t.cash);
 if(taken&&route!=='workingCapital')assert.equal(received,n);
 return {taken,amount:eur(received),cash:eur(t.cash),gapNow:gap(eur(t.cash-F.dueNow42(w,t))),w,t};
}
// A single additional, unconditional transfer invoice. Its date is the
// only difference between the two term checks. The buyer is x.to.
function invoice(w,t,amount,year=w.year,day=w.day){
 w.globe20.bills.push({year,day,amount,from:t.id==='c0'?'c1':'c0',to:t.id});
}
function pair(base,id,amount=null,bill=null){
 const {w:ai,t:a}=fork(base,id),{w,t,route,price}=owner(base,id);
 if(bill)for(const [g,c] of [[ai,a],[w,t]])invoice(g,c,bill.amount,bill.year,bill.day);
 const limit=F.credit9(w,t),n=amount??limit;
 const q=quote(w,t,n),other=quote(ai,a,n);
 const preview={...t},cash=t.cash;
 const shown=F.borrow9(w,preview,n).includes('ontvangen');
 assert.equal(t.cash,cash);
 const user=attempt(w,id,n,'borrow'),direct=attempt(w,id,n,'owner');
 const board=attempt(ai,id,n,'ai'),auto=attempt(ai,id,n,'workingCapital');
 assert.equal(user.taken,direct.taken);
 const before=balances(w,t,q.term),after=user.taken?balances(user.w,user.t,q.term):null;
 return {id,name:t.name,form:a.owner20,route,price,cash:eur(t.cash),sponsor:eur(F.guaranteedSponsor11(w,t)),
  dueNow:eur(F.dueNow42(w,t)),limit:eur(limit),asked:eur(n),q,aiQuote:JSON.stringify(q)===JSON.stringify(other)?'gelijk':other,
  shown,borrow9:user.taken,takeLoan44:direct.taken,aiTake:board.taken,aiWorkingCapital:auto.amount,
  cashAfter:user.cash,gapNow:user.gapNow,before,after};
}
function totals(rows){
 const count=test=>rows.filter(test).length;
 const risky=r=>r.q.ok&&!r.q.serviceable;
 const real=r=>r.route==='koop';
 return {clubs:rows.length,limit:count(r=>r.limit>0),offers:count(r=>r.q.ok),ownerPossible:count(real),
  permittedReal:count(r=>real(r)&&r.borrow9),permittedAI:count(r=>r.aiTake),
  autonomousAI:count(r=>r.aiWorkingCapital>0),differentQuotes:count(r=>r.aiQuote!=='gelijk'),
  unserviceable:count(risky),unserviceableBorrow:count(r=>risky(r)&&r.borrow9),
  unserviceablePurchase:count(r=>risky(r)&&real(r)&&r.borrow9),
  unserviceableAITake:count(r=>risky(r)&&r.aiTake),
  unserviceableIds:rows.filter(risky).map(r=>r.id),
  negativeAfterDraw:count(r=>r.borrow9&&r.cashAfter<0),
  dueStillUncovered:count(r=>r.borrow9&&r.dueNow>0&&r.gapNow>0),
  dueStillUncoveredReal:count(r=>r.borrow9&&real(r)&&r.dueNow>0&&r.gapNow>0),
  uncoveredButServiceable:count(r=>r.borrow9&&r.q.serviceable&&r.dueNow>0&&r.gapNow>0),
  projectedGapAfterDraw:count(r=>r.after&&r.after.min<0),
  projectedGapNew:count(r=>r.after&&r.after.min<0&&r.before.min>=0),
  sumProjectedGap:rows.reduce((s,r)=>s+gap(r.after?.min??0),0),
  sumUncoveredDue:rows.reduce((s,r)=>s+(r.borrow9&&r.dueNow>0?r.gapNow:0),0)};
}
function probe(w){
 const rows=teams.map(id=>pair(w,id));
 return {day:w.day,totals:totals(rows),rows};
}
const opening=probe(sample);
const third=structuredClone(sample);
third.day=1;F.saleDay9(third);third.day=3;
const day3=probe(third);
// Keep the actual invoices independent from the new limit. The principal
// requested in these paired cases is also fixed for cross-release checks.
const fixed=[
 ['c4',537,2062],['c6',405,1880],['c9',181,300]
].map(([id,n,amount])=>({id,amount:eur(amount),
 today:pair(third,id,n,{amount}),later:pair(third,id,n,{amount,day:25})}));
// Boundary probe. In each version set an invoice one rounding step above
// cash plus the original loan ceiling. Re-assess the ceiling afterwards.
const stressed=day3.rows.filter(r=>r.route==='koop'&&r.limit>0).map(r=>{
 const amount=Math.max(1,Math.floor((r.cash+r.limit)/1000)+1);
 return pair(third,r.id,null,{amount});
});
function prepayment(){
 const {w,t}=owner(sample,'c4');
 const start=t.cash;
 if(!F.takeLoan44(w,t,172))return {first:false};
 w.day=20;
 const repayment=D.ownerFund21(w,t,'debt',172);
 const accrued=eur(F.charges10(w,t).accrued);
 if(t.debt20)return {first:true,repayment,accrued,paid:false};
 w.day=86;
 const q=quote(w,t,172),control=owner(sample,'c4');
 control.w.day=86;
 const fresh=quote(control.w,control.t,172);
 const second=attempt(w,t.id,172,'borrow');
 const ai=fork(w,t.id);
 ai.w.owner21.active=null;delete ai.t.policy21;
 const aiSecond=attempt(ai.w,t.id,172,'ai');
 const noCredit=balances(w,t,q.term),withCredit=second.taken?balances(second.w,second.t,q.term):null;
 return {first:true,repayment,paid:true,accrued,cashDelta:eur(t.cash-start),q,fresh,second:second.taken,aiRoleSecond:aiSecond.taken,
  noCredit,withCredit,netToYearEnd:second.taken?withCredit.end-noCredit.end:null,
  newInterestInQuote:q.ok?q.totalInterest-accrued:null};
}
const result={zip:basename(zip),sha256,seed,
 method:[
  'Bedragen in euro. Openingswereld zonder loopbaanverloop. Dag 3 is een tweede kopie met alleen saleDay9 op dag 1.',
  'Koop is de werkelijke 51%-aankoop met gecontroleerd vooraf verdiend privégeld, geen inleg bij de club.',
  'Rolproef simuleert alleen de bevoegdheid wanneer 51% niet koopbaar is. Niet tellen als bereikbare aankoop.',
  'borrow9 en takeLoan44 gebruiken gescheiden kopieën. aiTake toetst alleen de bevoegdheid, aiWorkingCapital het eigen initiatief in euro.',
  'gapNow is het tekort na aftrek van opeisbare facturen. Een roodstand zonder factuur valt apart onder negativeAfterDraw.',
  'before en after volgen de spelraming op jaareinde en volgende openingsdagen over dezelfde horizon. Een minsaldo is een risico, geen voorspeld faillissement.',
  'fixed bevat fictieve facturen met vast bedrag op dag 3 of 25. stressed gebruikt per koopbare club met limiet een grensfactuur net boven kas plus de eigen oude limiet en hertoetst de limiet.',
  'prepayment toetst €172.000 op dag 0, aflossing op dag 20 en een nieuwe aanvraag op dag 86, naast dezelfde aanvraag zonder eerdere lening. aiRoleSecond toetst dezelfde aanvraag na het wegnemen van het eigenaarsmandaat.'
 ],opening,day3,fixed,stressed:{totals:totals(stressed),rows:stressed},prepayment:prepayment()};
console.log(JSON.stringify(result,null,2));
