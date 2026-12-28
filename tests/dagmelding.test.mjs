import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_simulation_jobs:J}=await engine();

test('Verwerkte dagen zonder speelronde melden voortgang met ongewijzigde wereld',async()=>{
 const source=C.createWorld('c0',123,['c0','c1','c2','c3']);
 source.perHalf=6;
 const options={until:4,stop:false}, expected=structuredClone(source);
 C.advance(expected,options);
 const events=[];
 const result=await J.executeJob({job:'advance',w:source,options},info=>events.push(info));
 assert.deepEqual(result,expected);
 const days=events.filter(e=>e.dayDone).map(e=>e.day);
 const empty=days.filter(day=>!result.fixtures.some(f=>f.day===day));
 assert.ok(empty.length>0);
 assert.deepEqual(days,Array.from({length:result.day},(_,i)=>i));
 assert.ok(events.some(e=>e.total&&e.completed===e.total));
});

test('Zeven trage dagen houden het actieve werkproces in leven',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const log=[],w={day:7};
 let stopped=false;
 const task=J.runJob({job:'advance'},p=>log.push(p),()=>({
  postMessage(){
   for(let day=0;day<7;day++){
    t.mock.timers.tick(20000);
    this.onmessage({data:{progress:{dayDone:true,day}}});
   }
   this.onmessage({data:{w}});
  },
  terminate(){stopped=true}
 }));
 assert.equal(await task,w);
 assert.equal(log.length,7);
 assert.ok(stopped);
});
