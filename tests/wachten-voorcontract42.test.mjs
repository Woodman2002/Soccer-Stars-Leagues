import {oudeBeginstand} from './beginstand.mjs';
// Herhaal het aflopende contract en de concrete alternatieven van dezelfde prof op de oorspronkelijke loonlijst.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_abroad:B,world_finance:F,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);

function offer(day=86,raise=0,owner=false){
 const w=oudeBeginstand(23901);w.day=day;
 const s=w.teams.c0,t=w.teams.c35,p=s.roster.find(a=>a.id==='p10ofj4h-4');
 if(owner){
  w.club='c95';w.owner21={active:s.id,portfolio:{[s.id]:{pct:60}}};
 }
 const q=B.contract42(w,t,null,p,3);
 const bid={weekly:F.round9(q.weekly+raise),sign:q.fee,role:q.role,years:q.years};
 const result=M.preBid42(w,t,s,p,bid);
 assert.ok(result.deal,result.reason);
 return {w,s,t,p,bid,due:result.due};
}
function active(w,p){
 w.follow28={[p.id]:{c1:172,c2:172,c3:172}};
}
function decide(w,p){
 const alternatives=M.preAlternatives42(w,p);
 assert.equal(alternatives.length,1);
 const result=M.resolvePre42(w)?.get(p.id);
 assert.equal(result?.valid,1);
 assert.equal(w.preBids42.length,0);
 return result;
}

test('Een geldig voorcontract kan aflopen zonder overstap, loonwijziging of tekengeld',()=>{
 const {w,s,t,p,due}=offer();
 assert.ok(due>w.day);
 active(w,p);
 const old=p.week17,cash=t.cash;
 assert.equal(M.resolvePre42(w)?.size,0);
 assert.equal(w.preBids42.length,1);
 w.day=due;
 const copy=JSON.parse(JSON.stringify(w));
 const result=decide(w,p);
 assert.equal(result.choice,'wait');
 assert.equal(result.contacts,3);
 assert.ok(result.reason&&result.gain>result.risk);
 assert.ok(result.paid>0);
 assert.equal(p.contract,1);
 assert.equal(p.week17,old);
 assert.equal(t.cash,cash);
 assert.ok(s.roster.includes(p));
 assert.equal(M.agreement14(w,p),null);
 assert.deepEqual(decide(copy,copy.teams[s.id].roster.find(a=>a.id===p.id)),result);
});

test('Geen extra kansen voor oude, insolvente, eigen of uitsluitend vertrouwelijke contacten',()=>{
 const {w,s,t,p,due,bid}=offer();
 w.day=due;
 w.follow28={[p.id]:{c1:due-1,c2:due,[s.id]:due,[t.id]:due}};
 w.teams.c2.insolvent22=true;
 w.teams.c3.eyes29={[p.id]:[w.year,w.day-1,s.id]};
 const result=decide(w,p);
 assert.equal(result.contacts,0);
 assert.equal(result.choice,'move');
 const agreement=M.agreement14(w,p);
 assert.equal(agreement.to,t.id);
 assert.equal(agreement.weekly,bid.weekly);
 assert.equal(agreement.signing,bid.sign);
});

test('Op de slotdag telt geen betaald zoekjaar meer mee. Met betere voorwaarden kan hij meteen tekenen',()=>{
 for(const owner of [false,true])for(const raise of [0,7]){
  const {w,p,due}=offer(172,raise,owner);
  assert.equal(due,w.day);
  active(w,p);
  const assessment=decide(w,p);
  assert.equal(assessment.home,'manager');
  assert.equal(assessment.paid,0);
  assert.equal(assessment.contacts,3);
  assert.equal(assessment.choice,raise?'move':'wait');
  assert.equal(!!M.agreement14(w,p),!!raise);
 }
});

test('De huidige trainer en een afzonderlijke eigenaar kunnen het beste geldige voorstel overtreffen of verliezen',()=>{
 for(const owner of [false,true])for(const raise of [0,30]){
  const {w,p,s,due}=offer(86,raise,owner);
  w.day=due;active(w,p);
  const desk=owner?D.office42(w,s):w;
  const q=M.renewalTerms(desk,p.id,3,7,35);
  assert.ok(q.affordable);
  assert.equal(q.accept,!raise,q.reason);
  assert.equal(M.renew(desk,p.id,3,7,35),!raise);
  if(raise){
   assert.match(q.reason,/ander aanbod/);
   assert.equal(p.contract,1);
   assert.equal(decide(w,p).choice,'move');
  }else{
   assert.equal(p.contract,3);
   assert.equal(p.week17,35);
   assert.equal(w.preBids42.length,0);
  }
 }
});

test('De buitenlandse werkgever kiest de looptijd op grond van het eigen beleidsplan bij een voorcontract',()=>{
 const w=structuredClone(sample);w.day=86;
 const s=B.employer42(w,'extGER'),t=w.teams.c35,p=s.roster.find(a=>a.id==='p1wkrv0x-3');
 const q=B.contract42(w,t,null,p,3);
 const offer=M.preBid42(w,t,s,p,{weekly:q.weekly,sign:q.fee,role:q.role,years:q.years});
 assert.ok(offer.deal,offer.reason);
 w.day=offer.due;
 const {bench,gain,share}=R.impact42(w,s,p,'next');
 const years=D.horizons42(w,s,p,false,{contribution:bench+gain+share,pressure:52*p.week17/s.receipts42})[0];
 assert.equal(p.age,30);
 assert.equal(years,2);
 const a=decide(w,p);
 assert.equal(a.home,'offer');
 assert.equal(a.renewal[1],years);
 assert.equal(a.choice,'renew');
 assert.equal(p.contract,years);
});
