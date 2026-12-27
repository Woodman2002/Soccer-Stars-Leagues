import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';
import {journal44} from '../tools/posten44-audit.mjs';

test('Factuur, vervallen voorwaarde, verkoop in termijnen en bankpost veranderen niet door waarneming',async()=>{
 const first=await engine(),next=await engine();
 const sample=first.world_career.createWorld(null,23901);
 const dir=mkdtempSync('dist/boekcontrole-');
 console.log('meetmap',dir);
 function run(a,observe){
  const w=structuredClone(sample),t=w.teams.c0,b=w.teams.c1;
  t.cash=1000;t.debt20=100;t.bank10={year:1,day:0,negative:0,borrowed:0};
  w.globe20.bills=[{year:1,day:1,to:t.id,from:b.id,amount:7},{year:1,day:1,to:b.id,from:t.id,amount:9,conditional:true,base:0}];
  const {world_finance:finance,world_deals:deals,world_licence:licence,world_loans:loans}=a;
  const log=observe&&journal44({finance,deals,licence,loans},w,dir);
  if(log)log.snapshot('opening');
  w.day=1;
  deals.day20(w);
  assert.equal(w.globe20.bills.length,0);
  assert.equal(t.flows.term20,-7);
  deals.spread20(w,t,b,b.roster[0],117,{split:true});
  assert.equal(w.globe20.bills[0].amount,58);
  assert.equal(t.flows.term20,51);
  assert.equal(b.flows.term20,-51);
  if(log)log.snapshot('day');
  w.day=172;
  if(log)log.snapshot('before-close');
  finance.financeYear10(w,t);
  assert.equal(t.flows.finance20,-5.5);
  if(log)log.flush();
  return w;
 }
 assert.equal(JSON.stringify(run(first,false))===JSON.stringify(run(next,true)),true);
 const rows=gunzipSync(readFileSync(dir+'/journaal-1.jsonl.gz')).toString().trim().split('\n').map(s=>JSON.parse(s));
 assert.deepEqual(rows.filter(x=>x.event==='invoice').map(x=>x.isDue),[true,false]);
 assert.deepEqual(rows.filter(x=>x.key==='term20').map(x=>x.amount),[7,-7,58,-58]);
 assert.equal(rows.find(x=>x.event==='bank'&&x.id==='c0').borrowed,17200000);
 assert.equal(rows.find(x=>x.key==='finance20').amount,-5.5);
 assert.equal(rows.filter(x=>x.event==='accounts').length,2);
});
