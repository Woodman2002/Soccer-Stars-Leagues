import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorLoonstap49} from './startloon49.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_abroad:B,world_market:M,world_finance:F,
 core_players:Q,world_recruitment:R,world_player_dialogue:A,talent29:Y}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const sample=C.createWorld('c0',23901);
const copy=w=>JSON.parse(JSON.stringify(w));
const euro=n=>Math.round(n*1000);
function normaal(wage){
 assert.ok(Number.isFinite(wage)&&wage>0);
 assert.equal(euro(wage)%euro(Q.weeklyStep49(wage)),0,'loon van '+euro(wage)+' euro');
}
test('Alle getekende startlonen in de eigen competities, de wachtkamer en het buitenland zijn de werkelijke bedragen',()=>{
 const w=copy(sample);
 assert.ok(S.validWorld(w));
 const done=new Set();
 for(const t of Object.values(w.teams)){
  const players=t.roster.filter(p=>p.contract>0);
  for(const p of players){
   normaal(p.week17);
   assert.equal(Q.wage(p),p.week17);
   done.add(t.division);
  }
  assert.equal(euro(F.wagePlan10(w,t).weekly),players.reduce((s,p)=>s+euro(p.week17),0));
 }
 let foreign=0;
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])if(p.contract>0){
  normaal(p.week17);foreign++;
 }
 assert.equal(done.size,5);
 assert.ok(foreign>0);
});

test('Vragen, contractvarianten en openingsbiedingen respecteren de eigen grenzen vóór toetsing van de kas',()=>{
 const w=copy(sample);
 let quotes=0,opens=0,agreed=0;
 for(const t of Object.values(w.teams).filter((t,i)=>i%17===0)){
  const before=t.cash;
  for(const p of t.roster){
   const initial=p.week17;
   if(p.contract>=4)continue;
   const q=D.proposal(w,t,p,t,4);
   if(!q.willing)continue;
   normaal(q.weekly);
   for(const flags of [{},{adjust:true},{sign28:0},{extend:true},{appearance:1}]){
    const revised=D.negotiate20(w,t,p,q,flags);
    if(!revised?.willing)continue;
    quotes++;
    normaal(revised.weekly);
    assert.ok(revised.minimum<=revised.weekly);
    assert.ok(D.response42(w,t,p,revised,revised.minimum).agreed);
    assert.ok(!D.response42(w,t,p,revised,revised.minimum-.001).agreed);
    const plan=D.opening42(w,t,p,revised.weekly,{renew:true});
    normaal(plan.opening);opens++;
    assert.ok(plan.opening<=plan.ceiling);
    const offer=D.bid42(w,t,p,revised,p,{renew:true});
    if(!offer)continue;
    assert.equal(offer.opening42,plan.opening);
    assert.ok(offer.weekly<=plan.ceiling);
    normaal(offer.weekly);agreed++;
   }
   assert.equal(p.week17,initial);
  }
  assert.equal(t.cash,before);
 }
 assert.ok(quotes>0&&opens===quotes&&agreed>0&&agreed<opens);
 console.log('Vragen',quotes,'openingen',opens,'akkoord',agreed);
});
test('Een ingevoerd verlengingsbod op één euro nauwkeurig blijft bij overleg en ondertekening ongewijzigd',()=>{
 const w=copy(sample),t=w.teams.c0;
 for(const p of t.roster){
  if(p.contract>=4)continue;
  const terms=M.renewalTerms(w,p.id,4);
  if(!terms?.willing)continue;
  const pay=D.euros17(terms.weekly+.001);
  if(Q.weeklyOffer49(pay)===pay)continue;
  const q=M.renewalTerms(w,p.id,4,terms.role,pay);
  if(!q?.affordable||!q.accept)continue;
  const cash=t.cash;
  const deal=A.snapshot(q,pay);
  const a=A.respond(w,t,p,t.id,'offer',deal,'package');
  assert.equal(a.phase,'agreed');
  assert.equal(a.offer.weekly,pay);
  assert.ok(M.renew(w,p.id,4,q.role,pay));
  assert.equal(euro(t.cash),euro(cash-q.fee));
  assert.equal(p.week17,pay);
  assert.equal(copy(p).week17,pay);
  return;
 }
 assert.fail('Geen volledig doorlopen verlenging');
});

test('Een precies handmatig bod op een vrije speler is ook na herladen het salaris op de loonlijst',()=>{
 const w=copy(sample),t=w.teams.c0;
 for(const p of w.free){
  const q=D.negotiate20(w,t,p,D.proposal(w,t,p,undefined,3),{});
  if(!q?.willing)continue;
  const pay=D.euros17(q.weekly+.001);
  if(Q.weeklyOffer49(pay)===pay)continue;
  const cash=t.cash;
  if(!M.offer(w,'free',p.id,0,3,0,q.role,pay,{today14:true}))continue;
  assert.equal(w.offers[0].week17,pay);
  const loaded=copy(w);
  assert.equal(loaded.offers[0].week17,pay);
  M.settleOffers(loaded);
  const buyer=loaded.teams.c0;
  assert.equal(buyer.roster.find(a=>a.id===p.id)?.week17,pay);
  assert.equal(euro(buyer.cash),euro(cash-q.fee));
  assert.equal(euro(F.wagePlan10(loaded,buyer).weekly),euro(F.wagePlan10(w,t).weekly)+euro(pay));
  return;
 }
 assert.fail('Geen volledig doorlopen aanbieding');
});

test('Bestaande lonen, vaste rechten, handtekeningen en saldi blijven behouden na openen en nogmaals initialiseren',()=>{
 for(const club of [null,'c0','c131','c170']){
  const w=voorLoonstap49(club);
  const balances=w=>Object.values(w.teams).map(t=>[t.cash,t.debt20,t.roster.map(p=>[p.id,p.week17,p.contract,p.terms20])]);
  const old=balances(w);
  assert.ok(Object.values(w.teams).some(t=>t.roster.some(p=>Q.weeklyOffer49(p.week17)!==p.week17)));
  assert.equal(w.free.find(p=>p.id==='p102v9jj-0').prior20.wage,59.525);
  D.init17(w,true);B.migrate42(w);
  const load=copy(w);
  D.init17(load,true);B.migrate42(load);
  assert.ok(S.validWorld(load));
  assert.deepEqual(balances(load),old);
  assert.deepEqual(load.globe20.nations,w.globe20.nations);
 }
});
test('Jeugd gebruikt de werkelijke loonvraag en het eigen aanbod van de opleidende club',()=>{
 const w=copy(sample);
 w.day=1;C.academy14.open(w);
 let offers=0,different=0;
 for(const t of Object.values(w.teams)){
  if(t.id===w.club)continue;
  const depth=R.view14(w,t);
  for(const p of Y.list(w,t)){
   const attempt=Y.approach42(w,t,t,p,depth);
   if(!attempt)continue;
   const {q}=attempt;
   normaal(q.indication);normaal(q.weekly);offers++;
   if(q.weekly!==q.indication)different++;
  }
 }
 assert.ok(offers>0&&different>0);
 console.log('Jeugdaanbiedingen',offers,'afwijkend van loonvraag',different);
});
