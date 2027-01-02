import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

test('Alle stadiongeluiden, clubkeuze, voorrang, afwisseling en pauze',async()=>{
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
 const source=readFileSync('src/ui/audio.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
 let releaseBed;
 const slowBed=new Promise(resolve=>{releaseBed=resolve});
 const api=Function('window','document','fetch','performance',source+';return modUiAudio')(
  {AudioContext},{addEventListener(){}},async url=>({ok:true,arrayBuffer:()=>url.pathname.endsWith('/bed.mp3')?slowBed:url.pathname.split('/').pop()}),{now:()=>123});
 // This test checks the complete, installed optional pack.
 api.setClubAudio(true);
 const ready=()=>new Promise(resolve=>setImmediate(resolve));
 const local=()=>started.filter(x=>x.buffer.key.startsWith('roda'));
 const match=(id='c23')=>({m:{teams:[{id},{id:'c23'}]}});
 function checkBoost(source,base,db){
  const actual=20*Math.log10(source.amp.gain.value/base);
  assert.ok(Math.abs(actual-db)<1e-8,`${source.buffer.key} verwacht +${db} dB, kreeg ${actual} dB`);
 }
 api.unlockSound();
 api.openingWhistle();
 await ready();
 assert.equal(started.at(-1)?.buffer.key,'whistle.mp3');
 releaseBed('bed.mp3');
 await ready();
 assert.equal(started.length,1);
 for(const state of [match('c242'),{...match(),m:{...match().m,practice:true}}]){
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
 function advance(seconds,active=true,intensity=1){
  for(let i=0;i<seconds;i++){ctx.currentTime++;api.crowdBed(active,intensity)}
 }
 assert.equal(state.terrace.queue,undefined);
 advance(600,false);
 assert.equal(local().length,0);
 advance(1000);
 const song=local().at(-1);
 assert.equal(song.buffer.key,state.terrace.last+'.mp3');
 checkBoost(song,.092*.5*.625,7);
 assert.equal(started.find(s=>s.buffer.key==='smallBed.mp3').amp.gain.value,.075*.625);
 api.stadium('ball');
 assert.equal(started.at(-1).amp.gain.value,.72);
 api.stadium('goal');
 assert.ok(song.stopped);
 const goal=local().at(-1);
 assert.equal(goal.buffer.key,'rodaGoal.mp3');
 assert.equal(goal.when,ctx.currentTime+.35);
 checkBoost(goal,.06*.5,14);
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
 api.cycleCrowd();
 const long=match();
 api.stopStadium();
 api.homeCrowd(long);
 api.crowdBed(true);
 const names=[];
 for(let i=0;i<8;i++){
  await ready();
  const before=local().length;
  for(let j=0;j<1200&&local().length===before;j++)advance(1);
  assert.equal(local().length,before+1);
  const current=local().at(-1);
  assert.notEqual(current.buffer.key,names.at(-1));
  names.push(current.buffer.key);
  advance(13);
  assert.equal(local().length,before+1);
  current.onended();
 }
 assert.ok(new Set(names).size>1);
 assert.equal(api.hasHomeSounds('c23'),true);
 assert.equal(api.hasHomeSounds('c5'),true);
 assert.equal(api.hasHomeSounds('c242'),false);
 for(const [id,first,second] of [['c0','psv','psvBoeren'],['c1','feyenoord','feyenoordVandaag']])for(const last of [first,second]){
  api.stopStadium();
  const home=match(id);
  home.terrace={last};
  api.homeCrowd(home);
  await ready();
  api.crowdBed(true);
  advance(900);
  assert.equal(started.at(-1).buffer.key,(last===first?second:first)+'.mp3');
  checkBoost(started.at(-1),.092*.8*.5,started.at(-1).buffer.key==='feyenoord.mp3'?7:9);
 }

 const ajax=match('c2');
 ajax.terrace={last:'ajaxTrom'};
 api.stopStadium();
 api.homeCrowd(ajax);
 assert.equal(ajax.terrace.last,'ajaxZang');
 await ready();
 api.crowdBed(true);
 advance(71);
 assert.ok(!started.some(x=>x.buffer.key.startsWith('ajax')));
 for(const [id,prefix] of Object.entries({c0:'psv',c238:'benfica.mp3',c81:'unionBerlin.mp3',c88:'kaiserslautern.mp3',c82:'koeln.mp3',c74:'frankfurt.mp3',c69:'dortmund.mp3',c209:'charleroi.mp3',c208:'gent.mp3',c204:'unionSG.mp3',c213:'mechelen.mp3',c219:'beerschot.mp3',c52:'sunderland.mp3',c46:'palace.mp3',c50:'westHam.mp3',c34:'arsenal.mp3',c48:'leeds.mp3',c41:'newcastle.mp3',c78:'gladbach.mp3',c76:'werder.mp3',c139:'juve.mp3',c68:'bayern.mp3',c243:'vitoriaSC.mp3',c240:'porto.mp3',c239:'sporting.mp3',c241:'braga.mp3',c107:'bilbao.mp3',c112:'sevilla.mp3',c102:'barca.mp3',c105:'betis.mp3',c104:'atletico.mp3',c143:'atalanta.mp3',c142:'lazio.mp3',c136:'inter.mp3',c138:'milan.mp3',c140:'napoli.mp3',c187:'nantes.mp3',c173:'lyon.mp3',c185:'asse.mp3',c170:'psg.mp3',c175:'lens.mp3',c95:'magdeburg.mp3',c92:'bochum.mp3',c84:'hertha.mp3',c72:'stuttgart.mp3',c91:'nuernberg.mp3',c111:'rayo.mp3',c109:'valencia.mp3',c156:'palermo.mp3',c147:'genoa.mp3',c145:'fiorentina.mp3',c61:'portsmouth.mp3',c47:'forest.mp3',c45:'everton.mp3',c38:'villa.mp3',c37:'chelsea.mp3',c35:'manCity.mp3',c177:'strasbourg.mp3',c202:'bastia.mp3',c210:'stvv.mp3',c83:'hsv.mp3',c89:'stPauli.mp3',c207:'genk.mp3',c211:'antwerp.mp3',c137:'roma.mp3',c21:'rkc.mp3',c20:'almere.mp3',c31:'eindhoven.mp3',c30:'oss.mp3',c19:'volendam.mp3',c11:'fortuna.mp3',c32:'mvv.mp3',c29:'dordrecht.mp3',c14:'excelsior.mp3',c25:'emmen.mp3',c212:'standard.mp3',c206:'anderlecht.mp3',c205:'brugge.mp3',c28:'vvv.mp3',c27:'denBosch.mp3',c12:'pec.mp3',c7:'heerenveen.mp3',c6:'utrecht.mp3',c8:'eagles.mp3',c15:'cambuur.mp3',c87:'schalke.mp3',c5:'nec.mp3',c40:'spurs.mp3',c39:'manUtd.mp3',c10:'groningen.mp3',c13:'heracles.mp3',c33:'helmond.mp3',c26:'vitesse.mp3',c24:'graafschap.mp3',c1:'feyenoord',c2:'ajaxZang.mp3',c3:'az',c9:'spartaMars.mp3',c18:'telstar.mp3',c16:'ado',c17:'nac',c22:'willemII',c4:'twente',c36:'liverpool',c98:'dresden',c103:'realMadrid',c171:'marseille'})){
  api.stopStadium();
  api.homeCrowd(match(id));
  await ready();
  api.crowdBed(true);
  advance(900);
  const current=started.at(-1);
  assert.ok(current.buffer.key.startsWith(prefix),id);
  for(let n=0;n<12;n++){
   const before=started.length;
   api.stadium(n%2?'awayGoal':'goal');
   assert.equal(started.length,before+1);
   assert.equal(started.at(-1).when,0);
   assert.ok((n%2?['awayGoal.mp3','uit.mp3','uitbarsting.mp3','stadiongoal.mp3']:['goal.mp3','thuis.mp3','roar.mp3','uitbarsting.mp3','stadiongoal.mp3']).includes(started.at(-1).buffer.key));
  }
  assert.ok(current.stopped);
 }
 api.stopStadium();
 api.homeCrowd(match('c242'),{attendance:31000,capacity:32000});
 await ready();
 api.crowdBed(true);
 assert.equal(started.at(-1).buffer.key,'fullBed.mp3');
 api.stadium('goal',1.3);
 assert.equal(started.at(-1).buffer.key,'lateGoal.mp3');
 api.stadium('goal',1.3);
 assert.notEqual(started.at(-1).buffer.key,'lateGoal.mp3');
 ctx.currentTime+=4;
 for(const side of [1,0]){
  api.penaltySound21({attempts:[{side,result:'Gered'}]});
  assert.equal(started.at(-1).buffer.key,side?'penaltySave.mp3':'save.mp3');
 }
 api.stopStadium();
 api.homeCrowd(match('c242'),{attendance:1500,capacity:3200});
 await ready();
 const cheers=new Set();
 for(let i=0;i<2;i++){
  api.stadium('goal');
  cheers.add(started.at(-1).buffer.key);
 }
 assert.deepEqual(cheers,new Set(['smallGoal.mp3','localGoal.mp3']));
 api.stopStadium();
 ctx.currentTime+=4;
 for(const [side,clear,key] of [[0,true,'applause'],[1,true,'save'],[0,false,'save']]){
  api.blockSound([side,3,clear]);
  assert.equal(started.at(-1).buffer.key,key+'.mp3');
 }
 const late={phase:'aim',half:2,clock:{elapsed:76,regular:100},score:[0,3]};
 for(const extra of [{practice:true},{half:1},{phase:'break'},{score:[0,2]},{clock:{elapsed:75,regular:100}}])
  assert.equal(api.discontent({...late,...extra},false),false);
 assert.ok(api.discontent({...late,score:[0,1]},true));
 assert.equal(started.at(-1).buffer.key,'fluiten.mp3');
 assert.ok(api.discontent(late,false));
 assert.equal(started.at(-1).buffer.key,'booWhistles.mp3');
 api.cycleCrowd();api.cycleCrowd();assert.equal(api.crowdLabel(),'uit');
 const muted=started.length;
 api.blockSound([0,2,true]);
 api.discontent(late,false);
 assert.equal(started.length,muted);
 api.cycleCrowd();
 const misses=new Set();
 for(let i=0;i<24;i++){
  api.stadium('miss');
  misses.add(started.at(-1).buffer.key);
 }
 assert.deepEqual(misses,new Set(['miss.mp3','misEen.mp3','misTwee.mp3']));
 for(const [side,country] of [[0,'Nederland'],[1,'België']]){
  api.stopStadium();
  const s=match('c5'),m=s.m;
  Object.assign(m,{phase:'aim',half:2,clock:{elapsed:76,regular:100},score:[0,0]});
  const coach={id:m.teams[side].id,country,boss20:{id:'me'},support20:28};
  api.homeCrowd(s);
  api.crowdBed(true);
  assert.equal(api.protest(s,coach),false);
  m.score[1-side]=1;
  for(const other of [null,{country:'Engeland'},{support20:29},{boss20:null},{id:'other'}])
   assert.equal(api.protest(s,other&&{...coach,...other}),false);
  m.clock.elapsed=75;
  assert.equal(api.protest(s,coach),false);
  m.clock.elapsed=76;
  assert.equal(api.protest(s,coach),true);
  advance(1);
  assert.equal(api.discontent(late,true),false);
  assert.equal(started.at(-1).buffer.key,'schaam.mp3');
  assert.equal(started.at(-1).amp.gain.value,.8*.5*(.17*(side?.65:1)));
  assert.equal(api.protest(structuredClone(s),coach),false);
  api.stadium('goal');
  assert.ok(started.at(-2).stopped);
 }
 // Controleer ook alle varianten van clubs met meer dan één lied.
 for(const id of ['c4','c23']){
  api.stopStadium();
  api.homeCrowd(match(id));
  await ready();
  api.crowdBed(true);
  for(let n=0;n<40;n++){
   const before=started.length;
   for(let j=0;j<3000&&started.length===before;j++)advance(1);
   assert.equal(started.length,before+1);
   assert.ok(started.at(-1).buffer.key.startsWith(id==='c4'?'twente':'roda'));
   checkBoost(started.at(-1),.092*.8*.5,7);
   started.at(-1).onended();
   await ready();
  }
 }
 api.stopStadium();
 api.homeCrowd(match('c242'));
 api.openingWhistle();
 await ready();
 api.stadium('finish');
 api.shotSound21({board:[{vx:500,vy:0}]},0);
 for(const [kind,side] of [['disc',0],['disc',-1],['post',-1],['rail',0]]){
  ctx.currentTime++;
  api.impactSound(kind,{side},{side:1},500);
 }
 api.stadium('near');
 api.crowdBed(true,1.4);
 advance(60,true,1.4);
 api.stadium('awayGoal');
 assert.equal(api.discontent(late,false),false);
 ctx.currentTime+=3;
 assert.equal(api.discontent(late,false),true);
 const boo=started.at(-1);
 advance(2,true,1.48);
 assert.equal(started.at(-1),boo);
 async function mix(attendance,capacity){
  api.stopStadium();
  api.homeCrowd(match('c242'),{attendance,capacity});
  await ready();
  const first=started.length;
  api.crowdBed(true);
  api.stadium('save');
  api.stadium('goal',1.3);
  api.stadium('ball');
  return started.slice(first).map(s=>s.initialGain||s.amp.gain.value);
 }
 const small=await mix(2500,2500),big=await mix(40000,40000),half=await mix(20000,40000);
 assert.ok(small[0]<big[0]&&half[0]<big[0]);
 assert.ok(small[1]<big[1]&&half[1]<big[1]);
 assert.ok(small[2]<big[2]&&half[2]<big[2]);
 assert.equal(small[3],big[3]);
 assert.deepEqual(await mix(0,20000),[.72]);
 assert.ok((await mix(undefined,20000)).every(v=>v>0&&v<=1));
 // Dezelfde thuiszang volgt het aantal fans, de bezettingsgraad en de volumeknop.
 async function benfica(attendance,capacity,factor){
  api.stopStadium();
  api.homeCrowd(match('c238'),{attendance,capacity});
  await ready();
  const before=started.length;
  api.crowdBed(true);
  advance(900);
  if(!factor)return assert.equal(started.length,before);
  const song=started.at(-1);
  assert.equal(song.buffer.key,'benfica.mp3');
  checkBoost(song,.092*factor,9);
 }
 assert.equal(api.crowdLabel(),'zacht');
 await benfica(40000,40000,.5);
 api.cycleCrowd();
 await benfica(40000,40000,1);
 await benfica(2500,2500,.625);
 await benfica(2500,10000,.625*.5);
 await benfica(0,40000,0);
 await benfica(undefined,undefined,.8);
 api.cycleCrowd();
 await benfica(40000,40000,0);
 const audible=new Set(started.filter(s=>s.initialGain>0||s.amp.gain.value>0).map(s=>s.buffer.key));
 const files=readdirSync('public/assets/sound').filter(k=>k.endsWith('.mp3'));
 assert.deepEqual(files.filter(k=>!audible.has(k)),[]);
 assert.equal(audible.size,files.length);
});

test('X-02 · doelpunt en eindsignaal bij offline herstart, nooit na afsluiten of te laat',async()=>{
 const source=readFileSync('src/ui/audio.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
 for(const scenario of ['thuis','uit','gestopt','achtergrond','te laat','publiek uit','uitgezet','uitgebleven','koude start']){
  const started=[],delays=new Map();
  let stamp=0,resume,ctx;
  class AudioContext{
   constructor(){ctx=this;this.currentTime=0;this.state=scenario==='koude start'?'suspended':'running'}
   async resume(){await new Promise(r=>resume=r);this.state='running'}
   createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(){}}}}
   createBufferSource(){return {playbackRate:{},connect(amp){return amp},disconnect(){},start(){started.push(this.buffer)},stop(){}}}
   async decodeAudioData(key){return key}
  }
  const doc={hidden:false,addEventListener(){}};
  const api=Function('window','document','fetch','performance',source+';return modUiAudio')(
   {AudioContext},doc,async url=>{
    const key=url.pathname.split('/').pop().split('.')[0];
    const buffer=new Promise(r=>delays.set(key,r));
    return {ok:scenario!=='uitgebleven',arrayBuffer:()=>buffer};
   },{now:()=>stamp});
  const ready=()=>new Promise(r=>setImmediate(r));
  api.unlockSound();
  api.homeCrowd({m:{teams:[{id:'geen'},{id:'geen'}]}});
  const cheer=scenario==='uit'?'awayGoal':'goal';
  if(scenario==='publiek uit')api.cycleCrowd();
  api.stadium('finish');api.stadium(cheer);
  assert.deepEqual(started,[]);
  if(scenario==='gestopt')api.stopStadium();
  if(scenario==='achtergrond')doc.hidden=true;
  if(scenario==='uitgezet')api.toggleSound();
  stamp=scenario==='te laat'?4000:200;
  for(const key of ['finish',cheer])delays.get(key)(key);
  await ready();
  if(resume){assert.deepEqual(started,[]);resume();await ready()}
  const expected=['thuis','uit','koude start'].includes(scenario)?['finish',cheer]:scenario==='publiek uit'?['finish']:[];
  assert.deepEqual(started.sort(),expected.sort(),scenario);
  for(const [key,done] of delays)done(key);
  await ready();assert.deepEqual(started.sort(),expected.sort(),scenario+' precies eenmaal');
 }
});

test('07-11 · een tragere goalreactie wordt nooit na de volgende tegengoal ingezet',async()=>{
 const source=readFileSync('src/ui/audio.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
 const started=[],delays=new Map();
 class AudioContext{
  constructor(){this.currentTime=1;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(){}}}}
  createBufferSource(){return {playbackRate:{},connect(amp){return amp},disconnect(){},start(){started.push(this.buffer)},stop(){}}}
  async decodeAudioData(key){return key}
 }
 const api=Function('window','document','fetch','performance',source+';return modUiAudio')(
  {AudioContext},{hidden:false,addEventListener(){}},async url=>{
   const key=url.pathname.split('/').pop().split('.')[0];
   const pending=new Promise(r=>delays.set(key,r));
   return {ok:true,arrayBuffer:()=>pending};
  },{now:()=>500});
 const ready=()=>new Promise(r=>setImmediate(r));
 api.unlockSound();api.setClubAudio(true);
 api.homeCrowd({m:{teams:[{id:'c23'},{id:'c0'}]}});
 api.stadium('goal');
 delays.get('awayGoal')('awayGoal');await ready();
 api.stadium('awayGoal');
 for(const [key,done] of delays)done(key);
 await ready();
 assert.deepEqual(started,['awayGoal']);
});

test('36-03 · effecten, thuislied en publiek reageren afzonderlijk en herstellen bij hoofdgeluid',async()=>{
 const values=new Map([['ssl-effects','fout'],['ssl-terrace','-1']]),played=[];
 const local={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,String(v))};
 class AudioContext{
  constructor(){this.currentTime=10;this.state='running'}
  createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(v){this.value=v}}}}
  createBufferSource(){return {playbackRate:{},connect(amp){return this.amp=amp},disconnect(){},start(){played.push([this.buffer.key,this.amp.gain.value])},stop(){}}}
  async decodeAudioData(key){return {key,duration:12}}
 }
 const source=readFileSync('src/ui/audio.js','utf8').replaceAll('import.meta.url',JSON.stringify(import.meta.url));
 const api=Function('window','document','fetch','localStorage',source+';return modUiAudio')({AudioContext},{addEventListener(){}},
  async url=>({ok:true,arrayBuffer:async()=>url.pathname.split('/').pop()}),local);
 api.unlockSound();api.setClubAudio(true);api.homeCrowd({m:{teams:[{id:'c23'},{id:'c1'}]}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(api.effectsLabel(),'normaal');
 assert.equal(api.crowdLabel(),'normaal');
 api.stadium('whistle');
 const full=played.at(-1)[1];
 assert.ok(full>0);
 api.cycleEffects();api.stadium('whistle');
 assert.equal(played.length,1);
 api.stadium('goal');
 assert.ok(played.some(([k])=>k.startsWith('roda')));
 api.stopStadium();played.length=0;
 api.toggleSongs();
 api.stadium('goal');
 assert.ok(played.length&&!played.some(([k])=>k.startsWith('roda')));
 api.cycleEffects();api.cycleCrowd();
 api.stadium('whistle');
 assert.ok(played.at(-1)[1]<full&&played.at(-1)[1]>0);
 const n=played.length;
 api.stadium('goal');api.toggleSound();api.stadium('whistle');
 assert.equal(played.length,n);
 assert.equal(values.get('ssl-effects'),'1');
 assert.equal(values.get('ssl-club-songs'),'off');
 api.resetSound();
 api.stadium('whistle');assert.equal(played.at(-1)[1],full);
 api.stadium('goal');assert.ok(played.some(([k])=>k.startsWith('roda')));
});
