import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_market:M,world_deals:D,world_recruitment:R}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',23901);
function choose(){
 const w=structuredClone(sample),t=w.teams.c0;
 for(const s of [w.teams.c34]){
  for(const p of s.roster.toReversed()){
   p.contract=1;
   if(p.terms20?.extend)continue;
   const offer=L.loanTerms(w,s.id,p.id,1,false);
   if(offer&&L.offer27(w,s,t,p,1,false,null,2).ok)return {w,t,s,p,offer};
  }
 }
 assert.fail('Geen bespreekbare korte huur');
}
test('Korte huur loopt af voor de eerste dag waarop iedereen een voorcontract mag voorstellen',()=>{
 const {w,t,s,p,offer}=choose();
 assert.equal(offer.end42,86);
 assert.equal(L.loanTerms(w,s.id,p.id,1,true),null);
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 assert.equal(p.loan.end42,86);
 const saved=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(saved));
 const stored=saved.teams[t.id].roster.find(a=>a.id===p.id);
 stored.loan.end42=87;
 assert.equal(S.validWorld(saved),false);
 stored.loan.end42=86;stored.loan.option=5;
 assert.equal(S.validWorld(saved),false);
 assert.ok(!p.loan.option&&!p.loan.must28);
 assert.equal(R.squad42(w,t,1).players.some(x=>x.id===p.id),false);
 assert.equal(R.squad42(w,t,'window').players.some(x=>x.id===p.id),true);
 w.day=85;
 assert.equal(R.squad42(w,t,'window').players.some(x=>x.id===p.id),false);
 assert.equal(R.squad42(w,s,'window').players.some(x=>x.id===p.id),true);
 assert.equal(L.finishShort42(w).length,0);
 assert.equal(M.preOpen42(w,p),false);
 assert.ok(t.roster.includes(p));
 const before=t.cash,home=s.cash;
 w.day=86;
 assert.ok(L.finishShort42(w).length);
 assert.ok(!t.roster.includes(p)&&s.roster.includes(p)&&!p.loan);
 assert.equal(s.cash,home);assert.equal(t.cash,before);
 assert.ok(M.preOpen42(w,p));
 assert.equal(t.search28[p.id][0],s.id);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 assert.equal(M.agreement14(w,p),null);
 const copy=structuredClone([s.payAdjustment,t.payAdjustment]);
 assert.equal(L.finishShort42(w).length,0);
 assert.deepEqual([s.payAdjustment,t.payAdjustment],copy);
 assert.ok(Math.abs(copy[0]+copy[1])<1e-8);
 assert.ok(Math.abs(copy[1]-p.week17*52*D.portion11(w,86))<1e-8);
});
test('Geen korte huur zonder resterende wedstrijden binnen de afgesproken termijn',()=>{
 const {w,t,s,p}=choose();
 w.fixtures=w.fixtures.filter(f=>f.day>=86||f.h!==t.id&&f.a!==t.id);
 assert.equal(L.loanTerms(w,s.id,p.id,1,false),null);
 assert.equal(L.pathway42(w,s,t,p).minutesAway,0);
 assert.equal(L.halfLoanEnd42({...w,long16:true}),160);
 w.day=164;
 assert.equal(L.canLend29(w,s,p),false);
});
test('Ook het verlies van de tweede wissel telt per speeldag, los van het veldtekort',()=>{
 const w=structuredClone(sample),{c0:t,c1:s}=w.teams,p=s.roster[7];
 p.contract=3;
 s.roster.length=8;
 const r=s.roster[6];
 const read=()=>L.review42(w,s,t,p).pathway;
 assert.equal(read().benchRisk,0);
 const dates=w.fixtures.filter(f=>f.h===s.id||f.a===s.id).map(f=>f.day).sort((a,b)=>a-b);
 r.suspended20=dates[0]+1;
 const partial=read();assert.ok(partial.benchRisk>0);
 r.suspended20=dates.at(-1)+1;
 const all=read();assert.ok(all.benchRisk>partial.benchRisk);
 assert.equal(all.shortage,0);
 s.roster.splice(5,1);
 assert.ok(read().benchRisk>all.benchRisk);
 p.suspended20=dates.at(-1)+1;
 assert.equal(read().benchRisk,0);
});
test('Bewezen huurcontacten kunnen bij een meerjarige aankoop uitzicht bieden op speeltijd',()=>{
 const w=structuredClone(sample),t=w.teams.c0,s=w.teams.c34;
 const p={...s.roster[0],age:19,potential:98,confidence:75};
 const test=(share=0,years=3)=>R.placement42(w,t,p,share,years);
 assert.equal(test(),0);
 t.loanLinks27={[s.id]:[w.year,-.6,1,1]};
 assert.equal(test(),0);
 t.loanLinks27[s.id][1]=.6;
 const audit=structuredClone(w);
 assert.ok(test()>0&&test()<1);
 assert.equal(test(1),0);
 assert.equal(test(0,1),0);
 assert.deepEqual(w,audit);
 p.potential=1;assert.equal(test(),0);
 p.potential=98;s.withdrawn22=w.year;assert.equal(test(),0);
});
