import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Roda thuis, opkomst, afwisseling, tegengoal en pauze',async()=>{
 const started=[];
 let ctx;
 class AudioContext {
  constructor(){ctx=this;this.currentTime=0;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(v){this.value=v}}}}
  createBufferSource(){
   return {playbackRate:{},connect(amp){return this.amp=amp},disconnect(){},
    start(){started.push(this)},stop(){this.stopped=true}};
  }
  async decodeAudioData(key){return {key,duration:12}}
 }
 const source=readFileSync('src/ui/audio.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
 const api=Function('window','document','fetch','performance',source+';return modUiAudio')(
  {AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.split('/').pop()}),{now:()=>123});
 const ready=()=>new Promise(resolve=>setImmediate(resolve));
 const local=()=>started.filter(x=>x.buffer.key.startsWith('roda'));
 const match=(id='c23')=>({m:{teams:[{id},{id:'c23'}]}});
 api.unlockSound();
 await ready();
 for(const state of [match('c0'),{...match(),m:{...match().m,practice:true}}]){
  api.homeCrowd(state);
  api.stadium('goal');
  api.stadium('awayGoal');
  assert.equal(local().length,0);
 }
 const state=match();
 state.terrace={queue:['rodaKoor'],played:0};
 api.homeCrowd(state,{attendance:2500,capacity:10000});
 await ready();
 api.crowdBed(true);
 ctx.currentTime=65;
 api.crowdBed(true);
 const song=local().at(-1);
 assert.equal(song.buffer.key,'rodaKoor.mp3');
 api.stadium('goal');
 assert.ok(song.stopped);
 const goal=local().at(-1);
 assert.equal(goal.buffer.key,'rodaGoal.mp3');
 api.stadium('awayGoal');
 assert.ok(goal.stopped);
 assert.equal(local().length,2);
 api.stopStadium();
 api.homeCrowd(structuredClone(state),{attendance:10000,capacity:10000});
 api.crowdBed(true);
 ctx.currentTime+=100;
 api.crowdBed(true);
 assert.equal(local().length,2);
 api.stadium('goal');
 assert.equal(local().at(-1).amp.gain.value,goal.amp.gain.value*2);
 api.stopStadium();
 assert.ok(local().at(-1).stopped);
 api.stadium('goal');
 api.cycleCrowd();
 assert.ok(local().at(-1).stopped);
 api.stadium('goal');
 assert.equal(local().length,4);
 const choices=new Set();
 for(let i=0;i<100;i++){
  const s=match();
  api.homeCrowd(s);
  const q=s.terrace.queue;
  assert.equal(q.length,new Set(q).size);
  assert.ok(!q.includes('rodaKoor'));
  choices.add(q.length);
 }
 assert.deepEqual(choices,new Set([0,1,2,3]));
 api.cycleCrowd();
 const long=match();
 long.terrace={queue:['rodaTrom','rodaKlap','rodaForza'],played:0};
 api.homeCrowd(long);
 api.crowdBed(true);
 for(let i=0;i<3;i++){
  await ready();
  ctx.currentTime+=90;
  api.crowdBed(true);
  if(i===2)assert.equal(long.terrace.played,2);
  api.crowdBed(true,1.48);
  assert.equal(long.terrace.played,i+1);
  local().at(-1).onended();
  ctx.currentTime+=15;
  api.crowdBed(true,1.48);
  assert.equal(long.terrace.played,i+1);
 }
 assert.deepEqual(local().slice(-3).map(s=>s.buffer.key),['rodaTrom.mp3','rodaKlap.mp3','rodaForza.mp3']);
});
