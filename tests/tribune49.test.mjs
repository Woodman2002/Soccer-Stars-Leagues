import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=file=>readFileSync('src/ui/'+file+'.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
test('07-08 · bezette rijen en uitvak volgen de verkoop. Ook het doelpunt vult geen lege stoelen',()=>{
 const api=Function('modCorePhysics',source('stadium')+';return modUiStadium')({W:840,H:480,GOAL:59,DEPTH:46});
 const capacity=4000;
 const plan=(attendance,away)=>api.standPlan49(Object.freeze({capacity,attendance,away}));
 const all=plan(4000,4000);
 assert.ok(all.length>200);
 for(const [attendance,away] of [[0,0],[1,1],[1200,0],[1200,300],[1200,1200],[4000,24],[4000,1000],[4000,4000]]){
  const crowd=plan(attendance,away);
  assert.ok(Math.abs(crowd.length-all.length*attendance/capacity)<=1);
  assert.ok(Math.abs(crowd.filter(f=>f.side).length-all.length*away/capacity)<=1);
  assert.deepEqual(crowd,plan(attendance,away));
  assert.equal(new Set(crowd.map(f=>f.x+'/'+f.y)).size,crowd.length);
  assert.ok(crowd.every(f=>f.y<0||f.y>480));
  const rendered=[];
  const ctx=new Proxy({arc(x,y){rendered.push([x,y])}},{get:(obj,key)=>obj[key]??(()=>{})});
  api.stands(ctx,crowd);
  assert.equal(rendered.length,crowd.length);
  rendered.length=0;
  api.celebrationFrame(ctx,{side:1,elapsed:320,impact:210},crowd);
  assert.equal(rendered.length,crowd.length);
  rendered.length=0;
  api.scarves(ctx,['red','blue'],300,false,1,'Finale',crowd);
  assert.ok(rendered.length<=crowd.length);
  if(!attendance)assert.equal(rendered.length,0);
 }
});

async function mix(away,attendance=2000){
 const started=[];
 let ctx;
 class AudioContext {
  constructor(){ctx=this;this.currentTime=0;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(v){this.value=v}}}}
  createBufferSource(){
   return {playbackRate:{},connect(amp){return this.amp=amp},disconnect(){},
    start(when){this.when=when;this.initialGain=this.amp.gain.value;started.push(this)},stop(){this.stopped=true}};
  }
  async decodeAudioData(key){return {key,duration:12}}
 }
 const api=Function('window','document','fetch','performance',source('audio')+';return modUiAudio')(
  {AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.split('/').pop()}),{now:()=>123});
 api.setClubAudio(true);
 const m={teams:[{id:'c23'},{id:'c33'}]},before=structuredClone(m);
 api.homeCrowd({m},{attendance,capacity:4000,away});
 api.unlockSound();await api.loadSamples(ctx);await new Promise(r=>setImmediate(r));
 api.crowdBed(true);
 const bed=started.find(s=>s.loop)?.amp.gain.value??0;
 const react=kind=>{
  const j=started.length;
  api.stadium(kind);
  return started.slice(j).filter(s=>!s.buffer.key.startsWith('roda')).map(s=>s.initialGain);
 };
 const home=react('goal');
 const tune=started.find(s=>s.buffer.key==='rodaGoal.mp3');
 const visitors=react('awayGoal');
 const whistle=react('whistle');
 if(tune)assert.ok(tune.stopped);
 assert.deepEqual(m,before);
 return {bed,home:home[0]??0,visitors:visitors[0]??0,tune:tune?.initialGain??0,whistle};
}

test('07-08 en 07-09 · bij gelijke bezetting volgt het gejuich de aanhang en blijft de fluit gelijk',async()=>{
 const groups=await Promise.all([0,200,800,2000].map(n=>mix(n)));
 console.log(groups);
 const [home,small,big,away]=groups;
 assert.equal(home.visitors,0);
 assert.equal(away.home,0);
 assert.equal(away.tune,0);
 assert.ok(small.visitors>0&&big.visitors>small.visitors);
 assert.ok(big.home>0&&small.home>big.home);
 assert.ok(home.bed>0&&home.whistle[0]>0);
 for(const m of groups){
  assert.equal(m.bed,home.bed);
  assert.deepEqual(m.whistle,home.whistle);
 }
 assert.equal((await mix(0,0)).bed,0);
});

test('07-09 · kleine thuisclub en bezoekende supporters behouden eigen gezang. Slechts één opname en geen goaltune in het uitvak',async()=>{
 const started=[],live=new Set();
 let ctx;
 class AudioContext {
  constructor(){ctx=this;this.currentTime=0;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(v){this.value=v}}}}
  createBufferSource(){
   return {playbackRate:{},connect(amp){return this.amp=amp},disconnect(){},
    start(){started.push(this);live.add(this)},stop(){live.delete(this)}};
  }
  async decodeAudioData(key){return {key,duration:12}}
 }
 const api=Function('window','document','fetch','performance',source('audio')+';return modUiAudio')(
  {AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.split('/').pop()}),{now:()=>123});
 api.setClubAudio(true);api.unlockSound();await api.loadSamples(ctx);
 const idle=()=>new Promise(r=>setImmediate(r));
 const local=k=>k.startsWith('roda')||k.startsWith('helmond');
 for(const away of [0,600,2400]){
  const state={m:{teams:[{id:'c33'},{id:'c23'}]}};
  api.homeCrowd(state,{attendance:2400,capacity:4000,away});
  await idle();
  const songs=new Set(),counts=[0,0];let last;
  for(let second=0;second<24000;second++){
   ctx.currentTime++;api.crowdBed(true);
   const music=[...live].filter(s=>local(s.buffer.key));
   assert.ok(music.length<=1);
   if(music.length){
    const s=music[0],name=s.buffer.key;
    if(s!==last){
     assert.ok(ctx.currentTime-(last?.when??-Infinity)>=12);
     s.when=ctx.currentTime;last=s;
     counts[+name.startsWith('roda')]++;
     assert.ok(s.amp.gain.value>0);
     songs.add(name);
    }
    if(ctx.currentTime-s.when>=s.buffer.duration){s.onended();live.delete(s);await idle()}
   }
  }
  console.log(away,counts,[...songs]);
  if(away<2400)assert.ok(songs.has('helmond.mp3'));
  else assert.ok(!songs.has('helmond.mp3'));
  if(!away)assert.equal(counts[1],0);
  else{
   for(const name of ['rodaTrom','rodaKlap','rodaMarkt','rodaForza','rodaKoor'])assert.ok(songs.has(name+'.mp3'),name);
   if(away<1200)assert.ok(counts[0]>counts[1]);
  }
  api.stadium('goal');api.stadium('awayGoal');
  assert.ok(!started.some(s=>s.buffer.key==='rodaGoal.mp3'));
  api.stopStadium();
 }
});

test('07-07 · laat binnengekomen stadionreactie bij hervatten, geen inhaalgeluid na een goal of pauze',async()=>{
 for(const next of ['tijdig','pauze','doelpunt','later','stil']){
  const seen=[];let release,now=100;
  const loading=new Promise(r=>release=r);
  class AudioContext{
   constructor(){this.currentTime=0;this.state='running'}
   createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(){}}}}
   createBufferSource(){return {playbackRate:{},connect(amp){return amp},disconnect(){},start(){seen.push(this.buffer)},stop(){}}}
   async decodeAudioData(k){return k}
  }
  const api=Function('window','document','fetch','performance',source('audio')+';return modUiAudio')(
   {AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.endsWith('/save.mp3')?loading:url.pathname.split('/').pop()}),{now:()=>now});
  api.unlockSound();
  api.homeCrowd({m:{teams:[{id:'c33'},{id:'c23'}]}},{attendance:2400,capacity:4000,away:500});
  await new Promise(r=>setImmediate(r));
  api.stadium('save');
  if(next==='pauze')api.stopStadium();
  if(next==='doelpunt')api.stadium('goal');
  if(next==='stil')api.cycleCrowd();
  now+=next==='later'?2500:75;
  release('save.mp3');
  await new Promise(r=>setImmediate(r));
  assert.equal(seen.includes('save.mp3'),next==='tijdig',next);
 }
});
