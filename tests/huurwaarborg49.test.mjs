import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_finance:F,world_storage:S}=await engine();
const sample=C.createWorld('c0',23901);
const id='pzkh4cl-8',terms={rights:1,goal:0,refund42:'none',cause42:'any',penalty42:0};
const amount=v=>Math.round(1000*v);
function load(w){
 const {c0:parent,c77:tenant}=w.teams;
 const p=tenant.roster.find(p=>p.id===id);
 return {parent,tenant,p,l:p.loan};
}
function lend(w,optional={}){
 assert.ok(L.lend(w,id,'c77',0,false,{...terms,...optional}));
 const {p,l}=load(w);
 assert.equal(p.name,'Wout de Vries');
 assert.equal(l.fee,426);
 return load(w);
}
test('PSV kan bij herhaald terughalen op de ondertekendag geen huursommen innen',()=>{
 const w=structuredClone(sample);
 const cash=()=>[w.teams.c0,w.teams.c77].map(t=>amount(t.cash));
 const initial=cash();
 for(let i=0;i<3;i++){
  const {parent,tenant,p,l}=lend(w);
  assert.deepEqual(cash(),[initial[0]+426000,initial[1]-426000]);
  assert.deepEqual(L.settlement42(w,l,1),{refund:426,penalty:0,net:426});
  assert.ok(L.end27(w,tenant,p,1));
  assert.deepEqual(cash(),initial);
  assert.equal(parent.roster.filter(x=>x.id===id).length,1);
  assert.equal(tenant.roster.filter(x=>x.id===id).length,0);
  assert.equal(L.memory27(w,parent,tenant).n,0);
  assert.equal(L.end27(w,tenant,p,1),false);
  assert.equal(F.round9((parent.payAdjustment||0)+(tenant.payAdjustment||0)),0);
 }
 assert.equal(F.round9(w.teams.c0.flows.sales||0),F.round9(sample.teams.c0.flows?.sales||0));
 assert.equal(F.round9(w.teams.c77.flows.signings||0),F.round9(sample.teams.c77.flows?.signings||0));
});
test('Geen inzetbare minuten, ook geen huursom bij terughalen na bewaren, dagwisseling of eerder verblijf',()=>{
 const first=structuredClone(sample);
 const prior=first.teams.c0.roster.find(p=>p.id===id);
 prior.usage14={rows:[[first.year,'c77','*',1,0,0,0,67,90,1]],recent:[]};
 lend(first);
 const w=JSON.parse(JSON.stringify(first)),{p,l,tenant}=load(w);
 w.day++;
 assert.equal(L.progress27(w,tenant,p).available,0);
 assert.equal(L.protected49(w,l),true);
 assert.equal(L.settlement42(w,l,1,true).net,426);
 assert.equal(L.settlement42(w,l,1).net,426);
 assert.ok(L.end27(w,tenant,p,1));
 assert.equal(p.life20.events.at(-1)[6][7],426);
});
test('Geen garantie op speeltijd of afkoopsom. De eerste gelegenheid op de bank telt, schorsing niet',()=>{
 const w=structuredClone(sample),{p,l,tenant}=lend(w);
 const row=[1,tenant.id,'*',0,0,0,0,0,0,1];
 p.usage14={rows:[row],recent:[]};
 w.day=40;
 assert.equal(L.protected49(w,l),true);
 row[8]=90;
 assert.equal(L.protected49(w,l),false);
 assert.equal(L.settlement42(w,l,1).net,0);
 assert.ok(L.end27(w,tenant,p,1));
 assert.equal(p.life20.events.at(-1)[6][7],0);
});
test('Terugsturen, opzegvergoeding en oudere contracten houden hun eigen voorwaarden',()=>{
 const w=structuredClone(sample),{l}=lend(w,{penalty42:2});
 assert.equal(L.settlement42(w,l,1).net,428);
 assert.equal(L.settlement42(w,l,1,true).net,426);
 assert.equal(L.settlement42(w,l,2,true).net,0);
 assert.equal(L.settlement42(w,l,2).net,-2);
 delete l.pact27.firstChance49;
 assert.equal(L.protected49(w,l),false);
 assert.equal(L.settlement42(w,l,1).net,2);
 l.pact27.firstChance49='ja';
 assert.equal(L.valid42(l),false);
});
test('Huurder en verhuurder krijgen hetzelfde beding bij een rechtstreekse aankoopoptie',()=>{
 const w=C.createWorld('c49',23901),t=w.teams.c49,s=w.teams.c218;
 const p=s.roster.find(a=>a.id==='pwmeeum-8');
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:1,goal:75,refund42:'half'}));
 assert.ok(p.loan.fee>0);
 assert.equal(L.protected49(w,p.loan),true);
 assert.equal(L.settlement42(w,p.loan,1).refund,p.loan.fee);
 assert.equal(L.settlement42(w,p.loan,2,true).refund,p.loan.fee/2);
});
