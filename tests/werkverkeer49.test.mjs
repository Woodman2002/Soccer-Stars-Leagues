import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_simulation_jobs:J}=await engine();
const work=self.onmessage;
await engine('world/game-round.js');
const round=self.onmessage;
self.onmessage=work;
const source=(seed=23903)=>{
 const w=C.createWorld('c0',seed,['c0','c1','c2','c3']);w.perHalf=6;return w;
};
// Deliver real round-worker responses in the wrong order. Mimic browser
// cloning in both directions. Never change the simulator or match input.
async function withWorkers(mode,trial){
 const restore=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 const send=self.postMessage,previous=globalThis.Worker;
 const stats={sent:0,old:0,failures:0,stopped:0};
 try{
  Object.defineProperty(globalThis,'navigator',{value:{hardwareConcurrency:4},configurable:true});
  globalThis.Worker=class{
   postMessage(job){
    stats.sent++;
    if(mode==='throw')throw Error('postMessage mislukt');
    if(this.last&&mode==='double'){
     stats.old++;this.onmessage({data:structuredClone(this.last)});
    }
    const emit=data=>{
     queueMicrotask(()=>{if(!this.dead)this.onmessage({data:structuredClone(data)})});
    };
    if(mode==='bad'){
     stats.failures++;
     queueMicrotask(()=>this.onmessageerror({preventDefault(){}}));
    }else{
     self.postMessage=data=>{this.last=data;emit(data)};
     round({data:structuredClone(job)});
    }
   }
   terminate(){this.dead=true;stats.stopped++}
  };
  await trial(stats);
 }finally{
  if(restore)Object.defineProperty(globalThis,'navigator',restore);else delete globalThis.navigator;
  if(previous)globalThis.Worker=previous;else delete globalThis.Worker;
  self.postMessage=send;
 }
}
for(const mode of ['double','bad','throw'])test('Werkelijke rondeworker · '+mode+' behoudt ieder duel en de totale wereld',async()=>{
 const w=source(),expected=structuredClone(w),options={until:8,stop:false};
 C.advance(expected,options);
 await withWorkers(mode,async stats=>{
  const result=await J.executeJob({job:'advance',w,options});
  assert.ok(stats.stopped>0);
  if(mode==='double')assert.ok(stats.old>=2&&stats.sent>2);
  if(mode==='bad')assert.equal(stats.failures,2);
  const scores=x=>x.fixtures.filter(f=>f.sc).map(f=>[f.id,...f.sc]);
  assert.deepEqual(scores(result),scores(expected));
  assert.deepEqual(result,expected);
 });
});
test('Een vertraagde dubbele dagmelding verandert de pauzedag en het aantal antwoorden niet',async()=>{
 const w=source(23905),before=structuredClone(w),expected=structuredClone(w);
 const answers=[],seen=[],ctrl=new AbortController();
 const done=day=>({data:{progress:{dayDone:true,day}}});
 const worker={postMessage(data){
  if(data.job==='advance')return this.onmessage(done(0));
  answers.push(data.pauseAfterDay);
  if(answers.length===1){
   this.onmessage(done(0));this.onmessage(done(1));this.onmessage(done(1));
   this.onerror({});
  }
 },terminate(){}};
 C.advance(expected,{until:2,arrive:2,stop:false});
 let retry=false;
 const result=await J.runJob({job:'advance',w,options:{until:7,stop:false}},e=>{
  if(e.fallback)retry=true;
  if(!retry&&e.dayDone){seen.push(e.day);if(e.day===1)ctrl.abort()}
 },()=>worker,ctrl.signal);
 assert.deepEqual(answers,[false,true]);
 assert.deepEqual(seen,[0,1]);
 assert.ok(retry);
 assert.deepEqual(w,before);assert.deepEqual(result,expected);
});
test('Een vergeten werkproces activeert na stilstand één lokale poging zonder latere dubbeltelling',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const w=source(23906),before=structuredClone(w),expected=structuredClone(w);
 const options={until:2,stop:false};
 C.advance(expected,options);
 const log=[];
 let stopped=0;
 const worker={postMessage(){},terminate(){stopped++}};
 const result=J.runJob({job:'advance',w,options},p=>log.push(p),()=>worker);
 t.mock.timers.tick(89999);
 await Promise.resolve();
 assert.equal(stopped,0);
 t.mock.timers.tick(1);
 await Promise.resolve();
 assert.equal(stopped,1);
 worker.onmessage?.({data:{progress:{dayDone:true,day:88}}});
 t.mock.timers.tick(1);
 const next=await result;
 assert.equal(log.filter(e=>e.fallback).length,1);
 assert.ok(!log.some(e=>e.day===88));
 assert.deepEqual(w,before);assert.deepEqual(next,expected);
});
