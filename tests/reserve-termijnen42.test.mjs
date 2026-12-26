import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D}=await engine();

// Observed offer to Liverpool in the first window of world 23901. Hold
// the opening contracts fixed. No calendar, match or transfer is run.
const opening=C.createWorld('c0',23901);
const fee=38923,sign=54,later=19461,weekly=40.553;
function fixture(){
 const w=structuredClone(opening),{c36:t,c103:s}=w.teams,p=s.roster.find(x=>x.id==='p1hrsa5q-7');
 w.day=8;t.cash=77088.675;
 const deal={fee:fee+sign,years:2,weekly};
 const divided={...deal,fee:deal.fee-later,instalment:later};
 const quote=terms=>F.commitment42(w,t,p,terms);
 const bill=(year,amount)=>({to:t.id,from:s.id,year,day:1,amount});
 return {w,t,s,p,quote,deal,divided,bill};
}
const same=(a,b)=>assert.equal(F.round9(a),F.round9(b));
const cashPath=r=>[r.cash,r.downside,r.upside];
function compare(a,b,i){
 assert.deepEqual(a.rows.slice(i).map(cashPath),b.rows.slice(i).map(cashPath));
 same(a.backing,b.backing);
 assert.equal(a.ok,b.ok);
}

test('Liverpool – dezelfde koop direct of gespreid bij volwaardige dekking, ook na een bestaande toezegging',()=>{
 const {w,t,p,quote,deal,divided,bill}=fixture();
 assert.equal(p.name,'Raúl Martín');
 const before=t.cash,immediate=quote(deal),split=quote(divided);
 assert.equal(immediate.ok,true);
 assert.equal(split.ok,true);
 same(split.rows[0].cash-immediate.rows[0].cash,later);
 assert.equal(split.rows[1].instalments,later);
 compare(immediate,split,1);
 w.globe20.bills.push(bill(2,later));
 const contracted=quote({...divided,instalment:0});
 assert.equal(contracted.reserved,later);
 compare(split,contracted,0);
 assert.equal(t.cash,before);
 assert.equal(w.globe20.bills.length,1);
 assert.ok(F.sustainableSigning(w,t,{...p,week17:weekly},divided.fee+D.due20(w,t),0,w.day,undefined,deal));
});

test('Vervaldag, reeds geraamde betalingen en voorwaardelijke bonussen hebben elk hun eigen plaats',()=>{
 const {w,t,quote,deal,divided,bill}=fixture();
 // Keep the funding horizon the same as the last instalment.
 deal.years=divided.years=3;
 const direct=quote(deal);
 w.globe20.bills.push(bill(1,1111),bill(2,10650),bill(3,7700));
 const staged=quote({...divided,instalment:0});
 assert.equal(staged.reserved,later);
 assert.equal(staged.due,1111);
 assert.equal(F.budgetForecast(w,t).instalments,-1111);
 assert.deepEqual(staged.rows.slice(0,3).map(x=>x.instalments),[1111,10650,7700]);
 same(staged.rows[0].cash-direct.rows[0].cash,18350);
 same(staged.rows[1].cash-direct.rows[1].cash,7700);
 compare(staged,direct,2);
 w.globe20.bills.push({...bill(2,30000),conditional:true,base:2});
 const contingent=quote({...divided,instalment:0});
 compare(staged,contingent,0);
 assert.equal(contingent.reserved,later);
 assert.equal(contingent.rows[1].conditional-staged.rows[1].conditional,30000);
 // A fee paid now must still fit after any overdue bill.
 t.cash=divided.fee+1110;
 assert.match(quote(divided).hard,/opeisbare/);
});

test('Onvoldoende ruimte blijft een weigering, ook bij uitstel of een sluitende eerste betaling',()=>{
 const {w,t,quote,deal,divided,bill}=fixture();
 t.cash=30000;
 const rejected=quote(divided);
 assert.equal(rejected.hard,'');
 assert.ok(rejected.rows[1].cash<0);
 assert.equal(rejected.ok,false);
 // A bill in year three cannot enlarge the spendable part of the cash
 // for the previous year. A high running wage uses the same reserve.
 t.cash=77088.675;
 const outlay=quote({...deal,years:3,weekly:385});
 assert.equal(outlay.ok,false);
 w.globe20.bills.push(bill(3,later));
 const late=quote({...divided,instalment:0,years:3,weekly:385});
 compare(outlay,late,2);
 assert.equal(late.reason,outlay.reason);
});

test('Verplichte overname – voorschot, depot, huidige koopsom en latere factuur blijven gescheiden',()=>{
 const {t,quote,deal,divided,s}=fixture();
 const terms={...deal,loan:true,must28:true,share:.5,option:fee};
 const advance=quote({...terms,purchase42:{advance:fee,deposit:0,later:0}});
 const escrow=quote({...terms,purchase42:{deposit:fee,advance:0,later:0}});
 const credit=quote({...terms,fee:sign,purchase42:{advance:0,deposit:0,later}});
 compare(advance,escrow,0);
 compare(advance,credit,1);
 same(credit.rows[0].cash-advance.rows[0].cash,later);
 assert.equal(credit.rows[1].instalments,later);
 // A prior loan is already in the cash forecast. Compare the same
 // existing agreement before and after the entire price was deposited.
 const l=t.roster[6].loan={owner:s.id,share:1,year:1,start:1,option:fee,must28:true,
  agreed17:{weekly:10,years:3},purchase42:{deposit:0,advance:0,later}};
 const signed=quote({...divided,fee:sign,instalment:0});
 assert.equal(signed.reserved,fee);
 assert.equal(signed.rows[1].instalments,later);
 t.cash-=fee;l.purchase42={deposit:fee,advance:0,later:0};
 const deposited=quote({...divided,fee:sign,instalment:0});
 assert.equal(deposited.reserved,0);
 compare(signed,deposited,1);
 same(signed.rows[0].cash-deposited.rows[0].cash,later);
});

test('Zomer – al gesloten boeken houden bestaande termijnen, een nieuwe termijn en het onbetaalde huurrestant vast',()=>{
 const {w,t,s,quote,deal,divided,bill}=fixture();
 t.bank10={year:w.year,closed:true};
 w.finished=true;
 const now=quote(deal),part=quote(divided);
 assert.equal(now.rows[0].year,2);
 assert.equal(part.rows[0].instalments,later);
 compare(now,part,0);
 t.roster[6].loan={owner:s.id,share:1,year:1,start:1,option:2000,must28:true,
  agreed17:{weekly:10,years:2},purchase42:{deposit:750,advance:250,later:500}};
 w.globe20.bills.push(bill(2,500),bill(3,1700));
 const open=quote(divided);
 assert.equal(open.reserved,3200);
 assert.equal(open.rows[0].instalments,later+500+1000);
 assert.equal(open.rows[1].instalments,1700);
});

test('Bij een voorcontract op dag 164 blijft het reeds gestorte depot buiten de nieuwe facturen',()=>{
 const {w,t,s,p,bill}=fixture();
 w.day=51;
 const x={id:p.id,from:s.id,to:t.id,fee:19462,signing:sign,weekly,years:3,year:1,day:w.day,start:164};
 const before=t.cash;
 assert.ok(F.reserve14(w,t,x.fee+sign,x));
 w.forward14=[x];
 w.globe20.bills.push(bill(2,800));
 const projected=F.commitment42(w,t);
 same(projected.today,before-x.fee-sign);
 same(projected.free,before-x.fee-sign-800);
 assert.equal(projected.reserved,800);
 assert.equal(projected.rows[0].instalments,0);
 assert.equal(projected.rows[1].instalments,800);
 const wage=F.round9(52*weekly*(1-D.portion11(w,164)));
 same(F.budgetForecast(w,t).futureCost14,wage);
 assert.ok(projected.rows[3].payroll>=52*weekly);
 assert.equal(t.cash,projected.today);
});
