import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_abroad:B,world_international:I,world_competitions:K,world_career:C,world_deals:D,
 world_loans:L,world_finance:F,talent29:T,core_players:Q}=await engine();
const sample=oudeBeginstand(23901);
const money=F.round9;
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const id='p1s636f3-0';
function lookup(w){
 const owner=B.employer42(w,'extESP'),buyer=B.employer42(w,'extENG');
 const p=[...owner.roster,...buyer.roster].find(x=>x.id===id);
 assert.equal(p?.name,'Carlos Gil');
 return {owner,buyer,p};
}
function example(day=11){
 const w=structuredClone(sample);w.day=day;
 return {w,...lookup(w)};
}
const membership=(w,p)=>[...Object.values(w.teams),...B.schools42(w),{roster:w.free}].flatMap(t=>t.roster.filter(x=>x.id===p.id));
function offer(w,buyer,owner,p,share){
 const q=B.quote42(w,owner,p,buyer,true,share);
 assert.equal(q.reason,'');
 return {loan:true,share,fee:q.ask};
}
function compare(actual,expected,description){
 assert.ok(Math.abs(actual-expected)<.00101,description+' · '+actual+' / '+expected);
}
test('12-34 · Eigen zoekopdracht, echte concurrenten en inschrijving zonder mens of geforceerde winnaar',()=>{
 for(const w of [structuredClone(sample),C.createWorld('c0',23901)]){
  B.buyers42(w);
  const loans=w.crossBids42.filter(x=>x.loan&&B.employer42(w,x.from)&&B.employer42(w,x.to));
  assert.ok(loans.length>0);
  assert.ok(S.validWorld(w));
  const o=loans[0],owner=B.employer42(w,o.from),buyer=B.employer42(w,o.to);
  const p=owner.roster.find(x=>x.id===o.id);
  assert.ok(p&&o.authorized&&o.due>w.day);
  const start=p.contract;
  w.day=o.due;B.settle42(w);
  assert.ok(buyer.roster.includes(p)&&!owner.roster.includes(p));
  assert.equal(p.loan.owner,owner.id);
  assert.equal(p.contract,start);
  assert.equal(p.loan.fee,o.fee);
  assert.equal(p.loan.share,o.share);
  assert.deepEqual(membership(w,p),[p]);
  assert.ok(S.validWorld(w));
 }
});
test('12-34 · Vier loondelen van dezelfde huur, betaald vanaf de echte start. Geen kaswinst uit terugkeer',async()=>{
 for(const share of [0,.5,.75,1]){
  let {w,owner,buyer,p}=example();
  const first=structuredClone(p.mood17),years=p.contract,salary=Q.wage(p);
  const initial=[owner,buyer].map(t=>({pay:B.payroll42(w,t),cash:t.cash,room:B.preRoom42(w,t)}));
  const bid=offer(w,buyer,owner,p,share);
  const a=B.submit42(w,buyer,owner,p,bid);
  assert.equal(a.reason,'');
  assert.equal(B.submit42(w,buyer,owner,p,bid).due,a.due);
  assert.equal(w.crossBids42.length,1);
  assert.equal(w.crossBids42[0].weekly,salary*share);
  assert.ok(S.validWorld(w));
  w=await restore(w);({owner,buyer,p}=lookup(w));
  w.day=a.due-1;B.settle42(w);
  assert.deepEqual([owner.cash,buyer.cash],initial.map(x=>x.cash));
  assert.ok(owner.roster.includes(p));
  w.day=a.due;B.settle42(w);B.settle42(w);
  assert.equal(buyer.roster.includes(p),true);
  assert.equal(p.loan.start,w.day);
  assert.ok(S.validWorld(w));
  assert.equal(B.return42(w,buyer,p),false);
  assert.equal(B.returnBorrowed44(w,B.employer42(w,'extBRA'),p),false);
  const amount=salary*52*share*(1-D.portion11(w));
  const projections=()=>{
   for(const [i,t] of [owner,buyer].entries()){
    const sign=i===0?1:-1;
    assert.equal(t.cash,money(initial[i].cash+sign*bid.fee));
    compare(B.payroll42(w,t),initial[i].pay-sign*amount,'loon');
    const room=B.preRoom42(w,t);
    compare(room.closing,initial[i].room.closing+sign*(bid.fee+amount),'eindkas');
    compare(room.annual,initial[i].room.annual+sign*(bid.fee+amount),'na terugkeer');
   }
  };
  projections();
  assert.equal(L.onLoan22(w,owner)[0],p);
  const logs=w.foreignFlows42.filter(x=>x.id===id);
  assert.equal(logs.length,1);
  assert.deepEqual([logs[0].from,logs[0].to,logs[0].club,logs[0].price,logs[0].fee],[owner.id,buyer.id,null,bid.fee,0]);
  assert.equal(T.sourceOf(w,id).p,p);
  w=await restore(w);({owner,buyer,p}=lookup(w));
  assert.equal(L.onLoan22(w,owner)[0],p);
  projections();
  w.day=177;w.finished=true;I.finishDepth12(w);L.returnLoans(w);L.returnLoans(w);
  assert.equal(owner.roster.includes(p),true);
  assert.ok(!p.loan);
  assert.deepEqual(p.mood17,first);
  assert.equal(p.contract,years);
  assert.equal(L.onLoan22(w,owner).length,0);
  assert.equal(owner.outgoing42.length,0);
  assert.deepEqual(membership(w,p),[p]);
  assert.deepEqual(p.life20.events.at(-1),[1,w.day,'Einde huur',owner.id,0,buyer.id]);
  projections();
  assert.ok(S.validWorld(w));
  const expected=[owner,buyer].map(t=>({pay:money(B.payroll42(w,t)),closing:B.preRoom42(w,t).closing}));
  B.close42(w);B.close42(w);
  for(const [i,t] of [owner,buyer].entries()){
   const ledger=t.years42.at(-1);
   assert.equal(ledger.payroll,expected[i].pay);
   assert.equal(ledger.closing,expected[i].closing);
   assert.equal(t.years42.length,1);
  }
  assert.equal(p.contract,years-1);
 }
});
test('12-34 · Verhuur laat de bondscoach dezelfde speler oproepen. Interlandreis en blessure leveren geen schijnminuten op',async()=>{
 let {w,owner,buyer,p}=example();
 const country=w.coach='n'+p.nat;
 const chosen=[p,...I.eligibleNationals(w,country).filter(x=>x!==p)].slice(0,9);
 assert.ok(I.chooseNationals(w,country,chosen.map(x=>x.id)));
 const bid=offer(w,buyer,owner,p,.75);
 w.day=B.submit42(w,buyer,owner,p,bid).due;
 B.settle42(w);
 w=await restore(w);({owner,buyer,p}=lookup(w));
 assert.equal(I.callups(w)[country].roster[0],p);
 const dates=K.leagueDays.filter(d=>d>w.day);
 const outside=()=>p.growth12?.outside42||0;
 const actual=()=>[p.life20?.gp||0,p.caps15||0,p.starts||0,p.growth12?.minutes||0];
 const official=actual(),first=outside();
 w.day=dates[0];
 w.nationalCamp={year:w.year,start:w.day,end:w.day,squads:{[country]:[id]},members:{[id]:true}};
 B.day42(w);assert.equal(outside(),first);delete w.nationalCamp;
 w.day=dates[1];p.injuredUntil=w.day+1;
 B.day42(w);assert.equal(outside(),first);
 w.day=dates[2];B.day42(w);
 assert.ok(outside()>first);
 const once=outside();B.day42(w);
 assert.equal(outside(),once);assert.deepEqual(actual(),official);
 w.day=172;L.returnLoans(w);
 assert.equal(I.callups(w)[country].roster[0],p);
 assert.equal(p.nat,'ESP');
 assert.equal(T.sourceOf(w,id).p,p);
});
test('12-34 · Nieuwe blessure, contractverkorting of onvoldoende kas bij de beslissing. Geen kosten of verhuur',()=>{
 for(const reason of ['blessure','contract','kas']){
  const {w,owner,buyer,p}=example(),bid=offer(w,buyer,owner,p,.5);
  const {due}=B.submit42(w,buyer,owner,p,bid);
  assert.ok(due>w.day&&bid.fee>0);
  if(reason==='blessure')p.injuredUntil=due+1;
  if(reason==='contract')p.contract=1;
  if(reason==='kas')buyer.cash=bid.fee-1;
  const before=[buyer.cash,owner.cash];
  w.day=due;B.settle42(w);
  assert.ok(!p.loan&&owner.roster.includes(p)&&!buyer.roster.includes(p));
  assert.deepEqual([buyer.cash,owner.cash],before);
  assert.equal(w.crossBids42.length,0);
  assert.equal(L.onLoan22(w,owner).length,0);
 }
});
test('12-34 · Geen extra rechten, doorverhuur, verlopen termijn of ongeldige loondelen',()=>{
 const {w,owner,buyer,p}=example(),bid=offer(w,buyer,owner,p,.5);
 for(const bad of [{fee:0},{option:1},{purchase42:{}},{pact27:{}},{share:.25},{weekly:111},{sign:1},{years:2},{end42:88}]){
  assert.ok(B.submit42(w,buyer,owner,p,{...bid,...bad}).reason);
 }
 assert.ok(B.submit42(w,owner,owner,p,bid).reason);
 w.day=27;
 assert.ok(B.submit42(w,buyer,owner,p,bid).reason);
 assert.ok(!w.crossBids42?.length);
 w.day=26;
 const last=B.submit42(w,buyer,owner,p,offer(w,buyer,owner,p,.5));
 assert.equal(last.due,26);B.settle42(w);
 assert.equal(p.loan.owner,owner.id);
 assert.ok(B.submit42(w,B.employer42(w,'extBEL'),buyer,p,bid).reason);
 assert.ok(B.submit42(w,w.teams.c0,buyer,p,bid).reason);
 assert.ok(!w.crossBids42?.length);
});
test('12-34 · Huurregister en back-up weigeren fictieve kosten en beschadigde of dubbele inschrijvingen',()=>{
 const {w,owner,buyer,p}=example(),bid=offer(w,buyer,owner,p,.5);
 const due=B.submit42(w,buyer,owner,p,bid).due;
 const proposal=w.crossBids42[0];
 for(const invalid of [{due:27},{authorized:false},{purchase42:{}},{option:2},{years:2},{sign:1}]){
  w.crossBids42=[{...proposal,...invalid}];
  assert.equal(S.validWorld(w),false);
 }
 w.crossBids42=[proposal];w.day=due;B.settle42(w);
 assert.ok(S.validWorld(w));
 const reg=owner.outgoing42[0];
 for(const rows of [null,[],[reg,reg],[{...reg,weekly:reg.weekly+1}],[reg,{...reg,id:'spook'}],[{...reg,start:1}],[{...reg,share:1}]]){
  owner.outgoing42=rows;assert.equal(S.validWorld(w),false);
 }
 owner.outgoing42=[reg];
 const loan=p.loan;
 for(const invalid of [{owner:buyer.id},{owner:'extXXX'},{option:0},{share:0},{paused17:{...loan.paused17,role:8}},
   {owner:'c0',paused17:{...loan.paused17,club:'c0'}}]){
  p.loan={...loan,...invalid};assert.equal(S.validWorld(w),false);
 }
 p.loan=loan;assert.ok(S.validWorld(w));
});
