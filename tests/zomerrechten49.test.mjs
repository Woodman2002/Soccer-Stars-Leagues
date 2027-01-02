import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {core_players:Q,world_market:M,world_deals:D,world_birthdays:B,world_licence:V}=await engine();
const sample=oudeBeginstand(23901,'c23');

function case49(key=705,legacy=false,ai=false){
 const w=structuredClone(sample),t=w.teams.c23;
 if(ai)w.unemployed20={year:w.year};
 w.day=legacy?320:172;
 w.aug16=w.long16=legacy;
 t.ledger={payroll:0};t.cash=-1000;
 for(const p of t.roster)p.contract=1;
 const p=t.roster.find(a=>a.id==='p13kc1bu-6');
 p.contract=2;
 if(key)p.birth={key,year:2006};else delete p.birth;
 assert.equal(w.year,1);
 assert.equal(p.age,20);
 assert.equal(D.controls42(w,t),!ai);
 assert.ok(D.canRelease11(w,t,p)&&!D.stop12(w,t,p,0,true));
 return {w,t,p};
}
// Compare with the calendar actually used on the following opening day.
// Do not change fitness, talent, form, demand or current player terms.
function opening(w,t,p){
 const q={...p,contract:p.contract-1};
 B.birthdays({...w,teams:{[t.id]:{...t,roster:[q]}},globe20:{},free:[],day:0,year:w.year+1,aug16:false,long16:false},true);
 return q;
}
test('De markt blijft open op de laatste dag. Na sluiting telt alleen de duur en leeftijd bij de nieuwe opening',()=>{
 for(const [key,legacy,age]of [[705,false,21],[706,false,20],[705,true,21],[706,true,20],[null,false,20]]){
  const {w,t,p}=case49(key,legacy);
  const next=opening(w,t,p);
  assert.equal(next.age,age);
  assert.equal(next.contract,1);
  assert.ok(Q.value(next)<Q.value(p));
  assert.ok(M.windowOpen(w,t.id)&&M.canBuy14(w,t.id));
  const live=V.report11(w,t);
  assert.equal(live.recovery43.contracts,1);
  assert.equal(live.recovery43.players,Q.value(p));
  assert.equal(live.current44.contracts,t.roster.length);
  assert.equal(live.current44.players,t.roster.reduce((s,a)=>s+Q.value(a),0));
  const old=structuredClone(p);
  w.finished=true;
  assert.ok(!M.windowOpen(w,t.id)&&!M.canBuy14(w,t.id));
  const closed=V.report11(w,t);
  assert.equal(closed.current44,undefined);
  assert.equal(closed.recovery43.players,Q.value(next));
  assert.deepEqual(V.report11(w,t).recovery43,closed.recovery43);
  assert.deepEqual(p,old);assert.equal(t.cash,-1000);
  assert.equal(w.moves,0);
 }
});
test('Geen optie vooruitlopen, geen nieuwe verkoop na een handtekening en geen dubbele aanspraak op een huurling',()=>{
 const {w,t,p}=case49();
 const next=Q.value(opening(w,t,p));
 w.finished=true;
 const rights=()=>{const r=V.report11(w,t).recovery43;return [r.contracts,r.players]};
 p.terms20={extend:true};
 p.contract=1;
 assert.deepEqual(rights(),[0,0]);
 p.contract=2;
 assert.deepEqual(rights(),[1,next]);
 p.loan={owner:'c0',share:1};
 assert.deepEqual(rights(),[0,0]);
 delete p.loan;
 w.summer42=[{id:p.id,from:t.id,to:'c0',year:w.year,day:w.day,signing:0,years:2,weekly:1}];
 assert.ok(M.agreement14(w,p));
 assert.deepEqual(rights(),[0,0]);
});
test('Netto waarde na de zomer respecteert doorverkoop, de bestaande vraagprijs en de laagste clausule',()=>{
 const {w,t,p}=case49();
 const amount=Q.value(opening(w,t,p));
 w.finished=true;
 p.sellOn={holder:t.id,price:amount-25,percent:10,club:'c1'};
 const rights=()=>V.report11(w,t).recovery43;
 assert.equal(rights().players,amount-2.5);
 p.exit20=amount-10;
 p.terms20={buyout:amount-20};
 assert.equal(rights().players,amount-20.5);
 w.saleListings={[p.id]:{season:w.year,owner:t.id,ask:amount-25}};
 assert.equal(rights().players,amount-25);assert.equal(rights().discount44,4.5);
 w.saleListings[p.id].ask=0;
 assert.equal(rights().players,0);
 assert.equal(t.cash,-1000);
});
test('Een euro tekort op de jaarzitting, bij AI en manager. Latere wijzigingen herschrijven de zitting niet',()=>{
 for(const ai of [false,true])for(const extra of [0,.001]){
  const {w,t,p}=case49(705,false,ai);
  const value=Q.value(opening(w,t,p));
  assert.equal(V.report11(w,t).recovery43.property,940);
  t.cash=-(940+value+extra);
  w.finished=true;
  V.licenceReview(w,{},()=>{});
  const proof=t.licence.review43;
  assert.equal(proof.players,value);
  assert.equal(proof.eligible44,940+value);
  assert.equal(proof.failed,extra>0);
  assert.equal(!!t.insolvent22,extra>0);
  if(extra){
   assert.equal(proof.finalCoverage44,value);
   assert.equal(w.estates22.filter(a=>a.id===t.id).length,1);
  }else{
   assert.equal(t.cash,-(940+value));
   assert.ok(t.roster.includes(p));
   assert.equal(p.contract,2);assert.equal(p.age,20);
  }
  const frozen=structuredClone(proof);
  V.licenceReview(w,{},()=>{});
  assert.deepEqual(t.licence.review43,frozen);
  if(!extra){
   w.year++;w.day=0;w.finished=false;
   p.contract=4;B.birthdays(w,true);
   const report=V.report11(w,t).recovery43;
   assert.equal(report.players,Q.value(p));
   assert.ok(report.players>frozen.players);
   assert.deepEqual(t.licence.review43,frozen);
  }
 }
});
