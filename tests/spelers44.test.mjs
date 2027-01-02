import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_abroad:B,world_international:I,world_international_duty:N,world_finance:F,
 world_deals:D,world_loans:L,talent29:T,core_players:Q,data_nations:A}=await engine();
const sample=C.createWorld('c0',23901),opening=structuredClone(sample);
opening.day=1;C.academy14.open(opening);
const world=()=>structuredClone(sample);
const round=n=>+n.toFixed(3);
const id='p1gmrbub-1';
function trial(day){
 const teams=Object.fromEntries(['c0','c95','c98','c83'].map(key=>[key,structuredClone(opening.teams[key])]));
 const w={...opening,day,teams,club:'c95',news:[],globe20:{...opening.globe20,nations:{}}};
 const school=teams.c95,buyer=teams.c98,p=T.list(w,school).find(x=>x.id===id);
 school.cash=2479;buyer.cash=1720;
 for(const t of Object.values(teams))if(t.intake14)t.intake14.players=t===school?[p]:[];
 return {w,p,school,buyer};
}
test('Na een weigering mag een bekende rivaal nog tijdig handelen, ook op de sluitingsdag',()=>{
 for(const [initial,due] of [[23,26],[169,172]]){
  const {w,p,school,buyer}=trial(initial);
  assert.equal(T.offer(w,school,school,p,.001,2),'');
  w.day=p.race29.due;
  assert.equal(w.day,due-1);
  assert.equal(T.ask(w,school,school,p,.001,2).accept,false);
  T.finishReplies42(w,school,p);
  assert.equal(p.declined29,w.day);assert.ok(p.refusals44['c95/2']);
  assert.equal(p.school29[4],undefined);
  w.day++;
  assert.equal(T.enquiry44(w,p,school),true);
  assert.equal(T.seen(w,buyer,school,p),true);
  T.review(w);
  assert.equal(p.race29.due,due);
  assert.ok(p.race29.offers.some(x=>x.club===buyer.id));
  const alternatives=p.race29.offers;
  T.finishReplies42(w);
  assert.equal(p.school29[4],buyer.id);
  assert.equal(p.refusals44,undefined);
  assert.ok(buyer.roster.includes(p)&&!T.list(w,school).includes(p));
  console.log({initial,due,name:p.name,alternatives,destination:p.school29[4]});
 }
});
test('Geen uitstel bij de deadline en geen contract buiten de financiële ruimte',()=>{
 const {w,p,school,buyer}=trial(24);
 assert.equal(T.offer(w,school,school,p,.001,2),'');
 w.day=p.race29.due;assert.equal(w.day,26);T.finishReplies42(w,school,p);
 buyer.cash=0;assert.ok(T.blocked(w,buyer,school,p,T.ask(w,buyer,school,p,6.19,2)));
 buyer.cash=1720;w.day=27;
 assert.equal(T.enquiry44(w,p,school),false);
 assert.match(T.offer(w,buyer,school,p,6.19,2,true),/transferperiode/);
 assert.equal(p.school29[4],undefined);
});
test('Bij buitenlandse verhuur beslist de eigenaar, inclusief de loonverdeling en de jaarlijkse terugkeer',async()=>{
 for(const channel of ['geen akkoord','huurder','verhuurder','afwikkeling']){
  let w=world(),t=w.teams.c0,p=t.roster[5];w.day=26;
  const {id,nat}=p,start=F.playerCost11(w,t).payroll,weekly=Q.wage(p),slots=L.availablePlaces(w,t);
  const a=B.contacts44(w,t,p,.75).find(x=>x.t.id==='extBEL');assert.ok(a);
  const original=B.preRoom42(w,a.t).closing,cash=t.cash;
  const buyer=a.t.id;
  const country=w.coach='n'+nat;
  const chosen=[p,...I.eligibleNationals(w,country).filter(x=>x!==p)].slice(0,9);
  assert.ok(I.chooseNationals(w,country,chosen.map(x=>x.id)));
  if(channel==='verhuurder'){
   assert.equal(B.lend44(w,t,p,.75,buyer),true);
   assert.equal(B.lend44(w,t,p,.75,buyer),false);
  }else{
   assert.equal(B.submit42(w,a.t,t,p,a.bid).reason,'');
   assert.equal(w.crossBids42[0].authorized,false);
   if(channel!=='geen akkoord')assert.ok(B.decide42(w,p.id,buyer,true));
  }
  assert.ok(S.validWorld(w));B.settle42(w);
  if(channel==='geen akkoord'){
   assert.ok(!p.loan&&t.roster.includes(p));assert.equal(t.cash,cash);continue;
  }
  assert.equal(w.foreignFlows42[0].fee,a.fee);
  assert.equal(t.cash,round(cash+a.fee));
  assert.equal(L.availablePlaces(w,t),slots);
  assert.equal(L.onLoan22(w,t)[0],p);
  assert.equal(t.roster.includes(p),false);
  assert.equal(a.t.roster.includes(p),true);
  assert.equal(p.loan.abroad44,true);
  assert.ok(S.validWorld(w));
  const backup=await S.backupFile({format:'ssl-backup-1',w});
  w=(await S.readBackupFile(backup)).w;t=w.teams.c0;
  const employer=B.employer42(w,buyer);
  p=employer.roster.find(x=>x.id===id);
  assert.equal(I.callups(w)[country].roster[0],p);assert.equal(p.nat,nat);
  const cost=()=>F.playerCost11(w,t).payroll,foreign=()=>B.preRoom42(w,employer).closing;
  const part=(52-52*D.portion11(w))*weekly*.75;
  assert.equal(cost(),round(start-part));
  assert.ok(Math.abs(foreign()-(original-a.fee-part))<.0011);
  p.loan.owner='missing';assert.equal(S.validWorld(w),false);p.loan.owner=t.id;
  const closing=channel==='afwikkeling'?t.id:null;
  w.day=closing?86:172;
  const settled=weekly*.75*52*(D.portion11(w)-D.portion11(w,26));
  L.returnLoans(w,closing);
  assert.equal(p.loan,undefined);assert.equal(p.mood17.club,t.id);
  assert.equal(I.callups(w)[country].roster[0],p);assert.equal(p.nat,nat);
  assert.equal(cost(),round(start-settled));
  assert.ok(Math.abs(foreign()-(original-a.fee-settled))<.0011);
  assert.equal(L.onLoan22(w,t).length,0);
  L.returnLoans(w);B.settle42(w);
  assert.equal(t.roster.filter(x=>x.id===p.id).length,1);
  assert.equal(w.foreignFlows42.length,1);assert.equal(cost(),round(start-settled));
  assert.ok(S.validWorld(w));
  console.log({channel,id,buyer,fee:a.fee,weekly,share:round(settled),paid:cost(),original,foreign:foreign()});
 }
});
test('Een buitenlandse werkgever kan niet huren zonder geld of bij een te korte looptijd',()=>{
 const w=world(),t=w.teams.c0,p=t.roster[5];w.day=26;
 const a=B.contacts44(w,t,p,.75)[0];assert.ok(a);
 const room=a.t.cash;a.t.cash=0;
 assert.match(B.check42(w,a.t,t,p,a.bid).reason,/onvoldoende/);
 a.t.cash=room;p.contract=1;
 assert.match(B.check42(w,a.t,t,p,a.bid).reason,/huur/);
 assert.equal(B.contacts44(w,t,p,.75).length,0);
 p.contract=3;w.day=27;
 assert.equal(B.contacts44(w,t,p,.75).length,0);
});
test('Actueel bereik beïnvloedt alleen nieuwe contacten, ongeacht de oorspronkelijke aanname',()=>{
 const w=world(),t=B.employer42(w,'extBRA'),spec=I.nationalSpec(A.byCode.BRA);
 const known=t.roster.map(p=>[p.id,p.nat]);
 const roots=reach=>{
  t.reach42=reach;
  return Array.from({length:300},(_,i)=>I.originSpec42(w,spec,i,true).nat).filter(n=>n==='BRA').length;
 };
 assert.ok(roots(.5)<roots(2));assert.deepEqual(known,t.roster.map(p=>[p.id,p.nat]));
});
test('Een laat afgemelde international wordt alleen vervangen door een bestaande en inzetbare landgenoot',()=>{
 const w=world(),game={id:'test',day:40,type:'intl',h:'nNCL',a:'nNED'};
 w.day=39;w.fixtures=[game];
 const count=I.registered42(w).size;
 // Preserve this five-person injury case independently of dual nationals.
 const available=I.eligibleNationals(w,'nNCL');
 assert.ok(available.length>=5);
 for(const p of available.slice(5))p.suspended20=45;
 N.prepareDuty(w);
 const first=I.callups(w),small=first.nNCL.roster,large=first.nNED.roster;
 assert.equal(small.length,5);assert.equal(large.length,9);
 small[0].injuredUntil=41;large[0].suspended20=45;large[1].injuredUntil=50;
 w.day=40;N.prepareDuty(w);N.prepareDuty(w);
 const pool=I.callups(w);
 assert.equal(pool.nNED.roster.length,9);
 assert.equal(pool.nNED.roster.filter(p=>large.includes(p)).length,7);
 assert.equal(pool.nNCL.roster.length,4);assert.ok(C.shortage14(w,game));
 assert.equal(I.registered42(w).size,count);
});
