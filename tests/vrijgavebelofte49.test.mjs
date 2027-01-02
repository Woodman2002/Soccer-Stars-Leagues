import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_market:M,world_licence:V,world_loans:L,
 world_prices:P,world_listings:B,world_incoming:I,world_finance:F}=await engine();
const sample=C.createWorld('c0',123),R=D.relations21;
function example(){
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster.at(-1);
 return {w,t,p};
}
function neutral(w,p,kind,reason){
 assert.equal(w.free.filter(x=>x.id===p.id).length,1);
 assert.equal(p.contract,0);
 const a=p.life20.pacts34?.[0];
 assert.equal(a?.kind,kind);
 assert.equal(a.cancelled,true);
 assert.equal(a.kept,undefined);
 assert.equal(a.reason,reason);
 assert.ok(!p.life20.events.some(e=>e[2]==='Afspraak nagekomen'));
}
function fail(w,t,first){
 t.cash=-1e7;
 w.day=first;V.distress22(w);
 assert.deepEqual(t.deadline22,{day:first+14,year:w.year});
 w.day=first+14;V.distress22(w);
 assert.ok(t.insolvent22);
 assert.equal(t.roster.length,0);
}
test('Na faillissement is een transfervrije speler niet overgestapt. De doorstart verandert zijn dossier niet',async()=>{
 const {w,t,p}=example(),u=t.roster.at(-2);
 w.day=55;
 assert.ok(R.answer(w,t,p,'yes-leave'));
 assert.ok(R.answer(w,t,u,'yes-sale'));
 const trust=[p.life20.trust,u.life20.trust];
 assert.ok(!B.listing49(w,t,p)&&!B.listing49(w,t,u));
 fail(w,t,56);
 const saved=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.ok(S.validWorld(saved));
 const club=saved.teams[t.id],record=JSON.stringify(saved.free.filter(x=>[p.id,u.id].includes(x.id)));
 saved.finished=true;saved.day=172;V.restart22(saved,club);
 assert.equal(club.roster.length,7);
 assert.equal(JSON.stringify(saved.free.filter(x=>[p.id,u.id].includes(x.id))),record);
 for(const [i,x] of [p,u].entries()){
  const player=saved.free.find(a=>a.id===x.id);
  neutral(saved,player,i?'sale':'leave','Faillissement');
  assert.equal(player.life20.pacts34.length,1);
  assert.equal(player.life20.coach21[0][1],trust[i]);
 }
});
test('Een echte advertentie blijft een nagekomen belofte, ook bij het faillissement van de AI-club',()=>{
 const {w}=example(),t=w.teams.c1,p=t.roster.at(-1),u=t.roster.at(-2);
 w.day=55;
 assert.ok(R.answer(w,t,p,'yes-leave'));
 assert.ok(R.answer(w,t,u,'try-sale'));
 assert.ok(B.listing49(w,t,p)&&B.listing49(w,t,u));
 fail(w,t,56);
 const a=u.life20.pacts34[0];
 assert.equal(a.kept,true);assert.equal(a.reason,'Beschikbaar voor biedingen');
 assert.equal(u.life20.pacts34.length,1);
 neutral(w,p,'leave','Faillissement');
});
test('Een terugkerende huurling behoudt ook de annulering van de open afspraak bij de failliete verhuurder',()=>{
 const {w,t}=example(),s=w.teams.c1,p=s.roster[7];
 t.roster.splice(4);p.contract=3;
 assert.ok(R.answer(w,s,p,'yes-leave'));
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal:95,rights:0}));
 assert.equal(p.loan.paused17.promise20.kind,'leave');
 fail(w,s,21);
 assert.ok(!p.loan&&!t.roster.includes(p));
 neutral(w,p,'leave','Faillissement');
 assert.equal(p.life20.pacts34[0].club,s.id);
});
for(const kind of ['leave','sale'])test('Wederzijdse ontbinding laat een open afspraak vervallen · '+kind,()=>{
 const {w,t,p}=example();
 w.day=55;Object.assign(p.mood17,{request:'Transfer',state:3});
 assert.ok(R.answer(w,t,p,'yes-'+kind));
 const offers=M.separation,cash=t.cash,q=offers.quote(w,t,p);
 assert.ok(q.ok&&q.fee>0);
 const old=p.life20.trust;
 assert.ok(offers.accept(w,q));
 assert.equal(offers.accept(w,q),false);
 assert.equal(t.cash,F.round9(cash-q.fee));
 neutral(w,p,kind,'Contract ontbonden');
 assert.equal(p.life20.coach21[0][1],old);
 assert.equal(p.life20.pacts34.length,1);
});
test('Een al nagekomen plaatsing blijft na ontbinding ongewijzigd en telt slechts eenmaal',()=>{
 const {w,t,p}=example();
 w.day=55;Object.assign(p.mood17,{request:'Transfer',state:3});
 assert.ok(R.answer(w,t,p,'yes-sale'));
 assert.ok(B.invite49(w,p.id));
 const previous=structuredClone(p.life20.pacts34),trust=p.life20.trust;
 assert.ok(previous[0].kept);
 assert.ok(M.separation.accept(w,M.separation.quote(w,t,p)));
 assert.deepEqual(p.life20.pacts34,previous);
 assert.equal(p.life20.coach21[0][1],trust);
});
test('Een definitieve transfer komt de vertrekafspraak wel na',()=>{
 const {w,t,p}=example(),buyer=w.teams.c1;
 buyer.cash=1e6;
 assert.ok(R.answer(w,t,p,'yes-leave'));
 const fee=P.askingPrice(w,t,p,0,buyer),deal=D.aiDeal(w,buyer,p,t,fee);
 assert.ok(deal?.willing);
 I.submit28(w,buyer,{seller:t,p,fee,deal,sellOn:0});
 assert.ok(I.acceptInterest(w));
 assert.ok(buyer.roster.includes(p)&&!w.free.includes(p));
 assert.equal(p.life20.pacts34.length,1);
 assert.equal(p.life20.pacts34[0].kept,true);
 assert.equal(p.life20.pacts34[0].reason,'Overgestapt');
});
test('Dezelfde ontbinding bij Alavés geeft beide kantoren dezelfde kosten en geen onverdiend vertrouwen',()=>{
 function result(user){
  // Use the advertised job from ontbinding.test.mjs. Switch only who
  // decides about this quote, after making the same promise.
  const w=oudeBeginstand(23901),t=w.teams.c113,p=t.roster.find(a=>a.id==='peliwan-7');
  w.day=95;Object.assign(p.mood17,{request:'Transfer',state:3});
  p.available20=w.year;p.recovery43={year:w.year,day:0,club:t.id};
  assert.ok(R.answer(w,t,p,'yes-leave'));
  const trust=p.life20.trust;
  if(user)w.club=t.id;
  const q=M.separation.quote(w,t,p);
  assert.ok(q.ok&&q.fee>0);
  assert.ok(user?M.separation.accept(w,q):M.separation.consider(w,t,p));
  neutral(w,p,'leave','Contract ontbonden');
  assert.equal(p.life20.coach21[0][1],trust);
  return [q.fee,t.cash,t.payAdjustment,t.flows.fees,p.life20.pacts34];
 }
 assert.deepEqual(result(false),result(true));
});
