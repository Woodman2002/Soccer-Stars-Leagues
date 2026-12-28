import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_recruitment:R,world_emergency:E,
 core_players:Q,core_random:{random,hash}}=await engine();

const sample=C.createWorld(null,23901);
sample.day=18;sample.registered42=sample.year;F.saleDay9(sample);
function fixture({cash=200,weekly=4.5,missing=true,elite=false}={}){
 const w=structuredClone(sample),t=w.teams.c246;
 w.day=35;t.cash=cash;t.roster=t.roster.slice(0,5);
 for(const p of t.roster){p.week17=weekly;p.contract=2}
 if(missing)t.roster[0].suspended20=148;
 // Use real prices and players. Limit the list, never the chosen player.
 w.free=w.free.filter(p=>elite?Q.overall(p)>63:Q.overall(p)<43);
 return {w,t};
}
function offers(w,t){
 const direct=D.aiDeal,bridge=F.withBridge44,seen=[];
 // Isolate only this buyer. Preserve the actual assessment, payment
 // calendar, ranking, response and registration of his chosen candidate.
 F.withBridge44=(v,u,fn)=>u===t?bridge(v,u,fn):undefined;
 D.aiDeal=function(v,u,p,seller,now,relief,flags,g,report,q,years){
  const offer=direct(v,u,p,seller,now,relief,flags,g,report,q,years);
  if(u===t&&!seller&&q)seen.push({id:p.id,years:q.duration,weekly:q.proposedWeekly,
   sign:q.proposedSigning,reject:q.rejection,plain:years===1&&flags.sign28===0&&
    Object.keys(flags).length===1,offer});
  return offer;
 };
 try{R.recruitBetweenSeasons(w,random(hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true)}
 finally{D.aiDeal=direct;F.withBridge44=bridge}
 assert.equal(w.day,35);
 for(const id of new Set(seen.map(a=>a.id))){
  const list=seen.filter(a=>a.id===id);
  const i=list.findIndex(a=>a.plain);
  if(i<0)continue;
  assert.ok(i>0);assert.equal(i,list.length-1);
  assert.equal(list[i-1].reject,'budget');
  assert.equal(list[i].years,1);
 }
 return seen;
}
test('Na geweigerde begroting kan een vrij, sober contract thuisduels beschermen',()=>{
 const {w,t}=fixture(),before=structuredClone(w);
 assert.equal(F.passes45(w,t).risk45,7);
 const q=offers(w,t);
 assert.equal(t.roster.length,6);assert.equal(t.roster.filter(p=>E.playable(w,t,p)).length,5);
 const p=t.roster.at(-1),selected=q.find(a=>a.id===p.id&&a.plain);
 assert.ok(selected?.offer);
 assert.ok(selected.weekly>0&&p.week17===selected.weekly);
 assert.equal(p.contract,1);assert.equal(selected.sign,0);
 assert.equal(t.cash,200);assert.ok(!w.free.some(a=>a.id===p.id));
 const u=before.teams[t.id],candidate=before.free.find(a=>a.id===p.id);
 const budget=F.commitment42(before,u,candidate,selected.offer);
 const h=budget.rows[0].home45;
 assert.ok(budget.ok&&h.relief&&h.protected>h.cost&&h.gap<=h.security);
 assert.ok(!F.passes45(w,t).risk45);
 // No second emergency after registration, even on an immediate recheck.
 const previous=t.cash;
 assert.ok(!offers(w,t).some(x=>x.plain));
 assert.equal(t.roster.length,6);assert.equal(t.cash,previous);
});
test('Een bestaande of nieuwe rekening zonder dekking sluit ook het sobere alternatief uit',()=>{
 const {w,t}=fixture({cash:150,weekly:5});
 const q=offers(w,t);
 assert.ok(q.some(a=>a.plain&&a.reject==='budget'));
 assert.ok(!q.some(a=>a.offer));assert.equal(t.cash,150);assert.equal(t.roster.length,5);
});
test('Zonder bedreigde thuisdatum of na een persoonlijke weigering volgt geen noodvariant',()=>{
 const {w,t}=fixture({missing:false});
 assert.ok(!F.passes45(w,t).risk45);
 const q=offers(w,t);
 assert.ok(q.some(a=>a.reject==='budget'));assert.ok(!q.some(a=>a.plain));
 const other=fixture({elite:true}),r=offers(other.w,other.t);
 const refused=r.filter(a=>a.reject==='player'&&!a.plain);
 assert.ok(refused.length);
 for(const p of refused)assert.equal(r.filter(a=>a.id===p.id).length,1);
 assert.equal(other.t.roster.length,5);
});
