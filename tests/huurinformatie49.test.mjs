import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.localStorage={getItem:()=>null};
const {ui_market_filters:F,world_career:C,world_loans:L,world_deals:D,world_recruitment:R,core_players:Q}=await engine('ui/game.js','ui/career.js');
const first=C.createWorld('c0',23901);
test('De huurlijst gebruikt dezelfde openbare namen als de AI. Geen stil onderzoek naar loon bij andere spelers',()=>{
 const w=structuredClone(first),t=w.teams.c0;
 const before=JSON.stringify(w);
 const found=R.withViews14(w,()=>{
  const listed=new Set(D.loanSearch42(w).offers.map(x=>x.p.id));
  const n={open:0,known:0,unknown:0};
  for(const s of Object.values(w.teams)){
   if(s===t)continue;
   for(const p of s.roster){
    if(!L.canLend29(w,s,p)||L.pendingLoan44(w,s,p))continue;
    const q=F.marketQuote(w,s.id,p,true);
    if(listed.has(p.id)){
     if(!q)continue;
     n.open++;
     const ask=p.contract>1&&L.loanTerms(w,s.id,p.id)||L.loanTerms(w,s.id,p.id,1,false);
     assert.deepEqual([q.fee,q.weekly],[ask.fee,Q.wage(p)]);
    }else if(R.known42(w,t,p,s)){
     if(!q)continue;
     n.known++;
     assert.deepEqual([q.fee,q.cost,q.weekly],[null,null,null],p.name);
    }else{
     n.unknown++;
     assert.equal(q,null,p.name);
    }
   }
  }
  return n;
 });
 assert.equal(before,JSON.stringify(w));
 assert.ok(Object.values(found).every(n=>n>0));
 console.log('Huurmarkt',found);
});
test('Een rechtstreeks gesprek kan zonder advertentie. Een privéloon verandert de marktkaart niet',()=>{
 const w=structuredClone(first),s=w.teams.c239,p=s.roster.find(p=>p.id==='p1hc5jsr-8');
 assert.ok(R.known42(w,w.teams.c0,p,s));
 assert.ok(!D.loanSearch42(w).offers.some(x=>x.p===p));
 const terms=L.loanTerms(w,s.id,p.id,1,false);
 assert.ok(terms);
 const quote=()=>F.marketQuote(w,s.id,p,true);
 const initial=quote();
 assert.ok(initial&&initial.fee===null&&initial.weekly===null);
 p.week17*=2;
 assert.deepEqual(quote(),initial);
 assert.ok(L.loanTerms(w,s.id,p.id,1,false));
});
