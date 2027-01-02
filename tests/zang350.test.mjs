import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Speelduur van de bestaande bestanden in seconden. Alleen start- en stoptijden meten.
const duur={ado:9.288,rodaForza:14.16,rodaKlap:14.16,rodaKoor:13.464,rodaMarkt:13.848,rodaTrom:12.648,psv:15.768,psvBoeren:11.928,ajaxZang:27.264};
const moduletekst=readFileSync('src/ui/audio.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
const nieuw=Function('window','document','fetch','performance','localStorage',moduletekst+';return modUiAudio');
const wacht=()=>new Promise(resolve=>setImmediate(resolve));

async function meet(id,seed,fps,intensity=1,atmosphere36=0,attendance=40000){
 const starts=[];
 let ctx,bezig;
 class AudioContext{
  constructor(){ctx=this;this.currentTime=0;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(v){this.value=v}}}}
  createBufferSource(){return {playbackRate:{},connect(g){this.g=g;return g},disconnect(){},
   start(){
    if(!duur[this.buffer.key]&&this.buffer.key!=='stands')return;
    assert.ok(!bezig,'twee clubliederen tegelijk');
    bezig=this;
    this.einde=ctx.currentTime+this.buffer.duration;
    if(this.buffer.key!=='stands')starts.push({key:this.buffer.key,t:ctx.currentTime,einde:this.einde,amp:this.g.gain});
   },stop(){if(bezig===this)bezig=null}}}
  async decodeAudioData(key){return {key,duration:duur[key]||9.456}}
 }
 const api=nieuw({AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.split('/').pop().split('.')[0]}),{now:()=>seed},{getItem(){return null}});
 api.setClubAudio(true);
 api.homeCrowd({m:{teams:[{id},{id:'geen'}]}},{attendance,capacity:40000,away:0,atmosphere36});
 api.unlockSound();
 await wacht();
 for(let tik=0;tik<=240*fps;tik++){
  ctx.currentTime=tik/fps;
  if(bezig&&bezig.einde<=ctx.currentTime){
   bezig.onended();
   bezig=null;
  }
  const n=starts.length;
  api.crowdBed(true,intensity);
  if(starts.length!==n)await wacht();
 }
 for(const [i,s] of starts.entries()){
  if(!i)continue;
  const enkel=id==='c2'||id==='c16';
  assert.ok(s.t-starts[i-1].einde>=(enkel?30:8)/(intensity>1||atmosphere36?1.55:1)-1/fps);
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

test('ADO en Roda · gelijke tribune, stemming en wedstrijdspanning afzonderlijk gemeten',async()=>{
 for(const id of ['c16','c23']){
  const rows=[];
  for(const [naam,intensiteit,derby,bezoekers] of [
   ['klein vak',1,0,2000],['gewoon',1,0,40000],['derby',1,.85,40000],
   ['spannend',1.48,0,40000],['beslissende derby',1.48,.85,40000],['leeg',1.48,.85,0]
  ]){
   let n=0,volume=0;
   for(let i=1;i<=128;i++){
    const lijst=await meet(id,i*739,20,intensiteit,derby,bezoekers);
    for(const s of lijst)volume+=s.amp.value;
    n+=lijst.length;
   }
   rows.push({id,naam,gemiddeld:n/128,volume:volume/(n||1)});
  }
  console.table(rows);
  const [klein,basis,derby,slot,top,leeg]=rows;
  assert.equal(leeg.gemiddeld,0);
  assert.ok(klein.volume<basis.volume);
  for(const sterker of [derby,slot]){
   assert.ok(sterker.gemiddeld>basis.gemiddeld);
   assert.ok(sterker.volume>basis.volume);
   assert.ok(top.gemiddeld>=sterker.gemiddeld);
   assert.ok(top.volume>sterker.volume);
  }
 }
});

test('Vorm en protest horen alleen bij de juiste ploeg, bij een actuele achterstand',async()=>{
 let ctx;
 const starts=[];
 class AudioContext{
  constructor(){ctx=this;this.currentTime=0;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(v){this.value=v}}}}
  createBufferSource(){return {playbackRate:{},connect(g){this.g=g;return g},disconnect(){},
   start(){starts.push(this)},stop(){this.stopped=true}}}
  async decodeAudioData(key){return {key,duration:12}}
 }
 const api=nieuw({AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.split('/').pop()}),{now:()=>57},{getItem(){return null}});
 const h='c16',a='c23',f={h,a,type:'league',day:16};
 const w={teams:{[h]:{country:'Nederland'},[a]:{country:'Nederland'}},
  fixtures:[f,...[[11,h,'b',0,1],[9,'b',h,1,1],[13,'c',h,2,1],[12,a,'d',4,0],[16,h,'e',5,0],[19,h,'e',4,1]].map(([day,h,a,x,y])=>({day,h,a,sc:[x,y],type:'league'})),
   {...f,type:'friendly',day:15,sc:[3,0]},{...f,forfeit14:{},day:14,sc:[3,0]}]};
 const before=structuredClone(w),form=api.standForm(w,f);
 assert.deepEqual(form.map(x=>x.losses),[2,0]);
 assert.deepEqual(w,before);
 assert.equal(api.standForm(w,{...f,type:'friendly'}),null);
 const m={teams:[{id:h},{id:a}],score:[0,1],half:2,phase:'aim',clock:{elapsed:60,regular:100}};
 const state={m};
 const set=(away=1000,records=form)=>{
  api.stopStadium();
  api.homeCrowd(state,{attendance:20000,capacity:20000,away,form:records});
  api.crowdBed(true);
 };
 api.unlockSound();await wacht();
 set();
 assert.equal(api.discontent(m,false),true);
 assert.equal(starts.at(-1).buffer.key,'fluiten.mp3');
 assert.equal(api.protest(state),false);
 m.clock.elapsed=83;
 set(20000);
 assert.equal(api.protest(state),false);
 set();
 assert.equal(api.protest({m:{...m,agg:[2,0]}}),false);
 for(const score of [[1,1],[1,0],[2,1]])assert.equal(api.protest({m:{...m,score}}),false);
 assert.equal(api.protest(state),true);
 assert.equal(starts.at(-1).buffer.key,'schaam.mp3');
 assert.equal(api.protest(structuredClone(state)),false);
 api.stadium('goal');
 assert.equal(starts.at(-2).stopped,true);
 set(1000,[form[1],form[0]]);
 const out={m:{...m,score:[2,0]}};
 assert.ok(api.discontent(out.m,false));
 assert.equal(starts.at(-1).buffer.key,'booWhistles.mp3');
 assert.equal(api.protest(out),false);
 starts.at(-1).onended();
 assert.equal(api.protest(out),true);
 set(1000);
 assert.equal(api.protest({m:{...m,score:[3,0]}}),true);
 set(1000,[form[0],{country:'Duitsland',losses:3}]);
 assert.equal(api.protest({m:{...m,score:[4,0]}}),false);
 for(let i=0;i<8;i++){
  api.stadium('awayGoal');
  const name=starts.at(-1).buffer.key;
  assert.ok(['awayGoal.mp3','uit.mp3'].includes(name));
  if(i)assert.notEqual(name,starts.at(-2).buffer.key);
 }
});
