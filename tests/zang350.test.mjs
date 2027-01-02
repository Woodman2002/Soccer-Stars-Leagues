import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Speelduur van de bestaande bestanden in seconden. Alleen start- en stoptijden meten.
const duur={ado:9.288,rodaForza:14.16,rodaKlap:14.16,rodaKoor:13.464,rodaMarkt:13.848,rodaTrom:12.648,psv:15.768,psvBoeren:11.928,ajaxZang:27.264};
const moduletekst=readFileSync('src/ui/audio.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
const nieuw=Function('window','document','fetch','performance','localStorage',moduletekst+';return modUiAudio');
const wacht=()=>new Promise(resolve=>setImmediate(resolve));

async function meet(id,seed,fps){
 const starts=[];
 let ctx,bezig;
 class AudioContext{
  constructor(){ctx=this;this.currentTime=0;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(v){this.value=v}}}}
  createBufferSource(){return {playbackRate:{},connect(g){return g},disconnect(){},
   start(){
    if(!duur[this.buffer.key])return;
    assert.ok(!bezig,'twee clubliederen tegelijk');
    bezig=this;
    this.einde=ctx.currentTime+this.buffer.duration;
    starts.push({key:this.buffer.key,t:ctx.currentTime,einde:this.einde});
   },stop(){if(bezig===this)bezig=null}}}
  async decodeAudioData(key){return {key,duration:duur[key]||10}}
 }
 const api=nieuw({AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.split('/').pop().split('.')[0]}),{now:()=>seed},{getItem(){return null}});
 api.setClubAudio(true);
 api.homeCrowd({m:{teams:[{id},{id:'geen'}]}},{attendance:40000,capacity:40000,away:0});
 api.unlockSound();
 await wacht();
 for(let tik=0;tik<=240*fps;tik++){
  ctx.currentTime=tik/fps;
  if(bezig&&bezig.einde<=ctx.currentTime){
   bezig.onended();
   bezig=null;
  }
  const n=starts.length;
  api.crowdBed(true);
  if(starts.length!==n)await wacht();
 }
 for(const [i,s] of starts.entries()){
  if(!i)continue;
  const enkel=id==='c2'||id==='c16';
  assert.ok(s.t-starts[i-1].einde>=(enkel?30:8)-1/fps);
  if(!enkel)assert.notEqual(s.key,starts[i-1].key);
 }
 return starts;
}
test('Clubgezang in vier actieve minuten, met de echte fragmentduur, op 30 en 60 beelden per seconde',async()=>{
 for(const id of ['c16','c23','c0','c2']){
  const rapport=[];
  for(const fps of [30,60]){
   let aantal=0,eerst=0;
   for(let i=1;i<=128;i++){
    const lijst=await meet(id,i*739,fps);
    aantal+=lijst.length;
    eerst+=lijst[0]?.t??240;
   }
   rapport.push({id,fps,aantal,gemiddeld:aantal/128,totEerste:eerst/128});
  }
  console.log(rapport);
  assert.ok(Math.abs(rapport[0].aantal-rapport[1].aantal)<5);
  for(const r of rapport){
   assert.ok(r.totEerste<22);
   assert.ok(r.gemiddeld>(id==='c2'?3.2:4.5));
   assert.ok(r.gemiddeld<(id==='c2'?4.5:6.3));
  }
 }
});
